/*
 * hellProxy hCaptcha solver (Manifest V3 content script).
 *
 * Auto-opens the hCaptcha checkbox and answers image challenges with the
 * QIN2DIM/hcaptcha-challenger classifier files. The extension's own WASM ONNX
 * Runtime is used for inference. A classifier is loaded from
 * models/hcaptcha-local/<filename> when present, otherwise the background
 * worker downloads it from the upstream GitHub release and caches it.
 */
(() => {
  "use strict";

  if (globalThis.__hellProxyHcaptchaLoaded) return;
  globalThis.__hellProxyHcaptchaLoaded = true;

  const LOG_PREFIX = "[hellProxy hCaptcha]";
  const MODEL_SIZE = 64;
  const TICK_MS = 1000;
  const RETRY_SIGNATURE_MS = 8000;
  const REFRESH_COOLDOWN_MS = 1500;

  const DEFAULT_SETTINGS = Object.freeze({
    enabled: true,
    hcaptcha_auto_open: true,
    hcaptcha_auto_solve: true,
    hcaptcha_click_delay_time: 300,
    hcaptcha_solve_delay_time: 3000,
    hcaptcha_reload_delay_time: 0,
  });

  const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  let ortPromise;
  let modelApiPromise;
  const modelSessions = new Map();
  let solveBusy = false;
  let lastAttemptSignature = "";
  let lastAttemptAt = 0;
  let lastRefreshAt = 0;
  let lastLanguageSwitchAt = 0;

  function runtimeAlive() {
    try {
      return Boolean(chrome.runtime.id);
    } catch {
      return false;
    }
  }

  function delayFrom(settings, key, fallback) {
    const value = Number(settings?.[key]);
    return Number.isFinite(value) && value >= 0 ? value : fallback;
  }

  async function readSettings() {
    try {
      const stored = await chrome.storage.local.get(null);
      return { ...DEFAULT_SETTINGS, ...stored };
    } catch {
      return { ...DEFAULT_SETTINGS };
    }
  }

  async function getOrt() {
    if (!ortPromise) {
      ortPromise = import(chrome.runtime.getURL("libs/onnxruntime-web/ort.esm.js")).catch((error) => {
        ortPromise = undefined;
        throw error;
      });
    }
    return ortPromise;
  }

  async function getModelApi() {
    if (!modelApiPromise) {
      modelApiPromise = import(chrome.runtime.getURL("models/hcaptcha-models.mjs")).catch((error) => {
        modelApiPromise = undefined;
        throw error;
      });
    }
    return modelApiPromise;
  }

  async function resolveModelForPrompt(prompt) {
    const { resolveHcaptchaModel } = await getModelApi();
    return resolveHcaptchaModel(prompt);
  }

  function getPromptText() {
    const node = document.querySelector("h2.prompt-text");
    if (!node) return "";
    return String(node.innerText || node.textContent || "").replace(/\s+/g, " ").trim();
  }

  function detectTaskType() {
    if (!document.querySelector("h2.prompt-text")) return null;
    if (document.querySelector(".challenge-view > .bounding-box-example")) return "BOUNDING_BOX";
    if (document.querySelector(".challenge-view > .task-wrapper")) return "MULTI_CHOICE";
    if (document.querySelector(".challenge-view > .task-grid")) return "CLASSIFY";
    return null;
  }

  function extractBackgroundUrl(element) {
    if (!element) return "";
    const inline = element.style || {};
    let raw = String(inline.background || inline.backgroundImage || "").trim();
    if (!raw) {
      try {
        raw = String(getComputedStyle(element).backgroundImage || "").trim();
      } catch {
        raw = "";
      }
    }
    if (!raw || raw === "none") return "";
    const quoted = raw.match(/(?!^)"(.*?)"/);
    if (quoted) return quoted[1];
    const urlMatch = raw.match(/url\(\s*(?:"([^"]*)"|'([^']*)'|([^)]*))\s*\)/i);
    if (urlMatch) return (urlMatch[1] ?? urlMatch[2] ?? urlMatch[3] ?? "").replace(/^['"]|['"]$/g, "");
    return "";
  }

  function readClassifyTask() {
    const cells = Array.from(document.querySelectorAll(".task-image"));
    if (!cells.length) return null;
    const urls = [];
    for (const cell of cells) {
      const image = cell.querySelector("div.image");
      const url = extractBackgroundUrl(image);
      if (!url) return null;
      urls.push(url);
    }
    return { cells, urls };
  }

  function readMultiChoiceTask() {
    const taskImage = document.querySelector(".task-image");
    if (!taskImage) return null;
    const image = taskImage.querySelector("div.image");
    const url = extractBackgroundUrl(image);
    if (!url) return null;
    const answers = Array.from(document.querySelectorAll(".challenge-answer"));
    if (!answers.length) return null;
    const texts = answers.map((answer) => {
      const textNode = answer.querySelector(".answer-text");
      return String(textNode?.innerText || textNode?.textContent || answer.innerText || answer.textContent || "")
        .replace(/\s+/g, " ")
        .trim();
    });
    if (texts.some((text) => !text)) return null;
    return { taskImage, url, answers, texts };
  }

  function clickElement(element, x = null, y = null) {
    if (!element) return;
    let clientX = x;
    let clientY = y;
    if (clientX === null || clientY === null) {
      const rect = element.getBoundingClientRect();
      clientX = rect.left + rect.width / 2;
      clientY = rect.top + rect.height / 2;
    }
    if (!Number.isFinite(clientX) || !Number.isFinite(clientY)) return;
    for (const eventName of ["mouseover", "mouseenter", "mousedown", "mouseup", "click", "mouseout"]) {
      element.dispatchEvent(
        new MouseEvent(eventName, {
          detail: eventName === "mouseover" ? 0 : 1,
          view: window,
          bubbles: true,
          cancelable: true,
          clientX,
          clientY,
        }),
      );
    }
  }

  function isSelected(element) {
    return element?.getAttribute("aria-pressed") === "true";
  }

  function hasCheckboxFrame() {
    if (!document.body) return false;
    const rect = document.body.getBoundingClientRect();
    if (!(rect.width > 0 && rect.height > 0)) return false;
    return Boolean(document.querySelector("div.check"));
  }

  function checkboxIsVisible() {
    const check = document.querySelector("div.check");
    return check?.style?.display === "block";
  }

  async function tryOpenCheckbox() {
    if (!hasCheckboxFrame() || checkboxIsVisible()) return false;
    await sleep(500);
    const anchor = document.querySelector("#anchor");
    if (!anchor) return false;
    clickElement(anchor);
    hellProxyStatus.set("hcaptcha", "opening");
    return true;
  }

  async function ensureEnglish() {
    const languageLabel = document.querySelector(".display-language .text");
    if (!languageLabel) return false;
    const current = String(languageLabel.textContent || "").trim().toUpperCase();
    if (current === "EN") return false;
    if (Date.now() - lastLanguageSwitchAt < 1500) return false;
    const option = document.querySelector(".language-selector .option:nth-child(23)");
    if (!option) return false;
    lastLanguageSwitchAt = Date.now();
    clickElement(option);
    await sleep(500);
    return true;
  }

  function loadImageElement(src) {
    return new Promise((resolve, reject) => {
      const image = new Image();
      image.decoding = "async";
      image.onload = () => resolve(image);
      image.onerror = () => reject(new Error("Unable to decode hCaptcha image."));
      image.src = src;
    });
  }

  async function imageUrlToTensorData(src) {
    const image = await loadImageElement(src);
    const canvas = document.createElement("canvas");
    canvas.width = MODEL_SIZE;
    canvas.height = MODEL_SIZE;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) throw new Error("Canvas 2D context is unavailable.");
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = "medium";
    context.drawImage(image, 0, 0, MODEL_SIZE, MODEL_SIZE);
    const rgba = context.getImageData(0, 0, MODEL_SIZE, MODEL_SIZE).data;
    const pixels = MODEL_SIZE * MODEL_SIZE;
    const data = new Float32Array(pixels * 3);
    for (let source = 0, pixel = 0; source < rgba.length; source += 4, pixel += 1) {
      data[pixel] = rgba[source] / 255;
      data[pixels + pixel] = rgba[source + 1] / 255;
      data[pixels * 2 + pixel] = rgba[source + 2] / 255;
    }
    return data;
  }

  async function loadLocalModelBytes(filename) {
    try {
      const response = await fetch(chrome.runtime.getURL(`models/hcaptcha-local/${filename}`));
      if (!response.ok) return null;
      return new Uint8Array(await response.arrayBuffer());
    } catch {
      return null;
    }
  }

  async function requestRemoteModelBytes(filename) {
    let response;
    try {
      response = await chrome.runtime.sendMessage({ type: "hellproxy:getHcaptchaModel", filename });
    } catch (error) {
      throw new Error(`Unable to request hCaptcha model ${filename}: ${error?.message || error}`);
    }
    if (!response?.ok || typeof response.base64 !== "string") {
      throw new Error(response?.error || `Unable to download hCaptcha model ${filename}.`);
    }
    const binary = atob(response.base64);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index += 1) bytes[index] = binary.charCodeAt(index);
    return bytes;
  }

  function getModelSession(filename) {
    let cached = modelSessions.get(filename);
    if (!cached) {
      cached = (async () => {
        const { InferenceSession } = await getOrt();
        let bytes = await loadLocalModelBytes(filename);
        if (!bytes) bytes = await requestRemoteModelBytes(filename);
        return InferenceSession.create(bytes, {
          executionProviders: ["wasm"],
          graphOptimizationLevel: "all",
        });
      })().catch((error) => {
        modelSessions.delete(filename);
        throw error;
      });
      modelSessions.set(filename, cached);
    }
    return cached;
  }

  async function runClassifier(session, tensorData) {
    const { Tensor } = await getOrt();
    const inputName = session.inputNames?.[0];
    const outputName = session.outputNames?.[0];
    if (!inputName || !outputName) throw new Error("Invalid hCaptcha model tensors.");
    const results = await session.run({
      [inputName]: new Tensor("float32", tensorData, [1, 3, MODEL_SIZE, MODEL_SIZE]),
    });
    const output = results[outputName];
    if (!output?.data || output.data.length < 2) throw new Error("Invalid hCaptcha model output.");
    const positiveScore = Number(output.data[0]);
    const negativeScore = Number(output.data[1]);
    if (!Number.isFinite(positiveScore) || !Number.isFinite(negativeScore)) {
      throw new Error("Non-finite hCaptcha model output.");
    }
    return {
      positiveScore,
      negativeScore,
      positive: positiveScore > negativeScore,
    };
  }

  function probabilityFromScores(positiveScore, negativeScore) {
    const maxScore = Math.max(positiveScore, negativeScore);
    const positive = Math.exp(positiveScore - maxScore);
    const negative = Math.exp(negativeScore - maxScore);
    return positive / (positive + negative);
  }

  async function refreshChallenge(settings) {
    const now = Date.now();
    if (now - lastRefreshAt < REFRESH_COOLDOWN_MS) return;
    lastRefreshAt = now;
    hellProxyStatus.set("hcaptcha", "retrying");
    const reloadDelay = delayFrom(settings, "hcaptcha_reload_delay_time", DEFAULT_SETTINGS.hcaptcha_reload_delay_time);
    if (reloadDelay > 0) await sleep(reloadDelay);
    const refreshButton = document.querySelector(".refresh.button") || document.querySelector(".refresh");
    if (refreshButton) clickElement(refreshButton);
    await sleep(250);
  }

  async function finishClassify(settings, cells) {
    const solveDelay = delayFrom(settings, "hcaptcha_solve_delay_time", DEFAULT_SETTINGS.hcaptcha_solve_delay_time);
    await sleep(solveDelay);
    if (!cells[0]?.isConnected) return;
    const submit = document.querySelector(".button-submit");
    if (submit) clickElement(submit);
    hellProxyStatus.set("hcaptcha", "checking");
  }

  async function solveClassify(settings, prompt, task) {
    const filename = await resolveModelForPrompt(prompt);
    if (!filename) {
      console.warn(`${LOG_PREFIX} No local classifier matches prompt "${prompt}"; refreshing challenge.`);
      await refreshChallenge(settings);
      return;
    }
    const session = await getModelSession(filename);
    const clickDelay = delayFrom(settings, "hcaptcha_click_delay_time", DEFAULT_SETTINGS.hcaptcha_click_delay_time);
    for (let index = 0; index < task.urls.length; index += 1) {
      const cell = task.cells[index];
      if (!cell || !cell.isConnected) return;
      const tensorData = await imageUrlToTensorData(task.urls[index]);
      const result = await runClassifier(session, tensorData);
      if (!result.positive || isSelected(cell)) continue;
      if (!cell.isConnected) return;
      await sleep(clickDelay);
      clickElement(cell);
    }
    await finishClassify(settings, task.cells);
  }

  async function solveMultiChoice(settings, prompt, task) {
    const filenames = [];
    for (const text of task.texts) filenames.push(await resolveModelForPrompt(text));
    if (filenames.some((filename) => !filename)) {
      console.warn(
        `${LOG_PREFIX} No local classifier matches one of the answers for prompt "${prompt}" (${task.texts.join(", ")}); refreshing challenge.`,
      );
      await refreshChallenge(settings);
      return;
    }
    const tensorData = await imageUrlToTensorData(task.url);
    let bestIndex = -1;
    let bestProbability = -Infinity;
    for (let index = 0; index < filenames.length; index += 1) {
      const session = await getModelSession(filenames[index]);
      const result = await runClassifier(session, tensorData);
      const probability = probabilityFromScores(result.positiveScore, result.negativeScore);
      if (probability > bestProbability) {
        bestProbability = probability;
        bestIndex = index;
      }
    }
    if (bestIndex < 0) {
      await refreshChallenge(settings);
      return;
    }
    const answer = task.answers[bestIndex];
    const solveDelay = delayFrom(settings, "hcaptcha_solve_delay_time", DEFAULT_SETTINGS.hcaptcha_solve_delay_time);
    if (answer && !isSelected(answer)) {
      await sleep(solveDelay / 2);
      if (!answer.isConnected) return;
      clickElement(answer);
      await sleep(solveDelay / 2);
    }
    const submit = document.querySelector(".button-submit");
    if (submit) clickElement(submit);
    hellProxyStatus.set("hcaptcha", "checking");
  }

  async function tick() {
    if (!runtimeAlive()) return false;
    const settings = await readSettings();
    if (settings.enabled === false) return true;

    const promptExists = Boolean(document.querySelector("h2.prompt-text"));
    if (hasCheckboxFrame() && !promptExists) {
      if (checkboxIsVisible()) hellProxyStatus.set("hcaptcha", "solved");
      else if (!hellProxyStatus.state) hellProxyStatus.set("hcaptcha", "detected");
      if (settings.hcaptcha_auto_open !== false) await tryOpenCheckbox();
      return true;
    }

    const taskType = detectTaskType();
    if (!taskType) return true;
    if (settings.hcaptcha_auto_solve === false) return true;

    const prompt = getPromptText();
    if (!prompt) return true;
    if (await ensureEnglish()) return true;

    let task = null;
    let payload = "";
    if (taskType === "CLASSIFY") {
      task = readClassifyTask();
      if (!task) return true;
      payload = task.urls.join("|");
    } else if (taskType === "MULTI_CHOICE") {
      task = readMultiChoiceTask();
      if (!task) return true;
      payload = `${task.url}|${task.texts.join("|")}`;
    } else if (taskType === "BOUNDING_BOX") {
      payload = "bounding-box";
    }

    const signature = `${taskType}|${prompt}|${payload}`;
    const now = Date.now();
    if (signature === lastAttemptSignature && now - lastAttemptAt < RETRY_SIGNATURE_MS) return true;
    lastAttemptSignature = signature;
    lastAttemptAt = now;

    if (taskType === "BOUNDING_BOX") {
      console.warn(`${LOG_PREFIX} BOUNDING_BOX challenges are not supported by the local classifier set; refreshing.`);
      await refreshChallenge(settings);
      return true;
    }

    hellProxyStatus.set("hcaptcha", "solving");
    try {
      if (taskType === "MULTI_CHOICE") await solveMultiChoice(settings, prompt, task);
      else await solveClassify(settings, prompt, task);
    } catch (error) {
      console.warn(`${LOG_PREFIX} Solve failed:`, error);
      await refreshChallenge(settings);
    }
    return true;
  }

  async function mainLoop() {
    while (runtimeAlive()) {
      if (solveBusy) {
        await sleep(500);
        continue;
      }
      solveBusy = true;
      try {
        const keepGoing = await tick();
        if (!keepGoing) break;
      } catch (error) {
        console.warn(`${LOG_PREFIX} Unexpected error:`, error);
      } finally {
        solveBusy = false;
      }
      await sleep(TICK_MS);
    }
  }

  mainLoop();
})();

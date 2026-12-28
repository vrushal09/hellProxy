/*
 * OOCL / CargoSmart circular rotation puzzle solver (content script).
 * Local only: composites the widget canvases, estimates the rotation with the
 * bundled logo template, and performs a path-shaped slider drag.
 */
(() => {
  if (window.__hellproxyOoclContent) return;
  window.__hellproxyOoclContent = true;

  const LOG_PREFIX = "[hellProxy OOCL]";
  const state = {
    enabled: true,
    autoSolve: true,
    solving: false,
    attemptedPanels: new WeakSet(),
    lastAttemptKey: "",
  };

  let solverModulePromise = null;
  let templateImagePromise = null;
  let scanTimer = null;

  function loadSolver() {
    if (!solverModulePromise) {
      solverModulePromise = import(chrome.runtime.getURL("oocl/oocl-solver.mjs"));
    }
    return solverModulePromise;
  }

  function loadTemplateImage() {
    if (!templateImagePromise) {
      templateImagePromise = new Promise((resolve, reject) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => reject(new Error("OOCL logo template failed to load."));
        img.src = chrome.runtime.getURL("oocl/oocl-logo-mask.png");
      });
    }
    return templateImagePromise;
  }

  function isVisible(el) {
    if (!el || !el.isConnected) return false;
    const rect = el.getBoundingClientRect();
    if (rect.width < 2 || rect.height < 2) return false;
    const style = getComputedStyle(el);
    return style.display !== "none" && style.visibility !== "hidden" && Number(style.opacity) !== 0;
  }

  function visibleFirst(selector, root = document) {
    const nodes = root.querySelectorAll(selector);
    for (const node of nodes) {
      if (isVisible(node)) return node;
    }
    return null;
  }

  function sleep(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function circleFromOverlay(overlay, targetWidth, targetHeight) {
    if (!overlay || !overlay.width || !overlay.height) return null;
    let data;
    try {
      const ctx = overlay.getContext("2d", { willReadFrequently: true });
      if (!ctx) return null;
      data = ctx.getImageData(0, 0, overlay.width, overlay.height).data;
    } catch {
      return null;
    }
    const w = overlay.width;
    const h = overlay.height;
    let minX = w;
    let minY = h;
    let maxX = -1;
    let maxY = -1;
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        if (data[(y * w + x) * 4 + 3] > 128) {
          if (x < minX) minX = x;
          if (x > maxX) maxX = x;
          if (y < minY) minY = y;
          if (y > maxY) maxY = y;
        }
      }
    }
    if (maxX < minX || maxY < minY) return null;
    const spanX = maxX - minX;
    const spanY = maxY - minY;
    if (spanX > w * 0.95 || spanY > h * 0.95) return null;
    const scaleX = targetWidth / w;
    const scaleY = targetHeight / h;
    const cx = ((minX + maxX) / 2) * scaleX;
    const cy = ((minY + maxY) / 2) * scaleY;
    const radius = (((spanX + spanY + 2) / 4) * (scaleX + scaleY)) / 2;
    return [cx, cy, radius];
  }

  function compositePanel(base, overlay) {
    const width = overlay?.width || base.width;
    const height = overlay?.height || base.height;
    if (!width || !height) return null;
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) return null;
    ctx.drawImage(base, 0, 0, width, height);
    if (overlay) ctx.drawImage(overlay, 0, 0, width, height);
    return { canvas, ctx, width, height };
  }

  function renderTemplateMask(img, width, height) {
    const canvas = document.createElement("canvas");
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    if (!ctx) throw new Error("2D canvas unavailable for OOCL template.");
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(img, 0, 0, width, height);
    const { data } = ctx.getImageData(0, 0, width, height);
    const gray = new Float32Array(width * height);
    for (let p = 0, i = 0; p < gray.length; p++, i += 4) {
      gray[p] = data[i] * 0.299 + data[i + 1] * 0.587 + data[i + 2] * 0.114;
    }
    return gray;
  }

  function fireMouseLike(target, type, x, y, buttons) {
    const isPointer = type.startsWith("pointer");
    const init = {
      bubbles: true,
      cancelable: true,
      composed: true,
      view: window,
      clientX: x,
      clientY: y,
      screenX: x,
      screenY: y,
      button: 0,
      buttons,
      detail: 1,
    };
    if (isPointer) {
      init.pointerId = 1;
      init.pointerType = "mouse";
      init.isPrimary = true;
      init.width = 1;
      init.height = 1;
      init.pressure = buttons ? 0.5 : 0;
    }
    const EventCtor = isPointer ? PointerEvent : MouseEvent;
    target.dispatchEvent(new EventCtor(type, init));
  }

  function movePointer(x, y, buttons) {
    fireMouseLike(document, "pointermove", x, y, buttons);
    fireMouseLike(document, "mousemove", x, y, buttons);
  }

  async function performDrag(handle, distance, limit, buildOoclDragPath) {
    const points = buildOoclDragPath(distance, limit);
    const rect = handle.getBoundingClientRect();
    const startX = rect.left + rect.width / 2;
    const startY = rect.top + rect.height / 2;

    // CargoSmart includes the pointer approach in its verification payload.
    const approachX = Math.max(0, startX - 80);
    const approachY = Math.max(0, startY - 30);
    movePointer(approachX, approachY, 0);
    for (let i = 1; i <= 16; i++) {
      const t = i / 16;
      movePointer(
        approachX + (startX - approachX) * t,
        approachY + (startY - approachY) * t,
        0
      );
      await sleep(8 + Math.random() * 10);
    }

    fireMouseLike(handle, "pointerdown", startX, startY, 1);
    fireMouseLike(handle, "mousedown", startX, startY, 1);
    try {
      for (const point of points) {
        movePointer(startX + point.x, startY + point.y, 1);
        await sleep(point.delayMs);
      }
    } finally {
      const last = points[points.length - 1];
      const endX = startX + last.x;
      const endY = startY + last.y;
      fireMouseLike(document, "pointerup", endX, endY, 0);
      fireMouseLike(document, "mouseup", endX, endY, 0);
    }
    return points[points.length - 1].x;
  }

  function getPanelKey(panel, handle) {
    const rect = handle.getBoundingClientRect();
    return [panel.getBoundingClientRect().width, panel.getBoundingClientRect().height, rect.left, rect.top].join("|");
  }

  async function solveCurrentPuzzle() {
    if (state.solving || !state.enabled || !state.autoSolve) return;
    const panel = visibleFirst(".verify-img-panel");
    if (!panel) return;
    const handle = visibleFirst(".verify-move-block");
    if (!handle) return;
    const canvases = Array.from(panel.querySelectorAll("canvas"));
    const base = canvases[0];
    const overlay = canvases[1] || null;
    if (!base || !base.width || !base.height) return;
    if (state.attemptedPanels.has(panel)) return;
    state.attemptedPanels.add(panel);
    state.solving = true;
    hellProxyStatus.set("oocl", "solving");

    const key = getPanelKey(panel, handle);
    state.lastAttemptKey = key;

    try {
      const [{ solveOoclPanel, ooclDragDistance, buildOoclDragPath }, templateImg] = await Promise.all([
        loadSolver(),
        loadTemplateImage(),
      ]);

      const composed = compositePanel(base, overlay);
      if (!composed) throw new Error("OOCL puzzle canvases are empty.");
      const { ctx, width, height } = composed;
      const rgba = ctx.getImageData(0, 0, width, height).data;
      const template = renderTemplateMask(templateImg, width, height);
      const circle = circleFromOverlay(overlay, width, height);

      const imageBox = base.getBoundingClientRect();
      const handleBox = handle.getBoundingClientRect();
      const imageWidthCss = imageBox.width;
      const handleWidthCss = handleBox.width;
      const limit = imageWidthCss - handleWidthCss;
      if (!(imageWidthCss > handleWidthCss && handleWidthCss > 0)) {
        throw new Error("OOCL slider geometry is unavailable.");
      }

      const result = solveOoclPanel({
        rgba,
        width,
        height,
        template,
        circle: circle || undefined,
      });
      console.info(LOG_PREFIX, "estimate", result);
      if (result.status !== "estimated") {
        hellProxyStatus.set("oocl", "failed");
        return { skipped: true, result };
      }

      const distance = ooclDragDistance(result.correction_degrees_ccw, imageWidthCss, handleWidthCss);
      if (!(distance >= 0 && distance <= limit)) {
        throw new Error("OOCL drag distance is outside the slider range.");
      }

      // Guard against the puzzle changing while the local model was running.
      if (!panel.isConnected || state.lastAttemptKey !== key) {
        state.attemptedPanels.delete(panel);
        hellProxyStatus.set("oocl", "retrying");
        return { skipped: true, reason: "puzzle-changed" };
      }

      hellProxyStatus.set("oocl", "checking");
      const dragPixels = await performDrag(handle, distance, limit, buildOoclDragPath);
      console.info(LOG_PREFIX, "dragged", {
        correction_degrees_ccw: result.correction_degrees_ccw,
        drag_pixels: dragPixels,
      });
      return { skipped: false, result, dragPixels };
    } catch (error) {
      console.warn(LOG_PREFIX, error?.message || error);
      hellProxyStatus.set("oocl", "failed");
      return { skipped: true, error: error?.message || String(error) };
    } finally {
      state.solving = false;
    }
  }

  let scanQueued = false;
  function queueScan(delay = 350) {
    if (scanQueued || state.solving) return;
    scanQueued = true;
    clearTimeout(scanTimer);
    scanTimer = setTimeout(() => {
      scanQueued = false;
      solveCurrentPuzzle().catch(() => undefined);
    }, delay);
  }

  window.addEventListener("message", (event) => {
    const data = event.data;
    if (!data || data.source !== "hellproxy-oocl" || data.kind !== "check-response") return;
    const code = data.body && typeof data.body === "object" ? data.body.repCode : undefined;
    if (code === "0000") {
      hellProxyStatus.set("oocl", "solved");
      console.info(LOG_PREFIX, "verification accepted");
    } else if (code !== undefined) {
      hellProxyStatus.set("oocl", "failed");
      console.warn(LOG_PREFIX, "verification rejected", data.body);
    }
  });

  async function refreshSettings() {
    try {
      const stored = await chrome.storage.local.get(["enabled", "oocl_auto_solve"]);
      state.enabled = stored.enabled !== false;
      state.autoSolve = stored.oocl_auto_solve !== false;
      if (state.enabled && state.autoSolve) queueScan();
    } catch {
      // ignore
    }
  }

  chrome.storage.onChanged.addListener((changes, area) => {
    if (area !== "local") return;
    if ("enabled" in changes) state.enabled = changes.enabled.newValue !== false;
    if ("oocl_auto_solve" in changes) state.autoSolve = changes.oocl_auto_solve.newValue !== false;
    if (state.enabled && state.autoSolve) queueScan();
  });

  const observer = new MutationObserver(() => queueScan(300));
  if (document.documentElement) {
    observer.observe(document.documentElement, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["style", "class"],
    });
  } else {
    window.addEventListener("DOMContentLoaded", () => {
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: ["style", "class"],
      });
      queueScan();
    });
  }

  refreshSettings();
  queueScan(600);
})();

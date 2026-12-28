// Pointing at a label opens the stack above that layer.
const layers = [...document.querySelectorAll(".layer")];
const labels = [...document.querySelectorAll(".layers li")];

function highlight(id) {
  for (const el of [...layers, ...labels]) el.classList.toggle("on", el.dataset.layer === id);
  for (const el of layers) el.classList.toggle("up", Number(el.dataset.layer) < Number(id));
}
for (const label of labels) {
  label.addEventListener("pointerenter", () => highlight(label.dataset.layer));
  label.addEventListener("pointerleave", () => highlight("0"));
}

// The popup preview follows the open step, using the extension's own wording.
const popup = document.querySelector(".popup");
const states = {
  waiting: ["Waiting for captcha", "hellProxy is on", "assets/mark-ink.svg"],
  detected: ["reCAPTCHA detected", "Getting ready", "assets/recaptcha.svg"],
  solving: ["Solving captcha", "reCAPTCHA", "assets/recaptcha.svg"],
  solved: ["Solved", "reCAPTCHA", "assets/recaptcha.svg"],
};
let timer;

function show(state) {
  const [title, note, logo] = states[state];
  popup.dataset.state = state;
  popup.querySelector(".p-title").textContent = title;
  popup.querySelector(".p-note").textContent = note;
  popup.querySelector("img").src = logo;
}
for (const step of document.querySelectorAll("[data-step]")) {
  step.addEventListener("toggle", () => {
    if (!step.open) return;
    clearTimeout(timer);
    show(["waiting", "detected", "solving"][step.dataset.step]);
    if (step.dataset.step === "2") timer = setTimeout(show, 2600, "solved");
  });
}

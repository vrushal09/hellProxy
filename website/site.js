// Light and dark mode: follows the system until the visitor picks one.
const root = document.documentElement;
const themeButton = document.querySelector(".theme");
const systemDark = matchMedia("(prefers-color-scheme: dark)");

function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute("aria-pressed", String(theme === "dark"));
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#0D0C0F" : "#FAFAFA";
  hellArt.redraw();
}
function savedTheme() {
  try { return localStorage.getItem("theme"); } catch { return null; }
}
setTheme(root.dataset.theme);
themeButton.addEventListener("click", () => {
  const theme = root.dataset.theme === "dark" ? "light" : "dark";
  try { localStorage.setItem("theme", theme); } catch {}
  setTheme(theme);
});
systemDark.addEventListener("change", () => {
  if (!savedTheme()) setTheme(systemDark.matches ? "dark" : "light");
});

// Pointing at a label opens the stack above that layer.
const labels = [...document.querySelectorAll(".layers li")];
function highlight(id) {
  for (const label of labels) label.classList.toggle("on", label.dataset.layer === String(id));
  hellArt.select(id);
}
for (const label of labels) {
  label.addEventListener("pointerenter", () => highlight(Number(label.dataset.layer)));
  label.addEventListener("pointerleave", () => highlight(0));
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

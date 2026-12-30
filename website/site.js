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

// The nav bar changes once the page leaves the top.
const nav = document.querySelector(".nav");
const updateNav = () => nav.classList.toggle("stuck", scrollY > 8);
addEventListener("scroll", updateNav, { passive: true });
updateNav();

// Small screens: the links open from a menu button.
const burger = document.querySelector(".burger");
function setMenu(open) {
  nav.classList.toggle("open", open);
  burger.setAttribute("aria-expanded", String(open));
}
burger.addEventListener("click", () => {
  nav.classList.add("used"); // animate only real use, not a window resize
  setMenu(!nav.classList.contains("open"));
});
document.addEventListener("click", (event) => {
  if (event.target.closest("#menu a") || !nav.contains(event.target)) setMenu(false);
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || !nav.classList.contains("open")) return;
  setMenu(false);
  burger.focus();
});
matchMedia("(min-width: 701px)").addEventListener("change", () => {
  nav.classList.remove("used");
  setMenu(false);
});

// Pointing at a label opens the stack above that layer.
const labels = [...document.querySelectorAll(".layers li")];
function highlight(id) {
  for (const label of labels) label.classList.toggle("on", label.dataset.layer === String(id));
  hellArt.select(id);
}
for (const label of labels) {
  // A tap toggles the layer; a mouse only needs to hover.
  label.addEventListener("pointerenter", (event) => {
    const again = event.pointerType === "touch" && label.classList.contains("on");
    highlight(again ? 0 : Number(label.dataset.layer));
  });
  label.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "touch") highlight(0);
  });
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
function showStep(step) {
  clearTimeout(timer);
  show(["waiting", "detected", "solving"][step]);
  if (step === "2") timer = setTimeout(show, 2600, "solved");
}

// Steps and questions: one open at a time, at a constant height.
for (const group of document.querySelectorAll(".accordion")) {
  const items = [...group.querySelectorAll(".item")];
  const measure = () => {
    const tallest = Math.max(...items.map((item) => item.querySelector(".answer p").offsetHeight));
    group.style.setProperty("--answer", `${tallest}px`);
  };
  measure();
  addEventListener("resize", measure);
  document.fonts.ready.then(measure);
  requestAnimationFrame(() => group.classList.add("ready"));

  for (const item of items) {
    item.querySelector("button").addEventListener("click", () => {
      if (item.classList.contains("open")) return;
      for (const other of items) {
        other.classList.toggle("open", other === item);
        other.querySelector("button").setAttribute("aria-expanded", String(other === item));
      }
      if (item.dataset.step) showStep(item.dataset.step);
    });
  }
}

// A slim scrollbar drawn over the page: shows while scrolling, and can be dragged.
if (matchMedia("(hover: hover) and (pointer: fine)").matches) {
  const thumb = document.createElement("div");
  thumb.className = "bar-thumb";
  thumb.setAttribute("aria-hidden", "true");
  document.body.append(thumb);
  root.classList.add("has-bar");
  let hide, grab = null;

  const size = () => Math.max(40, innerHeight * innerHeight / root.scrollHeight);
  function place() {
    const room = root.scrollHeight - innerHeight;
    thumb.hidden = room < 1;
    thumb.style.height = `${size()}px`;
    thumb.style.transform = `translateY(${room < 1 ? 0 : scrollY / room * (innerHeight - size())}px)`;
  }
  function reveal() {
    place();
    thumb.classList.add("show");
    clearTimeout(hide);
    hide = setTimeout(() => thumb.classList.remove("show"), 900);
  }
  addEventListener("scroll", reveal, { passive: true });
  new ResizeObserver(place).observe(root);
  addEventListener("resize", place);
  addEventListener("pointermove", (event) => {
    if (event.clientX > innerWidth - 24) reveal();
  }, { passive: true });

  thumb.addEventListener("pointerdown", (event) => {
    event.preventDefault();
    thumb.setPointerCapture(event.pointerId);
    thumb.classList.add("drag");
    grab = { y: event.clientY, from: scrollY };
  });
  thumb.addEventListener("pointermove", (event) => {
    if (!grab) return;
    const scale = (root.scrollHeight - innerHeight) / (innerHeight - size());
    scrollTo({ top: grab.from + (event.clientY - grab.y) * scale, behavior: "instant" });
  });
  thumb.addEventListener("lostpointercapture", () => {
    grab = null;
    thumb.classList.remove("drag");
  });
}

// For 48 hours after a release, a strip at the top announces it.
(async () => {
  const banner = document.querySelector(".release");
  if (!banner) return;
  try {
    const response = await fetch("https://api.github.com/repos/vrushal09/hellProxy-captcha-solver/releases/latest");
    if (!response.ok) return;
    const { tag_name: tag, published_at: published, html_url: url } = await response.json();
    if (!(Date.now() - Date.parse(published) < 48 * 60 * 60 * 1000)) return;
    banner.querySelector("span").textContent = `hellProxy ${tag} is out. Download it`;
    banner.href = url;
    banner.hidden = false;
  } catch {
    // No banner if GitHub can't be reached.
  }
})();

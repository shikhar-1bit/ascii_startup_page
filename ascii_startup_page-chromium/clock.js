const clockStorageKey = "ascii_startup_page_clock";
const defaultClockSettings = { display: "logo", format: "12", ampm: true, scales: { logo: 100, clock: 100, search: 100, shortcuts: 100 }, searchWidth: "410", searchHeight: "64", positionMode: "center-axis", shortcutGapRevision: 1, layoutPresetRevision: 5, positions: { logo: [0, -35], clock: [0, -35], search: [0, 10], shortcuts: [0, 20] } };
let settings = { ...defaultClockSettings, positions: { ...defaultClockSettings.positions } };
try {
  const saved = JSON.parse(localStorage.getItem(clockStorageKey));
  if (saved && typeof saved === "object") {
    settings = { ...settings, ...saved, scales: { ...settings.scales, ...(saved.scales || {}) }, positions: { ...settings.positions, ...(saved.positions || {}) } };
    if (saved.positionMode !== "center-axis") {
      for (const [key, point] of Object.entries(saved.positions || {})) {
        if (!Array.isArray(point)) continue;
        settings.positions[key] = [Number(point[0]) - 50, Number(point[1]) - 50];
      }
    }
    if (saved.shortcutGapRevision !== 1) {
      settings.positions.shortcuts[1] = Math.min(50, Number(settings.positions.shortcuts[1]) + 5);
    }
    if (Number(saved.layoutPresetRevision || 0) < 4) {
      settings.positions.logo = [...defaultClockSettings.positions.logo];
      settings.positions.clock = [...defaultClockSettings.positions.clock];
      settings.positions.search = [...defaultClockSettings.positions.search];
      settings.positions.shortcuts = [...defaultClockSettings.positions.shortcuts];
      settings.scales.logo = defaultClockSettings.scales.logo;
      settings.scales.clock = defaultClockSettings.scales.clock;
    }
    if (Number(saved.layoutPresetRevision || 0) < 5) {
      settings.positions.logo = [...defaultClockSettings.positions.logo];
      settings.positions.clock = [...defaultClockSettings.positions.clock];
    }
    settings.positionMode = "center-axis";
    settings.shortcutGapRevision = 1;
    settings.layoutPresetRevision = 5;
  }
} catch (_) {}

const logoCanvas = document.getElementById("ascii-logo");
const clockHost = document.getElementById("ascii-clock").parentElement;
const displaySelect = document.getElementById("main-display");
const formatSelect = document.getElementById("clock-format");
const ampmToggle = document.getElementById("clock-ampm");
const targetSelect = document.getElementById("position-target");
targetSelect.value = settings.display === "clock" ? "clock" : "logo";
const xSlider = document.getElementById("position-x");
const ySlider = document.getElementById("position-y");
const sizeSlider = document.getElementById("position-size");
const sizeLabel = document.getElementById("position-size-label");
const sizeRow = document.getElementById("position-size-row");
const widthRow = document.getElementById("position-width-row");
const heightRow = document.getElementById("position-height-row");
const searchWidth = document.getElementById("search-width");
const searchHeight = document.getElementById("search-height");
let clockRenderer = null, activeCanvas = null, lastText = "";
let activeSize = "";
new ResizeObserver(() => {
  const logoNode = document.getElementById("position-logo");
  if (logoCanvas.style.height) logoNode.style.height = logoCanvas.style.height;
  paintPositions();
}).observe(logoCanvas);

function clockText(date) {
  const h = date.getHours(), is12 = settings.format.startsWith("12"), seconds = settings.format.endsWith("-seconds");
  const hh = is12 ? String((h % 12) || 12).padStart(2, "0") : String(h).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  const ss = String(date.getSeconds()).padStart(2, "0");
  const time = hh + ":" + mm + (seconds ? ":" + ss : "");
  if (!is12) return time;
  return settings.ampm ? time + (h >= 12 ? " PM " : " AM ") : "  " + time + "  ";
}

function paintPositions() {
  const logoNode = document.getElementById("position-logo");
  if (logoCanvas.style.height) logoNode.style.height = logoCanvas.style.height;
  for (const key of ["logo", "search", "shortcuts"]) {
    const node = key === "shortcuts" ? document.getElementById("shortcuts") : document.getElementById("position-" + key);
    const [x, y] = settings.positions[key];
    const bounds = node.getBoundingClientRect();
    node.style.left = ((innerWidth - bounds.width) / 2 + (innerWidth - bounds.width) * Number(x) / 100) + "px";
    node.style.top = ((innerHeight - bounds.height) / 2 + (innerHeight - bounds.height) * Number(y) / 100) + "px";
  }
  const [x, y] = settings.positions.clock;
  for (const canvas of clockHost.querySelectorAll(".clock-layer")) {
    const bounds = canvas.getBoundingClientRect();
    canvas.style.left = ((innerWidth - bounds.width) / 2 + (innerWidth - bounds.width) * Number(x) / 100) + "px";
    canvas.style.top = ((innerHeight - bounds.height) / 2 + (innerHeight - bounds.height) * Number(y) / 100) + "px";
  }
  document.getElementById("position-x-value").value = xSlider.value;
  document.getElementById("position-y-value").value = ySlider.value;
}

function renderClock(value, transition = true) {
  if (activeCanvas && clockRenderer && value.length === lastText.length) {
    if (value !== lastText) clockRenderer.setText(value);
    lastText = value;
    return;
  }
  if (value === lastText && activeCanvas) return;
  lastText = value;
  if (clockRenderer) clockRenderer.stop();
  const next = document.createElement("canvas");
  next.className = "ascii-clock clock-layer" + (transition ? " clock-enter" : " clock-visible");
  next.setAttribute("role", "img");
  next.setAttribute("aria-label", "Live clock " + value);
  activeSize = String(settings.scales.clock);
  const logoWidth = clockHost.getBoundingClientRect().width;
  const gridWidth = chars => 18 * chars + 9;
  next.style.width = (logoWidth * gridWidth(value.length) / gridWidth(6)) + "px";
  next.style.left = "0px";
  next.style.top = "0px";
  next.style.transform = "none";
  clockHost.append(next);
  const previous = activeCanvas;
  activeCanvas = next;
  clockRenderer = asciiLogo(next, { text: value, fps: 60, intro: false });
  const saved = JSON.parse(localStorage.getItem("ascii_startup_page_theme") || "{}");
  const rgb = value => [0, 2, 4].map(index => parseInt((value || "#e2e2e2").slice(index + 1, index + 3), 16));
  clockRenderer.setColors(rgb(saved.text), rgb(saved.strip || "#7dffbe"));
  paintPositions();
  if (transition) requestAnimationFrame(() => next.classList.add("clock-visible"));
  if (previous) setTimeout(() => { if (previous !== activeCanvas) previous.remove(); }, 450);
}

function applySettings() {
  const display = settings.display;
  logoCanvas.hidden = display !== "logo";
  clockHost.hidden = false;
  for (const canvas of clockHost.querySelectorAll(".clock-layer")) canvas.hidden = display !== "clock";
  displaySelect.value = display;
  formatSelect.value = settings.format;
  ampmToggle.checked = settings.ampm;
  searchWidth.value = settings.searchWidth;
  searchHeight.value = settings.searchHeight;
  const target = targetSelect.value || "logo";
  const size = Number(settings.scales[target] ?? 100);
  sizeLabel.textContent = "Size";
  sizeRow.hidden = false;
  widthRow.hidden = target !== "search";
  heightRow.hidden = target !== "search";
  sizeSlider.min = "50";
  sizeSlider.max = "150";
  sizeSlider.value = String(size);
  document.getElementById("position-size-value").value = size + "%";
  document.documentElement.style.setProperty("--search-width", settings.searchWidth + "px");
  document.documentElement.style.setProperty("--search-height", settings.searchHeight + "px");
  for (const key of ["logo", "search", "shortcuts"]) {
    const node = key === "shortcuts" ? document.getElementById("shortcuts") : document.getElementById("position-" + key);
    if (key === "logo") {
      const scale = Number(settings.scales.logo) / 100;
      node.style.transform = "none";
      node.style.width = `min(${92 * scale}vw, ${1100 * scale}px)`;
    } else {
      node.style.transform = `scale(${Number(settings.scales[key]) / 100})`;
    }
  }
  for (const canvas of clockHost.querySelectorAll(".clock-layer")) {
    const logoWidth = clockHost.getBoundingClientRect().width;
    const gridWidth = chars => 18 * chars + 9;
    canvas.style.width = (logoWidth * gridWidth(lastText.length) / gridWidth(6)) + "px";
    canvas.style.transform = "none";
  }
  activeSize = String(settings.scales.clock);
  document.getElementById("search-width-value").value = settings.searchWidth;
  document.getElementById("search-height-value").value = settings.searchHeight;
  const xy = settings.positions[target];
  xSlider.value = xy[0]; ySlider.value = xy[1];
  paintPositions();
  localStorage.setItem(clockStorageKey, JSON.stringify(settings));
  if (display === "clock") renderClock(clockText(new Date()), !activeCanvas);
}

displaySelect.addEventListener("change", () => {
  settings.display = displaySelect.value;
  if (settings.display === "logo" || settings.display === "clock") targetSelect.value = settings.display;
  applySettings();
});
formatSelect.addEventListener("change", () => { settings.format = formatSelect.value; applySettings(); });
ampmToggle.addEventListener("change", () => { settings.ampm = ampmToggle.checked; applySettings(); });
targetSelect.addEventListener("change", applySettings);
xSlider.addEventListener("input", () => {
  const target = targetSelect.value;
  settings.positions[target][0] = xSlider.value;
  if (target === "logo" || target === "clock") settings.positions[target === "logo" ? "clock" : "logo"][0] = xSlider.value;
  paintPositions();
  localStorage.setItem(clockStorageKey, JSON.stringify(settings));
});
ySlider.addEventListener("input", () => {
  const target = targetSelect.value;
  settings.positions[target][1] = ySlider.value;
  if (target === "logo" || target === "clock") settings.positions[target === "logo" ? "clock" : "logo"][1] = ySlider.value;
  paintPositions();
  localStorage.setItem(clockStorageKey, JSON.stringify(settings));
});
window.addEventListener("resize", () => {
  const logoWidth = clockHost.getBoundingClientRect().width;
  const gridWidth = chars => 18 * chars + 9;
  for (const canvas of clockHost.querySelectorAll(".clock-layer")) {
    canvas.style.width = (logoWidth * gridWidth(lastText.length) / gridWidth(6)) + "px";
  }
  paintPositions();
});
window.addEventListener("shortcutsrendered", paintPositions);
searchWidth.addEventListener("input", () => { settings.searchWidth = searchWidth.value; applySettings(); });
searchHeight.addEventListener("input", () => { settings.searchHeight = searchHeight.value; applySettings(); });
sizeSlider.addEventListener("input", () => {
  const target = targetSelect.value;
  settings.scales[target] = Number(sizeSlider.value);
  if (target === "logo" || target === "clock") settings.scales[target === "logo" ? "clock" : "logo"] = Number(sizeSlider.value);
  applySettings();
});
document.getElementById("reset-layout").addEventListener("click", () => {
  settings.positions = { ...defaultClockSettings.positions };
  settings.scales = { ...defaultClockSettings.scales };
  settings.searchWidth = defaultClockSettings.searchWidth;
  settings.searchHeight = defaultClockSettings.searchHeight;
  applySettings();
});
window.addEventListener("themechange", event => {
  if (clockRenderer) clockRenderer.setColors(event.detail.text, event.detail.strip);
});
applySettings();
setInterval(() => { if (settings.display === "clock") renderClock(clockText(new Date())); }, 1000);


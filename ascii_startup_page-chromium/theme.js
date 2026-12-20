const themeStorageKey = "ascii_startup_page_theme";
const defaultTheme = { background: "#000000", text: "#e2e2e2", strip: "#7dffbe" };
let theme = { ...defaultTheme };

try {
  const savedTheme = JSON.parse(localStorage.getItem(themeStorageKey));
  if (savedTheme && typeof savedTheme === "object") theme = { ...theme, ...savedTheme };
} catch (_) {}

const colorSwatches = {
  background: document.getElementById("background-swatch"),
  text: document.getElementById("text-swatch"),
  strip: document.getElementById("strip-swatch")
};
const picker = document.getElementById("color-picker");
const pickerSurface = document.getElementById("picker-sv");
const pickerCursor = document.getElementById("picker-cursor");
const pickerHue = document.getElementById("picker-hue");
const pickerHex = document.getElementById("picker-hex");
let activeColor = "text";
let hsv = { h: 150, s: 1, v: 1 };

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return [0, 2, 4].map(index => Number.parseInt(value.slice(index, index + 2), 16));
}

function rgbToHex(rgb) {
  return `#${rgb.map(value => Math.max(0, Math.min(255, Math.round(value))).toString(16).padStart(2, "0")).join("")}`;
}

function rgbToHsv([r, g, b]) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
    if (h < 0) h += 360;
  }
  return { h, s: max ? d / max : 0, v: max };
}

function hsvToRgb({ h, s, v }) {
  const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
  let rgb;
  if (h < 60) rgb = [c, x, 0];
  else if (h < 120) rgb = [x, c, 0];
  else if (h < 180) rgb = [0, c, x];
  else if (h < 240) rgb = [0, x, c];
  else if (h < 300) rgb = [x, 0, c];
  else rgb = [c, 0, x];
  return rgb.map(value => (value + m) * 255);
}

function applyTheme() {
  document.documentElement.style.setProperty("--page-bg", theme.background);
  document.documentElement.style.setProperty("--clock-color", theme.text);
  colorSwatches.background.style.backgroundColor = theme.background;
  colorSwatches.text.style.backgroundColor = theme.text;
  colorSwatches.strip.style.backgroundColor = theme.strip;
  logo.setColors(hexToRgb(theme.text), hexToRgb(theme.strip));
  localStorage.setItem(themeStorageKey, JSON.stringify(theme));
  window.dispatchEvent(new CustomEvent("themechange", { detail: { text: hexToRgb(theme.text), strip: hexToRgb(theme.strip) } }));
}

function renderPicker() {
  pickerSurface.style.background = `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${hsv.h} 100% 50%))`;
  pickerCursor.style.left = `${hsv.s * 100}%`;
  pickerCursor.style.top = `${(1 - hsv.v) * 100}%`;
  pickerHue.value = hsv.h;
  pickerHex.value = rgbToHex(hsvToRgb(hsv));
}

function updateActiveColor() {
  theme[activeColor] = rgbToHex(hsvToRgb(hsv));
  applyTheme();
  renderPicker();
}

function openPicker(name) {
  activeColor = name;
  hsv = rgbToHsv(hexToRgb(theme[name]));
  picker.hidden = false;
  renderPicker();
}

function updateSurface(event) {
  const rect = pickerSurface.getBoundingClientRect();
  hsv.s = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
  hsv.v = Math.max(0, Math.min(1, 1 - (event.clientY - rect.top) / rect.height));
  updateActiveColor();
}

for (const [name, swatch] of Object.entries(colorSwatches)) {
  swatch.addEventListener("click", () => openPicker(name));
}

pickerSurface.addEventListener("pointerdown", event => {
  pickerSurface.setPointerCapture(event.pointerId);
  updateSurface(event);
});
pickerSurface.addEventListener("pointermove", event => {
  if (pickerSurface.hasPointerCapture(event.pointerId)) updateSurface(event);
});
pickerSurface.addEventListener("pointerup", event => pickerSurface.releasePointerCapture(event.pointerId));
pickerHue.addEventListener("input", () => {
  hsv.h = Number(pickerHue.value);
  updateActiveColor();
});
pickerHex.addEventListener("change", () => {
  const value = pickerHex.value.trim().replace(/^#?/, "#");
  if (!/^#[0-9a-f]{6}$/i.test(value)) {
    renderPicker();
    return;
  }
  hsv = rgbToHsv(hexToRgb(value));
  updateActiveColor();
});
document.querySelectorAll(".reset-color").forEach(button => button.addEventListener("click", () => {
  const name = button.dataset.color;
  theme[name] = defaultTheme[name];
  applyTheme();
  if (activeColor === name) openPicker(name);
}));
document.getElementById("picker-close").addEventListener("click", () => { picker.hidden = true; });
document.addEventListener("keydown", event => {
  if (event.key === "Escape") picker.hidden = true;
});

applyTheme();


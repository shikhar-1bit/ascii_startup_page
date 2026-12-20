const themeStorageKey = "ascii_startup_page_theme";
const defaultTheme = {
  background: "#000000",
  text: "#e2e2e2",
  strip: "#7dffbe"
};
let theme = { ...defaultTheme };

try {
  const savedTheme = JSON.parse(localStorage.getItem(themeStorageKey));
  if (savedTheme && typeof savedTheme === "object") theme = { ...theme, ...savedTheme };
} catch (_) {}

const colorInputs = {
  background: document.getElementById("background-color"),
  text: document.getElementById("text-color"),
  strip: document.getElementById("strip-color")
};
const colorSwatches = {
  background: document.getElementById("background-swatch"),
  text: document.getElementById("text-swatch"),
  strip: document.getElementById("strip-swatch")
};

function hexToRgb(hex) {
  const value = hex.replace("#", "");
  return [0, 2, 4].map(index => Number.parseInt(value.slice(index, index + 2), 16));
}

function applyTheme() {
  document.documentElement.style.setProperty("--page-bg", theme.background);
  colorInputs.background.value = theme.background;
  colorInputs.text.value = theme.text;
  colorInputs.strip.value = theme.strip;
  colorSwatches.background.style.backgroundColor = theme.background;
  colorSwatches.text.style.backgroundColor = theme.text;
  colorSwatches.strip.style.backgroundColor = theme.strip;
  logo.setColors(hexToRgb(theme.text), hexToRgb(theme.strip));
  localStorage.setItem(themeStorageKey, JSON.stringify(theme));
}

for (const [name, input] of Object.entries(colorInputs)) {
  input.addEventListener("input", () => {
    theme[name] = input.value;
    applyTheme();
  });
  colorSwatches[name].addEventListener("click", () => input.click());
}

applyTheme();

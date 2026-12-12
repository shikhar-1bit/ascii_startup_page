const defaultShortcuts = [
  { name: "Search by image", url: "https://lens.google.com/" },
  { name: "AI Mode", url: "https://www.google.com/ai" },
  { name: "YouTube", url: "https://www.youtube.com/" }
];
const storageKey = "ascii_startup_page_shortcuts";
let shortcuts = defaultShortcuts;

try {
  const saved = JSON.parse(localStorage.getItem(storageKey));
  if (Array.isArray(saved)) shortcuts = saved;
} catch (_) {}

const list = document.getElementById("shortcuts");
const savedList = document.getElementById("saved-shortcuts");
const panel = document.getElementById("panel");

function renderShortcuts() {
  localStorage.setItem(storageKey, JSON.stringify(shortcuts));
  list.replaceChildren(...shortcuts.map(item => {
    const link = document.createElement("a");
    link.className = "shortcut";
    link.href = item.url;
    link.innerHTML = '<span class="shortcut-name"></span><span class="shortcut-url"></span>';
    link.querySelector(".shortcut-name").textContent = `[${item.name}]`;
    return link;
  }));

  savedList.replaceChildren(...shortcuts.map((item, index) => {
    const row = document.createElement("li");
    row.innerHTML = '<span></span><button class="saved-remove" type="button">Remove</button>';
    row.querySelector("span").textContent = `${item.name} — ${new URL(item.url).hostname}`;
    row.querySelector("button").addEventListener("click", () => {
      shortcuts.splice(index, 1);
      renderShortcuts();
    });
    return row;
  }));
}

document.getElementById("customize").addEventListener("click", () => {
  panel.hidden = !panel.hidden;
});

document.getElementById("close-panel").addEventListener("click", () => {
  panel.hidden = true;
});

document.getElementById("shortcut-form").addEventListener("submit", event => {
  event.preventDefault();
  shortcuts.push({
    name: document.getElementById("shortcut-name").value.trim(),
    url: document.getElementById("shortcut-url").value.trim()
  });
  event.target.reset();
  renderShortcuts();
});

renderShortcuts();

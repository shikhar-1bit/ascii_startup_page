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
const scribbleCharacters = "░▒▓<>/\\*+=~!?";

function attachScribble(link, nameNode, label) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  let timer = 0;
  const animate = () => {
    clearInterval(timer);
    let frame = 0;
    timer = setInterval(() => {
      frame++;
      const locked = Math.floor(label.length * frame / 7);
      nameNode.textContent = Array.from(label, (character, index) => {
        if (character === "[" || character === "]" || index < locked) return character;
        return scribbleCharacters[Math.floor(Math.random() * scribbleCharacters.length)];
      }).join("");
      if (frame >= 7) {
        clearInterval(timer);
        nameNode.textContent = label;
      }
    }, 38);
  };
  link.addEventListener("pointerenter", animate);
  link.addEventListener("focus", animate);
}

function renderShortcuts() {
  localStorage.setItem(storageKey, JSON.stringify(shortcuts));
  list.replaceChildren(...shortcuts.map(item => {
    const link = document.createElement("a");
    link.className = "shortcut";
    link.href = item.url;
    link.innerHTML = '<span class="shortcut-name"></span><span class="shortcut-url"></span>';
    const nameNode = link.querySelector(".shortcut-name");
    const label = `[${item.name}]`;
    nameNode.textContent = label;
    nameNode.setAttribute("aria-hidden", "true");
    link.setAttribute("aria-label", item.name);
    attachScribble(link, nameNode, label);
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
  window.dispatchEvent(new Event("shortcutsrendered"));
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

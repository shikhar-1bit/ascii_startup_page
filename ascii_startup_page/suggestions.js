const searchForm = document.querySelector(".search");
const queryInput = document.querySelector(".query");
const suggestionsBox = document.getElementById("suggestions");
const extensionApi = typeof browser !== "undefined" ? browser : chrome;
let suggestionItems = [];
let activeSuggestion = -1;
let suggestionTimer;
let suggestionRequestId = 0;

function hideSuggestions() {
  suggestionItems = [];
  activeSuggestion = -1;
  suggestionsBox.replaceChildren();
  suggestionsBox.hidden = true;
  queryInput.removeAttribute("aria-activedescendant");
}

function chooseSuggestion(value) {
  queryInput.value = value;
  hideSuggestions();
  searchForm.requestSubmit();
}

function updateActiveSuggestion() {
  const buttons = suggestionsBox.querySelectorAll(".suggestion");
  buttons.forEach((button, index) => {
    button.setAttribute("aria-selected", index === activeSuggestion ? "true" : "false");
  });
  if (activeSuggestion >= 0) {
    queryInput.setAttribute("aria-activedescendant", `suggestion-${activeSuggestion}`);
  } else {
    queryInput.removeAttribute("aria-activedescendant");
  }
}

function showSuggestions(items) {
  suggestionItems = items;
  activeSuggestion = -1;
  suggestionsBox.replaceChildren(...items.map((item, index) => {
    const button = document.createElement("button");
    button.className = "suggestion";
    button.id = `suggestion-${index}`;
    button.type = "button";
    button.setAttribute("role", "option");
    button.setAttribute("aria-selected", "false");
    button.textContent = item;
    button.addEventListener("mousedown", event => event.preventDefault());
    button.addEventListener("click", () => chooseSuggestion(item));
    return button;
  }));
  suggestionsBox.hidden = items.length === 0;
}

async function fetchSuggestions(value) {
  const requestId = ++suggestionRequestId;
  try {
    const result = await extensionApi.runtime.sendMessage({
      type: "get-search-suggestions",
      value
    });
    if (requestId !== suggestionRequestId || queryInput.value.trim() !== value) return;
    showSuggestions(Array.isArray(result?.suggestions) ? result.suggestions : []);
  } catch (_) {
    if (requestId === suggestionRequestId) hideSuggestions();
  }
}

queryInput.addEventListener("input", () => {
  clearTimeout(suggestionTimer);
  hideSuggestions();
  const value = queryInput.value.trim();
  if (!value) {
    suggestionRequestId++;
    return;
  }
  suggestionTimer = setTimeout(() => fetchSuggestions(value), 180);
});

queryInput.addEventListener("keydown", event => {
  if (suggestionsBox.hidden || suggestionItems.length === 0) return;
  if (event.key === "ArrowDown") {
    event.preventDefault();
    activeSuggestion = (activeSuggestion + 1) % suggestionItems.length;
    updateActiveSuggestion();
  } else if (event.key === "ArrowUp") {
    event.preventDefault();
    activeSuggestion = activeSuggestion <= 0 ? suggestionItems.length - 1 : activeSuggestion - 1;
    updateActiveSuggestion();
  } else if (event.key === "Enter" && activeSuggestion >= 0) {
    event.preventDefault();
    chooseSuggestion(suggestionItems[activeSuggestion]);
  } else if (event.key === "Escape") {
    hideSuggestions();
  }
});

queryInput.addEventListener("blur", () => setTimeout(hideSuggestions, 120));
searchForm.addEventListener("submit", hideSuggestions);


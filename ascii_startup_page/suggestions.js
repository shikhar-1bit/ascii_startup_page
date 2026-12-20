const searchForm = document.querySelector(".search");
const queryInput = document.querySelector(".query");
const suggestionsBox = document.getElementById("suggestions");
let suggestionItems = [];
let activeSuggestion = -1;
let suggestionTimer;
let suggestionRequest;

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
    const selected = index === activeSuggestion;
    button.setAttribute("aria-selected", selected ? "true" : "false");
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
  suggestionRequest?.abort();
  suggestionRequest = new AbortController();
  try {
    const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&q=${encodeURIComponent(value)}`;
    const response = await fetch(url, { signal: suggestionRequest.signal });
    if (!response.ok) throw new Error(`Suggestion request failed: ${response.status}`);
    const data = await response.json();
    if (queryInput.value.trim() !== value) return;
    showSuggestions(Array.isArray(data[1]) ? data[1].slice(0, 6) : []);
  } catch (error) {
    if (error.name !== "AbortError") hideSuggestions();
  }
}

queryInput.addEventListener("input", () => {
  clearTimeout(suggestionTimer);
  hideSuggestions();
  const value = queryInput.value.trim();
  if (!value) {
    suggestionRequest?.abort();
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

const searchPreferencesKey = "ascii_startup_page_search_preferences";
const defaultSearchPreferences = { mode: "page", showPageSearch: true };
let searchPreferences = { ...defaultSearchPreferences };

try {
  const savedPreferences = JSON.parse(localStorage.getItem(searchPreferencesKey));
  if (savedPreferences && typeof savedPreferences === "object") {
    searchPreferences = { ...searchPreferences, ...savedPreferences };
  }
} catch (_) {}

const searchMode = document.getElementById("search-mode");
const showPageSearch = document.getElementById("show-page-search");

function applySearchPreferences() {
  document.body.classList.toggle("hide-page-search", !searchPreferences.showPageSearch);
  searchMode.value = searchPreferences.mode;
  showPageSearch.checked = searchPreferences.showPageSearch;
  localStorage.setItem(searchPreferencesKey, JSON.stringify(searchPreferences));
}

searchMode.addEventListener("change", () => {
  searchPreferences.mode = searchMode.value;
  applySearchPreferences();
});

showPageSearch.addEventListener("change", () => {
  searchPreferences.showPageSearch = showPageSearch.checked;
  applySearchPreferences();
});

applySearchPreferences();


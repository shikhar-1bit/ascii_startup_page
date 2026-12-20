const query = document.querySelector(".query");
let storedSearchPreferences = {};
try { storedSearchPreferences = JSON.parse(localStorage.getItem("ascii_startup_page_search_preferences") || "{}"); } catch (_) {}
if (storedSearchPreferences.mode === "browser") {
  // Leave focus in Firefox's address bar for users who prefer native search.
} else {
function focusSearch() {
  query.focus({ preventScroll: true });
}

window.addEventListener("pageshow", focusSearch);
focusSearch();
setTimeout(focusSearch, 0);

// Firefox keeps focus in the address bar on a fresh new tab. Re-open the new
// tab page in a replacement tab so the page gets keyboard focus instead.
if (!location.search) {
  (async () => {
    const tab = await browser.tabs.getCurrent();
    const props = { url: browser.runtime.getURL("index.html?focused"), active: true };
    if (tab && tab.index >= 0) props.index = tab.index;
    if (tab && tab.windowId >= 0) props.windowId = tab.windowId;
    await browser.tabs.create(props);
    if (tab && tab.id != null) await browser.tabs.remove(tab.id);
  })();
}
}

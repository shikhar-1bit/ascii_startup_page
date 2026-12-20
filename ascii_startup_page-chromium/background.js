const extensionApi = typeof browser !== "undefined" ? browser : chrome;

extensionApi.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (!message || message.type !== "get-search-suggestions") return;

  const url = `https://suggestqueries.google.com/complete/search?client=firefox&hl=en&q=${encodeURIComponent(message.value)}`;
  fetch(url)
    .then(response => response.ok ? response.json() : [])
    .then(data => sendResponse({
      suggestions: Array.isArray(data[1]) ? data[1].slice(0, 6) : []
    }))
    .catch(() => sendResponse({ suggestions: [] }));

  return true;
});


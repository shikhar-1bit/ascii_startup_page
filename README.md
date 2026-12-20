# ascii_startup_page

A minimal animated ASCII search and startup page for Firefox and Chromium-based browsers.

## Builds

- `ascii_startup_page/` — Firefox build with New Tab and homepage support.
- `ascii_startup_page-chromium/` — Chromium build with New Tab support.
- `ascii_startup_page-bookmarks-preview/` — interactive UI preview for the customizable shortcuts.

## Features

- Animated ASCII wordmark.
- Google search field.
- In-page Google search suggestions while typing.
- Choice between the page search box and the browser address bar.
- Option to hide the page search box.
- Customizable background, ASCII text, and animated strip colors.
- Customizable text shortcuts.
- Add and remove shortcuts from the `#` settings panel.
- Shortcuts persist locally in the browser.
- No tracking or remote code; search suggestions use Google’s suggestion service.

## Installation

### Firefox

Install the extension from [Firefox Add-ons (AMO)](https://addons.mozilla.org/en-US/firefox/addon/ascii_startup_page/). The same installation works in Firefox and Firefox Nightly.

Alternatively, download the `.xpi` from [Releases](https://github.com/shikhar-1bit/ascii_startup_page/releases), open `about:addons`, click the gear menu, and choose **Install Add-on From File**.

### Chromium

Open `chrome://extensions`, enable Developer mode, click **Load unpacked**, and select `ascii_startup_page-chromium/`.

## License

MIT. See [LICENSE](LICENSE).

# ascii_startup_page

A minimal animated ASCII search and startup page for Firefox and Chromium-based browsers.

## Builds

- `ascii_startup_page/` — Firefox build with New Tab and homepage support.
- `ascii_startup_page-chromium/` — Chromium build with New Tab support.
- `ascii_startup_page-bookmarks-preview/` — interactive UI preview for the customizable shortcuts.

## Features

- Animated ASCII wordmark.
- Google search field.
- Customizable text shortcuts.
- Add and remove shortcuts from the `#` settings panel.
- Shortcuts persist locally in the browser.
- No tracking, permissions, or remote code.

## Installation

### Firefox

Load `ascii_startup_page/manifest.json` through `about:debugging` for local testing, or install a Mozilla-signed XPI.

### Chromium

Open `chrome://extensions`, enable Developer mode, click **Load unpacked**, and select `ascii_startup_page-chromium/`.

## License

MIT. See [LICENSE](LICENSE).

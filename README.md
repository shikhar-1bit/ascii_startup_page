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

#### Normal Firefox

Normal Firefox does not install unsigned extensions permanently. For temporary testing:

1. Open `about:debugging`.
2. Select **This Firefox**.
3. Click **Load Temporary Add-on**.
4. Select `ascii_startup_page/manifest.json` (or `ascii_startup_page-firefox-1.0.1.xpi`).

The extension will be removed when Firefox restarts. A permanent installation requires a Mozilla-signed XPI.

#### Firefox Nightly

Nightly can install this unsigned extension for testing:

1. Open `about:config` and accept the warning.
2. Set `xpinstall.signatures.required` to `false`.
3. Open `about:addons`, click the gear menu, choose **Install Add-on From File**, and select `ascii_startup_page-firefox-1.0.1.xpi`.

To reset Nightly to its normal security behavior, set `xpinstall.signatures.required` back to `true` afterward.

### Chromium

Open `chrome://extensions`, enable Developer mode, click **Load unpacked**, and select `ascii_startup_page-chromium/`.

## License

MIT. See [LICENSE](LICENSE).

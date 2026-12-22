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

### Hide Firefox's extension label in the address bar (optional)

Firefox shows an **Extension (ascii_startup_page)** badge in the address bar when this page opens. To hide it:

1. Open `about:support` and click **Open Directory** next to **Profile Directory**.
2. In that profile directory, create a folder named `chrome` if it does not exist. Create or edit `chrome/userChrome.css` and add:

   ```css
   #identity-box.extensionPage {
     display: none !important;
   }
   ```

3. Open `about:config`, set `toolkit.legacyUserProfileCustomizations.stylesheets` to `true`, then restart Firefox.

This hides the badge on all extension pages, not only this startup page. To restore it, remove the CSS rule and restart Firefox. Firefox updates may require adjusting the rule.

### Chromium

Open `chrome://extensions`, enable Developer mode, click **Load unpacked**, and select `ascii_startup_page-chromium/`.

## License

MIT. See [LICENSE](LICENSE).

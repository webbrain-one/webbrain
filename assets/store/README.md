# WebBrain store assets

Open [WebBrain.html](WebBrain.html) from a local checkout. It works offline with the neighboring files. Choose a language and switch between Chrome, Firefox Add-ons and Mac App Store listings. Copy each field separately or download the ZIP for a store. The screenshot gallery is for Chrome only. Click a preview to enlarge it. Use the arrow keys to browse and Escape to close. Open a PNG in its own tab to save it individually. Unzip the language bundle before uploading the numbered PNGs.

The five images follow the public Chrome Web Store gallery order on 2026-12-14, excluding the video. They cover flight search, page questions, model selection, workflows and SafeSocial. These are localized adaptations. The workflow illustration retains the original embedded search page, and the SafeSocial card retains the blurred feed. The base English artwork and extension onboarding images remain separate.

## Store languages

Both archives include all 23 languages. Top-level folders use store locale codes. The viewer flags other translations as reference copy and puts them under `reference/` in each archive. Check the dashboard before uploading. Never submit reference copy under another language.

- [App Store Connect](https://developer.apple.com/help/app-store-connect/reference/app-information/app-store-localizations/) lists 21 of these languages. Persian and Filipino remain available in the native app.
- [Mozilla’s production locale list](https://github.com/mozilla/addons-server/blob/master/src/olympia/core/languages.py) includes 16. Verify Arabic, Bengali, Filipino, Hindi, Indonesian, Malay and Thai in Developer Hub before use. The production site list may differ from the languages available for listings.

## Sources

- [platform-copy.txt](platform-copy.txt) contains a block per language. Each block starts with the locale code, then one line each for the host title, enabled state, setup instructions, settings button and error message. The next six lines contain the Safari subtitle, keywords, introduction, workflow details, privacy disclosure and Firefox screenshot requirements.
- [platforms.mjs](platforms.mjs) builds the Firefox and Safari archives, platforms.js and the [native string catalog](../../integrations/safari/Host/Localizable.xcstrings). Edit the source copy and rebuild. The Safari action disclosure comes from the Firefox UI dictionaries shared with Safari. Firefox uses the shared descriptions with its own full-page capture requirements.

- [Long descriptions](../chrome-store-descriptions/) provide the text for the clipboard and the ZIP. The short descriptions live in the [extension locale folders](../../src/chrome/_locales/).
- [copy.txt](copy.txt) holds one block per Chrome locale. Each block starts with the code, followed by five lines in screenshot order. The fields on each line are separated by vertical bars. The renderer also reads existing translations from the [UI dictionaries](../../src/chrome/src/ui/locales/).
- [render.mjs](render.mjs) uses the [store artwork renderer](../webstore-explainer-2026/render.mjs) and [slides.css](slides.css). The workflow and SafeSocial boards adapt the previous layouts from b3d0e61a8 and 73ebe4f03. The localized renderer writes only to [screenshots](screenshots/).
- [build.mjs](build.mjs) generates descriptions.js and the description archive. The gallery reads this file directly so it does not need a web server.

## Rebuild and verify

Run from the repository root with the project dependencies, Playwright Chromium, Python 3, zip and unzip installed. The reference renders use macOS system fonts for scripts outside the bundled fonts.

```sh
node assets/store/render.mjs
node assets/store/build.mjs
node assets/store/check.mjs
```

Pass locale codes to limit rendering, for example `node assets/store/render.mjs nl tr zh_CN`. For a description-only edit run just the build and check commands. The check uses a simulated clipboard, verifies all PNG dimensions and archive contents, and checks the native catalog and exercises all four tabs in Chromium.

# WebBrain store assets

Open [WebBrain.html](WebBrain.html) from a local checkout. It works offline with the neighboring files. Choose the dashboard language once and switch between Screenshots and Descriptions. Click a preview to enlarge it. Use the arrow keys to browse and Escape to close. Open a PNG in its own tab to save it individually. Unzip the language bundle before uploading the numbered PNGs.

The five images follow the public Chrome Web Store gallery order on 2026-12-14, excluding the video. They cover flight search, page questions, model selection, workflows and SafeSocial. These are localized adaptations. The workflow illustration retains the original embedded search page, and the SafeSocial card retains the blurred feed. The base English artwork and extension onboarding images remain separate.

## Sources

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

Pass locale codes to limit rendering, for example `node assets/store/render.mjs nl tr zh_CN`. For a description-only edit run just the build and check commands. The check uses a simulated clipboard, verifies all PNG dimensions and archive contents, and exercises both views in Chromium.

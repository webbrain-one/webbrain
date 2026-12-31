<p align="center">
  <img src="assets/icons/murshid-256.png" alt="Murshid logo" width="92">
</p>

<h1 align="center">Murshid</h1>

<p align="center">
  <em>Mürşid</em> (Ottoman Turkish, from Arabic مرشد): one who shows the way.<br>
  A dual-engine, AI-native browser built around WebBrain.
</p>

<p align="center">
  <a href="https://murshid.one">Website</a> ·
  <a href="https://murshid.one/arc/">For Arc users</a> ·
  <a href="docs/engines.md">Chromium &amp; Blood Browser</a> ·
  <a href="docs/agents.md">Agents &amp; Local MCP</a> ·
  <a href="https://webbrain.one">WebBrain</a> ·
  <a href="../../LICENSE">GPL-3.0-or-later</a>
</p>

<p align="center">
  <a href="https://murshid.one/#tour">
    <picture>
      <source media="(prefers-reduced-motion: reduce)" srcset="web/art/screenshot/murshid-webbrain-1x.webp">
      <img src="docs/images/murshid-at-work.gif" width="960" alt="Murshid shows a WebBrain summary of the Mevlevi Order, then highlights session sharing in Blood, subscription usage, and profiles.">
    </picture>
  </a>
</p>

Browse with **Chromium** or **Blood Browser**. Click **Blood** in the
address bar or choose **View with Blood** from a page’s context menu.
Follow links, type, scroll and navigate in a separate Blood window. You can
also start from **New Blood window** in the browser menu. No model is needed.

**View with Blood** uses your Chromium session on the site you opened.
Chromium handles cookies and syncs that site's `localStorage` with Blood.
When the window opens, Blood also starts with a copy of the original tab's
`sessionStorage` and [compatible IndexedDB databases](docs/engines.md#what-the-shared-session-covers).
Changes to these two copies stay in Blood. The site may still require sign-in.
Signing out in either engine can sign you out of both. Click **Chromium** beside the
address to reload as a **Guest**.
New Blood windows and other sites use guest mode. **Tab snapshot** shows
a read-only local copy of the original Chromium page.

For background research add a trusted HTTPS site in **Settings → Background
research**. Enable **Use Chromium session** separately for each site where
WebBrain may use your cookies. Chromium requests the document and Blood
renders the returned HTML offline. Private content can reach your model.
Local MCP reads via `research_read` always use guest mode.

**Available in 0.2.0.** The Mac installer includes Blood for Apple Silicon
on macOS 15 or later. The Linux x64 packages include Blood and require
Bubblewrap for it to run. Windows, Intel Macs and older supported macOS
versions use Chromium. Linux arm64 users can [run from source](#run-it).
See [how the engines work](docs/engines.md) for examples and limitations.

The stop button next to **Blood** cancels active reads. Address bar prompts
open the docked panel beside your page. The WebBrain button respects your
preference for the in-page overlay.

## Browser features

- **One compact toolbar.** Tabs start underneath it. Click the sidebar icon
  to move them to the side or back. Murshid remembers the position per profile.
  The sidebar includes pinned links, folders, open tabs, Boosts and Easels.
- **Tabs, groups, sleeping & Peek.** Horizontal or vertical tabs with drag to
  reorder, `chrome.tabGroups` colored tab groups, reopen closed tabs,
  session capture/restore across restarts (`app/session-store.js`), automatic
  tab sleeping after 30 minutes and discarding after 4 hours (`app/tab-sleep.js`),
  `Shift+Click` Peek previews (`app/peek.js`), isolated Incognito windows
  (`Cmd/Ctrl+Shift+N`), and standalone app windows.
- **WebBrain preinstalled.** The extension in `../../src/chrome` is loaded into
  every non-incognito profile. The toolbar's WebBrain button opens its overlay
  or side panel. You can also invoke WebBrain right from `⌘T` / `⌘L` using
  `@`, `?`, `/ask`, or `/act` (and see a floating Agent Toast with one-click
  **Stop** whenever an agent mutates a page).
- **WebBrain's new tab page preinstalled**, and switched on for new profiles.
- **WebBrain Companion, embedded.** The installers ship the companion
  (`../webbrain-systray`) inside Murshid: one install, no separate download.
  Murshid starts it in the background (`--background`, no panel) when it is not
  already running, from `resources/companion` or a normal Companion install,
  and its icon sits in the system tray as before. Next to the WebBrain button
  the toolbar has a **quota button**: it shows the least remaining usage
  window across the subscriptions the companion serves and WebBrain Compass
  (our own cloud service), and its menu lists each with its windows and
  reset times, plus Compass sign-up and billing.
- **Ad blocking, HTTPS-Only & non-modal permissions.** Built-in EasyList,
  EasyPrivacy and uBlock Unbreak blocking with optional **Strict** rules,
  custom lists and rules (`app/adblock/`), opt-in **HTTPS-Only** upgrades
  (`app/https-only.js`), and an inline non-blocking permission bar saved per
  origin (`app/permissions.js`).
- **Opt-in Local MCP Server.** Local Unix socket / Windows named pipe JSON-RPC
  server (`--mcp` stdio bridge) for external coding agents, with per-client
  approval and strict privacy guardrails (see [`docs/agents.md`](docs/agents.md)).

The homepage (`web/`), Arc landing page (`web/arc/`), and online Docs & Agents
guide (`web/docs/`) are static pages served from `apps/murshid/web/`.

## Browser profiles

Choose the profile icon in the toolbar and **Manage profiles** to create,
rename, or open a profile. Each profile runs in its own process with its own
tabs, cookies, history, site permissions, saved tabs, WebBrain storage and local
MCP approvals. Selecting an open profile brings its window to the front.
Incognito windows stay temporary and do not offer profile management.

- **Existing installations** open as Default in their original directory.
  No browser data moves. Renaming Default keeps the directory and all existing
  connections. Default cannot be archived.
- **Startup** opens Default unless you choose **Choose a profile** or
  **Reopen previous profiles** in Settings. Restoring tabs remains a separate
  setting inside each profile. Launching Murshid with a URL or file goes
  straight to Default unless a profile was explicitly selected.
- **Archive** hides a closed profile and retains its files and pairing key.
  Choose **Restore** in Settings to bring it back.

Profiles share the operating system account, the usual Downloads folder and
WebBrain Companion. Only Default updates Companion's shared billing identity.
Anyone with access to this Murshid installation can open the other profiles.
See [connecting agents to individual profiles](docs/agents.md#using-multiple-profiles).

The first change to a profile or startup preference creates
`murshid-profiles.sqlite` in the original user data directory (or
`MURSHID_PROFILE` override). Ordinary startup and viewing Settings leave
the single-profile layout unchanged. Each additional profile lives under
`profiles/<id>/`. Back up the whole directory with Murshid closed.
If the index is unreadable, Default can still start with management disabled.
An explicit `--profile-id=<id>` launch fails if that profile is unavailable.
If none of the profiles selected for restoration can be opened, Murshid
offers the picker. Missing folders stay untouched.

## Continue from Chrome

1. In a regular Chrome window, right-click the updated WebBrain extension icon and choose **Murshid**. Select the sites you want to open and leave Chrome open.
2. Choose **Continue from Chrome** during Murshid setup or in Settings. Drag the selection onto the page or save the list in Chrome and choose the file in Murshid.
3. Check the addresses. Open up to ten sites at a time in the current regular Murshid profile. For [Roblox Quick Login](https://en.help.roblox.com/hc/en-us/articles/360056582012-Quick-Login) and [Jellyfin Quick Connect](https://jellyfin.org/docs/general/server/quick-connect/), follow the site's instructions and use **Open approval page** in Chrome. Only approve a request you started yourself. Jellyfin requires a server with Quick Connect enabled and the standard HTTPS web client path.

WhatsApp Web, Telegram Web, Discord and Steam offer sign-in shortcuts using their mobile apps. Other sites open at their home page and may ask you to sign in. Each service controls its own sign-in requirements.

The list contains only selected HTTPS site addresses and a standard web client path for recognized Jellyfin servers. Keep saved lists private. Private tabs, browsing history, deep links, passwords, sign-in codes, cookies and browser storage stay in Chrome.

## The address bar & Command Bar

`Cmd/Ctrl+L` or `Cmd/Ctrl+K` focuses the address bar. With vertical tabs,
`Cmd/Ctrl+T` also opens it as a command bar. It completes as you type:

- **Inline completion.** Type the start of a site you have typed before, or
  visited at least twice, and the rest of its address is filled in and
  selected. Keep typing to replace it, Backspace to drop it, or Enter to go.
  After a `/` it completes whole pages.
- **Ask or act with WebBrain.** Start with `@`, `@webbrain`, `?`, `/ask`, or
  `/act` to send a prompt straight to WebBrain (`askWebBrainPrompt` in
  `app/crx/bridge.js`), or pick the **Ask WebBrain** suggestion shown on
  multi-word queries (hidden in Incognito windows).
- **Site Search (`Tab`), Commands (`>`), Tabs (`%`) & Recently Closed.** Type a built-in
  keyword (`yt`, `gh`, `wiki`, `mdn`, `npm`, `reddit`, `ddg`, `g`) and press
  `Tab` to search that site directly; prefix `>` for browser actions (toggle
  sidebar, create easel, boost site, sleep tab, settings, HTTPS-Only);
  prefix `%` to filter open tabs; or match recently closed tabs.
- **Suggestions & learned ranking.** Matches open tabs, history pages, past
  searches, and optional search engine suggestions, boosted dynamically by
  previous picks (`<profile>/murshid-omnibox-prefs.json`). Up/Down and Tab move
  through the list; Esc closes it and puts back what you typed; Shift+Delete
  removes a history entry; Alt+Enter opens in a new tab; Ctrl+Enter turns
  `example` into `www.example.com`.

History is kept in `<profile>/murshid-history.json` (up to 5,000 pages, the
least used dropped first; never written in Incognito windows) and never leaves
the computer. Search suggestions send what you type to the chosen search
engine, without cookies; skipped for `@`/`?`/`>`/`%` modes, addresses with a
scheme, local and private hosts and file paths, and switched off entirely with
*Show search suggestions* in Settings.

The list is its own small view (`app/omnibox-popup.js`, `app/ui/popup.*`)
because the tab views are drawn above the browser chrome; matching and ranking
are in `app/omnibox.js`, the history store in `app/history.js`.

## Tabs and sidebar

Click the toolbar's sidebar icon or use the Toggle Sidebar command. Both
positions show the same tabs. Existing Spaces share one view within each
profile. Saved favorites move to Pinned on first use. Existing pins keep their folders.

- **History → Recently Closed** lets you search and reopen closed pages.
  Clearing browsing history also clears this list.
  Automatic closing is off by default. Enable it in Settings to close
  eligible tabs after 24 hours of inactivity in either position.
  Active, pinned, favorite, audible, recording, loading, edited and
  agent-controlled tabs are excluded.
- **Boosts & Element Zapper (`<profile>/murshid-boosts.json`, `murshid://boost`).**
  Per-host CSS (and optional JS) plus a click-to-zap inspector inside a closed
  Shadow DOM (`ZAPPER_SCRIPT`) to hide page elements permanently.
- **Easels (`<profile>/murshid-easels.json`, `murshid://easel`).** Local
  freeform boards for sticky notes, link cards, captured images, and sketches.
  Choose a unique name to create a board. Changes save automatically.
  In regular profiles, **New tab notes** above the canvas shares one local
  scratchpad with WebBrain's new tab. Expand it to start a note. Edits and
  deletions in either place update the other, even across open Easel tabs.
  You can edit it without a board or an open new tab. **Copy to board** makes
  an independent, editable card. Only that copy is saved with the board.

## Tabs, Sleeping, Sessions, Peek & Security

- **Tab Sleeping (`app/tab-sleep.js`).** When enabled in Settings, background
  tabs freeze after 30 minutes and discard their renderer after 4 hours,
  reloading automatically on click. Active, audible, recording, form-dirty,
  agent-controlled, pinned, favorite, and `murshid://` tabs stay awake.
- **Session Capture & Restore (`app/session-store.js`).** Debounced atomic
  snapshots in `<profile>/murshid-session.json` restore windows, bounds, Space
  IDs, pins, and tab groups on launch. Incognito and app-mode windows are never
  captured.
- **Peek (`app/peek.js`) & Page-First Shortcuts (`app/commands-preload.js`).**
  `Shift+Click` (or *Peek link* in the context menu) opens a centered card view;
  `Esc` dismisses it and `Cmd/Ctrl+O` promotes it to a tab. `Mod+F`, `Mod+K`,
  and `Mod+S` let the active web page handle `keydown` first and invoke Murshid
  only when unhandled.
- **HTTPS-Only Mode (`app/https-only.js`).** Upgrades top-level `http://`
  navigations to `https://` (skipping `localhost`, single-label/private hosts,
  and per-session user exceptions), detects immediate downgrade redirects, and
  presents `murshid://error?mode=https` with an explicit *Continue to HTTP site*
  button.
- **Inline Persistent Permissions (`app/permissions.js`).** Prompts queue in a
  non-blocking `#permission-bar` below the toolbar, persist per origin in
  `<profile>/murshid-permissions.json`, and can be inspected or reset per origin
  in `murshid://settings`.

## Privacy and Security

Choose **Settings → Privacy and Security** in each profile. **Standard** keeps
your current choices. **Enhanced** limits third-party HTTP cookies, referrers,
device hints and WebRTC address exposure. **Strict** also restricts permissions
and network connections, which can affect calls and embedded sign-in.

Use the site icon in the address bar to switch a single origin back to Standard
for this session or this profile. WebRTC stays at the profile level. Reload
affected pages after a change. See the [privacy guide and measured limits](docs/privacy/README.md)
for examples, Incognito behavior and verification instructions.

## Ad and tracker blocking

Murshid blocks ads and trackers by default, with
[Ghostery's adblocker library](https://github.com/ghostery/adblocker)
(`@ghostery/adblocker`, MPL-2.0) and these filter lists:

| List | Source | Licence |
|---|---|---|
| EasyList, by the EasyList authors | `https://easylist.to/easylist/easylist.txt` | GPL-3.0-or-later or CC BY-SA 3.0 ([licence](https://easylist.to/pages/licence.html)) |
| EasyPrivacy, by the EasyList authors | `https://easylist.to/easylist/easyprivacy.txt` | GPL-3.0-or-later or CC BY-SA 3.0 |
| uBlock filters – Unbreak, by the uBlock Origin contributors ([uAssets](https://github.com/uBlockOrigin/uAssets)) | `https://ublockorigin.github.io/uAssets/filters/unbreak.txt` | GPL-3.0 ([licence](https://github.com/uBlockOrigin/uAssets/blob/master/LICENSE)) |

The lists are used as published; Murshid ships them, compiled into the
library's engine format, under the GPL-3.0.

- **How.** Electron keeps one listener per webRequest event and session, and
  Murshid's are in `app/identity.js` (client hints, and WebBrain's
  `chrome.webRequest`), so the library's `enableBlockingInSession()` is not
  used. Those listeners ask `app/adblock/` instead: `onBeforeRequest` cancels
  what a list blocks, and `onHeadersReceived` adds a list's `$csp` policy to a
  page as a header of its own, so the site's own policy still applies. Element
  hiding (`##` rules) comes from the library's Electron preload
  (`@ghostery/adblocker-electron-preload`), in top frames, answered by
  `app/adblock/`. Not applied: scriptlets (`+js`), procedural selectors, HTML
  filtering and `$removeparam`. `$redirect` filters cancel the request, as
  Chromium refuses the library's `data:` stand-ins.
- **Never filtered:** pages themselves (a listed site still opens), Murshid's
  own pages and requests (search suggestions, downloads, list updates), and
  anything from an extension: WebBrain's worker, side panel, offscreen
  documents and new tab page. Only the browsing session is filtered; other
  sessions are not. WebBrain's `chrome.webRequest` still sees a blocked
  request, ending in `onErrorOccurred` with `net::ERR_BLOCKED_BY_CLIENT`, as
  in Chrome.
- **Turning it off:** Settings → *Block ads and trackers*, or for one site,
  untick *Block ads on <site>* in the ⋮ menu on it (the tab reloads; the
  sites are kept in `adblockAllowedSites` in the settings file). The library
  hides no elements on IP addresses and `localhost`.
- **Lists offline, and updates.** `app/adblock/engine.bin.gz` is a prebuilt
  engine, described by `app/adblock/lists.json` (list versions, library
  engine version), so blocking works offline from the first run. Once the
  lists in use are a day old, Murshid downloads them again in a session of its
  own (no cookies), parses them in a utility process and keeps the result in
  `<profile>/adblock/`. A failed update is retried an hour later, and a
  download that is not a filter list is never used.
- **Rebuilding the bundled engine:** `npm run adblock`. Do it after upgrading
  `@ghostery/adblocker`, since a stored engine loads only with the library
  version that wrote it (`npm test` checks), and before releases, so new
  installs start with recent lists.
- **Standard vs. Strict & Custom Filters:** `Settings → Ad blocking` offers
  **Standard** (bundled lists) and **Strict** (`STRICT_RULES` blocking common
  third-party telemetry/analytics/ping patterns), plus custom EasyList filter
  lines and external filter-list URLs cached in `<profile>/adblock/custom-lists.json`.
  `Adblock.attachSession(ses)` extends blocking and element hiding to extra
  sessions such as Incognito windows without duplicating IPC registration.
- **Tests:** `test/adblock.test.cjs` and `test/workspace-features.test.cjs` (in
  `npm test`) check standard, strict, custom rules, and extra sessions;
  `npm run test:adblock` tests live blocking end to end in Electron.

Ghostery's Electron wrapper, `@ghostery/adblocker-electron`, is not a
dependency: Murshid would use nothing of it but its preload, which is a
package of its own, and importing it switches off Electron's security
warnings for the whole app (`ELECTRON_DISABLE_SECURITY_WARNINGS`).

## The quota button

The pill next to WebBrain's shows the least remaining usage window across the
subscriptions the Companion serves — the same "tightest window" rule as the
tray menu: whole-plan windows first, and with only per-model pools the
healthiest pool, so one exhausted model group does not make a plan look empty.
Murshid reads it from the Companion's panel API
(`http://127.0.0.1:8327/companion/api/state`, keyed from the companion's own
`companion.json` in its config folder), refreshes it every minute and after
the companion starts, and turns the number crimson when a subscription is
under 10% left. The button's menu lists each subscription and its windows with
reset times, and offers *Refresh quotas* (which asks the companion to re-read
usage from the providers) and *Open WebBrain Companion* — the panel and the
tray icon work exactly as when the Companion is installed by itself. With no
Companion running the menu offers to start it (or get it, in a build that has
none bundled). `npm test` checks the summary math (`test/companion-quota.test.cjs`);
`npm run test:quota` opens a real window against a running Companion and checks
the pill and its menu.

The menu also carries **WebBrain Compass**, the cloud service at
`api.webbrain.one`, as its own row. Murshid asks the WebBrain extension for its
Compass device id (the extension persists it in its storage; the bridge hands it
over) and reads `GET /usage` with it, so the row shows the same weekly allowance
the agent uses: what is spent of the limit, when it resets, and any promotional
credit. Its submenu offers *Sign up for more usage* and *Manage Compass account*,
which open the same Stripe and billing pages the extension uses. The pill's
number counts Compass too, so a nearly-empty cloud week pulls it down like a
nearly-empty subscription.

## Run it

Download an [installer](https://murshid.one/#get) or run from source with Git,
Node.js and npm. The build tools require Node.js 22.x (22.22.2 or later),
24.x (24.15.0 or later), or 26 and newer.

For a small checkout, run these commands in PowerShell on Windows or a terminal
on macOS or Linux.

```sh
git clone --depth 1 --filter=blob:none --sparse https://github.com/webbrain-one/webbrain.git
cd webbrain
git sparse-checkout set apps/murshid src/chrome
```

If you already have a full checkout, start here from the repository root.
For an existing sparse checkout, run `git sparse-checkout add apps/murshid src/chrome`
first. Keep both directories in the same checkout.

```sh
cd apps/murshid
npm install
npm start
```

`npm start` loads WebBrain straight from `../../src/chrome`, so it always runs the
extension at your checkout's HEAD. `MURSHID_PROFILE=<folder>` uses a separate
profile (handy for testing first-run behaviour); `MURSHID_DEBUG=1` mirrors the
extension worker's console to the terminal. Extension warnings and errors are
always written to `<profile>/logs/extensions.log`.

Run `npm test` with Node 22.13 or newer and `npm run test:profiles` to exercise
upgrades, concurrent browser processes, agent routing and restart in a
temporary directory.

## How WebBrain runs inside Electron

Electron supports only part of the Chrome extension API.
[electron-chrome-extensions](https://github.com/samuelmaddock/electron-browser-shell)
adds `tabs`, `windows`, `action`, `contextMenus`, `cookies`, `notifications`,
`webNavigation` and friends. Murshid fills in what WebBrain still needs, in
`app/crx/`:

| API | How Murshid provides it |
|---|---|
| `chrome.sidePanel` | Per-tab and per-window panels as a docked `WebContentsView` (`setOptions`, `open`, `close`, `setPanelBehavior`, `getLayout`, `onOpened`/`onClosed`). |
| `chrome.debugger` | Bridged to `webContents.debugger` (CDP 1.3): `attach`, `detach`, `sendCommand`, `getTargets`, `onEvent`, `onDetach`, with Chrome's error texts. |
| `chrome.tabs.captureVisibleTab` | `webContents.capturePage()`, PNG or JPEG. |
| `chrome.offscreen` | A hidden window in the same session. |
| `chrome.downloads` | The session's real downloads (`download`, `search`, `pause`/`resume`/`cancel`, `erase`, `open`, `show`, events). |
| `chrome.tabGroups`, `chrome.tabs.group` | Full group state, colors, titles, collapse state, and chrome UI chips in both the horizontal strip and Arc sidebar. |
| `chrome.identity.launchWebAuthFlow` | A sign-in window that stops at `https://<id>.chromiumapp.org/`. |
| `chrome.search.query` | Murshid's search engine setting. |
| `chrome.murshidResearch` | Murshid-specific bridge for WebBrain's service worker. The main process checks the source tab, session and site before running Blood. |
| `chrome.runtime.getContexts`, `runtime.lastError` | Answers for side panels and offscreen documents; `lastError` set for Murshid's own callback APIs. |

`preload-pre.js` runs in extension workers and pages before
electron-chrome-extensions' preload (which freezes `chrome`), `preload-post.js`
after it. `bridge.js` is the main-process side. While Murshid runs it keeps
WebBrain's service worker alive, so a run waiting on a model reply is not cut
off by the 30-second idle timeout.

Not there yet: `chrome.tabCapture`, `chrome.identity.getAuthToken`,
`contextMenus.update` (a no-op in electron-chrome-extensions),
the PDF viewer's MIME handler, and Chrome Web Store installs.

For controlling Murshid from external coding agents via the built-in local MCP
server (`--mcp`), see [External Agents & Local MCP](docs/agents.md).

## Layout

```
app/
  main.js             startup, sessions, incognito/app windows, IPC, MCP wiring
  blood/              site grants, session reads, isolated renders and the viewer
  window.js           browser window: horizontal strip / Arc sidebar, tabs, panel
  tab.js              one tab (WebContentsView), sleep/discard, Boost injection
  tab-sleep.js        30m freeze / 4h discard policy and keep-awake guards
  session-store.js    debounced atomic session capture/restore (murshid-session.json)
  spaces.js           Pins, folders, recently closed tabs
  boosts.js           per-host CSS/JS customization and Shadow DOM Element Zapper
  easels.js           local sticky/link/image/sketch canvas boards
  peek.js             floating Shift+Click link preview card and tab promotion
  agent-toast.js      floating "<Agent> is using Murshid" pill with Stop button
  https-only.js       main-frame HTTP->HTTPS upgrade & downgrade loop guard
  omnibox.js          command bar: WebBrain (@/?), > actions, % tabs, Site Search
  omnibox-prefs.js    time-decayed learned omnibox pick preferences
  history.js          local history & frecency scoring
  crx/                extension API bridge (sidePanel, debugger, tabGroups, ...)
  mcp/                opt-in local socket/pipe JSON-RPC MCP server & stdio bridge
  ui/                 browser chrome (index.html), popup.html, peek.html, toast.html
  pages/              murshid://newtab, settings, boost, easel, about, error, updates
  commands.js         shortcuts + PAGE_YIELDABLE page-first key routing
  commands-preload.js frame preload for Shift+Click Peek, yieldable keys & dirty forms
  menu.js             app menu, ⋮ menu, tab/group/site context menus
  downloads.js        download tracking shared by the toolbar and chrome.downloads
  companion.js        find/start WebBrain Companion & quota pill summary
  permissions.js      inline non-blocking permission queue & per-origin store
  identity.js         user agent, client hints, HTTPS-Only & MCP network hooks
  adblock/            Standard/Strict/custom filter lists, engine & multi-session IPC
  i18n.js             interface language, strings, right-to-left layout
  locales/            en, tr, ar, fa, hi, az, he, el, ru, uk, ku, bg, ro, ka strings
docs/
  agents.md           WebBrain prompt integration & local MCP setup guide
assets/
  icons/              app icon, .ico, PNGs, macOS template images
packaging/
  murshid.nsh         NSIS hook: stop the Companion before uninstalling
scripts/
  art/halftone.py     print the homepage pictures as gold halftone
  art/halftone.mjs    run halftone.py with a Python that has OpenCV
  art/sources/        those pictures, with where they came from
  art/icon.mjs        draw the icon SVGs (the fez)
  build-icons.mjs     rasterize the icon (PNG, ICO, template images, favicons)
  copy-art.mjs        copy the icon into web/ and render the PNG social preview
  copy-fonts.mjs      copy the self-hosted fonts into web/fonts
  i18n/build.mjs      generate localized pages under web/<code>/ and verify markup
  serve.mjs           static server for web/ and assets/
  build-adblock.mjs   rebuild app/adblock/engine.bin.gz from the filter lists
  fetch-companion.mjs stage Companion in vendor/companion
test/
  workspace-features.test.cjs  unit tests for sleep, session, HTTPS-Only, Arc, MCP, etc.
  workspace-smoke.cjs  Electron integration smoke checks for layout, Peek, HTTPS & MCP/toast
vendor/companion/     WebBrain Companion builds to bundle (not committed)
web/                  static site: /, /arc/, /docs/, and 13 translated language trees
```

## Languages

Murshid's own interface (menus, dialogs, tab strip, toolbar and the
`murshid://` pages) is in English, Turkish, Arabic, Persian, Hindi, Azerbaijani,
Hebrew, Greek, Russian, Ukrainian, Kurdish, Bulgarian, Romanian and Georgian.
WebBrain and its new tab page have their own translations and their own language
setting. WebBrain's extension UI does not yet ship Azerbaijani, Greek, Kurdish,
Bulgarian, Romanian or Georgian, so those six fall back to English inside
WebBrain even when Murshid's own interface is in that language.

- **Which language:** Settings → Language. "Automatic" uses the language
  Chromium picked from the system, or English if Murshid doesn't have it. A
  language picked there is also passed to Chromium as `--lang` at startup, so
  native menus and dialogs follow it. Changing it needs a restart.
- **Right to left:** Arabic, Persian and Hebrew mirror the tab strip and toolbar, and put
  the WebBrain side panel on the left. Chromium mirrors the window frame itself
  when its own locale reads right to left (caption buttons move left, and child
  view positions flip). `app/window.js` and `app/ui` allow for that, because the
  frame and the interface can read in different directions: "Automatic" on a
  Hebrew system, for example, or macOS, where the system language decides the frame.
- **Strings:** `app/locales/<code>.js`, one flat object per language, with
  `{name}` placeholders. `en.js` is the reference: every language has exactly
  its keys and placeholders. Menus and dialogs call `t()` in the main process.
  The browser chrome gets its strings from its preload (`data-t-*` attributes in
  `ui/index.html`). Pages are templates (`{{t:key}}`, and `{{rich:key}}` for
  *emphasis*), filled in by `app/protocol.js` before they are served.
- **Adding a language:** copy `en.js`, translate it, add it to `DICTIONARIES`
  and `NATIVE_NAMES` in `app/i18n.js`, and to `RTL` if it reads right to left.
  `npm test` checks the keys, the placeholders and, for Persian, the Persian
  ی/ک and half spaces. The website follows the same fourteen languages; see
  `scripts/i18n/README.md`.

## Application updates

Murshid 0.1.3 and newer check `https://murshid.one/updates/stable.json` at
startup and once a day. Automatic checks can be disabled in Settings. The
Updates page is available from the application menu, the ⋮ menu, About,
or `murshid://updates/`. A toolbar button appears when an update is available.
Checks do not download or install anything.

On packaged macOS builds, **Download update** uses Electron's native
Squirrel.Mac updater. It verifies the signed application and the update ZIP's
published SHA-256 and size. Once ready, **Restart and install** installs the
update. Windows, Linux and development builds open their platform's verified
release URL in the default browser so the installer can be downloaded and run.
Versions older than 0.1.3 require one manual installation to gain this feature.

For a macOS release, build both the DMG and ZIP:

```sh
npx electron-builder --mac dmg zip --universal --publish never
```

Stage the installer assets and their `SHA256SUMS.txt` under `web/download/`,
then run `npm run updates:feed`. This validates each selected asset and writes
`web/updates/stable.json`, including the native macOS ZIP and each platform's
own latest published version. Upload the feed and assets together with the
localized website. The top-level `currentRelease` and `releases` fields are
for the native macOS updater. Windows and Linux read their own entries in
`platforms`. The feed must never advertise files that have not been
uploaded. `npm run test:updates` tests the real Updates page and IPC with an
isolated profile and a simulated future release.

## Package it

```sh
npm run pack   # unpacked app in dist/ (quick check)
npm run dist   # installers: NSIS (Windows), DMG (macOS), AppImage + deb (Linux)
```

The WebBrain extension is copied into `resources/extensions/webbrain`. The
Companion is copied from `vendor/companion/<platform>-<arch>/` to
`resources/companion`.

On macOS, `npm run companion`, `npm run pack`, `npm run dist` and direct
electron-builder builds compile the checked-out `../webbrain-systray` with
Go and Xcode command-line tools. The macOS packaging hook stages one universal
Companion app for both architectures. Its version follows Murshid and the
standalone updater is disabled for this embedded copy. Re-signing preserves
the microphone entitlement for Murshid and its bundled app. Set
`MURSHID_COMPANION_RELEASE` to explicitly package a published release instead.
Use a build with voice support for dictation and global shortcuts.
After staging the default Mac build, run `MURSHID_TEST_BUNDLED_VOICE=1 npm test`
to verify its signature, CPU architectures, entitlements and version.

To try voice input, quit older running copies of Companion, open Murshid and
use the WebBrain microphone. For local transcription, install Whisper in
Companion and select Companion under WebBrain's **Settings → Speech**.
The [global shortcut and desktop controls](../webbrain-systray/README.md#global-voice-commands-on-macos)
are optional. Their microphone and accessibility permissions belong to
Companion.

On Windows and Linux, `npm run dist` still downloads the release selected by
`MURSHID_COMPANION_RELEASE` (default `systray-v0.4.0`). Set
`MURSHID_COMPANION_SKIP=1` to keep a manually staged build on any platform.
On Windows the fetch takes the executable out of the Companion setup
with 7-Zip and checks its PE header, so the embedded build matches the
installer's architecture. The Windows uninstaller stops a running
`WebBrainCompanion.exe` before removing files (`packaging/murshid.nsh`), so
uninstalling Murshid takes the tray app with it. Signing depends on the
available build identity.

Murshid 0.3.0 packages WebBrain 58.2.0. The macOS Companion is built
from this checkout and reports `murshid-0.3.0` so it updates with its
parent app. For the Windows and Linux builds, explicitly select the 0.7.0
Companion release. Keep each platform's artifacts in a separate directory
until they have been verified.

```sh
node scripts/fetch-companion.mjs darwin-x64 darwin-arm64
MURSHID_COMPANION_RELEASE=systray-v0.7.0 node scripts/fetch-companion.mjs win32-x64 linux-x64 --force
npx electron-builder --mac dmg zip --universal --publish never -c.directories.output=dist/mac030
npx electron-builder --win nsis --x64 --publish never -c.directories.output=dist/win030
npx electron-builder --linux AppImage deb --x64 --publish never -c.directories.output=dist/linux030
```

For the macOS build and update checks, see the [0.1.11 Mac handoff](docs/macos-0.1.11.md).

## The artwork

The homepage's pictures are gold halftone prints of public-domain paintings
and photographs: Osman Hamdi Bey's *Islamic Theologian* (1902) in the hero, a
Mevlevi dervish of the Vanmour series (Rijksmuseum) beside "The way", and
details of Osman Hamdi Bey's *Public Scribe* and *The Tortoise Trainer* on
the feature cards. The cards also use photographs of Mevlevi dervishes
(Rijksmuseum) and of Osman Hamdi Bey at work. `scripts/art/sources/` holds
the source images and licence notes.

`scripts/art/halftone.py` raises the local contrast, pushes the backgrounds
away, and prints each picture as a 45° dot screen whose dots grow with the
light: gold in the mid tones, parchment in the lights. The ink is written as
alpha, so the page's crimson and night grounds show between the dots. To
reprint (needs Python 3 with OpenCV, NumPy and Pillow):

```sh
pip install opencv-python-headless numpy pillow
npm run art:pictures   # writes web/art/halftone/*.webp
```

The app icon is a crimson fez with its black silk tassel on a parchment tile,
drawn by `scripts/art/icon.mjs` so it reads from 1024 px down to 16 px. `npm
run art:icons` rebuilds the icon files, and `npm run art` runs both steps.

The homepage and the animation above use a 2× macOS screenshot of
Murshid displaying [Wikipedia’s Mevlevi Order
article](https://en.wikipedia.org/wiki/Mevlevi_Order) (Wikipedia contributors,
[CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)). The Research
profile, 72% allowance and WebBrain response are examples from an isolated
profile with no accounts connected.

When refreshing `web/art/screenshot/murshid-webbrain-*`, keep the toolbar
close-up in sync. From the 2560 × 1600 PNG, run
`cwebp -lossless -crop 1712 76 848 84 capture.png -o web/art/screenshot/murshid-webbrain-toolbar.webp`.
The spotlight positions in `web/style.css` use the half-size coordinates.
Run `npm run build:web` at the repository root to copy the 1× WebP to the
WebBrain desktop page.

## The homepage

`web/` is a static site (HTML, CSS, a little JS, self-hosted fonts). Preview it
with `npm run web` and open http://localhost:4917/web/. Fonts: Cormorant
Garamond, IBM Plex Sans and Mono, and Aref Ruqaa for the Arabic script, all
under the SIL Open Font License (`web/fonts/LICENSE.txt`).

### Publishing the homepage

The Murshid Vercel project serves `apps/murshid/web/` from the repository
root (`/` homepage, `/arc/` Arc migration welcome page, `/docs/` Docs & Agents
guide, and localized `/<code>/` mirrors). The separate WebBrain website lives
in the top-level `web/` directory.

1. From `apps/murshid/`, run `npm run web:i18n` after editing the English
   homepage or translations. Check the output with `npm run web:i18n -- --check`.
2. Verify the source commands against the default branch on GitHub before
   publishing. Check both clone options and the HTML fallback.
3. Include the release files and `SHA256SUMS.txt` in `web/download/`. Git
   ignores this directory, so a fresh checkout lacks the downloads. Check
   the files against the checksums and `web/updates/stable.json`.
4. Publish the two OS ISOs and three UTM ZIPs as GitHub release assets.
   Match their SHA-256 digests against `web/os/SHA256SUMS.txt` and update
   the `/os/download/` redirect in `web/vercel.json` with the release tag.
   Copies under `web/os/download/` are for local testing only.
5. Publish the contents of `apps/murshid/web/` to the Murshid project.
   Check the installer links, update feed, source commands, `/os/` and all
   five OS download links before and after promotion.

### Download counts

`web/middleware.ts` is Vercel Routing Middleware for `/download/*` and
`/updates/stable.json`. For each GET it reports the path, range header, address,
country, user agent and referring host to WebBrain's stats server
(`https://api.webbrain.one/v1/murshid/downloads`) after handing the request on,
so files are still served straight from Vercel's CDN. It does nothing unless
`MURSHID_DOWNLOAD_EVENT_SECRET` is set in the Vercel project (production) to the
same value as on the stats server; `MURSHID_DOWNLOAD_EVENT_URL` overrides the
endpoint. The counts appear on the Murshid tab of `api.webbrain.one/stats`.

## Licence

GPL-3.0-or-later, like WebBrain. electron-chrome-extensions is MIT.

[Blood Browser](https://github.com/context-dot-dev/blood-browser) is MIT.
Builds that include the native executable also ship its `LICENSE` and
`NOTICES.txt` under `resources/blood/`.

Ghostery's adblocker packages (`@ghostery/adblocker`,
`@ghostery/adblocker-electron-preload` and the `@ghostery/*` and `@remusao/*`
packages they use) are MPL-2.0, copyright Ghostery GmbH, and their files stay
under the MPL-2.0: Murshid uses them unmodified from `node_modules`, and the
GPL is one of the MPL's Secondary Licenses, so the two combine. tldts, which
they use, is MIT. The filter lists keep their own licences (see "Ad and
tracker blocking").

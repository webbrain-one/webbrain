# Firefox parity

WebBrain ships two builds from one shared agent codebase: a Chromium build
(`src/chrome/`, Manifest V3) and a Firefox build (`src/firefox/`, Manifest V2).
For the agent itself — the loop, tools, site adapters, providers, Ask/Act/Dev
routing, Plan before Act, loop detection, context management, and the
accessibility-tree subsystem — the two are architecturally identical. The
differences are all at the browser-transport layer, because Firefox has no
access to the Chrome DevTools Protocol (CDP).

## What is the same on Firefox

- The same accessibility-tree builder and the four AX tools
  (`get_accessibility_tree`, `click_ax`, `type_ax`, `set_field`) on the same
  `ref_id` registry (functional parity reached in v3.6.x).
- The agent loop, tool set for the Compact tier, LLM providers, site adapters,
  vision detection, loop detection, the auto-screenshot loop, scheduled tasks,
  the trace recorder, and the system prompts.
- Viewport screenshots, including of an inactive run tab, via
  `browser.tabs.captureTab()`.

## Trusted input via the BiDi companion

Standard Firefox input uses synthetic events (`isTrusted=false`), so a few
React/Vue handlers that insist on trusted input may not fire. The optional,
experimental **[Firefox BiDi companion](../src/firefox-companion/README.md)** closes
that gap: it adds trusted click, hover, text entry, supported keys, file-input
attachment, and native JavaScript-dialog handling through WebDriver BiDi. It
needs a small local helper and Firefox remote automation, and it is a
Firefox-specific transport — not a CDP adapter — so other tools keep their
existing implementations.

## Remaining differences

Some of these are closed by the optional BiDi companion (noted inline); the
rest are genuinely Chromium-only.

| Capability | Chrome | Firefox |
|---|---|---|
| Input events | CDP-trusted (`isTrusted=true`) | Synthetic by default; trusted via the BiDi companion |
| Screenshots | CDP `Page.captureScreenshot`, incl. pixel-perfect and full-page | `tabs.captureTab()` viewport capture by default (works on inactive tabs); full-page PNG via `/screenshot --full-page` when the BiDi companion is installed |
| Shadow DOM | Pierces closed roots; `shadow_dom_query` | Open roots only |
| Offscreen document | Yes (fetch proxy, recorder, local WebGPU) | Not available |
| Localhost CORS | Offscreen fetch-proxy fallback | Server must send permissive CORS headers |
| Endpoint-free WebGPU model | Yes | Not available |
| Tab / screen recording, CDP upload, reversible Dev patches, console/network diagnostics | Yes | Not yet available |
| Duplicate-submit guard | Yes | Yes — `guardRecentSubmitClick` runs on both builds |

## PDF handling (intentional platform difference)

Firefox has no equivalent to Chrome's global MIME-handler route, so it keeps its
native PDF viewer by default and offers an explicit WebBrain PDF-viewer
context-menu entry. The Chrome-only automatic PDF-viewer setting does not apply
to Firefox. The Firefox route is URL/GET based and cannot replay an arbitrary
POST navigation, so those documents stay in the native viewer unless a stable
PDF URL is available.

## Single-page apps

Some single-page apps may fail to trigger content-script re-injection after a
client-side navigation on Firefox.

## See also

- [Architecture — Chrome vs Firefox Key Differences](architecture.md#chrome-vs-firefox-key-differences)
- [Firefox companion](../src/firefox-companion/README.md)

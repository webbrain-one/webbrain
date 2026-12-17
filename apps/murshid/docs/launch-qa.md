# Murshid launch QA

17 December 2026 · Branch `codex/murshid-launch-qa` · Base `ec93bbd57`

**Publish a patched release before pointing Product Hunt traffic at the downloads.** The Windows build from this branch passed the checks below. The public installers and site have not been updated by this work.

## Highest priority fixes

**Help Improve WebBrain now requires opt-in.** The model selection screen previously started with sharing checked. On fresh profiles, onboarding and Settings now start unchecked. The shared Chrome and Firefox clients send a disabled preference to Compass unless the user opted in. Existing saved choices survive upgrades. Settings imports cannot grant consent. With sharing off, visual training capture is disabled and the extension discards queued Compass outcomes locally.

The old setup text described unmasked screenshots. The training code masks screenshots before upload, but masks can miss personal information. The new disclosure explains that risk.

| How to reproduce on the original build | What changed and how it was checked |
| --- | --- |
| Enter an `@` or `?` prompt with search suggestions on. Murshid queued a search provider request with the prompt. Pressing Enter immediately after pasting could also submit a search. | Explicit WebBrain prompts bypass remote suggestions and suggestion ranking storage. Enter waits for the current result. Private windows explain when WebBrain is unavailable. Checked outgoing request scheduling, saved preferences and immediate submission. |
| Open a private window with Ctrl+Shift+N. New Tab failed with `ERR_BLOCKED_BY_CLIENT`. In Arc, Pin and Favorite silently saved private URLs in the regular profile. | Private windows use the built-in page with readable controls. Persistent workspace actions are unavailable, and regular history and archive results stay out of private suggestions. Checked the UI, storage, cookies and restart behavior. |
| In Arc, create a Space and navigate. The previous Space's page could be replaced. Closing other tabs could close hidden tabs. The 24-hour archive sweep could close a draft. | New Spaces open a tab. Switching, shortcuts and bulk close respect the visible Space. Tested restart and simulated old tabs with unsaved input, pins and favorites. |
| On an Easel, type a note, sketch, then capture with no website open or switch boards. Edits could disappear. | Edits survive board changes and failed captures. Drawing follows the pointer. Checked the error guidance and a successful image capture from a local page without losing focus. |

Previously saved pins and favorites cannot be distinguished by their origin. The fix leaves existing entries intact. It drops old prompt ranking keys when the profile is loaded and rewritten.

## Other fixes verified

- Classic New Tab keeps keyboard focus in the address bar. Background links stay in the background. The error page's New Tab button works again.
- Arc folders accept pins and can be removed without losing them. The active tab and Archive are reachable in long lists. Narrow windows keep the page visible beside WebBrain.
- Settings flags invalid filter URLs and preserves custom rules when navigating away. The copied MCP configuration and the Windows `--mcp` command both completed a local handshake. MCP typing could clear a field and drop the replacement text. Verified trusted Unicode input and switching fields after the fix.
- Phones and tablets now reach desktop download choices. The website fixes clipped text and overlapping navigation, and describes what Incognito saves.

## Test coverage

- Windows x64, isolated profiles, Electron from source and an unsigned unpacked build of Murshid 0.1.10 with WebBrain 52.0.0. Checked English, Turkish and right-to-left Arabic in the packaged app.
- Verified the unchecked default, opt-in, persistence after restart and withdrawal across three launches each in the source and packaged Windows app. Chromium and Firefox tests covered onboarding, Settings, visual training and queued event delivery.
- All 83 unit tests passed. Run `npm test` in `apps/murshid`, then run `npm run test:<suite>` separately for `integration`, `session`, `adblock`, `updates`, `quota` and `workspace`. All six passed.
- Chromium checks covered 30 localized site pages at five widths and ten emulated device profiles. Rechecked the updated homepages at six widths. The translations have not had native-speaker review.
- The four live installer URLs, checksum file and update feed responded to HTTP header requests. Desktop click tests used local files.

## Before publishing

1. **Build a new version and verify the actual downloads.** The version remains 0.1.10. Check installer signatures, checksums, clean install and upgrade on supported platforms, then publish the site and matching update feed. macOS, Linux, Windows ARM64 and installation were outside this Windows x64 run.
2. **Complete one real provider task.** The WebBrain panel, prompt handoff and Stop control passed. An authenticated model response was not tested.

Lower priority follow-up includes editable Space and folder names and reusing a navigated pin's tab when resetting it.

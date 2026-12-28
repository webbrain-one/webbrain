# Phase 3 validation

Run on macOS arm64 (Darwin 25.0.0), Node 22.22.3 and Playwright 1.59.1. Both browser builds reported Electron 45.2.3 and Chromium 156.0.8078.80. The [feasibility review](feasibility.md) identifies the commits, release archive and candidate policies. The app version is intentionally unchanged.

## Observed privacy behavior

[Original 18 trials](raw/baseline.jsonl) and [27 trials with controls](raw/levels.jsonl) used three fresh profiles per build, level and WebBrain state. Observations within each build or level agreed across all nine trials. Standard matched both baselines on every exposure field collected.

| Local probe | Signed 0.1.13 | Unmodified main | Standard | Enhanced | Strict |
|---|---|---|---|---|---|
| Known tracker request blocked | Yes | Yes | Yes | Yes | Yes |
| Additional third-party metrics request blocked | No | No | No | Yes | Yes |
| Seeded HTTP-only cookie arrived in iframe and fetch | Yes | Yes | Yes | No | No |
| Embedded Set-Cookie visible on next top-level request | Yes | Yes | Yes | No | No |
| Original cookie retained for top-level request | Yes | Yes | Yes | Yes | Yes |
| Embedded localStorage or IndexedDB crossed top sites | No | No | No | No | No |
| Embeds reported storage access | Yes | Yes | Yes | Yes | Yes |
| Cross-origin fetch with explicit unsafe-url | Full path | Full path | Full path | Origin | Absent |
| Requested high entropy UA hints on cross-site / first-party HTTP requests | Yes / yes | Yes / yes | Yes / yes | No / yes | No / no |
| Location, notification and window management permission queries | Granted | Granted | Granted | Granted | Denied |
| Notification request with saved grant | Granted | Granted | Granted | Granted | Denied |
| ICE host candidates without STUN | 2 mDNS | 2 mDNS | 2 mDNS | 0 | 0 |
| Sec-GPC | Absent | Absent | Absent | Absent | Absent |

The fixture granted notifications and location deliberately. Window management used the current browser default. This checks browser decisions, without opening an OS device or acquiring coordinates. The two restricted WebRTC modes returned different policy strings but produced identical candidate counts here. No actual IP values, screenshots, browser identifiers or account secrets are included in the results.

## Performance

Medians of three launches in each cell. The old package and main use different WebBrain versions. Compare changes primarily against source. Off points the extension loader at an empty directory and verifies no extension loaded. Idle and active verify the extension version. Active runs the deterministic agent after the same page probes as the other two states. Startup and CPU in that row therefore describe the **pre-task** browser.

- Start measures Playwright process launch to the first ready browser window, including harness attachment and polling.
- First page includes creating a tab and waiting for a local HTTPS document. Warm is the median of twelve subsequent local document loads across three launches. Assets are tiny, with Cache-Control no-store. These numbers cannot predict public web timings.
- Working set sums process working sets after the probes, so shared pages can count more than once. CPU is the change in summed cumulative CPU seconds reported by Electron, converted to milliseconds, from startup readiness through the page probes. Process turnover can skew this estimate.
- Task covers WebBrain messaging, a loopback model, three automated one-time responses to permission prompts on the owned fixture, five real tools and extension screenshot capture. It excludes provider setup and real network inference.

| Build or level | WebBrain | Start ms | First page ms | Warm page ms | Working set MiB | CPU ms | Task ms |
|---|---|---:|---:|---:|---:|---:|---:|
| old | off | 335 | 65 | 6 | 778 | 403 | — |
| old | idle | 647 | 94 | 10 | 942 | 815 | — |
| old | active | 666 | 94 | 9 | 941 | 848 | 5828 |
| source | off | 323 | 65 | 6 | 781 | 413 | — |
| source | idle | 709 | 95 | 10 | 942 | 973 | — |
| source | active | 663 | 97 | 9 | 943 | 1002 | 5832 |
| standard | off | 319 | 65 | 6 | 784 | 384 | — |
| standard | idle | 717 | 95 | 10 | 947 | 999 | — |
| standard | active | 613 | 96 | 10 | 946 | 1032 | 5784 |
| enhanced | off | 321 | 66 | 6 | 784 | 417 | — |
| enhanced | idle | 695 | 96 | 10 | 946 | 1027 | — |
| enhanced | active | 701 | 96 | 10 | 946 | 1019 | 5832 |
| strict | off | 315 | 66 | 6 | 785 | 434 | — |
| strict | idle | 705 | 94 | 10 | 951 | 1023 | — |
| strict | active | 755 | 96 | 10 | 948 | 862 | 5783 |

With an active agent the new levels measured 5.78–5.83 s per task, compared with 5.83 s on source. Active working sets differed from source by 3–5 MiB. Startup varied more widely, including 755 ms for Strict versus 663 ms on source. This sample is too small to attribute these differences reliably to a level.

## Compatibility and regression matrix

[Compatibility observations](raw/compatibility.json) are local workflow tests using separate HTTPS sites. No Google, Microsoft, payment, meeting or CAPTCHA provider credentials were used. The two sign-in cases exercise top-level navigation to different provider origins, a returning redirect with state and existing cookies on both sides. They do not exchange tokens. The challenge fixture is an ordinary embedded checkbox. It does not evaluate a challenge service.

| Workflow | Standard | Enhanced | Strict | Coverage |
|---|---|---|---|---|
| Google-style and Microsoft-style redirect sign-in | Pass | Pass | Pass | Two local provider redirects. Live SSO, FedCM and provider-specific checks untested |
| Embedded local widget | Pass | Pass | Pass | Frame loads, posts state. Cookie-dependent embeds lose cross-site HTTP cookies at elevated levels |
| Checkout | Pass | Pass | Pass | Local merchant, cross-site sandbox form POST and receipt redirect. No card or real purchase |
| Embedded verification UI | Pass | Pass | Pass | Synthetic checkbox renders and receives a trusted click. Real CAPTCHA untested |
| Web application and files | Pass | Pass | Pass | Editor state across navigation, file input, multipart upload and verified download in temporary storage |
| WebRTC | Partial | Partial | Partial | Synthetic video track negotiated. A direct peer data channel did not open in three seconds on any level or on signed 0.1.13. Calls with STUN, TURN or real conferencing services unverified |
| WebBrain | Pass | Pass | Pass | MV3 load, read_page, navigate, type_text, click, scroll, captureVisibleTab and permission flow. A local model supplies deterministic tool calls |

- [Concurrency](raw/parallel.json) launched two processes in the **same** disposable profile registry, one Enhanced and one Strict. Both agent loops had to reach the provider before either received an answer. Native MCP clients initialized and listed only the correct profile's tabs. Both browser MCP typing checks delivered trusted Unicode input. Same-origin cookies, localStorage, IndexedDB, decisions and changes to settings remained independent. The existing profile tests also cover extension isolation, native stdio, approval records, creating, switching, renaming, archiving and restoring profiles. No live external MCP service or personal pairing key was used.
- [Upgrade](raw/upgrade.json) ran the signed 0.1.13 binary, then the new source, a restart, the older binary and the source again on the same temporary profile. The bundled extension was copied to a fixed disposable path and replaced with the checkout extension during upgrade so its ID could be verified. The test checks the **first** restored request for the original HTTP-only cookie, stored localStorage and IndexedDB, history, favorite, pin, Space, restored tab, permissions, search and blocking choices, MCP approval and listener, WebBrain preferences and an actual history record via the extension's chat store. The older executable preserves unknown preference keys but does not enforce new settings. This exercises data compatibility, without invoking a production installer or changing the app version.
- The controls test exercises the Turkish Settings form, background write rejection, profile and temporary exceptions, toolbar status, normal and Incognito isolation, repeated switches, renderer crash and reload, restart and restoration of suppressed permission grants. Browser-process crash during a disk write and OS-level crash recovery were not simulated.
- On the test Mac, 135 Node tests passed with native Blood and bundled voice checks enabled. Existing profiles, session, integration, adblock, updates and Blood session smoke runs passed. The quota UI passed with a test launcher that dismissed its open native menu. The plain quota launcher timed out after opening the menu. The existing workspace smoke timed out waiting for native window focus at the keyboard step on both untouched main and this branch. The page reported focus while the OS window did not. The independent two-profile typing and MCP checks above passed. Cross-platform runtime results are pending.

## Reproduce

From a checkout with repository dependencies installed, including Playwright, run in `apps/murshid`. Use a graphical session with Node 22.13+, OpenSSL and the extracted [signed release](https://github.com/webbrain-one/webbrain/releases/tag/murshid-v0.1.13). Use a disposable copy of the application. The harness creates its own temporary profile roots. There is no parameter for a personal profile.

```sh
npm ci
export MURSHID_013="/path/to/extracted/Murshid.app/Contents/MacOS/Murshid"
npm test
npm run test:privacy
node test/privacy/upgrade.cjs
node test/privacy/capabilities.cjs
node test/privacy/benchmark.cjs standard enhanced strict > docs/privacy/raw/levels.jsonl
node test/privacy/summarize.cjs
```

To regenerate the original baseline, use a separate checkout at `bb99596c49`, install dependencies there and copy **only** the `test/privacy` harness into that checkout's Murshid test folder. Run `node test/privacy/benchmark.cjs old source` there and save stdout as `docs/privacy/raw/baseline.jsonl` in the comparison checkout. The source label always means the checkout being executed. The harness rotates order over three rounds, uses temporary local TLS keys with a per-run public key pin, maps fixture names and the known tracker host to loopback in the test processes, and removes its disposable folders on exit. Each JSONL line contains one trial. Reproduce an individual cell with `ROUNDS=1 MODES=active node test/privacy/benchmark.cjs strict`.

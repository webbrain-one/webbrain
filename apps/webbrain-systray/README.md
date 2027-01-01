# WebBrain Companion

For a terminal or an SSH server, see [WebBrain Companion CLI](CLI.md).
Run `wbc` for an interactive prompt, or `wbc login` and then `wbc serve`
to run the subscription proxy without a desktop.

A small tray app for Windows, macOS and Linux that serves your AI subscriptions
to [WebBrain](https://webbrain.one) on `127.0.0.1`, shows how much of each one
you have left, can run PrismML's Bonsai 2.5 27B or WebBrain's LingLoop 8B on
your own machine, and hosts WebBrain's decision model (Compass VLD v6 2B, or d1)
natively.

- **Subscriptions on localhost.** Sign in with Claude, ChatGPT (Codex), Google
  (Antigravity), Grok, Kimi, Meta Muse or Devin. They become one OpenAI-,
  Anthropic- and Gemini-compatible endpoint at `http://127.0.0.1:8327`. Apps on
  this computer need no API key; web pages are turned away; other devices can
  connect with a key if you allow it. This is
  [CLIProxyAPI](https://github.com/router-for-me/CLIProxyAPI) embedded in the
  app, with a much smaller UI than EasyCLIProxyAPI.
- **Quotas at a glance.** The tray menu shows each subscription's window
  closest to running out and when it resets; the panel shows every 5-hour,
  weekly and model-specific window. Refreshed every few minutes and when you
  open the panel.
- **WebBrain Compass too.** The cloud service at api.webbrain.one appears as
  its own row in the tray menu and the panel, with its weekly allowance, what
  is spent of it and when it resets. When Murshid runs the companion it hands
  over the WebBrain extension's device id, the identity the extension's cloud
  requests use, so *Sign up* (Stripe checkout) and *Account & billing* open
  the account that actually serves the agent; a standalone companion tracks
  usage but leaves checkout to the extension instead of selling credit to an
  id no client uses.
- **Bonsai 2.5 27B locally.** The smallest packing (PTQ1_0, 5.99 GB) plus the Q8_0
  vision projector through PrismML's llama.cpp fork, or the MLX 2-bit pack on
  Apple Silicon. The companion sizes it to your machine and decides whether the
  vision projector runs on the GPU, on the CPU, or not at all.
- **LingLoop 8B locally.** [WebBrain LingLoop 8B](https://github.com/esokullu/lingloop-engine),
  a looped hybrid MoE, is the other local model. The companion downloads a pinned
  GGUF checkpoint (Q4_K_M or IQ3_M) and builds the LingLoop engine's patched
  llama.cpp server from its pinned source on install, so it needs `cmake`, `git`
  and a C++ toolchain. It registers as `lingloop`. Pick the model in the panel.
- **Decision model.** Compass VLD v6 2B
  (`webbrain-one/webbrain-compass-vld-v6-2b-onnx`, the model the extension
  prefers for decisions) on ONNX Runtime, or the older d1
  (`webbrain-one/d1-browser-decision-fp32`). Both answer the same requests as
  WebBrain's in-browser adapters on Windows, Linux and Apple Silicon Macs. The
  Intel Mac build includes neither.

## Install

Download the package for your system and run it. The icon appears in the menu
bar (macOS), notification area (Windows) or status tray (Linux). Opening the
app by hand, also while it already runs, shows its panel; starting at login
does not.

The tray menu shows status, the address (click to copy), subscriptions,
WebBrain Compass and a shortcut to the panel.
The panel shows the address, your subscriptions, WebBrain Compass and the two
local models. Click a row for details or **Settings** for start at login,
language, network access, the port, the log file and *Quit*.

The panel is the companion's own window: Microsoft Edge WebView2 (built into
Windows 10 and 11) on Windows, WebKit on macOS. It opens next to the
notification area (Windows) or under the menu bar at the right (macOS), sized
to fit the screen, with the companion's icon in the taskbar or Dock and a
light or dark title bar that follows the system. Opening it again brings the
same window to the front. On macOS the companion shows in the Dock and in
Command-Tab only while the panel is open. On Linux, and when the system web
view is missing, the panel opens as a Chrome, Edge or Brave app window, or in
the default browser.

| System | Package | First start |
|---|---|---|
| Windows 10/11 (x64, Arm64) | `WebBrain-Companion-*-windows-setup.exe` | One installer for both architectures. It installs for the current user (no administrator prompt) into `%LOCALAPPDATA%\Programs\WebBrain Companion`, adds a Start menu entry and an uninstaller in *Settings, Apps*. Until it is code-signed, SmartScreen says *Windows protected your PC*: *More info*, *Run anyway*. |
| macOS 12+ (Apple Silicon and Intel; the decision model requires Apple Silicon) | `WebBrain-Companion-*-macos-universal.zip` | Move *WebBrain Companion.app* to Applications first (run from Downloads, macOS uses a temporary copy and start at login cannot work). The build is ad-hoc signed, not notarized: allow it once in *System Settings, Privacy & Security* (*Open Anyway*); on macOS 14 and earlier Control-click it and choose *Open*. If the menu bar is full, macOS hides the icon; the panel says so, and opening the app again always brings the panel back. |
| Linux (x64, Arm64) | `WebBrain-Companion-*-linux-*.tar.gz` | Run `webbrain-companion`. The tray uses StatusNotifierItem (KDE, XFCE, GNOME with the AppIndicator extension). |

`--headless` runs the proxy and APIs without a tray icon, `--background` starts
without opening the panel (used at login), `--version` prints the version and
`--update` installs the newest version over this copy.

## Linux tray

Click the Companion icon to open the desktop’s native menu. It groups local
models, subscriptions and optional Hermes agents. Pi Web appears when enabled
in Settings. The desktop controls the mouse buttons and menu appearance.

On GNOME, open Companion normally. If no tray host is running, the panel
offers to enable an installed AppIndicator extension or request the
[GNOME Extensions installation](https://extensions.gnome.org/extension/615/appindicator-support/).
Confirm the download in GNOME. Minimal distributions may need the `unzip`
package. If extensions are restricted, you can still open the panel by
running `webbrain-companion` again. KDE Plasma needs no GNOME extension.

### Local Hermes agents

If Hermes is missing, the tray hides the entire section. Open **Settings →
Advanced → Install Hermes…** in the Companion panel for the installation guide.

With the [Hermes CLI](https://hermesagent.com/docs/getting-started/installation)
installed, open the tray menu to see your local profiles and whether each
gateway is running. A running gateway can be idle. Select a profile to open
its Webapp in your browser. Companion runs `hermes -p <profile> webapp`.
Hermes handles sign-in and can start the gateway or build the Webapp on first
use. Older versions without this command show an update guide.

Companion checks `hermes profile list` on startup, after changes in
`~/.hermes/profiles` and once a minute. Select **Refresh** to check now.
**Create agent** uses your current Hermes account and skips shell aliases.
The tray checks run only on interactive Linux desktops.

## Updates

From 0.1.3 on, the companion keeps itself current. Two minutes after it
starts, and every six hours, it asks GitHub for the newest published
`systray-v*` release of `webbrain-one/webbrain` (drafts and pre-releases are
skipped). It downloads the package for this system and installs it only when
the package's SHA-256 matches the release's `SHA256SUMS` file. Then it waits
until nothing has used it for ten minutes: no model or decision request (its
own usage refreshes do not count), no open panel, no model download, no
sign-in in progress. Waking the computer counts as use. It installs the
update, shuts down and starts the new version without opening the panel.

- **macOS** swaps *WebBrain Companion.app* in its folder and **Linux** the
  `webbrain-companion` program; the new version then takes over the same
  process. The replaced copy stays hidden next to it until the new version
  has started, and is put back if the new version cannot start. A copy that
  macOS runs from a temporary location (not moved to Applications) cannot
  replace itself. If macOS refuses the swap, allow WebBrain Companion under
  *System Settings, Privacy & Security, App Management*, or download the new
  version by hand. On Linux the program's folder must be writable.
- **Windows** runs the new setup program silently (`/S /UPDATE=<pid>`). It
  waits for the companion to quit, installs over the registered installation,
  and starts the new version. If a file cannot be written, the setup stops and
  starts the copy that is in place. The installation folder must be writable
  without administrator rights.

An update that fails is shown under *Settings, Updates* and is not tried again
by itself; *Update now* tries again, and a newer release is installed as usual.

*Settings, Updates* turns automatic installs off. New versions are then only
reported, and *Update now* (also in the tray menu) installs them. With
`--headless` the companion only reports new versions; run
`webbrain-companion --update` and restart it. Development builds (a version
with a suffix, such as `0.5.0-dev`) never update. Releases before 0.1.3 have no
updater: download 0.1.3 or later once by hand.

## Connect WebBrain

In WebBrain's **Providers** page (*More…* in the side panel's model menu), pick
**WebBrain Companion**. Its default address is `http://127.0.0.1:8327/v1`;
use the address shown in the panel or tray menu if the port changed. No API key
is needed for the extension on this computer. Click **Load Models**, select a
model, **Save**, and run **Test Connection**. Turn vision on only
for a model that accepts images (the local `bonsai-2.5-27b` does when its
projector is on). Any OpenAI, Anthropic or Gemini client works the same way:

```bash
curl http://127.0.0.1:8327/v1/chat/completions \
  -H "Content-Type: application/json" \
  -d '{"model":"claude-sonnet-5-5","messages":[{"role":"user","content":"Hi"}]}'
```

### Other devices

*Settings, Allow other devices on this network* makes the companion listen on
`0.0.0.0`. The panel then shows the network address (for example
`http://192.168.1.57:8327/v1`) and the API key; requests from other devices
must carry it (`Authorization: Bearer`, `x-api-key` or `x-goog-api-key`).
Your system may ask to allow incoming connections. Keep it off on public
Wi-Fi.

`GET /v1/models` lists every model your subscriptions (and the local model)
provide. The local model's ID is `bonsai-2.5-27b` for Bonsai or `lingloop` for
LingLoop, whichever is selected in the panel. Existing clients can keep using
`bonsai-2-27b` as a compatibility alias once 2.5 is running.

## Developer IDE

In **Settings → Developer IDE**, select **Enable Pi Web**. Companion installs
[Pi Web](https://github.com/agegr/pi-web) for your account. Once it's ready,
choose **Developer IDE** from the tray menu or **Open in browser** in Settings.
Opening it again reuses the same server. **Stop Developer IDE** stops the
server. Turning the setting off also removes the tray entry and keeps the
installation and your Pi sessions. Restarting Companion restores the menu
entry if enabled and leaves the server stopped.

Installation needs about 600 MB for Pi Web and its dependencies. Companion
verifies the Pi Web 0.26.1 archive and installs it under
`runtimes/developer-ide` with npm lifecycle scripts disabled. If Node.js 22.19+
and npm are unavailable, it downloads a verified private Node.js 24.24.0
runtime there. This works on x64 and arm64 builds for macOS, Windows and Linux.

Open the model picker and look under **WebBrain Companion**. It lists
the models published by Companion's local `/v1/models`, including active
subscriptions and running local models. No extra login or API key is needed.
Provider permissions, quotas and tool support still apply. Some models in
the catalog, such as image generators, cannot run a coding session.

When Companion serves **WebBrain Compass**, new chats default to `compass`.
You can pick another model for a chat, including `compass-max`. Compass
sharing requires a paid plan, **Serve WebBrain Compass** enabled and network
sharing off. Enabling the IDE leaves those settings unchanged.

Companion checks the catalog when you open the IDE and every 10 seconds
while it runs. Pi Web caches a project's picker for up to a minute. Reload
an already open tab after that if you still see the old list. Changes don't
switch the model in an active chat.

Companion keeps a separate Pi profile in `developer-ide/agent` under its
data directory. Personal Pi settings and sessions stay separate. Companion
manages the `webbrain-companion` provider in this profile and keeps account
credentials in its own proxy. Pi Web's agent can read and edit files and run
commands as you. Its server listens on a temporary `127.0.0.1` port even
when Companion allows network clients. Other local apps can reach it.
Set `PI_WEB_PASSWORD` in Companion's environment to require a password.

## Offline dictation

TinyASR is the default for native dictation. Choose the engine in **Models
→ Offline dictation** before enabling a shortcut. When enabled, the shortcut
can download about 6.5 MB of common files. TinyASR detects one language per
recording and downloads a 30–40 MB pack on first use. Related languages
can share a pack. The downloads come from the pinned TinyASR repository
on GitHub. The app verifies checksums and keeps the models locally.
The shortcut never uploads audio. If setup outlasts the original caret's
insertion window, dictate again after the download finishes.

The browser extension can run TinyASR on its own. It has its own selection
and cache. You can delete the native files here and browser files under
**Settings → Speech**. A failed local transcription stays local.

### Optional Whisper

Open **Models → Offline dictation** and install Whisper. To use it
for native shortcuts select **Whisper** here. For browser dictation choose
Companion in WebBrain’s speech settings. Installation downloads a pinned,
SHA-256-checked multilingual Whisper Large V3 Turbo Q5 model (574 MB,
[model card](https://huggingface.co/ggerganov/whisper.cpp)) and
[whisper.cpp b5907](https://github.com/ggml-org/whisper.cpp/releases/tag/b5907)
from the upstream publishers. Cancel to pause the download, install again to
resume, or remove the downloaded files from the same panel. Audio stays on
this computer. Submitting a resulting prompt to a cloud model can send the
**text** to that provider.

- Apple Silicon (macOS 13.3+): the Metal framework adds a 67 MB download.
  Initial shader preparation may take a minute. An isolated worker stays warm
  for two minutes after use, then releases GPU memory.
- Intel Mac: install Homebrew's `whisper-cpp` first. Companion uses
  `/usr/local/bin/whisper-cli` and never removes it.
- Windows x64 uses the CPU or optional CUDA libraries from the existing
  Whisper download. An isolated worker keeps the model in memory across
  previews and recordings and unloads it after two idle minutes. If the
  libraries cannot load, Companion can still run the local CLI.
- Windows arm64 and Linux x64/arm64 use upstream CPU CLI builds (4–11 MB).
  Linux needs a compatible Ubuntu/glibc runtime.

In Chrome or Firefox, select **Settings → Speech → WebBrain Companion ·
Whisper**. Leave **Language** on **Auto** for multilingual use or select the
language you speak to skip language detection. This setting applies to the
next recording in that browser profile.

While you speak, the extension sends short clips (up to 10 seconds each)
to the local Whisper service. During continuous speech, a Windows x64
worker that confirms CUDA can start the first preview after 1.3 seconds
of audible input. CPU and older Companions keep the usual 2.5-second
threshold. A half-second pause can trigger an earlier preview on either
device. Model startup, language detection and decoding add to the time
before text appears.

The text above the draft is provisional. Whisper can revise it as more
speech arrives. The next update remains due around 2.5 seconds from the
start of speech. On slower computers, updates come less often and a short
recording may finish before the first preview. Choosing a specific language
can reduce that delay.

On Windows x64 with Auto selected, Chrome and Firefox can start language
detection after 1.25 seconds of audible input. The CPU or CUDA worker
reuses a result with at least 85% confidence for previews and the final
transcript of that recording. A low score, insufficient speech or a failed
request leaves normal Auto detection enabled. If a pause triggers a preview
before enough speech has arrived, that preview uses normal Auto detection.

Stop immediately cancels any outstanding preview, collects the last audio
samples and releases the microphone. The extension sends the complete
recording for the final transcript. Only that transcript is appended to the
current draft. If language detection is still running, Companion lets it
finish for that recording before decoding the full audio. Escape cancels
the recording and discards the preview.

On Windows x64 with an NVIDIA driver supporting CUDA 12.4 or newer, open
**Models → Offline dictation** in Companion after installing Whisper. Choose
**Install CUDA support** to download the optional [whisper.cpp b5907 CUDA
bundle](https://github.com/ggml-org/whisper.cpp/releases/tag/b5907) (736 MB).
Companion verifies the archive and prepares CUDA using generated silence
when GPU memory is available. The first run can take longer while the driver
prepares kernels. **Remove CUDA support** keeps the model and CPU runtime.

By default Companion selects the NVIDIA card with the most free memory
when at least 2 GiB is available. An explicit `CUDA_VISIBLE_DEVICES` mask
takes precedence. If the device is unavailable or the CUDA process fails,
Companion uses the CPU within the original timeout. Device selection happens
when a worker starts. After a temporary fallback, a new recording can retry
CUDA after two minutes. Whisper uses up to 12 CPU threads.

On Windows x64, Stop signals the running preview to end at the next native
cancellation check. Companion discards the interrupted decoding state and
keeps the model loaded. If the worker stops responding, Companion restarts
it after one second (three seconds for regular CPU Auto transcriptions).

On Apple Silicon, Whisper uses its full processing window for final
dictation longer than 5 seconds to reduce repeated or missing words.
It uses an intermediate window for final transcripts up to 5 seconds and
live previews up to 12 seconds. On other platforms, dictation uses a short
window up to 6 seconds and an intermediate window up to 12 seconds. Longer
recordings use the full window. If a shorter window returns empty or
looping output, Companion retries the complete audio with the full window.

The loopback-only API requires `X-WebBrain-Client: extension`. Check
`GET /v1/audio/status` for `ready` and `model`. A response with
`busy: true` means TinyASR or the installer is using the speech engine.
Wait before opening the microphone and try again. If the response includes
`prepare: true`, the extension sends an empty `POST /v1/audio/prepare` after
microphone access is granted. Recording continues while the model loads.
The HTTP 204 response can include `X-WebBrain-Preview: cuda` when the worker
confirms CUDA within 2.5 seconds. This wait never holds the speech engine.
Auto uses the same header from the language detection response instead, so
a switch to CPU keeps the standard schedule. The device hint applies only
to the current recording. An extension origin can
`POST /v1/audio/transcriptions` with multipart `file` (canonical mono PCM16
16 kHz WAV, at most five minutes) and optional `language` (e.g. `tr`, default
`auto`) for a JSON `text` result. There is no remote fallback. Audio and
transcripts are never written to temporary files by the service. LAN access
stays disabled for speech even with network sharing on.

Companion runs one transcription at a time. The extension generates a
fresh UUID per recording and sends `X-WebBrain-Dictation` with
`preview <uuid>` or `final <uuid>`. If status includes `detectLanguage: true`,
an Auto recording can first send `detect <uuid>` with a WAV of up to three
seconds. This request returns HTTP 204 with no transcript and has a
12-second timeout. A matching final reserves the next turn, cancels an
outstanding preview and consumes any detected language. The extension
origin and recording ID must both match. Other requests receive HTTP 409
while busy. Older extensions can omit the header for independent requests.

### Dictate into a Windows editor

On Windows x64 or ARM64, select a speech engine under **Local models → Offline
dictation**. Choose **Enable until quit** there or **Enable dictation** in
the tray. Put the cursor in a text field or editor such as Notepad
without selecting text. Hold **Ctrl + left Alt + Space** and speak. Release to
insert the transcript. **Esc** cancels recording or transcription. A small
status label leaves the editor focused.

Companion transcribes locally. Dictated words become plain text, including
phrases like “open Notes”. There is no command interpretation, browser
pairing, clipboard copy, automatic submission or upload. Check the result
in the editor. Use the editor’s Undo command to revert an insertion.

- Supported controls are standard Windows Edit and RichEdit controls,
  including single-line text fields. Custom editors, terminals, browsers,
  password fields, dialog boxes and read-only controls are excluded.
  Use the browser extension’s **Ctrl + Shift + Space** shortcut on websites.
- Dictate a single line of up to 500 characters. Common secret patterns
  are blocked. Avoid dictating private credentials.
- A changed window, selection or cursor stops insertion. Recordings are
  discarded after 60 seconds. The result expires 15 seconds after release.
- While enabled, Windows reserves **Ctrl + Alt + Space** globally. Right
  Alt (AltGr) cannot start recording, but the shortcut may still intercept
  AltGr + Space on some layouts. Choose **Stop dictation** to release it.
  The shortcut is off each time Companion starts.

### Global voice commands on macOS

Choose a speech engine in **Local models → Offline dictation** in the packaged Mac app.
Then choose **Enable voice commands** from the Companion menu bar icon or
**Enable until quit** in Offline dictation. Grant microphone access when asked.
The menu also opens voice settings for installation, pairing and errors. Hold
**Control + Shift + Space**, speak, and release. A dot in the menu bar marks
recording. The recording stays in memory and is discarded if the key is
held for 60 seconds. Stop from the panel or the tray menu. After a restart
the shortcut remains off until enabled again.

When a supported WebBrain extension browser (Chrome, Chromium, Firefox,
Murshid, Brave, Arc, Edge, Vivaldi, Opera, Zen, Helium, or Dia) is frontmost,
Companion automatically yields **Control + Shift + Space** so the exact same
shortcut opens WebBrain's in-page overlay microphone directly in the browser
(tap to toggle or hold to talk). Switching back to Finder, Notes, Safari, or
any non-browser app immediately re-arms Companion's global push-to-talk
shortcut. Active Companion recordings or commands are never interrupted mid-run.
On Windows and Linux, **Control + Shift + Space** works inside webpages via the
browser extension without registering a system-wide OS shortcut.

- **Open Finder** / **Finder aç** activates a listed app by its bundle ID.
  Finder, Safari, Notes, Mail, Calendar, Spotify, Chrome, Firefox and Murshid
  are supported. There is no arbitrary command, path or URL input.
- To control a browser, choose **Create pairing key**, then **Copy pairing
  key**. Paste it into WebBrain's Speech settings in **one** browser profile.
  Keep the key private. **Unpair browser** revokes it immediately. Pairing
  persists independently of the shortcut and does not grant microphone access.
- With Chrome, Firefox or Murshid focused, say **next tab** / **sonraki sekme**,
  **previous tab** / **önceki sekme**, **scroll down** / **aşağı kaydır**, or
  **scroll up** / **yukarı kaydır**. These commands run immediately. For
  **Ask** / **Sor** and **Act** / **Yap**, keep the WebBrain panel open with an
  empty draft. The extension shows the request for review before sending.
  The prompt may reach the selected model when you submit it.
- The extension receives commands over an authenticated loopback-only long
  poll. Polls and replies are signed with HMAC-SHA256 using a new nonce each
  time. Only a live poll can receive a command. Push-to-talk keeps no queue.

With Whisper on Apple Silicon, enabling the shortcut or starting a recording prepares
the installed Whisper model in the background. The worker releases its
memory after two idle minutes. Commands of up to five seconds use a shorter
audio window with automatic language detection. Empty or looping results
get one retry at full size. Longer voice commands use the full window.

### Live Voice on macOS (experimental)

The shortcut above remains the default. For a hands-free session, turn off
the shortcut, open **Local models → Offline dictation → Set up Live Voice**,
choose English or Turkish, review the data sharing notice and select **Start
listening**. A floating card shows when the microphone is open. Closing the
settings panel leaves the session running. **End** on the card or **End Live
Voice** in the menu bar closes the microphone and discards the session, queue,
selected controls and cards. Live Voice never starts automatically.

| Mode | What runs where |
| --- | --- |
| TinyASR + Compass | TinyASR downloads the chosen language pack on first use and recognizes speech locally. Provisional words can interrupt a reply but only a final sentence can trigger an action. Exact shortcuts and queue controls run locally. Other spoken requests can send text to WebBrain Compass for classification or conversation. Conversational requests include up to three complete recent exchanges and use the weekly Compass allowance. |
| MiniCPM-o 5.5 | Run your own trusted [realtime server](https://huggingface.co/openbmb/MiniCPM-o-5_5#realtime-server) on this Mac. Companion connects to `ws://127.0.0.1:8000/v1/realtime` by default. It sends continuous microphone audio in one-second units, with no images. The local model can converse, interrupt and propose tasks. Each proposal waits for your approval. Companion then uses its existing browser bridge and command or vision models. No MiniCPM weights or runtime are bundled. |

Mini mode uses the audio-only `map.realtime` protocol with function calling.
The port is configurable. The client requires a loopback server without an
API key. Keep it bound to loopback and check how the server handles audio.
Both modes use macOS speech synthesis and voice processing for echo cancellation.
If audio processing fails, the session ends. Speech from people or devices
nearby can still be recognized. Use headphones when testing interruptions.
In Mini mode, clearing or pausing also mutes replies that haven't started
playing yet. Speak again after a short pause to start a fresh turn.

**Try these commands in TinyASR mode**

- “Open Calculator” and “open Notes then open Calendar” use fixed local app
  identifiers. Use “next tab”, “Ask …” and “Act …” with a paired browser.
  Keep the intended browser window focused and review each request in the
  extension. Later tasks stay in the queue until the browser confirms the
  review and is ready again. If you dismiss the dialog, switch tabs, lose
  the connection or use an extension without review confirmations, check
  the remaining queue and choose **Resume** when ready.
- “Queue open Finder” holds a task. Say “queue open Notes”, “move two first”,
  “change two to open Calculator” or “drop two”. You can also edit the queue
  from the card. An edit needs fresh approval. After approving, return to the
  target window and press **Resume** on the floating card.
- **Pause** cancels the current task and holds pending work. **Stop and clear**
  cancels and removes pending work. Both leave the microphone open. You can
  say “pause”, “resume” or “stop”. Starting to speak interrupts playback and
  in-progress work. An interruption cannot undo an action already handed to
  macOS or the browser. Companion never automatically retries such actions.
- Hold **Option** over a control. Add another with **Option + Shift** and say
  “check these”. Review the ordered actions. See [native targeting and
  review](internal/desktop/README.md#point-to-native-controls-in-live-voice)
  for limits and permissions. If vision is needed, review each screenshot
  before it goes to the selected vision provider.
- “Checklist milk and eggs” opens a checkable desktop list. “Chart March 2
  and April 4” shows a comparison. Each card accepts up to eight items and
  replaces the previous result. Try “liste süt ve yumurta” or “grafik mart
  2 ve nisan 4” in Turkish.

The queue holds at most 12 pending items. A failed action pauses remaining
work. The recognizer and audio queues are bounded and stop on sustained lag.
Use the packaged native worker for real-time speech. The development
WebAssembly fallback can be slower than real time.

### Natural voice requests

Both engines detect the language locally. Exact shortcuts still work without a
language model. Explicit Ask, Act and Desktop requests go directly to their
review flows. For anything else, try **Bir sonraki sekmeye geçebilir misin?**
or **Pasa el resumen de esta página a Notas**.

WebBrain Compass is the default for language and vision. With voice commands
enabled, unmatched command text goes to Compass and uses this device's
weekly allowance, including on Free. Approved requests to Compass for
vision use the same allowance. The dedicated voice endpoint cannot serve
arbitrary chat and does not enable the paid **Serve WebBrain Compass**
option for other apps.

When Compass is the language model, Companion starts a TLS connection to
WebBrain Cloud during local transcription on the Mac. The handshake
reveals the network address but sends no recording, transcript or device ID.
Exact shortcuts close the connection without making an HTTP request.
Choosing a different language model or **Off** disables this preparation.
Browser dictation uses the transcription provider chosen in the extension.

See [how we reduced voice command latency](../../docs/companion-voice-latency.md)
for the measurements and steps to repeat the comparison.

Use **Local models → Offline dictation → Command models** to change the
language or vision model, or turn either **Off**. Save your choices. They
survive restarts. Choose a local model to keep unmatched request text on
your Mac. Companion never substitutes another model when one is unavailable.

The classifier receives no audio, screenshots or app list. Long or sensitive text can be rejected locally.
If the model cannot tell what to do, Companion stops. Tab changes, scrolling
and unambiguous launches from standard app directories can run immediately.
Choose among ambiguous apps and check nonstandard paths before launch.

A small indicator beside the pointer shows microphone levels, progress and
reviews. It stays still while you aim at its controls. Use **×** or **Escape**
to stop the current command without disabling the shortcut. Escape is only
registered during a command and can be unavailable if another app uses it.

### Dictate into a Mac editor

Place the cursor in a note or another editable text field with no text selected. Hold
**Control + Shift + Space** and say **Desktop, type meet at the north gate**
or **Masaüstü, kuzey kapısında buluşalım yaz**. Release the keys to insert
the text at the cursor. Press Escape while speaking to cancel.

Companion can insert one line of up to 280 characters in writable native
text fields and text areas, including TextEdit and the Notes list view.
If it cannot identify the selected note, it shows the line for review.
The app, field and cursor must stay the same. Moving the cursor or
selecting text stops insertion. Companion never presses Return.

Allow Accessibility for Companion. Password fields, terminal windows,
embedded web pages and controls without a verifiable insertion point
are excluded. For a web page, use the extension. Direct dictation works
with both command models off and needs no screen recording access.

### Desktop control on macOS 14 and later

For tasks such as **Desktop, summarize this window**, Companion needs
Accessibility and screen recording permission. Review each single-window
preview before sharing it with the selected provider. Scrolling a verified scroll bar
and focusing a uniquely matched open window can run automatically.
Button presses, selections, text changes and notes carried between apps
require approval.
Choose **Switch window** to skip the current upload and select another
window or launch an app. You can also review a model-suggested switch and
a short note to carry between windows. A hosted model receives the task,
approved screenshots, app IDs and reviewed actions including those notes.
The list of available windows and apps stays local. Choose **×** to end.
See [supported apps, permissions and limitations](internal/desktop/README.md).

### Dictate at a local zsh prompt on macOS

Choose a speech engine in **Models → Offline dictation** in the packaged Mac app.
Run this in an interactive zsh to try it for the current session. Adjust the
path if you installed Companion elsewhere. To keep the shortcut, add the
same line to `~/.zshrc` after your key bindings.

```zsh
source "/Applications/WebBrain Companion.app/Contents/Resources/dictation.zsh"
```

1. At the main prompt, press **Ctrl+X**, then **Ctrl+V**. Allow microphone
   access if macOS asks, then press the shortcut again.
2. Wait for **WebBrain listening**, speak, then press **Space** to finish.
   **Esc** cancels while listening. Unfinished clips expire after 60 seconds.
3. Check the text inserted at the cursor. You can edit or undo it in zsh.
   Only press **Enter** if you want the shell to run the resulting line.

The shortcut works in emacs and vi insert mode. It skips SSH sessions,
continuation prompts and `vared`. It cannot type into a running program or
password prompt. Companion transcribes one line on this Mac without reading
your draft, sending keystrokes or routing speech as commands. No global
shortcut, Accessibility access or running tray app is required. Avoid secrets
because a submitted line can appear in shell history.

To test the editor integration without a microphone, run
`python3 scripts/test-dictation-zsh.py` from this directory.

## Local model: Bonsai 2.5 27B

Click **Bonsai 2.5 27B** in the panel to see the runtime and download size.
If you used Bonsai 2 with Companion 0.2.0, click **Install** to download the 2.5
weights to their own folder.

| Machine | Runtime chosen |
|---|---|
| Apple Silicon | PrismML llama.cpp, Metal (GGUF) or mlx-vlm (MLX) |
| NVIDIA GPU | PrismML llama.cpp CUDA 12.4 / 12.8 / 13.3 build matching the driver |
| AMD/other GPU with ≥ 6 GB | Vulkan build |
| Anything else | CPU build |

Context follows PrismML's RAM tiers (8K up to 128K tokens) and shrinks until
the weights, KV cache (64 KiB per token on the 27B) and compute buffers fit the
GPU budget. **The vision projector (mmproj Q8_0) is then decided from what is
left:** on the GPU when about 1 GB of GPU memory remains, on the CPU
(`--no-mmproj-offload`) when only system RAM has room, otherwise off. Options
let you force *GPU*, *CPU* or *Off*, pick a context size, or start the model
with the companion. The MLX pack carries its own vision tower, so it always
accepts images.

Downloads are pinned to exact Hugging Face revisions and checked against
SHA-256; interrupted downloads resume.

## Local model: LingLoop 8B

Choose **LingLoop 8B** under *Model* in the panel to run
[WebBrain LingLoop 8B](https://github.com/esokullu/lingloop-engine) instead of
Bonsai. It is a looped hybrid MoE served by the LingLoop engine's own patched
llama.cpp, so unlike Bonsai (which downloads a prebuilt PrismML binary) the
companion **builds the server from the pinned source on install** — it needs
`cmake`, `git` and a working C++ toolchain (CUDA, Metal or Vulkan). The GGUF
checkpoint is downloaded from Hugging Face and SHA-256 verified; pick *Auto*,
*Q4_K_M* or *IQ3_M* (Auto prefers the smaller IQ3 on cards with at most 8 GB and
Apple Silicon Macs with at most 12 GB). It registers as `lingloop`. LingLoop is
text-only, so it has no image option.

## Decision model

The native decision model is available on Windows and Linux (x64 and Arm64)
and on Apple Silicon Macs. The Intel Mac app runs the proxy, tray and local
Bonsai model, but cannot install a decision model because the pinned ONNX
Runtime release has no Intel macOS archive.

```bash
curl http://127.0.0.1:8327/companion/v1/decide \
  -H "Content-Type: application/json" \
  -d '{"state":"Order #1042 is confirmed.","questions":{"completion":{"type":"choice",
       "instructions":"Did the task finish?","criteria":{"completed":"Confirmed",
       "not_completed":"Failed or unfinished","unknown":"Not established"}}}}'
```

Requests and answers have d1's shape (`choice`, `noul` and `score` questions,
up to four inline PNG/JPEG/WebP screenshots, in `images` or as `image_url`
parts of the state); `model` and `provider` say which model answered.

- **Compass VLD v6 2B** (the default, 2.4 GB download, up to about 4 GB of
  memory while deciding with a screenshot; d1 takes 3.7 GB). The extension's decision protocol on its own model: the page
  state and screenshots are prefilled once, each option is asked as "Proposed
  answer: ... Is the proposed answer correct?", and the options are scored by
  their Yes-minus-No margins (the bundle's cost-sensitive probe). The Go port
  of `compass-vld-v6-runtime.js` (the LFM3-VL image processor with Pillow's
  bicubic resampling, the FP16 vision encoder, the Q8 decoder with its conv
  states and KV caches) was checked against the extension's JavaScript on the
  same graphs: identical prompts, tokens, image layouts, pixel values, image
  features, logits and probabilities. JPEG and WebP screenshots are decoded by
  Go's decoders, whose pixels differ slightly from Chrome's. The check is
  `scripts/models/compass-vld/` in the repository root (fixtures, the
  extension's runtime on onnxruntime-node, comparison) with
  `go run ./tools/d1check -engine compass -trace`.
- **d1** (1.9 GB). An installed d1 keeps answering until Compass is installed;
  the panel switches between them and deletes the other one's files. Text-only
  rows are capped at 4,096 tokens on the CPU runtime.

Both run on the CPU. A decision with a 1280x800 screenshot takes about 15
seconds on a fast desktop processor with either model; a text-only decision
takes 1.5 to 3 seconds on Compass and under half a second on d1. Two optional
settings in `companion.json` under `decision`: `threads` (ONNX Runtime threads;
on CPUs with efficiency cores the physical performance-core count is often
fastest) and `max_pixels` (Compass only: a smaller screenshot budget than the
extension's, for example `262144`, which makes a 1280x800 screenshot 240
image tokens instead of 1,000 and the decision about three times faster, at
some cost in detail). Both models are under the LFM Open License v1.0; check
its commercial terms before commercial use.

`GET /companion/v1/info` describes the running companion (endpoints, models,
decision status, whether network access is on) for the WebBrain extension. It
sends no CORS headers and only answers this computer, so web pages cannot read
it.

## Where things live

| | Windows | macOS | Linux |
|---|---|---|---|
| Settings, logins | `%APPDATA%\WebBrain Companion` | `~/Library/Application Support/WebBrain Companion` | `~/.config/webbrain-companion` |
| Models, runtimes, logs | `%LOCALAPPDATA%\WebBrain Companion` | same as above | `~/.local/share/webbrain-companion` |

## Security notes

- By default everything listens on `127.0.0.1` only, and apps on this computer
  need no API key. Browser requests are told apart by their `Origin` and
  `Sec-Fetch-Site` headers: extensions (WebBrain) and pages served from
  localhost pass; pages from other sites are refused, even when an extension
  rewrites their `Origin` to `127.0.0.1` (a common workaround for Ollama),
  because the browser still marks them cross-site. Non-loopback `Host` headers
  are refused (DNS rebinding).
- With network access on, the proxy listens on `0.0.0.0` and every request from
  another device needs the API key. The panel, its API and the discovery
  document stay reachable from this computer only; the panel also needs its
  own per-install key.
- OAuth tokens stay in the logins folder above and are only sent to their
  provider. Quotas are read through the proxy's own `api-call`, so tokens never
  pass through the panel.
- No analytics. Besides the providers you sign in to, the embedded proxy
  refreshes CLIProxyAPI's public model catalog every few hours, and installing a
  model downloads from Hugging Face, GitHub and (MLX only) PyPI. The update
  check reads GitHub's release list every six hours and downloads releases from
  GitHub.
- Updates are trusted as much as the GitHub release they come from: the
  checksum file is part of the same release, so it catches damaged downloads,
  not a release published by someone else. Packages are not signed with a
  separate update key.
- Using consumer subscriptions through a proxy may conflict with a provider's
  terms. Read WebBrain's
  [setup, security and account-risk guide](https://webbrain.one/docs/easy-cli-proxy/)
  before relying on it.

## Build from source

This directory is a standalone app, imported from
[`esokullu/webbrain-systray` main at `c68416b`](https://github.com/esokullu/webbrain-systray/commit/c68416bc7f0dcb767006f0c67aef017b93dc6e8a)
as a source snapshot. Its Go module and packages are independent of the WebBrain
extension.

Use Go 1.26+ and `CGO_ENABLED=0` to cross-compile Companion. The release
workflow also builds the [native TinyASR worker](tinyasr-worker/README.md)
and universal `Contents/Frameworks/LiveAudio.dylib` on macOS. Local Mac
packaging builds the library with Xcode Command Line Tools. A plain Go
binary lacks the Live Voice audio bridge.

To check the native speech buffer and interruption path silently on macOS,
run the following in `apps/webbrain-systray` with an English system voice
installed. The test uses a simulated player and never opens the microphone.

```sh
xcrun clang -fobjc-arc -fblocks -framework Cocoa -framework AVFoundation -framework AudioToolbox packaging/macos/LiveAudioTest.m -o /tmp/wb-live-audio-test
/tmp/wb-live-audio-test
```

Build or run Companion from the repository root.

```bash
cd apps/webbrain-systray                       # from the WebBrain repository root
VERSION=0.5.0 ./scripts/build.sh          # Windows installer, macOS (universal .app), Linux packages in dist/
go run . --headless                       # run locally without a tray
go build -trimpath -ldflags="-s -w" -o wbc ./cmd/wbc  # standalone terminal binary
WBC_DEMO=1 go run . --headless            # panel with sample data (screenshots, UI work)
```

The Windows installer needs NSIS (`apt install nsis` or `brew install makensis`);
`SIGN_WINDOWS` in `scripts/build.sh` signs the executables and the installer
when a code-signing certificate is available.

The repository's `.github/workflows/systray-build.yml` tests and packages this
app separately. Push a `systray-v<version>` tag (for example `systray-v0.5.0`)
to draft a companion release in this repository; extension releases use their
own tags.

`go test ./...` covers the memory planner (which machines get the vision
projector where), the JavaScript-compatible JSON formatting of the d1 port,
the Compass image processor, prompts and answers against the extension's
values, which decision model is in use,
archive extraction and who may use the endpoints (keyless local apps,
extensions, refused web pages, DNS rebinding, network access with the key).

To check transcription with the installed Whisper CLI on Windows, Linux or
Intel macOS, set `TEST_SPEECH_WAV` to the absolute path of a spoken sample
(mono PCM16, 16 kHz, 44-byte WAV header). Run
`go test -count=1 -run TestWhisperCLI ./internal/speech` from this directory.
The real speech test uses the existing model and skips when no sample is set.

The product site lives in `web/` (the main website's 22 languages, built by
`python3 web/build.py`); see `web/README.md`.

The macOS menu-bar code is a small Cocoa binding on purego
(`internal/tray/tray_darwin.go`); Windows and Linux use fyne.io/systray. Icons
are generated from WebBrain's mark by `scripts/make_icons.py`.

## License

GPL-3.0-or-later, like WebBrain. See `LICENSE` and `THIRD_PARTY_NOTICES.md`.

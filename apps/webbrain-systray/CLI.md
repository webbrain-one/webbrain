# WebBrain Companion CLI

Use your AI subscriptions from WebBrain or an OpenAI, Anthropic or Gemini
client on this computer. The standalone `wbc` executable needs no display,
tray, web panel or desktop session. All prompts are in English.

## First run

Extract the CLI archive for your OS and CPU. Run `./wbc` on macOS or Linux,
or `./wbc.exe` in PowerShell. The examples below assume `wbc` is on your
PATH. To build from source, run this in `apps/webbrain-systray`.

```sh
go build -trimpath -ldflags="-s -w" -o wbc ./cmd/wbc
./wbc
```

With a terminal attached, `wbc` starts the proxy and shows a prompt.

```text
wbc> login
```

1. Choose a subscription by number or name. You can also type `login chatgpt`
   or `login claude` directly.
2. Open the printed link in your own browser. If the terminal shows a device
   code, enter it on the provider's page. Keep the link and code private.
3. Approve access. On the same computer, the browser usually returns to a
   temporary local listener automatically. Over SSH, your browser might show
   a connection error at localhost. Copy the **entire final address** from
   the address bar, paste it into the waiting terminal and press Enter.
   The terminal hides the paste. Never put that address on a command line.
4. Wait for the terminal to confirm sign-in. Type `models` to see available
   model IDs. Repeat `login` to add another account. Type `cancel` while a
   sign-in is pending to abandon it.

Keep the terminal running. In WebBrain, choose **WebBrain Companion**, use the
printed OpenAI base URL and load models. The usual address is
`http://127.0.0.1:8327/v1`. To check it from another terminal, run
`curl http://127.0.0.1:8327/v1/models`, adjusting the port if needed.
The Anthropic and Gemini base URL omits `/v1`. Type `quit` or press Ctrl+C
to stop the server. Saved sign-ins remain available next time.

## Dictate at a Windows PowerShell prompt

Install Whisper in the Companion desktop app under **Local models → Offline
dictation**. In a local PowerShell console with PSReadLine, run this from
the extracted Windows CLI folder.

```powershell
.\Enable-WebBrainDictation.ps1
```

Tap **Ctrl + Shift + F9**, release the keys, then hold **Ctrl** within
seven seconds and speak. Release to insert one line at the cursor. **Esc**
cancels. Keep this tab in front and leave the keyboard idle while Whisper
transcribes. The shortcut requires a terminal that shows title changes
and a PSReadLine version that exposes the pending input count. Pending
input in either the console or the editor cancels insertion.

Whisper runs locally. The shortcut inserts up to 500 printable characters
without reading the command line or using the clipboard. Review all text,
including shell operators, before you press Enter. A recording is discarded
after 60 seconds and a result expires 15 seconds after release.

The binding lasts for this session and leaves your profile unchanged.
To remove it early, run `Remove-PSReadLineKeyHandler -Chord Ctrl+Shift+F9`.

## Foreground service

For an SSH session, service manager or container, sign in once and then run
the server under the same user with the same configuration directory.

```sh
wbc login chatgpt
wbc serve --port 8327
```

`wbc serve` ignores stdin and runs until Ctrl+C or SIGTERM. With no terminal on
stdin, plain `wbc` also runs in this mode. An explicit port applies to this
run only and must be free. Without `--port`, Companion tries the saved port
and then nearby ports. If your browser or client is on a different computer,
you can forward the port over SSH, for example
`ssh -N -L 8327:127.0.0.1:8327 user@server`.

## Commands

You can manage a running server from a second terminal. Inside the interactive
prompt, omit the leading `wbc`.

| Command | What it does |
|---|---|
| `wbc providers` | Show all provider IDs, products and menu numbers. |
| `wbc login [provider]` | Add a subscription via your browser. |
| `wbc status` | Check whether the proxy is running and find its actual port. |
| `wbc accounts` | Show providers, account IDs, emails and availability. |
| `wbc usage` | Fetch remaining quotas and reset times for supported subscriptions. |
| `wbc models` | Print the available model IDs, one per line. |
| `wbc disable ACCOUNT` / `wbc enable ACCOUNT` | Pause or resume a saved sign-in. |
| `wbc logout ACCOUNT` | Remove one local sign-in after confirmation. |
| `wbc --help` / `wbc --version` | Show help or the installed version. |

Use the account ID from `accounts` or a unique email for `ACCOUNT`. When the
server is stopped, subscription commands and `models` start a temporary
loopback proxy and stop it when the command finishes. Help, provider listings,
version and status do not start a proxy.

## Data and resource use

- The CLI shares the desktop app's saved subscriptions, port preference and
  single-instance lock. Quit the desktop app before switching, or use a
  separate private directory, for example `export WBC_HOME="$HOME/.wbc-cli"`.
  Use that same setting in each terminal. A separate profile starts empty.
- The CLI listens only on `127.0.0.1`, even when desktop LAN sharing is enabled.
  As in the desktop app, local applications can use your subscriptions
  without a key. Use a trusted machine. Other users on a shared host can
  also access its loopback ports.
- Keep the configuration directory private. It holds saved credentials and,
  while serving, a per-run local management key in `companion.runtime.json`.
  The key expires on shutdown.
- Quotas refresh only on request. The embedded proxy manages provider tokens
  and its model catalog. The CLI skips local model loading, voice and
  transcription, desktop autostart, Compass polling and update checks. To
  upgrade, stop the process and replace the executable.

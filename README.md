<p align="center">
  <img src="assets/logo-mark.png" alt="WebBrain logo" width="92">
</p>

<h1 align="center">WebBrain</h1>

<p align="center">
  Open-source AI browser agent for chatting with pages, automating tasks, and running multi-step workflows with your choice of LLM.
</p>

<p align="center">
  <a href="https://chromewebstore.google.com/detail/webbrain/ljhijonmfahplgbbacgcfnaihbjljhhb"><img src="https://img.shields.io/badge/Chrome-Install-4285F4?style=for-the-badge&amp;logo=googlechrome&amp;logoColor=white" alt="Install WebBrain from the Chrome Web Store"></a>
  <a href="https://addons.mozilla.org/firefox/addon/webbrain/"><img src="https://img.shields.io/badge/Firefox-Install-FF7139?style=for-the-badge&amp;logo=firefoxbrowser&amp;logoColor=white" alt="Install WebBrain from Firefox Browser Add-ons"></a>
  <a href="https://microsoftedge.microsoft.com/addons/detail/dfbioajafcijomhljabppcelecgdgfeo"><img src="https://img.shields.io/badge/Edge-Install-0A84FF?style=for-the-badge&amp;logo=microsoftedge&amp;logoColor=white" alt="Install WebBrain from Microsoft Edge Add-ons"></a>
</p>

<p align="center">
  <a href="README.md">English</a> ·
  <a href="docs/translations/README.hi.md">हिन्दी</a> ·
  <a href="docs/translations/README.zh-CN.md">中文</a> ·
  <a href="docs/translations/README.fr.md">Français</a> ·
  <a href="docs/translations/README.ja.md">日本語</a> ·
  <a href="docs/translations/README.tr.md">Türkçe</a> ·
  <a href="docs/">Docs</a> ·
  <a href="https://webbrain.one">Website</a> ·
  <a href="https://discord.gg/cgC325ssfw">Discord</a> ·
  <a href="LICENSE">GPL-3.0-or-later</a>
</p>

![WebBrain reading a page, filling in a form, and fetching a file](assets/webbrain-demo.gif)

WebBrain is a web browser extension that puts an AI agent in a side panel next to
your tabs. Ask it about the page you're on, or hand it a task and let it click,
type, and navigate its way through. It runs on the model you choose — a local
llama.cpp or Ollama server, a frontier cloud API, or the managed default that
needs no setup at all.

## Install

Install from the [Chrome Web Store](https://chromewebstore.google.com/detail/webbrain/ljhijonmfahplgbbacgcfnaihbjljhhb),
[Firefox Add-ons](https://addons.mozilla.org/firefox/addon/webbrain/), or
[Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/dfbioajafcijomhljabppcelecgdgfeo).

<details>
<summary><b>Or load it from source</b></summary>

```bash
git clone --filter=blob:none https://github.com/webbrain-one/webbrain.git
```

**Chrome** — open `chrome://extensions/`, enable **Developer mode** (top
right), click **Load unpacked**, and select the `webbrain/src/chrome` folder.
For an isolated copy that won't pick up stray working-tree files, run
`npm run build:chrome` first and load `webbrain/build/chrome` instead.

**Firefox** — open `about:debugging#/runtime/this-firefox`, click **Load
Temporary Add-on**, and select `src/firefox/manifest.json` (or
`build/firefox/manifest.json` after `npm run build:firefox`). Temporary add-ons
are removed when Firefox restarts; permanent installation requires signing via
[addons.mozilla.org](https://addons.mozilla.org).

</details>

## Use it

Click the WebBrain icon to open the side panel, then type something like:

- "Summarize this page"
- "Find all links about pricing"
- "Fill in the search box with 'AI agents' and click Search"
- "Navigate to github.com and find trending repositories"

On supported public video pages, open the arrow beside the download
suggestion to request **Audio only** or video up to **360p** or **720p**.
The menu appears when the built-in FreeSkillz downloader is available. These
choices use the existing remote download service and permission checks. The
source determines which formats and resolutions are available.

Three modes control what the agent is allowed to do:

| Mode    | What it can do                                                         |
| ------- | ---------------------------------------------------------------------- |
| **Ask** | Read-only. Reads the page, answers questions, fetches URLs.            |
| **Act** | Clicks, types, navigates, uploads, downloads, fills forms.             |
| **Dev** | Adds page source, styles, console, network, and reversible page edits. |

WebBrain picks the mode for each message: it stays in Ask unless your message
asks it to do something in the browser. Start a message with `/ask`, `/act` or
`/dev` to choose the mode yourself.

### Read and compare sources

Open **Page actions** beside History to revisit suggestions during a chat.
The menu adapts to the page. Try **Walk me through this page** to step through
headings or PDF pages, or **Preview a link** to inspect the address and nearby
text before asking WebBrain to read it.

- **Show on page** under an answer looks for exact, unique passages in the
  current document. Use **Check these claims** to ask for supporting quotes.
  A matching quote tells you where the words appear. Read the context before
  relying on the conclusion.
- On arXiv, alphaXiv or PubMed, expand **More paper actions** or type
  `/paper` to summarize the open paper. Try `/paper --verify` on a highlighted
  citation or `/lit <topic>` to find related studies. Both commands use
  read-only Ask mode. Searches can send terms and paper identifiers to public
  indexes. [See all research options and check a citation across two paper versions](docs/slash-commands.md#research-commands).
- **Explain an area** lets you crop a screenshot of the visible tab. Review
  the crop, edit the question and send it to a model that accepts images.
- Select text and choose **More… → Copy & save**. You can copy the passage
  with its source, copy Markdown, or save it locally. Pages with bibliographic
  metadata also offer APA, MLA and BibTeX drafts. Review names and dates.
- Open **Page actions → Saved selections** to compare two to six passages
  from different pages. Only the selections you choose and their source
  details go into the comparison. You can remove them individually or clear
  the list.
- In **Preview a link**, check the links you want to keep, then choose
  **Save selected links**. WebBrain saves up to 100 distinct public links on
  this device. It reads the links already on the page without fetching the
  targets. Open **Saved links** to copy the list as Markdown or remove entries.
- **Saved selections → Copy references** builds a source list from saved
  passages. APA, MLA and BibTeX drafts use sources with titles, authors and
  years. Markdown includes sources with incomplete details. Choose **In-text
  citation** on an eligible passage for an APA or MLA draft. Check the metadata
  and page numbers before citing, especially when PDF and printed pages differ.
- In WebBrain's PDF viewer, follow internal links and use **Back to page** to
  resume reading. In PDFs up to 100 pages, WebBrain can also look for a unique
  numbered figure, table or bracketed reference when you click its label.
  This fallback needs readable text and recognizes English figure and table
  labels. It leaves ambiguous matches alone.

## Pick a model

**WebBrain Compass 1.0** is the default and needs no API key or local setup.

**Local models** need no API key either. Point WebBrain at any OpenAI-compatible
server:

```bash
llama-server -m your-model.gguf --port 8080          # llama.cpp
ollama serve                                          # Ollama  → :11434/v1
vllm serve your-model --port 8000                     # vLLM    → :8000/v1
python -m sglang.launch_server --model-path your-model --port 30000
```

LM Studio (`:1234/v1`), Osaurus (`:1337/v1`), Jan (`:1337/v1`), LocalAI (`:8080/v1`), and GPT4All
(`:4891/v1`) work the same way. **WebBrain Companion** is our separate desktop
app for local models and supported account subscriptions. [Download it for
Windows, macOS, or Linux](https://webbrain.one/companion/#download),
then choose the **WebBrain Companion** provider card, click **Load Models**,
select a model, and test the connection. The local endpoint defaults to
`http://127.0.0.1:8327/v1` and needs no API key on this computer. See the
[Companion setup](docs/providers-and-models.md#webbrain-companion).
A generic **Local OpenAI-compatible Proxy** card remains available for other
OpenAI-compatible gateways.
**Unsloth Studio (Local)** uses the same OpenAI-compatible path with the Studio
port and `sk-unsloth-` API key configured by the user; see the
[Unsloth Studio setup](docs/providers-and-models.md#unsloth-studio).
**Osaurus (Local)** connects to the Mac's Osaurus server with model discovery,
streaming, and tool calls; see the [Osaurus setup](docs/providers-and-models.md#osaurus).

**Rapid-MLX** runs locally on Apple Silicon Macs with optional authentication,
model discovery, and Ask streaming. See the [Rapid-MLX setup](docs/providers-and-models.md#rapid-mlx)
for the required extension CORS origin and settings.

**dory2-metal** runs NVIDIA's Nemotron-Labs Dory2.0-4B on Apple Silicon Macs,
without Python and, once the model is downloaded, without a connection. See the
[dory2-metal setup](docs/providers-and-models.md#dory2-metal).

<details>
<summary><b>Model sizing, the full provider catalog, and research sharing</b></summary>

Size the loaded context window for the selected tier's system prompt and tool
schemas, the page/history, and the requested output. **16k is a configuration
fallback, not a guaranteed minimum; Compact is not guaranteed to fit 8k.**
Mid and Full can exceed 16k before history accumulates, and compaction cannot
shrink fixed instructions or schemas. The sizing estimate is not the model's
exact tokenizer; see the [context guidance](docs/providers-and-models.md#local-providers).
WebBrain auto-detects the real window for llama.cpp, Ollama, and LM
Studio, and auto-compacts the conversation as it fills up. For Ollama,
llama.cpp, LM Studio, and LocalAI, it also reads native server metadata before
adding screenshots; Settings → Models → LLM provides Auto, Force on, and Off overrides. When
the optional Model field is blank, the loaded-model capability is rechecked on
every user turn so a server-side hot swap takes effect. There is also a
preview `ollama launch webbrain --model <model>` handoff. Details:
[providers and models](docs/providers-and-models.md#local-providers).

**Cloud APIs** — OpenAI, Anthropic Claude, Google Gemini, Azure OpenAI, AWS
Bedrock, Mistral, DeepSeek, xAI Grok, MiniMax, Kimi, Qwen, z.ai GLM, Groq,
Together, Cloudflare, Nvidia NIM, Hugging Face, Fireworks, OpenRouter, and more.
Settings → Models → LLM ships **176 built-in provider cards on Chromium** (175 on Firefox),
including an endpoint-free local WebGPU option with the tested LFM2.5 2.6B
preset and an experimental custom Hugging Face ONNX repository option —
see the [full catalog](docs/providers-and-models.md#extended-provider-catalog).

For a local or bring-your-own provider, the per-provider **Share queries for
research** switch remains off by default. When enabled, it now shares a
bounded, content-free diagnostic timeline for that provider's model attempts
(including failed runs) alongside the existing scrubbed prompt/response share.
The timeline includes tool names, outcomes, error codes, and timings, but not
tool arguments, page content, or screenshots. If a run fails before a normal
generation share, its bounded model-facing request and final blocker accompany
the diagnostic record. No second sharing switch is
required; turning the existing switch off also purges queued diagnostics.

</details>

## Features

- **Translate and revise a selection** — choose alternatives, a short phrase
  dictionary entry, or a different tone inside the selection card. Results come
  from your chosen model. Switching back to a completed style within the card
  reuses its answer. In supported text fields, WebBrain sends only the text you
  choose and leaves the draft untouched. Copy the result to use it.
- **Reads any page** — text, links, forms, tables, PDFs, and interactive
  elements, via the accessibility tree rather than brittle selectors
- **Acts on it** — click, type, scroll, navigate, upload, download, and verify
  forms, with per-site permission prompts before consequential actions
- **Vision mode** (aka "Tesla" mode) — vision only, like a Tesla on cameras: with a model that
  takes images, Act runs see the page as screenshots and click, type and scroll at coordinates; only the changed part
  of the screen is sent after each action, and retina displays and browser
  zoom are handled ([details](docs/vision-mode.md))
- **Plan before Act** — Act and Dev can generate a structured plan, show it for
  approval, and pin the approved plan to the scratchpad before any tool runs
- **Multi-step agent** — autonomous tool-use loop, configurable up to 195 steps
  (default 130), with a Continue button when it hits the limit

<details>
<summary><b>More features</b></summary>

- **Saved workflows** — turn a successful run into a reusable, value-free
  workflow you can re-run, export, and share
- **Scheduled tasks and watches** — `/schedule` for later, `/watch` to poll a
  page and act when a condition is met
- **Skills** — trusted instructions and tools that load only when relevant
- **Smart context** — token-aware auto-compaction, tool-result limits, and
  emergency overflow recovery
- **Per-tab conversations** — each tab keeps its own history; optional local
  user memory for stated preferences
- **Optional cross-device recall** — connect MemCode with OAuth for read-only
  lookup while local memory stays the default ([setup and privacy](docs/memcode-recall.md))
- **Reading-first side panel** — streaming Ask replies, floating controls that
  keep your question in view as answers grow, copy buttons, a page-inspection
  banner, and a stop button that works mid-run
- **Deterministic by default** — temperature `0.15` for browser-control
  decisions, `0.3` for Ask, `0` for vision screenshot descriptions

</details>

## Agent tools

WebBrain separates **tier** from **mode**. Tier (`compact`, `mid`, `full`) is a
per-provider setting controlling how many tools a model sees — Compact suits
small local models, Full unlocks hover, drag-drop, frames, and shadow DOM. Mode
(`ask`, `act`, `dev`) controls what the user is allowing.

In Ask mode, the model decides when it has enough evidence to answer.
It can [search or continue reading long pages](docs/agent-tools.md#background-research)
without loading the entire document into the conversation.

The full tool-by-tier matrix, WebMCP notes, and Dev-mode diagnostics are in
[agent tools](docs/agent-tools.md).

## Slash commands

Type `/help` in the panel for full signatures and flags. The most useful ones:

| Command                                                                                | What it does                                                                |
| -------------------------------------------------------------------------------------- | --------------------------------------------------------------------------- |
| `/ask` · `/act` · `/dev` · `/plan`                                                     | Switch mode before sending                                                  |
| `/prompts [search]`                                                                    | Search and insert a saved prompt for review before sending                   |
| `/schedule [prompt]`                                                                   | Create a scheduled task                                                     |
| `/watch [--keep] [--secs <30-120>] [--long \| --short] <condition and action> [/beep]` | Poll the current page and act when a condition is met                       |
| `/workflow` · `/workflow --save <name>`                                                | Manage saved workflows or compile the last successful run                   |
| `/teach --start <name>` · `/teach --end`                                               | Learn a reusable workflow from your demonstrated actions                    |
| `/memory --add <text>`                                                                 | Save a user preference                                                      |
| `/screenshot [--full-page]`                                                            | Capture the tab, or the full scrollable page                                |
| `/record [--transcribe]`                                                               | Record the current tab, optionally saving a transcript                      |
| `/export [--traces \| --config]`                                                       | Download the conversation, tool chain, or a Settings snapshot               |
| `/compact` · `/reset` · `/verbose`                                                     | Compact context, clear the conversation, toggle tool detail                 |
| `/allow-api`                                                                           | Per-conversation override letting `fetch_url` mutate when the UI is failing |

`/watch` runs its first check immediately, then polls every 60 seconds
(`--secs` accepts 30–120). Relative conditions like "when a new commit appears"
establish a baseline on the first check; `--keep` keeps the watch running and
suppresses repeated alerts for the same stable event key.

Open the floating chat with **Alt+Shift+W** and type `/` in either input to
find a command. Use `/model` to search connected models and `/settings` to
change quick preferences. Try `/progress` while a task runs. You can review
plans, answer questions, grant or decline permissions and recover from
errors right in the chat. See the [slash command reference](docs/slash-commands.md)
for options, file transfers and run-capture suffixes.

Choose **Mark up** on a screenshot to add arrows, highlights or opaque boxes
and save a [separate PNG copy](docs/slash-commands.md#mark-up-a-screenshot).
The original and any queued chat attachment stay unchanged.

## Keyboard Shortcuts

Page-wide shortcuts work on any webpage in Chrome and Firefox. Side panel shortcuts work when the WebBrain side panel has focus (Firefox also exposes them in `about:addons` → Manage Extension Shortcuts).

| Shortcut                        | What it does                                                                                                                                      |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Alt+Shift+W`                   | Toggle the in-page floating overlay on any webpage (falls back to the side panel / sidebar on restricted pages or when In-Page Overlay is off)    |
| `Ctrl+Shift+Space`              | Unified voice input: opens the in-page overlay and starts WebBrain’s microphone on any webpage (tap to toggle or hold to talk). On macOS with Companion enabled, the same shortcut triggers Companion outside the browser and automatically yields to WebBrain when a supported browser is frontmost |
| `Alt+Shift+,` / `Alt+Shift+.` / `Alt+Shift+0` | Zoom WebBrain UI out / in / reset                                                                                                   |
| `Ctrl+/` or `Cmd+/`             | Focus the side panel input                                                                                                                        |
| `Ctrl+Shift+A` or `Cmd+Shift+A` | Start the message with `/ask`                                                                                                                     |
| `Ctrl+Shift+X` or `Cmd+Shift+X` | Start the message with `/act`                                                                                                                     |
| `Ctrl+Shift+D` or `Cmd+Shift+D` | Start the message with `/dev`                                                                                                                     |
| `Escape`                        | Stop the active run, unless it is only dismissing slash-command autocomplete (or close the in-page overlay/dictation)                             |
| `Escape` twice                  | Stop an active recording from WebBrain or browser pages                                                                                           |

## Documentation

|                                                                                                                          |                                                          |
| ------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| [Architecture](docs/architecture.md)                                                                                     | System overview, turn flow, subsystems                   |
| [Firefox parity](docs/firefox-parity.md)                                                                                 | What matches Chrome, the BiDi companion, and what differs |
| [Agent tools](docs/agent-tools.md)                                                                                       | Tiers, modes, and the full tool matrix                   |
| [Slash commands](docs/slash-commands.md)                                                                                 | Every command and flag                                   |
| [Providers and models](docs/providers-and-models.md)                                                                     | All provider cards, local setup, tiers                   |
| [Skills](docs/skills.md)                                                                                                 | Bundled skills, importing, skill tools                   |
| [Omarchy integration](docs/omarchy.md)                                                                                   | Native desktop panel, selected-agent setup, and browser pairing |
| [Security model](docs/security-model.md)                                                                                 | Permissions, credentials, trust boundaries               |
| [Cloud Bridge approval](docs/cloud-bridge-browser-approval.md)                                                           | Opt-in browser registration and approval for backends    |
| [Prompt-injection defense](docs/prompt-injection-defense.md)                                                             | Defense layers and known gaps                            |
| [Privacy and data flow](docs/privacy-and-data-flow.md)                                                                   | What leaves the browser, and what doesn't                |
| [Accessibility tree and refs](docs/accessibility-tree-and-refs.md)                                                       | How pages are read and targeted                          |
| [Site adapters](docs/site-adapters.md)                                                                                   | Per-site guidance and versioned workflow contracts       |
| [Export and workflow formats](docs/export-and-workflow-formats.md)                                                       | `webbrain-config/1`, `webbrain-workflow/1`               |
| [Adding a tool](docs/adding-a-tool.md) · [Localization](docs/localization.md) · [Test scenarios](docs/test-scenarios.md) | Contributor guides                                       |
| [Community](docs/community.md)                                                                                           | Discord server guide: channels, roles, rules, escalation |

Also available in [中文](docs/zh-CN/) and [Français](docs/fr/).

## Community

Chat about everything WebBrain — help, local and cloud model setups, site
adapters, show-and-tell, and contributor coordination — on the
[WebBrain Discord](https://discord.gg/cgC325ssfw). See
[community](docs/community.md) for how the server is organized, and
[discord-setup](docs/discord-setup.md) for the channel, role, and welcome-screen
configuration. Bug reports and feature requests belong in
[GitHub issues](https://github.com/webbrain-one/webbrain/issues), not Discord.

## Repository layout

```
src/chrome/     Manifest V3 build — service worker, chrome.scripting, sidePanel
src/firefox/    Manifest V2 build — background page, executeScript, sidebar_action
docs/           Design and reference docs (en, zh-CN, fr)
apps/           WebBrain Companion desktop app
integrations/   MCP, LM Studio, Safari, embed widget, DeepSeek Harness, Omarchy
web/            Landing site and docs site
test/           Node test suite, LLM scenario benchmarks, security corpora
```

[Murshid](https://github.com/murshid-one/browser) (now maintained in its own repository) is a dual-engine, AI-native desktop
browser. Chromium runs interactive tabs. [Blood Browser](https://github.com/murshid-one/browser/blob/main/docs/engines.md)
renders snapshots on demand and reads approved sites in the background.
You can let WebBrain use your Chromium session per site.
See also [WebBrain Companion](apps/webbrain-systray/README.md).

Nearly all agent code is shared between the two builds. See
[architecture](docs/architecture.md#chrome-vs-firefox-key-differences) for where
they diverge.

## Browser parity

The Firefox build matches Chrome for the agent itself; the differences are at
the browser-transport layer (no CDP). Trusted input is available via the
optional [Firefox BiDi companion](src/firefox-companion/README.md). Full, current
comparison: **[Firefox parity](docs/firefox-parity.md)**.

## Contributing

See [CONTRIBUTING.md](docs/CONTRIBUTING.md). To add a tool, follow the checklist in
[adding a tool](docs/adding-a-tool.md). To add a provider, subclass
`BaseLLMProvider`, implement `chat()` (and optionally `chatStream()`), and
register it in `providers/manager.js` — mirroring both changes to
`src/chrome/` and `src/firefox/`. All providers normalize to
`{ content, toolCalls, usage }`; details in
[providers and models](docs/providers-and-models.md#adding-a-provider).

Recent changes are in [CHANGELOG.md](CHANGELOG.md).

[Open tasks](docs/TODOs.md) · [Code of conduct](docs/CODE_OF_CONDUCT.md) ·
[Governance](docs/GOVERNANCE.md) · [Report a vulnerability](docs/SECURITY.md)

## Integrations

WebBrain exposes *your signed-in browser* — cookies present, SSO already passed —
to coding agents and desktop tools. A headless framework starts logged out and
stalls at the first login wall; this does not. Full client setup, tool
arguments, run lifecycle, safety boundaries and troubleshooting live at
[webbrain.one/docs/mcp](https://www.webbrain.one/docs/mcp/) and in
[`integrations/mcp-server/`](integrations/mcp-server/).

<details>
<summary><b>MCP server — let a coding agent drive your browser</b></summary>

Let a coding agent use *your* browser. Claude Code, Codex, Cursor and OpenClaw
can delegate a task to WebBrain running in the session you are already signed
into — cookies present, SSO already passed. A headless framework starts logged
out and stalls at the first login wall; this does not.

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

Claude Code launches the server automatically when it starts an MCP session.
To launch it yourself instead, run the following command and leave that terminal
open (press `Ctrl+C` to stop it):

```bash
npx -y @webbrain/mcp-server
```

In **WebBrain → Settings → Bridge**, choose **Claude Code**, **Cursor**,
**OpenCode**, or **DeepSeek Harness** to see setup steps for that client.
Choose **MCP** for other local MCP clients. Each uses
`ws://127.0.0.1:17374/extension`. Once the client starts the server, paste the
key printed by `npx -y @webbrain/mcp-server@0.1.2 pairing-key` into **Pairing key**
and click **Save & test connection**.
The server only trusts a socket that proves it holds that key (an HMAC over a
fresh challenge; the key is never sent), so another local process cannot pose
as the extension. The LM Studio plugin uses the same key file,
`~/.webbrain/bridge-key`. Update the extension before upgrading the server: a
version without the Pairing key field cannot pair.
On Chromium browsers the bridge runs from the extension's off-screen document.
Firefox hosts it in the background page and is configured under the same
**Settings → Bridge** tab (not yet verified against the MCP server on a real Firefox
install). A backend that needs to approve each browser before it can send
commands can use the opt-in token handshake described in
[Cloud Bridge browser approval](docs/cloud-bridge-browser-approval.md).

If Settings reports **Connection error: WebSocket error**, nothing is normally
listening at the configured URL. Start the MCP server, confirm that the URL uses
port `17374`, and leave its process running. See the
[`mcp-server` troubleshooting guide](integrations/mcp-server/README.md#troubleshooting) for a
listener check and the other bridge ports.

```
webbrain_run(task: "open the Stripe dashboard and list last week's failed
             payments with amounts and customer emails", mode: "ask")
```

Use `webbrain_extract` with a JSON Schema when the caller needs predictable
structured output instead of a prose summary. Use `webbrain_read` for a URL and optional replies,
`webbrain_search` to search selected sites, and `webbrain_capabilities` to inspect
the paired browser. [Compare local and Cloud MCP](https://webbrain.one/docs/mcp/#compare).

`mode='ask'` is read-only. `mode='act'` can click and type, gated by the same
in-browser approval prompts a human gets. The server exposes task delegation
rather than the ~50 low-level browser primitives: WebBrain's permission gate
lives in the agent loop, so per-primitive access over a socket would sit below
the gate and bypass it. Details in [`integrations/mcp-server/`](integrations/mcp-server/).

The complete client setup, tool arguments, run lifecycle, structured-output
examples, safety boundaries, and troubleshooting guide live at
[`web/docs/mcp/`](web/docs/mcp/) and in [`integrations/mcp-server/`](integrations/mcp-server/).

> The extension holds **one** bridge socket at a time — WebBrain Cloud (17373),
> the MCP server (17374), or the LM Studio plugin (17375). Choose the destination
> under **Settings → Bridge**. Close the first MCP client before starting another
> on port 17374.

In DeepSeek Harness Desktop, open **Plugins → Installed → Add plugin**, enter
`@webbrain/dsh-local@0.1.0`, click **Install**, then **Enable now** (CLI:
`dsh plugin --profile web add @webbrain/dsh-local@0.1.0`), then in the extension
choose **Settings → Bridge → DeepSeek Harness** and ask Harness to call
`mcp__webbrain__webbrain_connection`.
[DeepSeek Harness setup guide](https://www.webbrain.one/docs/mcp/#deepseek-harness)

</details>

**Omarchy** — use WebBrain from Omarchy's native desktop panel with your selected
Claude Code, Codex, or OpenCode agent:
`node integrations/omarchy/bin/webbrain-omarchy.mjs install --agent claude`,
then pair the Chromium extension under **Settings → Bridge**. See the
[Omarchy guide](docs/omarchy.md).

**LM Studio plugin** — [`webbrain/web-tools`](https://lmstudio.ai/webbrain/web-tools)
(`lms clone webbrain/web-tools`) adds `fetch_url`/`research_url` (pure Node HTTP,
no browser) and, with the extension attached, `browser_task` delegation to your
real signed-in browser; the HTTP tools keep working on Firefox. Source:
[`integrations/lmstudio-plugin/`](integrations/lmstudio-plugin/).

**Browser proxies** — in Chrome or Firefox, open **Settings → Integrations
→ Proxies** to choose [Byteful](https://byteful.com/?utm_source=github&utm_medium=github-sponsor&utm_campaign=WebBrain+GitHub+Sponsor)
or [Swiftproxy](https://www.swiftproxy.net/?ref=webbrain). Proxies are off by
default. You can set an exit country with your proxy credentials, test the
exit IP and limit routing to selected sites or automation runs. While active,
the proxy covers matching requests in **all regular windows**. See
[proxy setup and privacy](docs/privacy-and-data-flow.md#browser-proxies).

## Sponsors

<p align="center">
  <a href="https://byteful.com/?utm_source=github&utm_medium=github-sponsor&utm_campaign=WebBrain+GitHub+Sponsor" target="_blank" title="Ethically sourced residential proxy infrastructure powering web scraping and AI agents">
    <img src="assets/sponsors/byteful.png" alt="Byteful" width="224">
  </a>
  <a href="https://www.swiftproxy.net/?ref=webbrain" target="_blank">
    <img src="assets/sponsors/swiftproxy.png" alt="Swiftproxy" width="224">
  </a>
</p>

<a href="https://byteful.com/?utm_source=github&utm_medium=github-sponsor&utm_campaign=WebBrain+GitHub+Sponsor" target="_blank">Byteful</a> supplies ethical residential, mobile, ISP, and datacenter proxies, plus scraping and AI automation tools. Use code <b>WEBBRAIN10</b>: 10% off residential proxies.

<p align="center"><sub><i>Want your product here? Email <a href="mailto:esokullu@gmail.com">esokullu@gmail.com</a> for more sponsorship opportunities.</i></sub></p>

## Contributors

<a href="https://github.com/webbrain-one/webbrain/graphs/contributors">
  <img src="https://contrib.rocks/image?repo=webbrain-one/webbrain" />
</a>

## Citation

```bibtex
@software{webbrain2026,
  author = {Sokullu, Emre},
  title = {WebBrain: Open-source AI browser agent for chatting with pages},
  year = {2026},
  publisher = {GitHub},
  url = {https://github.com/webbrain-one/webbrain}
}
```

## License

WebBrain is licensed under
[GPL-3.0-or-later](LICENSE) because the distributed browser extension bundles
and integrates the GPL-licensed Xapian/libzim WebAssembly runtime.

Built with ❤️ by [Emre Sokullu](https://emresokullu.com) and [open-source contributors](https://github.com/webbrain-one/webbrain/graphs/contributors).

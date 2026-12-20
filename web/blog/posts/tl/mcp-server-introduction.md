---
title: >
  WebBrain MCP: Bigyan ang Claude Code, OpenCode, at Codex ng access sa iyong tunay na browser session
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  Pinapayagan ng WebBrain MCP server ang kahit anong MCP-capable na coding agent — Claude Code, OpenCode, Codex, Cursor — na ipasa ang mga browser task sa iyong tunay, nakalog-in nang browser. Walang headless login dance, walang cookie transfer. Just sabihin sa agent mong punan ang form, tingnan ang dashboard, o basahin ang pahina sa likod ng SSO, at tatakbo ito sa browser na talagang ginagamit mo.
excerpt: >
  Tinutugma ng WebBrain MCP server ang Claude Code, OpenCode, at Codex sa iyong tunay, nakalog-in nang browser. Walang headless login wall. Walang cookie transfer. Just hilingin sa coding agent mong makipag-ugnayan sa kahit anong pahina na logged in ka.
titleTag: >
  WebBrain MCP: Claude Code + OpenCode + Codex sa iyong tunay na browser — WebBrain Blog
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex sa iyong tunay na browser
ogDescription: >
  Pinapayagan ng WebBrain MCP server ang kahit anong MCP-capable na agent na ipasa ang mga browser task sa iyong tunay, authenticated na Chromium session. Walang headless login wall.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex sa iyong tunay na browser
twitterDescription: >
  Bigyan ang coding agent mo ng kakayahang makipag-ugnayan sa kahit anong pahina na logged in ka na — Stripe, Gmail, GitHub, banking. Just hilingin mo lang.
keywords:
  - WebBrain
  - MCP
  - Model Context Protocol
  - Claude Code
  - OpenCode
  - Codex
  - Cursor
  - browser agent
  - automation
  - authentication
  - headless browser
  - local LLM
  - Chrome extension
tags:
  - MCP
  - Claude Code
  - OpenCode
html: true
lede: >
  Ginawa namin ang WebBrain MCP server para ang kahit anong MCP-capable na coding agent — Claude Code, OpenCode, Codex, Cursor — ay makapagpagawa ng mga browser task sa tunay, nakalog-in nang Chromium session ng user. Sa halip na mag-spin up ng headless browser na nagsisimulang logged out sa lahat, ipinapasa ng agent ang goal sa WebBrain na tumatakbo sa browser profile na ginagamit na ng user, at isinasagawa ng extension ito sa aktibong tab. Ipinaliliwanag ng post na ito kung paano ito gumagana, kung paano ito naiiba sa ibang browser MCP approach, at kung paano i-wire ito sa agent na gusto mo.
---

```
┌──────────┐  stdio  ┌─────────────────┐  ws://127.0.0.1:17374  ┌──────────────┐
│ Claude   │ ──────▶ │  webbrain-mcp   │ ────────────────────▶ │  Extension   │
│ Code     │  (MCP)  │     server      │    (loopback-only)     │  (authenticated)│
│ OpenCode │         └─────────────────┘                        │  browser      │
│ Codex    │                                                  └──────────────┘
└──────────┘                                                         │
                                                                     ▼
                                                            ┌────────────────┐
                                                            │  Your tabs     │
                                                            │  (signed in,   │
                                                            │   MFA passed)  │
                                                            └────────────────┘
```

## Bakit isang MCP server para sa browser automation?

Magsisimulang mula-mula ang headless browser automation tool sa tuwing gagamitin. Walang cookie. Walang signed-in session. Walang MFA token. Ang unang kapaki-pakinabang na pahina ay haharapin ka sa login wall, at i-hardcode mo ang credentials sa script o manwal mong i-replay ang cookies pagkatapos ng bawat restart.

Iba ang WebBrain sa disenyo. Tumatakbo ang MCP bridge nito sa loob ng Chromium extension — Chrome, Edge, Brave, Opera, o Vivaldi — na may nakapaloob na agent loop na nabubuhay sa loob ng browser profile ng user. Naka-sign in ka na sa GitHub, sa banking portal mo, sa Stripe dashboard mo, sa mga internal admin tool. Maabot ng extension ang mga ito sa buong permiso ng user, parang tao lang ang nagko-click. Gumagana pa rin ang karaniwang Firefox extension bilang standalone browser agent, pero hindi nito ma-host ang bridge na ito dahil walang katugmang MV3 offscreen-document runtime ang Firefox.

Inilalabas ng MCP server ang kakayahang iyon sa kahit anong MCP client:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

Lalunsarin ng MCP client (Claude Code, OpenCode, Codex, Cursor) ang `npx -y @webbrain/mcp-server` bilang child process. Ang process na iyon ay nagho-host ng local WebSocket listener sa `127.0.0.1:17374`. Ang WebBrain extension ay tumatawag **palabas** sa listener na iyon — hindi makapakinig sa sockets ang Manifest V3 extensions, kaya nakapirmahan ang direksyon. Pagkatapos ng handshake, nagpapadala ang MCP client ng task; tinatakbo ng extension ito sa browser; bumabalik ang resulta sa parehong channel.

## Kung paano ito naiiba sa headless browser MCP tools

Karaniwang nagwo-wrap ang ibang browser MCP servers sa ekosistema ng **headless Chromium** sa pamamagitan ng Playwright o katulad nito. May mga tradeoff ang approach na iyon:

| | **WebBrain MCP** | **Headless browser MCP** |
|---|---|---|
| **Authentication** | Ang tunay mong browser session — naka-sign in na, pasado na ang MFA | Bagong browser — login wall sa unang kapaki-pakinabang na pahina |
| **Cookie management** | Walang kailangan — gumagamit ng umiiral na session cookies | Manwal na export/replay, o credential injection sa code |
| **MFA** | Gumagana nang as-is — pasado na ito ng browser mo | Hindi maipasa nang programmatic ang MFA |
| **Tool surface** | 6 task-level tools (delegation pattern) | 8–12 primitive tools (navigate, click, type, screenshot…) |
| **Safety model** | Ask/Act/Dev modes, per-action permission gate | Nasa MCP client lang ang trust boundary |
| **Local models** | Buong suporta sa local provider (llama.cpp, vLLM, Ollama, LM Studio) | Depende sa agent framework na nagwo-wrap ng MCP server |
| **Cross-origin frames** | Direktang nag-i-inject sa iframes ang extension (Stripe widgets, embedded forms) | Hinaharangan ng same-origin policy maliban kung eksplisitong hinawakan |

Ang susi na arkitektural na pagkakaiba ay **paglalagay ng trust boundary**. Inilalabas ng mga headless tool ang maliliit na browser primitives (`click`, `type`, `navigate`, `screenshot`) sa pamamagitan ng MCP — iyon ang buong surface area. Sinadyang **hindi** ginagawa ito ng WebBrain. Sa halip, naglalabas ito ng anim na **task-level** tools:

| Tool | Layunin |
|---|---|
| `webbrain_run` | Ipagpagawa ang browser task. Ang `mode='ask'` ay read-only; ang `mode='act'` ay makakapag-click at makakapag-type, nakogate sa in-browser approval. |
| `webbrain_extract` | Ibalik ang authenticated page data na tumutugma sa caller-supplied JSON Schema. Palaging gumagamit ng read-only Ask mode. |
| `webbrain_status` | I-poll ang isang run, o i-list ang lahat ng run. |
| `webbrain_respond` | Sumagot sa run na nasa `needs_user_input`. |
| `webbrain_abort` | Ihinto ang run. Ang mga aksyong nagawa na ay hindi binabawi. |
| `webbrain_connection` | I-report kung nakakabit ang extension, at kung paano ito ayusin kung hindi. |

Hindi ito limitation — desisyong pangkaligtasan ito. Tumatakbo ang capability × origin permission gate ng WebBrain sa loob ng agent loop ng extension (`_executeToolBatch`), hindi sa loob ng MCP tool execution path. Ang headless MCP tool na tumatawag ng `click` nang direkta ay lumalaktaw sa bawat approval prompt na pinatayuan ng produkto. Ang pagpapasa ng goal sa halip ay nagpapanatili ng trust boundary sa browser, kung saan naroroon ang tao.

## Setup: i-register ang MCP server

Nailathala ang server sa npm bilang `@webbrain/mcp-server`. Idagdag ito sa configuration ng MCP client mo:

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

Idagdag sa `~/.config/opencode/opencode.json`:

```json
{
  "mcp": {
    "webbrain": {
      "type": "local",
      "command": ["npx", "-y", "@webbrain/mcp-server"]
    }
  }
}
```

### Codex

```bash
codex mcp add webbrain -- npx -y @webbrain/mcp-server
```

Iniimbak ng Codex ito bilang stdio MCP server sa `~/.codex/config.toml`. Ang Codex
app, CLI, at IDE extension ay nagbabahagi ng host configuration na iyon.

### Cursor

```json
{
  "mcpServers": {
    "webbrain": {
      "command": "npx",
      "args": ["-y", "@webbrain/mcp-server"]
    }
  }
}
```

Pagkatapos idagdag ang config, i-restart ang MCP client. Sa startup, pinapalunsad nito ang `npx -y @webbrain/mcp-server` bilang child process. Ang process na iyon ay nagbo-bind sa `127.0.0.1:17374` at naghihintay na kumonekta ang extension.

## Ikonekta ang browser extension

Hindi sapat ang MCP server mag-isa — kailangan mong naka-install ang WebBrain extension at nakatutok dito:

1. I-install ang [WebBrain extension](https://webbrain.one) sa Chrome, Edge, Brave, Opera, o Vivaldi at buksan ang browser.
2. Sa **WebBrain → Settings → Bridge**, itakda ang URL sa `ws://127.0.0.1:17374/extension` at paganahin ito.
3. I-restart ang MCP client mo (o i-restart lang ang MCP server process) at hilingin sa client na tumawag ng `webbrain_connection` para beripikahin.

Hawak ng extension ang eksaktong isang outbound bridge socket. Ang pagtutok rito ay ibig sabihin *hindi* ito nakatutok sa WebBrain Cloud (port `17373`) o sa LM Studio plugin (port `17375`). Palitan ito sa ilalim ng **Settings → Bridge** kapag kailangan mong baguhin ang mga destinasyon.

<div class="callout">
**Ang network binding ay loopback-only.** Ang listener ay nagbo-bind sa `127.0.0.1` lang. Anumang makakapag-abot sa port na ito ay makakapagmaneho ng naka-sign in mong browser — huwag mong ilalabas ito sa network o container bridge. Ang extension na isinusuot ay hindi nagpapadala ng shared secret, kaya tratuhin ang port bilang trusted-local.
</div>

## Halimbawa ng paggamit

Kapag na-configure na, nakikita ng MCP client ang anim na WebBrain tools sa tool list nito. Kinakausap mo ang mga ito nang natural:

> "Buksan ang Stripe dashboard ko at i-list ang mga nabigong payment noong nakaraang linggo na may mga halaga at customer email."

Tinatawag ng agent ang:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

Tatanggapin ng extension ang task, magna-navigate sa naka-authenticate nang dashboard, babasahin ang mga resulta, at ibabalik ang buod. Ang `mode='ask'` ay read-only — hindi makakapag-click, makapag-type, o makapag-submit. Para sa interaksyon, gamitin ang `mode='act'`, na nangangailangan ng in-browser approval para sa mga mabibigat na aksyon sa pamamagitan ng capability × origin permission gate.

Kung huminto ang run sa status na `needs_user_input`, may itinatanging tanong ang extension. Sagutin ito sa pamamagitan ng `webbrain_respond`, na ipinapasa ang `run_id` at `clarify_id` mula sa snapshot.

Para sa machine-readable na resulta, gamitin ang `webbrain_extract` na may JSON Schema. Ito ay
tumatakbo sa parehong agent loop sa Ask mode, pero kinakailangan ang final answer na
tumugma sa hiniling na istruktura:

```
webbrain_extract(
  task: "extract each overdue invoice with customer, amount, and due date",
  output_schema: {
    type: "object",
    properties: {
      invoices: {
        type: "array",
        items: {
          type: "object",
          properties: {
            customer: { type: "string" },
            amount: { type: "number" },
            due_date: { type: "string" }
          },
          required: ["customer", "amount", "due_date"]
        }
      }
    },
    required: ["invoices"]
  }
)
```

## Mga configuration variable

Lahat ng environment-driven, itakda ang mga ito bago ilunsad ang MCP server kung kailangan mo ng hindi default na pag-uugali:

| Variable | Default | Kahulugan |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Port na kinekonektahan ang extension. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Path segment; dapat tumugma sa URL sa Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Timeout ng sagot bawat command. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Default na kisame para sa pag-poll ng `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Agwat sa pag-poll ng status. |

## Kailan gamitin ang WebBrain MCP

Piliin ang WebBrain MCP kapag:

- Kailangan mong makipag-ugnayan sa **mga site na naka-authenticate ka na** (banking, SaaS dashboard, admin panel, email)
- May **MFA** at hindi ka makakapag-log in nang programmatic
- Gusto mo ng **eksplisitong safety modes** (read-only muna, pagkatapos gated interactive mode)
- Gusto mo ng **local-first execution** sa sarili mong LLM — walang API call na lumalabas sa makina mo
  - Kailangan mong hawakin ng extension ang **cross-origin iframes** (Stripe checkout widgets, embedded forms)

## Security model

Tumatakbo ang extension na may `<all_urls>` host permissions. Ang buong threat model ay nasa [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Mga susi na punto:

- **Ang Ask mode ay read-only** — available lang ang mga semantic read tools (`get_accessibility_tree`, `read_page`, `extract_data`, atbp.). Walang click, walang type, walang navigate.
- **Ang Act mode ay nangangailangan ng per-action approval** — ang bawat mabibigat na tool (click, type, navigate, execute_js, network, download) ay dumaan sa deterministic na `(capability, host)` permission gate. Pinipili mo ang Allow/Always/Deny bawat origin.
- **Plan-before-Act** — may opsyonal na structured planner na tumatakbo bago magsagawa ng kahit anong browser tools, at nag-render ang side panel ng editable review card para sa approval.
- **Loop detection** — tatlong independiyenteng detector (general repeat, coordinate click, navigation) ang hihinto sa agent kung naipit ito sa paulit-ulit na mga aksyon.
- **Prompt injection defense** — ang content na galing sa pahina ay binabalot sa `<untrusted_page_content>` markers para tratuhin ito ng model bilang data, hindi bilang mga tagubilin.

Ang bridge mismo ay loopback-only. Tinatanggap ang koneksyon mula sa HTTP(S) pages at mga non-extension browser origin ay tinatanggihan bago pa man mapalitan ang extension socket. Ang mga tinanggap na koneksyon ay dapat magpresent ng `hello` frame ng extension na may `client: "webbrain-extension"`.

Tags: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM

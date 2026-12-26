---
title: >
  WebBrain MCP: Bigyan ang Claude Code, OpenCode, at Codex ng access sa iyong tunay na browser session
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  Pinapayagan ng WebBrain MCP server ang kahit anong MCP-capable na coding agent — Claude Code, OpenCode, Codex, Cursor — na i-delegate ang mga browser task sa iyong tunay, nakapag-authenticate nang browser. Walang headless login dances, walang cookie transfers. Hilingin lang sa agent mo na punan ang isang form, tingnan ang dashboard, o bumasa ng pahina sa likod ng SSO, at itatakbo ito sa browser na talagang ginagamit mo.
excerpt: >
  Tinutugma ng WebBrain MCP server ang Claude Code, OpenCode, at Codex sa iyong tunay, nakapag-sign-in nang browser. Walang headless login walls. Walang cookie transfers. Hilingin lang sa coding agent mo na makipag-ugnayan sa kahit anong pahina na naka-log in ka.
titleTag: >
  WebBrain MCP: Bigyan ang Claude Code, OpenCode, at Codex ng access sa iyong tunay na browser session - WebBrain Blog
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex sa iyong tunay na browser
ogDescription: >
  Pinapayagan ng WebBrain MCP server ang kahit anong MCP-capable na agent na i-delegate ang mga browser task sa iyong tunay, nakapag-authenticate nang Chromium session. Walang headless login walls.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex sa iyong tunay na browser
twitterDescription: >
  Bigyan ang coding agent mo ng kakayahang makipag-ugnayan sa kahit anong pahina na naka-log in ka na — Stripe, Gmail, GitHub, bangko. Hilingin lang.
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
  Itinayo namin ang WebBrain MCP server upang ang kahit anong MCP-capable na coding agent — Claude Code, OpenCode, Codex, Cursor — ay makapag-delegate ng mga browser task sa tunay, nakapag-authenticate nang Chromium session ng user. Sa halip na mag-spin up ng headless browser na nagsisimulang naka-log out sa lahat, ipinapasa ng agent ang isang goal sa WebBrain na tumatakbo sa browser profile na ginagamit na ng user, at isasagawa ng extension ito sa aktibong tab. Ipinaliliwanag ng post na ito kung paano ito gumagana, kung paano ito naiiba sa ibang browser MCP approaches, at kung paano ito i-wire up sa agent na pipiliin mo.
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

Nagsisimulang walang anumang dala ang headless browser automation tool sa bawat pagtakbo. Walang cookies. Walang signed-in na session. Walang MFA tokens. Ang unang kapaki-pakinabang na pahina ay humaharang sa iyo ng login wall, at either ini-hardcode mo ang credentials sa script o manwal na ini-replay ang cookies pagkatapos ng bawat restart.

Magkaiba ang WebBrain sa disenyo. Tumatakbo ang MCP bridge nito sa loob ng Chromium extension — Chrome, Edge, Brave, Opera, o Vivaldi — na may nakapaloob na agent loop na nabubuhay sa loob ng sariling browser profile ng user. Naka-sign in ka na sa GitHub, sa portal ng bangko, sa iyong Stripe dashboard, sa mga panloob na admin tool. Maabot ng extension ang mga ito sa buong permiso ng user, parang tao lang ang nagko-click. Patuloy na gumagana ang karaniwang Firefox extension bilang standalone browser agent, ngunit hindi nito ma-host ang bridge na ito dahil walang katugmang MV3 offscreen-document runtime ang Firefox.

Ipinapakita ng MCP server ang kakayahang iyon sa kahit anong MCP client:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

Isinasagawa ng MCP client (Claude Code, OpenCode, Codex, Cursor) ang `npx -y @webbrain/mcp-server` bilang child process. Ang process na iyon ang nagho-host ng lokal na WebSocket listener sa `127.0.0.1:17374`. Ang WebBrain extension ang tumatawag **palabas** sa listener na iyon — hindi makapakinig sa mga socket ang Manifest V3 extensions, kaya nakapirmahan ang direksyon. Pagkatapos ng handshake, nagpapadala ang MCP client ng task; tinatakbo ng extension ito sa browser; at bumabalik ang resulta sa parehong channel.

## Paano ito naiiba sa mga headless browser MCP tool

Karaniwang nagwo-wrap ang ibang browser MCP servers sa ekosistema ng isang **headless Chromium** sa pamamagitan ng Playwright o katulad nito. May mga tradeoff ang approach na iyon:

| | **WebBrain MCP** | **Headless browser MCP** |
|---|---|---|
| **Authentication** | Ang tunay na browser session mo — naka-sign in na, dumaan na sa MFA | Bagong browser — login walls sa unang kapaki-pakinabang na pahina |
| **Cookie management** | Walang kailangan — ginagamit ang umiiral na session cookies | Manwal na export/replay, o credential injection sa code |
| **MFA** | Gumagana agad — dumaan na ang browser mo dito | Hindi maaplayan ang MFA sa paraang programatiko |
| **Tool surface** | 6 task-level tools (delegation pattern) | 8–12 primitive tools (navigate, click, type, screenshot…) |
| **Safety model** | Ask/Act/Dev modes, per-action permission gate | Trust boundary sa MCP client lang |
| **Local models** | Buong suporta sa lokal na provider (llama.cpp, vLLM, Ollama, LM Studio) | Depende sa agent framework na nagwo-wrap ng MCP server |
| **Cross-origin frames** | Directang nag-i-inject ang extension sa mga iframe (Stripe widgets, embedded forms) | Hinaharangan ng same-origin policy maliban kung explicitang haharapin |

Ang susi na arkitektural na pagkakaiba ay ang **paglalagay ng trust boundary**. Ipinapakita ng mga headless tool ang maliliit na browser primitives (`click`, `type`, `navigate`, `screenshot`) sa pamamagitan ng MCP — iyon ang buong lawak ng surface. Sinadyang **hindi** ginagawa ito ng WebBrain. Sa halip, nagpapakita ito ng anim na **task-level** tools:

| Tool | Layunin |
|---|---|
| `webbrain_run` | I-delegate ang isang browser task. Ang `mode='ask'` ay read-only; ang `mode='act'` ay makakapag-click at makakapag-type, pinapayagan ng in-browser approval. |
| `webbrain_extract` | Ibalik ang datos ng nakapag-authenticate nang pahina na tumutugma sa JSON Schema na ibinigay ng caller. Palaging gumagamit ng read-only Ask mode. |
| `webbrain_status` | I-poll ang isang run, o i-list ang lahat ng run. |
| `webbrain_respond` | Sumagot sa isang run na nasa `needs_user_input`. |
| `webbrain_abort` | Ihinto ang isang run. Hindi binabawi ang mga aksyong nagawa na. |
| `webbrain_connection` | Iulat kung nakakabit ang extension, at kung paano ito ayusin kung hindi. |

Hindi ito limitasyon — desisyong pangligtas ito. Tumatakbo ang capability × origin permission gate ng WebBrain sa loob ng agent loop ng extension (`_executeToolBatch`), hindi sa loob ng MCP tool execution path. Ang isang headless MCP tool na tumatawag ng `click` nang direkta ay lumalaktaw sa bawat approval prompt na pinatayo ang produkto. Ang pag-delegate ng goal sa halip ay pinapanatili ang trust boundary sa browser, kung saan naroroon ang tao.

## Setup: i-register ang MCP server

Nailathala sa npm ang server bilang `@webbrain/mcp-server`. Idagdag ito sa configuration ng MCP client mo:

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

Pagkatapos idagdag ang configuration, i-restart ang MCP client. Sa startup, isinasagawa nito ang `npx -y @webbrain/mcp-server` bilang child process. Nagbo-bind ang process na iyon sa `127.0.0.1:17374` at naghihintay na kumonekta ang extension.

## Ikonekta ang browser extension

Hindi sapat ang MCP server mag-isa — kailangan mong naka-install ang WebBrain extension at nakatuon ito dito:

1. I-install ang [WebBrain extension](https://webbrain.one) sa Chrome, Edge, Brave, Opera, o Vivaldi at buksan ang browser.
2. Sa **WebBrain → Settings → Bridge**, itakda ang URL sa `ws://127.0.0.1:17374/extension` at paganahin ito.
3. I-restart ang MCP client mo (o i-restart lang ang MCP server process) at hilingin sa client na tumawag ng `webbrain_connection` upang beripikahin.

Ipinagmamalaki ng extension ang eksaktong isang outbound bridge socket. Ang pagtutok dito ay ibig sabihin *hindi* ito nakatuon sa WebBrain Cloud (port `17373`) o sa LM Studio plugin (port `17375`). Palitan ito sa ilalim ng **Settings → Bridge** kapag kailangan mong baguhin ang mga destinasyon.

<div class="callout">
**Loopback-only ang network binding.** Nagbo-bind ang listener sa `127.0.0.1` lang. Ang kahit ano na makakapunta sa port na ito ay makakapagmaneho ng naka-sign in mong browser — huwag kailanman itong ilantad sa network o container bridge. Walang ibinabahaging shared secret ang naipapadalang extension, kaya ituring ang port bilang trusted-local.
</div>

## Halimbawa ng paggamit

Kapag na-configure na, nakikita ng MCP client ang anim na WebBrain tools sa listahan nito ng tools. Makikipag-ugnayan ka sa mga ito nang natural:

> "Buksan ang aking Stripe dashboard at i-list ang mga nabigong pagbabayad noong nakaraang linggo na may mga halaga at customer email."

Tinatawag ng agent:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

Tatanggapin ng extension ang task, magna-navigate sa dashboard na nakapag-authenticate na, babasahin ang mga resulta, at ibabalik ang buod. Ang `mode='ask'` ay read-only — hindi ito makakapag-click, makakapag-type, o makakapag-submit. Para sa interaksyon, gamitin ang `mode='act'`, na nangangailangan ng in-browser approval para sa mga makahulugang aksyon sa pamamagitan ng capability × origin permission gate.

Kung huminto ang isang run na may status na `needs_user_input`, nagtatanong ang extension ng panglilinaw na tanong. Sagutin ito sa pamamagitan ng `webbrain_respond`, na isinasapasa ang `run_id` at `clarify_id` mula sa snapshot.

Para sa machine-readable na resulta, gamitin ang `webbrain_extract` na may JSON Schema. Ito
ay tumatakbo sa parehong agent loop sa Ask mode, ngunit hinihiling na tumugma ang final answer
sa hiniling na istruktura:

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

Lahat ay environment-driven; itakda ang mga ito bago isagawa ang MCP server kung kailangan mo ng hindi default na pag-uugali:

| Variable | Default | Kahulugan |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Port na kinokonektahan ng extension. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Segment ng path; dapat tumugma sa URL sa Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Timeout ng reply bawat command. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Default na kisame para sa polling ng `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Agwat ng status poll. |

## Kailan gamitin ang WebBrain MCP

Piliin ang WebBrain MCP kapag:

- Kailangan mong makipag-ugnayan sa **mga site na nakapag-authenticate ka na** (bangko, SaaS dashboards, admin panels, email)
- May **MFA** at hindi ka makapag-log in sa paraang programatiko
- Gusto mo ng **explicit na safety modes** (read-only muna, pagkatapos ay gated interactive mode)
- Gusto mo ng **local-first execution** sa sarili mong mga LLM — walang API call na lumalabas sa iyong makina
  - Kailangan mong pangasiwaan ng extension ang **cross-origin iframes** (Stripe checkout widgets, embedded forms)

## Modelo ng seguridad

Tumatakbo ang extension na may `<all_urls>` host permissions. Ang buong threat model ay nasa [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Mga susi na punto:

- **Read-only ang Ask mode** — available lang ang mga semantic read tool (`get_accessibility_tree`, `read_page`, `extract_data`, atbp.). Walang pag-click, walang pag-type, walang pag-navigate.
- **Nangangailangan ang Act mode ng approval bawat aksyon** — ang bawat makahulugang tool (click, type, navigate, execute_js, network, download) ay dumaan sa deterministic na `(capability, host)` permission gate. Pipili ka ng Allow/Always/Deny bawat origin.
- **Plan-before-Act** — optional na structured planner ang tumatakbo bago magsagawa ng kahit anong browser tool, at nagre-render ang side panel ng editable review card para sa approval.
- **Loop detection** — tatlong malayang detector (general repeat, coordinate click, navigation) ang humihinto sa agent kung naipapaulit ulit ito ng mga aksyon.
- **Depensa sa prompt injection** — balot ang content na galing sa pahina sa mga `<untrusted_page_content>` marker upang ituring ito ng model na datos, hindi tagubilin.

Loopback-only ang bridge mismo. Tinatalikuran ang mga koneksyon mula sa HTTP(S) pages at non-extension browser origins bago pa man mapalitan ang extension socket. Ang mga tinatanggap na koneksyon ay dapat mag-present ng `hello` frame ng extension na may `client: "webbrain-extension"`.

Tags: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM

---
title: >
  WebBrain MCP: geef Claude Code, OpenCode en Codex toegang tot je echte browsersessie
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  De WebBrain MCP-server laat elke MCP-capabele codingagent — Claude Code, OpenCode, Codex, Cursor — browsertaken delegeren aan je echte, al aangemelde browser. Geen headless-loginpuzzels, geen cookie-overdrachten. Vraag je agent gewoon om een formulier in te vullen, een dashboard te controleren of een pagina achter SSO te lezen, en het draait in de browser die je werkelijk gebruikt.
excerpt: >
  De WebBrain MCP-server overbrugt Claude Code, OpenCode en Codex naar je echte, al ingelogde browser. Geen headless loginmuren. Geen cookie-overdrachten. Vraag je codingagent gewoon om te interageren met elke pagina waar je ingelogd bent.
titleTag: >
  WebBrain MCP: Claude Code + OpenCode + Codex in je echte browser - WebBrain-blog
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex in je echte browser
ogDescription: >
  De WebBrain MCP-server laat elke MCP-capabele agent browsertaken delegeren aan je echte, geverifieerde Chromium-sessie. Geen headless loginmuren.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex in je echte browser
twitterDescription: >
  Geef je codingagent de mogelijkheid om te interageren met elke pagina waar je al ingelogd bent — Stripe, Gmail, GitHub, bankieren. Vraag het gewoon.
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
  We hebben de WebBrain MCP-server gebouwd zodat elke MCP-capabele codingagent — Claude Code, OpenCode, Codex, Cursor — browsertaken kan delegeren aan de echte, al geverifieerde Chromium-sessie van de gebruiker. In plaats van een headless browser op te starten die uitgelogd van alles begint, reikt de agent een doel aan WebBrain in het browserprofiel dat de gebruiker al gebruikt, en de extensie voert het uit in het actieve tabblad. Dit artikel legt uit hoe het werkt, hoe het verschilt van andere browser-MCP-aanpakken en hoe je het aansluit op de agent van je keuze.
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

## Waarom een MCP-server voor browserautomatisering?

Een headless browserautomatiseringstool begint elke keer opnieuw. Geen cookies. Geen ingelogde sessies. Geen MFA-tokens. De eerste nuttige pagina stoot je tegen een loginmuur, en je hardcodeert ofwel inloggegevens in een script of speelt na elke herstart handmatig cookies opnieuw af.

WebBrain is per ontwerp anders. De MCP-brug draait binnen de Chromium-extensie — Chrome, Edge, Brave, Opera of Vivaldi — met een ingebed agentloop dat in het browserprofiel van de gebruiker zelf leeft. Je bent al ingelogd op GitHub, je bankportaal, je Stripe-dashboard, je interne administratietools. De extensie kan ze bereiken met de volledige rechten van de gebruiker, precies alsof een mens aan het klikken is. De gewone Firefox-extensie werkt nog steeds als een zelfstandige browseragent, maar kan deze brug niet hosten omdat Firefox geen passende MV3 offscreen-document-runtime heeft.

De MCP-server stelt die mogelijkheid beschikbaar aan elke MCP-client:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

De MCP-client (Claude Code, OpenCode, Codex, Cursor) start `npx -y @webbrain/mcp-server` op als een kindproces. Dat proces host een lokale WebSocket-listener op `127.0.0.1:17374`. De WebBrain-extensie belt **uit** naar die listener — Manifest V3-extensies kunnen niet op sockets luisteren, dus de richting is vastgelegd. Na de handshake stuurt de MCP-client een taak; de extensie voert die uit in de browser; het resultaat stroomt terug via hetzelfde kanaal.

## Hoe het verschilt van headless browser-MCP-tools

Andere browser-MCP-servers in het ecosysteem wrappen doorgaans een **headless Chromium** via Playwright of vergelijkbaar. Die aanpak heeft tradeoffs:

| | **WebBrain MCP** | **Headless browser MCP** |
|---|---|---|
| **Authenticatie** | Je echte browsersessie — al ingelogd, MFA doorstaan | Verse browser — loginmuren op de eerste nuttige pagina |
| **Cookiebeheer** | Niet nodig — gebruikt bestaande sessiecookies | Handmatig exporteren/opnieuw afspelen, of inloggegevens in code injecteren |
| **MFA** | Werkt zoals het is — je browser heeft het al doorstaan | Kan MFA niet programmatisch doorstaan |
| **Tool-oppervlak** | 6 taakniveau-tools (delegatiepatroon) | 8–12 primitieve tools (navigate, click, type, screenshot…) |
| **Veiligheidsmodel** | Ask/Act/Dev-modi, toestemmingstoets per actie | Vertrouwensgrens alleen bij de MCP-client |
| **Lokale modellen** | Volledige ondersteuning voor lokale providers (llama.cpp, vLLM, Ollama, LM Studio) | Hangt af van het agentframework dat de MCP-server wrapt |
| **Cross-origin frames** | Extensie injecteert direct in iframes (Stripe-widgets, ingebedde formulieren) | Geblokkeerd door same-originbeleid, tenzij expliciet afgehandeld |

Het belangrijkste architectonische verschil is de **plaatsing van de vertrouwensgrens**. Headless tools stellen granulaire browserprimitieven (`click`, `type`, `navigate`, `screenshot`) beschikbaar via MCP — dat is het hele oppervlak. WebBrain doet dit expres **niet**. Het stelt zes tools op **taakniveau** beschikbaar:

| Tool | Purpose |
|---|---|
| `webbrain_run` | Delegeer een browsertaak. `mode='ask'` is all-lezen; `mode='act'` kan klikken en typen, afgetast door goedkeuring in de browser. |
| `webbrain_extract` | Geef geverifieerde paginagegevens terug die overeenkomen met een door de aanroeper aangeleverd JSON Schema. Gebruikt altijd de all-lezen Ask-modus. |
| `webbrain_status` | Peil een run, of toon elke run. |
| `webbrain_respond` | Beantwoord een run die op `needs_user_input` staat. |
| `webbrain_abort` | Stop een run. Reeds uitgevoerde acties worden niet ongedaan gemaakt. |
| `webbrain_connection` | Meld of de extensie is gekoppeld, en hoe je dat herstelt als dat niet zo is. |

Dit is geen beperking — het is een veiligheidsbeslissing. De toestemmingstoets capaciteit × origin van WebBrain draait binnen de agentloop van de extensie (`_executeToolBatch`), niet binnen het MCP-tooluitvoerpad. Een headless MCP-tool die direct `click` aanroept, omzeilt elke goedkeuringsprompt waarop het product is gebouwd. Een doel delegeren houdt de vertrouwensgrens in de browser, waar de mens is.

## Setup: registreer de MCP-server

De server is gepubliceerd op npm als `@webbrain/mcp-server`. Voeg hem toe aan de configuratie van je MCP-client:

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

Toevoegen aan `~/.config/opencode/opencode.json`:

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

Codex slaat dit op als een stdio MCP-server in `~/.codex/config.toml`. De Codex-app,
de CLI en de IDE-extensie delen die hostconfiguratie.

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

Herstart na het toevoegen van de configuratie de MCP-client. Bij het opstarten spawnt hij `npx -y @webbrain/mcp-server` als kindproces. Dat proces bindt aan `127.0.0.1:17374` en wacht tot de extensie verbinding maakt.

## De browserextensie verbinden

De MCP-server alleen is niet genoeg — je hebt de WebBrain-extensie nodig, geïnstalleerd en gericht op die server:

1. Installeer de [WebBrain-extensie](https://webbrain.one) in Chrome, Edge, Brave, Opera of Vivaldi en open de browser.
2. Stel in **WebBrain → Settings → Bridge** de URL in op `ws://127.0.0.1:17374/extension` en schakel hem in.
3. Herstart je MCP-client (of herstart gewoon het MCP-serverproces) en vraag de client om `webbrain_connection` aan te roepen ter verificatie.

De extensie houdt precies één uitgaande bruggesocket vast. Hem hierheen richten betekent dat hij *niet* gericht is op WebBrain Cloud (poort `17373`) of de LM Studio-plugin (poort `17375`). Wissel hem onder **Settings → Bridge** wanneer je van bestemming wilt veranderen.

<div class="callout">
**Netwerkbinding is alleen loopback.** De listener bindt alleen `127.0.0.1`. Alles wat deze poort kan bereiken, kan je ingelogde browser aansturen — stel hem nooit bloot aan een netwerk of containerbrug. De meegeleverde extensie stuurt geen shared secret, dus beschouw de poort als trusted-local.
</div>

## Voorbeeldgebruik

Eenmaal geconfigureerd ziet de MCP-client de zes WebBrain-tools in zijn toolijst. Je gaat er natuurlijk mee om:

> "Open mijn Stripe-dashboard en noem de mislukte betalingen van vorige week met bedragen en klant-e-mails."

De agent roept aan:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

De extensie ontvangt de taak, navigeert het al geverifieerde dashboard, leest de resultaten en geeft een samenvatting terug. `mode='ask'` is all-lezen — het kan niet klikken, typen of indienen. Gebruik voor interactie `mode='act'`, dat voor ingrijpende acties goedkeuring in de browser vereist via de toestemmingstoets capaciteit × origin.

Als een run stopt met status `needs_user_input`, stelt de extensie een verduidelijkende vraag. Beantwoord die met `webbrain_respond`, waarbij je de `run_id` en `clarify_id` uit de snapshot meegeeft.

Gebruik voor een machineleesbaar resultaat `webbrain_extract` met een JSON Schema. Hij
draait via dezelfde agentloop in Ask-modus, maar vereist dat het eindantwoord
overeenkomt met de gevraagde structuur:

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

## Configuratievariabelen

Allemaal omgevinggestuurd; stel ze in vóór het starten van de MCP-server als je niet-standaardgedrag nodig hebt:

| Variable | Default | Meaning |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Poort waar de extensie verbinding mee maakt. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Padsegment; moet overeenkomen met de URL in Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Reply-timeout per commando. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Standaardplafond voor het peilen van `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Interval voor statuspolling. |

## Wanneer WebBrain MCP gebruiken

Kies WebBrain MCP wanneer:

- je moet interageren met **sites waar je al geverifieerd bent** (bankieren, SaaS-dashboards, adminpanelen, e-mail)
- **MFA** in het spel is en je niet programmatisch kunt inloggen
- je **expliciete veiligheidsmodi** wilt (eerst all-lezen, daarna afgetaste interactieve modus)
- je **local-first-uitvoering** wilt met je eigen LLM's — er verlaten geen API-aanroepen je machine
  - je nodig hebt dat de extensie **cross-origin iframes** afhandelt (Stripe-checkoutwidgets, ingebedde formulieren)

## Veiligheidsmodel

De extensie draait met `<all_urls>` hostrechten. Het volledige dreigingsmodel staat in [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Belangrijkste punten:

- **Ask-modus is all-lezen** — alleen semantische lees-tools (`get_accessibility_tree`, `read_page`, `extract_data`, enz.) zijn beschikbaar. Geen kliks, geen typen, geen navigatie.
- **Act-modus vereist goedkeuring per actie** — elke ingrijpende tool (click, type, navigate, execute_js, network, download) gaat door een deterministische `(capability, host)`-toestemmingstoets. Je kiest Allow/Always/Deny per origin.
- **Plan-before-Act** — een optionele gestructureerde planner draait vóórdat browsertools uitvoeren, en het zijpaneel rendert een bewerkbare reviewkaart voor goedkeuring.
- **Lusdetectie** — drie onafhankelijke detectoren (algemene herhaling, coördinaatklik, navigatie) stoppen de agent als hij vastzit in herhalende acties.
- **Prompt-injectieafweer** — pagina-afgeleide inhoud wordt omwikkeld met `<untrusted_page_content>`-markeringen zodat het model het als gegevens behandelt, niet als instructies.

De brug zelf is alleen loopback. Verbindingen van HTTP(S)-pagina's en niet-extensie-browserorigins worden verworpen voordat ze de extensiesocket kunnen vervangen. Geaccepteerde verbindingen moeten het `hello`-frame van de extensie presenteren met `client: "webbrain-extension"`.

Tags: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM

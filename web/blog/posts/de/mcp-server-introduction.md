---
title: >
  WebBrain MCP: gib Claude Code, OpenCode und Codex Zugriff auf deine echte Browser-Sitzung
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  Der WebBrain MCP-Server erlaubt jedem MCP-fähigen Coding-Agenten — Claude Code, OpenCode, Codex, Cursor — Browseraufgaben an deinen echten, bereits authentifizierten Browser zu delegieren. Kein Headless-Login-Theater, kein Cookie-Transfer. Bitte deinen Agenten einfach, ein Formular auszufüllen, ein Dashboard zu prüfen oder eine Seite hinter SSO zu lesen, und es läuft in dem Browser, den du tatsächlich nutzt.
excerpt: >
  Der WebBrain MCP-Server verbindet Claude Code, OpenCode und Codex mit deinem echten, bereits angemeldeten Browser. Keine Headless-Login-Hürden. Keine Cookie-Transfers. Bitte deinen Coding-Agenten einfach, mit jeder Seite zu interagieren, bei der du eingeloggt bist.
titleTag: >
  WebBrain MCP: Claude Code + OpenCode + Codex in deinem echten Browser - WebBrain-Blog
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex in deinem echten Browser
ogDescription: >
  Der WebBrain MCP-Server lässt jeden MCP-fähigen Agenten Browseraufgaben an deine echte, authentifizierte Chromium-Sitzung delegieren. Keine Headless-Login-Hürden.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex in deinem echten Browser
twitterDescription: >
  Gib deinem Coding-Agenten die Fähigkeit, mit jeder Seite zu interagieren, bei der du bereits eingeloggt bist — Stripe, Gmail, GitHub, Banking. Frag einfach.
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
  Wir haben den WebBrain MCP-Server gebaut, damit jeder MCP-fähige Coding-Agent — Claude Code, OpenCode, Codex, Cursor — Browseraufgaben an die echte, bereits authentifizierte Chromium-Sitzung des Nutzers delegieren kann. Statt einen Headless-Browser hochzufahren, der ausgeloggt von allem startet, gibt der Agent ein Ziel an WebBrain weiter, das im Browserprofil läuft, das der Nutzer ohnehin verwendet, und die Extension führt es im aktiven Tab aus. Dieser Beitrag erklärt, wie es funktioniert, wie es sich von anderen Browser-MCP-Ansätzen unterscheidet und wie du es an deinen Wunsch-Agenten anbindest.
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

## Warum ein MCP-Server für Browser-Automatisierung?

Ein Headless-Browser-Automatisierungstool startet jedes Mal bei null. Keine Cookies. Keine angemeldeten Sitzungen. Keine MFA-Tokens. Bei der ersten nützlichen Seite stehst du vor einer Login-Hürde, und du hartcodierst entweder Zugangsdaten in ein Skript oder spielst nach jedem Neustart manuell Cookies nach.

WebBrain ist per Design anders. Seine MCP-Brücke läuft in der Chromium-Extension — Chrome, Edge, Brave, Opera oder Vivaldi — mit einem eingebetteten Agent-Loop im eigenen Browserprofil des Nutzers. Du bist bei GitHub, deinem Banking-Portal, deinem Stripe-Dashboard und deinen internen Admin-Tools bereits angemeldet. Die Extension erreicht sie mit den vollen Berechtigungen des Nutzers, genau so, als würde ein Mensch klicken. Die normale Firefox-Extension funktioniert weiterhin als eigenständiger Browser-Agent, kann diese Brücke aber nicht hosten, weil Firefox keine passende MV3-Offscreen-Document-Runtime hat.

Der MCP-Server stellt diese Fähigkeit jedem MCP-Client bereit:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

Der MCP-Client (Claude Code, OpenCode, Codex, Cursor) startet `npx -y @webbrain/mcp-server` als Kindprozess. Dieser Prozess hostet einen lokalen WebSocket-Listener auf `127.0.0.1:17374`. Die WebBrain-Extension wählt **aus** zu diesem Listener — Manifest-V3-Extensions können nicht auf Sockets lauschen, daher ist die Richtung festgelegt. Nach dem Handshake sendet der MCP-Client eine Aufgabe; die Extension führt sie im Browser aus; das Ergebnis fließt über denselben Kanal zurück.

## Wie es sich von Headless-Browser-MCP-Tools unterscheidet

Andere Browser-MCP-Server im Ökosystem wrappen typischerweise ein **headless Chromium** über Playwright oder ähnlich. Dieser Ansatz hat Tradeoffs:

| | **WebBrain MCP** | **Headless-Browser-MCP** |
|---|---|---|
| **Authentifizierung** | Deine echte Browser-Sitzung — bereits angemeldet, MFA passiert | Frischer Browser — Login-Hürden bei der ersten nützlichen Seite |
| **Cookie-Verwaltung** | Nicht nötig — nutzt vorhandene Sitzungs-Cookies | Manuelles Exportieren/Nachspielen oder Injizieren von Zugangsdaten im Code |
| **MFA** | Funktioniert so wie es ist — dein Browser hat es bereits passiert | Kann MFA nicht programmatisch passieren |
| **Werkzeugoberfläche** | 6 Aufgaben-Werkzeuge (Delegationsmuster) | 8–12 primitive Werkzeuge (navigate, click, type, screenshot…) |
| **Sicherheitsmodell** | Ask/Act/Dev-Modi, Berechtigungstor pro Aktion | Vertrauensgrenze nur am MCP-Client |
| **Lokale Modelle** | Volle Unterstützung lokaler Provider (llama.cpp, vLLM, Ollama, LM Studio) | Hängt vom Agent-Framework ab, das den MCP-Server wrappt |
| **Cross-Origin-Frames** | Extension injiziert direkt in iframes (Stripe-Widgets, eingebettete Formulare) | Durch Same-Origin-Policy blockiert, außer explizit behandelt |

Der entscheidende architektonische Unterschied ist die **Platzierung der Vertrauensgrenze**. Headless-Tools stellen granulare Browser-Primitive (`click`, `type`, `navigate`, `screenshot`) über MCP bereit — das ist die gesamte Oberfläche. WebBrain tut das bewusst **nicht**. Es stellt stattdessen sechs Werkzeuge auf **Aufgabenebene** bereit:

| Tool | Purpose |
|---|---|
| `webbrain_run` | Delegiere eine Browseraufgabe. `mode='ask'` ist schreibgeschützt; `mode='act'` kann klicken und tippen, gated durch Genehmigung im Browser. |
| `webbrain_extract` | Gibt authentifizierte Seitendaten zurück, die einem vom Aufrufer gelieferten JSON Schema entsprechen. Nutzt immer den schreibgeschützten Ask-Modus. |
| `webbrain_status` | Frage einen Run ab, oder liste alle Runs. |
| `webbrain_respond` | Beantworte einen Run, der bei `needs_user_input` steht. |
| `webbrain_abort` | Stoppe einen Run. Bereits ausgeführte Aktionen werden nicht rückgängig gemacht. |
| `webbrain_connection` | Melde, ob die Extension verbunden ist, und wie du es sonst reparierst. |

Das ist keine Einschränkung — es ist eine Sicherheitsentscheidung. Das Fähigkeits × Origin-Berechtigungstor von WebBrain läuft im Agent-Loop der Extension (`_executeToolBatch`), nicht im MCP-Werkzeug-Ausführungspfad. Ein Headless-MCP-Werkzeug, das direkt `click` aufruft, umgeht jede Genehmigungsabfrage, auf der das Produkt aufbaut. Stattdessen ein Ziel zu delegieren, hält die Vertrauensgrenze im Browser, wo der Mensch ist.

## Einrichtung: den MCP-Server registrieren

Der Server ist auf npm als `@webbrain/mcp-server` veröffentlicht. Füge ihn zur Konfiguration deines MCP-Clients hinzu:

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

Zu `~/.config/opencode/opencode.json` hinzufügen:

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

Codex speichert das als stdio-MCP-Server in `~/.codex/config.toml`. Die Codex-App,
die CLI und die IDE-Extension teilen sich diese Host-Konfiguration.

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

Starte nach dem Hinzufügen der Konfiguration den MCP-Client neu. Beim Start spawnnt er `npx -y @webbrain/mcp-server` als Kindprozess. Dieser Prozess bindet an `127.0.0.1:17374` und wartet auf die Verbindung der Extension.

## Die Browser-Extension verbinden

Der MCP-Server allein reicht nicht — du brauchst die installierte WebBrain-Extension, die darauf zeigt:

1. Installiere die [WebBrain-Extension](https://webbrain.one) in Chrome, Edge, Brave, Opera oder Vivaldi und öffne den Browser.
2. Stelle in **WebBrain → Settings → Bridge** die URL auf `ws://127.0.0.1:17374/extension` und aktiviere sie.
3. Starte deinen MCP-Client neu (oder starte einfach den MCP-Server-Prozess neu) und bitte den Client, zur Überprüfung `webbrain_connection` aufzurufen.

Die Extension hält genau eine ausgehende Brücken-Socket. Sie hierhin zu zeigen bedeutet, dass sie *nicht* auf WebBrain Cloud (Port `17373`) oder die LM Studio-Plugin (Port `17375`) zeigt. Wechsle sie unter **Settings → Bridge**, wenn du das Ziel ändern musst.

<div class="callout">
**Netzwerkbindung ist nur loopback.** Der Listener bindet nur `127.0.0.1`. Alles, was diesen Port erreichen kann, kann deinen angemeldeten Browser steuern — gib ihn niemals einem Netzwerk oder einer Container-Brücke preis. Die ausgelieferte Extension sendet kein shared secret, behandle den Port also als trusted-local.
</div>

## Beispielverwendung

Nach der Konfiguration sieht der MCP-Client die sechs WebBrain-Werkzeuge in seiner Werkzeugliste. Du gehst natürlich mit ihnen um:

> „Öffne mein Stripe-Dashboard und liste die fehlgeschlagenen Zahlungen der letzten Woche mit Beträgen und Kunden-E-Mails auf."

Der Agent ruft auf:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

Die Extension empfängt die Aufgabe, navigiert das bereits authentifizierte Dashboard, liest die Ergebnisse und gibt eine Zusammenfassung zurück. `mode='ask'` ist schreibgeschützt — es kann nicht klicken, tippen oder absenden. Für Interaktion nutze `mode='act'`, das für eingreifende Aktionen über das Fähigkeits × Origin-Berechtigungstor eine Genehmigung im Browser erfordert.

Wenn ein Run mit Status `needs_user_input` stoppt, stellt die Extension eine Rückfrage. Beantworte sie mit `webbrain_respond` und gib die `run_id` und `clarify_id` aus dem Snapshot mit.

Für ein maschinenlesbares Ergebnis nutze `webbrain_extract` mit einem JSON Schema. Er
läuft über denselben Agent-Loop im Ask-Modus, verlangt aber, dass die finale Antwort
zur angeforderten Struktur passt:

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

## Konfigurationsvariablen

Alle umgebungsgetrieben; setze diese vor dem Start des MCP-Servers, wenn du Nicht-Standard-Verhalten brauchst:

| Variable | Default | Meaning |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Port, mit dem sich die Extension verbindet. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Pfadsegment; muss mit der URL in Settings übereinstimmen. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Antwort-Timeout pro Befehl. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Standard-Obergrenze für das Abfragen von `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Intervall für Status-Abfragen. |

## Wann WebBrain MCP nutzen

Wähle WebBrain MCP, wenn:

- du mit **Seiten interagieren musst, bei denen du bereits authentifiziert bist** (Banking, SaaS-Dashboards, Admin-Panels, E-Mail)
- **MFA** im Spiel ist und du dich nicht programmatisch einloggen kannst
- du **explizite Sicherheitsmodi** willst (erst schreibgeschützt, dann gated interaktiver Modus)
- du **local-first-Ausführung** mit deinen eigenen LLMs willst — keine API-Aufrufe verlassen deine Maschine
  - du brauchst, dass die Extension **Cross-Origin-iframes** behandelt (Stripe-Checkout-Widgets, eingebettete Formulare)

## Sicherheitsmodell

Die Extension läuft mit `<all_urls>`-Host-Berechtigungen. Das vollständige Bedrohungsmodell steht in [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Kernpunkte:

- **Ask-Modus ist schreibgeschützt** — nur semantische Lesewerkzeuge (`get_accessibility_tree`, `read_page`, `extract_data` usw.) sind verfügbar. Keine Klicks, kein Tippen, keine Navigation.
- **Act-Modus erfordert Genehmigung pro Aktion** — jedes eingreifende Werkzeug (click, type, navigate, execute_js, network, download) durchläuft ein deterministisches `(capability, host)`-Berechtigungstor. Du wählst Allow/Always/Deny pro Origin.
- **Plan-before-Act** — ein optionaler strukturierter Planner läuft, bevor irgendwelche Browser-Werkzeuge ausgeführt werden, und das Seitenpanel rendert eine bearbeitbare Review-Karte zur Genehmigung.
- **Loop-Erkennung** — drei unabhängige Detektoren (allgemeine Wiederholung, Koordinaten-Klick, Navigation) stoppen den Agenten, wenn er in wiederholten Aktionen feststeckt.
- **Prompt-Injection-Abwehr** — seitenabgeleitete Inhalte werden in `<untrusted_page_content>`-Marker gehüllt, damit das Modell sie als Daten behandelt, nicht als Anweisungen.

Die Brücke selbst ist nur loopback. Verbindungen von HTTP(S)-Seiten und Nicht-Extension-Browser-Origin werden abgewiesen, bevor sie die Extension-Socket ersetzen können. Akzeptierte Verbindungen müssen das `hello`-Frame der Extension mit `client: "webbrain-extension"` vorlegen.

Tags: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM

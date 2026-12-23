---
title: >
  WebBrain MCP: dale a Claude Code, OpenCode y Codex acceso a tu sesión de navegador real
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  El servidor MCP de WebBrain permite a cualquier agente de programación compatible con MCP — Claude Code, OpenCode, Codex, Cursor — delegar tareas de navegador a tu navegador real, ya autenticado. Sin coreografías de inicio de sesión headless, sin transferencias de cookies. Solo pídele a tu agente que rellene un formulario, consulte un panel o lea una página tras SSO, y se ejecuta en el navegador que usas de verdad.
excerpt: >
  El servidor MCP de WebBrain conecta Claude Code, OpenCode y Codex con tu navegador real, ya con sesión iniciada. Sin muros de inicio de sesión headless. Sin transferencias de cookies. Solo pide a tu agente de programación que interactúe con cualquier página en la que tengas sesión iniciada.
titleTag: >
  WebBrain MCP: Claude Code + OpenCode + Codex en tu navegador real - Blog de WebBrain
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex en tu navegador real
ogDescription: >
  El servidor MCP de WebBrain permite a cualquier agente compatible con MCP delegar tareas de navegador a tu sesión real y autenticada de Chromium. Sin muros de inicio de sesión headless.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex en tu navegador real
twitterDescription: >
  Dale a tu agente de programación la capacidad de interactuar con cualquier página en la que ya tengas sesión iniciada — Stripe, Gmail, GitHub, banca. Solo pídelo.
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
  Construimos el servidor MCP de WebBrain para que cualquier agente de programación compatible con MCP — Claude Code, OpenCode, Codex, Cursor — pueda delegar tareas de navegador a la sesión real y ya autenticada de Chromium del usuario. En lugar de levantar un navegador headless que empieza sin sesión en nada, el agente entrega un objetivo a WebBrain, que se ejecuta en el perfil de navegador que el usuario ya usa, y la extensión lo lleva a cabo en la pestaña activa. Esta publicación explica cómo funciona, en qué se diferencia de otros enfoques de MCP de navegador y cómo conectarlo al agente que elijas.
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

## ¿Por qué un servidor MCP para la automatización de navegador?

Una herramienta de automatización de navegador headless empieza de cero cada vez. Sin cookies. Sin sesiones iniciadas. Sin tokens de MFA. La primera página útil te topa con un muro de inicio de sesión, y o bien incrustas las credenciales en un script a mano o vuelves a reproducir las cookies manualmente tras cada reinicio.

WebBrain es diferente por diseño. Su puente MCP se ejecuta dentro de la extensión de Chromium — Chrome, Edge, Brave, Opera o Vivaldi — con un bucle de agente incrustado que vive dentro del propio perfil de navegador del usuario. Ya tienes sesión iniciada en GitHub, en tu portal bancario, en tu panel de Stripe y en tus herramientas internas de administración. La extensión puede alcanzarlas con todos los permisos del usuario, exactamente como si una persona estuviera haciendo clic. La extensión normal de Firefox sigue funcionando como agente de navegador independiente, pero no puede alojar este puente porque Firefox no dispone de un runtime de documento offscreen MV3 equivalente.

El servidor MCP expone esa capacidad a cualquier cliente MCP:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

El cliente MCP (Claude Code, OpenCode, Codex, Cursor) lanza `npx -y @webbrain/mcp-server` como proceso hijo. Ese proceso aloja un listener local de WebSocket en `127.0.0.1:17374`. La extensión de WebBrain marca **hacia afuera** a ese listener — las extensiones Manifest V3 no pueden escuchar sockets, así que la dirección es fija. Una vez completado el handshake, el cliente MCP envía una tarea; la extensión la ejecuta en el navegador; el resultado fluye de vuelta por el mismo canal.

## En qué se diferencia de las herramientas MCP de navegador headless

Otros servidores MCP de navegador en el ecosistema suelen envolver un **Chromium headless** mediante Playwright o similar. Ese enfoque tiene compensaciones:

| | **WebBrain MCP** | **MCP de navegador headless** |
|---|---|---|
| **Autenticación** | Tu sesión real de navegador — ya iniciada, MFA superado | Navegador nuevo — muros de inicio de sesión en la primera página útil |
| **Gestión de cookies** | Ninguna necesaria — usa las cookies de sesión existentes | Exportación/reproducción manual, o inyección de credenciales en código |
| **MFA** | Funciona tal cual — tu navegador ya lo superó | No puede superar MFA programáticamente |
| **Superficie de herramientas** | 6 herramientas a nivel de tarea (patrón de delegación) | 8–12 herramientas primitivas (navigate, click, type, screenshot…) |
| **Modelo de seguridad** | Modos Ask/Act/Dev, puerta de permiso por acción | Frontera de confianza solo en el cliente MCP |
| **Modelos locales** | Soporte completo de proveedores locales (llama.cpp, vLLM, Ollama, LM Studio) | Depende del framework de agente que envuelva el servidor MCP |
| **Frames de origen cruzado** | La extensión se inyecta directamente en iframes (widgets de Stripe, formularios incrustados) | Bloqueado por la política de mismo origen salvo que se maneje explícitamente |

La diferencia arquitectónica clave es **dónde se coloca la frontera de confianza**. Las herramientas headless exponen primitivas granulares de navegador (`click`, `type`, `navigate`, `screenshot`) a través de MCP — esa es toda la superficie. WebBrain deliberadamente **no** lo hace. Expone en su lugar seis herramientas **a nivel de tarea**:

| Herramienta | Propósito |
|---|---|
| `webbrain_run` | Delega una tarea de navegador. `mode='ask'` es de solo lectura; `mode='act'` puede hacer clic y escribir, sujeto a aprobación en el navegador. |
| `webbrain_extract` | Devuelve datos de páginas autenticadas que coinciden con un JSON Schema proporcionado por el llamante. Siempre usa el modo Ask de solo lectura. |
| `webbrain_status` | Sondea una ejecución, o lista todas las ejecuciones. |
| `webbrain_respond` | Responde a una ejecución detenida en `needs_user_input`. |
| `webbrain_abort` | Detiene una ejecución. Las acciones ya tomadas no se deshacen. |
| `webbrain_connection` | Informa si la extensión está conectada, y cómo solucionarlo si no lo está. |

Esto no es una limitación — es una decisión de seguridad. La puerta de permiso capability × origin de WebBrain se ejecuta dentro del bucle de agente de la extensión (`_executeToolBatch`), no dentro de la ruta de ejecución de herramientas MCP. Una herramienta MCP headless que llame a `click` directamente se salta cada prompt de aprobación sobre el que se construye el producto. Delegar un objetivo en su lugar mantiene la frontera de confianza en el navegador, donde está la persona.

## Configuración: registra el servidor MCP

El servidor está publicado en npm como `@webbrain/mcp-server`. Añádelo a la configuración de tu cliente MCP:

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

Añade a `~/.config/opencode/opencode.json`:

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

Codex lo guarda como un servidor MCP stdio en `~/.codex/config.toml`. La aplicación,
la CLI y la extensión de IDE de Codex comparten esa configuración de host.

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

Tras añadir la configuración, reinicia el cliente MCP. Al arrancar, genera `npx -y @webbrain/mcp-server` como proceso hijo. Ese proceso se enlaza a `127.0.0.1:17374` y espera a que la extensión se conecte.

## Conectar la extensión de navegador

El servidor MCP por sí solo no basta — necesitas la extensión de WebBrain instalada y apuntada a él:

1. Instala la [WebBrain extension](https://webbrain.one) en Chrome, Edge, Brave, Opera o Vivaldi y abre el navegador.
2. En **WebBrain → Settings → Bridge**, fija la URL en `ws://127.0.0.1:17374/extension` y actívala.
3. Reinicia tu cliente MCP (o simplemente el proceso del servidor MCP) y pídele al cliente que llame a `webbrain_connection` para verificar.

La extensión mantiene exactamente un socket de puente saliente. Apuntarla aquí significa que *no* está apuntada a WebBrain Cloud (puerto `17373`) ni al plugin de LM Studio (puerto `17375`). Cámbiala en **Settings → Bridge** cuando necesites cambiar de destino.

<div class="callout">
**El enlace de red es solo loopback.** El listener se enlaza únicamente a `127.0.0.1`. Todo lo que pueda alcanzar este puerto puede controlar tu navegador con sesión iniciada — nunca lo expongas a una red o a un puente de contenedor. La extensión que se distribuye no envía ningún secreto compartido, así que trata el puerto como trusted-local.
</div>

## Ejemplo de uso

Una vez configurado, el cliente MCP ve las seis herramientas de WebBrain en su lista de herramientas. Interactúas con ellas con naturalidad:

> "Abre mi panel de Stripe y lista los pagos fallidos de la semana pasada con importes y correos de clientes."

El agente llama:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

La extensión recibe la tarea, navega por el panel ya autenticado, lee los resultados y devuelve un resumen. `mode='ask'` es de solo lectura — no puede hacer clic, escribir ni enviar. Para interactuar, usa `mode='act'`, que requiere aprobación en el navegador para las acciones con consecuencias a través de la puerta de permiso capability × origin.

Si una ejecución se detiene con el estado `needs_user_input`, la extensión está haciendo una pregunta aclaratoria. Respóndela con `webbrain_respond`, pasando el `run_id` y el `clarify_id` de la instantánea.

Para un resultado legible por máquina, usa `webbrain_extract` con un JSON Schema. Se
ejecuta a través del mismo bucle de agente en modo Ask, pero exige que la respuesta
final coincida con la estructura solicitada:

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

## Variables de configuración

Todo está impulsado por el entorno; define esto antes de lanzar el servidor MCP si necesitas un comportamiento no predeterminado:

| Variable | Predeterminado | Significado |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Puerto al que se conecta la extensión. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Segmento de ruta; debe coincidir con la URL de Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Tiempo de espera de respuesta por comando. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Límite predeterminado para el sondeo de `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Intervalo de sondeo de estado. |

## Cuándo usar WebBrain MCP

Elige WebBrain MCP cuando:

- Necesitas interactuar con **sitios en los que ya estás autenticado** (banca, paneles SaaS, paneles de administración, correo)
- Está involucrado **MFA** y no puedes iniciar sesión programáticamente
- Quieres **modos de seguridad explícitos** (primero solo lectura, luego modo interactivo sujeto a aprobación)
- Quieres **ejecución local-first** con tus propios LLM — ninguna llamada a API sale de tu máquina
  - Necesitas que la extensión maneje **iframes de origen cruzado** (widgets de pago de Stripe, formularios incrustados)

## Modelo de seguridad

La extensión se ejecuta con permisos de host `<all_urls>`. El modelo de amenazas completo está en [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Puntos clave:

- **El modo Ask es de solo lectura** — solo están disponibles herramientas de lectura semántica (`get_accessibility_tree`, `read_page`, `extract_data`, etc.). Sin clics, sin escritura, sin navegación.
- **El modo Act requiere aprobación por acción** — cada herramienta con consecuencias (click, type, navigate, execute_js, network, download) pasa por una puerta de permiso `(capability, host)` determinista. Eliges Allow/Always/Deny por origen.
- **Plan-before-Act** — un planificador estructurado opcional se ejecuta antes de que cualquier herramienta de navegador se ejecute, y el panel lateral muestra una tarjeta de revisión editable para su aprobación.
- **Detección de bucles** — tres detectores independientes (repetición general, clic por coordenadas, navegación) detienen al agente si se queda repitiendo acciones.
- **Defensa contra inyección de prompts** — el contenido derivado de la página se envuelve en marcadores `<untrusted_page_content>` para que el modelo lo trate como datos, no como instrucciones.

El puente en sí es solo loopback. Las conexiones desde páginas HTTP(S) y orígenes de navegador que no son extensiones se rechazan antes de que puedan reemplazar el socket de la extensión. Las conexiones aceptadas deben presentar el frame `hello` de la extensión con `client: "webbrain-extension"`.

Etiquetas: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM

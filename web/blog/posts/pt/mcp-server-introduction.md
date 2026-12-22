---
title: >
  WebBrain MCP: dê ao Claude Code, ao OpenCode e ao Codex acesso à sua sessão real de navegador
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  O servidor MCP do WebBrain permite que qualquer agente de codificação compatível com MCP — Claude Code, OpenCode, Codex, Cursor — delegue tarefas de navegador ao seu navegador real, já autenticado. Sem coreografias de login headless, sem transferência de cookies. Basta pedir ao seu agente para preencher um formulário, conferir um painel ou ler uma página atrás de SSO, e ele roda no navegador que você realmente usa.
excerpt: >
  O servidor MCP do WebBrain conecta Claude Code, OpenCode e Codex ao seu navegador real, já com sessão iniciada. Sem muros de login headless. Sem transferência de cookies. Basta pedir ao seu agente de codificação para interagir com qualquer página em que você esteja logado.
titleTag: >
  WebBrain MCP: dê ao Claude Code, ao OpenCode e ao Codex acesso à sua sessão real de navegador - Blog do WebBrain
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex no seu navegador real
ogDescription: >
  O servidor MCP do WebBrain permite que qualquer agente compatível com MCP delegue tarefas de navegador à sua sessão Chromium real e autenticada. Sem muros de login headless.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex no seu navegador real
twitterDescription: >
  Dê ao seu agente de codificação a capacidade de interagir com qualquer página em que você já esteja logado — Stripe, Gmail, GitHub, banco. É só pedir.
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
  Criamos o servidor MCP do WebBrain para que qualquer agente de codificação compatível com MCP — Claude Code, OpenCode, Codex, Cursor — possa delegar tarefas de navegador à sessão Chromium real e já autenticada do usuário. Em vez de subir um navegador headless que começa deslogado de tudo, o agente entrega um objetivo ao WebBrain rodando no perfil de navegador que o usuário já usa, e a extensão o executa na aba ativa. Este post explica como funciona, como difere de outras abordagens de MCP para navegador e como conectá-lo ao agente de sua escolha.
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

## Por que um servidor MCP para automação de navegador?

Uma ferramenta de automação de navegador headless começa do zero toda vez. Sem cookies. Sem sessões iniciadas. Sem tokens de MFA. A primeira página útil te derruba com um muro de login, e você ou fixa credenciais no código de um script ou reproduz cookies manualmente após cada reinício.

O WebBrain é diferente por design. Sua ponte MCP roda dentro da extensão Chromium — Chrome, Edge, Brave, Opera ou Vivaldi — com um loop de agente embutido vivendo no próprio perfil de navegador do usuário. Você já está logado no GitHub, no portal do seu banco, no seu painel do Stripe, nas suas ferramentas internas de administração. A extensão pode alcançá-los com as permissões completas do usuário, exatamente como se um humano estivesse clicando. A extensão normal do Firefox continua funcionando como agente de navegador autônomo, mas não pode hospedar esta ponte porque o Firefox não tem um runtime correspondente de documento fora da tela em MV3.

O servidor MCP expõe essa capacidade a qualquer cliente MCP:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

O cliente MCP (Claude Code, OpenCode, Codex, Cursor) inicia `npx -y @webbrain/mcp-server` como processo filho. Esse processo hospeda um listener WebSocket local em `127.0.0.1:17374`. A extensão do WebBrain disca **para fora** em direção a esse listener — extensões Manifest V3 não podem escutar em sockets, então a direção é fixa. Depois do handshake, o cliente MCP envia uma tarefa; a extensão a executa no navegador; e o resultado volta pelo mesmo canal.

## Como difere das ferramentas MCP de navegador headless

Outros servidores MCP de navegador no ecossistema normalmente envolvem um **Chromium headless** via Playwright ou similar. Essa abordagem tem compensações:

| | **WebBrain MCP** | **MCP de navegador headless** |
|---|---|---|
| **Autenticação** | Sua sessão real de navegador — já logada, MFA superado | Navegador novo — muros de login já na primeira página útil |
| **Gerenciamento de cookies** | Nenhum necessário — usa os cookies de sessão existentes | Exportação/reprodução manual, ou injeção de credenciais no código |
| **MFA** | Funciona como está — seu navegador já o superou | Não consegue superar MFA programaticamente |
| **Superfície de ferramentas** | 6 ferramentas de nível de tarefa (padrão de delegação) | 8–12 ferramentas primitivas (navigate, click, type, screenshot…) |
| **Modelo de segurança** | Modos Ask/Act/Dev, portão de permissão por ação | Fronteira de confiança apenas no cliente MCP |
| **Modelos locais** | Suporte completo a provedores locais (llama.cpp, vLLM, Ollama, LM Studio) | Depende do framework de agente que envolve o servidor MCP |
| **Frames cross-origin** | A extensão injeta diretamente em iframes (widgets do Stripe, formulários embutidos) | Bloqueado pela política de mesma origem, salvo tratamento explícito |

A diferença arquitetural fundamental é o **posicionamento da fronteira de confiança**. Ferramentas headless expõem primitivas granulares do navegador (`click`, `type`, `navigate`, `screenshot`) via MCP — essa é toda a superfície. O WebBrain deliberadamente **não** faz isso. Em vez disso, expõe seis ferramentas de **nível de tarefa**:

| Ferramenta | Finalidade |
|---|---|
| `webbrain_run` | Delega uma tarefa de navegador. `mode='ask'` é somente leitura; `mode='act'` pode clicar e digitar, condicionado à aprovação no navegador. |
| `webbrain_extract` | Retorna dados de página autenticados que correspondam a um JSON Schema fornecido pelo chamador. Usa sempre o modo Ask de somente leitura. |
| `webbrain_status` | Consulta o estado de uma execução, ou lista todas as execuções. |
| `webbrain_respond` | Responde a uma execução parada em `needs_user_input`. |
| `webbrain_abort` | Interrompe uma execução. Ações já tomadas não são desfeitas. |
| `webbrain_connection` | Informa se a extensão está conectada e como corrigir caso não esteja. |

Isso não é uma limitação — é uma decisão de segurança. O portão de permissão capacidade × origem do WebBrain roda dentro do loop de agente da extensão (`_executeToolBatch`), não dentro do caminho de execução das ferramentas MCP. Uma ferramenta MCP headless que chama `click` diretamente ignora todos os prompts de aprovação sobre os quais o produto é construído. Delegar um objetivo, em vez disso, mantém a fronteira de confiança no navegador, onde está o humano.

## Configuração: registre o servidor MCP

O servidor é publicado no npm como `@webbrain/mcp-server`. Adicione-o à configuração do seu cliente MCP:

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

Adicione a `~/.config/opencode/opencode.json`:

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

O Codex armazena isso como um servidor MCP stdio em `~/.codex/config.toml`. O app,
a CLI e a extensão de IDE do Codex compartilham essa configuração de host.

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

Depois de adicionar a configuração, reinicie o cliente MCP. Na inicialização, ele gera `npx -y @webbrain/mcp-server` como processo filho. Esse processo se vincula a `127.0.0.1:17374` e aguarda a conexão da extensão.

## Conectando a extensão de navegador

O servidor MCP sozinho não basta — você precisa da extensão do WebBrain instalada e apontada para ele:

1. Instale a [extensão do WebBrain](https://webbrain.one) no Chrome, Edge, Brave, Opera ou Vivaldi e abra o navegador.
2. Em **WebBrain → Settings → Bridge**, defina a URL como `ws://127.0.0.1:17374/extension` e ative-a.
3. Reinicie seu cliente MCP (ou apenas o processo do servidor MCP) e peça ao cliente para chamar `webbrain_connection` para verificar.

A extensão mantém exatamente um socket de ponte de saída. Apontá-la para cá significa que ela *não* está apontada para o WebBrain Cloud (porta `17373`) nem para o plugin do LM Studio (porta `17375`). Troque em **Settings → Bridge** quando precisar mudar de destino.

<div class="callout">
**O vínculo de rede é apenas loopback.** O listener se vincula somente a `127.0.0.1`. Qualquer coisa que consiga alcançar essa porta pode conduzir seu navegador logado — nunca a exponha a uma rede ou ponte de contêiner. A extensão distribuída não envia segredo compartilhado, então trate a porta como local confiável.
</div>

## Exemplo de uso

Uma vez configurado, o cliente MCP vê as seis ferramentas do WebBrain na sua lista de ferramentas. Você interage com elas naturalmente:

> "Abra meu painel do Stripe e liste os pagamentos recusados da semana passada com valores e e-mails de clientes."

O agente chama:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

A extensão recebe a tarefa, navega pelo painel já autenticado, lê os resultados e devolve um resumo. `mode='ask'` é somente leitura — não pode clicar, digitar nem enviar. Para interação, use `mode='act'`, que exige aprovação no navegador para ações consequentes, por meio do portão de permissão capacidade × origem.

Se uma execução parar com o status `needs_user_input`, a extensão está fazendo uma pergunta de esclarecimento. Responda com `webbrain_respond`, passando o `run_id` e o `clarify_id` do snapshot.

Para um resultado legível por máquina, use `webbrain_extract` com um JSON Schema. Ele
roda pelo mesmo loop de agente no modo Ask, mas exige que a resposta final corresponda
à estrutura solicitada:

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

## Variáveis de configuração

Todas orientadas por ambiente; defina-as antes de iniciar o servidor MCP se precisar de comportamento não padrão:

| Variável | Padrão | Significado |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Porta à qual a extensão se conecta. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Segmento de caminho; deve corresponder à URL em Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Tempo limite de resposta por comando. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Teto padrão para o polling de `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Intervalo de consulta de status. |

## Quando usar o WebBrain MCP

Escolha o WebBrain MCP quando:

- Você precisa interagir com **sites nos quais já está autenticado** (banco, painéis SaaS, painéis de administração, e-mail)
- Há **MFA** envolvido e você não consegue fazer login programaticamente
- Você quer **modos de segurança explícitos** (somente leitura primeiro, depois modo interativo condicionado)
- Você quer **execução local primeiro** com seus próprios LLMs — nenhuma chamada de API sai da sua máquina
  - Você precisa que a extensão trate **iframes cross-origin** (widgets de checkout do Stripe, formulários embutidos)

## Modelo de segurança

A extensão roda com permissões de host `<all_urls>`. O modelo de ameaças completo está em [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Pontos-chave:

- **O modo Ask é somente leitura** — apenas ferramentas de leitura semântica (`get_accessibility_tree`, `read_page`, `extract_data` etc.) estão disponíveis. Sem cliques, sem digitação, sem navegação.
- **O modo Act exige aprovação por ação** — toda ferramenta consequente (click, type, navigate, execute_js, network, download) passa por um portão de permissão determinístico de `(capability, host)`. Você escolhe Allow/Always/Deny por origem.
- **Plan-before-Act** — um planejador estruturado opcional roda antes de qualquer ferramenta de navegador executar, e o painel lateral renderiza um cartão de revisão editável para aprovação.
- **Detecção de loops** — três detectores independentes (repetição geral, clique por coordenada, navegação) param o agente se ele ficar preso repetindo ações.
- **Defesa contra prompt injection** — o conteúdo derivado da página é envolvido em marcadores `<untrusted_page_content>` para que o modelo o trate como dado, não como instrução.

A ponte em si é apenas loopback. Conexões vindas de páginas HTTP(S) e de origens de navegador que não são extensões são rejeitadas antes que possam substituir o socket da extensão. Conexões aceitas precisam apresentar o frame `hello` da extensão com `client: "webbrain-extension"`.

Tags: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM

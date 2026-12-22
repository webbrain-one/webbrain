---
title: >
  WebBrain MCP : donnez à Claude Code, OpenCode et Codex l'accès à votre vraie session navigateur
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  Le serveur MCP de WebBrain permet à tout agent de codage compatible MCP — Claude Code, OpenCode, Codex, Cursor — de déléguer les tâches navigateur à votre vrai navigateur, déjà authentifié. Finies les chorégraphies de connexion headless, finis les transferts de cookies. Demandez simplement à votre agent de remplir un formulaire, de consulter un tableau de bord ou de lire une page derrière un SSO, et cela s'exécute dans le navigateur que vous utilisez réellement.
excerpt: >
  Le serveur MCP de WebBrain relie Claude Code, OpenCode et Codex à votre vrai navigateur, déjà connecté. Pas de murs de connexion headless. Pas de transferts de cookies. Demandez simplement à votre agent de coding d'interagir avec n'importe quelle page sur laquelle vous êtes connecté.
titleTag: >
  WebBrain MCP : Claude Code + OpenCode + Codex dans votre vrai navigateur - Blog WebBrain
ogTitle: >
  WebBrain MCP : Claude Code, OpenCode, Codex dans votre vrai navigateur
ogDescription: >
  Le serveur MCP de WebBrain permet à tout agent compatible MCP de déléguer les tâches navigateur à votre vraie session Chromium authentifiée. Pas de murs de connexion headless.
twitterTitle: >
  WebBrain MCP : Claude Code, OpenCode, Codex dans votre vrai navigateur
twitterDescription: >
  Donnez à votre agent de coding la capacité d'interagir avec toute page sur laquelle vous êtes déjà connecté — Stripe, Gmail, GitHub, banque. Il suffit de demander.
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
  Nous avons construit le serveur MCP de WebBrain pour que tout agent de coding compatible MCP — Claude Code, OpenCode, Codex, Cursor — puisse déléguer les tâches navigateur à la vraie session Chromium, déjà authentifiée, de l'utilisateur. Au lieu de lancer un navigateur headless qui démarre déconnecté de tout, l'agent confie un objectif à WebBrain exécuté dans le profil navigateur que l'utilisateur utilise déjà, et l'extension le réalise dans l'onglet actif. Cet article explique comment cela fonctionne, en quoi cela diffère des autres approches MCP navigateur, et comment le brancher à l'agent de votre choix.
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

## Pourquoi un serveur MCP pour l'automatisation du navigateur ?

Un outil d'automatisation de navigateur headless repart de zéro à chaque fois. Pas de cookies. Pas de sessions connectées. Pas de jetons MFA. La première page utile vous heurte contre un mur de connexion, et vous devez soit coder en dur les identifiants dans un script, soit rejouer manuellement les cookies après chaque redémarrage.

WebBrain est différent par conception. Son pont MCP s'exécute dans l'extension Chromium — Chrome, Edge, Brave, Opera ou Vivaldi — avec une boucle d'agent embarquée qui vit dans le propre profil navigateur de l'utilisateur. Vous êtes déjà connecté à GitHub, à votre portail bancaire, à votre tableau de bord Stripe, à vos outils d'administration internes. L'extension peut les atteindre avec toutes les permissions de l'utilisateur, exactement comme si un humain cliquait. L'extension Firefox habituelle fonctionne toujours comme agent navigateur autonome, mais elle ne peut pas héberger ce pont car Firefox ne dispose pas de runtime de document offscreen MV3 équivalent.

Le serveur MCP expose cette capacité à tout client MCP :

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

Le client MCP (Claude Code, OpenCode, Codex, Cursor) lance `npx -y @webbrain/mcp-server` comme processus enfant. Ce processus héberge un écouteur WebSocket local sur `127.0.0.1:17374`. L'extension WebBrain se connecte **vers l'extérieur** à cet écouteur — les extensions Manifest V3 ne peuvent pas écouter sur des sockets, donc la direction est fixée. Une fois le handshake effectué, le client MCP envoie une tâche ; l'extension l'exécute dans le navigateur ; le résultat revient par le même canal.

## En quoi cela diffère des outils MCP de navigateur headless

Les autres serveurs MCP navigateur de l'écosystème enveloppent généralement un **Chromium headless** via Playwright ou similaire. Cette approche a des compromis :

| | **WebBrain MCP** | **MCP de navigateur headless** |
|---|---|---|
| **Authentification** | Votre vraie session navigateur — déjà connectée, MFA passé | Navigateur neuf — murs de connexion dès la première page utile |
| **Gestion des cookies** | Aucune nécessaire — utilise les cookies de session existants | Export/rejeu manuel, ou injection d'identifiants dans le code |
| **MFA** | Fonctionne tel quel — votre navigateur l'a déjà passé | Ne peut pas passer le MFA par programme |
| **Surface d'outils** | 6 outils au niveau tâche (motif de délégation) | 8–12 outils primitifs (navigate, click, type, screenshot…) |
| **Modèle de sécurité** | Modes Ask/Act/Dev, porte de permission par action | Frontière de confiance uniquement au niveau du client MCP |
| **Modèles locaux** | Prise en charge complète des fournisseurs locaux (llama.cpp, vLLM, Ollama, LM Studio) | Dépend du framework d'agent qui enveloppe le serveur MCP |
| **Frames cross-origin** | L'extension s'injecte directement dans les iframes (widgets Stripe, formulaires embarqués) | Bloqué par la politique de même origine sauf traitement explicite |

La différence architecturale clé est **le placement de la frontière de confiance**. Les outils headless exposent des primitifs de navigateur granulaires (`click`, `type`, `navigate`, `screenshot`) via MCP — c'est toute la surface. WebBrain ne le fait **pas** délibérément. Il expose à la place six outils **au niveau tâche** :

| Outil | Objectif |
|---|---|
| `webbrain_run` | Déléguer une tâche navigateur. `mode='ask'` est en lecture seule ; `mode='act'` peut cliquer et saisir, soumis à une approbation dans le navigateur. |
| `webbrain_extract` | Renvoie les données de pages authentifiées correspondant à un JSON Schema fourni par l'appelant. Utilise toujours le mode Ask en lecture seule. |
| `webbrain_status` | Sonde une exécution, ou liste toutes les exécutions. |
| `webbrain_respond` | Répond à une exécution bloquée sur `needs_user_input`. |
| `webbrain_abort` | Arrête une exécution. Les actions déjà effectuées ne sont pas annulées. |
| `webbrain_connection` | Indique si l'extension est connectée, et comment corriger sinon. |

Ce n'est pas une limitation — c'est une décision de sécurité. La porte de permission capability × origin de WebBrain s'exécute dans la boucle d'agent de l'extension (`_executeToolBatch`), pas dans le chemin d'exécution des outils MCP. Un outil MCP headless appelant `click` directement contourne chaque invite d'approbation sur laquelle le produit est construit. Déléguer un objectif garde au contraire la frontière de confiance dans le navigateur, là où se trouve l'humain.

## Configuration : enregistrez le serveur MCP

Le serveur est publié sur npm sous `@webbrain/mcp-server`. Ajoutez-le à la configuration de votre client MCP :

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

Ajoutez à `~/.config/opencode/opencode.json` :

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

Codex l'enregistre comme serveur MCP stdio dans `~/.codex/config.toml`. L'application,
le CLI et l'extension IDE de Codex partagent cette configuration hôte.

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

Après avoir ajouté la configuration, redémarrez le client MCP. Au démarrage, il engendre `npx -y @webbrain/mcp-server` comme processus enfant. Ce processus s'attache à `127.0.0.1:17374` et attend que l'extension se connecte.

## Connecter l'extension navigateur

Le serveur MCP seul ne suffit pas — il vous faut l'extension WebBrain installée et pointée vers lui :

1. Installez l'[WebBrain extension](https://webbrain.one) dans Chrome, Edge, Brave, Opera ou Vivaldi et ouvrez le navigateur.
2. Dans **WebBrain → Settings → Bridge**, définissez l'URL sur `ws://127.0.0.1:17374/extension` et activez-la.
3. Redémarrez votre client MCP (ou simplement le processus du serveur MCP) et demandez au client d'appeler `webbrain_connection` pour vérifier.

L'extension ne maintient qu'un seul socket de pont sortant. Le pointer ici signifie qu'il n'est *pas* pointé vers WebBrain Cloud (port `17373`) ni vers le plugin LM Studio (port `17375`). Changez-le dans **Settings → Bridge** quand vous devez changer de destination.

<div class="callout">
**L'attachement réseau est uniquement loopback.** L'écouteur s'attache uniquement à `127.0.0.1`. Tout ce qui peut atteindre ce port peut piloter votre navigateur connecté — ne l'exposez jamais à un réseau ou à un pont de conteneur. L'extension livrée n'envoie aucun secret partagé, donc traitez le port comme trusted-local.
</div>

## Exemple d'utilisation

Une fois configuré, le client MCP voit les six outils WebBrain dans sa liste d'outils. Vous interagissez avec eux naturellement :

> "Ouvre mon tableau de bord Stripe et liste les paiements échoués de la semaine dernière avec les montants et les adresses e-mail des clients."

L'agent appelle :

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

L'extension reçoit la tâche, navigue dans le tableau de bord déjà authentifié, lit les résultats et renvoie un résumé. `mode='ask'` est en lecture seule — il ne peut pas cliquer, saisir ni soumettre. Pour interagir, utilisez `mode='act'`, qui exige une approbation dans le navigateur pour les actions conséquentes via la porte de permission capability × origin.

Si une exécution s'arrête avec le statut `needs_user_input`, l'extension pose une question de clarification. Répondez avec `webbrain_respond`, en transmettant le `run_id` et le `clarify_id` de l'instantané.

Pour un résultat lisible par machine, utilisez `webbrain_extract` avec un JSON Schema. Il
s'exécute via la même boucle d'agent en mode Ask, mais exige que la réponse finale
corresponde à la structure demandée :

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

## Variables de configuration

Tout est piloté par l'environnement ; définissez-les avant de lancer le serveur MCP si vous avez besoin d'un comportement non par défaut :

| Variable | Par défaut | Signification |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | Port auquel se connecte l'extension. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | Segment de chemin ; doit correspondre à l'URL dans Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | Délai de réponse par commande. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | Plafond par défaut pour le sondage de `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | Intervalle de sondage de statut. |

## Quand utiliser WebBrain MCP

Choisissez WebBrain MCP quand :

- Vous devez interagir avec des **sites sur lesquels vous êtes déjà authentifié** (banque, tableaux de bord SaaS, panneaux d'administration, e-mail)
- Le **MFA** est de la partie et vous ne pouvez pas vous connecter par programme
- Vous voulez des **modes de sécurité explicites** (lecture seule d'abord, puis mode interactif sous approbation)
- Vous voulez une **exécution local-first** avec vos propres LLM — aucun appel d'API ne quitte votre machine
  - Vous avez besoin que l'extension gère les **iframes cross-origin** (widgets de paiement Stripe, formulaires embarqués)

## Modèle de sécurité

L'extension s'exécute avec les permissions d'hôte `<all_urls>`. Le modèle de menace complet est dans [`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). Points clés :

- **Le mode Ask est en lecture seule** — seuls les outils de lecture sémantique (`get_accessibility_tree`, `read_page`, `extract_data`, etc.) sont disponibles. Pas de clics, pas de saisie, pas de navigation.
- **Le mode Act exige une approbation par action** — chaque outil conséquent (click, type, navigate, execute_js, network, download) passe par une porte de permission `(capability, host)` déterministe. Vous choisissez Allow/Always/Deny par origine.
- **Plan-before-Act** — un planificateur structuré optionnel s'exécute avant que des outils navigateur ne tournent, et le panneau latéral affiche une carte de révision modifiable pour approbation.
- **Détection de boucle** — trois détecteurs indépendants (répétition générale, clic par coordonnées, navigation) arrêtent l'agent s'il est bloqué à répéter des actions.
- **Défense contre l'injection de prompt** — le contenu issu de la page est enveloppé dans des balises `<untrusted_page_content>` pour que le modèle le traite comme des données, pas comme des instructions.

Le pont lui-même est uniquement loopback. Les connexions venant de pages HTTP(S) et d'origines navigateur non-extension sont rejetées avant qu'elles puissent remplacer le socket de l'extension. Les connexions acceptées doivent présenter la trame `hello` de l'extension avec `client: "webbrain-extension"`.

Tags : #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM

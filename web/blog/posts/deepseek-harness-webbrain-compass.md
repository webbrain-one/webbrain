---
title: >
  DeepSeek Harness and WebBrain: make one Compass subscription do the work of two
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  DeepSeek Harness is DeepSeek's MIT-licensed agent harness where everything is a plugin, MCP included. Pair it with WebBrain so the harness does the thinking and a Compass subscription only pays for the browsing.
excerpt: >
  DeepSeek Harness is DeepSeek's MIT-licensed agent harness where everything is a plugin, MCP included. Pair it with WebBrain and the harness does the thinking while a Compass subscription only pays for the browsing.
titleTag: >
  DeepSeek Harness and WebBrain: one Compass subscription, two jobs - WebBrain Blog
ogTitle: >
  DeepSeek Harness + WebBrain: one Compass subscription, two jobs
ogDescription: >
  MIT-licensed, MCP-connected, and pointed at the browser you already use. How DeepSeek Harness and WebBrain split the work so a Compass allowance goes further.
twitterTitle: >
  DeepSeek Harness + WebBrain: one Compass allowance, two jobs
twitterDescription: >
  The harness plans, writes, and runs commands. WebBrain reads the tabs you are already signed into. The split that stops you paying twice for the same page.
keywords:
  - DeepSeek Harness
  - dsh
  - WebBrain Compass
  - WebBrain Companion
  - MCP
  - agent harness
  - browser agent
  - open source
  - plugin architecture
  - Cordis
lede: >
  DeepSeek Harness is DeepSeek's open-source agent harness: MIT-licensed, developer preview, built so that everything — the model adapter, the tool registry, the agent loop — is a plugin. One of those plugins lets it drive a real browser. If you already pay for WebBrain Compass, that combination is the cheapest way to get an agent that can actually see your tabs, because the harness plans and your allowance only pays for the browsing.
---

There are two expensive ways to put an AI agent in front of the web. The first is to buy tokens for an agent that reads pages through a headless browser: you pay again for every login, every cookie transfer, and every CAPTCHA-adjacent detour, on a browser that has never seen your session. The second is to pay twice for the same work — once for a cloud agent that plans, once for a browser assistant that re-reads the same pages to answer the same question.

Pairing DeepSeek Harness with WebBrain avoids both. The harness handles everything that is not a browser: planning, files, commands, tests, the loop itself. WebBrain handles the part that needs your session, using the Compass plan that is already active in the extension. Neither program pretends to be the other.

## What DeepSeek Harness actually is

DeepSeek Harness (`dsh`) is a developer-preview agent harness from DeepSeek AI, published under the MIT license at [github.com/deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness). It is built on Cordis, and its architecture is uncompromisingly modular: the model adapter, the tool registry, the session log, and the agent loop are all plugins you can replace from configuration. There is no privileged core to patch.

Two ideas do most of the work. A **profile** is a named composition stored under `~/.dsh`: which bundles it stacks, which out-of-tree plugins it installs, and your own patch file. A **session** is a log, and the log is what the model sees — the project's own rule is that if something is model-visible, it was logged. That is why the browser side is not an afterthought: if the harness asks WebBrain for a page, the answer lands in the session and stays inspectable.

```
# Node 24.9 or newer
npx @deepseek-ai/dsh web
# Web UI on http://127.0.0.1:3080, opened for you
```

A desktop app exists too, and the shipped profiles cover the obvious shapes: `web` for the interface, `headless` for one task and one exit code, `acp`, and the two SDK profiles. Models are configured in Settings → Models, which speaks OpenAI Chat Completions, OpenAI Responses, Anthropic Messages, and Gemini — so a gateway, a local server, or DeepSeek's own API all work without code.

## The bridge is one plugin

WebBrain ships a harness plugin, `@webbrain/dsh-local`, that registers its MCP server as a local stdio tool set. Install it in the desktop app under **Plugins → Installed → Add plugin**, or with one command:

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

Then pair the extension once: **Settings → Bridge → DeepSeek Harness**, paste the pairing key that `npx -y @webbrain/mcp-server@0.1.2 pairing-key` prints, and click **Save & test connection**. The harness sees six tools, and the one that matters first is `mcp__webbrain__webbrain_connection`. When it says `Connected.`, all four hops are alive — client, local server, socket, extension.

The design detail worth appreciating: there is no MCP click-and-type primitive. The tools are `webbrain_run`, `webbrain_extract`, `webbrain_status`, `webbrain_respond`, `webbrain_abort`, and the connection check. You delegate a goal, and WebBrain's own permission gate and stop button stay in the loop. Exposing raw clicks over MCP would have put an agent below the boundary that exists to keep it honest.

## The split that saves money

Here is the part people get wrong. WebBrain Compass is a hosted provider inside the extension: built in, active by default, with free usage and more available for US$5 per month per device profile under fair-use wording. Requests go through `api.webbrain.one` and the identity behind them is the extension's device ID, not an API key. There is no documented public endpoint, no key issuance, and no support path for third-party clients.

So do not try to point the harness at Compass. Point it at your browser, and let Compass do what it is built for:

| Work | Owner |
| --- | --- |
| Decomposing the request, deciding what to look up | DeepSeek Harness |
| Reading the page you are signed into, asking for JSON | WebBrain, Ask mode |
| Typing, clicking, submitting, with approvals | WebBrain, Act mode |
| Comparing extracted rows, writing the summary | DeepSeek Harness |
| Screenshot reading and "is this finished?" checks | Compass VLD v6 2B, on your device |

That last row is free to run once you download the model, and it is the difference between an allowance that lasts a month and one that disappears in a weekend of screenshot passes.

## Five habits that stretch an allowance

1. **Extract once, reason in the harness.** Ask for `webbrain_extract` with a schema, then let the harness compare, summarize, and write from that JSON. Re-running a browser pass for each follow-up question is the expensive habit.
2. **Name the tab.** Pass `tab_id` so a run does not search, guess, and re-read the wrong page.
3. **Do not block on long jobs.** Start with `wait: false`, keep working, poll `webbrain_status`. A run left alive is not a failed run, and re-issuing it doubles the cost.
4. **Stop early.** `webbrain_abort` is cheaper than five more confused clicks, though it cannot undo what already happened.
5. **Answer the question yourself.** When a run returns `needs_user_input`, relay it and reply with `webbrain_respond`. The cheapest token is a human sentence.

And if you want the harness's own model to stop costing anything per token, give it a local one: install [WebBrain Companion](https://www.webbrain.one/companion/), add a subscription or install `bonsai-2.5-27b` or `lingloop`, and point the harness at `http://127.0.0.1:8327/v1`. Loopback needs no key. Compass stays in the browser unless you switch on local serving, which the next companion release offers on paid plans; free plans keep it in the extension.

## What is still rough

DeepSeek Harness is a developer preview and says so in capital letters: there will be compatibility-breaking changes. The 0.3.0 release line already replaced the tool executor and moved file editing to an `apply_patch` tool, and the project's upgrade guide tracks per-release migration items. Its own safety document is blunt that it has not been audited and that sandboxing reduces risk rather than removing it. In practice, the thing that breaks after an upgrade is the wiring, not the model: pin the plugin version, keep the approval policy on `ask`, and re-verify `webbrain_connection` before trusting a scheduled job.

Two mechanical constraints worth knowing before you start. The extension holds exactly one outbound bridge socket — WebBrain Cloud on `17373`, MCP on `17374`, the LM Studio plugin on `17375` — so pointing it at the harness disconnects the other two. And a Compass subscription is tied to a device ID: reinstall the extension or start on a new machine and you are reattaching a paid plan, not signing in.

## Try it in ten minutes

```
npx @deepseek-ai/dsh web                          # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0   # 2. the bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key     # 3. the pairing key
# 4. Settings → Bridge → DeepSeek Harness → paste → Save & test
# 5. ask the harness: call mcp__webbrain__webbrain_connection
```

Then give it a real job in Ask mode — "extract my open invoices from the billing page as JSON and tell me which are overdue" — and watch where the time goes. If the harness is doing the thinking and the browser is doing the reading, the allowance is being spent on the only part that could not have been done on your own machine.

The full setup, the model configuration, the guardrails, and a troubleshooting table are in the new guide: [DeepSeek Harness with WebBrain](/docs/deepseek-harness/).

Tags: #WebBrain #DeepSeekHarness #Compass #MCP #BrowserAgent #OpenSource #DeveloperPreview

---
title: >
  Your Compass plan can now run a coding agent
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  WebBrain Companion can serve a Compass subscription to programs on your computer, so the plan that answers questions in your browser is now also the model behind DeepSeek Harness. One subscription, a browser agent and a coding agent.
excerpt: >
  A Compass subscription used to mean an assistant inside the browser. It now also means a model for the coding agent on your machine — same plan, same weekly allowance, two jobs.
titleTag: >
  Your Compass plan can now run a coding agent - WebBrain Blog
ogTitle: >
  Your Compass plan can now run a coding agent
ogDescription: >
  Companion serves Compass as an OpenAI-compatible model on 127.0.0.1, so DeepSeek Harness can code with the plan you already pay for. The browser integration still works, and it no longer has to pay for the thinking.
twitterTitle: >
  Compass plan, coding agent included
twitterDescription: >
  The same weekly allowance now covers your browser assistant and the agent on your machine. Here is what that changes, and what it does not.
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  A Compass subscription has meant one thing so far: an assistant inside your browser. The new Companion changes that. On a paid plan it can now serve Compass to programs on your computer as an ordinary OpenAI-compatible model, which means the plan you pay for can also be the model behind a coding agent. Same allowance, same plan, a second job.
---

That is the headline, and it is worth saying plainly because it changes what the subscription is for. Compass used to be bounded by the tab: useful while you browsed, idle the rest of the day. Serving it on loopback makes it the model for whatever you run locally — and the obvious thing to run locally is a coding agent.

## What actually changed

WebBrain Companion has always been a tray app that puts your subscriptions on a local address. Since this release it can do the same for Compass itself: open the panel on a paid plan, turn on **Serve WebBrain Compass to apps on this computer**, and `compass` and `compass-max` appear at `http://127.0.0.1:8327/v1` next to everything else. The switch is off by default, it listens on loopback only, network access has to stay off, and the service refuses free plans for this traffic, so it is a paid-plan feature rather than a setting anyone can flip.

Any OpenAI-compatible client on the machine can use it, not just this harness: OpenCode, Goose, Kilo Code, Aider and Pi take the same base URL and model name, and [the coding agents guide](/docs/coding-agents/) has the exact settings for each. DeepSeek Harness is one of them, and it is a coding agent first: it plans, edits files, runs commands and tests.

## One plan, two jobs

| Job | Who does it | What it spends |
| --- | --- | --- |
| Answering questions about the page you are on, reading forms, filling them | WebBrain extension, Compass | Your weekly allowance |
| Writing and changing code, running the suite, reading the repo | DeepSeek Harness, same plan | The same weekly allowance |

Before, a coding agent meant a second bill: an API key, a separate subscription, or a local model you had to size and install. Now the plan that already covers your browser covers the everyday coding work too, and the browser assistant keeps working while you do it. For anyone on the fence about the paid plan, that is the argument: the same money buys two surfaces instead of one.

DeepSeek Harness makes a good partner for this because it is small and honest about what it is. Everything in it is a plugin, including the model adapter, so pointing it at a local OpenAI-compatible endpoint is a settings change, not a fork. And its session log keeps every tool call inspectable, which matters when the model is on a metered plan.

## Be honest about the coding half

Two things are true at once. It is genuinely useful for a working day of small changes: scripts, a bug fix with a test, reading an unfamiliar repository, wiring two files together, a refactor you could describe in a paragraph. It is not a frontier coding model, and it will not carry a large multi-file change the way a dedicated coding subscription does. If most of your work looks like the second kind, keep the harness pointed at a stronger model and use Compass for what Compass is good at.

The allowance is also shared, not doubled. Paid Compass is metered by the week, and a coding agent re-sends its context on every turn, so a long session spends the same pot your browsing comes out of. Watch the meter in the panel; the extension's 402 is the service telling you the week is done, not a local guess.

Fair use still applies, and it is worded against unusually high-volume automated use. A person working with an agent all day is not the target; a fleet of them would be.

## The browser half is still the nicer trick

Serving Compass as a model is the new thing. The older integration is still the one people underestimate: a small plugin, `@webbrain/dsh-local`, registers WebBrain's MCP server as a local stdio tool set, so the same harness can drive the browser you are already signed into.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

Pair it once in **Settings → Bridge → DeepSeek Harness** with the key that `npx -y @webbrain/mcp-server@0.1.2 pairing-key` prints, then ask the harness to call `mcp__webbrain__webbrain_connection`. Six tools appear; none of them is a raw click, because the extension's permission gate and stop button stay in the loop. WebBrain runs the page work with Compass, the harness reads the result, and the two halves stop paying for the same page twice.

## Five habits that stretch the allowance

1. **Extract once, reason in the harness.** Ask for `webbrain_extract` with a schema, then compare and summarize in the harness. Re-running a browser pass for each follow-up is the expensive habit.
2. **Name the tab.** Pass `tab_id` so a run does not search, guess, and re-read the wrong page.
3. **Do not block on long jobs.** Start with `wait: false`, keep working, poll `webbrain_status`.
4. **Stop early.** `webbrain_abort` is cheaper than five more confused clicks.
5. **Answer the question yourself.** When a run returns `needs_user_input`, relay it and reply with `webbrain_respond`; the cheapest token is a human sentence.

## What is still rough

DeepSeek Harness is a developer preview and says so in capital letters: releases break compatibility, and its own safety document is blunt that it has not been audited. The wiring is what breaks after an upgrade, not the model — pin the plugin, keep the approval policy on `ask`, and re-check `webbrain_connection` before you trust a scheduled job.

The extension also holds exactly one outbound bridge socket: WebBrain Cloud on `17373`, MCP on `17374`, the LM Studio plugin on `17375`. Point it at the harness and the other two go quiet until you switch back. And a Compass subscription is tied to a device id, so reinstall the extension or move machines and you are reattaching a paid plan.

## Try it in ten minutes

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

Then ask the harness for something it needs both halves for: "read the open issues in my repo, reproduce the one about the export button, and write a failing test." The harness plans and codes with Compass, WebBrain reads the page with the same plan, and neither half pays a second bill to do it.

The full setup, the model options, the guardrails and a troubleshooting table are in the guide: [DeepSeek Harness with WebBrain](/docs/deepseek-harness/).

Tags: #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource

---
title: >
  WebBrain 50 is here: a vision-first browser agent for the new offline models
slug: webbrain-50
sortOrder: -500
date: 2026-12-14
readTime: 4 min read
description: >
  WebBrain 50 adapts our accessibility-tree, token-efficiency backend to the leap in small offline models. Vision-first mode is now on by default — screenshots speak and decision models run closer to the page — while we keep the accessibility tree for text-only models and lighter prompts for small and resource-constrained machines.
excerpt: >
  The offline LLM world changed fast over the last few months. WebBrain 50 meets it: vision-first is now the default, decision models are more involved and quicker, and the accessibility-tree backend stays for text-only models and modest hardware. Qwen 3.8 27B, Ternary Bonsai 2.5, LFM 2.5/3 and Nanbeige make a personal, private AI far more capable.
titleTag: >
  WebBrain 50 is here — vision-first, built for today's offline models
ogTitle: >
  WebBrain 50 is here: vision-first for the new offline models
ogDescription: >
  WebBrain 50 makes vision-first the default and retunes our token-efficient backend for the leap in small offline models — while keeping the accessibility tree for text-only models and lighter machines.
twitterTitle: >
  WebBrain 50 is here
twitterDescription: >
  Vision-first by default, tuned for the new class of small offline models. Accessibility tree stays for text-only and modest hardware. Free, open-source, in your browser.
keywords:
  - WebBrain
  - WebBrain 50
  - vision mode
  - local LLM
  - offline AI
  - Ternary Bonsai
  - LFM
  - Nanbeige
  - Qwen
  - accessibility tree
  - browser agent
  - open source
tags:
  - release
  - local LLM
  - vision
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 50 is out.** The offline LLM marketplace has changed a great deal over the last few months — models like **Qwen 3.8 27B**, **Ternary Bonsai 2.5**, **Inkling 2 Mini**, **LFM 2.5/3** and **Nanbeige 3.3 3B** have made "people's AI" far more capable than it was a year ago. So we retuned WebBrain's accessibility-tree, token-efficiency backend for that reality: **vision-first mode is now on by default.** Screenshots speak, decision models sit closer to the page, and the whole thing runs faster. We still keep the accessibility tree for text-only models and lighter prompts for small models and resource-constrained machines — and every day our own LingLoop 2, LFM 3 and Nanbeige push the ceiling higher.
---

## The offline model landscape moved

Twelve months ago, a genuinely useful browser agent had to lean on a cloud API. That assumption is gone. A wave of small, quantized, on-device models — Ternary Bonsai 2 Vision, Liquid AI's LFM 2.5 and the LFM 3 vision line, Michionlion's Nanbeige, the Qwen 3.8 family, and newer entrants like Inkling 2 Mini — now run in the browser on ordinary hardware. They see screenshots, they reason about a page, and they make the little decide-act-continue calls an agent needs thousands of times per task.

WebBrain was built around a different bet: an **accessibility-tree** backend engineered for **token efficiency**, because the models were small and every token cost you. That bet is still right — but the models got much stronger, and the fastest way to understand a modern, visual web page is often to look at it. So in 50, we adapted the backend to the new reality rather than the old constraint.

## Vision-first is now the default

The headline change: **vision-first mode is on by default.** Where WebBrain used to read the accessibility tree and reach for a screenshot only when it had to, it now treats the rendered page — the screenshot — as a first-class input. Screenshots speak. Layout, color, icons, canvas widgets, and everything a DOM tree flattens away become visible to the agent.

Because the decision models are now capable and cheap to run locally, they are **more involved**: they look, judge, and act with more context, and because that judgment happens on-device it is also **speedier**. There is no round-trip to a server between "what is on screen" and "what should I do next."

## We did not throw away the accessibility tree

Vision-first is the default, not the only mode. The accessibility-tree path is still there, and still the right tool in two places:

- **Text-only models.** If your chosen model cannot see, WebBrain reads the structured tree exactly as before.
- **Small and resource-constrained machines.** On lower-end hardware we drop to mid-tier prompts and lean on the tree, so the agent stays fast and light instead of forcing vision everywhere.

You can pin this in Settings: vision mode is `auto` by default (it turns on when a capable vision model is ready) and can be forced on or off.

## What's next, every day

The models are not standing still, and neither is our backend. Everyday builds push the on-device ceiling higher as **LingLoop 2**, **LFM 3** and **Nanbeige 3.3 3B** improve — better vision, better tool-calling, smaller footprints. WebBrain 50 is our bet that the personal, private, offline browser agent is no longer a compromise: it is the default.

WebBrain is free and open-source (GPL-3.0-or-later), works in Chrome, Edge and Firefox, needs no account, and runs on any model you like — including a local one. Update to 50 and watch it look.

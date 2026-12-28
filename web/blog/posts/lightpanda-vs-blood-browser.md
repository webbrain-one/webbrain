---
title: >
  Lightpanda vs Blood Browser: two from-scratch engines, compared
slug: lightpanda-vs-blood-browser
sortOrder: -1100
date: 2026-12-28
readTime: 4 min read
description: >
  Lightpanda and Blood Browser are both headless browsers written from scratch without Chromium. One never renders pixels; the other already paints pages in a 26 MB file. Here is how they compare, and how close each is to headful.
excerpt: >
  Two projects are rebuilding the browser from zero. Lightpanda runs JavaScript and builds the DOM but skips pixels entirely; Blood Browser already has a paint pipeline. That one architectural difference decides everything else.
titleTag: >
  Lightpanda vs Blood Browser: two from-scratch engines, compared - WebBrain Blog
ogTitle: >
  Lightpanda vs Blood Browser: two from-scratch engines, compared
ogDescription: >
  Lightpanda (Zig + V8, AGPL) and Blood Browser (Blood language, MIT) are both Chromium-free headless browsers. We compare the architecture, the vendor benchmarks, and the road to headful.
twitterTitle: >
  Lightpanda vs Blood Browser: two from-scratch engines, compared
twitterDescription: >
  One never renders pixels, the other already paints pages. How close are Lightpanda and Blood Browser to a headful browser?
keywords:
  - Lightpanda
  - Blood Browser
  - headless browser
  - Chromium alternative
  - web scraping
  - AI agents
  - browser engine
tags:
  - browsers
  - headless
  - ai-agents
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Two projects are rebuilding the browser from scratch, with no Chromium inside.** Lightpanda runs JavaScript and builds the DOM but never draws a pixel — it is, in its own words, "the first browser for machines, not humans." Blood Browser already paints pages into images, in a single 26 MB file. That one architectural difference decides everything else: the benchmark claims, the licenses, and how close each project is to becoming a browser you can actually see.
---

## Two engines, no Chromium

[Lightpanda](https://lightpanda.io/) is the established one. It is written in Zig, runs the latest stable V8, and is licensed AGPL-3.0. It came out of beta on 2 October 2026 — version 1.0 after two years and 10,000 commits, with 1.7M passing WPT subtests — and it now carries roughly 44k stars on GitHub with releases landing most weeks. Its pitch is blunt: JavaScript execution, DOM, Web APIs, and **no graphical rendering**. It is built to understand pages, not to show them.

[Blood Browser](https://bloodbrowser.context.dev/) is the newcomer from [Context.dev](https://www.context.dev/blog/introducing-blood-browser). It is written from scratch in the Blood language, licensed MIT, and still pre-alpha. "The whole engine is ours," the project says. "HTML, CSS, layout, text, painting and JavaScript are written in Blood. No other browser is linked, embedded or started." The entire browser — engine, command line, and service — ships as one 26 MB executable, and it speaks Playwright, Puppeteer, Selenium, and MCP out of the box.

|  | Lightpanda | Blood Browser |
| --- | --- | --- |
| Language | Zig | Blood |
| JavaScript engine | V8 (latest stable) | Custom, written in Blood |
| Chromium dependency | None | None |
| Rendering pipeline | None, by design | Full paint and rasterization |
| Screenshots | Not a goal | Rendered pages |
| Automation | CDP, Playwright, Puppeteer | Playwright, Puppeteer, Selenium, MCP |
| License | AGPL-3.0 | MIT |
| Maturity | v1.0 stable (Oct 2026) | Pre-alpha |
| GitHub stars | ~44k | ~3.4k |

## The architectural difference

The cleanest way to see it: Lightpanda stops where pixels would begin. It parses HTML, builds the DOM, executes JavaScript in V8, and implements the Web APIs scripts call — forms, Shadow DOM, IndexedDB, WebSockets, workers, fetch — but it skips layout and paint entirely. That is a scope decision, not a gap: the engine exists to hand you structured page state, quickly and cheaply.

Blood Browser goes the other way. It implements CSS layout, text, painting, and rasterization itself, so it can hand you a rendered screenshot of the whole page, with fonts, images, and SVG. It is an engine for producing pages as pictures — which is exactly the piece a visible browser needs stacked on top.

That difference is why the "headful" question gets such asymmetric answers.

## The numbers, with the salt they deserve

Both projects publish benchmarks, and — amusingly — both center on a **933-page crawl**. But they run it under different conditions, so read the ratios as directional, not head-to-head:

| 933-page crawl | Lightpanda | Blood Browser |
| --- | --- | --- |
| Test conditions | Over the network, AWS EC2 m5.large | Idle machine, no network |
| Crawl time | 5 s (vs 46 s for Chrome) | 3.8 s (vs 14 s for headless Chromium) |
| Peak memory | 123 MB (vs 2 GB for Chrome) | 28 MiB (vs 964 MiB for Chromium) |
| Claimed advantage | 9× faster, 16× less memory | ~3.7× faster, ~34× less memory |

These are self-reported numbers from different hardware and network conditions. They are not directly comparable, and we would not bet a production decision on the ratios. Blood also publishes a replayed 240-page test where it reports 23 pages/s against Chromium's 11 with scripts on, and 334 against 36 with scripts off. Two honest observations survive the salt: a full rendering engine inside 26 MB is genuinely impressive, and Lightpanda's V8 is the right tool when a workload is JavaScript-heavy — a custom engine, however good, starts a decade behind on that axis.

## How close to headful?

A headful browser needs a window, a pixel buffer to display, and input forwarding. Blood already produces the pixel buffer; the remaining work is presentation and event plumbing. Lightpanda would first have to build a rendering pipeline it deliberately does not have.

Rough engineering estimates — speculative, and not based on a source-code audit:

| Milestone | Blood Browser | Lightpanda |
| --- | --- | --- |
| Basic interactive window | 1–3 weeks | 2–6 months |
| Usable experimental desktop browser | 2–4 months | 6–18+ months |
| Chrome-level compatibility | Years | Years |

## Why would anyone want this?

The appeal is not nostalgia for non-Chromium browsers; it is the agent era. A browser that sips memory instead of gulping it makes hundreds of lightweight tabs plausible where dozens of Chromium tabs are the ceiling. A rendered page means a human can watch, interrupt, or take over what an agent is doing. A 26 MB engine is a distribution story Chromium cannot tell. And for teams tired of shipping "yet another Chromium wrapper," engine independence is a strategic option rather than a party trick.

The plausible near-term shape is a pairing, not a replacement: Chromium for compatibility, a lightweight from-scratch engine for agentic tasks, with the lightweight engine optionally going headful later.

## The caveats we would not skip

- The benchmarks are vendor-reported under different conditions. Treat the ratios as marketing-adjacent until an independent party reruns them on one machine.
- Blood Browser is pre-alpha, and its own docs say the TLS implementation is unaudited: "don't rely on it for secrets." No security audit exists yet, and pages that block automated browsers will block it.
- Lightpanda excludes visual output by design. That is a scope decision, but it means screenshot-first workflows are not its job.
- Neither plays audio or video, and neither is close to Chrome extension compatibility. "Headful" does not confer the security model, media stack, or complex-app support of a mature engine. Chrome-level parity is years away for both.
- The licenses pull in different directions: AGPL-3.0 (Lightpanda) can be a non-starter for embedded or commercial products, while MIT (Blood) is permissive by design.

## Bottom line

Lightpanda is the production-ready workhorse for DOM-and-JavaScript automation: stable, V8-powered, AGPL, and explicit that it is for machines, not humans. Blood Browser is the audacious early bet: a full rendering engine in 26 MB, MIT-licensed, pre-alpha and unaudited. If you need pixels today, only one of them can give them to you — and if the question is "how close to a real, visible browser," Blood is the one that already has the paint pipeline in place. We will be watching both.

*If you are evaluating browsers for agent workloads, our [600 browser-agent tests](/blog/hy4-mimo-v26-lfm25-browser-agent-benchmark) and the [agent security model](/blog/agent-security-model) are related reading.*
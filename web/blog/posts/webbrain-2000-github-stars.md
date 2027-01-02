---
title: >
  WebBrain Approaches 2,000 GitHub Stars: Nine Months Of An Open-Source AI Browser Agent
slug: webbrain-2000-github-stars
sortOrder: -1300
date: 2026-12-29
readTime: 4 min read
description: >
  The webbrain-one/webbrain monorepo is closing in on 2,000 GitHub stars nine months after its April 2026 creation. Here is what the repository actually contains, what the growth looked like in numbers, and what a star count honestly does and does not measure.
excerpt: >
  Approaching 2,000 stars, 284 forks and 74 contributors in under nine months: a look at the numbers behind an open-source AI browser agent, the release cadence that produced them, and the caveats every milestone post should carry.
titleTag: >
  WebBrain Approaches 2,000 GitHub Stars - WebBrain Blog
ogTitle: >
  WebBrain Approaches 2,000 GitHub Stars: Nine Months Of An Open-Source AI Browser Agent
ogDescription: >
  1,966 stars, 284 forks, 74 contributors and roughly 9,600 commits since April 2026. What the milestone says about open-source browser agents — and what it hides.
twitterTitle: >
  Nine Months, 74 Contributors, Nearly 2,000 Stars
twitterDescription: >
  An open-source AI browser agent is closing in on 2,000 GitHub stars. The numbers behind the milestone, and what stars actually measure.
keywords:
  - WebBrain
  - GitHub stars
  - open-source AI browser
  - browser agent
  - Chrome extension
  - Firefox extension
  - Murshid
  - open-source milestone
  - AI browser agent
tags:
  - webbrain
  - github
  - open-source
  - community
  - ai-agents
  - browsers
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **The star counter on [webbrain-one/webbrain](https://github.com/webbrain-one/webbrain) is knocking on 2,000.** The repository was created in April 2026; by the end of December it counts 1,966 stars — which GitHub renders as a rounded 2k — alongside 284 forks, 74 contributors and roughly 9,600 commits. Milestones are worth marking, but the more interesting story is the shape underneath the number: a monorepo that grew from a browser extension into a full open-source browser stack, and a public record of benchmarks that made the growth reviewable rather than rhetorical.
---

## What the milestone measures

A star is the cheapest way to signal interest in a repository, so it is worth stating exactly what the current snapshot contains before drawing any conclusion from it:

| Metric | Snapshot (late December 2026) |
|---|---|
| Stars | 1,966 (displayed as 2k on GitHub) |
| Forks | 284 |
| Contributors | 74 |
| Commits | ~9,600 |
| Published releases | 30 |
| Open issues | 6 |
| Repository created | 6 April 2026 |

A little under 2,000 stars in nine months averages out to more than 200 stars per month. That average matters more than the headline number: a repository that collected its stars in one launch-week spike looks identical on a star counter but behaves very differently six months later. Sustained accumulation suggests the repository keeps getting revisited — through new releases, new benchmark posts and the second project now sharing the monorepo.

## What the repository actually is

`webbrain-one/webbrain` describes itself, accurately, as an open-source AI browser agent for Chrome and Firefox, maintained as a monorepo. The extension runs inside an ordinary browser: ask questions about the page you are on, act on it through the agent's mode system, and let approved background research happen without hijacking your tabs. The agent can run against cloud models or small local ones, and the security model for what an agent is allowed to do on a page is documented openly in [Agent Security Model](/blog/agent-security-model) and [Open-Weight AI Browser Agents](/blog/open-weight-ai-browser-agents).

Two facts give the star count more weight than a typical extension repository carries. First, licensing: since version 33 the project is GPL-3.0-or-later, a deliberate copyleft choice documented in [Why WebBrain 3.3 Is GPL](/blog/why-webbrain-33-is-gpl). Second, scope: at the time of this milestone the monorepo also contained [Murshid](https://murshid.one/), an AI-native browser whose 0.2.1 release pairs Chromium with the from-scratch Blood Browser engine — the dual-engine design is covered in [View with Blood](/blog/murshid-view-with-blood). One repository, two related products, one shared star budget at the time. **Update (January 2027):** Murshid’s source is now maintained in its own [browser repository](https://github.com/murshid-one/browser).

## What filled the nine months

The cadence behind the number is visible from the repository itself. Thirty published releases in nine months works out to roughly one every nine days, and the stable line currently sits at WebBrain 58.1.0 — a project that treats versioned releases as the default, not an event.

The other engine of attention is the public benchmark record. The blog carries 109 English-language posts, dominated by planner and vision model benchmarks run against the agent's own tool-calling and browser-task workloads — compact models, quantized checkpoints, vision encoders, budget GPUs. That corpus does something a roadmap cannot: it lets anyone inspect the evidence behind decisions like which local model becomes the default planner, and it gives other builders a reproducible method instead of a claim. The honest framing of those results, including the project's own failures, is the style described in [The Biggest Challenge Of Developing WebBrain](/blog/biggest-challenge-of-developing-webbrain).

Contributor count tells a similar story. Seventy-four contributors with only six open issues open suggests active triage rather than neglected backlog — issues get resolved, not parked.

## Honest caveats

Every milestone post should be read with the numbers' limits in mind, and these are real ones:

- **Stars measure interest, not usage.** They are not installs, not daily users, and not retention. Browser-store install counts and active-user figures are not published by the repository at the same granularity, so a star counter is the only growth number anyone outside can verify — and it is the weakest kind of engagement signal.
- **The monorepo blurs attribution.** Interest in the browser extension and interest in the Murshid browser project now feed the same star count. Neither number is separable from the other, so claims like "the extension has 2,000 supporters" would be wrong.
- **Snapshots drift.** Counts move daily; the figures above are a late-December 2026 reading, and rounding (1,966 shown as 2k) makes the milestone itself slightly fuzzy. "Approaching 2,000" is more honest than "crossed 2,000."
- **A low open-issue count cuts both ways.** Fast triage is healthy, but it can also mean issues get closed faster than they get filed, including by the maintainers themselves.

## Bottom line

Approaching 2,000 GitHub stars in nine months is a meaningful signal for an open-source AI browser agent — but the signal worth trusting is underneath it: a release every nine days, 74 contributors, ~9,600 commits, and 109 published benchmark posts that let outsiders check the project's claims. Stars are the headline; cadence and evidence are the substance. If the next nine months keep the cadence, the next milestone will take care of itself.

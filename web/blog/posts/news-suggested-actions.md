---
title: >
  Read past the headline: suggested actions for news articles
slug: news-suggested-actions
sortOrder: -309
date: 2026-12-14
readTime: 4 min read
description: >
  Open a news article on the NYT, Guardian, BBC, Reuters, AP and other major outlets and WebBrain's side panel now offers one-click actions: trace the story to its primary source, check who funded or owns it, and summarize it while separating sourced claims from unsupported ones.
excerpt: >
  WebBrain's suggested-action pills now cover a news/research vertical. On an article you get Trace this story to its source, Who funded or owns this, and Summarize & flag unverified claims — read-only, not a formal fact-check, and it never touches the page.
titleTag: >
  Suggested actions for news articles: sources, funding, and claims — WebBrain Blog
ogTitle: >
  WebBrain reads news critically: sources, funding, unverified claims
ogDescription: >
  One-click story-to-source tracing, funding and ownership checks, and claim-by-claim summaries on major news outlets — read-only, in Chrome and Firefox.
twitterTitle: >
  WebBrain now reads news past the headline
twitterDescription: >
  NYT, Guardian, BBC, Reuters, AP and more now get one-click trace-to-source, funding/ownership, and claim-flagging actions. Read-only. Chrome and Firefox.
keywords:
  - WebBrain
  - news
  - media literacy
  - primary source
  - fact check
  - ownership
  - NYT
  - Guardian
  - BBC
  - Reuters
  - browser agent
  - Chrome extension
tags:
  - news
  - media
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **The tenth slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is for reading news critically.** Open an article on the New York Times, Washington Post, Guardian, BBC, CNN, AP, Reuters, Bloomberg, Politico, Axios, NPR, Al Jazeera, The Atlantic, The Economist or ProPublica and the side panel offers **Trace this story to its source** — it finds the study, filing, dataset or press release the story rests on and checks the article against it — **Who funded or owns this** (sponsorship, disclosures and outlet ownership), and **Summarize & flag unverified claims**, marking each key claim as sourced or unsupported. Home and section pages are ignored, and nothing is a formal fact-check: WebBrain surfaces where a claim is not sourced rather than ruling on it.
---

## The same pattern, on the news cycle

News is where "what does this actually rest on?" matters most and the source is usually one click away — buried in a hyperlink, a study name, or a press release. Detection is a curated list of major outlets plus an article-path check, and every action reads the open article and uses `research_url` to reach the primary source. There is no reliable JSON API for "is this sourced," so it is deliberately page-driven.

## What you get

- **Trace this story to its source** reads the article, pulls out what it relies on, and researches the underlying study, filing, dataset or official document — then reports the original source with a link and notes whether the article's framing matches it, flagging strong claims with no source.
- **Who funded or owns this** surfaces funding, sponsorship, disclosure and conflict-of-interest statements and researches the outlet's ownership, so you can see whether it is news, opinion or sponsored, and who is behind it.
- **Summarize & flag unverified claims** gives a neutral summary, then lists the key claims and marks each as sourced (with what it cites) or unsupported, and notes loaded language or missing context without editorializing.

## Not a fact-check, and it says so

These actions do not hand you a verdict. They show you what is sourced and what is not, and where the primary source is, so you can judge for yourself. Section, column, topic and author landing pages get no news actions — only article pages do — and a non-outlet host is left alone.

## Read-only

Everything runs in Ask mode and never clicks, comments, or changes the page.

## Availability

Chrome and Firefox, in WebBrain 50.10.1 and later. This is the news slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335); the scientific, programmer, student, legal, medical, finance, patents, jobs and real-estate slices shipped before it, and travel and support are planned next on the same pattern.

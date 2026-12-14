---
title: >
  WebBrain reads patents: suggested actions for Google Patents, Espacenet, and the USPTO
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Open a patent on Google Patents, Espacenet, FreePatentsOnline or the USPTO and WebBrain's side panel now offers one-click patent actions: summarize the patent, find prior art and similar patents, and extract the claims and legal status.
excerpt: >
  WebBrain's suggested-action pills now cover a patents vertical. One click summarizes a patent with its identifiers, parties, dates and independent claims, searches Espacenet and Google Patents for prior art, or lists the claims and the legal status the page shows — all read-only, with a not-a-legal-opinion disclaimer.
titleTag: >
  Suggested actions for patents: Google Patents, Espacenet, USPTO — WebBrain Blog
ogTitle: >
  WebBrain reads patents: summary, prior art, claims and status
ogDescription: >
  One-click patent summaries, prior-art searches across Espacenet and Google Patents, and claims/legal-status extraction — read-only, in Chrome and Firefox.
twitterTitle: >
  WebBrain now reads patents
twitterDescription: >
  Google Patents, Espacenet and USPTO pages now get one-click summarize, prior-art and claims/status actions. Read-only. Chrome and Firefox.
keywords:
  - WebBrain
  - patent
  - Google Patents
  - Espacenet
  - USPTO
  - prior art
  - claims
  - FreePatentsOnline
  - browser agent
  - Chrome extension
tags:
  - Google Patents
  - Espacenet
  - USPTO
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **The seventh slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is for patents.** Open a patent on Google Patents, Espacenet, FreePatentsOnline or the USPTO and the side panel offers **Summarize this patent** (identifiers, assignee and inventors, dates, technical field, the problem it solves, and a plain-language read of the independent claims), **Find prior art & similar patents** (a rendered search of Espacenet and Google Patents), and **Extract claims & legal status** (the independent claims verbatim plus the status the page reports). Everything is read-only: WebBrain never files or edits anything, and each summary says plainly that it is not a legal opinion on scope or validity.
---

## The same pattern, on the densest documents of all

Patents are the ultimate "read this wall of text for me" page: a front page of identifiers and dates, then a claims section written in legalese, then a specification. The detection is URL-shaped — the patent databases and the USPTO — and the actions read the open page and, for prior art, use the browser's rendered patent search rather than a fragile JSON API.

## What you get

- **Summarize this patent** reports the title, publication and application numbers, assignee and inventors, filing and priority dates, the technical field, the problem, and a plain-language summary of the independent claims, quoting the claim numbers it relies on. A patent PDF goes through the same `read_pdf` path as paper and label PDFs.
- **Find prior art & similar patents** pulls the title, classification and claims, then searches Espacenet and Google Patents and groups earlier or related documents with publication numbers and links — labeled as a starting search, not a formal prior-art opinion.
- **Extract claims & legal status** reproduces the independent claims in full, summarizes the dependent ones, and reports the status the page shows (active, expired, abandoned, pending) with family and maintenance events, noting it was not independently verified.

## Read-only, and honest about limits

Patent scope and validity are legal questions, so every action disclaims being a legal opinion and says which status the page reflects rather than asserting the register is current. Nothing files, pays a fee, or edits a record. Search roots (`patents.google.com/`) and lookalike hosts get no patent actions.

## Availability

Chrome and Firefox, in WebBrain 50.10.1 and later. This is the patents slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335); the scientific, programmer, student, legal, medical and finance slices shipped before it, and the jobs, real-estate, news, travel and support slices are planned next on the same pattern.

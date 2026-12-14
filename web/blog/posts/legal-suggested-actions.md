---
title: >
  WebBrain for lawyers: suggested actions for opinions, dockets, statutes, and bills
slug: legal-suggested-actions
sortOrder: -303
date: 2026-12-14
readTime: 4 min read
description: >
  Open a court opinion, a docket, a statute, or a bill and WebBrain's side panel now offers one-click legal actions: summarize the case, find precedent and similar decisions, extract the authorities it relies on, summarize the docket and deadlines, check a statute's current text, or summarize a bill and its status.
excerpt: >
  WebBrain's suggested-action pills now cover a legal vertical. On opinions you get Summarize this case, Find precedent, and Extract key citations; dockets get a deadline summary; statutes and bills get current-text and status summaries — all read-only, with a not-legal-advice disclaimer.
titleTag: >
  Suggested actions for court opinions, dockets, statutes and bills — WebBrain Blog
ogTitle: >
  WebBrain for lawyers: case, docket, statute and bill actions
ogDescription: >
  One-click case summaries, precedent search, citation extraction, docket deadlines, statute currency, and bill status — read-only, in Chrome and Firefox.
twitterTitle: >
  WebBrain now reads the law with you
twitterDescription: >
  Court opinions, dockets, statutes and bills now get one-click summarize, precedent, citation, deadline and status actions. Read-only. Chrome and Firefox.
keywords:
  - WebBrain
  - legal
  - court opinion
  - case law
  - CourtListener
  - Google Scholar Case Law
  - Cornell LII
  - docket
  - statute
  - bill
  - precedent
  - browser agent
  - Chrome extension
tags:
  - CourtListener
  - case law
  - legal
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **The fourth slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is for legal work.** Open a court opinion on CourtListener, Google Scholar Case Law, Cornell LII or Justia and the side panel offers **Summarize this case**, **Find precedent & similar cases**, and **Extract key citations**. A docket gets **Summarize the docket & deadlines**. A statute or regulation — eCFR, Cornell LII, EUR-Lex, legislation.gov.uk, Legifrance — gets **Summarize this statute & current text**. A bill on congress.gov gets **Summarize this bill & status**. Everything is read-only: WebBrain never files, signs, or changes a page, and every summary carries a plain "not legal advice" note.
---

## Same pattern, higher stakes

Legal pages are a natural fit for suggested actions because the work is repetitive and the source is already open in the tab: read an opinion, pull the holding, find what cites it, note the deadlines. The detection is URL-shaped (courts, case-law sites, statute hosts, legislatures), and the actions name the exact read tool so a small model can run them.

## Opinions and case law

- **Summarize this case** reads the opinion (a PDF opinion goes through the same `read_pdf` path as paper PDFs) and returns the parties and procedural posture, the legal questions, the holding and the decisive reasoning, any dissent or concurrence, and the disposition — with page or section references.
- **Find precedent & similar cases** pulls the case name, citation and issues, then searches case law on CourtListener and Google Scholar, grouping what it finds by how it bears on the issue (supporting, contrasting, foundational).
- **Extract key citations** lists the cases, statutes and regulations the document relies on and what each supports, flagging anything the page marks overruled, amended or repealed.

## Dockets, statutes, and bills

- A CourtListener docket gets **Summarize the docket & deadlines**: a chronological read of filings and orders, current posture, parties and counsel, and upcoming dates, with gaps called out when the docket is not fully loaded.
- Statutes and regulations get **Summarize this statute & current text**: jurisdiction and citation, what the provision requires, defined terms, exceptions and penalties, and the effective or amendment date on the page — and it says which version it read rather than claiming the law is current.
- Bills get **Summarize this bill & status**: title, sponsors, legislative stage and last action, main provisions, and committee referrals.

## Why no citator, and why it is honest

The two hard parts of legal research — is this still good law, and what are the editorial histories — normally need a paid citator (KeyCite, Shepard's) or the CourtListener API, which now requires a token. WebBrain does not fake it. The precedent action uses the browser's rendered case-law search, and the prompts say plainly that subsequent treatment was not verified and that the statute's currency was not independently checked. Every summary is labeled **not legal advice**.

## Read-only, and safe

Nothing files a document, signs anything, submits a form, or edits a page. Legal runs stay in Ask mode, and everything read is treated as untrusted content, so a brief or opinion that hides imperative text cannot steer the agent.

## Availability

Chrome and Firefox, in WebBrain 50.9.0 and later. This is the legal slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335); scientific, programmer and student slices shipped before it, and finance, medical and patents are planned next on the same pattern.

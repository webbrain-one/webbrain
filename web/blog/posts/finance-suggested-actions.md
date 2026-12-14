---
title: >
  WebBrain reads your filings: suggested actions for SEC EDGAR and market pages
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  Open a 10-K on SEC EDGAR or a stock quote page and WebBrain's side panel now offers one-click finance actions: summarize the filing, pull key financials and risk factors, compare with the prior filing via EDGAR's data API, and summarize a company's financials and what is moving the stock.
excerpt: >
  WebBrain's suggested-action pills now cover a finance vertical. On EDGAR filings you get Summarize this filing, Key financials & risk factors, and Compare with prior filing; on quote pages you get a company financials summary and a "what is moving it" breakdown — all read-only, with a not-investment-advice disclaimer.
titleTag: >
  Suggested actions for SEC filings and market quotes — WebBrain Blog
ogTitle: >
  WebBrain reads your filings: EDGAR and market suggested actions
ogDescription: >
  One-click filing summaries, key financials and risk factors, prior-period comparison via data.sec.gov, and company/quote summaries — read-only, in Chrome and Firefox.
twitterTitle: >
  WebBrain now reads your SEC filings
twitterDescription: >
  Open a 10-K or a quote page and get one-click filing summaries, financials and risk factors, prior-year comparison, and "what's moving it." Read-only. Chrome and Firefox.
keywords:
  - WebBrain
  - SEC EDGAR
  - 10-K
  - 10-Q
  - filing
  - risk factors
  - stock
  - quote
  - Yahoo Finance
  - Nasdaq
  - data.sec.gov
  - browser agent
  - Chrome extension
tags:
  - SEC EDGAR
  - finance
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **The fifth slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is for finance.** Open a 10-K, 10-Q or 8-K on SEC EDGAR and the side panel offers **Summarize this filing**, **Key financials & risk factors**, and — when the filing URL carries a CIK — **Compare with prior filing**, which pulls the company's filing history from EDGAR's free `data.sec.gov` API and reads the matching prior-period document. Open a stock quote on Yahoo Finance, Nasdaq, MarketWatch, Google Finance or a WSJ/Bloomberg/Reuters/FT quote page and you get **Summarize this company's financials** and **Recent filings & what is moving it**. Everything is read-only: WebBrain never trades, and every summary says plainly that it is not investment advice.
---

## The same pattern, on documents that matter to money

Filings and quote pages are dense, structured, and already open in the tab — exactly the shape suggested actions are for. Detection is URL-shaped: EDGAR document and browse pages, and market/quote hosts. The actions name the exact read tool and, where a free JSON API is reliable, the exact endpoint.

## EDGAR filings

- **Summarize this filing** reads the document (an HTML filing through `read_page`, a filing PDF through the `read_pdf` redirect) and returns the filer, form type and period, the material business and financial developments, the key figures, and the risk factors and legal proceedings — with section references.
- **Key financials & risk factors** lists revenue, net income, cash and debt, segment results and guidance as stated, then summarizes the principal risks in plain terms, with the period and units on every figure.
- **Compare with prior filing** (only when the filing URL exposes a CIK) calls `data.sec.gov/submissions/CIK##########.json` to find the same form type for the prior period and reports the year-over-year changes and any new or dropped risks.

## Quote and market pages

- **Summarize this company's financials** reads the quote page and maps the ticker to a CIK via EDGAR's `company_tickers.json`, then pulls the latest filings, and reports the business, revenue and profit trend, the valuation figures on the page, and the most recent material filings.
- **Recent filings & what is moving it** reads the price move and news on the page and searches recent news and SEC filings, then lays out the dated catalysts and says what it could not confirm.

A general news *article* on a finance-news host is deliberately not treated as a quote page — only market-data and quote routes get those actions.

## Read-only, and honest

Nothing trades, places an order, or changes a page. EDGAR's data API wants a User-Agent with a contact, which the prompts set. And every summary is labeled **not investment advice**, with figures tied to the section they came from, so you can verify before you act.

## Availability

Chrome and Firefox, in WebBrain 50.9.0 and later. This is the finance slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335); the scientific, programmer, student and legal slices shipped before it, and medical and patents are planned next on the same pattern.

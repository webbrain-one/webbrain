---
title: >
  View with Blood: Murshid Runs a Second Browser Engine Live Beside Your Tabs
slug: murshid-view-with-blood
sortOrder: -1200
date: 2026-12-29
readTime: 6 min read
description: >
  Murshid 0.2.0 pairs Chromium with Blood Browser, the from-scratch engine, inside one app: View with Blood re-renders your current page in a live Blood window that can borrow your Chromium session, and WebBrain uses the same engine to research approved pages in the background.
excerpt: >
  A dual-engine browser now lets you re-open any Chromium tab as a live Blood Browser window — clicking, typing and scrolling on an engine written from scratch, with a carefully scoped copy of your session. Here is how View with Blood works, what it shares, and where the experiment honestly stops.
titleTag: >
  View with Blood: Murshid's Dual-Engine Browser - WebBrain Blog
ogTitle: >
  View with Blood: Murshid Runs a Second Browser Engine Live Beside Your Tabs
ogDescription: >
  Murshid 0.2.0 browses with Chromium or Blood Browser. View with Blood opens the current page in a live Blood window with scoped session sharing, and WebBrain reads approved pages through Blood in the background.
twitterTitle: >
  A Second Browser Engine, Live Beside Your Tabs
twitterDescription: >
  Murshid 0.2.0 opens any Chromium tab as a live Blood Browser window — with scoped session sharing and background research. How it works, and what it costs.
keywords:
  - Murshid
  - Blood Browser
  - dual-engine browser
  - Chromium
  - browser engine
  - session sharing
  - localStorage
  - IndexedDB
  - background research
  - AI browser
  - open source browser
tags:
  - browsers
  - webbrain
  - ai-agents
  - headless
  - privacy
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Murshid 0.2.0 ships two browser engines in one app.** Chromium carries your everyday tabs; Blood Browser — the from-scratch engine that paints pages in a single 26 MB file — can now open the page you are already looking at as a separate, live window. One click on **View with Blood** re-renders the current tab on a second engine, and in background mode the same engine reads pages for WebBrain without ever opening a tab. The interesting engineering is not the second engine itself; it is the deliberately narrow bridge that lets it borrow your session.
---

## The dual-engine idea

[Murshid](https://murshid.one/) is an AI-native browser built around [WebBrain](https://webbrain.one/), released under GPL-3.0-or-later. Its structural bet is that one browser should speak two engines: Chromium where compatibility matters, and [Blood Browser](https://bloodbrowser.context.dev/) where speed, smallness and machine-readable pages matter. If you have followed the from-scratch engine race before, Blood is the project covered in [Lightpanda vs Blood Browser](/blog/lightpanda-vs-blood-browser) — written entirely in the Blood language, MIT-licensed, with its own CSS layout, painting and JavaScript pipeline, and no Chromium anywhere inside.

Until 0.2.0, that second engine mostly lived behind the scenes. WebBrain uses Blood for background research: approved public pages are fetched and parsed without ever appearing as a tab you browse. What is new is that Blood is now a *window you can browse in*. Click **Blood** in the address bar, right-click a page and choose **View with Blood**, or start a **New Blood window** from the browser menu. The page opens in a separate Blood window where you follow links, type into fields, scroll and submit forms — on the second engine, with Back, Forward, Reload and Stop. No model is involved and no AI is required; this is plain browsing on a different engine.

## How View with Blood works

The flow is simple, and most of the subtlety is in what happens to your session.

1. You are signed in to a trusted public HTTPS site in a regular Chromium tab. You invoke **View with Blood**.
2. Chromium performs the network requests for the main document and first-party resources using your profile's cookies — including HttpOnly cookies — and Blood renders the responses, runs the scripts and handles your input. Your cookie jar itself is never exported to Blood; Chromium stays the one making authenticated requests.
3. A **Chromium** label beside the Blood address means this window can use that site's Chromium session. It is a label about access, not a guarantee: the site decides whether it considers you signed in.
4. Clicking **Chromium** reloads the same window as a **Guest** — a fresh Blood process with no borrowed state. A brand-new Blood window always starts as a guest. Leaving the origin — including moving to a different subdomain — ends Chromium access, and returning to the original site leaves you in guest mode until you reconnect.

So the bridge is scoped to exactly one HTTPS origin, for exactly one window. Closing the Blood window discards whatever access it had.

## What the shared session actually covers

This is where the design gets careful. A Blood window opened from your tab receives a defined set of stores, and each one behaves differently:

| Store | What Blood gets | Where changes go |
| --- | --- | --- |
| Cookies | Applied by Chromium to same-origin requests (incl. HttpOnly) | Chromium's own cookie handling |
| `localStorage` | A full copy of the origin's storage before the first script runs | Synced both ways while connected — renewals, removals and clears included |
| `sessionStorage` | A copy from that specific tab (tabs over 4,096 entries are skipped) | Stays in the Blood window |
| IndexedDB | Small JSON-compatible databases rebuilt with versions, stores, indexes and next auto-increment keys | Stays in the Blood window |

The IndexedDB copy has explicit budget limits — Murshid examines up to 16 databases within a combined 1,024-record, 2 MiB envelope — and skips a database whole when its next auto-increment key cannot be verified or it holds unsupported values like files or binary blobs, rather than risk reusing deleted identifiers. That is a deliberately conservative choice: losing a database copy is annoying, corrupting an app's local state is worse.

Just as important is what is *not* shared. Saved passwords and extensions never cross the bridge. Iframes and third-party origins use Blood's own network, so sites that rely on cross-site authentication or device-bound credentials may still demand sign-in. File uploads are unsupported through the shared session, request bodies are capped at 2 MiB and responses at 8 MiB. And signing out in either engine can sign you out of both — a shared session is genuinely shared, not a sandboxed illusion of one.

## Blood as the background reader

The same engine also does the quiet job. In **Settings → Background research**, you add trusted HTTPS sites; WebBrain then reads approved public pages through Blood without opening tabs. **Use Chromium session** is a separate per-site switch — only sites you explicitly flip get cookie-backed reads, and even then only first-party requests on that site use it. Technically: Chromium requests the document, Blood renders the returned HTML offline. Through the local MCP server, `research_read` always runs in guest mode, so external agents never inherit a logged-in session by accident.

One caveat belongs in plain sight: background research with **Use Chromium session** enabled on a logged-in site means private page content can reach your model as part of the answer. The feature is useful precisely because it reads what you are signed in to see, and that same property is the risk.

There is also a third, much simpler mode: **Tab snapshot** shows a read-only local copy of the original Chromium page — no second request, no scripts, no controls, no embedded frames — for comparing what the live page rendered against what the engine parsed.

## Availability, and the honest caveats

Murshid 0.2.0 includes Blood Browser in the Mac installer for Apple Silicon on macOS 15 or later, and in the Linux x64 packages, where Blood runs through Bubblewrap. Windows, Intel Macs and older supported macOS versions use Chromium only. Linux arm64 users can run from source. Blood needs a regular, persistent profile — private windows and temporary profiles have no Blood access. The browser's new privacy levels (Standard, Enhanced, Strict) govern the Chromium session only; Blood keeps its own permissions and networking.

The biggest caveat is the state of the engine itself. Blood Browser is pre-alpha, and Murshid labels it experimental in the same breath as the feature. Expect sites, video, downloads, pop-ups and browser dialogs to sometimes behave differently than in Chromium. The feature copy says "use trusted public HTTPS pages" not as boilerplate but as real guidance: a shared `localStorage` copy can contain sign-in tokens and drafts, site scripts can read and change it, and a form submission in the Blood window can have real consequences on your account. The dual engine is worth trying on the sites you know, not on the ones you log into blindly.

## Bottom line

Two engines in one browser used to mean "two browsers you switch between." Murshid's View with Blood compresses that into one workflow: your identity and network stay in Chromium, your rendering and research run on a 26 MB from-scratch engine, and the bridge between them is one origin wide, budgeted, and revocable by clicking **Chromium**. As a daily driver for everything, Blood is not ready — it says so itself. As a way to let a second engine handle the pages an agent needs to read, in the background or in a window you can actually watch, this is the most practical shape the Chromium-alternative project has taken yet.

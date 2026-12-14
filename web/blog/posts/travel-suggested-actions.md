---
title: >
  WebBrain plans the trip: suggested actions for flights, hotels, and itineraries
slug: travel-suggested-actions
sortOrder: -310
date: 2026-12-14
readTime: 4 min read
description: >
  Open a flight, hotel, or rental on Booking.com, Expedia, Kayak, Skyscanner, Airbnb or Google Travel and WebBrain's side panel now offers one-click travel actions: summarize the option and its fees, explain fare and cancellation rules, compare with alternatives, or summarize a confirmation and its deadlines.
excerpt: >
  WebBrain's suggested-action pills now cover a travel vertical. On a flight or hotel you get Summarize this option, Explain fare & cancellation rules, and Compare with alternatives; on a confirmation you get a full itinerary summary and the key deadlines — all read-only, and it never books or pays.
titleTag: >
  Suggested actions for flights, hotels, and itineraries — WebBrain Blog
ogTitle: >
  WebBrain reads your trip: options, fare rules, comparables, itineraries
ogDescription: >
  One-click travel option summaries, fare and cancellation explainers, comparable searches, and itinerary/deadline summaries across Booking, Expedia, Kayak, Airbnb and more — read-only, in Chrome and Firefox.
twitterTitle: >
  WebBrain now plans the trip
twitterDescription: >
  Booking, Expedia, Kayak, Skyscanner, Airbnb and Google Travel now get one-click summarize, fare-rule, compare and itinerary actions. Read-only. Chrome and Firefox.
keywords:
  - WebBrain
  - travel
  - Booking.com
  - Expedia
  - Kayak
  - Skyscanner
  - Airbnb
  - flight
  - hotel
  - cancellation
  - itinerary
  - browser agent
  - Chrome extension
tags:
  - travel
  - Booking.com
  - Airbnb
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **The eleventh slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is for travel.** Open a flight, hotel or rental on Booking.com, Expedia, Kayak, Skyscanner, Airbnb, Hotels.com, TripAdvisor, Priceline, Agoda or Google Travel and the side panel offers **Summarize this option** (price and what it covers, dates, route or location, room or seat type, and the fees that get added at checkout), **Explain fare & cancellation rules** (change and cancel deadlines and fees, refundability, baggage, deposits), and **Compare with alternatives** (a rendered comparable search for the same dates). On a confirmation or itinerary page you get **Summarize this itinerary** and **Key details & deadlines**. Everything is read-only: WebBrain never books, pays, or touches your payment details, and it flags that prices shown can change.
---

## The same pattern, on the checkout maze

Travel sites are where the sticker price and the real price diverge, and where the cancellation fine print decides the trip. They are also heavily bot-gated to a plain fetch, so every action reads the open tab with `read_page` and uses `research_url` for comparables — no JSON API. Detection separates a single option, a search list, and a confirmation page.

## An option

- **Summarize this option** reports the price and currency and what it covers, the dates or times, route or location, layovers or check-in details, room or seat type, any review score, and the included versus paid extras — baggage, taxes, resort fees — quoting the page and noting the price may change.
- **Explain fare & cancellation rules** pulls the change and cancellation deadlines and fees, refundability, no-show rules, baggage and deposit terms, and check-in times, quoting the exact policy wording and flagging anything non-obvious.
- **Compare with alternatives** searches the same site for comparable options on your dates and weighs total price, timing, location and flexibility, recommending the best value with the tradeoffs.

## A confirmation

On a booking confirmation or itinerary, **Summarize this itinerary** lists each leg or stay with dates, times, confirmation numbers and totals, and **Key details & deadlines** surfaces check-in and boarding times, cancellation and change deadlines, payment due dates, and any documents or actions required.

## Read-only, and it won't book

Nothing here books, pays, or enters a card — the moment an agent clicks "reserve" is the moment you did not intend. Prices are labeled as shown and subject to change, and portal roots and lookalike hosts get no travel actions.

## Availability

Chrome and Firefox, in WebBrain 50.10.1 and later. This is the travel slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335); the scientific, programmer, student, legal, medical, finance, patents, jobs, real-estate and news slices shipped before it, and support is planned next on the same pattern.

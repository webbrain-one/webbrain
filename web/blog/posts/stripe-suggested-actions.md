---
title: >
  WebBrain is now a Stripe co-pilot: churn, coupons, prices and dunning
slug: stripe-suggested-actions
sortOrder: -510
date: 2026-12-14
readTime: 5 min read
description: >
  Open the Stripe dashboard and WebBrain's side panel now suggests concrete, high-leverage billing actions for the view you are on: optimize settings to reduce churn, find churned-customer emails, add a product or coupon, update an immutable price, draft a dunning email in a loose or strict tone, and follow up on overdue invoices — read-only for drafting, approval-gated for changes.
excerpt: >
  WebBrain's suggested actions now cover Stripe. Instead of generic email drafts, it acts as a co-pilot for billing: churn optimization, win-back lists, product and coupon creation, immutable-price updates, dunning emails with tone options, and invoice follow-ups — read-only where it can, and always asking before it touches money.
titleTag: >
  WebBrain as a Stripe co-pilot: churn, coupons, prices, dunning — WebBrain Blog
ogTitle: >
  WebBrain is now a Stripe co-pilot
ogDescription: >
  One-click, context-aware billing actions on dashboard.stripe.com — churn optimization, win-back lists, coupons, price updates, dunning emails and invoice follow-ups. Read-only or approval-gated. Chrome and Firefox.
twitterTitle: >
  WebBrain is now a Stripe co-pilot
twitterDescription: >
  Stripe dashboard actions: reduce churn, find churned customers, add products and coupons, update prices, draft dunning emails, chase invoices. Approval-gated. Chrome and Firefox.
keywords:
  - WebBrain
  - Stripe
  - billing
  - churn
  - dunning
  - smart retries
  - coupon
  - payment link
  - subscriptions
  - invoices
  - browser agent
  - Chrome extension
tags:
  - Stripe
  - billing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **A new [issue #335](https://github.com/webbrain-one/webbrain/issues/335) slice takes WebBrain into Stripe — and it is not about generic email drafts.** On `dashboard.stripe.com`, the side panel now suggests the concrete, high-leverage moves for the exact view you are on: **Optimize billing to reduce churn** (Smart Retries, renewal and failed-card emails, dunning intervals, Customer Portal cancellation prevention), **Find churned-customer emails** for a win-back list, and **Add a new product**. On a product: **Add a coupon**, **Update this product's price** (Stripe prices are immutable, so WebBrain archives the old one and sets the new as default), and **Create a payment link**. On a customer or subscription: **Draft a dunning / win-back email** in a loose-friendly or strict-formal tone, **Offer a discount to prevent churn**, and **Extend trial or pause subscription**. On an invoice: **Follow up on an overdue invoice** and **Void or write off the invoice**. Everything that reads or drafts is a read-only Ask run; everything that changes money runs in Act mode and shows you the exact change, waiting for your approval before it creates, saves, charges or credits anything.
---

## From drafts to a co-pilot

The recurring feedback on issue #335 was that a payments dashboard deserves more than "draft a generic email." Stripe is where a business actually fights churn and collects money, so WebBrain now behaves like an operations co-pilot: it reads the current view and proposes the specific, high-value action that view calls for.

Detection is route-shaped on `dashboard.stripe.com` — the dashboard home and billing settings, `/products/*`, `/customers/*`, `/subscriptions/*` and `/invoices/*` each surface their own cards. The marketing site and lookalike hosts get nothing.

## What it suggests, by screen

- **Dashboard & billing settings** — *Optimize billing to reduce churn* walks you through Smart Retries, customer emails for upcoming renewals and failed cards, sensible dunning/retry intervals, and Customer Portal cancellation-prevention and pause options. *Find churned-customer emails* scans recently canceled subscriptions and produces a win-back table (email, plan, amount, churn date, at-risk revenue). *Add a new product* creates the product, its price and a payment link.
- **A product** — *Add a coupon / promo code* (percentage or fixed, once / repeating / forever), *Update this product's price* — which handles Stripe's immutable prices by archiving the old price, creating the new one and setting it as default — and *Create a payment link*.
- **A customer or subscription** — *Draft a dunning / win-back email* in two tones you choose: **loose and friendly** for consumer/SaaS, **strict and formal** for enterprise; *Offer a discount to prevent churn*; and *Extend trial or pause subscription*.
- **An invoice** — *Follow up on an overdue invoice* with the amount, due date and hosted pay link, and *Void or write off the invoice*.

## Read-only where it can, approval-gated where it can't

The scanning and drafting actions (find churned emails, draft a dunning or invoice email) are read-only Ask runs: WebBrain reads the dashboard with `read_page` and never sends, refunds or clicks. The guided changes (optimize settings, add a product or coupon, update a price, apply a discount, extend or pause, void an invoice) run in Act mode — and each one tells you the current value, the exact change and the click it is about to make, then **waits for your approval** before anything is created, saved, charged or credited. Money stays your decision.

## Availability

Chrome and Firefox, in WebBrain 50 and later. This is the Stripe slice of [issue #335](https://github.com/webbrain-one/webbrain/issues/335); the scientific, programmer, student, legal, medical, finance, patents, jobs, real-estate, news, travel and support slices shipped before it.

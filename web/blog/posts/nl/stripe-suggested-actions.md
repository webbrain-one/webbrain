---
title: >
  WebBrain is nu een co-pilot van Stripe: churn, kortingscodes, prijzen en incasso
slug: stripe-suggested-actions
sortOrder: -510
date: 2026-12-14
readTime: 5 min read
description: >
  Open het Stripe-dashboard en het zijpaneel van WebBrain stelt nu concrete, high-impact factureringsacties voor voor het scherm waar je bent: optimaliseer instellingen om churn te verminderen, vind e-mails van opgezegde klanten, voeg een product of kortingscode toe, werk een onveranderlijke prijs bij, stel een incassomail op in een losse of strakke toon, en volg verlopen facturen op — alleen-lezen voor concepten, goedkeuringsplichtig voor wijzigingen.
excerpt: >
  De voorgestelde acties van WebBrain dekken nu ook Stripe. In plaats van generische e-mailconcepten fungeert het als co-pilot voor facturering: churn-optimalisatie, win-back-lijsten, product- en kortingscodeaanmaak, bijwerken van onveranderlijke prijzen, incassomails met toonopties en factuuropvolging — alleen-lezen waar het kan, en altijd vragen voordat het geld aanraakt.
titleTag: >
  WebBrain is nu een co-pilot van Stripe: churn, kortingscodes, prijzen en incasso - WebBrain-blog
ogTitle: >
  WebBrain is nu een co-pilot van Stripe
ogDescription: >
  Factureringsacties met één klik, contextbewust op dashboard.stripe.com — churn-optimalisatie, win-back-lijsten, kortingscodes, prijsupdates, incassomails en factuuropvolging. Alleen-lezen of goedkeuringsplichtig. Chrome en Firefox.
twitterTitle: >
  WebBrain is nu een co-pilot van Stripe
twitterDescription: >
  Acties op het Stripe-dashboard: churn verminderen, opgezegde klanten vinden, producten en kortingscodes toevoegen, prijzen bijwerken, incassomails opstellen, facturen achterna. Goedkeuringsplichtig. Chrome en Firefox.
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
  **Een nieuwe [issue #335](https://github.com/webbrain-one/webbrain/issues/335)-slice brengt WebBrain naar Stripe — en het gaat niet om generische e-mailconcepten.** Op `dashboard.stripe.com` stelt het zijpaneel nu de concrete, high-impact zetten voor voor exact het scherm waar je bent: **Facturering optimaliseren om churn te verminderen** (Smart Retries, verlengings- en gefaalde-kaart-e-mails, incassointervallen, annuleringspreventie in het Customer Portal), **E-mails van opgezegde klanten vinden** voor een win-back-lijst, en **Een nieuw product toevoegen**. Op een product: **Een kortingscode toevoegen**, **De prijs van dit product bijwerken** (prijzen van Stripe zijn onveranderlijk, dus WebBrain archiveert de oude en stelt de nieuwe in als standaard), en **Een betaallink aanmaken**. Op een klant of abonnement: **Een incasso- / win-back-mail opstellen** in een losse-vriendelijke of strakke-formele toon, **Een korting bieden om churn te voorkomen**, en **Proefperiode verlengen of abonnement pauzeren**. Op een factuur: **Een verlopen factuur opvolgen** en **De factuur nietig verklaren of afschrijven**. Alles wat leest of opstelt is een alleen-lezen Ask-run; alles wat geld verandert draait in Act-modus en toont je de exacte wijziging, en wacht op jouw goedkeuring voordat het iets aanmaakt, opslaat, in rekening brengt of bijschrijft.
---

## Van concepten naar co-pilot

De terugkerende feedback op issue #335 was dat een betaaldashboard meer verdient dan "stel een generische e-mail op". Stripe is waar een bedrijf echt tegen churn vecht en geld ophaalt, dus WebBrain gedraagt zich nu als een operations-co-pilot: het leest het huidige scherm en stelt de specifieke, hoogwaardige actie voor die dat scherm vraagt.

Detectie is route-vormig op `dashboard.stripe.com` — het dashboard-home en de factureringsinstellingen, `/products/*`, `/customers/*`, `/subscriptions/*` en `/invoices/*` tonen elk hun eigen kaarten. De marketsite en gelijkende hosts krijgen niets.

## Wat het voorstelt, per scherm

- **Dashboard & factureringsinstellingen** — *Facturering optimaliseren om churn te verminderen* leidt je langs Smart Retries, klant-e-mails voor aankomende verlengingen en gefaalde kaarten, redelijke incasso-/opnieuwprobeerintervallen, en annuleringspreventie- en pauzeopties in het Customer Portal. *E-mails van opgezegde klanten vinden* scannt onlangs opgezegde abonnementen en produceert een win-back-tabel (e-mail, plan, bedrag, churn-datum, omzet in risico). *Een nieuw product toevoegen* maakt het product, de prijs en een betaallink aan.
- **Een product** — *Een kortingscode / promocode toevoegen* (percentage of vast, eenmalig / terugkerend / voorgoed), *De prijs van dit product bijwerken* — dat de onveranderlijke prijzen van Stripe afhandelt door de oude prijs te archiveren, de nieuwe aan te maken en als standaard in te stellen — en *Een betaallink aanmaken*.
- **Een klant of abonnement** — *Een incasso- / win-back-mail opstellen* in twee tonen die jij kiest: **los en vriendelijk** voor consumer/SaaS, **strak en formeel** voor enterprise; *Een korting bieden om churn te voorkomen*; en *Proefperiode verlengen of abonnement pauzeren*.
- **Een factuur** — *Een verlopen factuur opvolgen* met het bedrag, de vervaldatum en de gehoste betaallink, en *De factuur nietig verklaren of afschrijven*.

## Alleen-lezen waar het kan, goedkeuringsplichtig waar het niet kan

De scan- en opstelacties (e-mails van opgezegde klanten vinden, een incasso- of factuurmail opstellen) zijn alleen-lezen Ask-runs: WebBrain leest het dashboard met `read_page` en verzendt, vergoedt of klikt nooit. De begeleide wijzigingen (instellingen optimaliseren, een product of kortingscode toevoegen, een prijs bijwerken, een korting toepassen, verlengen of pauzeren, een factuur nietig verklaren) draaien in Act-modus — en elke vertelt je de huidige waarde, de exacte wijziging en de klik die het staat te maken, en **wacht dan op jouw goedkeuring** voordat er iets wordt aangemaakt, opgeslagen, in rekening gebracht of bijgeschreven. Geld blijft jouw beslissing.

## Beschikbaarheid

Chrome en Firefox, in WebBrain 50 en nieuwer. Dit is de Stripe-slice van [issue #335](https://github.com/webbrain-one/webbrain/issues/335); de wetenschappelijke, programmeur-, studenten-, juridische, medische, financiële, octrooi-, banen-, vastgoed-, nieuws-, reis- en support-slices verschenen ervoor.

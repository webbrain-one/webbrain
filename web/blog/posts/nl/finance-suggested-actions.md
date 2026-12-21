---
title: >
  WebBrain leest uw filing: voorgestelde acties voor SEC EDGAR en marktpagina's
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  Open een 10-K op SEC EDGAR of een koerspagina van een aandeel en het zijpaneel van WebBrain biedt nu finance-acties met één klik: vat de filing samen, haal belangrijkste financiële cijfers en risicofactoren op, vergelijk met de vorige filing via de data-API van EDGAR, en vat de financiën van een bedrijf en wat het aandeel beweegt samen.
excerpt: >
  De pills met voorgestelde acties van WebBrain dekken nu een finance-vertical. Op EDGAR-filings krijgt u Vat deze filing samen, Belangrijkste financiële cijfers en risicofactoren, en Vergelijk met vorige filing; op koerspagina's krijgt u een samenvatting van de bedrijfsfinanciën en een uitsplitsing van "wat het beweegt" — alles alleen-lezen, met een disclaimer dat het geen beleggingsadvies is.
titleTag: >
  WebBrain leest uw filing: voorgestelde acties voor SEC EDGAR en marktpagina's - WebBrain-blog
ogTitle: >
  WebBrain leest uw filings: voorgestelde acties voor EDGAR en markt
ogDescription: >
  Filingsamenvattingen met één klik, belangrijkste financiële cijfers en risicofactoren, vergelijking met vorige periode via data.sec.gov, en bedrijfs-/koerssamenvattingen — alleen-lezen, in Chrome en Firefox.
twitterTitle: >
  WebBrain leest nu uw SEC-filings
twitterDescription: >
  Open een 10-K of een koerspagina en krijg samenvattingen van filings met één klik, financiële cijfers en risicofactoren, jaarvergelijking, en "wat het beweegt." Alleen-lezen. Chrome en Firefox.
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
  **Het vijfde onderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is voor finance.** Open een 10-K, 10-Q of 8-K op SEC EDGAR en het zijpaneel biedt **Vat deze filing samen**, **Belangrijkste financiële cijfers en risicofactoren**, en — wanneer de URL van de filing een CIK bevat — **Vergelijk met vorige filing**, dat de filinggeschiedenis van het bedrijf ophaalt uit de gratis `data.sec.gov`-API van EDGAR en het overeenkomende document van de vorige periode leest. Open een aandelenkoers op Yahoo Finance, Nasdaq, MarketWatch, Google Finance of een koerspagina van WSJ/Bloomberg/Reuters/FT en u krijgt **Vat de financiën van dit bedrijf samen** en **Recente filings en wat het beweegt**. Alles is alleen-lezen: WebBrain handelt nooit, en elke samenvatting zegt expliciet dat het geen beleggingsadvies is.
---

## Hetzelfde patroon, op documenten die ertoe doen voor geld

Filings en koerspagina's zijn dicht, gestructureerd en al geopend in het tabblad — precies de vorm waar voorgestelde acties voor bedoeld zijn. Detectie is URL-vormig: document- en browsepagina's van EDGAR, en markt-/koershosts. De acties noemen de exacte lees-tool en, wanneer een gratis JSON-API betrouwbaar is, het exacte endpoint.

## EDGAR-filings

- **Vat deze filing samen** leest het document (een HTML-filing via `read_page`, een filing-pdf via de `read_pdf`-redirect) en geeft de indiener, formuliertype en periode, de zakelijk en financieel belangrijke ontwikkelingen, de belangrijkste cijfers, en de risicofactoren en juridische procedures — met sectieverwijzingen.
- **Belangrijkste financiële cijfers en risicofactoren** noemt omzet, nettoresultaat, kas en schuld, segmentresultaten en guidance zoals vermeld, en vat daarna de voornaamste risico's in gewone taal samen, met periode en eenheden bij elk cijfer.
- **Vergelijk met vorige filing** (alleen wanneer de URL van de filing een CIK blootlegt) roept `data.sec.gov/submissions/CIK##########.json` aan om hetzelfde formuliertype voor de vorige periode te vinden en meldt de jaar-op-jaarswijzigingen en nieuwe of vervallen risico's.

## Koers- en marktpagina's

- **Vat de financiën van dit bedrijf samen** leest de koerspagina en koppelt de ticker aan een CIK via `company_tickers.json` van EDGAR, haalt daarna de nieuwste filings op, en meldt het bedrijf, de trend in omzet en winst, de waarderingscijfers op de pagina, en de meest recente belangrijke filings.
- **Recente filings en wat het beweegt** leest de koersbeweging en het nieuws op de pagina en zoekt recent nieuws en SEC-filings, zet daarna de gedateerde katalysatoren op een rij en zegt wat het niet kon bevestigen.

Een algemeen nieuws*artikel* op een finance-nieuwshost wordt bewust niet als koerspagina behandeld — alleen marktdata- en koersroutes krijgen deze acties.

## Alleen-lezen, en eerlijk

Niets handelt, plaatst een order, of verandert een pagina. De data-API van EDGAR wil een User-Agent met een contact, wat de prompts instellen. En elke samenvatting is gelabeld **geen beleggingsadvies**, met cijfers gekoppeld aan de sectie waaruit ze kwamen, zodat u kunt verifiëren voordat u handelt.

## Beschikbaarheid

Chrome en Firefox, in WebBrain 50.9.0 en later. Dit is het finance-onderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335); de wetenschappelijke, programmeur-, student- en juridische onderdelen kwamen ervoor uit, en medisch en octrooien zijn als volgende gepland volgens hetzelfde patroon.

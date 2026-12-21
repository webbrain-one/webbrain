---
title: >
  WebBrain plant de reis: aanbevolen acties voor vluchten, hotels en reisroutes
slug: travel-suggested-actions
sortOrder: -310
date: 2026-12-14
readTime: 4 min read
description: >
  Open een vlucht, hotel of huur op Booking.com, Expedia, Kayak, Skyscanner, Airbnb of Google Travel en het zijpaneel van WebBrain biedt nu reisacties met één klik: vat de optie en haar kosten samen, leg tarief- en annuleringsregels uit, vergelijk met alternatieven, of vat een bevestiging en haar deadlines samen.
excerpt: >
  De pillen met aanbevolen acties van WebBrain dekken nu een vertical voor reizen. Op een vlucht of hotel krijg je Vat deze optie samen, Leg tarief- en annuleringsregels uit, en Vergelijk met alternatieven; op een bevestiging krijg je een volledige reisroutesamenvatting en de belangrijkste deadlines — alles alleen-lezen, en het boekt of betaalt nooit.
titleTag: >
  WebBrain plant de reis: aanbevolen acties voor vluchten, hotels en reisroutes - WebBrain-blog
ogTitle: >
  WebBrain leest je reis: opties, tariefregels, vergelijkbare opties, reisroutes
ogDescription: >
  Samenvattingen van reisopties met één klik, uitleg over tarieven en annuleringen, zoekopdrachten voor vergelijkbare opties, en reisroute-/deadlinesamenvattingen op Booking, Expedia, Kayak, Airbnb en meer — alleen-lezen, in Chrome en Firefox.
twitterTitle: >
  WebBrain plant nu de reis
twitterDescription: >
  Booking, Expedia, Kayak, Skyscanner, Airbnb en Google Travel krijgen nu acties met één klik om samen te vatten, tariefregels, vergelijken en reisroutes. Alleen-lezen. Chrome en Firefox.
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
  **Het elfde onderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is voor reizen.** Open een vlucht, hotel of huur op Booking.com, Expedia, Kayak, Skyscanner, Airbnb, Hotels.com, TripAdvisor, Priceline, Agoda of Google Travel en het zijpaneel biedt **Vat deze optie samen** (prijs en wat het dekt, data, route of locatie, kamer- of stoeltype, en de kosten die bij het afrekenen worden opgeteld), **Leg tarief- en annuleringsregels uit** (deadlines en kosten voor wijzigen en annuleren, restitueerbaarheid, bagage, aanbetalingen), en **Vergelijk met alternatieven** (een weergegeven zoekopdracht voor vergelijkbare opties op dezelfde data). Op een bevestigings- of reisroutepagina krijg je **Vat deze reisroute samen** en **Belangrijkste details & deadlines**. Alles is alleen-lezen: WebBrain boekt, betaalt nooit, en komt niet aan je betaalgegevens, en het markeert dat getoonde prijzen kunnen veranderen.
---

## Zelfde patroon, in het doolhof van het afrekenen

Reissites zijn de plek waar de stickerprijs en de echte prijs uit elkaar lopen, en waar de kleine lettertjes van annulering de reis bepalen. Ze zijn ook zwaar bot-afgeschermd voor een gewone fetch, dus elke actie leest het geopende tabblad met `read_page` en gebruikt `research_url` voor vergelijkbare opties — geen JSON API. Detectie scheidt een enkele optie, een zoeklijst en een bevestigingspagina.

## Een optie

- **Vat deze optie samen** meldt de prijs en valuta en wat ze dekken, de data of tijden, route of locatie, tussenstops of incheckdetails, kamer- of stoeltype, eventuele reviewscores, en de inbegrepen versus betaalde extra's — bagage, belastingen, resortkosten — met citaten van de pagina en de opmerking dat de prijs kan veranderen.
- **Leg tarief- en annuleringsregels uit** haalt de deadlines en kosten voor wijzigen en annuleren op, restitueerbaarheid, no-show-regels, bagage- en aanbetalingsvoorwaarden, en inchecktijden, met de exacte beleidswoording geciteerd en alles wat niet voor de hand ligt gemarkeerd.
- **Vergelijk met alternatieven** doorzoekt dezelfde site voor vergelijkbare opties op jouw data en weegt totaalprijs, timing, locatie en flexibiliteit, en beveelt de beste waardeer met de afwegingen aan.

## Een bevestiging

Op een boekingsbevestiging of reisroute somt **Vat deze reisroute samen** elk traject of verblijf op met data, tijden, bevestigingsnummers en totalen, en **Belangrijkste details & deadlines** toont incheck- en instaptijden, annulerings- en wijzigingsdeadlines, betalingsdata, en eventuele vereiste documenten of acties.

## Alleen-lezen, en het boekt niet

Niets hier boekt, betaalt, of voert een kaart in — het moment waarop een agent op "reserve" klikt is het moment dat je niet bedoelde. Prijzen worden gelabeld zoals getoond en kunnen veranderen, en portal-roots en gelijkende hosts krijgen geen reisacties.

## Beschikbaarheid

Chrome en Firefox, in WebBrain 50.10.1 en later. Dit is het reisonderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335); de wetenschappelijke, programmeur-, studenten-, juridische, medische, financiële, octrooi-, banen-, vastgoed- en nieuwsonderdelen zijn ervoor verschenen, en ondersteuning is als volgende gepland volgens hetzelfde patroon.

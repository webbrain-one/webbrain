---
title: >
  WebBrain loopt met je mee door een woningaanbod: suggested actions voor vastgoedportalen
slug: real-estate-suggested-actions
sortOrder: -308
date: 2026-12-14
readTime: 4 min read
description: >
  Open een woningaanbod op Zillow, Redfin, Realtor, Rightmove, Idealista, Hepsiemlak of Sahibinden en het zijpaneel van WebBrain biedt nu one-click vastgoedacties: vat het aanbod samen, schat de waarde en signaleer rode vlaggen, vergelijk met nabije aanbiedingen, of rank een zoekopdracht met veel aanbiedingen.
excerpt: >
  De suggested-action-pills van WebBrain dekken nu een vastgoedverticale. Op een aanbod krijg je Vat dit aanbod samen, Schat waarde & signaleer rode vlaggen, en Vergelijk met nabije aanbiedingen; op een zoekpagina van een portal krijg je Rank deze aanbiedingen voor mij — alles alleen-lezen, en het contacteert nooit een makelaar voor je.
titleTag: >
  WebBrain loopt met je mee door een woningaanbod: suggested actions voor vastgoedportalen - WebBrain-blog
ogTitle: >
  WebBrain leest woningaanbiedingen: samenvatting, waarde, rode vlaggen, vergelijkbaren
ogDescription: >
  One-click samenvattingen van aanbiedingen, waarde- en rode-vlaglezingen, nabije vergelijkbaren en ranking van aanbiedingen op Zillow, Redfin, Rightmove, Idealista, Hepsiemlak en meer — alleen-lezen, in Chrome en Firefox.
twitterTitle: >
  WebBrain leest nu woningaanbiedingen
twitterDescription: >
  Aanbiedingen op Zillow, Redfin, Rightmove, Idealista, Hepsiemlak en Sahibinden krijgen nu one-click acties voor samenvatten, waarde/rode vlaggen, vergelijken en ranken. Alleen-lezen. Chrome en Firefox.
keywords:
  - WebBrain
  - real estate
  - Zillow
  - Redfin
  - Realtor
  - Rightmove
  - Zoopla
  - Idealista
  - Hepsiemlak
  - Sahibinden
  - listing
  - browser agent
  - Chrome extension
tags:
  - real estate
  - Zillow
  - Rightmove
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Het negende onderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is voor het zoeken van een huis.** Open een aanbod op Zillow, Redfin, Realtor, Trulia, Rightmove, Zoopla, Idealista, SeLoger, Hepsiemlak, Sahibinden of Emlakjet en het zijpaneel biedt **Vat dit aanbod samen** (prijs, slaapkamers en badkamers, oppervlakte, voorzieningen, prijshistorie en kosten, geciteerd van de pagina), **Schat waarde & signaleer rode vlaggen** (prijshistorie, prijs per oppervlakte, caveats over staat en kosten, plus wat te verifiëren), en **Vergelijk met nabije aanbiedingen** (een weergegeven zoekopdracht voor vergelijkbaren op dezelfde portal). Op een zoek- of categoriepagina van een portal krijg je **Rank deze aanbiedingen voor mij**. Alles is alleen-lezen: WebBrain contacteert nooit een makelaar, boekt geen bezichtiging, verandert niets, en de waardelezing is gelabeld als geen-taxatie.
---

## Zelfde patroon, bij de grootste aankoop

Portalen zijn dicht, regionspecifiek en grotendeels bot-afgeschermd voor een gewone fetch — dus de acties lezen het geopende tabblad met `read_page` en gebruiken `research_url` voor vergelijkbaren, in plaats van een JSON API. Detectie is URL-vormig op Amerikaanse, Britse, EU- en Turkse portalen, en scheidt een enkel aanbod van een zoekpagina zodat je de juiste handreiking krijgt.

## Een enkel aanbod

- **Vat dit aanbod samen** rapporteert de vraagprijs en munteenheid, type woning, slaapkamers en badkamers, vloer- en kaveloppervlakte, locatie, bouwjaar, belangrijkste voorzieningen, leeftijd van het aanbod en prijswijzigingen, en de getoonde VvE-kosten, belastingen of andere kosten — met de cijfers geciteerd.
- **Schat waarde & signaleer rode vlaggen** vergelijkt de vraagprijs met de prijshistorie en eventuele prijs per oppervlakte, signaleert lange tijd op de markt, herhaalde prijsverlagingen, caveats over bewoning of staat en bijzondere aanslagen, en noemt wat je ter plekke of met stukken moet verifiëren. Het is een ruwe lezing, geen taxatie.
- **Vergelijk met nabije aanbiedingen** haalt adres, prijs, grootte en type op en doorzoekt het portal op nabije vergelijkbaren, en zegt dan of de vraagprijs hoog, in lijn of laag oogt — geen officiële taxatie.

## Een zoekopdracht met veel aanbiedingen

Op een zoek- of categoriepagina van een portal **Rank deze aanbiedingen voor mij** triageert de zichtbare aanbiedingen op match met je opgeslagen criteria (prijs, grootte, slaapkamers/badkamers, regio, reistijd), signaleert verouderde of dubbele vermeldingen, en adviseert wat je eerst kunt bekijken.

## Alleen-lezen, en duidelijk over grenzen

Niets contacteert een makelaar, stuurt een aanvraag, of boekt een bezichtiging. Prijs- en waardelezingen zijn gelabeld als ruwe lezingen, niet als financieel advies, en de root van een portal of een lookalike host krijgt geen vastgoedacties.

## Beschikbaarheid

Chrome en Firefox, in WebBrain 50.10.1 en later. Dit is het vastgoedonderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335); de onderdelen wetenschap, programmeur, student, juridisch, medisch, financieel, octrooien en banen kwamen eerder uit, en nieuws, reizen en support zijn volgende gepland met hetzelfde patroon.

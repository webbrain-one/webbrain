---
title: >
  WebBrain leest octrooien: voorgestelde acties voor Google Patents, Espacenet en het USPTO
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Open een octrooi op Google Patents, Espacenet, FreePatentsOnline of het USPTO en het zijpaneel van WebBrain biedt nu octrooiacties met één klik: vat het octrooi samen, vind prior art en vergelijkbare octrooien, en extraheer de conclusies en de juridische status.
excerpt: >
  De pills voor voorgestelde acties van WebBrain dekken nu een octrooivertical. Eén klik vat een octrooi samen met zijn identificatoren, partijen, data en onafhankelijke conclusies, zoekt prior art op Espacenet en Google Patents, of somt de conclusies en de juridische status die de pagina toont — alles alleen-lezen, met de disclaimer dat dit geen juridisch advies is.
titleTag: >
  WebBrain leest octrooien: voorgestelde acties voor Google Patents, Espacenet en het USPTO - WebBrain-blog
ogTitle: >
  WebBrain leest octrooien: samenvatting, prior art, conclusies en status
ogDescription: >
  Octrooisamenvattingen met één klik, prior-art-zoekopdrachten op Espacenet en Google Patents, en extractie van conclusies/juridische status — alleen-lezen, in Chrome en Firefox.
twitterTitle: >
  WebBrain leest nu octrooien
twitterDescription: >
  Pagina's van Google Patents, Espacenet en het USPTO krijgen nu acties met één klik om samen te vatten, prior art te zoeken en conclusies/status te halen. Alleen-lezen. Chrome en Firefox.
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
  **Het zevende onderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335) gaat over octrooien.** Open een octrooi op Google Patents, Espacenet, FreePatentsOnline of het USPTO en het zijpaneel biedt **Vat dit octrooi samen** (identificatoren, eigenaar en uitvinders, data, technisch gebied, het probleem dat het oplost, en een lezing in gewone taal van de onafhankelijke conclusies), **Vind prior art en vergelijkbare octrooien** (een gerenderde zoekopdracht op Espacenet en Google Patents), en **Extraheer conclusies en juridische status** (de onafhankelijke conclusies woord voor woord plus de status die de pagina meldt). Alles is alleen-lezen: WebBrain doet nooit een aanvraag en bewerkt niets, en elke samenvatting zegt expliciet dat het geen juridisch advies over reikwijdte of geldigheid is.
---

## Zelfde patroon, op de dichtste documenten van allemaal

Octrooien zijn de ultieme "lees deze muur met tekst voor mij"-pagina's: een voorblad met identificatoren en data, dan een conclusiessectie in juridisch jargon, en dan de beschrijving. De detectie is URL-vormig — de octrooidatabanken en het USPTO — en de acties lezen de geopende pagina en gebruiken voor prior art de gerenderde octrooizoekopdracht van de browser in plaats van een breekbare JSON API.

## Wat je krijgt

- **Vat dit octrooi samen** meldt de titel, publicatie- en aanvraagnummers, eigenaar en uitvinders, aanvraag- en prioriteitsdata, het technische gebied, het probleem, en een samenvatting in gewone taal van de onafhankelijke conclusies, met vermelding van de conclusienummers waarop het steunt. Een octrooi-pdf gaat via hetzelfde `read_pdf`-pad als paper- en label-pdf's.
- **Vind prior art en vergelijkbare octrooien** haalt de titel, classificatie en conclusies op, zoekt vervolgens op Espacenet en Google Patents en groepeert eerdere of gerelateerde documenten met publicatienummers en links — gelabeld als een startzoekopdracht, niet als een formeel prior-art-advies.
- **Extraheer conclusies en juridische status** geeft de onafhankelijke conclusies volledig weer, vat de afhankelijke conclusies samen, en meldt de status die de pagina toont (actief, verlopen, vervallen, in behandeling) met familie- en onderhoudsgebeurtenissen, met de opmerking dat dit niet onafhankelijk is geverifieerd.

## Alleen-lezen, en eerlijk over beperkingen

Reikwijdte en geldigheid van een octrooi zijn juridische vragen, dus elke actie ontkent een juridisch advies te zijn en zegt welke status de pagina weerspiegelt in plaats van te beweren dat het register actueel is. Niets vraagt aan, betaalt een bedrag of bewerkt een record. Zoekwortels (`patents.google.com/`) en gelijkende hosts krijgen geen octrooiacties.

## Beschikbaarheid

Chrome en Firefox, in WebBrain 50.10.1 en nieuwer. Dit is het octroeionderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335); de wetenschappelijke, programmeur-, studenten-, juridische, medische en financiële onderdelen zijn eerder uitgebracht, en de banen-, vastgoed-, nieuws-, reis- en supportonderdelen zijn als volgende gepland volgens hetzelfde patroon.

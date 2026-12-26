---
title: >
  Lees voorbij de kop: aanbevolen acties voor nieuwsartikelen
slug: news-suggested-actions
sortOrder: -309
date: 2026-12-14
readTime: 4 min read
description: >
  Open een nieuwsartikel op NYT, Guardian, BBC, Reuters, AP en andere grote media en het zijpaneel van WebBrain biedt nu één-klik-acties: volg het verhaal naar zijn primaire bron, controleer wie het financierde of bezit, en vat het samen terwijl het onderbouwde beweringen van ononderbouwde scheidt.
excerpt: >
  De aanbevolen-actiepillen van WebBrain dekken nu een nieuws/onderzoek-vertical. Op een artikel krijg je Volg dit verhaal naar zijn bron, Wie financierde of bezit dit, en Samenvatten & ongeverifieerde beweringen markeren — alleen-lezen, geen formele factcheck, en het komt de pagina niet aan.
titleTag: >
  Aanbevolen acties voor nieuwsartikelen: bronnen, financiering en beweringen - WebBrain-blog
ogTitle: >
  WebBrain leest nieuws kritisch: bronnen, financiering, ongeverifieerde beweringen
ogDescription: >
  Verhalen-naar-bron volgen met één klik, checks op financiering en eigendom, en bewering-voor-bewering-samenvattingen bij grote nieuwsmedia — alleen-lezen, in Chrome en Firefox.
twitterTitle: >
  WebBrain leest nieuws nu voorbij de kop
twitterDescription: >
  NYT, Guardian, BBC, Reuters, AP en meer krijgen nu één-klik-acties om naar de bron te volgen, financiering/eigendom en het markeren van beweringen. Alleen-lezen. Chrome en Firefox.
keywords:
  - WebBrain
  - news
  - media literacy
  - primary source
  - fact check
  - ownership
  - NYT
  - Guardian
  - BBC
  - Reuters
  - browser agent
  - Chrome extension
tags:
  - news
  - media
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Het tiende onderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is voor nieuws kritisch lezen.** Open een artikel op New York Times, Washington Post, Guardian, BBC, CNN, AP, Reuters, Bloomberg, Politico, Axios, NPR, Al Jazeera, The Atlantic, The Economist of ProPublica en het zijpaneel biedt **Volg dit verhaal naar zijn bron** — het vindt de studie, indiening, dataset of persbericht waarop het verhaal rust en toetst het artikel eraan — **Wie financierde of bezit dit** (sponsorschap, disclosures en eigendom van het medium), en **Samenvatten & ongeverifieerde beweringen markeren**, waarbij elke hoofdclaim als onderbouwd of ononderbouwd wordt gemarkeerd. Startpagina's en sectiepagina's worden genegeerd, en niets is een formele factcheck: WebBrain laat zien waar een bewering niet onderbouwd is in plaats van erover te oordelen.
---

## Zelfde patroon, in de nieuws cyclus

Nieuws is waar "waar rust dit eigenlijk op?" het meest uitmaakt en de bron meestal één klik verwijderd is — begraven in een hyperlink, een studienaam of een persbericht. Detectie is een samengestelde lijst van grote media plus een controle van het artikelpad, en elke actie leest het geopende artikel en gebruikt `research_url` om de primaire bron te bereiken. Er is geen betrouwbare JSON-API voor "is dit onderbouwd", dus het is bewust pagina-gestuurd.

## Wat je krijgt

- **Volg dit verhaal naar zijn bron** leest het artikel, haalt eruit waar het op leunt en onderzoekt de onderliggende studie, indiening, dataset of officiële document — en meldt dan de originele bron met een link en noteert of de framing van het artikel daarmee overeenkomt, waarbij sterke claims zonder bron worden gemarkeerd.
- **Wie financierde of bezit dit** brengt verklaringen over financiering, sponsorschap, disclosure en belangenverstrengeling aan het licht en onderzoekt het eigendom van het medium, zodat je kunt zien of het nieuws, opinie of gesponsord is, en wie erachter zit.
- **Samenvatten & ongeverifieerde beweringen markeren** geeft een neutrale samenvatting, somt dan de hoofdclaims op en markeert elke als onderbouwd (met wat het aanhaalt) of ononderbouwd, en noteert geladen taal of ontbrekende context zonder te editorialiseren.

## Geen factcheck, en dat zegt het zelf

Deze acties geven je geen oordeel. Ze laten zien wat wel en niet onderbouwd is, en waar de primaire bron is, zodat je zelf kunt oordelen. Landingspagina's voor sectie, kolom, onderwerp en auteur krijgen geen nieuwsacties — alleen artikelpagina's — en een host die geen medium is wordt met rust gelaten.

## Alleen-lezen

Alles draait in Ask-modus en klikt, reageert of wijzigt de pagina nooit.

## Beschikbaarheid

Chrome en Firefox, in WebBrain 50.10.1 en later. Dit is het nieuws-onderdeel van [issue #335](https://github.com/webbrain-one/webbrain/issues/335); de onderdelen voor wetenschap, programmeurs, studenten, juridisch, medisch, financiën, octrooien, banen en vastgoed kwamen ervoor uit, en reizen en ondersteuning zijn als volgende gepland op hetzelfde patroon.

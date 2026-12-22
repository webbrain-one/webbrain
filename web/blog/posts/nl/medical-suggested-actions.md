---
title: >
  WebBrain leest de medicijnkast: suggested actions voor bijsluiters, verbindingen en gezondheidspagina's
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  Open een FDA-bijsluiter op DailyMed, een verbinding op PubChem, een aandoeningspagina van MedlinePlus of CDC/WHO-richtlijnen en het zijpaneel van WebBrain biedt nu medische acties met één klik: vat de bijsluiter samen, haal bijwerkingen en interacties op, vat een verbinding samen, leg een aandoening uit in gewone taal, of vat volksgezondheidsrichtlijnen samen.
excerpt: >
  De suggested-action-pills van WebBrain dekken nu een medische vertical. Op DailyMed-bijsluiters krijg je Vat deze bijsluiter samen en Bijwerkingen & interacties; PubChem-verbindingen krijgen een samenvatting met formule en gevaren; MedlinePlus-pagina's krijgen een uitleg in gewone taal; en CDC/WHO-richtlijnen krijgen een gedateerde samenvatting — alles alleen-lezen, met een disclaimer dat het geen medisch advies is.
titleTag: >
  WebBrain leest de medicijnkast: suggested actions voor bijsluiters, verbindingen en gezondheidspagina's - WebBrain-blog
ogTitle: >
  WebBrain voor gezondheid: bijsluiters, verbindingen, aandoeningen, richtlijnen
ogDescription: >
  Bijsluiter-samenvattingen met één klik, bijwerkingen en interacties, samenvattingen van verbindingen via PubChem, uitleg van aandoeningen in gewone taal en samenvattingen van CDC/WHO-richtlijnen — alleen-lezen, in Chrome en Firefox.
twitterTitle: >
  WebBrain leest nu de medicijnkast
twitterDescription: >
  DailyMed-bijsluiters, PubChem-verbindingen, MedlinePlus-pagina's en CDC/WHO-richtlijnen krijgen nu samenvattingen en uitleg met één klik, alleen-lezen. Chrome en Firefox.
keywords:
  - WebBrain
  - DailyMed
  - PubChem
  - MedlinePlus
  - drug label
  - FDA
  - side effects
  - interactions
  - CDC
  - WHO
  - browser agent
  - Chrome extension
tags:
  - DailyMed
  - PubChem
  - MedlinePlus
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Het zesde slice van [issue #335](https://github.com/webbrain-one/webbrain/issues/335) is voor medische referentie.** Open een FDA-bijsluiter op DailyMed en het zijpaneel biedt **Vat deze bijsluiter samen** en **Bijwerkingen & interacties**. Een PubChem-verbinding krijgt **Vat deze verbinding samen**, met de formule en berekende eigenschappen uit de gratis PubChem API. Een MedlinePlus-encyclopedie- of geneesmiddeleninformatiepagina krijgt **Leg deze aandoening uit** in gewone taal. CDC- en WHO-pagina's krijgen **Vat deze richtlijn samen** met de uitgevende instantie en datum. Alles is alleen-lezen — WebBrain doseert, schrijft nooit voor, en diagnosticeert nooit — en elke samenvatting zegt expliciet dat het geen medisch advies is.
---

## Zelfde patroon, op referentiedocumenten

Bijsluiters, verbindingsrecords en gezondheidspagina's van encyclopedieën zijn lang, gestructureerd en al geopend — precies waar suggested actions voor bedoeld zijn. Detectie is URL-vormig, en waar een gratis, betrouwbare API bestaat (de PUG REST van PubChem) noemt de prompt die; de rest leest de pagina direct.

## Bijsluiters (DailyMed)

- **Vat deze bijsluiter samen** leest de bijsluiter (een PDF-bijsluiter gaat via hetzelfde `read_pdf`-pad als papieren PDF's) en meldt het geneesmiddel en sterkte/vorm, goedgekeurde indicaties, dosering, contra-indicaties, belangrijke waarschuwingen, opmerkelijke interacties en bijzondere bevolkingsgroepen, elk gekoppeld aan zijn sectie.
- **Bijwerkingen & interacties** haalt de veelvoorkomende en ernstige bijwerkingen op, elke boxed warning, contra-indicaties, en de klinisch belangrijke interacties met waar je op moet letten.

## Verbindingen (PubChem)

**Vat deze verbinding samen** leest de PubChem-pagina en roept het gratis PUG REST-endpoint aan voor molecuulformule, gewicht en structuur, en meldt dan identiteit, toepassingen en de belangrijkste gevaren op de pagina — als snelle oriëntatie, geen vervanging voor een volledig veiligheidsinformatieblad.

## Aandoeningen en richtlijnen

- Een MedlinePlus-encyclopedie- of geneesmiddeleninformatiepagina krijgt **Leg deze aandoening uit**: wat het is, oorzaken en risicofactoren, symptomen, hoe het wordt gediagnosticeerd en behandeld, en wanneer je zorg moet zoeken — in gewone taal.
- CDC- en WHO-pagina's krijgen **Vat deze richtlijn samen**: de uitgevende instantie en datum, voor wie het geldt, de belangrijkste aanbevelingen, en eventuele kanttekeningen of bewijskracht.

## Alleen-lezen, en eerlijk over wat het niet is

Niets hier doseert, schrijft voor, of diagnosticeert. Elke actie is Ask-mode en alleen-lezen, en elke actie draagt een disclaimer **geen medisch advies** die je zegt dit met een clinicus te bevestigen. ClinicalTrials.gov wordt al afgehandeld door het scientific-paper-slice, dus het wordt hier niet herhaald.

## Beschikbaarheid

Chrome en Firefox, in WebBrain 50.10.0 en later. Dit is het medische slice van [issue #335](https://github.com/webbrain-one/webbrain/issues/335); de wetenschappelijke, programmeur-, studenten-, juridische en financiële slices zijn eerder uitgekomen, en patents is als volgende gepland op hetzelfde patroon.

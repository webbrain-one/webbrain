---
title: >
  Binabasa ng WebBrain ang lalagyan ng gamot: mga mungkahing aksyon para sa label ng gamot, compound, at mga pahina ng kalusugan
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  Buksan ang label ng gamot ng FDA sa DailyMed, isang compound sa PubChem, pahina ng kondisyon ng MedlinePlus, o gabay ng CDC/WHO at nag-aalok na ang side panel ng WebBrain ng mga isang-click na medikal na aksyon: i-summarize ang label, kunin ang mga side effect at interaction, i-summarize ang isang compound, ipaliwanag ang isang kondisyon sa simpleng wika, o i-summarize ang gabay sa pampublikong kalusugan.
excerpt: >
  Sakop na ng mga suggested-action pill ng WebBrain ang isang medikal na vertical. Sa mga label ng DailyMed makakakuha ka ng I-summarize ang label ng gamot na ito at Mga side effect & interaction; ang mga compound ng PubChem ay makakakuha ng buod na may formula at panganib; ang mga pahina ng MedlinePlus ay makakakuha ng paliwanag sa simpleng wika; at ang gabay ng CDC/WHO ay makakakuha ng may-petsang buod — lahat read-only, may disclaimer na hindi medikal na payo.
titleTag: >
  Binabasa ng WebBrain ang lalagyan ng gamot: mga mungkahing aksyon para sa label ng gamot, compound, at mga pahina ng kalusugan - WebBrain Blog
ogTitle: >
  WebBrain para sa kalusugan: mga label ng gamot, compound, kondisyon, gabay
ogDescription: >
  Isang-click na mga buod ng label ng gamot, mga side effect at interaction, mga buod ng compound sa pamamagitan ng PubChem, mga paliwanag ng kondisyon sa simpleng wika, at mga buod ng gabay ng CDC/WHO — read-only, sa Chrome at Firefox.
twitterTitle: >
  Binabasa na ng WebBrain ang lalagyan ng gamot
twitterDescription: >
  Ang mga label ng DailyMed, compound ng PubChem, mga pahina ng MedlinePlus at gabay ng CDC/WHO ay nakakakuha na ng isang-click na read-only na mga buod at paliwanag. Chrome at Firefox.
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
  **Ang ikaanim na slice ng [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ay para sa medical reference.** Buksan ang label ng gamot ng FDA sa DailyMed at nag-aalok ang side panel ng **I-summarize ang label ng gamot na ito** at **Mga side effect & interaction**. Ang isang compound ng PubChem ay nakakakuha ng **I-summarize ang compound na ito**, na kinukuha ang formula at mga computed property mula sa libreng PubChem API. Ang isang pahina ng ensiklopedya o impormasyon ng gamot ng MedlinePlus ay nakakakuha ng **Ipaliwanag ang kondisyon na ito** sa simpleng wika. Ang mga pahina ng CDC at WHO ay nakakakuha ng **I-summarize ang gabay na ito** na may nag-isyu na katawan at petsa. Ang lahat ay read-only — hindi kailanman nagdo-dose, nagpaparescribe, o nagdi-diagnose ang WebBrain — at sinasabi nang malinaw ng bawat buod na hindi ito medikal na payo.
---

## Ang parehong pattern, sa mga reference document

Ang mga label ng gamot, record ng compound, at mga pahina ng ensiklopedya ng kalusugan ay mahaba, istrukturado, at bukas na — eksakto para sa ginagawa ng mga mungkahing aksyon. Ang pag-detect ay hugis-URL, at kung saan may libre at maaasahang API (ang PUG REST ng PubChem), binanggit ng prompt ito; binabasa ng natitira ang pahina nang direkta.

## Mga label ng gamot (DailyMed)

- **I-summarize ang label ng gamot na ito** binabasa ang label (ang label na PDF ay dumaan sa parehong `read_pdf` path tulad ng mga papel na PDF) at iniuulat ang gamot at lakas/porma, mga aprubadong indikasyon, pag-dose, mga bawal na gamot, mga pangunahing babala, mga kapansin-pansing interaction, at mga espesyal na populasyon, bawat nakatali sa kanyang seksyon.
- **Mga side effect & interaction** kinukuha ang mga karaniwan at seryosong adverse reaction, anumang boxed warning, mga bawal na gamot, at ang mga klinikal na mahahalagang interaction kasama kung ano ang bantayan.

## Mga compound (PubChem)

**I-summarize ang compound na ito** binabasa ang pahina ng PubChem at tumatawag sa libreng PUG REST endpoint para sa molecular formula, timbang at istruktura, pagkatapos iniuulat ang pagkakakilanlan, mga paggamit at mga pangunahing panganib sa pahina — bilang mabilis na orientasyon, hindi pamalit sa buong safety data sheet.

## Mga kondisyon at gabay

- Isang pahina ng ensiklopedya o impormasyon ng gamot ng MedlinePlus ay nakakakuha ng **Ipaliwanag ang kondisyon na ito**: kung ano ito, mga sanhi at risk factor, mga sintoma, kung paano ito didiagnose at gagamutin, at kailan humingi ng pangangalaga — sa simpleng wika.
- Ang mga pahina ng CDC at WHO ay nakakakuha ng **I-summarize ang gabay na ito**: ang nag-isyu na katawan at petsa, kung kanino ito naaangkop, ang mga pangunahing rekomendasyon, at anumang caveat o lakas ng ebidensya.

## Read-only, at tapat tungkol sa kung ano ito ay hindi

Walang dito ang nagdo-dose, nagpaparescribe, o nagdi-diagnose. Ang bawat aksyon ay Ask-mode at read-only, at ang bawat isa ay may disclaimer na **hindi medikal na payo** na nagsasabi sa iyo na kumpirmahin sa isang clinician. Ang ClinicalTrials.gov ay hawak na ng slice ng scientific paper, kaya hindi ito inuulit.

## Availability

Chrome at Firefox, sa WebBrain 50.10.0 at pataas. Ito ang medikal na slice ng [issue #335](https://github.com/webbrain-one/webbrain/issues/335); ang mga siyentipiko, programmer, estudyante, legal at pinansyal na slice ay nailunsad na bago ito, at ang patents ay nakaplano susunod sa parehong pattern.

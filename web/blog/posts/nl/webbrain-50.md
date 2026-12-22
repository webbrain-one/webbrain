---
title: >
  WebBrain 50 is er: een vision-first browseragent voor de nieuwe offline modellen
slug: webbrain-50
sortOrder: -500
date: 2026-12-14
readTime: 4 min read
description: >
  WebBrain 50 past onze accessibility-tree- en token-efficiëntiebackend aan aan de sprong in kleine offline modellen. De vision-first-modus staat nu standaard aan — screenshots spreken en besluitmodellen draaien dichter bij de pagina — terwijl we de accessibility tree aanhouden voor tekst-only modellen en lichtere prompts voor kleine en in hulpbronnen beperkte machines.
excerpt: >
  De wereld van offline LLM's veranderde de afgelopen maanden snel. WebBrain 50 speelt daarop in: vision-first is nu de standaard, besluitmodellen zijn meer betrokken en sneller, en de accessibility-tree-backend blijft voor tekst-only modellen en bescheiden hardware. Qwen 3.8 27B, Ternary Bonsai 2.5, LFM 2.5/3 en Nanbeige maken een persoonlijke, private AI veel capabeler.
titleTag: >
  WebBrain 50 is er: een vision-first browseragent voor de nieuwe offline modellen - WebBrain-blog
ogTitle: >
  WebBrain 50 is er: vision-first voor de nieuwe offline modellen
ogDescription: >
  WebBrain 50 maakt vision-first de standaard en stemt onze token-efficiënte backend opnieuw af op de sprong in kleine offline modellen — terwijl de accessibility tree blijft voor tekst-only modellen en lichtere machines.
twitterTitle: >
  WebBrain 50 is er
twitterDescription: >
  Vision-first als standaard, afgestemd op de nieuwe klasse kleine offline modellen. De accessibility tree blijft voor tekst-only en bescheiden hardware. Gratis, open-source, in je browser.
keywords:
  - WebBrain
  - WebBrain 50
  - vision mode
  - local LLM
  - offline AI
  - Ternary Bonsai
  - LFM
  - Nanbeige
  - Qwen
  - accessibility tree
  - browser agent
  - open source
tags:
  - release
  - local LLM
  - vision
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 50 is uit.** De markt voor offline LLM's is de afgelopen maanden sterk veranderd — modellen zoals **Qwen 3.8 27B**, **Ternary Bonsai 2.5**, **Inkling 2 Mini**, **LFM 2.5/3** en **Nanbeige 3.3 3B** hebben "AI van de mensen" veel capabeler gemaakt dan een jaar geleden. Daarom hebben we de accessibility-tree- en token-efficiëntiebackend van WebBrain opnieuw afgestemd op die werkelijkheid: **de vision-first-modus staat nu standaard aan.** Screenshots spreken, besluitmodellen zitten dichter bij de pagina, en het geheel draait sneller. We houden de accessibility tree nog steeds aan voor tekst-only modellen en lichtere prompts voor kleine modellen en machines met beperkte hulpbronnen — en elke dag duwen onze LingLoop 2, LFM 3 en Nanbeige het plafond omhoog.
---

## Het landschap van offline modellen is opgeschoven

Twaalf maanden geleden moest een echt bruikbare browseragent leunen op een cloud-API. Die aanname is verdwenen. Een golf van kleine, gekwantiseerde on-device modellen — Ternary Bonsai 2 Vision, LFM 2.5 van Liquid AI en de LFM 3 vision-lijn, Nanbeige van Michionlion, de Qwen 3.8-familie, en nieuwkomers zoals Inkling 2 Mini — draaien nu in de browser op gewone hardware. Ze zien screenshots, ze redeneren over een pagina, en ze maken de kleine decide-act-continue-aanroepen die een agent duizenden keren per taak nodig heeft.

WebBrain is gebouwd rond een andere inzet: een **accessibility-tree**-backend die ontworpen is voor **token-efficiëntie**, omdat de modellen klein waren en elk token je geld kostte. Die inzet klopt nog steeds — maar de modellen zijn veel sterker geworden, en de snelste manier om een moderne, visuele webpagina te begrijpen is vaak om ernaar te kijken. Dus hebben we in 50 de backend aangepast aan de nieuwe werkelijkheid in plaats van aan de oude beperking.

## Vision-first is nu de standaard

De belangrijkste verandering: **de vision-first-modus staat standaard aan.** Waar WebBrain vroeger de accessibility tree las en alleen naar een screenshot greep als het moest, behandelt het nu de gerenderde pagina — het screenshot — als eersteklas invoer. Screenshots spreken. Layout, kleur, iconen, canvas-widgets, en alles wat een DOM-boom platwalscht wordt zichtbaar voor de agent.

Omdat de besluitmodellen nu capabel zijn en lokaal goedkoop om te draaien, zijn ze **meer betrokken**: ze kijken, oordelen en handelen met meer context, en omdat dat oordeel on-device gebeurt is het ook **sneller**. Er is geen round-trip naar een server tussen "wat er op het scherm is" en "wat ik als volgende moet doen."

## We hebben de accessibility tree niet weggegooid

Vision-first is de standaard, niet de enige modus. Het accessibility-tree-pad is er nog, en nog steeds het juiste gereedschap op twee plekken:

- **Tekst-only modellen.** Als jouw gekozen model niet kan zien, leest WebBrain de gestructureerde boom precies als voorheen.
- **Kleine en in hulpbronnen beperkte machines.** Op zwakkere hardware zakken we af naar prompts uit het middenklasse-segment en leunen we op de boom, zodat de agent snel en licht blijft in plaats van overal vision af te dwingen.

Je kunt dit vastzetten in Instellingen: de vision-modus staat standaard op `auto` (hij gaat aan wanneer een capabel vision-model klaar is) en kan geforceerd aan of uit gezet worden.

## Wat er daarna komt, elke dag

De modellen staan niet stil, en onze backend ook niet. Dagelijkse builds duwen het on-device plafond omhoog naarmate **LingLoop 2**, **LFM 3** en **Nanbeige 3.3 3B** verbeteren — betere vision, betere tool-aanroepen, kleinere voetafdrukken. WebBrain 50 is onze inzet dat de persoonlijke, private, offline browseragent geen compromis meer is: hij is de standaard.

WebBrain is gratis en open-source (GPL-3.0-or-later), werkt in Chrome, Edge en Firefox, heeft geen account nodig, en draait op elk model dat je wilt — ook een lokaal model. Werk bij naar 50 en zie hoe hij kijkt.

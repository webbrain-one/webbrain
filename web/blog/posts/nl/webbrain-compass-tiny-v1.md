---
title: >
  Kennismaking met WebBrain Compass Tiny: Compact toolrouting op edge-formaat voor WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  WebBrain Compass Tiny v1 is een privépreview van een model van 2.6B dat is gebouwd voor de Compact-toolloop van WebBrain. In onze eerste routing-suite evenaart het Qwen3.6-35B-A3B op overeenstemming van toolnamen en verslaat het het lokale LFM2.5-basismodel waarvan het is getraind met acht routinguitkomsten, op een omvang die bedoeld is voor edge-deployment.
excerpt: >
  Een model van 2.6B vervangt geen model van 35B voor algemeen redeneren. Maar binnen de smalle, op productie gerichte Compact-routingloop van WebBrain haalt Compass Tiny v1 dezelfde overeenstemming van toolnamen als Qwen3.6-35B-A3B en verslaat zijn vergelijkbare lokale basismodel met acht routinguitkomsten.
titleTag: >
  Kennismaking met WebBrain Compass Tiny v1 - WebBrain-blog
ogTitle: >
  WebBrain Compass Tiny v1: Compact browser-toolrouting op de edge
ogDescription: >
  Eerste blik op de preview van het Compact-model van 2.6B van WebBrain, de toolrouting-benchmark en wat een open-weights-release vergt.
twitterTitle: >
  WebBrain Compass Tiny v1: een Compact-model op edge-formaat
twitterDescription: >
  Compass Tiny v1 evenaart een Qwen-model van 35B op WebBrain Compact toolnaam-routing. Meer tests en werk aan v1.1/v2 komen eraan.
keywords:
  - WebBrain Compass Tiny
  - browser agent
  - tool calling
  - compact mode
  - edge AI
  - LFM2.5
  - Qwen
tags:
  - WebBrain Compass Tiny
  - edge AI
  - LFM 2.5
  - Qwen
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain Compass Tiny v1 is ons eerste model op edge-formaat, gebouwd voor de Compact-browser-toolloop.** We beweren niet dat 2.6B parameters een model van 35B evenaren op algemeen redeneren. Wat deze eerste suite laat zien is smaller: een gerichte, gewortelde routingpolicy kan een klein model nuttig maken binnen een echte browseragent. Compass evenaart Qwen3.6-35B-A3B bij het kiezen van de verwachte toolnaam, en verslaat het LFM2.5-2.6B-basismodel waarvan het is getraind met acht routinguitkomsten. Qwen3.8-27B blijft de kwaliteitsleider waar kosten en footprint passen.
---

## De korte versie

Compass Tiny v1 is vandaag een privépreview. We bereiden een open-weights-release voor zodat het lokaal gedownload en gedraaid kan worden, zodra de resterende release-, herkomst- en verificatiecontroles klaar zijn. Zolang dat werk niet klaar is, is het geen publieke download, en is dit artikel geen release-aankondiging.

Het model is afgestemd op drie Compact-gedragingen in WebBrain:

1. Antwoord geven of een verduidelijkende vraag stellen wanneer dat de gerechtvaardigde volgende stap is.
2. Een gewortelde Compact-toolcall uitzenden wanneer de paginacontext dat ondersteunt.
3. Zich onthouden of escaleren wanneer directe uitvoering niet gerechtvaardigd zou zijn.

Dat is smaller dan "een universeel slimmer model zijn", en de beperktheid is het punt. Een browseragent moet zijn volgende actie kiezen uit een beperkte toolset.

## Wat we hebben gemeten

We draaiden de huidige Compact Chrome-suite: 100 first-actiongevallen en 100 stateful scenario's. Elf van de scenario's zijn bewust buiten de reikwijdte van Compact, dus ze vallen buiten de noemer van de scenario-kwaliteit. Over blijven 89 gescoorde scenario's.

De tabel rapporteert twee verschillende signalen. Exacte referentieactie betekent dat de tool en de argumenten overeenkwamen met de canonieke volgende actie. Verwachte toolnaam geeft het model credit voor het grijpen naar de juiste tool zelfs wanneer de argumenten afwijken, wat routing meet in plaats van een voltooide browsertaak.

De canonieke volgende actie is geschreven door Sonnet. Het werkt als regressiereferentie, niet als orakel voor elke redelijke livebrowserstrategie: een zorgvuldig model kan iets inspecteren voordat het er direct op klikt. Houd daar rekening mee bij het lezen van de kolom exacte referentie.

| Model | Parameters | Gestructureerde calls in eerste beurt | Exacte referentieactie (van 89) | Verwachte toolnaam (van 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| LFM2.5-2.6B base (lokaal) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Compass verslaat het model van 35B dus niet op de strenge referentie. Het evenaart het op toolnaam-routing in deze Compact-suite. Het landt ook 30 verwachte-toolnaam-uitkomsten boven de 9B Qwen en acht boven het lokale LFM-basismodel. Voor een model dat bedoeld is om dicht bij de edge van het product te draaien, waar omvang, VRAM, latentie en beheersbaarheid net zo veel tellen als ruwe algemene capaciteit, is dat een goed uitgangspunt.

## De gecontroleerde basismodelvergelijking

De rij van het basismodel is de vergelijking die ons het meeste bezighoudt. We serveerden de vastgezette `LiquidAI/LFM2.5-2.6B` base-revisie lokaal via dezelfde vLLM-versie, LFM2-parser, tokenizer, BF16-precisie, contextwindow van 32K, Compact-prompt, tools en benchmarkharness die we voor Compass gebruikten.

Het basismodel produceerde 80 gestructureerde calls in de eerste beurt, vier exacte referentie-scenarioacties en 34 verwachte-toolnaam-uitkomsten. Compass produceerde 81, vier en 42. In deze bewust smalle meting laat de fine-tune de telling van de exacte referentie waar hij was en voegt acht verwachte Compact-routinguitkomsten toe.

Dat is een afgebakend resultaat en we rapporteren het liever als zodanig. Compass maakt geen brede sprong in algemene intelligentie boven zijn basismodel. WebBrain-specifieke training verschoof de routingpolicy voor de volgende actie in de richting die we wilden, zonder het model groter te maken.

## Waar de grotere modellen nog winnen

Qwen3.8-27B is het beste model in deze vergelijking als zijn budget en deployment-voetafdruk aanvaardbaar zijn. Het heeft de hoogste score op exacte referentie, zendt bijna elke keer een toolcall in de eerste beurt uit, en voltooide scenario's snel in deze run.

Compass is niet gepositioneerd als vervanger voor die klasse. De claim is kleiner: een specialist van 2.6B kan een goed afgebakende WebBrain Compact-beslissing al aan, dus elk browserstap met laag risico hoeft niet langer door een veel grotere planner.

Qwen3.6-35B-A3B is ook een belangrijk referentiepunt, en zijn gelijkspel met Compass op verwachte toolnaam moet niet overlezen worden als gelijke algemene intelligentie. Het is bewijs van taakspecialisatie. Het zegt niets over breed redeneren, coderen, kennis, meertalige breedte of browserbetrouwbaarheid op lange termijn.

## Wat er daarna gebeurt

De evaluatie is net begonnen. We voegen meer browseroppervlakken, langere trajectories, herstel van toolresultaten, gekalibreerd escalatiegedrag en bredere meertalige gevallen toe.

Het werkende roadmap bevat Compass v1.1 en uiteindelijk v2, met meer data, gerichter evaluaties en duidelijkere release-artefacten. Als dat werk lukt, wordt deze privépreview een open-weights-optie voor teams die WebBrain-native Compact-gedrag willen zonder elke actie door een groot cloudmodel te routeren.

## Opmerkingen over reproduceerbaarheid

Elk model in de tabel draaide tegen dezelfde Compact Chrome-harness en dezelfde gestructureerde tool-schema's. De runner vangt het volgende response op en voert de browseractie niet uit, dus deze cijfers zijn routing-metrieken in plaats van end-to-end-slaagpercentages. Providerroutes, samplinggedrag en modelrevisies veranderen allemaal met de tijd, dus lees dit als een gedateerde benchmarkmomentopname in plaats van een staande leaderboard.

Tags: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights

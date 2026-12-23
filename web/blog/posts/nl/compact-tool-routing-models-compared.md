---
title: >
  Compacte tool-routing vergeleken: 10 modellen, van 2B tot 35B
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Een bijgewerkte WebBrain Compact-benchmarktabel die Compass Tiny vergelijkt met Gemma 4, Qwen 3.5, Qwen 3.6, Qwen 3.8, Nanbeige en het basismodel LFM2.5.
excerpt: >
  Zes nieuwe lokale runs breiden de Compact-vergelijking uit. Qwen3.8-27B leidt in strikte exacte-actie-nauwkeurigheid, terwijl een lossere alleen-naam-inclusieve metriek een andere volgorde oplevert.
titleTag: >
  Compacte Tool-routing: 10 Modellen Vergeleken - WebBrain-blog
ogTitle: >
  Compacte tool-routing: 10 modellen vergeleken
ogDescription: >
  De nieuwste WebBrain Compact-routingresultaten voor Compass Tiny, Gemma 4, Qwen, Nanbeige en LFM2.5.
twitterTitle: >
  Compacte tool-routing: de bijgewerkte WebBrain-tabel
twitterDescription: >
  Tien modellen van 2B tot 35B, gemeten op dezelfde Compact browser-tool suite.
lede: >
  **We hebben zes lokale modellen toegevoegd aan de WebBrain Compact-routingbenchmark.** De bijgewerkte tabel beslaat nu 10 modellen van 2B tot 35B. Qwen3.8-27B leidt in strikte exacte-actie-nauwkeurigheid en first-turn structured-call dekking. Een aparte, lossere maat voor de toolfamilie levert een andere volgorde op, maar moet niet worden gelezen als end-to-end scenario-success.
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
----------

## Bijgewerkte resultaten

De suite bevat 100 first-turn prompts en 100 stateful scenario's. Elf scenario's zijn bewust buiten de Compact-modus, waardoor 89 gescoorde scenario's overblijven. **Strikte exacte actie** vereist dat zowel de referentie-toolnaam als de argumenten ervan overeenkomen. **Losse toolfamilie-overeenkomst** geeft ook credit voor alleen-naam-overeenkomsten en terminalproza dat naar de verwachte toolfamilie wordt afgebeeld; het is diagnostisch, geen taak-successcore.

| Model | Parameters | First-turn structured calls | **Strikte exacte actie (/89)** | Losse toolfamilie-overeenkomst (/89) | Losse overeenkomstscore |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B gerapporteerd | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## Wat opvalt

- Qwen3.8-27B heeft het sterkste resultaat voor strikte exacte actie en het hoogste first-turn structured-call percentage.
- Gemma 4 E2B staat alleen bovenaan bij de losse maat: 8 van zijn 45 gecrediteerde uitkomsten zijn exact, terwijl 37 alleen-naam of equivalent proza-credits zijn. Qwen3.8 noteert 17 exacte uitkomsten en 22 aanvullende losse overeenkomsten.
- Modelgrootte alleen is niet het verhaal, maar de losse ranglijst ook niet. De strikte en losse kolommen meten verschillend gedrag en moeten samen worden gelezen.

## Opmerkingen

De zes nieuwe rijen—Gemma 4 E2B, Gemma 4 E4B, Gemma 4 12B QAT, Nanbeige4.2-3B, Qwen3.5-4B en Qwen3.5-2B—werden lokaal uitgevoerd als 4-bit-modellen via LM Studio. De gelijktijdigheid varieerde van een tot vier, dus dit is een kwaliteitstabel, geen snelheidsvergelijking. De weergegeven E4B-rij is zijn tweede concurrency-2 run; de eerste leverde 13 exacte en 42 losse overeenkomsten op, wat bescheiden run-tot-run-variatie illustreert.

De runner registreert de volgende respons van het model zonder de browseractie uit te voeren. Dit zijn routingresultaten, geen end-to-end taakvoltooiingspercentages. De door Sonnet geschreven referentieactie is een regressiedoelwit in plaats van een oracle: een voorzichtig model kan redelijkerwijs inspecteren voordat het handelt. In de gepaarde E2B/Qwen3.8-vergelijking waren alle 19 scenario's die alleen aan E2B werden toegeschreven losse `ideal_name`-uitkomsten, geen exacte actie-en-argument-overeenkomsten.

Tags: #WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny

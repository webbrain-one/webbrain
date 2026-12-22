---
title: >
  Kennismaking met OpenBonsai: open-source tertiaire kwantisatie voor kleine modellen op het apparaat
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai is een open-source Apache-2.0-framework voor tertiaire kwantisatie, dat 9B-modellen zoals Qwen3.5-9B op een enkele RTX 5090 van 18 GB comprimeert naar ~2 GB.
excerpt: >
  Prism ML liet zien dat 9B-modellen met tertiaire gewichten in 2 GB passen, maar het compressiepipeline bleef gesloten. OpenBonsai is een Apache-2.0-recept om je eigen modellen en fine-tunes ternair te maken.
titleTag: >
  Kennismaking met OpenBonsai: Open-Source Tertiaire Kwantisatie - WebBrain-blog
ogTitle: >
  Kennismaking met OpenBonsai: open-source tertiaire kwantisatie voor modellen op het apparaat
ogDescription: >
  OpenBonsai brengt open tertiaire kwantisatie naar lokale AI: comprimeer Qwen3.5-9B van ~18 GB naar ~2 GB in 5 uur op een enkele RTX 5090.
twitterTitle: >
  Kennismaking met OpenBonsai: open-source tertiaire kwantisatie
twitterDescription: >
  Comprimeer 9B-modellen naar ~2 GB met open tertiaire kwantisatie. Met OpenBonsai maak je je eigen modellen en fine-tunes ternair, Prism ML-compatibel.
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ons langetermijndoel voor WebBrain is een WebGPU-model op het apparaat dat in de kern van de browseragent draait.** Recente experimenten met gecombineerde visie-taal- en besluitvormingsmodellen — waaronder [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) en [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) — laten zien dat compacte architecturen dichterbij komen. Maar kleine modellen vanaf nul trainen is niet de enige weg: bekwame basismodellen kleiner maken via tertiaire kwantisatie opent een helemaal andere route.
---

## Het ontbrekende deel van het tertiaire recept

Prism ML demonstreerde wat tertiaire kwantisatie kan met zijn Ternary Bonsai-releases: een 9B-model verpakken in ruwweg 2 GB geheugen door gewichten te beperken tot tertiaire waarden `{-1, 0, +1}`.

De gewichten werden openlijk vrijgegeven, maar het compressiepipeline bleef achter gesloten deuren. Je kon een bestaand tertiair checkpoint finetunen, maar als je je eigen BF16-model of gespecialiseerde fine-tune trainde, was er geen publieke tool om het naar hetzelfde formaat te comprimeren. Van volledige precisie naar tertiaire gewichten blijven een propriëtaire black box.

Dat was het gat dat we wilden dichten.

## Kalibreren tegen redeneringssporen

Een recent papier van Intel Labs China (Wang et al., *"Attend to Your Own Thoughts"*) gaf het cruciale inzicht.

Traditionele post-training-kwantisatie evalueert het belang van gewichten over generieke tekstcorpora. Maar wanneer een model tot tertiaire precisie gecomprimeerd wordt, spoelt generieke kalibratie de genuanceerde activatiepaden weg die stap-voor-stap redeneren sturen. Wang et al. stelden een andere aanpak voor: kalibreer compressie met de eigen redeneringssporen van het model.

Door de kwantiseerder te conditioneren op de interne activaties die tijdens echt probleemoplossen ontstaan, beschermt het pipeline de gewichten die besluitvorming en planning aandrijven.

We implementeerden en itereerden deze aanpak in ons lab, met autonome agentworkflows om de experimentele lus te versnellen.

## Wat OpenBonsai levert

Het resultaat is **OpenBonsai**, een Apache-2.0-framework dat willekeurige BF16-modellen en fine-tunes comprimeert naar tertiaire gewichten die compatibel zijn met de runtime van Prism ML.

De eerste resultaten op consumentenhardware:

- **Qwen3.5-9B:** ~18 GB (BF16) gecomprimeerd naar ~2 GB in tertiair formaat.
- **Runtime:** Directe drop-in-compatibiliteit met de `llama.cpp`-fork van Prism ML.
- **Hardware-voetafdruk:** End-to-end-compressie duurt ~5 uur op een enkele NVIDIA GeForce RTX 5090.
- **Portabiliteit:** Precies hetzelfde pipeline comprimeerde Qwen3-8B zonder architectuurspecifieke code-aanpassingen.

## Een researchpreview

Dit is een researchpreview, geen voltooid product. Hoewel de gecomprimeerde modellen coherente generaties opleveren met een fractie van het geheugenvoetafdruk, blijft er een meetbaar kwaliteitsverschil ten opzichte van ongecomprimeerde basismodellen en de propriëtaire releases van Prism ML.

In plaats van het pipeline privé te houden tot elke benchmark opgelost was, publiceren we de code, het eerste checkpoint en onze faallogboeken. De repository documenteert onze benchmarks, bekende faalmodi en kalibratie-experimenten die niet lukten, en geeft de community een concrete baseline om op voort te bouwen.

## Bronnen en checkpoints

Het framework en de eerste checkpoints zijn vandaag beschikbaar:

- 🤗 **Modelcheckpoint:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **Code en pipeline:** [esokullu/openbonsai op GitHub](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **Projectdocumentatie:** [openbonsai.org](https://openbonsai.org)

Als je extreme kwantisatie verkent of agents op edge-hardware draait, probeer het eens. Pull requests en replicatierapporten zijn welkom.

Tags: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain

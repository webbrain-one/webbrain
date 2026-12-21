---
title: Introductie van openfal voor lokale beeld- en videogeneratie
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  openfal bedient beeld- en videomodellen op lokale hardware via een API in fal-stijl, met een wachtrij voor verzoeken, een Python SDK en een Studio in de browser.
excerpt: >
  Een lokale inferentieserver voor Qwen-Image-2.1, Wan 2.2 en MiniMax H3 met een API en wachtrij die apps kunnen gebruiken.
keywords:
  - openfal
  - WebBrain
  - local inference
  - image generation
  - video generation
  - self-hosting
  - RTX 5090
tags:
  - openfal
  - image generation
  - video generation
---

**openfal** geeft applicaties een lokale API voor het genereren van beelden en video. Het project ontstond uit verzoeken om video-uitleg in WebBrain. Die verzoeken offline afhandelen vereiste een manier om mediageneratie op dezelfde machine als de browseragent te laten draaien.

## Van prompt naar bestand

Apps kunnen taken indienen via een HTTP-API in fal-stijl of de Python SDK. De server geeft voor elke taak in de wachtrij een verzoek-ID terug. Clients kunnen de status pollen of zich abonneren op server-sent events, en daarna het voltooide beeld of de voltooide video ophalen. De Studio in de browser stelt ontwikkelaars in staat dezelfde workflows interactief uit te proberen.

De API dekt beeldgeneratie en -bewerking met Qwen-Image-2.1, videogeneratie met Wan 2.2 en geselecteerde beeld- en videoworkflows met MiniMax H3. De server luistert standaard op localhost. Met de benodigde modelbestanden en invoer op schijf kan generatie offline draaien.

## Hoe openfal geheugen gebruikt

Deels geïnspireerd door de aanpak van Strata ten aanzien van hardwarelimieten, kan openfal modelblokken tijdens inferentie verplaatsen tussen systeem-RAM en het compute-apparaat. Hierdoor nemen minder modelgewichten tegelijk VRAM in beslag. De geheugeneisen variëren per model en configuratie.

## Wat de RTX 5090-tests maten

In de gepubliceerde tests op één RTX 5090 nam openfal gemiddeld **3.98 seconden** per warm verzoek aan Qwen-Image-2.1 Turbo op 1344 × 768 en acht stappen. De benchmark vergelijkt latentie en piek-VRAM over vier workloads met ComfyUI en vLLM-Omni. De snelste engine verschilde per workload. Het rapport legt verschillen in engine-instellingen en lengtes van video-output vast. [Benchmarkrapport RTX 5090](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## openfal uitvoeren

- [Broncode en setupgids](https://github.com/webbrain-one/openfal)
- [Projectwebsite en quickstart](https://openfal.org/)

openfal is een onafhankelijk project. De servercode is MIT-gelicentieerd en de modelgewichten behouden hun upstream-licenties.

Wanneer je een run deelt op een kleinere GPU, vermeld dan het GPU-model, beschikbare VRAM, checkpoint en generatie-instellingen.

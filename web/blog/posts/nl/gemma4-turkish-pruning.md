---
title: >
  Gemma 4 26B-A4B pruning voor kleine GPU's
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  Een praktische expert-pruning-run van Gemma 4 26B-A4B: verwijder experts met lage activatie voor Turkse+Engelse workloads en herstel de kwaliteit met een korte LoRA-heal.
excerpt: >
  Router-hooks + activeringstelemetrie per expert + chirurgische verwijdering van de long tail + korte LoRA-heal. Vroege run: 128→101 experts per laag, 26B→21B parameters, ~11 GB als 4-bit GGUF, met solide Turkse vloeiendheid en codeprestaties.
cardTitle: >
  Gemma 4 26B-A4B pruning voor kleine GPU's: Turks-eerst, taalagnostische MoE-chirurgie
titleTag: >
  Gemma 4 26B-A4B pruning voor kleine GPU's: Turks-eerst, taalagnostisch - WebBrain-blog
ogTitle: >
  Gemma 4 26B-A4B pruning voor kleine GPU's
ogDescription: >
  128→101 experts/laag, 26B→21B parameters, ~11 GB 4-bit GGUF. Router-hooks + verwijdering van long-tail-experts + korte LoRA-heal.
twitterTitle: >
  Gemma 4 26B-A4B pruning voor kleine GPU's
twitterDescription: >
  Turks-eerst PoC, taalagnostische methode: router-telemetrie, chirurgische expert-pruning, korte LoRA-recovery.
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  Ik pruned Google's Gemma 4 26B-A4B voor een Turkse + Engelse deployment. De proof of concept is Turks-eerst, maar de methode is taalagnostisch: meet welke experts daadwerkelijk worden gebruikt, verwijder de long tail en doe daarna een korte LoRA-heal om te herstellen van de ingrepen.
---

## Waarom dit werkt bij MoE-modellen

MoE-modellen ontwikkelen impliciete specialisatie. In de praktijk splitsen de experts van Gemma 4 zich stiljes op schrift en patronen: CJK-tekens, Cyrillisch, Devanagari, Arabisch schrift, Hangul en meer. Voor Turkse + Engelse workloads activeert een betekenisvolle subset van experts nauwelijks.

## Werkwijze

- Haak aan bij de routers en verzamel activeringsstatistieken per expert op Turkse + code + wiskunde + web-gerichte data.
- Prune langstaart-experts met lage nuttigheid chirurgisch op laagniveau.
- Draai een korte LoRA-heal op Turkse instructiedata zodat het model zich aanpast aan de verkleinde expert-set.

## Vroege resultaten

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> experts per laag</li>
        <li><strong>26B → 21B</strong> parameters (~<strong>21%</strong> kleiner)</li>
        <li>4-bit GGUF-grootte: ~<strong>11 GB</strong></li>
        <li>Past op <strong>24 GB</strong> GPU's; mogelijk op <strong>12 GB</strong> met <strong>IQ4_XS</strong></li>
        <li>Turkse vloeiendheid + code + algemene kennis blijven solide in praktische checks</li>
      </ul>
</div>

## Waarom prune + heal in plaats van opnieuw trainen of gewone finetune?

**Pretraining vanaf nul** kost maanden en grote budgetten en gooit de pretrainingwaarde van Gemma weg. **Alleen finetunen** houdt het volledige zware model. **Prune + heal** behoudt de waardevolle basis en verwijdert wat deze deployment niet gebruikt.

## Waarom dit erna uitmaakt

Zelfs als VRAM goedkoper wordt, willen we gespecialiseerde kleinere modellen naast elkaar (planner, vision, coder). Pruning is het juiste operationele gereedschap: begin vanuit een sterke basis en behoud alleen wat de taak dient.

Modellink: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

Tags: #LLM #MoE #Pruning

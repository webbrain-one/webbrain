---
title: >
  Pag-prune sa Gemma 4 26B-A4B para patakbuhin sa maliliit na GPU
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  Praktikal na pag-prune ng mga expert ng Gemma 4 26B-A4B: alisin ang mga expert na mababa ang activation para sa Turkish+English na workload, pagkatapos ay bawiin ang kalidad sa maikling LoRA heal.
excerpt: >
  Mga router hook + telemetry ng activation ng expert + siruhikal na pag-aalis ng long tail + maikling LoRA heal. Maagang run: 128→101 expert bawat layer, 26B→21B parameter, ~11 GB sa 4-bit GGUF, na may matibay na kakayahan sa Turkish at performance sa code.
cardTitle: >
  Pag-prune sa Gemma 4 26B-A4B para sa maliliit na GPU: siruhan ng MoE na Turkish-first, language-agnostic
titleTag: >
  Pag-prune sa Gemma 4 26B-A4B para sa Maliliit na GPU: Turkish-First, Language-Agnostic - WebBrain Blog
ogTitle: >
  Pag-prune sa Gemma 4 26B-A4B para sa Maliliit na GPU
ogDescription: >
  128→101 expert/layer, 26B→21B parameter, ~11 GB 4-bit GGUF. Mga router hook + pag-aalis ng long-tail expert + maikling LoRA heal.
twitterTitle: >
  Pag-prune sa Gemma 4 26B-A4B para sa Maliliit na GPU
twitterDescription: >
  Turkish-first PoC, language-agnostic na pamamaraan: router telemetry, siruhikal na pag-prune ng expert, maikling LoRA recovery.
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
  Pinuprune ko ang Gemma 4 26B-A4B ng Google para sa Turkish + English deployment. Ang proof of concept ay Turkish-first, ngunit language-agnostic ang pamamaraan: sukatin kung aling mga expert ang talagang ginagamit, alisin ang long tail, pagkatapos ay gumawa ng maikling LoRA heal para makabawi sa mga putol.
---

## Bakit gumagana ito sa mga MoE model

Umuunlad ang mga MoE model ng di-likas na espesyalisasyon. Sa praktika, tahimik na naghihiwalay ang mga expert ng Gemma 4 sa mga script at pattern: mga karakter na CJK, Cyrillic, Devanagari, Arabic script, Hangul, at pa. Para sa Turkish + English workload, isang makahulugang bahagi ng mga expert ay halos hindi kailanman aktibo.

## Paraan

- I-hook ang mga router at mangolekta ng istatistika ng activation bawat-expert sa Turkish + code + math + web-heavy na data.
- Siruhikal na pupuprunehin ang mga long-tail expert na mababa ang kapaki-pakinabang sa antas ng layer.
- Magpatakbo ng maikling LoRA heal sa Turkish instruction data para makaangkop ang model sa nabawasan na hanay ng expert.

## Mga maagang resulta

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> expert bawat layer</li>
        <li><strong>26B → 21B</strong> parameter (~<strong>21%</strong> mas maliit)</li>
        <li>Laki ng 4-bit GGUF: ~<strong>11 GB</strong></li>
        <li>Kasya sa <strong>24 GB</strong> GPU; posible sa <strong>12 GB</strong> na may <strong>IQ4_XS</strong></li>
        <li>Nanatiling matibay ang kakayahan sa Turkish + code + pangkalahatang kaalaman sa mga praktikal na check</li>
      </ul>
</div>

## Bakit mag-prune + mag-heal sa halip na magsanay muli o simpleng finetune?

Ang **pretraining mula sa simula** ay nangangailangan ng mga buwan at malalaking badyet, at itinatapon ang halaga ng pretraining ng Gemma. Ang **finetuning lamang** ay pinapanatili ang buong mabigat na model. Ang **prune + heal** ay pinapanatili ang magandang base at iniaalis ang hindi ginagamit ng deployment na ito.

## Bakit ito mahalaga sa susunod

Kahit lumaki ang murang VRAM, gusto pa rin natin ang mga espesyalisadong maliliit na model na tumatakbo nang magkatabi (planner, vision, coder). Ang pag-prune ay tamang operational tool: magsimula sa malakas na base, panatilihin lamang ang naglilingkod sa trabaho.

Link ng model: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

Mga tag: #LLM #MoE #Pruning

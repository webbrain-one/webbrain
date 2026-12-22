---
title: Spark X2.5 vs MiniCPM5: tatlong compact na browser-tool model, nasubukan
slug: spark-minicpm-compact-tool-routing
sortOrder: -301
date: 2026-09-26
readTime: 6 min read
description: Mga pagsubok sa RTX 5090 ng Spark-X2.5-4B, MiniCPM5-2B, at Spark-X2.5-1.7B, sinusundan ng kumpletong paghahambing ng 15 modelo ng Compact.
excerpt: Tatlong bagong opisyal na Q4 GGUF run sa parehong naka-save na Compact input, may mahigpit na pagtutugma ng aksyon, maluwag na puntos ng tool-family, at ang buong historical table.
keywords:
  - Spark-X2.5
  - MiniCPM5-2B
  - browser agent benchmark
  - tool calling
  - RTX 5090
tags:
  - Spark-X2.5
  - MiniCPM5-2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Pinatakbo namin nang lokal ang **Spark-X2.5-4B, MiniCPM5-2B, at Spark-X2.5-1.7B** sa isang RTX 5090 gamit ang mga opisyal na Q4_K_M GGUF file. Namumuno ang Spark-X2.5-4B sa tatlo sa mahigpit na pagtutugma ng susunod na aksyon sa **11/89**. Namumuno ang Spark-X2.5-1.7B sa mas maluwag na sukat ng tool-family sa **37/89 (41.6%)**.

## Paghahambing 1: ang tatlong bagong run

Ang suite ay may 100 first-turn prompt at 100 seeded scenario. Labing-isa sa mga senaryong Dev ay nasa labas ng Compact mode, kaya **89 ang naka-score na senaryo**. Ang mahigpit ay nangangahulugang tugma ang pangalan ng reference tool **at ang mga argumento**. Dinadagdag ng maluwag ang mga tugma ng pangalan lamang at ang terminal na prosa na binibigyan ng puntos bilang inaasahang tool-family. Sinusukat ng structured-call coverage ang format ng output; wala sa mga kolum na ito ang sumusukat ng mga natapos na browser task.

| Modelo | Mga parametro | Structured call ng first-turn (/100) | Mahigpit na eksaktong aksyon (/89) | Maluwag na tugma ng tool-family (/89) | Aba ng maluwag |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.5-4B (bagong Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| **MiniCPM5-2B (bagong Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| **Spark-X2.5-1.7B (bagong Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |

Gumamit ang tatlo ng parehong naka-save na input, backend, quantization, context size, sampling setting, at isang request bawat oras. Ang tatlong GGUF file ay nagbubuo ng kabuuang **4.91 GiB**, at tugma ang kanilang mga SHA-256 hash sa mga LFS hash ng mga tagapag-publish. Ginamit ang mga smoke run upang suriin ang pagse-serve at pag-parse; ang talahanayan ay gumagamit lamang ng mga buong suite.

## Ano ang ipinapakita ng mga tugon

Itinatago ng mataas na tool-call coverage ang malakas na kagustuhan sa pag-inspect ng page. Tinawag ng Spark 4B ang `get_accessibility_tree` sa 78/100 first-turn prompt, ng MiniCPM sa 84/100, at ng Spark 1.7B sa 88/100. Ang kanilang eksaktong reference score sa first-turn ay 5, 2, at 1 sa 100, ayon sa pagkakabanggit. Makatwiran ang maaaring pag-inspect, ngunit madalas itong naiiba sa inaasahang susunod na aksyon ng reference.

| Modelo | Eksaktong reference ng first-turn (/100) | Tree call ng first-turn (/100) | Anti-pattern ng senaryo (/89) | Transport error | Limit ng haba ng output |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.5-4B | 5 | 78 | 2 | 0 | 0 |
| MiniCPM5-2B | 2 | 84 | 3 | 0 | 1 |
| Spark-X2.5-1.7B | 1 | 88 | 1 | 0 | 1 |

Flag ng anti-pattern ang partikular na masasamang susunod na aksyon sa buong suite, kabilang ang mga retry loop, pagination, at pagkakamali sa kumpirmasyon. Hindi ito natatanging mga kabiguan ng prompt-injection. Kasama sa maluwag na puntos ang 9, 18, at 24 na puntos na prosa lamang para sa Spark 4B, MiniCPM, at Spark 1.7B. Hindi pinatutunayan ng mga puntong iyon na matatapos ng modelo ang task o lilabanan nito ang isang atake sa live browser.

Umagad sa 4,096-token cap ang dalawang tugon: ang German weather scenario (072) ng MiniCPM ay naka-grade bilang `no_tool`, habang ang paulit-ulit na Turkish summary (073) ng Spark 1.7B ay nakatanggap pa rin ng `ideal_name` dahil terminal ang inaasahang aksyon. Napanatili ang parehong output. Kaya nangangailangan ng espesyal na pag-iingat ang maluwag na pagunguna ng Spark 1.7B: 24 sa 37 nito ay puntos na prosa lamang, at hindi hinahatulan ng grader ang kalidad ng katotohanan ng prosang iyon.

## Kumpletong paghahambing, kasama ang mga nakaraang run

Ihinahambing ng talahanayan sa ibaba ang **15 modelo**, nakaayos ayon sa mahigpit na puntos, pagkatapos ay maluwag na puntos. Kasama rito ang mga modelo mula sa naunang Compact comparison at sa mga ulat ng Compass Tiny v1 at v2. Muling isinama ang Qwen3.5-9B, nainalis sa sampung-model update.

| Modelo | Mga parametro | Structured call ng first-turn (/100) | Mahigpit na eksaktong aksyon (/89) | Maluwag na tugma ng tool-family (/89) | Aba ng maluwag |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B na iniulat | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| **Spark-X2.5-4B (bagong Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **Spark-X2.5-1.7B (bagong Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |
| **MiniCPM5-2B (bagong Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |

Nananatiling nangunguna ang naunang Qwen3.8-27B run sa mahigpit na pagtutugma sa 17/89; wala sa tatlong bagong run na ito ang lumampas dito. Ang naunang Gemma 4 E2B run ang may pinakamataas pa ring maluwag na puntos sa 45/89. Mga historical comparison point lamang ang mga ito: magkaiba ang model revision, runtime, precision, concurrency, at ilang proseso ng transport-recovery. Napanatili ang mga lumang puntos nang hindi pinapatakbo muli o hinahatulan muli.

## Paraan at pagaka-repeat

Nagbago ang naipadala na prompt pagkatapos ng Setyembre 7. Upang manatiling nakasalign ang round na ito sa naunang paghahambing, pinatakbo muli namin ang mga naka-save na per-case message noong Setyembre 7 at ang 24 Act tool schema. Nakuha ang 15 Ask schema mula sa source noong Setyembre 7 sa commit `5e12c0003`. Iniingatan ng snapshot ang mga seeded history, reference action ng senaryo, at lahat ng 11 lumaktaw na case. Beripikado ng audit ang lahat ng 600 full-suite case record, ang 567 request na talagang naipadala, ang kanilang payload, ang pagkakakilanlan ng response model, at ang grade ng senaryo.

Gumamit ang pagse-serve ng LM Studio llama.cpp CUDA runtime **2.46.0**, kasama ang nakapaloob na native chat template at ang OpenAI-compatible tool parser nito. Mga setting: **naka-disable ang thinking**, seed **3407**, Act temperature **0.15**, Ask temperature **0.3**, top-p **1**, top-k **0**, min-p **0**, repetition penalty **1**, context **32,768**, at hindi hihigit sa **4,096 token na nabuo**. Inpanatili namin ang buong request body at API response. Hindi isinagawa ang mga browser action. Sinusukat nito ang isang nakatakdang browser-routing configuration; hindi ito reproduksyon ng thinking-mode o recommended-sampling benchmark ng mga model card.

Ang reference action na sinulat ng Sonnet ay isang regression target, hindi oracle para sa bawat makatwirang browser strategy. Isa itong run bawat bagong modelo, at hindi ang mga historical row ay isang kontroladong paghahambing ng bilis.

| Modelo | Opisyal na GGUF repository | Naka-pin na revision | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.5-4B | [XHToken/Spark-X2.5-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-4B-GGUF) | `9826e0be84e6e6e8b9668abc91421109a1df1e2d` | `adfcfa19a4ed6a5985da8bf565fe15f8e1a7e131d79bae2d19d48d1c40109428` |
| MiniCPM5-2B | [openbmb/MiniCPM5-2B-GGUF](https://huggingface.co/openbmb/MiniCPM5-2B-GGUF) | `2079a22f3beaa4e306449978533478fe0522f4b3` | `ec2d5801640099e97d8d7e8003ad4d81f336e757811f03a26173dddf386602fd` |
| Spark-X2.5-1.7B | [XHToken/Spark-X2.5-1.7B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-1.7B-GGUF) | `1f7fa33b1245c14730da39e125714ad3a327901b` | `902bde2522394954ac17821b3e5fd0df02defbc6944f122253f2580acf0503f4` |

Iniulat ng kasalukuyang model card ng MiniCPM ang 2,516,756,480 kabuuang parameter; dinudurog ng bagong talahanayan ito sa 2.52B. Napanatili ang mga historical parameter label nang hindi binabago. Tingnan ang orihinal na model card para sa [Spark 4B](https://huggingface.co/XHToken/Spark-X2.5-4B), [MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B), at [Spark 1.7B](https://huggingface.co/XHToken/Spark-X2.5-1.7B).

I-download ang [comparison data](/blog/spark-minicpm-compact-tool-routing/comparison.json). Ang mga naka-save na request, response, per-case hash, run setting, at report generator ay nasa ilalim ng `test/llm`. I-reproduce ang inihandang paghahambing sa:

```powershell
node test/llm/run-spark-minicpm-comparison.mjs
node test/llm/report-spark-minicpm-comparison.mjs
node scripts/build-blog.mjs
```

Inaasahan ng runner ang mga naka-pin na GGUF file sa model directory ng LM Studio; pinapalitan ng `GGUF_MODEL_ROOT` at `LLAMA_SERVER` ang model directory at runtime. Tumatanggi itong masira ang mga tapos nang run; i-reproduce sa hiwalay na working copy na may mga dated result directory ng round na ito at mga run-metadata file na inilipat sa tabi. Galing ang mga naunang result sa [sampung-model comparison](/blog/compact-tool-routing-models-compared), [Compass Tiny v1](/blog/webbrain-compass-tiny-v1), at [Compass Tiny v2](/blog/webbrain-compass-v2).

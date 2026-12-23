---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7, at mga VLD Model ng WebBrain: Compact na Agent Routing sa NVIDIA RTX 5060
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Frozen na compact agent benchmark na nagkukumpara sa Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5, at LFM3-VLD-2B nang locally sa dalawang NVIDIA RTX 5060 Ti GPU.
excerpt: >
  Opisyal na Q4 GGUF runs ng Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5, at LFM3-VLD-2B sa frozen browser benchmark ng WebBrain, na nagtatampok ng parallel execution sa dalawang RTX 5060 Ti GPU at ng pinalawak na 20-model na historical leaderboard.
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Sinuri namin ang **Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5, at LFM3-VLD-2B** nang locally sa dalawang NVIDIA GeForce RTX 5060 Ti GPU gamit ang opisyal na revision-pinned na Q4_K_M GGUF checkpoints. Isinagawa ng benchmark ang frozen na Setyembre 7 Compact contract ng WebBrain sa 100 first-turn routing prompt at 100 seeded multi-turn scenario.

Pinuno ng mga sinusuring model ang Spark-X2.6-4B sa mahigpit na eksaktong pagtutugma ng aksyon sa **11/89 (12.4%)**. Pinuno naman ang webbrain-compass-vld-tiny-v5 at lfm3-vld-2b sa mas maluwag na pagtutugma ng pamilya ng tool sa **32/89 (36.0%)**.

## Paghahambing: ang mga bagong sinusuring model

Binubuo ng suite ng 100 first-turn prompt at 100 seeded scenario. Labindala pang Dev scenario ang nasa labas ng Compact mode, kaya **89 scenario ang naka-score**. Ang ibig sabihin ng strict ay tumutugma ang susunod na tool call ng model sa pangalan ng reference tool **at sa mga argumento**. Ang loose matching ay dagdag na nagbibigay-puntos sa mga pagtutugma ng pangalan ng tool na may magkakaibang argumento at sa terminal prose na sumasagot sa tanong ng user nang hindi tumatawag ng redundant na tool. Sinusukat ng structured-call coverage kung naglabas ang model ng wastong JSON tool call.

| Model | Mga Parameter | First-turn structured call (/100) | Mahigpit na eksaktong aksyon (/89) | Maluwag na pagtutugma ng pamilya ng tool (/89) | Loose rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (bagong Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (bagong Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (bagong Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (bagong Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (bagong Q4)** | 2B | 87 | 1 | 32 | 36.0% |

Lahat ng model ay gumamit ng parehong frozen na input, quantization (Q4_K_M), deterministic sampling seed (3407), at concurrency=1 sa nakalaan na RTX 5060 Ti hardware. Nagpatakbo nang parallel ang MiniCPM-V-4.7-1B at Liquid AI LFM3-1.7B sa dalawang available na RTX 5060 Ti GPU, sinusundan ng Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5, at LFM3-VLD-2B sa CUDA2. Nai-verify ang mga SHA-256 digest bago ang inference.

## Ano ang ipinapakita ng mga tugon

### Tool calling at mga kagustuhan sa pag-inspeksyon

Naabot ng **Spark-X2.6-4B** at **LFM3-1.7B** ang **100/100** na pagiging-wasto ng structured tool call sa first-turn routing, na nagpapakita ng malakas na pagsunod sa OpenAI function calling schema. Parehong naabot ng **WebBrain-Compass-VLD-Tiny-v5** at **MiniCPM-V-4.7-1B** ang **97/100**, na direktang sinagot ang tatlong conversational query nang hindi tumatawag ng hindi kinakailangang tool, samantalang naabot ng **LFM3-VLD-2B** ang **87/100**, na nilutas ang 13 conversational query sa direktang terminal text.

Gaya ng napansin sa mga naunang compact model test, malakas ang pagkiling ng maliliit na model sa tree inspection kapag haharap sa web navigation task:

| Model | First-turn eksaktong reference (/100) | First-turn tree call (/100) | Anti-pattern ng scenario (/89) | Transport / Server error | Limit sa haba ng output |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** ay tumawag ng `get_accessibility_tree` sa 75/100 first-turn prompt, pababa mula 78/100 sa Spark-X2.5-4B. Tumugma ito sa 11/89 strict action at 29/89 loose action, na hinahabol ang strict score ng nauna nito habang nagpapakita ng matibay na paglaban sa anti-pattern (2 lang hatol na anti-pattern).
- **LFM3-1.7B** ay nagpakita ng malinaw na pagbuti kumpara sa henerasyon ng LFM 2.5: tumalon ang strict score nito sa **10/89** (kumpara sa 4/89 ng LFM2.5-2.6B), habang umabot sa 27/100 ang mga first-turn navigation call nito sa 1 lang anti-pattern sa buong scenario suite. Sa average na 190ms latency kada hakbang sa RTX 5060 Ti, ito ang pinakamabilis na model sa lineup.
- **MiniCPM-V-4.7-1B** ay nagpakita ng mas mataas na pagkakaiba-iba sa unang pagpili ng tool (pagtawag ng fetch_url, click, read_page, at inspect_viewport) at umabot sa **27/89 (30.3%)** na loose tool-family matching, ngunit 2 lang strict match ang naabot dahil sa pagkakaiba ng argumento, kasama ang 4 anti-pattern at 1 context-length error.
- **WebBrain-Compass-VLD-Tiny-v5** ay naabot ang **pinakamataas na loose match score na 32/89 (36.0%)**, na lumampas sa Spark-X2.6-4B (29/89) at base MiniCPM-V-4.7-1B (27/89). Nanguna rin ito sa lahat ng model sa first-turn eksaktong pagtutugma ng reference sa **8/100**, habang may pinakamababang depende sa tree query (50/100). Naka-fine-tune nang espesipiko para sa browser GUI grounding at decision routing, naglabas ito ng 7 strict scenario match (higit sa tatlong beses sa 2 ng base MiniCPM-V) at pinili ang direktang navigation, form input (`type_ax`), at click kaysa pasibong tree query.
- **LFM3-VLD-2B** ay naabot ang **pinakamataas na kasamang loose match score na 32/89 (36.0%)**, na hinahabol ang WebBrain-Compass-VLD-Tiny-v5. Naka-fine-tune gamit ang Pegasus VLD method sa hybrid convolution/attention backbone ng Liquid AI, ipinakita nito ang halos perpektong pag-iwas sa anti-pattern (2/89 lang sa buong scenario suite) at 0 error, na nagpapakita na malaki ang itinaas ng task-specific decision grounding sa kakayahan ng Liquid AI sa compact routing (mula 19/89 hanggang 32/89).

## Progresyon ng henerasyon: Spark, LFM, MiniCPM, at WebBrain VLD

Ang paghahambing ng mga bagong release sa kanilang direktang nauna sa frozen benchmark ng WebBrain ay nagbubunyag ng kapansin-pansing pagpipino ng arkitektura:

1. **Spark-X2.6 vs Spark-X2.5**: Pananatili ng Spark-X2.6-4B ang nangungunang strict execution (11/89) at malinis na 100% structured call fidelity, na may nababang bias sa tree-inspection at pinahusay na throughput ng prompt evaluation sa makabagong Ada/Blackwell tensor core.
2. **Liquid AI LFM3 vs LFM2.5**: Higit sa doble ng LFM3-1.7B ang strict score ng LFM2.5-2.6B (10/89 vs 4/89) habang nangangailangan ng 35% mas kaunting parameter at tumatakbo sa halos 500 token/sec na kabuuang throughput sa llama.cpp.
3. **WebBrain-Compass-VLD-Tiny-v5 vs base MiniCPM-V 4.7**: Kahit pareho silang may compact na 1B arkitektura at 672MB Q4_K_M weight, malaki ang pagbuti ng tool precision sa task-aligned VLD fine-tune ng WebBrain: tumaas ang strict matching mula 2/89 hanggang 7/89, at umabot ang loose matching sa 32/89.
4. **LFM3-VLD-2B vs base LFM3-1.7B**: Ang paglalapat ng VLD decision training ng WebBrain sa 2B hybrid arkitektura ng Liquid AI ay nagdaragdag ng +14.7 percentage point sa loose tool matching (36.0% vs 21.3%), habang pananatili ng napakalinis na execution profile (2 anti-pattern, 0 error). Pareho nang may pantay na unang place ang dalawang WebBrain VLD fine-tune sa lahat ng sinusuring compact model sa tool-family routing.

## Kumpletong paghahambing sa mga historical compact model

Sinasama ng talahanayan sa ibaba ang lahat ng sinusuring model sa Compact frozen contract ng WebBrain, inayos ayon sa strict score, pagkatapos ay loose score:

| Model | Mga Parameter | First-turn structured call (/100) | Mahigpit na eksaktong aksyon (/89) | Maluwag na pagtutugma ng pamilya ng tool (/89) | Loose rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B na-ulat | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (bagong Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (bagong Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (bagong Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (bagong Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (bagong Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## Setup ng hardware at metodolohiya

Isinagawa ang mga run nang locally sa Ubuntu 24.04 na may dalawang **NVIDIA GeForce RTX 5060 Ti** GPU (16GB VRAM kada isa). Tumatakbo ang MiniCPM-V-4.7-1B sa CUDA2 (port 18080) at ang LFM3-1.7B sa CUDA1 (port 18081) nang sabay, sinusundan ng Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5, at LFM3-VLD-2B sa CUDA2.

Ang serving backend ay `llama.cpp` build b11960 na may CUDA acceleration, naka-enable ang Flash Attention, sampling seed 3407, Act temperature 0.15, Ask temperature 0.3, top-p 1, top-k 0, min-p 0, at repetition penalty 1. Ginamit ang mga native Jinja chat template na naka-disable ang reasoning/thinking upang i-benchmark ang core agent routing.

| Model | Opisyal na GGUF repository | Naka-pin na revision | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

I-download ang buong [comparison data](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json). Naka-imbak ang mga raw per-case trace, log, at evidence audit sa ilalim ng `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/`.

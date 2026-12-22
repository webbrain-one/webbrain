---
title: >
  Naihambing ang compact na tool routing: 10 modelo, mula 2B hanggang 35B
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Isang na-update na talahanayan ng benchmark ng WebBrain Compact na naghahambing sa Compass Tiny kasama ang Gemma 4, Qwen 3.5, Qwen 3.6, Qwen 3.8, Nanbeige, at ang base model na LFM2.5.
excerpt: >
  Anim na bagong local run ang nagpapalawak sa Compact comparison. Nangunguna ang Qwen3.8-27B sa mahigpit na exact-action accuracy, habang ang mas maluwag na name-only-inclusive na metric ay nagbubunga ng ibang pagkakasunod.
titleTag: >
  Compact Tool Routing: Naihambing ang 10 Modelo - WebBrain Blog
ogTitle: >
  Compact tool routing: naihambing ang 10 modelo
ogDescription: >
  Ang pinakabagong resulta ng WebBrain Compact routing para sa Compass Tiny, Gemma 4, Qwen, Nanbeige, at LFM2.5.
twitterTitle: >
  Compact tool routing: ang na-update na talahanayan ng WebBrain
twitterDescription: >
  Sampung modelo mula 2B hanggang 35B, sinusukat sa parehong Compact browser-tool suite.
lede: >
  **Nagdagdag kami ng anim na local model sa WebBrain Compact routing benchmark.** Ang na-update na talahanayan ay saklaw ngayon ang 10 modelo mula 2B hanggang 35B. Nangunguna ang Qwen3.8-27B sa mahigpit na exact-action accuracy at sa unang-turn structured-call coverage. Ang hiwalay na mas maluwag na panukat ng tool-family ay nagbubunga ng ibang pagkakasunod, ngunit hindi ito dapat basahin bilang tagumpay ng end-to-end scenario.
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

## Mga na-update na resulta

Ang suite ay naglalaman ng 100 unang-turn prompt at 100 stateful scenario. Labing-isa scenario ang sinadyang nasa labas ng Compact mode, kaya 89 ang naka-score. Ang **mahigpit na exact action** ay nangangailangan ng pagtugma ng reference tool name at ng mga argumento nito. Ang **maluwag na tool-family match** ay nagbibigay din ng credit sa name-only match at sa terminal prose na na-map sa inaasahang tool family; ito ay diagnostic, hindi isang task-success score.

| Modelo | Parameters | Unang-turn structured calls | **Mahigpit na exact action (/89)** | Maluwag na tool-family match (/89) | Maluwag na match rate |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B na-ulat | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## Ang natatanging

- Ang Qwen3.8-27B ang may pinakamalakas na mahigpit na exact-action resulta at ang pinakamataas na first-turn structured-call rate.
- Ang Gemma 4 E2B ang nangunguna lamang sa maluwag na panukat: 8 sa 45 nito na na-credit na resulta ay exact, habang ang 37 ay name-only o katumbas na prose credit. Nagtatala ang Qwen3.8 ng 17 exact na resulta at 22 karagdagang maluwag na match.
- Ang laki ng modelo lamang ay hindi ang kuwento, ngunit hindi rin ang maluwag na ranggo. Ang mahigpit at maluwag na kolum ay sumusukat ng magkaibang pag-uugali at dapat basahin nang sabay.

## Mga tala

Ang anim na bagong row—Gemma 4 E2B, Gemma 4 E4B, Gemma 4 12B QAT, Nanbeige4.2-3B, Qwen3.5-4B, at Qwen3.5-2B—ay pinatakbong lokal bilang 4-bit model sa pamamagitan ng LM Studio. Ang concurrency ay nag-iba mula isa hanggang apat, kaya ito ay quality table, hindi speed comparison. Ang ipinakitang E4B row ay ang ikalawang concurrency-2 run nito; ang una ay nagbubunga ng 13 exact at 42 maluwag na match, na nagpapakita ng modest run-to-run variance.

Inirerekord ng runner ang susunod na response ng modelo nang hindi isinasagawa ang browser action. Ito ay routing result, hindi end-to-end task-completion rate. Ang reference action na sinulat ng Sonnet ay isang regression target sa halip na oracle: ang maingat na modelo ay maaaring makatarungang magsagawa ng inspeksyon bago kumilos. Sa nakapares na E2B/Qwen3.8 comparison, lahat ng 19 scenario na na-credit lamang sa E2B ay maluwag na `ideal_name` resulta, hindi exact action-and-argument match.

Tags: #WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny

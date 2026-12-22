---
title: >
  MiniMax M3 at WebBrain Compass 1.0 ay pumasok sa frozen na benchmark ng planner ng WebBrain
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  Pinatakbo namin ang MiniMax M3 sa pamamagitan ng OpenRouter at ang WebBrain Compass 1.0 sa pamamagitan ng api.webbrain.one laban sa frozen na benchmark ng WebBrain na may 100 kaso para sa first-tool ng browser agent, pagkatapos ay ini-update ang talahanayan ng paghahambing ng Sonnet 4.6.
excerpt: >
  Ang MiniMax M3 ay nakarating sa 75% alignment sa first-tool ng Sonnet, mas mababa sa mas lumang tatakbo ng MiniMax M2.7. Ang WebBrain Compass 1.0 ay umabot sa 73% alignment na may mas mababang gastos ng tatakbo, ngunit mas mataas na latency sa test path na ito.
titleTag: >
  MiniMax M3 at WebBrain Compass 1.0 ay pumasok sa frozen na benchmark ng planner ng WebBrain - WebBrain Blog
ogTitle: >
  MiniMax M3 at WebBrain Compass 1.0 sa frozen na planner bench ng WebBrain
ogDescription: >
  Dalawang bagong hosted OpenAI-compatible na tatakbo ang sumali sa benchmark ng first-tool ng WebBrain: MiniMax M3 sa pamamagitan ng OpenRouter at WebBrain Compass 1.0 sa pamamagitan ng api.webbrain.one.
twitterTitle: >
  Benchmark ng planner para sa MiniMax M3 at WebBrain Compass 1.0
twitterDescription: >
  MiniMax M3: 75% alignment sa Sonnet. WebBrain Compass 1.0: 73%. Parehong frozen na 41-tool WebBrain harness.
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  Nagdagdag kami ng dalawang hosted OpenAI-compatible na planner run sa frozen na first-tool benchmark ng WebBrain: **minimax/minimax-m3** sa pamamagitan ng OpenRouter at **webbrain-cloud 1.0** sa pamamagitan ng `https://api.webbrain.one/v1`. Ang Kagulat ay na hindi tumatalob ang MiniMax M3 sa mas lumang resulta ng MiniMax M2.7 sa harness na ito. Ang WebBrain Compass ay dumaan sa malapit sa likod ng M3 sa alignment sa Sonnet, na may mas mababang gastos para sa replay, ngunit mas mabagal sa endpoint path na ito.
---

## Ang aming pinatakbo

Parehong tatakbo ang gumamit ng parehong 100 single-turn na prompt ng browser-agent at ng parehong frozen baseline na ginagamit namin para sa mga resultang planner na mapaghahambing:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ang compatibility anchor ay ang frozen na May 23, 2026 Sonnet 4.6 WebBrain prompt at 41-tool schema, na may system hash `5c4fac1387025050`. Sumusuporta ang parehong hosted endpoint sa native OpenAI structured tools, kaya ang mga na-publish na tatakbo ay gumamit ng lumang frozen toolset bilang native `tools`, hindi ang text-call fallback na ginamit para sa mga local chat-template compatibility experiment.

Mga result file:

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## Mga pangunahing resulta

| Metriko | MiniMax M3 sa pamamagitan ng OpenRouter | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| Natapos na kaso | 100/100 | 100/100 |
| Error sa transport | 0 | 0 |
| Naka-parse na tool call | 85/100 | 90/100 |
| Mahigpit na eksaktong tugma ng unang tawag | 17/100 | 16/100 |
| Tugma ng pangalan ng tool kumpara sa ideal | 32/100 | 35/100 |
| Tugma sa Sonnet, lahat ng kaso | 75.0% | 73.0% |
| Tugma sa Sonnet, nang may tool ang Sonnet | 73.9% | 72.8% |
| Median latency | 3.1s | 8.8s |
| p95 latency | 8.2s | 47.1s |
| Kabuuang wall time | 214s sa concurrency 2 | 1,388s sa concurrency 1 |
| Inulat na gastos ng tatakbo | $1.06 | $0.12 |

Ang malinis na pagbasa: magandang hosted planner ang MiniMax M3, ngunit hindi ito upgrade sa aming naka-save na resulta ng MiniMax M2.7 para sa partikular na first-tool benchmark na ito. Bahagyang mas mahina ang WebBrain Compass 1.0 sa alignment sa Sonnet, ngunit mas mura sa mga inulat na usage field at nakagawa ng mas maraming naka-parse na tool call.

Kailangan ng latency ng isang paalala. Tumatakbo ang MiniMax M3 sa concurrency 2, na tumutugma sa mas lumang OpenRouter-style na tatakbo. Kailangang tumatakbo ang WebBrain Compass sa concurrency 1; ang pagsubok sa concurrency-2 ay nagdulot ng mga transport failure mula sa environment na ito. Kaya ihambing ang median na latency bawat kaso nang direkta, ngunit ituring ang wall time bilang partikular sa endpoint path.

## MiniMax M3 vs MiniMax M2.7

Ito ang paghahambing na pinaka-napansin ko.

| Model | Naka-parse na tawag | Eksakto | Pangalan | Sonnet lahat | Sonnet may tool | Median | Gastos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

Hindi bumagsak nang katastropiko ang M3. Mas maigi pa ring sinusundan nito ang Sonnet kaysa sa karamihan ng mga local run. Ngunit mas malakas pa rin ang mas lumang resulta ng M2.7 sa lahat ng quality metric na nilalathala namin dito: mas maraming naka-parse na tool call, mas maraming eksaktong unang aksyon, mas mataas na pagkakatugma ng pangalan ng tool, at mas maiging alignment sa Sonnet. Inulat din ng M3 ang mas mataas na gastos para sa replay na ito.

Hindi ibig sabihin na mas mahinang model ang M3 sa pangkalahatan. Isang makitid na first-tool browser-agent routing harness ito, na frozen sa mas lumang WebBrain schema. Ibig sabihin lamang ay hindi dapat tahimik na palitan ang M2.7 ng M3 sa planner table dahil lang mas bago ang pangalan ng model.

## WebBrain Compass 1.0

Dumaan ang WebBrain Compass 1.0 sa kaunti sa ilalim ng MiniMax M3 sa alignment sa Sonnet:

| Model | Naka-parse na tawag | Eksakto | Pangalan | Sonnet lahat | Sonnet may tool | Median | Gastos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

Iba ang profile. Nakagawa ang WebBrain Compass ng mas maraming tool call at ng kaunting mas maiging ideal tool-name score kaysa sa M3, ngunit mas bihira itong tumugma sa mga pinakaagang tool choice ng Sonnet at mas mataas ang latency sa tatakbo na ito. Inulat din nito ang mas mababang gastos para sa 100-case replay.

Para sa paggamit ng produkto, ito ay isang katamtamang default-cloud profile: mura, OpenAI-compatible, may native tool capability, at sapat na malapit sa nangungunang hosted planner tier para maging kapaki-pakinabang. Para sa leaderboard ng benchmark, nasa ilalim ito ng MiniMax M3 at sa itaas ng row ng Qwen 3.5 4B sa all-case Sonnet score.

## Na-update na paghahambing ng Sonnet 4.6

Ginagamit ng talahanayang ito ang naka-save na tatakbo ng Claude Sonnet 4.6 bilang reference sa first-tool. Binibilang ng "Match lahat" ang lahat ng 100 prompt. Binibilang ng "Match nang may tool ang Sonnet" ay ang 92 prompt kung saan naglabas ang Sonnet ng tool call. Ang "Eksakto" at "Pangalan" ay ang mas mahigpit na replay laban sa `expected/NNN.json`, hindi ang Sonnet reference.

| # | Model | Match lahat | Match nang may tool ang Sonnet | Tool-call rate | Valid-name rate | Eksakto | Pangalan | Median |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

Umuusok na ang itaas ng talahanayan, ngunit hindi nagbago ang konklusyon. Ang pinakamahusay na naka-save na resulta ng alignment sa Sonnet ay nananatiling ang cluster ng Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7. Sumali ang MiniMax M3 sa kaunti sa ilalim ng cluster na iyon. Dahil halos doble ang laki ng M3 kaysa sa M2.7, mahirap bigyan ng dahilan ang resultang iyon para sa trabahong ito: mas malaki, mas mahal, at mas mahina sa frozen planner run ay hindi sulit na palitan.

Nasa isang row na mas mababa ang WebBrain Compass 1.0, ngunit ito ang mas kapaki-pakinabang na product story dito. Magandang entrant ito na may libreng tier, at binibigyan nito ang mga tao ng gumagana na WebBrain path kapag wala silang handang local LLM. Dapat din itong patuloy na gumaganda habang tinutune namin ang mga browser-side optimization sa paligid ng hosted route.

## Ano ang nagbago

Para sa hosted planner routing, panatilihin ko ang MiniMax M2.7 sa talahanayan sa harapan ng MiniMax M3 hanggang sa manalo ang M3 sa isang rerun na may mas bagong prompt o ibang tool format. Maganda ang M3, ngunit hindi makatarungan ang frozen WebBrain result para sa pagbabago ng default model, lalo na't halos doble ang laki ng mas bagong model.

Para sa WebBrain Compass, mas product-facing kaysa leaderboard-facing ang resulta. Dumaan ito nang malinis sa lumang structured tool interface, nakumpleto ang lahat ng 100 kaso nang walang transport error sa huling tatakbo, at nanatiling malapit sa hosted MiniMax tier sa alignment sa Sonnet. Kailangan ng latency ng endpoint work, ngunit magamit ang hugis ng quality/cost, at ang libreng tier ay ginagawa itong praktikal na default para sa sinumang gustong subukan ang WebBrain bago mag-set up ng local model.

Ang susunod na makatarungang pagsubok ay ang kasalukuyang production prompt at tool schema, hindi ang frozen noong Mayo 23. Sinasagot ng frozen run ang "paano ito ihahambing sa aming mga historical row?" Sinasagot ng live-schema run ang "saan dapat i-route ng WebBrain ngayon?"

Mga tag: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark

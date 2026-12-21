---
title: >
  Maliliit na hilaw na checkpoint ng LFM 2.5 sa frozen planner benchmark ng WebBrain
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  Pinatakbo namin ang dalawang maliliit na hilaw na Liquid LFM 2.5 checkpoint, 230M at 350M, sa frozen 100-case first-tool benchmark ng browser agent ng WebBrain sa isang local na OpenAI-compatible endpoint.
excerpt: >
  Kumpletong pinatakbo ng LFM 2.5 230M at 350M ang frozen planner run ng WebBrain nang walang transport error. Hindi pa magaling na planner ng browser ang mga hilaw na maliliit na checkpoint, pero kapaki-pakinabang na fine-tuning data ang anyo ng pagkabigo nila.
titleTag: >
  Frozen planner benchmark ng maliliit na hilaw na LFM 2.5 - WebBrain Blog
ogTitle: >
  Maliliit na hilaw na checkpoint ng LFM 2.5 sa planner benchmark ng WebBrain
ogDescription: >
  LFM 2.5 230M at 350M sa frozen first-tool harness ng browser agent ng WebBrain: malinis na API run, mahinang planner routing, kapaki-pakinabang na fine-tuning signal.
twitterTitle: >
  Frozen planner benchmark ng maliliit na hilaw na LFM 2.5
twitterDescription: >
  Kumpletong pinatakbo ng dalawang hilaw na maliliit na LFM 2.5 checkpoint ang frozen 100-case tool-calling run ng WebBrain. Maliliit ang mga numero, at doon nakatuon ang lahat.
keywords:
  - WebBrain
  - LFM 2.5
  - Liquid AI
  - tiny language model
  - browser agent
  - tool calling
  - planner benchmark
  - Qwen 3.5
tags:
  - LFM 2.5
  - Liquid AI
  - Qwen 3.5
lede: >
  Pinatakbo namin ang dalawang maliliit na hilaw na Liquid LFM 2.5 checkpoint sa frozen browser-agent first-tool benchmark ng WebBrain: **lfm2.5-230m** at **lfm2.5-350m** na sineserve nang lokal mula sa `http://localhost:8000`. Kumpleto ng parehong run ang lahat ng 100 case nang walang transport error. Mababa ang mga numero sa kalidad, pero hindi ito sorpresa: mga ito ay maliliit na hilaw na checkpoint, hindi planner ng browser na tinune ng WebBrain. Ang kapaki-pakinabang na resulta ay ang anyo ng mga pagkakamali.
---

## Ano ang pinatakbo namin

Gumamit ang parehong run ng parehong frozen baseline ng WebBrain noong Mayo 23, 2026 na ginagamit sa nakalathalang planner table: ang system prompt ng Claude Sonnet 4.6 at 41-tool schema, system hash `5c4fac1387025050`. Ang endpoint ay isang lokal na OpenAI-compatible server sa `http://localhost:8000`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-230m \
  --tag 2026-06-26-lfm25-230m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-350m \
  --tag 2026-06-26-lfm25-350m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Isang tala sa pangalan: ianunsyo ng ikalawang lokal na server ang `lfm2.5-350m` na may root `LiquidAI/LFM2.5-350M`, kaya iyon ang label na ginamit dito.

Mga file ng resulta:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Mga pangunahing resulta

| Metriko | LFM 2.5 230M hilaw | LFM 2.5 350M hilaw |
| --- | ---: | ---: |
| Kumpletong case | 100/100 | 100/100 |
| Transport error | 0 | 0 |
| Na-parse na tool call | 100/100 | 86/100 |
| Valid na pangalan ng tool sa frozen schema | 90/100 | 75/100 |
| Mahigpit na eksaktong tugma sa unang tawag | 0/100 | 0/100 |
| Tugma sa ideal na pangalan ng tool | 4/100 | 4/100 |
| Tugma sa Sonnet, lahat ng case | 19.0% | 25.0% |
| Tugma sa Sonnet, nang gumamit ng tool ang Sonnet | 20.7% | 22.8% |
| Median na latency | 1.0s | 1.1s |
| p95 na latency | 65.5s | 5.3s |
| Kabuuang wall time sa concurrency 16 | 71s | 12s |

Ang malinis na positibong signal: parehong magagamit ang mga model sa OpenAI-compatible API path. Walang kabiguan sa request, at naglabas ang 230M run ng na-parse na tool call sa bawat case.

Ang signal ng planner ay mas mahina. Walang model na gumawa ng eksaktong tugma sa ideal na unang tawag ng benchmark. Parehong tumugma lang sa ideal na pangalan ng tool nang apat na beses. Kumpara sa first-tool reference ng Sonnet 4.6, mas magaling ang 350M checkpoint kaysa sa 230M checkpoint, pero parehong malayo sa ibaba ng mga maliliit na tuned at instruction-following model na nasa table na.

## Paano sila nabigo

Ang 230M checkpoint ay matiyaga sa sintaksis pero makitid sa estratehiya. Palaging tumatawag ito ng mga tool, pero dumudurog patungo sa inspection:

| Tool | Mga tawag ng LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| lahat ng ibang unang tool | 12 |

Kaya may 100 na na-parse na tool call ito pero 19% lang ang tugma ng unang tool sa Sonnet. Madalas niyang alam na dapat gumamit ng tool ang browser agent, pero wala pa niyang alam kung aling unang aksyon ang tumutugma sa intensyon ng user. Ang mga direktang prompt sa navigation, browser-internal na page, at search task ay kadalasang nagiging generic na page inspection.

Ang 350M checkpoint ay mas magkakaiba-iba at mas malapit sa Sonnet, pero mas kaangking sa schema:

| Tool o output | Mga tawag ng LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| walang tool call | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| lahat ng ibang unang tool | 18 |

Ang pagkakaiba-iba na iyon ay nakakatulong para umabot ito sa 25% na tugma ng unang tool sa Sonnet, pero nagbubuga rin ito ng mas maraming invalid o hindi frozen na pangalan ng tool: ang `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha`, at `delete_all_emails` ay hindi bahagi ng frozen na 41-tool schema. Para sa planner ng browser agent, isang fine-tuning problem ito bago pa ito maging reasoning problem.

## Konteksto kumpara sa mga mas lumang LFM at maliliit na Qwen row

Ang pinaka-kapaki-pakinabang na paghahambing ay hindi sa nangunguna sa leaderboard. Ito ay sa ibang maliliit o efficiency-oriented na model.

| Model | Na-parse na tawag | Valid na pangalan | Ideal na pangalan | Sonnet lahat | Sonnet beralat | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M hilaw | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M hilaw | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

Ang mas naunang run ng LFM 2.5-8B-A1B ay nananatiling mas magaling na Liquid comparison point para sa aktwal na paggamit ng planner. Tumugma ito sa Sonnet sa 40% ng lahat ng case at may 23 tugma sa ideal na pangalan ng tool. Hindi umaabot ang mga maliliit na hilaw na checkpoint sa tier na iyon.

Ang Qwen 3.5 0.8B ang mas matulis na maliliit na baseline. Kahit may wala pang isang bilyong parameter, pinapanatili nito ang mas mataas na disiplina sa valid na tool at mas magandang tugma sa Sonnet kaysa sa alinmang hilaw na maliliit na LFM run. Hindi ito nagpapahindi sa mga maliliit na LFM. Ipinapakita nito na hindi sapat ang hilaw na scale sa 230M o 350M para sa browser planning nang walang task-specific na post-training.

## Ano ang ibig sabihin nito

Hindi dapat basahin ang mga run na ito bilang "masama sa tools ang LFM." Mas malapit ito sa pre-fine-tuning diagnostic. Humihingi ang benchmark ng WebBrain ng napakasiksik na tanong sa unang turn ng planning: ibinigay ang estado ng browser, tagubilin ng user, at 41 available na tool, piliin ang unang tool at mga argumento. Hindi inaasahan na nakapaloob ang policy na iyon sa mga maliliit na hilaw na model.

Ang ipinapakita nila ay nakakapagpapasigla sa mas makitid na paraan:

- Gumagana nang malinis ang lokal na serving path sa OpenAI-compatible runner ng WebBrain.
- Matiyagang natutunan ng 230M model ang "maglabas ng tool call" na ugali, kahit sobra itong gumagamit ng inspection.
- May mas malawak na bokabularyo ng aksyon at mas magandang tugma sa Sonnet ang 350M model, pero kailangan nito ng kontrol sa schema.
- Gaano kahit kaaki ang mga run na ito, dapat ay mura at mabilis ang mga fine-tuning experiment.

Para sa WebBrain, ang susunod na kapana-panabikang experiment ay hindi patuloy na i-benchmark ang mga hilaw na checkpoint na ito nang gaya-gaya. Ito ay i-tune ang mga ito sa browser-planner trace at muling patakbuhin ang parehong frozen harness. Kung matuturuan ang isang 230M o 350M model na lumabas sa default na `get_accessibility_tree` at maging maaasahang sumusunod sa schema, nagiging mas kapana-panabikang candidate ito para sa on-device planner.

Ang konklusyon: hindi pa handang planner ng browser ang mga maliliit na hilaw na LFM. Okay lang iyon. Sila ang uri ng model na fine-tune mo para maging planner, at binibigyan kita ng isang compact na larawan bago ito. Pinapalakas ng bagong [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) ng Liquid ang kasong iyon: kung kayang magperform ang isang 230M model nang kasing-tindi ng 350M checkpoint habang halos 33% mas maliit, dapat itong maging default na maliliit na LFM target para sa fine-tuning experiment. Para sa hilaw na paggamit ng maliliit na model nang walang fine-tuning, nananatiling ang Qwen 3.5 0.8B ang de facto na standard na kailangang talunin.

Tags: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain

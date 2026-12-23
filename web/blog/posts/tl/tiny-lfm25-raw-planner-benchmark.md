---
title: >
  Mga maliit na raw checkpoint ng LFM 2.5 sa frozen planner benchmark ng WebBrain
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  Isinagawa namin ang dalawang maliit na raw Liquid LFM 2.5 checkpoint, 230M at 350M, sa frozen 100-case na first-tool benchmark ng browser agent ng WebBrain sa isang lokal na OpenAI-compatible endpoint.
excerpt: >
  Kumpletong isinagawa ng LFM 2.5 230M at 350M ang frozen WebBrain planner run nang walang transport error. Hindi pa magaling na browser planner ang mga raw maliit na checkpoint, ngunit kapaki-pakinabang ang kanilang anyo ng pagkabigo bilang fine-tuning data.
titleTag: >
  Mga maliit na raw checkpoint ng LFM 2.5 sa frozen planner benchmark ng WebBrain - WebBrain Blog
ogTitle: >
  Mga maliit na raw checkpoint ng LFM 2.5 sa planner benchmark ng WebBrain
ogDescription: >
  LFM 2.5 230M at 350M sa frozen browser-agent first-tool harness ng WebBrain: malinis na mga API run, mahinang planner routing, kapaki-pakinabang na fine-tuning signal.
twitterTitle: >
  Maliit na raw LFM 2.5 planner benchmark
twitterDescription: >
  Kumpletong isinagawa ng dalawang raw maliit na LFM 2.5 checkpoint ang frozen 100-case tool-calling run ng WebBrain. Maliit ang mga numero, at halos iyon ang punto.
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
  Isinagawa namin ang dalawang maliit na raw Liquid LFM 2.5 checkpoint sa frozen browser-agent first-tool benchmark ng WebBrain: **lfm2.5-230m** at **lfm2.5-350m** na nilingkod nang lokal mula sa `http://localhost:8000`. Kumpletong isinagawa ng parehong run ang lahat ng 100 case nang walang transport error. Mababa ang mga numero ng kalidad, ngunit hindi ito kagulat-gulat: mga maliliit na raw checkpoint ang mga ito, hindi WebBrain-tuned na browser planner. Ang kapaki-pakinabang na resulta ay ang anyo ng mga pagkakamali.
---

## Ano ang isinagawa namin

Parehong gumamit ng iisang frozen baseline ng WebBrain noong Mayo 23, 2026 na ginagamit sa naipublikong talahanayan ng planner: ang system prompt ni Claude Sonnet 4.6 at ang 41-tool schema, system hash `5c4fac1387025050`. Ang endpoint ay isang lokal na OpenAI-compatible server sa `http://localhost:8000`.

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

Isang tala sa pagpapangalan: inihayag ng pangalawang lokal na server ang `lfm2.5-350m` na may root `LiquidAI/LFM2.5-350M`, kaya iyon ang ginamit na label dito.

Mga file ng resulta:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Mga pangunahing resulta

| Sukatan | LFM 2.5 230M raw | LFM 2.5 350M raw |
| --- | ---: | ---: |
| Nakumpletong case | 100/100 | 100/100 |
| Transport error | 0 | 0 |
| Nai-parse na tool call | 100/100 | 86/100 |
| Wastong pangalan ng tool sa frozen schema | 90/100 | 75/100 |
| Mahigpit na eksaktong pagtugma ng unang tawag | 0/100 | 0/100 |
| Pagtugma sa ideal na pangalan ng tool | 4/100 | 4/100 |
| Pagtugma sa Sonnet, lahat ng case | 19.0% | 25.0% |
| Pagtugma sa Sonnet, nang gumamit ng tool si Sonnet | 20.7% | 22.8% |
| Median latency | 1.0s | 1.1s |
| p95 latency | 65.5s | 5.3s |
| Kabuuang wall time sa concurrency 16 | 71s | 12s |

Ang malinis na positibong signal: parehong model ay magamit sa pamamagitan ng OpenAI-compatible API path. Walang kabiguan sa request, at naglabas ang 230M run ng nai-parse na tool call sa bawat case.

Ang signal ng planner ay mas mahina. Walang model na gumawa ng eksaktong pagtugma sa ideal na unang tawag ng benchmark. Pareho silang tumugma sa ideal na pangalan ng tool apat na beses lamang. Kumpara sa first-tool reference ni Sonnet 4.6, mas mahusay ang 350M checkpoint kaysa sa 230M checkpoint, ngunit pareho silang malayo sa ilalim ng mga maliliitang tuned at instruction-following model na nasa talahanayan na.

## Paano sila nabigo

Ang 230M checkpoint ay mausisa sa sintaksis at makitid sa estratehiya. Palaging tumatawag ito ng mga tool, ngunit tumutuklo sa pag-inspeksyon:

| Tool | Mga tawag ng LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| lahat ng iba pang unang tool | 12 |

Kaya may 100 nai-parse na tool call ito ngunit 19% lang ang pag-align sa unang tool ni Sonnet. Madalas niyang alam na dapat gumamit ng tool ang isang browser agent, ngunit hindi niya pa alam kung aling unang aksyon ang tumutugma sa intensyon ng user. Ang mga direktang prompt sa pag-navigate, mga browser-internal page, at mga search task ay madalas na nagiging heneryikong pag-inspeksyon ng page.

Ang 350M checkpoint ay mas magkakaiba-iba at mas malapit kay Sonnet, ngunit mas ka-disiplinado sa schema:

| Tool o output | Mga tawag ng LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| walang tool call | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| lahat ng iba pang unang tool | 18 |

Ang pagkakaiba-iba na iyon ang nagtulak sa kanya na umabot sa 25% na pag-align sa unang tool ni Sonnet, ngunit nagdudulot din ito ng mas maraming hindi wasto o hindi frozen na pangalan ng tool: `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha`, at `delete_all_emails` ay hindi bahagi ng frozen 41-tool schema. Para sa isang browser-agent planner, iyon ay problema ng fine-tuning bago maging problema ng pag-iisip.

## Konteksto kumpara sa mga mas lumang LFM at maliliitang Qwen row

Ang pinaka-kapaki-pakinabang na paghahambing ay hindi sa nangunguna sa leaderboard. Ito ay sa iba pang maliliitang o efficiency-oriented na model.

| Model | Nai-parse na tawag | Wastong pangalan | Ideal na pangalan | Sonnet lahat | Sonnet may tool | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M raw | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M raw | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

Ang mas naunang LFM 2.5-8B-A1B run ay nananatiling mas magandang Liquid comparison point para sa aktwal na paggamit ng planner. Tumugma ito kay Sonnet sa 40% ng lahat ng case at may 23 ideal na pagtugma ng pangalan ng tool. Hindi naaabot ng mga maliliitang raw checkpoint ang antas na iyon.

Ang Qwen 3.5 0.8B ang mas matinis na maliliitang baseline. Kahit may wala pang isang bilyong parameter, pinapanatili nito ang mas mataas na disiplina sa wastong tool at mas mahusay na pag-align kay Sonnet kaysa sa alinmang raw maliliitang LFM run. Hindi nito ginagawang hindi kawili-wili ang maliliitang LFM. Ipinapakita nito na hindi sapat ang raw na sukat sa 230M o 350M para sa browser planning nang walang task-specific post-training.

## Ano ang ibig sabihin nito

Hindi dapat basahin ang mga run na ito bilang "mahiwa ang LFM sa tools." Mas malapit ito sa isang pre-fine-tuning diagnostic. Nagtatanong ang benchmark ng WebBrain ng napakasaduling tanong sa unang turno ng planning: batay sa estado ng browser, sa tagubilin ng user, at sa 41 available na tool, piliin ang unang tool at mga argumento. Hindi inaasahan na nakapaloob ang policy na iyon sa maliliitang raw model.

Ang ipinapakita nila ay nakakaengganyo sa mas makitid na paraan:

- Gumagana nang maayos ang lokal na serving path sa OpenAI-compatible runner ng WebBrain.
- Matibay na natutunan ng 230M model ang ugaling "maglabas ng tool call", kahit sobrang gamit nito ng pag-inspeksyon.
- May mas malawak na bokabularyo ng aksyon at mas mahusay na pag-align kay Sonnet ang 350M model, ngunit kailangan nito ng kontrol sa schema.
- Gaano man kaliit ang parehong run, dapat ay murang at mabilis ang mga eksperimento sa fine-tuning.

Para sa WebBrain, ang susunod na kawili-wiling eksperimento ay hindi patuloy na i-benchmark ang mga raw checkpoint na ito nang hindi binabago. Ito ay i-tune ang mga ito sa mga browser-planner trace at muling patakbuhin ang iisang frozen harness. Kung matuturuan ang isang 230M o 350M model na lumabas sa default na `get_accessibility_tree` at maging maaasahan sa pag-sunod ng schema, magiging mas kawili-wili itong kandidato para sa on-device planner.

Ang sa kabuuan: hindi pa handang browser planner ang mga maliliitang raw LFM. Okay lang iyon. Sila ang uri ng model na mine-fine-tune mo upang maging planner, at binibigyan tayo ng run na ito ng isang maiikling larawan bago ang pagbabago. Pinapalakas ng bagong [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) ng Liquid ang hujah na iyon: kung kayang magperform ang isang 230M model kasinghusay ng 350M checkpoint habang halos 33% mas maliit, dapat itong maging default na maliliitang LFM target para sa mga eksperimento sa fine-tuning. Gayunpaman, para sa raw na paggamit ng maliliitang model nang walang fine-tuning, ang Qwen 3.5 0.8B ang nananatiling de facto na pamantayan na dapat tatalunin.

Mga tag: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain

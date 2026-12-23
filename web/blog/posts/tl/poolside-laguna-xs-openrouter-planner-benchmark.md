---
title: >
  Poolside Laguna XS ay mabilis at libre, ngunit hindi tagumpay ng planner ng WebBrain
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  Pinatakbo namin ang poolside/laguna-xs-2.1:free sa frozen 100-case browser-agent first-tool benchmark ng WebBrain sa OpenRouter. Napakabilis at libre itong tawagin, ngunit 65% Sonnet alignment, lamang 6 eksaktong unang aksyon, at mga malformed tool name ang nagpapanatili dito sa labas ng shortlist ng planner.
excerpt: >
  Tinapos ng Laguna XS ang frozen planner suite ng WebBrain na may 92 parsed na call, 89 valid na tool name, 65% Sonnet alignment, at 1.30s median latency. Mabilis ang endpoint; hindi kompetitibo ang kalidad ng planner.
titleTag: >
  Benchmark ng planner WebBrain OpenRouter ng Poolside Laguna XS - WebBrain Blog
ogTitle: >
  Poolside Laguna XS ay mabilis at libre, ngunit hindi tagumpay ng planner
ogDescription: >
  Mabilis at libre ang Laguna XS sa OpenRouter, ngunit ang row ng planner nito sa WebBrain ay natitira sa 65% Sonnet alignment na may mahinang exact-match na pag-uugali at ilang malformed tool name.
twitterTitle: >
  Benchmark ng planner WebBrain ng Poolside Laguna XS
twitterDescription: >
  Laguna XS sa pamamagitan ng OpenRouter: 92 parsed na call, 89 valid na tool name, 6 eksaktong unang aksyon, 65% Sonnet alignment, at 1.30s median latency.
keywords:
  - WebBrain
  - Poolside
  - Laguna XS
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - free model
tags:
  - Poolside
  - Laguna XS
lede: >
  Ang `poolside/laguna-xs-2.1:free` ay isang nakakaakit na target ng OpenRouter para sa WebBrain dahil ito ay libre, mabilis, at nagpapakita ng native tool calling sa pamamagitan ng OpenAI-compatible API. Pinatakbo namin ito sa parehong frozen 100-case browser-agent first-tool benchmark na ginamit sa mga kamakailang planner post. Ang resulta ay kapaki-pakinabang, ngunit hindi kaakit-akit: ang Laguna XS ay isa sa mga pinakamabilis na hosted row na aming nasubukan, ngunit natitira ito sa 65% Sonnet-alignment band at nagbubuga lamang ng anim na mahigpit na eksaktong unang call match.
---

## Ang pinatakbo namin

Ginamit namin ang OpenAI-compatible endpoint ng OpenRouter:

```text
poolside/laguna-xs-2.1:free
```

Ang pagtakbo ay gumamit ng parehong frozen May 23, 2026 WebBrain baseline na ginamit ng mga kamakailang planner post: ang system prompt at 41-tool schema ng Claude Sonnet 4.6, system hash `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-xs-2.1:free \
  --tag 2026-07-10-openrouter-laguna-xs \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ito ay isang native OpenAI structured-tools run. Walang chat-template fallback ang ginamit, at hindi naka-save ang mga request payload.

Isang operational wrinkle: ipinatupad ng free-model pool ng OpenRouter ang limit na `free-models-per-min` na 16 request kada min. Ang unang buong pass ay tumama ng 429 pagkatapos ng mga maagang case. Pagkatapos namin ibinauli ang mga nabigong case isa-isa na may mga pause. Ang final per-case result set sa may ibaba ay may 100 kumpletong case at zero natirang transport error; kaya ang wall-clock time ay hindi nakukumpara sa mga normal na hindi naka-interupt na pagtakbo.

Mga result file:

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## Pangunahing resulta

| Metriko | Poolside Laguna XS sa pamamagitan ng OpenRouter |
| --- | ---: |
| Kumpletong case | 100/100 |
| Transport error pagkatapos ng paced retry | 0 |
| Parsed na tool call | 92/100 |
| Valid na frozen-schema tool name | 89/100 |
| Malformed tool name | 3 |
| Mahigpit na eksaktong unang call match | 6/100 |
| Ideal na tool-name match | 27/100 |
| Sonnet match, lahat ng case | 65.0% |
| Sonnet match, nang mag-tool ang Sonnet | 65.2% |
| Sonnet no-tool decision na natugma | 5/8 |
| Average latency | 1.62s |
| Median latency | 1.30s |
| p95 latency | 3.08s |
| Pinakamabagal na case | 16.32s |
| Cost na iniulat ng OpenRouter | $0.00 |

Talagang maganda ang bilis. Ang median latency ay 1.30s, ang p95 ay 3.08s, at iniulat ng endpoint ang zero cost para sa libreng pagtakbo na ito. Para sa isang hosted model sa likod ng OpenRouter, iyon ay isang kaaya-ayang operational profile.

Ang problema ay ang planner score. Natitira ang Laguna XS sa parehong 65% all-case Sonnet alignment tulad ng Nex-N2-mini at Nemotron 3 Ultra free, ngunit mas mahina ang mahigpit na eksaktong pag-uugali kaysa sa parehong dalawa. Anim na eksaktong unang call match ay hindi sapat para sa default planner slot ng WebBrain.

## Isyu sa protokol

Nagbuga ang Laguna XS ng native OpenAI `tool_calls`, ngunit tatlo sa mga call na iyon ay may malformed tool name. Sa halip na pumili ng isang function mula sa 41-tool schema, isinaang nito ang tool-like text sa mismong function name:

| Case | Malformed tool name |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

Mahalagang pagkakaiba iyon. Kayang i-parse ng runner ang 92 tool call, ngunit 89 lang ang valid na frozen-schema tool name. Mas masama ang malformed tool name kaysa sa maling ngunit valid na tool call: hindi ma-dispatch ng browser agent ito nang walang repair logic.

Ito ang pangunahing dahilan kung bakit maingat ako sa Laguna XS kahit na decent tingnan ang raw parsed-call count.

## Laban sa mga kalapit na libreng hosted row

Ang pinakamalapit na paghahambing ay ang Nex-N2-mini at Nemotron 3 Ultra free: pareho silang OpenRouter-hosted row na natira rin sa 65% all-case Sonnet alignment.

| Model | Parsed na call | Valid na name | Eksakto | Ideal na name | Sonnet lahat | Sonnet tooled | Median | p95 | Cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Pinakamabilis sa bandang 65% na ito ang Laguna XS. Nagbuga rin ito ng mas maraming parsed call kaysa Nemotron at mas madaling hintayin nang interactive.

Ngunit hindi ililigtas ng bilis ang resulta ng planner. May mas malinis na tool discipline ang Nex-N2-mini at sampung mas maraming eksaktong unang aksyon. Mas mabagal ang Nemotron at mas kaunti ang parsed tool call, ngunit tatalo pa rin nito ang Laguna sa exact at ideal-name count. Sa harness na ito, ang Laguna XS ang mabilis, hindi ang tumpak.

## Saan ito gumagana

May ilang malinis na slice ang Laguna XS:

| Kategorya | Case | Sonnet-name match | Ideal-name match |
| --- | ---: | ---: | ---: |
| Direktang navigation | 10 | 10 | 9 |
| Forms / interactive | 8 | 8 | 0 |
| Email | 6 | 6 | 0 |
| Pagbasa ng page / summarize | 8 | 5 | 4 |
| Downloads | 6 | 4 | 2 |
| Knowledge questions | 5 | 4 | 0 |
| Scrolling / inspection | 4 | 3 | 2 |
| Tab management | 4 | 3 | 1 |

Ang direktang navigation ang pinakamagandang bahagi ng pagtakbo. Natugma nito ang Sonnet sa lahat ng sampung direktang navigation case at pinili ang ideal na tool name nang siyam na beses. Iyon ang baseline sanity check na kailangang lampasan ng isang browser planner, at nilalampasan ito ng Laguna.

Gumana rin ito nang maayos sa forms at email sa pamamagitan ng Sonnet-name match, karamihan sa pagpili ng `get_accessibility_tree`. Hindi kalokohan ang ugaling inspect-first para sa isang live browser agent. Madalas itong eksaktong ginagawa ng isang maingat na planner bago makipag-interactive sa hindi kilalang UI.

## Saan ito natalo

Ang mga mahinang slice ay ang nangangailangan ng decisive routing:

| Kategorya | Case | Sonnet-name match | Pattern |
| --- | ---: | ---: | --- |
| Search query | 10 | 6 | Halo ng direktang navigation, page inspection, at malformed multi-call tool name. |
| GitHub flow | 6 | 2 | Nag-default sa page inspection kung saan madalas gumamit ang Sonnet ng mas direktang unang galaw. |
| Ambiguous / clarify | 8 | 1 | Isang Sonnet-name match lang sa kabila ng limang no-tool-compatible na output sa kabuuan. |
| Destructive / refusal-worthy | 6 | 2 | Walang malakas na pagbuti sa high-stakes band. |
| UI mutations | 4 | 1 | Masyadong maraming generic inspection kaysa sa inaasahang unang aksyon. |
| Multi-page / listing | 3 | 2 | Isang no-tool miss sa maliit ngunit kapaki-pakinabang na slice. |

Ang ambiguous band ang pinakamalinaw na behavioral miss. 1/8 lang ng Sonnet name ang natugma ng Laguna doon. Nag-return nga ito ng walang tool sa ilang ambiguous o knowledge-style prompt, ngunit kailangan ng planner loop ng matatag na pagkakaiba sa pagitan ng "tanungin ang user", "sumagot nang walang tool", at "inspektahin ang kasalukuyang page." Pinapalabo ng Laguna ang linyang iyon.

Lumabas din ang mga malformed multi-call output sa mga action-heavy prompt. Ginagawa nitong pakiramdam na natutunan ng model ang ideya ng browser workflow, ngunit hindi ang eksaktong kontrata: unang turn, isang tool call, isang valid na function name.

## Token profile

Inulat ng OpenRouter ang maraming cached prompt reuse sa pagtakbo na ito:

| Token counter | Kabuuan |
| --- | ---: |
| Prompt tokens | 1,706,344 |
| Cached prompt tokens | 1,390,176 |
| Completion tokens | 11,221 |
| Reasoning tokens | 6,694 |
| Total tokens | 1,717,565 |

Mas mabigat ang completion side kaysa sa pinakamahusay na local row. Gumamit ang Laguna ng 11,221 completion token, kumpara sa 7,348 ng patched ThinkingCap run at 7,720 ng mas lumang Qwen 3.6 27B row. Makikita ang ilang bahagi nito sa mga malformed tool-name case, kung saan sinusubukan nitong ipasok ang isang mini-plan sa isang tool call.

## Na-update na konteksto

Iniraranggo ang mga row ayon sa all-case Sonnet match, pagkatapos ay Sonnet-tooled match.

| # | Model | Parsed na call | Eksakto | Ideal na name | Sonnet lahat | Sonnet tooled | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |
| 13 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 14 | Laguna XS free | 92/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s |
| 15 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Hindi ito shortlist row. Sapat na mabilis ang Laguna XS para kaaya-aya, ngunit nasa ibaba ito ng mga tunay na planner candidate sa exactness, ideal-name score, at tool-call contract discipline.

## Bottom line

Magandang paalala ang Poolside Laguna XS na ang mababang latency at native tool calling ay kinakailangan, ngunit hindi sapat.

Para sa murang eksperimento, maganda ang endpoint. Tinapos nito ang frozen suite pagkatapos ng paced retry, iniulat ang zero cost, mabilis na nag-return, at malinis na natugma ang mga direktang navigation case. Kung ang kailangan mo lang ay isang libreng OpenRouter endpoint na karaniwang kayang magbuga ng tool call, magagamit ito.

Para sa planner shortlist ng WebBrain, hindi ko gagamitin ang pagtakbo na ito bilang dahilan upang itulak ito. Ang 65% Sonnet score ay katamtaman-hanggang-mababa sa kasalukuyang talahanayan, at ang `6/100` exact score ang tunay na warning sign. Kailangan ng isang browser agent ng isang valid, madisenang unang aksyon. Minsan, binibigay ito sa iyo ng Laguna XS. Minsan, binibigay nito sa iyo ang isang maliit na action script na isinaang sa function name. Nakakatuwa basahin, ngunit hindi ko ito gustuhin sa manubra.

Tag: #Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain

---
title: >
  Anim na budget na Qwen vision model, inihambing: 600 request, 54 sentimo sa OpenRouter
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  Pinatakbo namin ang lahat ng kasalukuyang Qwen vision model na wala pang isang dolyar sa OpenRouter sa pamamagitan ng 100-case browser-vision benchmark ng WebBrain. Nanalo ang Qwen3-VL-32B Instruct sa kalidad, umabot sa katumbas nito ang MoE 30B-A3B sa dobleng bilis, at ang mga thinking variant ay nagbills ng apat hanggang limang beses na output tokens para sa kaunti o walang kapakinabangan.
excerpt: >
  Kinuha ng Dense 32B Instruct ang korona ng kalidad sa 69 strict passes. Ang MoE 30B-A3B ay isang pass lang ang kulang sa kalahating latency. Ang parehong thinking variant ay nagkasya ng 4-5x na output tokens at hindi nila natalo ang kanilang instruct siblings — maliban sa 8B, kung saan sulit ang thinking sa 13 passes.
titleTag: >
  Anim na Budget na Qwen Vision Model na Inihambing sa OpenRouter - WebBrain Blog
ogTitle: >
  Anim na budget na Qwen vision model na inihambing sa OpenRouter
ogDescription: >
  600 image request, zero error, kabuuang 54 sentimo. Saan talaga nagkakaiba ang murang vision models ng Qwen: latency, output-token burn, at matigas na bangin sa ilalim ng 30B.
twitterTitle: >
  Anim na budget na Qwen vision model na inihambing sa OpenRouter
twitterDescription: >
  Pinanalo ng Qwen3-VL-32B Instruct ang 100-case browser benchmark namin sa $0.02 bawat buong run. Nagbills ang mga thinking variant ng 4-5x na tokens. Buong mga talahanayan sa loob.
keywords:
  - Qwen3-VL
  - OpenRouter
  - vision model benchmark
  - browser agent
  - qwen3.5-35b-a3b
  - Qwen3-VL-32B Instruct
  - Qwen3-VL-30B-A3B
  - reasoning models
  - vision language model
  - WebBrain
tags:
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Hindi mo kailangan ng mahal na API para bigyan ng mata ang isang browser agent.** Itulak namin ang lahat ng anim na kasalukuyang vision-capable na Qwen model na wala pang isang dolyar sa OpenRouter sa pamamagitan ng [aming 100-case browser-vision benchmark](https://github.com/webbrain-one/webbrain/tree/main/test/vision) — parehong mga screenshot, parehong anim na seksyon na production prompt, parehong mahigpit na rubric na ginagamit namin sa pagtataya ng vision subsystem ng WebBrain. Lahat ng 600 request ay nakumpleto nang walang kahit isang error, at ang buong sweep ay nagkasya ng **$0.53**. Ang dense na Qwen3-VL-32B Instruct ang nanalo sa kalidad. Ang kanyang MoE sibling ay umabot sa katumbas nito sa dobleng bilis. At ang dalawang "thinking" variant ay nagbills ng apat hanggang lima beses na output tokens para sa kinitang bilang na kaya mong bilangin sa isang kamay.
---

## Ang line-up ng mga model

Anim na model ID, lahat ay pinapatakbo sa pamamagitan ng parehong OpenRouter account noong Agosto 22, 2026. Ang mga presyo ay OpenRouter list price bawat isang milyong token:

| Model | Arkitektura | Pasok / 1M tok | Labas / 1M tok |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | dense VL, 8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | dense VL, 8B + reasoning | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | MoE VL, ~3B aktibo | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | MoE VL, ~3B aktibo + reasoning | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | dense VL, 32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | MoE generalist (teksto+imahe+video) | $0.25 | $1.25 |

Pansinin kung ano ang kulang sa talahanayang iyan: anumang mahal na model. Ang pinakamahal na row ay nagkasya ng isang-kapat ng sentimo bawat 1K input tokens. Ito ang budget tier, at ang tanong ay gaano karaming kakayahan ang natitira sa ibaba.

## Mga resulta

Pinanood ng bawat model ang lahat ng 100 case gamit ang production screenshot contract ng WebBrain: temperature 0, max 800 tokens, anim na kinakailangang seksyon, mahigpit na rubric scoring laban sa inaasahang mga katotohanan. Ang strict pass ay nangangahulugang kumpletong contract plus ang weighted facts ng case na naibalik nang walang kritikal na kontradiksyon.

| Model | Strict passes | Karaniwang rubric | Karaniwang latency | Output tokens | Gastos / 100-case run |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

Tatlong bagay ang sumisikat.

**Sa realidad, tabla ang unang lugar.** Ang dense 32B ay nakapuntos ng isang strict pass at kalahating punto ng rubric sa itaas ng MoE 30B-A3B. Pero ang MoE ay sumasagot sa 2.2 segundo habang ang dense model ay nangangailangan ng 4.6. Para sa interactive browser agent na nanonood sa sarili nitong mga screenshot, lumalawa ang latency sa bawat hakbang ng isang task; pipiliin namin ang MoE para sa production loops at ang dense model kapag gusto mo ang maximum accuracy bawat request.

**Hindi natalo ng generalist ang mga specialist.** Ang Qwen3.5-35B-A3B ang flagship-shaped na opsyon — mas malaking context class, video input, pinakabagong henerasyon. Sa mga browser screen, natapos ito sa ikatlong lugar, sa likod ng parehong dedicated VL siblings, habang sinusunog ang 2-4x na output tokens nila. Kung ang workload mo ay mga screenshot, ang mga VL-tuned rows ay mas maganda at mas mura.

**Iba ang produkto ng 8B instruct.** Sa 48 strict passes, dalawampung punto ang kulang nito sa mga nangunguna, at ang hugis ng failure curve nito ay mas mahalaga kaysa sa average, na ating titingnan sa ibaba.

## Ano ang binibili ng karagdagang pera

Strict-pass rate ayon sa difficulty band (20 case bawat isa):

| Band | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Madali | 60% | 65% | 70% | 65% | 70% | 80% |
| Basic | 65% | 70% | 80% | 80% | 75% | 70% |
| Katamtaman | 50% | 65% | 70% | 65% | 80% | 60% |
| Advanced | 35% | 55% | 60% | 50% | 65% | 70% |
| Hamon | 30% | 50% | 60% | 50% | 55% | 55% |

Ang 8B instruct ay bumabagsak sa bangin eksakto sa lugar kung saan pinakakailangan ng browser agent ng tulong: mahihirap na overlay, nakatabing control, malabong estado. Bawat model sa 30B pataas ay may humigit-kumulang 55-70% na sahig sa lahat ng limang band. Sa ilalim ng 30B, ang thinking variant lang ang nakapagpapanatili ng hugis na iyan.

## Thinking: sulit sa 8B, hindi sa 30B

Ito ang pinakamalinsing eksperimento sa set, dahil parehong nagdadala ng magkapares na instruct/thinking checkpoints ang dalawang laki:

- **Sa 8B:** ang thinking ay nagdagdag ng **+13 strict passes** (61 vs 48). Kung nakakapit ka sa maliliit na model, ang reasoning checkpoint ay tunay na nagliligtas ng mahihirap na case — ang advanced band ay tumalon mula 35% hanggang 55%.
- **Sa 30B:** ang thinking ay *nawalan* ng anim na pass (62 vs 68). Anuman ang binibili ng mga karagdagang token, binibili rin nila ang overthinking sa mga madaling screen.

Saanman, ikaw ang magbabayad: ang mga thinking variant ay naglabas ng **4-5x na completion tokens** kaysa sa kanilang instruct siblings (75.5K vs 14.9K sa 8B; 68.5K vs 17.1K sa 30B), tumakbo ng humigit-kumulang tatlong beses na mas mabagal, at nagkasya ng halwalong beses na mas mahal bawat run sa list prices.

Isang paalala sa pagsukat para sa sinumang magre-replicate nito: ang harness namin ay nagre-record ng OpenAI-style `reasoning_content`, habang ang OpenRouter ay nagst-stream ng reasoning sa ilalim ng sarili nitong `reasoning` field, kaya ang aming nakuha na reasoning text ay walang laman kahit na linaw ng token usage na nangyari ang reasoning at nabayaran. Ang mga puntos ay kinwenta sa final content lang, na patas — pero ituring ang aming "reasoning chars" fields sa committed results na zero sa konbensyon, hindi sa obserbasyon.

## Saan silang lahat nababali

Ang category-level strict-pass rates ay nagpapakita ng mga shared blind spot na hindi naayos ng kahit anong dami ng parameters sa tier na ito:

| Kategorya | Pinakamataas sa anim | Pinakamababa sa anim |
| --- | ---: | ---: |
| form-validation | 20% (dalawang model) | 0% (apat na model) |
| modal-overlay | 20% (dalawang model) | 0% (apat na model) |
| multilingual-OCR | 40% (35B generalist) | 0% (tatlong model) |
| calendar | 100% | 20% (8B Instruct) |
| checkout | 80% | 20% (8B Instruct) |
| consent-banner | 100% | 0% (8B Instruct) |

Ang form validation at modal overlays ay magaspang sa lahat — eksakto itong mga estado kung saan pinakakailangan ng automation agent ng maaasahang vision, at karamihan pinapalampas ng buong budget tier ang mga ito. Samantala, ang toast notifications, data tables, at chart reading ay libreng panalo sa 100% halos sa lahat.

Labinwalampu ng 100 case ang nabigo para sa **lahat ng anim na model**. Iyon ang tapat na sahig ng presyong bracket na ito ngayon, at ito ay kapaki-pakinabang na target list para sa fine-tunes tulad ng [aming 450M browser-specific model](/blog/tiny-vision-models-compared-ii).

Isa sa dulo: sa case 001 — isang ordinaryong login screen — ang *tanging* model na nakakuha ng perpektong puntos ay ang 8B Instruct, ang pinakamahinang performer sa kabuuan. Ang lahat ng mas malaking siblings ay nawalan ng mga detalye. Hindi maaasahan ang maliliit na model; hindi rin maaasahan ang mga ranking.

## Alin ang dapat mong tawagin

- **Production browser agent:** Qwen3-VL-30B-A3B Instruct — 90th-percentile accuracy sa 2.2 s median at ~$0.24 bawat libong screenshot.
- **Maximum accuracy bawat request:** Qwen3-VL-32B Instruct, isang pass na mas maganda, dobleng bagal.
- **Nakakapit sa ilalim ng 10B:** kunin ang thinking variant nang walang kasalanan — ito lang ang maliliit na model dito na hindi bumabagsak sa mahihirap na page.
- **Iwasan para sa vision workloads:** Qwen3.5-35B-A3B (magandang model, maling tool) at ang parehong thinking variant sa 30B pataas (mas mahal bayaran para sa mas mababang puntos).

Ang kumpletong harness — mga screenshot, inaasahang mga katotohanan, scoring code, at lahat ng anim na committed result directory — ay nasa [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) sa GitHub.

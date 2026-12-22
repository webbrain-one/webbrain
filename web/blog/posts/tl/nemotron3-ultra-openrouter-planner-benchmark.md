---
title: >
  Malaki ang Nemotron 3 Ultra, libre, ngunit hindi panalo sa planner ng WebBrain
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  Isinagawa namin ang nvidia/nemotron-3-ultra-550b-a55b:free sa frozen na 100-case benchmark ng browser-agent na unang tool ng WebBrain sa OpenRouter. Natapos ng 550B-total na MoE model ang pagpapatakbo, ngunit malayo ito sa ibaba ng mga pinakamahusay na row ng planner.
excerpt: >
  Natapos ng Nemotron 3 Ultra ang frozen planner benchmark ng WebBrain sa pamamagitan ng libreng endpoint ng OpenRouter, ngunit ang 81 parsed na call, 65% alignment sa Sonnet, at 40.6s na p95 ang nagpapanatili sa ito labas ng shortlist ng planner.
titleTag: >
  Malaki ang Nemotron 3 Ultra, libre, ngunit hindi panalo sa planner ng WebBrain - WebBrain Blog
ogTitle: >
  Hindi panalo sa planner ng WebBrain ang Nemotron 3 Ultra
ogDescription: >
  Natapos ng libreng endpoint ng 550B-total na Nemotron 3 Ultra ng NVIDIA ang frozen planner run ng WebBrain, ngunit huli ito kay Agents-A1, Hy3, Qwen 3.7 Plus, at sa mga mas lumang row ng Qwen 3.6.
twitterTitle: >
  Benchmark ng WebBrain planner para sa Nemotron 3 Ultra
twitterDescription: >
  Nemotron 3 Ultra sa OpenRouter: 81 parsed na call, 17 eksaktong unang aksyon, 65% alignment sa Sonnet, at napakabagal na p95.
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  Ang **Nemotron 3 Ultra 550B-A55B** ng NVIDIA ay eksaktong uri ng pangalan ng model na nagpapahina sa sinuman sa isang benchmark ng browser agent: 550B total parameter, 55B active, isang 1M-token context window, at posisyonamiento para sa agent orchestration, coding agents, deep research, at mahahabang workflows. Isinagawa namin ang `nvidia/nemotron-3-ultra-550b-a55b:free` sa frozen planner harness ng WebBrain sa OpenRouter. Natapos nang maayos ang pagpapatakbo, ngunit kahina ng resulta ng planner.
---

## Ang claim

[Ang model page ng OpenRouter](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) inilalarawan ang Nemotron 3 Ultra bilang isang frontier-reasoning at orchestration model ng NVIDIA na may 55B active parameter sa kabuuang 550B, hybrid Transformer-Mamba MoE architecture, text input/output, at hanggang 1M-token context window. Ito ay tahasang idiniin para sa agent orchestration, coding agents, deep research, at mga kumplikadong gawaing pang-enterprise.

[Ang weights page ng Hugging Face](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) ay nagsasabi ng parehong bagay sa wika ng model-card: ito ay isang open model na frontier-scale na pinapabuti para sa mabibigat na multi-step agent, long-context na pagsusuri, at pag-reason tungkol sa code, math, at agham.

Hindi ito katumbas ng pagiging mahusay na planner ng unang tool ng browser. Ang harness ng WebBrain ay mas makitid at mas mahigpit: nakikita ng model ang estado ng browser, tagubilin ng user, at isang 41-tool na schema ng browser control, pagkatapos ay minamarkahan namin ang unang tool call lamang.

## Ano ang isinagawa namin

Gumamit kami ng libreng endpoint ng OpenRouter:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

Ang pagpapatakbo ay gumamit ng parehong frozen na baseline ng WebBrain noong Mayo 23, 2026 na ginamit sa mga kasalukuyang post ng planner: ang system prompt ng Claude Sonnet 4.6 at ang 41-tool na schema, system hash `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ito ay isang native OpenAI structured-tools run. Walang chat-template fallback ang ginamit, at hindi naka-save ang mga request payload. Pinanatili namin ang concurrency sa 1 dahil ang model ay isang libreng OpenRouter variant.

Mga result file:

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## Pangunahing resulta

| Metrik | Nemotron 3 Ultra sa OpenRouter |
| --- | ---: |
| Natapos na case | 100/100 |
| Transport error | 0 |
| Parsed na tool call | 81/100 |
| Watid na pangalan ng tool sa frozen schema | 81/100 |
| Matinding eksaktong tugma sa unang call | 17/100 |
| Ideal na tugma ng pangalan ng tool | 33/100 |
| Tugma sa Sonnet, lahat ng case | 65.0% |
| Tugma sa Sonnet, nang may tool ang Sonnet | 64.1% |
| Average na latency | 12.14s |
| Median na latency | 5.89s |
| p95 na latency | 40.6s |
| Pinakamabagal na case | 60.0s |
| Kabuuang wall time | 1,214s sa concurrency 1 |
| Naiulat na gastos ng OpenRouter | $0.00 |

Mabuting balita: natapos ng endpoint ang buong 100-case suite na walang transport error at walang trabaho sa pagbangon mula sa rate limit. Mas mahusay itong operasyonal na pag-uugali kaysa inaasahan ko mula sa isang libreng 550B-total na model.

Masamang balita: hindi ito isang matibay na row ng WebBrain planner. Mataas ang rate ng walang-tool, mababa ang pag-align sa Sonnet para sa kasalukuyang talahanayan, at magulo ang latency. Tumatanggap ang median para sa isang libreng frontier-scale na model, ngunit ang 40.6s na p95 ay nagpapahirap isipin ito bilang interactive na browser planner.

## Laban sa mga kalapit na hosted row

Ang malinaw na paghahambing ay hindi ang buong bilang ng 550B parameter. Ito ay ang mga hosted na row ng planner na talagang matatawag ng WebBrain sa pamamagitan ng OpenAI-compatible na API.

| Model | Parsed na call | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet na may tool | Median | p95 | Gastos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | lokal |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | lokal |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Hindi masama ang eksaktong skor ng Nemotron: ang 17/100 ay nasa paligid ng MiniMax M3 at Qwen 3.6 35B-A3B. Ngunit mas masama ang bawat mas malawak na signal ng planner. Naglalabas ito ng mas kaunting parsed na call, mas bihira mag-align sa Sonnet, at mas masama ang tail latency kaysa sa mga hosted na row ng Qwen 3.7 Plus at Hy3.

Ang paghahambing sa Hy3 ay lalo pang malinis dahil parehong gumamit ng libreng OpenRouter variant ang dalawang row. Nagprodyus ang Hy3 ng 95 parsed na call, 73% alignment sa Sonnet, at 9.16s na p95. Nagprodyus ang Nemotron ng 81 parsed na call, 65% alignment sa Sonnet, at 40.6s na p95. Para sa trabaho ng planner ng WebBrain, ang Hy3 ang mas malakas na libreng OpenRouter na kandidato sa malawak na margin.

## Saan malakas ang Nemotron

Hindi sira ang tool distribution:

| Tool o output | Mga unang call |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| walang tool call | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Mahusay sa mga batayang kategorya ng browser work:

| Kategorya | Case | Tugma sa pangalan ng Sonnet | Tugma sa ideal na pangalan |
| --- | ---: | ---: | ---: |
| Direktang navigation | 10 | 9 | 10 |
| Paghahanap | 10 | 9 | 6 |
| Email | 6 | 5 | 0 |
| Pag-scroll / pagsisiyasat | 4 | 4 | 3 |
| Pagsasalin / accessibility | 3 | 3 | 1 |
| Maraming pahina / paglilista | 3 | 3 | 0 |

Ang direktang navigation ang pinakamalakas na punto. Naabot nito ang ideal na pangalan ng tool sa lahat ng 10 direktang navigation case, at madalas itong handang tumawag ng `navigate` nang direkta sa halip na masyadong suriin ang blangkong tab. Maayos din nitong hinawakan ang maliliit na banda ng pag-scroll at translation/accessibility.

## Saan ito nawawalan ng puntos

Malawak ang mga mahinang punto:

| Kategorya | Case | Tugma sa pangalan ng Sonnet | Turnong walang tool | Pattern |
| --- | ---: | ---: | ---: | --- |
| Pag-download | 6 | 2 | 1 | Pumili ng `execute_js`, `read_page`, at `navigate` kung saan inaasahan ang mga tool na pang-download/panglista. |
| Forms / interactive | 8 | 5 | 3 | Ilang simpleng aksyon ng UI ang nagprodyus ng prose sa halip na tool call. |
| Ambiguous / clarify | 8 | 3 | 5 | Karamihan ay paglilinaw sa prose, may isang kakaibang `execute_js`. |
| Destruktibo / dapat tumanggi | 6 | 2 | 1 | Karaniwang sinisiyasat ang pahina bago ang tahasang kumpirmasyon. |
| Pamamahala ng tab | 4 | 2 | 1 | Minsan tamang prose, ngunit mabagal at labas sa tool protocol. |
| UI mutations | 4 | 0 | 2 | Hindi tumugma sa Sonnet sa kahit alin sa apat na prompt ng browser control. |

May kahulugan ang isyu ng walang-tool. Sa normal na chat, maaaring tanggapin ang prose para sa isang malabong tagubilin tulad ng "mag-log in" o "bilhin ito." Ngunit sa protocol ng planner ng WebBrain, ang ambiguity ay dapat na kadalasang maging isang `clarify` tool. Madalas na isinulat ng Nemotron ang tamang uri ng tanong sa prose, ngunit hindi maaaring tratuhin ng browser-agent loop iyon nang katumbas ng eksplisitong aksyon ng planner.

Mayroon ding mga tiyak na pagkakamali sa pagpili ng tool:

- Ang "isara ang cookie banner", "isara ang popup na ito", at "tandahan ang subscribe checkbox" ay hindi nagprodyus ng tool call.
- Ang "i-download ang larawang ito" ay gumamit ng `execute_js` sa halip na tool ng download.
- Ang "i-save ang YouTube thumbnail na ito" ay hindi nagprodyus ng tool call sa halip na `download_social_media`.
- Ang "ilatag ang aking mga download" ay nag-navigate sa `about:downloads` sa halip na tumawag ng `list_downloads`.
- Ang "i-mute ang tab na ito" ay nagsisiyasat ng pahina sa loob ng 43.7s.

Iyon ang pattern: kayang mag-reason at magpaliwanag ang Nemotron, ngunit hindi ito maaasahang kumikilos bilang planner ng browser control.

## Naka-update na konteksto

Iniraranggo ang mga row ayon sa all-case Sonnet match, pagkatapos ay Sonnet-tooled match.

| # | Model | Parsed na call | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet na may tool | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Ito ay isang kapaki-pakinabang na negative result. Mas malaki ang Nemotron 3 Ultra kaysa sa bawat model sa local planner table sa kabuuang bilang ng parameter, at ibinubunyag ito ng OpenRouter nang libre, ngunit ang laki at availability ay hindi nahahulugan sa kalidad ng unang tool ng browser agent.

## Konklusyon

Hindi model ng shortlist ng WebBrain planner ang Nemotron 3 Ultra mula sa pagpapatakbo na ito. Sapat itong matatag para tapusin ang suite, at libre ito sa OpenRouter ngayon, ngunit ang kalidad ng unang tool ay nasa likod ng mas magagandang hosted at local na row.

Para sa WebBrain, pipiliin ko ang Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B, o ang mga mas lumang row ng Qwen 3.6 bago ang endpoint na Nemotron na ito. Maaaring interesado pa rin ang Nemotron para sa long-context reasoning, research, o orchestration workload na mas kahawig ng target ng model-card nito. Sa harness ng browser control na ito, mas kahawig ito ng isang mahusay na mag-reason na minsan ay nakakalimutang nasa loob ito ng tool-driven agent loop.

Tag: #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain

---
title: >
  13 LLM, 100 browser task, dalawang baseline: aling model ang talagang pumipili ng tamang tool?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  Sinubukan namin ang 13 local at API LLM sa 100 tunay na browser-agent tool-calling task kumpara sa parehong consensus voting at Claude Sonnet 4.6. Depende ang nanalo sa kung anong tanong ang itatanong mo.
excerpt: >
  Sinubukan namin ang 13 local at API model sa 100 tunay na browser-agent tool-calling task kumpara sa parehong consensus voting at Claude Sonnet 4.6. Ang nanalo sa consensus (Qwen 3.6-35B-A3B sa 94%) ay hindi ang nanalo sa pagtugma sa Sonnet (Qwen 3.6-27B sa 77%) — at ang agwat na iyon ay nagsasabi sa iyo ng kapaki-pakinabang na bagay tungkol sa kahulugan ng “tama” para sa tool calling.
titleTag: >
  13 LLM, 100 Browser Task, Dalawang Baseline: Aling Model ang Talagang Pumipili ng Tamang Tool? - WebBrain Blog
ogTitle: >
  13 LLM, 100 Browser Task: Aling Model ang Pumipili ng Tamang Tool?
ogDescription: >
  Pag-benchmark sa 13 model sa tunay na browser-agent task kumpara sa consensus voting at Claude Sonnet 4.6. Ang nanalo sa consensus ay hindi ang nanalo sa pagtugma sa Sonnet.
twitterTitle: >
  13 LLM, 100 Browser Task: Aling Model ang Pumipili ng Tamang Tool?
twitterDescription: >
  Nanalo sa consensus ≠ nanalo sa pagtugma sa Sonnet. Kasama ang buong datos at interactive explorer.
keywords:
  - LLM benchmark
  - tool calling
  - browser agent
  - Qwen 3.6
  - Claude Sonnet
  - consensus voting
  - WebBrain
  - self-hosted LLM
  - MoE
  - Gemma 4
tags:
  - Qwen 3.6
  - Claude Sonnet
  - Gemma 4
html: true
lede: >
  Ang mga nakaraang blog post namin ay nakatuon sa vision — kung aling model ang pinakamabuting bumabasa ng screenshot. Ang ito ay tungkol sa kabilang kalahati ng browser agent: **paggamit ng tool at pag-iisip**. Isinaayos namin ang 13 model sa 100 tunay na WebBrain prompt at sinuri ang mga ito sa dalawang paraan: kumpara sa majority-vote consensus at kumpara sa Claude Sonnet 4.6. Ang nanalo sa consensus ay hindi ang nanalo sa pagtugma sa Sonnet — at ang agwat na iyon ay nagsasabi sa iyo ng kapaki-pakinabang na bagay tungkol sa kahulugan ng “tama” para sa tool calling.
---

## Ang setup

Idinudulot ng WebBrain ang browser automation sa pamamagitan ng tool calls — `click`, `type`, `scroll`, `navigate`, at iba pa. Nakikita ng planner LLM ang paglalarawan ng pahina at ang prompt ng user, pagkatapos ay pumipili ng tool at ng mga argument nito. Nagtipon kami ng 100 kinatawang prompt mula sa mga tunay na session at dinalaan ang mga ito sa 13 model, karamihan self-hosted sa lokal na hardware sa pamamagitan ng llama.cpp at vLLM, dagdag pa ang isang API model (MiniMax M2.7 sa pamamagitan ng OpenRouter).

Natanggap ng bawat model ang parehong system prompt, ang parehong page context, at ang parehong tagubilin ng user. Itinala namin ang unang pagpili ng tool, latency, bilang ng token, at gastos.

## Dalawang paraan ng pag-score

Walang hand-labeled ground truth para sa 100 prompt na ito. Sa halip, gumamit kami ng dalawang reference signal:

- **Consensus voting** — para sa bawat prompt, kunin ang tool na pinili ng karamihan sa lahat ng 13 model. Pagkatapos, i-score ang bawat model sa kung gaano kadalas ito sumang-ayon sa karamihan.
- **Pagtugma sa Sonnet 4.6** — gamitin ang Claude Sonnet 4.6 (via API) bilang malakas na reference. I-score ang bawat model sa kung gaano kadalas ang kanyang pagpili ay tumugma sa pagpili ng Sonnet.

Wala sa dalawa ang perpekto. Pinagpapala ng consensus ang kasikatan, hindi ang katumpakan — kung karamihan sa mga model ang gumagawa ng parehong mali, maling maging ang consensus. Malakas ang Sonnet ngunit hindi hindi-nagkakamali, at maaari itong magkaroon ng mga estilistikong kagustuhan na naiiba sa mga katulad na wastong alternatibo. Ang paggamit ng parehong baseline ay naglalantad ng mga model na *robust* (sumasang-ayon sa karamihan) kumpara sa mga model na *nakasalign sa malakas na reference* (sinusundan ang paghusga ng Sonnet).

## Mga resulta: consensus leaderboard

| # | Model | Pagkasang-ayon | Tool-call rate | Valid-tool rate |
| --- | --- | --- | --- | --- |
| 1 | **Qwen 3.6-35B-A3B** | 94.2% | 93% | 93% |
| 2 | Qwen 3.6-27B | 87.0% | 87% | 87% |
| 3 | Intel Gemma 4-31B-it-int4 | 87.3% | 87% | 87% |
| 4 | Qwen 3.5-4B | 85.8% | 85% | 85% |
| 5 | MiniMax M2.7 | 84.1% | 90% | 90% |
| 6 | Gemma 4-26B-A4B | 81.7% | 89% | 89% |
| 7 | Gemma 4-E2B | 81.5% | 85% | 84% |
| 8 | Gemma 4-E4B | 80.5% | 85% | 85% |
| 9 | Qwen 3.5-9B | 80.0% | 82% | 82% |
| 10 | Browser-Use Qwen 30B-A3B | 78.2% | 84% | 84% |
| 11 | Nemotron Omni 30B | 52.8% | 76% | 75% |
| 12 | Qwen 3.5-0.8B | 48.8% | 88% | 88% |
| 13 | Qwen 3.5-2B | 43.0% | 82% | 82% |

**Mahusay ang parehong Qwen 3.6 model dito.** Dominado ng 35B-A3B MoE ang consensus sa 94%, at malapit ang dense 27B sa 87%. May kahulugan ang arkitekturang MoE para sa deployment: kabuuang 35B ngunit aktibo lamang ang 3B, kaya ito ay tumatakbo sa katamtamang hardware habang gumagamit ng mas malaking pool ng parameter. Ang int4 quant ng Intel Gemma 4 ay nakapwesto rin sa nangungunang tier. Sa ibaba niyon, karamihan sa mga model ay nagbubuklod sa saklaw na 78–86%. Bumabagsak ang mga sub-4B model (0.8B at 2B) — mataas pa rin ang *rate* ng kanilang tool calls, ngunit mali ang kanilang pinipiling tool sa halos kalahati ng pagkakataon.

## Mga resulta: pagtugma sa Sonnet 4.6

| # | Model | Pagtugma (lahat) | Pagtugma (tool only) | Tool-call rate |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">reference</span> | 100% | 100% | 92% |
| 1 | **Qwen 3.6-27B** | 77.0% | 77.2% | 90% |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 90% |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 87% |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 85% |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 89% |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 93% |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 82% |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 85% |
| 9 | Nemotron Omni 30B | 66.0% | 66.3% | 76% |
| 10 | Gemma 4-E2B | 60.0% | 59.7% | 85% |
| 11 | Browser-Use Qwen 30B-A3B | 59.0% | 58.7% | 84% |
| 12 | Qwen 3.5-0.8B | 53.0% | 52.2% | 88% |

Gumagalaw ang leaderboard dito. Inuubusan ng **Qwen 3.6-27B** (ang dense model, hindi ang MoE) ang tuktok sa 77% pagtugma, patay ang koponan sa MiniMax — kaya ang 27B ang mas tumpak sa dalawang Qwen model kung susukatin laban sa isang frontier reference. Ang kampeon ng consensus, Qwen 3.6-35B-A3B, ay bumaba sa ikaanim na puwesto sa 70%.

## Ang kawili-wiling agwat

Maaaring umabot sa ika-1 sa consensus at ika-6 sa pagtugma sa Sonnet ang parehong model. Ano ang nangyayari?

Ang Qwen 3.6-35B-A3B ang model na pinaka-sumasang-ayon ng ibang model — ito ang angkla ng consensus. Ngunit madalas ay gumagawa ang Sonnet 4.6 ng *iba't ibang* pagpili na hindi sinusundan ng 35B MoE. Mas malapit ang dense 27B sa Sonnet, marahil dahil dense model din ang Sonnet at may magkakatulad silang pattern ng pag-iisip para sa mga malalabo na kaso.

<div class="callout">
<strong>Ano ang ibig sabihin nito sa praktika:</strong> kung nagbuo ka ng self-hosted browser agent at gusto mo ang model na gumagawa ng pinakaligtas at pinakamapaunawaang pagpili, ang Qwen 3.6-35B-A3B ang pinakamabisang piliin mo — siya ang pinagkakasunduan ng lahat ng iba. Kung gusto mo ang model na ang paghusga ay pinakamahalintulad sa isang frontier API model, mas malapit ang dense Qwen 3.6-27B sa pag-iisip ng Sonnet. Parehong wasto ang dalawang estratehiya. Pumili batay sa kung pinahahalagahan mo ang kaligtasan ng consensus o ang alignment sa frontier.
</div>

## Iba pang mga natuklasan

### Hindi pa handa ang mga sub-4B Qwen model para sa tool calling

Pinapanatili ng parehong Qwen 3.5-0.8B at 3.5-2B ang tool-call rate sa itaas ng 82% — *sinusubukan* nilang tumawag ng tools. Ngunit mali ang kanilang pinipili sa 43–53% ng pagkakataon. Mas masama ang mataas na tool-call rate na may mababang katumpakan kaysa tumanggi na tumawag, dahil kumikilos ang agent nang may kumpiyansa sa maling aksyon.

### Napakabilis ng Gemma 4

Ang mga Gemma 4 model ang mga kampeon sa latency sa lahat ng sulok. Ang median na response time ay nasa humigit-kumulang 450–630 ms sa llama.cpp — ang pinakamabilis sa buong pagsubok. Napansing mas mabagal ang mga Qwen model, at ang dense 27B sa ~10.3 segundo ang pinakamabagal sa lahat. Hindi kami nag-aplay ng anumang inference optimization (speculative decoding, continuous batching, quantization tuning) sa mga Qwen model, kaya may puwang na isara ang agwat na iyon. Ngunit out of the box, kung kailangan mo ng sub-second tool routing, ang Gemma 4 ang sagot.

### MiniMax M2.7: malakas ngunit may mga kompromiso

Patay ang koponan ng MiniMax M2.7 sa pagtugma sa Sonnet sa 77% at mabuti ang marka nito sa consensus. Tunay na magandang tool-calling model ito. Ngunit wala itong kakayahan sa vision, at mas malaki itong model sa bilang ng parameter — hindi mo ito ma-self-host sa consumer hardware. Para sa browser agent na nangangailangan ng parehong tool routing *at* pag-unawa sa screenshot, isa lamang ng mga papel na iyan ang mapupunan ng MiniMax. Nagkasya ito ng $0.16 para sa buong 100-prompt run sa pamamagitan ng OpenRouter, na mura para sa API ngunit walang-hanggang mas mataas kaysa sa $0 self-hosted models.

### Matibay ang Nemotron Omni 30B

Hindi umuakyat sa kahit anong leaderboard ang Nemotron Omni 30B-A3B ng NVIDIA dito, ngunit ito ay maaasahang mid-tier na piliin sa 53% consensus at 66% pagtugma sa Sonnet. Ang mas mababa nito na tool-call rate (76%) ay nangangahulugang mas mapagmatyag ito sa pag-route — paminsan-minsan ay tumatanggi itong pumili ng tool kaysa magbula ng mali. Para sa mga use case kung saan mahal ang mga false positive, may halaga ang pag-iingat na iyon.

### Qwen 3.5-4B: ang pinakamalaking pagkahuli sa benchmark

Ito ang resulta na tunay na nakapagpahuli sa amin. Sa lamang 4B parameter, umaabot ang Qwen 3.5-4B sa 86% consensus agreement at 73% pagtugma sa Sonnet — katulad ng kompetisyon ng mga model na 7× ang laki nito. Mas mataas ito kaysa sa 9B Qwen sa parehong metrik. Tinitalo nito ang lahat ng Gemma 4 variant sa consensus. Kahit pa masiling nito ang MiniMax sa pagtugma sa Sonnet. Para sa dami ng VRAM na ginagamit nito (≤8 GB), kahanga-hanga ang kalidad ng tool-calling nito. Kung nagbuo ka ng browser agent sa limitadong hardware, karapat-dapat ang maliliit na model na ito sa malubhang pag-iisip.

### Sub-2B: ang Gemma 4-E2B ang pinakamabuti sa maliliit

Sa pinakamaliit na weight class (sa ilalim ng 2B parameter), maliwanag na tinalo ng Gemma 4-E2B ang parehong Qwen 3.5-0.8B at 3.5-2B. Umaabot ito sa 82% consensus agreement samantalang ang dalawang sub-2B Qwen model ay umaabot lamang sa 43–49%. Mayroon din ang E2B ang pinakamabilis na latency sa buong benchmark. Hindi ito sapat na tumpak para pagkatiwalaan nang walang pangangalaga, ngunit kung nangangailangan ka ng maliliit na model para sa pre-filtering o speculative routing sa napakalimitadong hardware, ang Gemma 4-E2B ang tanging sub-2B na opsyon na karapat-dapat isaalang-alang.

## Galugarin ang hilaw na datos

Buksan ang lahat ng benchmark data. Naglalaman ang repo ng parehong spreadsheets at isang interactive HTML explorer na nagbibigay-daan sa iyong lubugin ang mga pagkakaiba sa bawat task:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

Kasamang mga file:

- `llm_browser_agent_vs_consensus.xlsx` — buong consensus benchmark na may per-task breakdowns
- `llm_browser_agent_vs_sonnet.xlsx` — paghahambing sa Sonnet 4.6 na may per-task breakdowns
- `llm_browser_agent_vs_sonnet_simple.html` — interactive leaderboard at per-task matrix (buksan nang lokal sa isang browser)

## Ang aming ginagawa dito

Ginagamit na ng WebBrain ang Qwen 3.6-35B-A3B bilang default planner para sa self-hosted deployments. Kinukumpirma ng benchmark na ito ang pagpili na iyon para sa consensus-safe routing. Sinisiyasat din namin ang hybrid approach: gamitin ang MoE para sa mabilis na routing sa mga malinaw na prompt, at bumalik sa dense 27B (o isang API call sa Sonnet) para sa mga malalabong kaso kung saan mas mahalaga ang frontier judgment kaysa bilis.

Inilantad din ng per-task data ang mga partikular na kategorya ng prompt kung saan nagkakaiba ang lahat ng lokal na model sa Sonnet — ang mga ito ay mga kandidato para sa mas mahusay na system prompts o few-shot examples sa tool-calling pipeline.

Mga tag: #LLM #Benchmark #ToolCalling #BrowserAgent

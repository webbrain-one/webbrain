---
title: >
  13 LLM, 100 browser task, dalawang baseline: aling model ang tunay na nakapipili ng tamang tool?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  Nag-benchmark kami ng 13 local at API LLM sa 100 tunay na tool-calling task ng browser agent kumpara sa consensus voting at sa Claude Sonnet 4.6. Depende ang nanalo sa kung anong tanong ang iyong tinatanong.
excerpt: >
  Nag-benchmark kami ng 13 local at API model sa 100 tunay na tool-calling task ng browser agent kumpara sa consensus voting at sa Claude Sonnet 4.6. Ang nanalo sa konsensus (Qwen 3.6-35B-A3B sa 94%) ay hindi ang nanalo sa pagtugma sa Sonnet (Qwen 3.6-27B sa 77%) — at ang agwat na iyon ay nagsasabi ng kapaki-pakinabang na bagay tungkol sa kung ano ang ibig sabihin ng "tama" para sa tool calling.
titleTag: >
  13 LLM, 100 Browser Task, Dalawang Baseline: Aling Model ang Tunay na Nakapipili ng Tamang Tool? - WebBrain Blog
ogTitle: >
  13 LLM, 100 Browser Task: Aling Model ang Nakapipili ng Tamang Tool?
ogDescription: >
  Pag-benchmark ng 13 model sa tunay na browser-agent task kumpara sa consensus voting at Claude Sonnet 4.6. Ang nanalo sa konsensus ay hindi ang nanalo sa pagtugma sa Sonnet.
twitterTitle: >
  13 LLM, 100 Browser Task: Aling Model ang Nakapipili ng Tamang Tool?
twitterDescription: >
  Nanalo sa konsensus ≠ nanalo sa pagtugma sa Sonnet. Kasama ang buong data at interactive explorer.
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
  Ang mga nakaraang blog post namin ay nakatuon sa vision — aling model ang pinakamagaling magbasa ng screenshot. Ang ito ay tungkol sa kabilang kalahati ng browser agent: **paggamit ng tool at pag-iisip**. Isinalanta namin ang 13 model sa 100 tunay na prompt ng WebBrain at nag-scoring ng dalawang paraan: kumpara sa majority-vote consensus at kumpara sa Claude Sonnet 4.6. Ang nanalo sa konsensus ay hindi ang nanalo sa pagtugma sa Sonnet — at ang agwat na iyon ay nagsasabi ng kapaki-pakinabang na bagay tungkol sa kung ano ang ibig sabihin ng "tama" para sa tool calling.
---

## Ang setup

Ipinapadala ng WebBrain ang browser automation sa pamamagitan ng tool calls — `click`, `type`, `scroll`, `navigate`, at iba pa. Nakikita ng planner LLM ang paglalarawan ng pahina at ang prompt ng user, pagkatapos ay pumipili ng tool at ng mga argument nito. Nagtipon kami ng 100 kumakatawang prompt mula sa mga tunay na session at isinalanta ang mga ito sa 13 model, karamihan self-hosted sa local hardware sa pamamagitan ng llama.cpp at vLLM, plus isang API model (MiniMax M2.7 sa pamamagitan ng OpenRouter).

Nakakuha ang bawat model ng parehong system prompt, parehong page context, at parehong tagubilin ng user. Itinala namin ang unang piling tool, latency, bilang ng token, at gastos.

## Dalawang paraan ng pag-scoring

Walang hand-labeled ground truth para sa 100 prompt na ito. Sa halip, gumamit kami ng dalawang reference signal:

- **Consensus voting** — para sa bawat prompt, kunin ang tool na pinili ng karamihan sa lahat ng 13 model. Pagkatapos, i-score ang bawat model base sa kung gaano kadalas ito sumang-ayon sa karamihan.
- **Sonnet 4.6 match** — gamitin ang Claude Sonnet 4.6 (sa pamamagitan ng API) bilang malakas na reference. I-score ang bawat model base sa kung gaano kadalas tumugma ang pinili nito sa pinili ng Sonnet.

Hindi perpekto ang alinman. Gantimpalaan ng konsensus ang kasikatan, hindi ang pagiging tama — kung karamihan ng model ay gumagawa ng parehong pagkakamali, mali ang konsensus. Malakas ang Sonnet ngunit hindi hindi-nagkakamali, at maaari itong magkaroon ng stylistic preference na naiiba sa mga katulad na wastong alternatibo. Sa paggamit ng parehong baseline, lumilitaw ang mga model na *robust* (sumasang-ayon sa karamihan) kumpara sa mga model na *aligned sa malakas na reference* (sinusundan ang paghusga ng Sonnet).

## Mga resulta: consensus leaderboard

| # | Model | Pagsasang-ayon | Rate ng tool call | Rate ng wastong tool |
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

**Parehong model ng Qwen 3.6 ay mahusay dito.** Ang 35B-A3B MoE ang nangingibabaw sa konsensus sa 94%, at ang dense 27B ay malapit sa likod nito sa 87%. Mahalaga ang arkitekturang MoE para sa deployment: 35B kabuuan ngunit 3B lang aktibo, kaya tumatakbo ito sa katamtamang hardware habang gumagamit ng mas malaking pool ng parameter. Ang int4 quant ng Intel Gemma 4 ay napupunta rin sa top tier. Sa ibaba niyon, karamihan ng model ay nagbubuklod sa saklaw na 78–86%. Bumabagsak ang mga sub-4B model (0.8B at 2B) — mataas pa rin ang *rate* ng tool call nila, ngunit malani halos kalahati ng oras ang piniling tool.

## Mga resulta: pagtugma sa Sonnet 4.6

| # | Model | Match (lahat) | Match (tool lang) | Rate ng tool call |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">sanggunian</span> | 100% | 100% | 92% |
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

Dito nagbago ang pagkakasunod ng leaderboard. Ang **Qwen 3.6-27B** (ang dense model, hindi ang MoE) ang kumuha ng nangungunang lugar sa 77% match, nakasabay sa MiniMax — kaya ang 27B ang mas tumpak sa dalawang model ng Qwen kapag sinusukat kumpara sa frontier reference. Ang kampeon sa konsensus, Qwen 3.6-35B-A3B, bumaba sa ika-6 na lugar sa 70%.

## Ang kawili-wiling agwat

Maaaring ika-1 sa konsensus at ika-6 sa pagtugma sa Sonnet ang parehong model. Ano ang nangyayari?

Ang Qwen 3.6-35B-A3B ang model na pinaka-sumasang-ayon ang ibang model — ito ang angkla ng konsensus. Ngunit madalas gumagawa ang Sonnet 4.6 ng *ibang* mga pagpili na hindi sinusunod ng 35B MoE. Mas malapit ang dense 27B sa Sonnet, marahil dahil dense model din ang Sonnet at magkakatulad ang mga pattern ng pag-iisip nila para sa mga malalabo na kaso.

<div class="callout">
<strong>Ano ang ibig sabihin nito sa praktika:</strong> kung nagtatayo ka ng self-hosted browser agent at gusto mo ang model na gumagawa ng pinakaligtas at pinakamapaabot na mga pagpili, ang Qwen 3.6-35B-A3B ang pinakamainam na taya mo — ito ang pinagsasang-ayunan ng lahat. Kung gusto mo ang model na pinakamahalintulad ang paghusga sa isang frontier API model, mas malapit sa pag-iisip ng Sonnet ang dense Qwen 3.6-27B. Parehong wasto ang mga estratehiyang ito. Pumili base sa kung pinahahalagahan mo ang kaligtasan ng konsensus o ang alignment sa frontier.
</div>

## Iba pang mga natuklasan

### Hindi pa handa ang mga sub-4B Qwen model para sa tool calling

Pinananatili ng parehong Qwen 3.5-0.8B at 3.5-2B ang tool-call rate na lampas sa 82% — *sinusubukan* nilang tumawag ng tools. Ngunit mali ang pinili nila 43–53% ng oras. Mas masama ang mataas na tool-call rate na mababa ang tumpak kaysa tumanggi na tumawag, dahil kumikilos ang agent nang may kumpiyansa sa maling aksyon.

### Napakabilis ng Gemma 4

Ang mga model ng Gemma 4 ang nananalo sa latency sa lahat ng larangan. Ang median na response time ay nasa paligid ng 450–630 ms sa llama.cpp — ang pinakamabilis sa buong test. Malinaw na mas mabagal ang mga model ng Qwen, at ang dense 27B sa ~10.3 segundo ang pinakamabagal nang malaki. Hindi kami nag-apply ng anumang inference optimization (speculative decoding, continuous batching, quantization tuning) sa mga model ng Qwen, kaya may puwang na masara ang agwat na iyon. Ngunit out of the box, kung kailangan mo ng sub-second tool routing, ang Gemma 4 ang sagot.

### MiniMax M2.7: malakas ngunit may mga sakripisyo

Nakasabay ang MiniMax M2.7 sa unang lugar sa pagtugma sa Sonnet sa 77% at mahusay ang konsensus nito. Tunay na magandang tool-calling model ito. Ngunit walang kakayahan sa vision ito, at mas malaki itong model sa parameter — hindi mo ito ma-self-host sa consumer hardware. Para sa browser agent na nangangailangan ng parehong tool routing *at* pag-unawa sa screenshot, isa lang sa mga papel na iyon ang magagawa ni MiniMax. Nagkasya ito ng $0.16 para sa buong 100-prompt run sa pamamagitan ng OpenRouter, na mura para sa API ngunit walang katulad na mas mahal kaysa sa mga $0 self-hosted model.

### Matibay ang Nemotron Omni 30B

Hindi nangunguna ang Nemotron Omni 30B-A3B ng NVIDIA sa anumang leaderboard dito, ngunit ito ay maaasahang mid-tier na pinili sa 53% konsensus at 66% pagtugma sa Sonnet. Ang mas mababa nitong tool-call rate (76%) ay nangangahulugang mas mapagmatyag ito sa pag-routing — minsan ay tumatanggi itong pumili ng tool kaysa maghula nang mali. Para sa mga use case na mahal ang mga false positive, may halaga ang pag-iingat na iyon.

### Qwen 3.5-4B: ang pinakamalaking pagkagulat sa benchmark

Ito ang resulta na tunay na nagpakagulat sa amin. Sa 4B parameter lang, umaabot ang Qwen 3.5-4B sa 86% consensus agreement at 73% Sonnet match — kompetitibo sa mga model na 7× ang laki nito. Mas mataas ito kaysa sa 9B Qwen sa parehong metrik. Talo nito ang lahat ng variant ng Gemma 4 sa konsensus. Mas malaki pa nga ito kaysa sa MiniMax sa pagtugma sa Sonnet. Para sa dami ng VRAM na ginagamit nito (≤8 GB), kahanga-hanga ang kalidad ng tool-calling nito. Kung nagtatayo ka ng browser agent sa limitadong hardware, karapat-dapat ang maliliit na model na ito sa malubhang pag-consider.

### Sub-2B: ang Gemma 4-E2B ang pinakamagaling sa maliliit

Sa pinakamaliit na weight class (sa ilalim ng 2B parameter), malinaw na tumatalobong Gemma 4-E2B ang parehong Qwen 3.5-0.8B at 3.5-2B. Umaabot ito sa 82% consensus agreement habang ang dalawang sub-2B Qwen model ay 43–49% lang. Mayroon din ang E2B ang pinakamabilis na latency sa buong benchmark. Hindi ito sapat ang tumpak para pagkatiwalaan nang walang supervisión, ngunit kung kailangan mo ng maliliit na model para sa pre-filtering o speculative routing sa napakaliit na hardware, ang Gemma 4-E2B ang tanging sub-2B na opsyong karapat-dapat isaalang-alang.

## Galugarin ang hilaw na data

Bukas ang lahat ng benchmark data. Naglalaman ang repo ng parehong spreadsheet at isang interactive HTML explorer na nagbibigay-daan sa iyong lubugin ang mga pagkakaiba sa bawat task:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

Mga kasamang file:

- `llm_browser_agent_vs_consensus.xlsx` — buong consensus benchmark na may per-task breakdown
- `llm_browser_agent_vs_sonnet.xlsx` — paghahambing sa Sonnet 4.6 na may per-task breakdown
- `llm_browser_agent_vs_sonnet_simple.html` — interactive leaderboard at per-task matrix (buksan nang lokal sa browser)

## Ang ginagawa namin dito

Ginagamit na ng WebBrain ang Qwen 3.6-35B-A3B bilang default planner para sa self-hosted deployment. Kinukumpirma ng benchmark na ito ang piniling iyon para sa consensus-safe routing. Nag-e-explore din kami ng hybrid approach: gamitin ang MoE para sa mabilis na routing sa mga malinaw na prompt, at bumalik sa dense 27B (o API call sa Sonnet) para sa mga malalabong kaso kung saan mas mahalaga ang frontier judgment kaysa bilis.

Inilantad din ng per-task data ang mga partikular na kategorya ng prompt kung saan nagkakaiba ang lahat ng local model sa Sonnet — mga kandidato ang mga ito para sa mas mahusay na system prompt o few-shot examples sa tool-calling pipeline.

Tags: #LLM #Benchmark #ToolCalling #BrowserAgent

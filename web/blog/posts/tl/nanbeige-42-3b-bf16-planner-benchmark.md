---
title: >
  Lampasan ang Nanbeige 4.2 3B sa sukat nito, pero panalo pa rin ang Qwen 3.5 9B sa amag frozen planner test
slug: nanbeige-42-3b-bf16-planner-benchmark
sortOrder: -110
date: 2026-07-22
readTime: 8 min read
description: >
  Sinubukan namin ang Nanbeige4.2-3B sa BF16 sa isang RTX 5090. Tinalunan ng opisyal nitong agent benchmark ang Qwen 3.5 9B at Gemma 4 12B, pero hindi nailit ng frozen browser-planner replay ng WebBrain ang nangungunang iyon.
excerpt: >
  Naglabas ang Nanbeige 4.2 3B ng 90 na na-parse na tawag, umabot sa 67% na pag-align sa Sonnet, at naghatid ng 1.49s na median ng single-request. Kahanga iyon para sa 4B na kabuuang parameter, pero mas mababa sa Qwen 3.5 9B at Gemma 4 E4B sa amag first-action test.
titleTag: >
  Nanbeige 4.2 3B BF16 WebBrain planner benchmark - WebBrain Blog
ogTitle: >
  Malakas ang Nanbeige 4.2 3B para sa sukat nito, pero hindi tinalunan ang Qwen 3.5 9B dito
ogDescription: >
  Ang bagong 4B-total / 3B-non-embedding model ay nag-aangkin ng mga panalo laban sa Qwen 3.5 9B at Gemma 4 12B. Ang amag frozen browser-agent test ay nakakakita ng mas maliit, pero kapaki-pakinabang pa ring resulta.
twitterTitle: >
  Nanbeige 4.2 3B BF16 browser-planner benchmark
twitterDescription: >
  90 na na-parse na tawag, 67% na pag-align sa Sonnet, 11 eksaktong aksyon, at 1.49s na median sa c=1. Kahanga ang efisiensya ng sukat; walang pagkatalo sa Qwen 3.5 9B sa WebBrain.
keywords:
  - WebBrain
  - Nanbeige
  - Nanbeige 4.2 3B
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
  - vLLM
  - BF16
  - local LLM
  - browser agent
  - tool calling
tags:
  - Nanbeige
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
lede: >
  **Nanbeige4.2-3B** ay gumagawa ng isa sa mga pinakamapanganib na claim ng small model na nakita namin kamakailan. Ipinagbigay ng opisyal nitong card ang mga panalo laban sa Qwen 3.5 9B, Gemma 4 12B, at Gemma 4 E4B sa mahabang listahan ng agent at reasoning benchmark. Medyo nakakalito pero depensable ang pagpapangalan: may humigit-kumulang 4B kabuuang parameter ito at 3B non-embedding parameter. Nag-load kami ng buong BF16 checkpoint sa isang RTX 5090 at pinatakbo ang frozen 100-case first-tool benchmark ng WebBrain. Tunay itong kahusayan para sa sukat nito, madaling i-parse, at katamtaman na mabilis sa single-request na paggamit. Hindi nito nailit ang inaangkin na pagkakasunod-sunod dito: ang malinis na c=1 run ay umabot sa 67% na pag-align sa tool name ng Claude Sonnet 4.6, mas mababa sa Qwen 3.5 9B sa 70% at Gemma 4 E4B sa 68%, habang ang mahigpit na eksakto at ideal na score ng tool ay nalampasan din ng lahat ng tatlong comparison model.
---

## Bakit nakakaaliw ang opisyal na mga numero

[I opisyal na model card ni Nanbeige](https://huggingface.co/Nanbeige/Nanbeige4.2-3B) ay inilalarawan ang 4.2-3B bilang isang compact na agentic model na nakabatay sa isang **Looped Transformer**. Ipinapasa ng arkitektura ang mga nakatagong estado sa pamamagitan ng mga muling ginagamit na transformer layer, na naglalayong palakasin ang epektibong kapasidad nang hindi nagdadagdag ng ibang conventional stack ng parameter.

Iyan ang dahilan kung bakit parehong lumilitaw ang "3B" at "4B" sa paligid ng parehong checkpoint:

| Kahulugan ng sukat | Nanbeige 4.2 |
| --- | ---: |
| Kabuuang parameter | 4B |
| Non-embedding parameter | 3B |

Hindi banayad ang pangunahing paghahambing. Sa talahanayan ng koponan, tinalunan ng Nanbeige 4.2 3B ang lahat ng tatlong mas malaking comparison model sa karamihan ng agent row:

| Opisyal na benchmark | Nanbeige 4.2 3B | Qwen 3.5 9B | Gemma 4 12B | Gemma 4 E4B |
| --- | ---: | ---: | ---: | ---: |
| GDPval rubrics | 74.3 | 61.9 | 68.5 | 31.5 |
| Pinch-Bench V2 | 74.7 | 68.2 | 53.8 | 33.3 |
| Claw-Gym | 65.0 | 56.1 | 40.8 | 16.4 |
| MCP-Atlas | 57.8 | 47.4 | 30.5 | 15.0 |
| SWE-Bench Verified | 63.6 | 53.1 | 44.2 | 14.0 |
| Terminal-Bench 2.0 | 44.1 | 29.2 | 21.1 | 12.4 |

Iyon ang eksaktong mga resulta na nagmotiba sa subok na ito. Ang isang 4B-total na local model na tumatalob sa 10B-total na Qwen at 12B na Gemma ay magiging makabuluhang resulta sa efisiensya, lalo na para sa personal na agent.

Mahalaga, gayunpaman, ang mga tala sa metodolohiya. Sinabi ng Nanbeige na lahat ng nitong pagtataya ay gumagamit ng thinking mode na may `preserve_thinking=true`. Ang ilang agent row ay gumagamit ng sariling scaffold ng koponan; inirerekomenda ng quickstart ang `temperature=1.0`, hanggang sa 65,536 bagong token para sa tool task, ang naka-preserve na pag-iisip sa multi-turn agent, at `tool_call_format="xml"` para sa pinakamahusay na tool-calling performance.

Ibumino ng frozen replay ng WebBrain ang isang ibang sinasadyang mas makitid na tanong: sa isang browser instruction, ang parehong system prompt, at ang parehong 41 tool, ano ang **unang aksyon** ng model?

## Ano ang amag pinatakbo

Ipinagbigay ng local vLLM endpoint:

```text
model id: nanbeige4.2-3b
root: Nanbeige/Nanbeige4.2-3B
dtype: bfloat16
max model length: 32768
max sequences: 16
max batched tokens: 8192
tool parser: nanbeige
reasoning parser: nanbeige
GPU: NVIDIA GeForce RTX 5090, 32 GB
```

Inireserve ng server ang humigit-kumulang 30 GB ng 5090 dahil naka-set ang `gpu-memory-utilization` sa 0.93. Iyon ay **hindi** ang sukat ng weight. Nagpre-allocate ang vLLM ng karamihan ng available VRAM para sa weights, KV cache, at execution buffer kahit na 0% ang GPU utilization.

Pinanatili namin ang historical frozen harness na hindi nagbago:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model nanbeige4.2-3b \
  --tag 2026-07-22-nanbeige42-3b-bf16-c1 \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Itinutukoy nito ang May 23 Claude Sonnet 4.6 WebBrain prompt, ang 41-tool schema nito, at ang system hash `5c4fac1387025050`. Ipinapadala nito ang native OpenAI-style structured tools, gumagamit ng fixed temperature ng Act mode na 0.15, at nagbibigay-daan ng 4,096 output token. Hindi namin pinilitang XML compatibility format ng Nanbeige o dinagdagan ang `preserve_thinking=true` sa template.

Ito ang tamang configuration para sa amag historical first-action comparison. Hindi ito isang reproduction ng sariling benchmark recipe ng Nanbeige.

## Ang malinis na single-request result

| Metriko | Nanbeige 4.2 3B BF16, c=1 |
| --- | ---: |
| Nakumpletong kaso | 100/100 |
| Transport error | 0 |
| Na-parse na tawag | 90/100 |
| Valid na tool name | 89/100 |
| Eksaktong tugma ng unang tawag | 11/100 |
| Tugma ng ideal na tool name | 30/100 |
| Tugma ng Sonnet, lahat ng kaso | 67/100 |
| Tugma ng Sonnet nang nag-tool ang Sonnet | 62/92 (67.4%) |
| Mean latency | 2.07s |
| Median latency | 1.49s |
| p95 latency | 5.38s |
| Pinakamabagal na kaso | 11.11s |
| Wall time ng benchmark | 206.7s |

Ang operasyonal na resulta ay karapat-dapat. Siyamnapung tawag ang na-parse nang native, at ang isa lang ang gumamit ng hindi umiiral na tool name: `scratchpad_read`. Maayos din hawakan ng model ang mga knowledge case na walang tool, tumugma sa Sonnet sa apat sa lima.

Ang kulang sa kalidad ay ang pagpili ng aksyon. Pinili ng Nanbeige ang `get_accessibility_tree` **49 na beses**. Ginawa ito ng Qwen 3.5 9B ng 39 na beses, ng Gemma 4 12B QAT ng 43 na beses, at ng Gemma 4 E4B ng 42 na beses. Ang pagbabasa ng page ay madalas na ligtas na unang galaw, pero madalas na mas espesipikong aksyon ang available sa mga direktang utos ng WebBrain.

Malakas ang ilang resulta ng kategorya:

- direktang nabigasyon: 10/10 na tugma sa Sonnet;
- forms: 8/8;
- email: 5/6;
- pamimili: 4/4;
- pag-scroll at pagsisiyasat: 4/4.

Ipinapaliwanag ng mas mahinang grupo ang kabuuang agwat:

- browser internals: 1/5 na tugma sa Sonnet;
- GitHub: 3/6;
- downloads: 2/6;
- mapanira o refusal-sensitive na prompt: 2/6;
- UI mutation: 1/4.

Sa mga malabong prompt, karaniwan nitong isinulat ang isang paglilinaw sa prose sa halip na tumawag sa available na `clarify` tool. Maaaring makahulugan ito sa semantika, pero hindi ito maaaring i-dispatch bilang isang istrukturadong browser action.

## Ang paghahambing: kapaki-pakinabang, pero malinaw na hindi mantika sa mantika

| Model | Precision / serving path | Concurrency | Na-parse | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet na may tool | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | int4 AutoRound, vLLM | historical c=2 | 90 | 15% | 35% | 70% | 69.6% | 0.91s | 1.65s |
| Gemma 4 E4B | historical LM Studio endpoint | historical c=1 | 87 | 14% | 35% | 68% | 68.5% | 4.51s | 13.80s |
| **Nanbeige 4.2 3B** | **BF16, vLLM native tools** | **1** | **90** | **11%** | **30%** | **67%** | **67.4%** | **1.49s** | **5.38s** |
| Gemma 4 12B QAT | W4A16 QAT, vLLM text calls | 8 | 92 | 14% | 33% | 67% | 67.4% | 0.43s | 0.73s |

Gumagamit ang mga column ng kalidad ng parehong naka-save na kaso at patakaran sa pag-score, kaya kapaki-pakinabang sila. Ang talahanayan ay nananatiling **hindi isang controlled precision o serving comparison**:

- Ang Nanbeige ay buong BF16 checkpoint; ang Qwen ay int4 AutoRound at ang Gemma 12B ay W4A16 QAT checkpoint.
- Irecord ng historical E4B result ang isang LM Studio endpoint pero hindi sapat na checkpoint metadata upang mag-angkin ng controlled quantization comparison.
- Gumamit ang Nanbeige at Qwen ng native structured tools; gumamit ang 12B QAT run ng legacy text-call compatibility.
- Nag-uugma ang concurrency mula isa hanggang walo, at iba-iba na i-tokenize ng mga serving stack ang parehong frozen prompt.
- Gumagamit ang opisyal na recipe ng Nanbeige ng ibang temperature, thinking retention, output budget, tool-call format, at agent scaffold.

Dahil sa mga dahilan iyon, hindi dapat gamitin ang mga halaga ng latency bilang isang purong ranking ng arkitektura. Ang resulta ng kalidad ng first-action ang mas kawili-wili na senyas: sa frozen browser-planner distribution na ito, malapit ang Nanbeige, pero hindi nito tinalunan ang Qwen 3.5 9B o Gemma 4 E4B. Ties nito ang Gemma 4 12B QAT sa pag-align sa Sonnet habang nalalampasan ito ng tatlong eksaktong tugma at tatlong ideal na tool name.

## Totoo ang parallel throughput, pero hindi malinis ang 16

Irecord ng server ang 16 na concurrent sequence, kaya pinatakbo rin namin ang buong replay sa concurrency 8 at stress-tested ang concurrency 16.

| Run | Nakumpleto nang walang transport error | Wall time | Throughput | Median ng request latency | p95 ng request latency | Tugma ng Sonnet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| c=1 | 100/100 | 206.7s | 0.48 req/s | 1.49s | 5.38s | 67% |
| c=8 | 100/100 | 55.5s | 1.80 req/s | 2.90s | 11.32s | 63% |
| c=16 stress | 94/100 | 51.6s | hindi na-score | hindi na-score | hindi na-score | hindi na-score |

Palaki ng eight-way batching ang natapos na throughput ng humigit-kumulang **3.7x**, kahit na mas matagal ang hintay ng bawat indibidwal na request. Pinabuti ng 16-way run ang wall time ng kaunti lang at naglabas ng anim na agarang `fetch failed` na transport error sa unang batch. Isinasa exclude namin ito sa quality scoring sa halip na magkunwari na mga pagkakamali ng model ang mga iyon.

Gumalaw din ang kalidad ng apat na puntos ng Sonnet sa pagitan ng malinis na c=1 at c=8 run. Gumagamit ang frozen harness ng temperature 0.15 sa halip na zero, kaya inaasahan ang ilang sampling variance; maaari ring baguhin ng batching ang numerical execution. Ang resulta ng c=1 ang amag headline quality row, at ang resulta ng c=8 ang pagsukat ng kapasidad.

## Ang praktikal na downside: walang vision

Text model ang checkpoint na ito. Hindi tulad ng mga checkpoint ng Qwen 3.5 9B at Gemma 4 sa paghahambing na ito, hindi nito maaaring suriin ang isang screenshot, basahin ang isang canvas application, bumawi sa isang sirang accessibility tree sa biswal, o magsagawa ng UI OCR nang mag-isa.

Mahalaga iyon para sa WebBrain. Maaari pa ring gumana ang isang compact na text planner sa accessibility tree at nakunang nilalaman ng page, pero hindi ito kumpletong kapalit para sa isang multimodal na local model. Kahanga ang agent efficiency ng Nanbeige; mas makitid ang saklaw ng modality nito.

## Hatol

Hindi walang hype ang Nanbeige 4.2 3B, pero hindi rin ito isang kabiguhan. Ang isang 4B-total / 3B-non-embedding model na naglabas ng 90 structured call, tumutugma sa unang tool ng Sonnet ng 67% ng oras, at nagsisilbi sa 1.49-segundong median ay isang malakas na resulta ng small model.

Hindi lumipat ang mas malakas na pag-angkin. Sa frozen browser-planner test ng WebBrain, **hindi** nito tinalunan ang Qwen 3.5 9B, at hindi nito tinalunan ang Gemma 4 E4B. Ties nito ang quantized Gemma 4 12B QAT run sa pag-align sa Sonnet habang natalo sa mahigpit na ideal-action score.

Ang pinakamapatid na konklusyon ay saklaw, hindi pagtatalo. Nagmula ang mga na-publish na panalo ng Nanbeige sa mahabang-horizon na agent, office, code, at reasoning evaluation sa ilalim ng nirerekomenda nitong thinking-oriented scaffold. Inihiwalay ng amag subok ang isang unang browser action sa ilalim ng fixed historical prompt. Maaaring tama ang mga opisyal na resulta sa kanilang kapaligiran; hindi sila garantiya na mas maganda na irute ng mas maliit na model na ito ang unang tool ng WebBrain.

Para sa isang text-only na local assistant na may mahahabang gawain at Nanbeige-aware na scaffold, karapat-dapat ang release na ito sa mas maraming pagsubok. Para sa kasalukuyang low-latency na browser planner ng WebBrain, **nananatili ang Qwen 3.5 9B bilang mas malakas na small local default**, habang nananatiling praktikal na bentahe ang multimodality ng Gemma.

Naka-save na resulta:

```text
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c1_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c8_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c16_chrome_nanbeige4.2-3b_frozen
```

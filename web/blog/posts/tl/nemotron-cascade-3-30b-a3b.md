---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: may mga GGUF quant na sa wakas ang bukas na agentic-coding MoE ng NVIDIA
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  Inilabas ng NVIDIA ang Nemotron-Labs Cascade-3 30B-A3B noong Disyembre 18, 2026: isang 30B Mamba-hybrid MoE na may 3B aktibong parameter, na-post-train para sa agentic coding gamit ang Cascade RL, at available na ngayon bilang mga GGUF quant mula ~16.7 GiB. SWE-bench Verified 75.7 at Terminal-Bench 2.1 85.3, lahat ay iniulat ng vendor sa ngayon.
excerpt: >
  Ang Cascade-3 ang ikatlong henerasyong bukas na agentic-coding model ng NVIDIA: isang 31.6B Nemotron-H hybrid (23 Mamba, 23 MoE, 6 attention layer) na may 3B aktibong parameter, sinanay sa halos 1M coding at terminal environment. Katumbas nito ang Qwen4-35B-A3B sa Terminal-Bench 2.1 sa 3B aktibo, nagtala ng 75.7 sa SWE-bench Verified, at dahil sa 97 quantization repo ay tumatakbo na ito nang lokal sa wakas — kasya ang Q4_K_M sa ~24.7 GB sa isang 32 GB card o 2x16 GB stack.
titleTag: >
  Pagsusuri sa arkitektura ng Nemotron-Labs Cascade-3 30B-A3B - WebBrain Blog
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: bukas na agentic-coding MoE ng NVIDIA
ogDescription: >
  Arkitektura, pagsasanay na Cascade RL, mga benchmark ng vendor, laki ng GGUF quant, at akma sa lokal na hardware para sa 30B-A3B Nemotron-H hybrid coding model ng NVIDIA.
twitterTitle: >
  Cascade-3 30B-A3B: agentic-coding MoE, available na ngayon ang mga GGUF quant
twitterDescription: >
  31.6B Mamba-hybrid MoE ng NVIDIA na may 3B aktibong parameter: SWE-bench Verified 75.7, Terminal-Bench 2.1 85.3 (iniulat ng vendor). 97 quant repo, Q4_K_M ~24.7 GB.
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Inilabas ng NVIDIA ang [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) sa Hugging Face noong Disyembre 18, 2026, at ito ang agentic-coding model na minarkahan namin sa aming pag-scan noong Disyembre 21 ngunit kinailangang laktawan: noon ay wala pa itong mga GGUF quantization. Nagbago iyon ngayong linggo — mayroon na ngayong 97 quantization repo ang modelo, mula Q2_K sa ~16.7 GiB hanggang Q8_0, at taglay na ng mga kamakailang llama.cpp build ang suportang `nemotron_h` MoE na kailangan upang patakbuhin ito. Para sa isang 3B-active-parameter coding model sa ilalim ng bukas na lisensya, isa itong kandidato sa lokal na inference na sulit talakayin batay sa sarili nitong merito.

## Ano talaga ang Cascade-3

Inilalarawan ng [model card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) ang isang bukas na 30B Mixture-of-Experts model na may humigit-kumulang 3B aktibong parameter, na na-post-train mula sa [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) — ang parehong base ng Nemotron-Cascade 2. Ang post-training recipe ay Cascade RL kasama ang multi-domain on-policy distillation (MOPD), na inilapat sa halos 1M environment at gawain na sumasaklaw sa software engineering, paggamit ng terminal, front-end coding, cybersecurity, at paglikha ng 3D. Ang lisensya ay ang [OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/) — mapagbigay, ngunit hindi Apache/MIT; ituring ito bilang "open weights na may mga tuntunin ng NVIDIA," kaparehong pamilya ng Nemotron 3.5 Decision model na tinalakay namin kanina.

## Arkitektura: isang Mamba-hybrid MoE

Ang architecture string ay `NemotronHForCausalLM` (`nemotron_h`), at hindi karaniwang detalyado ang mga numero mula sa card:

| Katangian | Halaga |
| --- | --- |
| Kabuuang parameter | 31,577,937,344 (~31.6B) |
| Mga aktibong parameter | ~3B (ang designasyong A3B) |
| Mga layer | 52: 23 Mamba, 23 MoE, 6 attention |
| Laki ng hidden | 2,688 |
| Mga routed expert | 128, 6 na pinipili bawat token; 1 shared expert |
| Attention head / KV head | 32 / 2 (GQA) |
| Bokabularyo | 131,072 |
| Limitasyon ng konteksto sa config | 1,048,576 token |

Dalawang detalye ng estruktura ang mahalaga para sa lokal na paggamit. Una, ang halo ng mga layer — 23 Mamba-2 layer, 23 MoE layer, at 6 na attention layer lamang — ay ang Nemotron-H hybrid pattern: nananatiling mura ang mahahabang konteksto dahil karamihan sa mga layer ay walang dalang KV cache, at 2 KV head lang ang gamit ng 6 na attention layer. Pangalawa, sa 128 routed expert at 6 na aktibo bawat token kasama ang isang shared expert, nananatili sa teritoryo ng A3B ang compute bawat token kahit 31.6B ang mga weight — memorya ang binabayaran mo, hindi FLOPs.

Ang chat template ay ChatML na may thinking mode bilang default (`enable_thinking=True`) at isang instruct mode na nagbubukas ng assistant turn gamit ang bakanteng reasoning block; para sa multi-turn na usapan, pinapanatili nito ang naunang pangangatwiran maliban kung ipapasa mo ang `truncate_history_thinking=True`. Gumagamit ang mga tool call ng Qwen3-Coder XML format, kaya parehong hinahawakan ng `--tool-call-parser qwen3_coder` ng vLLM at ng kalakip na `nano_v3` reasoning parser ang dalawa.

## Mga benchmark: malakas, ngunit lahat ay iniulat ng vendor

Ang pangunahing talahanayan ng card, na pinatakbo sa mini-swe-agent harness (temperature 1.0, top_p 0.95):

| Benchmark | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75.7 | — | 76.0 | 79.2 |
| SWE Multilingual | 73.1 | — | 66.9 | 73.7 |
| SWE Pro V1 | 59.4 | 61.7 | 51.2 | — |
| SWE Pro V2 | 95.3 | — | — | — |
| DeepSWE v1.1 | 55.4 | 61.8 | — | 48.2 |
| Terminal-Bench 2.1 | 85.3 | 85.7 | 51.7 | 71.6 |
| Terminal-Bench 4.0 | 19.1 | 19.9 | — | 5.6 |
| NL2Repo | 55.6 | 51.7 | — | — |
| CyberGym | 74.5 | 38.5 | — | — |
| BrowseComp | 70.5 | 66.0 | — | — |
| Tau3 | 72.9 | 67.2 | — | — |
| AIME26 | 93.8 | 92.7 | 94.7 | — |
| GPQA-Diamond | 84.8 | 86.0 | 83.5 | — |
| HLE (no tool) | 15.4 | 21.4 | 22.0 | — |

Ang tapat na pagbasa: katumbas o natatalo ng Cascade-3 ang Qwen4-35B-A3B sa karamihan ng mga agentic row (tabla ang Terminal-Bench 2.1 na 85.3 vs 85.7, malinaw na panalo ang NL2Repo at CyberGym, talo naman ang DeepSWE at HLE) habang 3B parameter lang ang pinapagana. Ang BrowseComp 70.5 at Tau3 72.9 ang mga row na dapat pinakamahalaga sa isang gumagawa ng browser-agent — pangkalahatang web/tool-use benchmark ang mga iyon, hindi lamang code.

**Wala pang mga independiyenteng pagsukat sa ngayon.** Bawat iskor sa itaas ay mula sa sariling mga harness ng NVIDIA, at kinumpirma rin ng [pagsusuri ng Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) na wala pa ring nakalistang iskor ang Artificial Analysis. Nakabinbin pa rin ang technical report, kaya ituring ang talahanayan bilang mga pahayag ng vendor hanggang sa may muling magpatakbo nito — na siya ring uri ng bagay na ibe-benchmark namin sa sariling harness ng WebBrain bago ito pagkatiwalaan bilang planner.

## Quantization: 97 repo, at kasya ang mga laki sa 32 GB

Wala na ang dahilan ng pagtanggi mula sa huli naming pag-scan — ang kawalan ng GGUF. Naglilista ang [model tree](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) ng 97 quantization; ang dalawang pinakaginagamit ay kina [bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) at [mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). Mga kinatawang laki (bartowski, decimal GB):

| Quant | Laki |
| --- | ---: |
| IQ2_XXS | 18.1 GB |
| Q3_K_S | 18.2 GB |
| Q4_0 | 18.3 GB |
| Q4_K_M | 24.7 GB |
| Q5_K_M | 26.2 GB |
| Q6_K | 33.6 GB |
| Q8_0 | 33.6 GB |

Pansinin ang pinakamababang laki: kahit ang IQ2_XXS ay ~18 GB dahil totoo ang kabuuang bilang na 31.6B parameter — isa itong modelong mabigat sa memorya, magaan sa compute. Sa aming reference hardware, nangangahulugan iyan na:

- **RTX 5060 Ti / 4060 Ti 16 GB (iisang card):** walang ganap na kakasya sa loob ng card; ang Q2_K/Q3_K_S sa ~16.7–18.2 GiB ay nangangailangan ng CPU offload ng mga expert tensor. Dahil 3B ang aktibong parameter, talagang praktikal ang offloaded MoE inference — ang mga expert ang bulto ng mga weight at maliit ang hot path.
- **Intel Arc Pro B70 32 GB:** kasya ang Q4_K_M (~24.7 GB) at may natitirang lugar para sa konteksto. Ito ang natural na tahanan para sa iisang card.
- **2x 16 GB stack (32 GB kabuuan):** malinis na nahahati ang Q4_K_M sa parehong card.

**OpenRouter:** hindi nakalista — sinuri ang [models API](https://openrouter.ai/api/v1/models) noong Disyembre 23, 2026; walang entry ng Cascade-3, kaya lokal o self-hosted vLLM lamang ang tanging paraan upang patakbuhin ito.

Para sa llama.cpp, kailangan mo ng build na nakakaalam ng `nemotron_h` MoE — sinubukan ang mga quant repo laban sa mga build mula kalagitnaan ng Disyembre 2026 (hal. binabanggit ng repo ni Jpluethe ang llama.cpp `59b7165`; maaaring kulang nito ang mas lumang bundled build sa mga app tulad ng LM Studio o Ollama). Opisyal ang suporta ng vLLM mula `vllm>=0.25.1` kasama ang `nano_v3` reasoning parser plugin.

## Konteksto ng WebBrain

Direktang nakatutok ang Cascade-3 sa niche ng coding-agent at terminal-agent, ngunit ginagawa rin itong kapani-paniwalang **kandidato para sa pangkalahatang planner** ng mga row sa BrowseComp/Tau3: pagsasanay sa agentic tool-use, mga thinking/instruct mode, at isang 3B-active decode path na nagpapanatiling maayos ang latency sa consumer hardware. Ang disenyong Mamba-hybrid ang nakakaintrigang taya — kung magkatotoo sa aktwal ang pahayag ng NVIDIA na umaabot sa 1M konteksto ang mga layer na ito, makakapagdala ang isang lokal na planner ng mahahabang kasaysayan ng pagba-browse nang hindi tumatama sa KV-cache wall na pumipigil sa mga dense 30B model.

Ang mga paalala ay katulad ng sa bawat bukas na release ng NVIDIA nitong mga nakaraan: hindi karaniwang permissive license ang OpenMDW-1.1, bawat benchmark ay iniulat ng vendor, at hindi pa nakakahabol ang independiyenteng komunidad ng beripikasyon. Abangan ang technical report at mga third-party SWE-bench rerun; kung may independiyenteng harness na makapagpapakita ng anumang malapit sa 75.7 sa SWE-bench Verified sa 3B aktibo, ito na ang magiging default na lokal na agentic-coding model. Hanggang sa panahong iyon, isa itong "malalakas na pahayag ng vendor, mapapatakbo na sa wakas nang lokal" — sulit i-download ang quant sa 32 GB card, ngunit hindi pa sulit paglipatan ng planner.

**Mga link:** [Model card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [NVIDIA research blog](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [bartowski GGUF](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Pagsusuri ng Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)
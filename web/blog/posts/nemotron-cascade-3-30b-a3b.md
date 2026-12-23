---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: NVIDIA's open agentic-coding MoE finally has GGUF quants
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA released Nemotron-Labs Cascade-3 30B-A3B on December 18, 2026: a 30B Mamba-hybrid MoE with 3B active parameters, post-trained for agentic coding with Cascade RL, and now available as GGUF quants from ~16.7 GiB. SWE-bench Verified 75.7 and Terminal-Bench 2.1 85.3, all vendor-reported for now.
excerpt: >
  Cascade-3 is NVIDIA's third-generation open agentic-coding model: a 31.6B Nemotron-H hybrid (23 Mamba, 23 MoE, 6 attention layers) with 3B active parameters, trained on nearly 1M coding and terminal environments. It matches Qwen4-35B-A3B on Terminal-Bench 2.1 at 3B active, posts 75.7 on SWE-bench Verified, and 97 quantization repos mean it finally runs locally — Q4_K_M at ~24.7 GB fits a 32 GB card or a 2x16 GB stack.
titleTag: >
  Nemotron-Labs Cascade-3 30B-A3B architecture coverage - WebBrain Blog
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: NVIDIA's open agentic-coding MoE
ogDescription: >
  Architecture, Cascade RL training, vendor benchmarks, GGUF quant sizes, and local-hardware fit for NVIDIA's 30B-A3B Nemotron-H hybrid coding model.
twitterTitle: >
  Cascade-3 30B-A3B: agentic-coding MoE, GGUF quants now available
twitterDescription: >
  NVIDIA's 31.6B Mamba-hybrid MoE with 3B active params: SWE-bench Verified 75.7, Terminal-Bench 2.1 85.3 (vendor-reported). 97 quant repos, Q4_K_M ~24.7 GB.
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

NVIDIA released [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) on December 18, 2026, and it is the agentic-coding model we flagged in our December 21 scan but had to skip: back then it had no GGUF quantizations. That changed this week — the model now has 97 quantization repos, from Q2_K at ~16.7 GiB up to Q8_0, and recent llama.cpp builds carry the `nemotron_h` MoE support needed to run it. For a 3B-active-parameter coding model under an open license, that is a local-inference candidate worth covering on its own merits.

## What Cascade-3 actually is

The [model card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) describes an open 30B Mixture-of-Experts model with roughly 3B activated parameters, post-trained from [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) — the same base as Nemotron-Cascade 2. The post-training recipe is Cascade RL plus multi-domain on-policy distillation (MOPD), applied over nearly 1M environments and tasks spanning software engineering, terminal use, front-end coding, cybersecurity, and 3D creation. The license is the [OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/) — permissive, but not Apache/MIT; treat it as "open weights with NVIDIA's terms," the same family as the Nemotron 3.5 Decision model we covered earlier.

## Architecture: a Mamba-hybrid MoE

The architecture string is `NemotronHForCausalLM` (`nemotron_h`), and the numbers from the card are unusually specific:

| Property | Value |
| --- | --- |
| Total parameters | 31,577,937,344 (~31.6B) |
| Activated parameters | ~3B (the A3B designation) |
| Layers | 52: 23 Mamba, 23 MoE, 6 attention |
| Hidden size | 2,688 |
| Routed experts | 128, 6 selected per token; 1 shared expert |
| Attention heads / KV heads | 32 / 2 (GQA) |
| Vocabulary | 131,072 |
| Config context limit | 1,048,576 tokens |

Two structural details matter for local use. First, the layer mix — 23 Mamba-2 layers, 23 MoE layers, and only 6 attention layers — is the Nemotron-H hybrid pattern: long contexts stay cheap because most layers carry no KV cache, and the 6 attention layers use just 2 KV heads. Second, with 128 routed experts and 6 active per token plus one shared expert, the compute per token stays in A3B territory even though the weights are 31.6B — you pay memory, not FLOPs.

The chat template is ChatML with a thinking mode by default (`enable_thinking=True`) and an instruct mode that opens the assistant turn with an empty reasoning block; for multi-turn conversations it retains prior reasoning unless you pass `truncate_history_thinking=True`. Tool calls use the Qwen3-Coder XML format, so vLLM's `--tool-call-parser qwen3_coder` and the bundled `nano_v3` reasoning parser handle both.

## Benchmarks: strong, but all vendor-reported

The card's headline table, run in the mini-swe-agent harness (temperature 1.0, top_p 0.95):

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

The honest read: Cascade-3 matches or beats Qwen4-35B-A3B on most agentic rows (Terminal-Bench 2.1 85.3 vs 85.7 is a tie, NL2Repo and CyberGym are clear wins, DeepSWE and HLE are losses) while activating only 3B parameters. BrowseComp 70.5 and Tau3 72.9 are the rows a browser-agent builder should care about most — those are general web/tool-use benchmarks, not just code.

**There are no independent measurements yet.** Every score above comes from NVIDIA's own harnesses, and [Tokenstrom's analysis](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) confirms Artificial Analysis has not listed a score either. The technical report is still pending, so treat the table as vendor claims until someone reruns it — which is exactly the kind of thing we would benchmark in WebBrain's own harness before trusting it as a planner.

## Quantization: 97 repos, and the sizes fit 32 GB

The rejection reason from our last scan — no GGUF — is gone. The [model tree](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) lists 97 quantizations; the two most-used are [bartowski's](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) and [mradermacher's](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). Representative sizes (bartowski, decimal GB):

| Quant | Size |
| --- | ---: |
| IQ2_XXS | 18.1 GB |
| Q3_K_S | 18.2 GB |
| Q4_0 | 18.3 GB |
| Q4_K_M | 24.7 GB |
| Q5_K_M | 26.2 GB |
| Q6_K | 33.6 GB |
| Q8_0 | 33.6 GB |

Note the floor: even IQ2_XXS is ~18 GB because the 31.6B total parameter count is real — this is a memory-heavy, compute-light model. On our reference hardware that means:

- **RTX 5060 Ti / 4060 Ti 16 GB (single card):** nothing fits fully on-card; Q2_K/Q3_K_S at ~16.7–18.2 GiB needs CPU offload of the expert tensors. With 3B active parameters, offloaded MoE inference is actually viable — experts are the bulk of the weights and the hot path is small.
- **Intel Arc Pro B70 32 GB:** Q4_K_M (~24.7 GB) fits with room for context. This is the natural single-card home.
- **2x 16 GB stack (32 GB total):** Q4_K_M splits cleanly across both cards.

**OpenRouter:** not listed — checked the [models API](https://openrouter.ai/api/v1/models) on December 23, 2026; no Cascade-3 entry exists, so local or self-hosted vLLM is the only way to run it.

For llama.cpp, you need a build that knows `nemotron_h` MoE — the quant repos were tested against builds from mid-December 2026 (e.g. Jpluethe's repo cites llama.cpp `59b7165`; older bundled builds in apps like LM Studio or Ollama may lack it). vLLM support is official from `vllm>=0.25.1` with the `nano_v3` reasoning parser plugin.

## WebBrain context

Cascade-3 is aimed squarely at the coding-agent and terminal-agent niche, but the BrowseComp/Tau3 rows make it a plausible **general planner candidate** too: agentic tool-use training, thinking/instruct modes, and a 3B-active decode path that keeps latency sane on consumer hardware. The Mamba-hybrid design is the interesting bet — if NVIDIA's claim that these layers scale to 1M context holds in practice, a local planner could carry long browsing histories without the KV-cache wall that stops dense 30B models.

The caveats are the same as every NVIDIA open release lately: OpenMDW-1.1 is not a standard permissive license, every benchmark is vendor-reported, and the independent verification community has not caught up. Watch for the technical report and third-party SWE-bench reruns; if an independent harness reproduces anything near 75.7 on SWE-bench Verified at 3B active, this becomes the default local agentic-coding model. Until then it is "strong vendor claims, finally runnable locally" — worth a quant download on the 32 GB card, not worth a planner migration.

**Links:** [Model card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [NVIDIA research blog](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [bartowski GGUF](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Tokenstrom analysis](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)
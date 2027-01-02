---
title: >
  Ajax-9B: PewDiePie's agent fine-tune doubles its base on GAIA with a 0.8B tool router
slug: ajax-9b
sortOrder: -1130
date: 2027-01-02
readTime: 7 min read
description: >
  Felix Kjellberg (PewDiePie) released Ajax-9B on December 31, 2026: a refusal-ablated Qwen3.5-9B fine-tune trained for web search and tool use inside his Odysseus agent workspace. GAIA goes from 26.2 to 54.7, a 0.8B decision-model router picks 8 of 93 tools per step. Apache 2.0, GGUF from 5.8 GB, fits any consumer card.
excerpt: >
  Ajax-9B is PewDiePie's agent model for his Odysseus workspace: a Qwen3.5-9B fine-tune with abliterated refusals, a DeepSeek-teacher-filtered training set, and a tiny 0.8B router that picks the right tools. GAIA 54.7, BrowseComp 31.0 - all vendor-reported. Apache 2.0, GGUF from 5.8 GB.
titleTag: >
  Ajax-9B architecture coverage - WebBrain Blog
ogTitle: >
  Ajax-9B: the 9B agent fine-tune that doubles GAIA with a 0.8B tool router
ogDescription: >
  Architecture, training recipe, tool-router design, vendor-reported benchmarks, quant sizes, and local-hardware fit for PewDiePie's Qwen3.5-9B agentic fine-tune under Apache 2.0.
twitterTitle: >
  Ajax-9B: 9B agent model, 0.8B tool router, 5.8 GB GGUF
twitterDescription: >
  PewDiePie open-sources Ajax-9B: a Qwen3.5-9B agent fine-tune with a decision-model tool router. GAIA 54.7 (vendor-reported), Apache 2.0, GGUF from 5.8 GB.
keywords:
  - Ajax-9B
  - PewDiePie
  - Felix Kjellberg
  - Odysseus
  - Qwen3.5-9B
  - tool router
  - GAIA
  - BrowseComp
  - agentic model
  - abliteration
  - local LLM
tags:
  - Qwen 3.5
  - Qwen 3.5 9B
  - GGUF
  - llama.cpp
  - Agent
  - Function Calling
  - LoRA
  - Heretic ARA
  - Odysseus
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**PewDiePie shipped an agent model, and it is small enough to run on a gaming PC.** [Ajax-9B](https://huggingface.co/pewdsiepie/Ajax-9B), released by Felix Kjellberg under the `pewdsiepie` account on December 31, 2026, is a fine-tune of [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) trained for web search and tool use inside [Odysseus](https://github.com/odysseus-dev/odysseus), his self-hosted AI workspace (AGPL-3.0, ~99k GitHub stars). On the vendor's own runs it takes GAIA from 26.2 (refusal-ablated base in a stock harness) to 54.7, BrowseComp from 8.0 to 31.0, and WideSearch item F1 from 32.3 to 51.3 - and the recipe is unusually transparent: abliterated refusals, a teacher-filtered synthetic training set, three LoRA rounds, GRPO, and a 0.8B decision-model router that picks the 8 best tools out of 93 at every step. Apache 2.0, GGUF from 5.8 GB, and every quant fits a 16 GB consumer card.

The interesting part is not the benchmark table - it is the architecture of the harness: a tiny router that filters tools before the main model ever sees them, and a benchmark comparison that separates what the training did from what the runtime did.

## What Ajax is

Ajax is the model that powers Odysseus, Kjellberg's local-first agent workspace for search, browsing, email, calendars, and personal files. The model card is blunt about coupling: Ajax was trained specifically for the tools in Odysseus, and the author does not recommend using it in other apps. That makes it less a general model release and more a reference implementation for one agent stack - but the design choices are portable, and the weights are open under Apache 2.0.

Kjellberg first demoed Ajax in videos on October 1-2, 2026, without weights. The December 31 release added the model card, five quantized builds, the router, and the training recipe. The HF thread moved fast (288 upvotes in about 90 minutes on r/LocalLLaMA by one report), and third-party write-ups from [alphasignal.ai](https://alphasignal.ai/model/ajax-9b-brings-local-web-search-agent-to-macs-and-consumer-gpus) and [HOL](https://hol.org/blog/ajax-9b-weights) landed within days.

## The architecture: Qwen3.5-9B, unchanged

Ajax does not change the backbone. It is `Qwen3_5ForConditionalGeneration` - the same config as Qwen3.5-9B - with only the language model fine-tuned. From `config.json`:

| Property | Value |
| --- | --- |
| Total parameters | 9.41B (BF16 full build 19.3 GB) |
| Layers | 32 = 24 linear attention + 8 full attention (`full_attention_interval: 4`, 3:1 hybrid) |
| Linear attention | Gated linear attention, conv kernel 4, 16 key heads / 32 value heads, head dim 128 |
| Full attention | GQA, 16 query heads / 4 KV heads, head dim 256, attention output gate |
| Hidden size | 4096, intermediate 12288 |
| Speculative decoding | 1-layer MTP head (multi-token prediction) |
| Context | 262,144 tokens (256K), M-RoPE interleaved, partial rotary 0.25 |
| Modality | Vision-language (image token in config; `mmproj` projector shipped for image prompts) |
| License | Apache 2.0 (base Qwen3.5-9B is also Apache 2.0) |

So it is the same hybrid linear-attention backbone as [OCC-4B](/blog/occ-4b/) and the SenseNova-Decision family - 3:1 linear-to-full attention, gated linear attention with conv kernel 4, MTP head - but at 9B scale, dense (no MoE), and as a full generative chat model with vision input.

## The recipe: abliterate, filter, LoRA, GRPO

The model card documents an unusually honest pipeline:

1. **Base:** Qwen3.5-9B.
2. **Abliteration:** refusals removed by weight editing with [Heretic](https://huggingface.co/qwen38-27b-perplexing-pegasus-heretic) (ARA method), with a reported KL divergence of 0.042 on harmless prompts; self-harm prompts were excluded so the model still refuses them.
3. **Tool router:** a separate 0.8B model pre-selects tools (below).
4. **Synthetic data:** training tasks built from real sources, with answers derived in code rather than generated by a model.
5. **Teacher filter:** DeepSeek V4 Flash attempted all 5,360 training rows and solved 98% of them; only correct runs were kept.
6. **Fine-tune:** three LoRA rounds.
7. **GRPO:** reinforcement learning on 336 tasks, 8 attempts each, rewarded for correct answers.
8. **Quantize:** GPTQ 4-bit with 74 sensitive layers kept at 16-bit precision.

The teacher-filter step is worth noting: instead of training on whatever a big model produces, the card keeps only runs the teacher got right, which is a cheap way to reject hallucinated tool traces. And the abliteration is disclosed with its KL number - which also means nobody has independently tested Ajax's safety behavior, a gap the HOL write-up flags explicitly.

## The 0.8B router: decision-model tool selection

The most transferable idea in the release. Ajax does not choose from all ~93 Odysseus tools at every step. A separate tiny model does:

| Add-on | Size | What it does | Vendor-reported result |
| --- | --- | --- | --- |
| `ajax-router` | 42 MB | Picks the 8 best tools out of ~93 at each step | Correct on 46 of 48 everyday requests; 95.9% on 344 blind tool-choice tests |
| `ajax-think-router` | 42 MB | Decides whether Ajax should think first (optional) | Correct on 138 of 143 messages |

Both are built on Qwen3.5-0.8B (the `mstrasser/jeff-base` community tune), trained with LoRA r=16 for 509 steps, and - architecturally - they are **decision models, not chat models**: the router folder ships `decision_config.json` (`max_options: 93`) plus a 522 KB `readout.safetensors` head, the same readout-head pattern we covered in [mobius-1-flash](/blog/mobius-1-flash/). One forward pass picks the tools; no autoregressive decoding. The vendor reports ~33 ms per decision on an RTX 4090 D, so the router is effectively free next to the 9B.

For agent builders this is a cheap answer to tool-selection overload: instead of dumping 100 tool schemas into the main prompt (token bloat plus confusion), a 42 MB decision head filters to the 8 relevant ones first.

## The numbers: vendor-reported, and the runtime matters

All scores below are Kjellberg's own runs from the model card - **there is no independent reproduction yet** (the weights are two days old). The table is honest in a way most cards are not: it compares four configurations, separating training gains from harness gains.

| Benchmark | Base in OpenClaw | Base in Odysseus | Ajax | Ajax 4-bit |
| --- | --- | --- | --- | --- |
| GAIA | 26.2 | 39.7 | **54.7** | 52.2 |
| BrowseComp | 8.0 | 13.0 | **31.0** | 35.3 |
| WideSearch (item F1) | 32.3 | 44.3 | **51.3** | 49.3 |

Read it carefully: moving the refusal-ablated base from a stock harness (OpenClaw) to Odysseus adds 13.5 GAIA points and 12 WideSearch points **before any training**. The LoRA+GRPO training then adds another 15 GAIA points on top. So a large share of Ajax's headline number is the harness - the agent loop, tool schemas, and router - not the weights alone. The 4-bit build loses ~2.5 GAIA points but actually scores higher on BrowseComp (35.3 vs 31.0), and the card attributes the small full-vs-quant gap to the 74 sensitive layers kept at 16-bit.

## Quants and hardware fit

Every build ships with the 0.35 GB LoRA-style adapter (it is required, not optional), and image prompts need the 0.92 GB `mmproj`:

| Build | Size | Notes |
| --- | --- | --- |
| Full BF16 (safetensors) | 19.3 GB | Card with 48 GB recommended |
| GPTQ-Int4 (recommended) | 11.9 GB | NVIDIA; 74 sensitive layers at 16-bit |
| GGUF Q4_K_M | 5.78 GB | + adapter + mmproj ≈ 7.05 GB total |
| GGUF Q8_0 | 9.79 GB | + adapter + mmproj ≈ 11.05 GB total |
| MLX 4-bit / 8-bit | 7.5 / 10.4 GB | Apple silicon |

Community GGUFs also exist (`mradermacher/Ajax-9B-GGUF`, `prithivMLmods/Ajax-9B-GGUF`). For a consumer stack this is a comfortable fit: **Q4_K_M + adapter + mmproj is ~7 GB, so it runs on a single 16 GB card (RTX 5060 Ti / 4060 Ti) with ~9 GB left for KV cache** at long context; Q8_0 and the GPTQ-Int4 build also fit 16 GB; and the full BF16 weights fit a 32 GB Intel Arc Pro B70 or a 2x16 GB stack. This is the opposite of the 42B+ MoE trend - a dense 9B that any gaming PC can run.

## Runtime and engines

- **Odysseus** (the intended home): the Cookbook launcher wires up the model, adapter, and router automatically. AGPL-3.0, ~99k stars.
- **vLLM 0.36.0**: the card's serve command is instructive - `--enable-lora --lora-modules Ajax=ajax-adapter` for the required adapter, `--max-model-len 262144`, fp8 KV cache, MTP speculative decoding (`num_speculative_tokens: 2`), and the `qwen3_coder` tool-call parser. Older vLLM versions can lose the prompt.
- **llama.cpp**: official GGUF (base + adapter split, `qwen35` architecture) - stock builds, no patching needed, per the community quantizers.
- **MLX**: 4-bit and 8-bit builds for Apple silicon.
- **OpenRouter: not listed** (0 matches in the models API as of today).

## WebBrain take

Ajax is a browser-agent model through and through - GAIA, BrowseComp, and WideSearch are exactly the benchmarks WebBrain lives on - and the router pattern is directly stealable: a 42 MB decision head that filters ~93 tools down to 8 before the planner sees them, at ~33 ms per step, is a cheap fix for tool-schema bloat in WebBrain's own agent loop. The caveats are real, though: the weights are tuned for Odysseus's specific tools (the card itself says don't use it elsewhere), the harness accounts for roughly half the GAIA lift, the abliteration has not been independently safety-tested, and every benchmark number is still the vendor's own. Worth watching for the next week or two - if an independent runner reproduces the 54.7 on GAIA, this becomes the default local search-agent reference; if not, the router idea survives even if the weights do not.
---
title: >
  Agnes 3.1 Flash: a 42B-A4.4B agentic MoE with a 20B n-gram memory table that runs in 15 GB of VRAM
slug: agnes-3-1-flash
sortOrder: -1120
date: 2027-01-01
readTime: 8 min read
description: >
  Agnes AI released Agnes 3.1 Flash on December 31, 2026: a 42B-total / 4.4B-active sparse MoE vision-language model with 1M context, native tool calling, and a 20B n-gram embedding table kept in host RAM. Apache 2.0, community GGUFs from 23.6 GiB, IQ2_M needs only ~15.4 GiB VRAM.
excerpt: >
  Agnes 3.1 Flash is a 42B-total MoE (4.4B active) built for agentic coding: 48 hybrid Gated DeltaNet + sparse-attention layers, a 20B n-gram memory table offloaded to host RAM, 1M-token context, and Apache 2.0 weights. Community imatrix GGUFs run it in as little as ~15.4 GiB of VRAM.
titleTag: >
  Agnes 3.1 Flash architecture coverage - WebBrain Blog
ogTitle: >
  Agnes 3.1 Flash: the 42B-A4.4B agentic MoE with a 20B n-gram memory table
ogDescription: >
  Architecture, vendor benchmarks, GGUF quant sizes, engine support, and local-hardware fit for Agnes AI's sparse MoE vision-language model under Apache 2.0.
twitterTitle: >
  Agnes 3.1 Flash: 42B-A4.4B MoE, 1M context, ~15.4 GiB VRAM
twitterDescription: >
  Agnes AI open-sources Agnes 3.1 Flash: sparse MoE agentic VLM, 20B n-gram table in host RAM, Apache 2.0, GGUFs from 23.6 GiB.
keywords:
  - Agnes 3.1 Flash
  - Agnes AI
  - sparse MoE
  - Gated DeltaNet
  - n-gram embedding
  - agentic coding model
  - GGUF
  - local LLM
tags:
  - Agnes
  - MoE
  - GGUF
  - llama.cpp
  - vision
  - Agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**A 42-billion-parameter model that activates only 4.4 billion per token - and keeps a 20-billion-parameter memory table in your system RAM.** [Agnes 3.1 Flash](https://huggingface.co/Agnes-AI/Agnes-3.1-Flash) landed on Hugging Face on December 31, 2026 (09:49 UTC) under Apache 2.0, one minute before its bigger sibling Agnes 3.1 Pro. It is a sparse mixture-of-experts vision-language model aimed squarely at agentic coding: 1M-token context, native tool calling, selectable thinking effort, and a vendor-reported 73.45 on DeepSWE 1.1 that beats GPT-6 Luna and Claude Opus 4.8. The catch is size - but a community GGUF conversion means the smallest useful quant needs only about 15.4 GiB of VRAM if you let the n-gram table live in host RAM.

This is the most interesting architectural pattern in recent releases: a hybrid linear/sparse-attention MoE plus a huge n-gram embedding table that acts as a lookup memory, deliberately kept out of VRAM.

## What Agnes 3.1 Flash is

Agnes AI (the group behind Agnes 3.0-Flash, shipped September 2026) describes 3.1 Flash as a "fast sparse mixture-of-experts vision-language model" for agentic coding, frontier reasoning, and visual understanding. The full package is bigger than the headline number suggests:

- **~42B language model**, ~4.4B activated per token
- **20B n-gram embedding table** - lives in host memory at inference time
- **0.9B multi-token prediction (MTP) module** for speculative decoding
- **0.45B vision encoder** (27-layer ViT, patch 16, spatial merge 2)

Inputs are text, images, and video frames; output is text with thinking (reasoning effort `xhigh` default, `medium`, `low`; `enable_thinking: false` turns it off) and native tool calls. Languages: English and Chinese. Weights are BF16 in 37 safetensors shards, ~127.2 GB of tensor payload.

## The architecture: hybrid attention, hyper-connections, a looped block, and a memory table

From the model card and config, the decoder-only transformer has these components:

**1. Hybrid attention - 3 linear + 1 sparse, repeating.** Every group of four layers is `3 × (Gated DeltaNet → MoE) → 1 × (Sparse Attention → MoE)`, for 48 layers total (12 × that 4-layer group). The Gated DeltaNet layers keep a constant-size recurrent state (32 value heads, 16 key heads, head dim 128, conv kernel 4). The sparse-attention layers (16 query heads, 2 KV heads, head dim 256, rotary dim 64) use an indexer - MQA with 4 query heads and 1 shared key head - that selects a 2,048-token budget per query. That is why KV cache and attention cost stay small at very long context.

**2. Sparse MoE feed-forward.** Each layer routes every token to **8 of 256 experts** plus one always-on shared expert, with a small expert intermediate size of 512.

**3. Per-layer n-gram embeddings - the memory table.** A 10,000,000-entry bigram/trigram table (split across 128 shards in the checkpoint) feeds layer 2 through a small convolutional branch. The vendor's framing: it improves quality at no extra compute, and the serving stack keeps it in CPU memory. In practice this is a ~20B-parameter lookup table you never put in VRAM.

**4. Hyper-connections.** The residual stream is 4 streams wide (`hc_count = 4`) with learned input mixing and block injection weights instead of a single residual path.

**5. Weight-shared recurrent block.** Layers 16-27 share one set of weights: a 4-layer block applied three times in a row, with each pass damped by 1/3 (`h ← h + (1/3)·(F(h) − h)`). This is a plain checkpoint-level construction - any runtime that loads the 48-layer model runs it unchanged - but it is the reason the model has more effective depth than its layer count.

**6. Multi-token prediction.** One MTP layer for speculative decoding.

| Hyper-parameter | Value |
| --- | --- |
| `hidden_size` | 2048 |
| `num_hidden_layers` | 48 = 12 × [3 × `agnes_delta_attention`, 1 × `agnes_global_attention`] |
| Gated DeltaNet | 32 value heads, 16 key heads, head dim 128, conv kernel 4 |
| Sparse attention | 16 query heads, 2 KV heads, head dim 256, rotary dim 64 |
| Indexer | 4 heads × dim 128, 1 shared key head, budget 2048 tokens |
| Experts | 256 routed, top-8, + 1 shared; intermediate 512 |
| n-gram embedding | 10,000,000 entries, 8 heads, at layer 2 |
| Hyper-connections | `hc_count` 4, low-rank 256 |
| MTP | 1 layer |
| `vocab_size` | 248,320 |
| Context | 1,048,576 tokens |

One security-relevant detail worth noting: the chat encoder is **Python code, not a Jinja template** (the repo ships a Jinja version in `tokenizer-compat/` for tools that need it). The vendor's stated reason is to prevent user text or tool results from being interpreted as control tokens - a real prompt-injection surface that template-based chat models have. The flip side: serving requires `trust_remote_code=True`, so you are running the repo's Python on your machine. Read `modeling_agnes_moe.py` before you enable it.

## Benchmarks: strong on code, weak on knowledge discipline

All scores below are the vendor's own harness (temperature 1.0, top_p 0.95, top_k 20, reasoning effort xhigh, thinking on; snapshot 2026-12-31). Comparators are public leaderboard figures and may use different prompts or scaffolds. **There is no independent benchmark reproduction yet** - the model is one day old.

Where it wins (first place among the compared models):

| Benchmark | Agnes 3.1 Flash | Best comparator |
| --- | --- | --- |
| DeepSWE 1.1 | **73.45** | GPT-6 Luna 66.6, GLM-5.3 Flash 63.4, Qwen4-35B-A3B 61.8, Claude Opus 4.8 59.0 |
| HLE-Diamond | **23.80** | GPT-6 Luna 22.2, GLM-5.3 Flash 18.2 |
| Terminal-Bench-Science v0.1.0 | **14.90** | GPT-6 Luna 8.6, GLM-5.3 Flash 4.8 |
| OfficeQA Pro v2 | **34.40** | Claude Opus 4.8 (Genie) 34.4 (tie) |

Where it loses - and these matter for agent work:

| Benchmark | Agnes 3.1 Flash | Note |
| --- | --- | --- |
| AA-Omniscience hallucination rate | 28.02 | 3rd of 4; Qwen4-35B-A3B scores 80.00 |
| AA-Omniscience net score | **−4.33** | Negative: accuracy 39.33 minus hallucination rate; Qwen4 is +2.00 |
| τ³-Banking | 28.90 | Last of 4 (GLM-5.3 Flash 47.2) |
| GPQA-Diamond | 85.86 | Last of 4 (Claude Opus 4.8 92.0) |
| MMMU-Pro (Standard) | 74.05 | Below GPT-6 Luna (80) and Opus 4.8 (78.9) |

Read together: this is a coding/terminal agent with a knowledge-discipline problem. On agentic software-engineering tasks it tops frontier models; on "do you answer truthfully when you don't know" (AA-Omniscience net score) it is negative, and on multi-turn banking/tool scenarios (τ³) it is last. For a browser-agent planner, that profile argues for using it as an executor with a verification gate, not as a final answer source.

## GGUF and quant sizes: the n-gram table is the lever

The publisher ships safetensors only, but the community moved fast. The most complete conversion is [Preyazz/Agnes-3.1-Flash-GGUF](https://huggingface.co/Preyazz/Agnes-3.1-Flash-GGUF): 17 calibrated imatrix quants from IQ2_XXS to Q8_0, plus F16/BF16 vision `mmproj` files, converted with a small patch that registers `AgnesMoeForConditionalGeneration` on the existing `Qwen4ExpTextModel`/`Qwen4ExpVisionModel` and maps `agnes_delta_attention → linear_attention` and `agnes_global_attention → full_attention`. **No llama.cpp C++ runtime changes are required** - the mapping reuses architectures the runtime already has.

Key sizes and measured performance (Radeon 8060S / Vulkan, llama.cpp b13263, WikiText-2 PPL vs Q8_0):

| Quant | File size | WikiText-2 PPL (Δ) | Note |
| --- | ---: | ---: | --- |
| Q8_0 | 62.6 GiB | 6.4968 (ref) | |
| Q4_K_M | 36.1 GiB | 6.5165 (+0.30%) | |
| IQ4_XS | 33.3 GiB | 6.5226 (+0.40%) | ~23 GiB VRAM + ~10.5 GiB host |
| IQ3_M | 29.8 GiB | 6.7390 (+3.73%) | ~19.3 GiB VRAM + ~10.5 GiB host |
| IQ2_M | 25.9 GiB | 7.0294 (+8.20%) | **~15.4 GiB VRAM** + ~10.5 GiB host |
| IQ2_XXS | 23.6 GiB | 7.5096 (+15.59%) | smallest; quality drop visible |

The serving trick that makes this fit small cards: keep the 20B n-gram table (`per_layer_token_embd.weight`) on CPU via `-ot "per_layer_token_embd.weight=CPU"`, so only the MoE weights sit in VRAM. On the quantizer's own measurements, generation speed is ~43-47 tok/s and prompt processing ~1,000-1,200 tok/s across quants, and full 1M context was verified at IQ4_XS on a 128 GB unified-memory machine (~40 tok/s at 1M). On smaller GPUs, drop `-c` to 128K-256K.

For a 2×16 GB stack (32 GB) or a single 32 GB card, **IQ3_M or IQ4_XS with the table in host RAM is the practical zone**; a single 16 GB card can run IQ2_M at ~15.4 GiB VRAM if host RAM covers the ~10.5 GiB table. The BF16 checkpoint (~127 GB of tensors, ~142 GB working set per third-party estimates) is not a consumer-GPU model at all.

## Engine support: vLLM first, llama.cpp via the mapping, SGLang parser included

- **vLLM:** native support in the 0.36 nightly line, plus a ~100-line general plugin (`vllm_plugin/`) in the repo that registers `agnes_moe` via the `vllm.general_plugins` entry point. The vendor's own example runs TP2 with `--max-model-len 8192` to start.
- **llama.cpp:** the architecture is **not registered** in the upstream registry (confirmed by third-party checks on 2027-01-01), but the Preyazz GGUFs work through the Qwen4Exp mapping above - no custom build needed. Ollama/LM Studio are not usable yet.
- **SGLang:** a tool-call parser (`agnes_moe_detector.py`) ships in the repo.
- **Transformers:** `trust_remote_code=True` path works for inspection and fine-tuning (5.27+), not for load-bearing serving.

So the engine story is good but not day-0-stock: the GGUF path is community-patched, and the safetensors path needs the vendor's plugin and `trust_remote_code`.

## OpenRouter and local-hardware fit

Agnes 3.1 Flash is **not listed on OpenRouter** (zero matches in the models API as of this writing).

For a local stack like 2× RTX 5060 Ti 16 GB or a 32 GB Arc card, the honest summary: IQ3_M/IQ4_XS GGUF + n-gram table in host RAM fits, quality at Q4-class is within +0.4% PPL of Q8, and you get 1M-context config headroom (use 128K-256K in practice). What you do not get is the vendor's xhigh-thinking benchmark profile reproduced - that ran on their harness, and the knowledge-discipline weakness (negative AA-Omniscience net score) is a property of the model, not the quant.

## Why it matters for WebBrain

Agnes 3.1 Flash is an **executor-class agentic model, not a gate model**: 4.4B active parameters means cheap per-token compute, native tool calling and a SGLang tool parser mean it plugs into agent loops directly, and DeepSWE/Terminal-Bench-Science leadership says it can drive coding and terminal tasks. But the AA-Omniscience and τ³ results say its answers need verification - the right WebBrain pattern is Agnes as the action executor behind a verification/planning layer (the same role smaller decision models fill), with the 20B host-RAM table making it one of the few 40B-class agentic models that actually fits a 16-32 GB consumer stack.

Sources: [Agnes-AI/Agnes-3.1-Flash model card](https://huggingface.co/Agnes-AI/Agnes-3.1-Flash) · [Preyazz GGUF repo (recipe + measurements)](https://huggingface.co/Preyazz/Agnes-3.1-Flash-GGUF) · [Local Model Watch release analysis](https://localmodelwatch.tsuchitsuchi.com/en/2027/01/01/agnes-3-1-flash-released/) · [Egytag: Flash is open, Pro comes with conditions](https://egytag.com/en/articles/agnes-3-1-flash-is-open-pro-comes-with-conditions)
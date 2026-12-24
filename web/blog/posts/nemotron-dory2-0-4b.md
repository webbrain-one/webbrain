---
title: >
  Nemotron-Labs Dory2.0-4B: NVIDIA's looped 4B model buys accuracy with inference-time compute
slug: nemotron-dory2-0-4b
sortOrder: -590
date: 2026-12-24
readTime: 8 min read
description: >
  NVIDIA released Dory2.0-4B on December 22, 2026: a 4B looped hybrid language model that runs a shared 24-layer block one to four times per request, trading inference compute for accuracy. AIME25 rises 74.8 to 94.6 and SWE-bench Verified 47.1 to 65.5 from one to four loops (vendor-reported). Official BF16 GGUF is ~7.7 GiB and fits a single 16 GB card.
excerpt: >
  Dory2.0-4B is NVIDIA's elastic-recurrence play: one checkpoint whose shared block repeats 1-4 times per request, so you pick the compute budget at inference. At four loops NVIDIA reports AIME25 94.6, SWE-bench Verified 65.5 and tau3-Banking 20.0 - all vendor-reported, no independent results yet. The official GGUF is a single 8.2 GB BF16 file, llama.cpp and vLLM support is still in open PRs, and it is English-only.
titleTag: >
  Nemotron-Labs Dory2.0-4B architecture coverage - WebBrain Blog
ogTitle: >
  Nemotron-Labs Dory2.0-4B: NVIDIA's looped 4B model
ogDescription: >
  Architecture, elastic latent recurrence, vendor benchmarks, GGUF sizes, and local-hardware fit for NVIDIA's 4B looped Nemotron-Labs model.
twitterTitle: >
  Dory2.0-4B: looped 4B model, 1-4 loops per request
twitterDescription: >
  NVIDIA's elastic-recurrence 4B: AIME25 74.8 to 94.6 from one to four loops (vendor-reported). Official GGUF ~7.7 GiB, fits one 16 GB card.
keywords:
  - Nemotron-Labs Dory2.0
  - NVIDIA Nemotron
  - looped language model
  - elastic latent recurrence
  - Gated DeltaProduct
  - inference compute
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Dory2.0-4B is NVIDIA's answer to a simple question: what if a small model could think longer without getting bigger?** Released December 22, 2026 under the OpenMDW-1.1 license, it is a 4-billion-parameter language model whose shared block of layers runs one to four times per request. The loop count is chosen at inference time, not at training time, so a single checkpoint serves different compute budgets. NVIDIA reports that going from one to four loops lifts AIME25 from 74.8 to 94.6 and SWE-bench Verified from 47.1 to 65.5 - every number in this post is vendor-reported, measured by NVIDIA under its own harness, with no independent reproduction yet.

## The elastic recurrence idea

The method is described in the paper ["One Model to Loop Them All: Elastic Latent Recurrence for Language Models"](https://arxiv.org/abs/2610.12582) (arXiv 2610.12582). Instead of a plain stack of layers, Dory2.0 splits the network into three parts:

- a **14-layer input block** that processes the token embedding,
- a **24-layer shared block** that runs **k times**, where k is 1, 2, 3 or 4 per request,
- a **14-layer output block** feeding the LM head.

Each pass through the shared block receives a loop-conditioning signal that encodes its position and the loop budget, and adds back the input block's output. Training used what NVIDIA calls Elastic Latent Recurrence, so the same weights work at every loop count. The backbone is a hybrid **Gated DeltaProduct (GDP)** plus attention design - NVIDIA's model summary calls it a "looped hybrid gated delta product language model" - rather than a Mamba or MoE structure.

The practical consequence: at one loop, Dory2.0 costs the same to serve as a standard 4B model. Each extra loop adds computation per token but, per NVIDIA's measurements, also **shortens the output**: 34%, 42% and 44% fewer generated tokens at two, three and four loops compared to one, with reductions of about 50% on math and agentic tasks. NVIDIA frames this as latent-space thinking replacing verbose reasoning traces, and reports that at two loops the cost per solved task is lower than at one loop on 10 of 13 benchmarks.

## The numbers (all vendor-reported)

NVIDIA measured Dory2.0-4B at K=1 through K=4 against Qwen3.5 4B, Qwen3.5 9B, Gemma4 12B, Gemma4 26B-A4B and Qwen3.6 35B-A3B, using the NeMo Gym / NeMo Evaluator SDK, single run per setting. The selected rows from the [model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF):

| Benchmark | K=1 | K=2 | K=4 |
| --- | ---: | ---: | ---: |
| AIME25 | 74.8 | 91.4 | **94.6** |
| AIME26 | 72.8 | 89.6 | **93.4** |
| SWE-bench Verified | 47.1 | 61.5 | **65.5** |
| tau3-Banking | 10.7 | 18.4 | **20.0** |
| Terminal-Bench 2.1 | 14.5 | 25.8 | 30.1 |
| GPQA | 65.7 | 72.5 | **75.6** |
| HLE | 8.5 | 13.7 | 15.8 |
| LiveCodeBench v6 | 57.8 | 72.8 | **77.4** |
| IFBench | 67.0 | 72.7 | **76.0** |
| AA-LCR (long context) | 57.0 | 69.2 | **73.0** |

The 13-benchmark average rises from 43.3 (K=1) to 55.0, 57.8 and 58.6 (K=4), and most of the gain arrives at the second loop - NVIDIA recommends **two loops as the default**, reserving four loops for accuracy-critical agentic work. At four loops Dory2.0-4B posts the best score in NVIDIA's comparison set on all three math benchmarks, tau3-Banking and AA-LCR, despite being the smallest model tested. The honest counterweight: on Terminal-Bench 2.1 the four-loop Dory (30.1) still trails Qwen3.6 35B-A3B (43.4), and on LiveCodeBench v6 and IFBench the Qwen3.6 35B-A3B also scores higher.

**No independent third-party evaluation exists yet.** Release was two days ago at the time of writing; third-party trackers that have looked at the release (for example [LLMLearner](https://llmlearner.com/models/nemotron-labs-dory2-0-4b) and [groundtruth.day](https://groundtruth.day/news/nvidia-dory2-adjustable-inference-loops.html)) both note the scores are NVIDIA's official measurements, not independently reproduced. Treat the loop-count/accuracy curve as a vendor claim until someone reruns it.

## Two features that matter for serving

**Last-loop KV caching.** By default each loop keeps its own attention KV cache, so memory grows with the loop count (2.5x at four loops versus one). Setting `recurrent_kv_cache_mode` to `last_loop` keeps a single cache per recurrent attention layer - each loop overwrites the previous loop's entries - so attention KV memory stays at the one-loop footprint regardless of k. NVIDIA reports accuracy with last-loop caching stays close to per-loop mode.

**Self-speculative decoding.** The same checkpoint can draft tokens at one loop and verify them at the request's loop count in a single pass, so no separate draft model is needed. In vLLM this is `--speculative-config '{"method": "loop_draft", "num_speculative_tokens": 3, "draft_loops": 1}'`.

## Formats, quants and local fit

Three checkpoints are published:

- [**BF16 safetensors**](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16) for transformers/vLLM,
- [**NVFP4**](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-NVFP4) mixed-precision export (NVFP4 + MXFP8 weights, BF16 activations), about 3.5 GB, aimed at Blackwell-class vLLM serving,
- [**Official GGUF**](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF) - a single BF16 file, `NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16.gguf`, at 8,243,634,912 bytes (~7.7 GiB).

There are no community IQ/Q4 ladders yet - the HF model tree lists two downstream quantization repos so far - but for a 4B model that is less of a problem than usual: **the official BF16 GGUF fits comfortably on one 16 GB card** (RTX 5060 Ti 16GB, RTX 4060 Ti 16GB) with room for KV cache, and on the Arc Pro B70 32GB it leaves plenty of headroom for long contexts. Context is rated up to 256K tokens (the vLLM quick start validates `--max-model-len 262144`).

The caveat is engine support, which is **still in open pull requests, not in releases**:

- llama.cpp: [ggml-org/llama.cpp#32766](https://github.com/ggml-org/llama.cpp/pull/32766) ("Add Dory 2.0 support") is open and unmerged. Until it lands, NVIDIA points to a fork build - `shan18/llama.cpp`, branch `nemotron-academia`, pinned at `c7a2009`. Loop count and cache mode are set with `--override-kv "dory2.num_loops=int:2,dory2.recurrent_kv_cache_mode=str:per_loop"`.
- vLLM: [vllm-project/vllm#69214](https://github.com/vllm-project/vllm/pull/69214) is open; until merged, NVIDIA points to the `fladhak/vllm` fork branch `dory2-rebase-20261103`, which adds per-request loop counts, last-loop KV caching and `loop_draft` speculation.

So on your hardware today the honest status is: weights and GGUF are ready, but you need a forked build of either engine. Mainline llama.cpp and vLLM releases will not load `dory2` yet.

## Where it fits in WebBrain

Dory2.0 is positioned by NVIDIA as "general-purpose reasoning on a small footprint", and the agentic rows (tau3-Banking 20.0, Terminal-Bench 30.1, SWE-bench Verified 65.5 at K=4) are the interesting part for a planner role. The elastic loop count is genuinely useful for agent serving: cheap one-loop passes for routine dispatch, four loops for hard cases, from one checkpoint. The vLLM launch config also wires up `--tool-call-parser qwen3_coder` and `--reasoning-parser nemotron_v3`, so tool-calling is part of the intended deployment.

Three reservations before treating it as a WebBrain planner candidate:

1. **Everything is vendor-reported.** The loop-count curve is the whole selling point and nobody outside NVIDIA has measured it yet.
2. **Engine support is pre-release.** Fork builds only, for now.
3. **English only**, and the OpenMDW-1.1 license is permissive for commercial use but is not Apache-2.0 - same license family as Cascade-3, which we covered [yesterday](/blog/nemotron-cascade-3-30b-a3b).

It is **not listed on OpenRouter** (verified against the OpenRouter models API on December 24, 2026 - no `dory` entry), so hosted-route benchmarking against it is not possible yet either.

## Sources

- [Model card (GGUF)](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-GGUF) / [BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-BF16) / [NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-Labs-Dory2.0-4B-NVFP4) on Hugging Face
- [NVIDIA research blog: Dory2.0 4B](https://research.nvidia.com/labs/nemotron/dory2.0/)
- Paper: [arXiv 2610.12582](https://arxiv.org/abs/2610.12582)
- llama.cpp PR [#32766](https://github.com/ggml-org/llama.cpp/pull/32766), vLLM PR [#69214](https://github.com/vllm-project/vllm/pull/69214) (both open as of December 24, 2026)
---
title: >
  Muse Glimmer 1.5 30B: Meta's dense agentic model gets quantization-aware distillation, 1M context and a 15.7 GB GGUF
slug: muse-glimmer-1-5-30b
sortOrder: -700
date: 2026-12-26
readTime: 9 min read
description: >
  Meta Superintelligence Labs released Muse Glimmer 1.5 30B in December 2026 under Apache 2.0: a ~29.6B dense causal transformer with a 1.8B perception encoder, 1M+ context, QAD-trained INT4 and NVFP4 quantizations, an official 15.7 GB GGUF, and merged llama.cpp vision support.
excerpt: >
  Muse Glimmer 1.5 keeps the Glimmer 1.0 dense architecture but adds quantization-aware distillation (QAD), DFlash-2 speculative decoding, 1M+ context and native image/video input. The official INT4 Q4_K GGUF is 15.7 GB - it fits a 32 GB card or a 2x16 GB stack, not a single 16 GB card. Independent testing on a 24 GB L4 scored 325/400 on MMLU-Pro.
titleTag: >
  Muse Glimmer 1.5 30B architecture coverage - WebBrain Blog
ogTitle: >
  Muse Glimmer 1.5 30B: Meta's quantization-aware dense agentic model
ogDescription: >
  Architecture, QAD INT4/NVFP4 quantization, GGUF sizes, llama.cpp support status, independent benchmarks, and local-hardware fit for Muse Glimmer 1.5 30B.
twitterTitle: >
  Muse Glimmer 1.5: 30B dense, QAD INT4, 15.7 GB GGUF, 1M context
twitterDescription: >
  Meta's December 2026 release adds quantization-aware distillation and DFlash-2 speculative decoding to the Glimmer 30B dense architecture. Official GGUFs and merged llama.cpp vision support.
keywords:
  - Muse Glimmer 1.5
  - Meta open weights
  - dense transformer
  - QAD quantization
  - DFlash-2
  - GGUF
  - llama.cpp
  - local LLM
  - browser agent
tags:
  - Muse Glimmer
  - GGUF
  - llama.cpp
  - quantization
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Meta just gave the local-agents crowd a 30B dense model they can actually run.** Muse Glimmer 1.5 30B, published December 2026 by Meta Superintelligence Labs under [Apache 2.0](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B), is the update to the Glimmer 1.0 model we covered back in August. Same dense causal transformer core, but this release adds quantization-aware distillation (QAD), a DFlash-2 speculative-decoding drafter, 1M+ token context, and native image and video input - and it shipped with an official GGUF and merged llama.cpp vision support on day one.

## The architecture: dense, hybrid attention, separate perception encoder

From the [model card](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B):

- **Total parameters:** ~29.6B including the vision encoder; **dense** causal transformer (no MoE)
- **Layers:** 52, hidden dimension 6656
- **Attention pattern:** [Local, Local, Local, Global] repeating - 39 sliding-window layers (window 2048) + 13 global layers, with gated attention
- **GQA:** 32 query heads / 2 KV heads (16:1 ratio), head dimension 128
- **FFN:** SwiGLU, intermediate dimension 19,968
- **Position encoding:** RoPE with theta = 500,000, applied to local layers only
- **Perception encoder:** ~1.8B ViT-G/14 ([Perception Encoder paper](https://arxiv.org/abs/2504.13181)), 50 layers, width 1536, patch size 14 - a separate frozen vision tower, not interleaved
- **Context:** 1M+ tokens; **modalities:** text + image + video in, text out; knowledge cutoff 2026-02-28
- **Tokenizer:** 200,000 BPE + 2,048 special tokens (vocab 202,048)

The 7:1 local-to-global attention split is the memory story: only 13 of 52 layers carry a full-length KV cache, and the 39 SWA layers cap at 2048 tokens. That is what makes a 1M-token window tractable on consumer hardware.

## Quantization-aware distillation: the real headline

Most open releases ship BF16 and let the community quantize after the fact. Meta instead trained two quantized schemes **from the BF16 model via QAD** (quantization-aware distillation), each paired with a ~2.8B DFlash-2 draft model (5 layers, W4A16) for speculative decoding:

- **INT4 (INT4 weights / INT8 activations):** for hardware with native INT8 ops - pre-Blackwell NVIDIA, AMD/Intel GPUs, Apple M5+ neural accelerators, even CPUs. Asymmetric INT4 with group size 256.
- **NVFP4:** for Blackwell GPUs with native FP4 tensor cores. Meta reports 1.3% average accuracy loss vs 2.0% for INT4.

Both schemes quantize the KV cache too: global layers get 4-bit KV, the small SWA cache stays BF16/FP16. The perception encoder ships mixed-precision (W4A16 + MXFP8 for NVFP4; INT4/INT8 in GGUF as Q4_1/Q8_0).

## Released artifacts and sizes

| Artifact | Format | Size |
| --- | --- | --- |
| Full precision | BF16 safetensors (12 shards) | 59.6 GB (+5.5 GB drafter) |
| **GGUF (llama.cpp)** | INT4 Q4_K + mmproj + drafter | **15.7 GB + 1.7 GB + 1.9 GB** |
| NVFP4 (SGLang/vLLM) | ModelOpt safetensors | 17.4 GB + 1.9 GB |
| INT4 packed | safetensors, for engine authors | 16.0 GB + 1.8 GB |
| ExecuTorch | pre-exported checkpoints | varies |

All Apache 2.0. The GGUF repo ([meta-models/Muse-Glimmer-1.5-30B-GGUF](https://huggingface.co/meta-models/Muse-Glimmer-1.5-30B-GGUF)) carries exactly one quant - INT4 Q4_K - plus the vision mmproj and the DFlash-2 drafter, and community GGUFs (unsloth, AtomicChat uncensored, NVFP4, ISTA-DASLab GSQ-RCO) are already trending alongside it.

## Engine support: merged, not promised

- **llama.cpp:** base `muse-glimmer` architecture support landed earlier (PR #26841, needs b10353+), including the ATEM tool-call parser and DFlash speculative decoding. The 1.5 vision/video projector was [merged December 18](https://github.com/ggml-org/llama.cpp/pull/35153) (commit `b4db4eb`), and a video frame-sampling fix followed in PR #35170. The hybrid SWA KV-cache type flags (`--cache-type-k-swa` / `--cache-type-v-swa`, [PR #35154](https://github.com/ggml-org/llama.cpp/pull/35154)) were **still open** at the time of writing - without them the 13 global layers and 39 SWA layers share one cache type.
- **SGLang** (PR #59492) and **vLLM** (PR #75696): NVFP4 serving with the DFlash-2 drafter, referenced in Meta's getting-started guide.
- **[muse-inference](https://github.com/meta-models/muse-inference):** Meta's own local engine (PyTorch + ExecuTorch + Helion kernels) that starts an OpenAI-compatible HTTP server with tool calling and multi-session support - `muse-inference pull glimmer_1_5 && muse-inference serve`. Notably, its README lists Hermes Agent as a supported coding-agent front end.

## Independent benchmarks: early but real

Meta's own table (all vendor-reported, xhigh reasoning) puts Glimmer 1.5 at 34 on the Artificial Analysis Intelligence Index v5.0.2 - up from 6 for Glimmer 1.0, and ahead of the 25 that Meta lists for Qwen4-35B-A3B - with DeepSWE v1.1 at 74.1, Terminal-Bench 4.1 at 34.9, OSWorld v2.1 at 32.1, and 66.2K output tokens per task versus 205.1K for Qwen4-35B-A3B.

Independent replication is landing now:

- [Aleksei Aleinikov's 24 GB L4 test](https://www.alekseialeinikov.com/en/blog/topics/ai/muse-glimmer-1-5-30b-24gb-gpu-benchmark-vram-speed-quality) (December 21, 2026) ran the QAD INT4 build across eight llama.cpp setups: **325/400 on MMLU-Pro** inside 18.6 GiB of VRAM, beating Qwen4-35B-A3B Q4_K_M (305, p = 0.0078) and matching Mistral 5 Nano's full 55.8 GiB weights (327). DFlash-2 gave 1.77x speedup for a single client but **1.9x slowdown at 32 concurrent clients** - keep speculative decoding off for batched serving. He also flags a trap: the chat template defaults to `reasoning_effort: xhigh`, which burns the token budget on simple questions.
- [glimmer-turbo](https://github.com/NevermindNilas/glimmer-turbo) is a patched llama.cpp build claiming 1.7-2.1x over stock on an RTX 3090 at 24 GB, with lower VRAM use.

## WebBrain fit: planner candidate, with a 32 GB caveat

For WebBrain's browser-agent planner this is one of the more interesting December releases: native screenshot/video understanding (the Screenspot and OSWorld scores are the kind of metrics we benchmark against), a tool-call parser already in llama.cpp, and 1M context for long browsing sessions. The honest constraints:

- **A single 16 GB card is not enough.** The Q4_K GGUF alone is 15.7 GB; add mmproj, drafter and KV cache and you need ~19-22 GB. It fits an **Intel Arc Pro B70 32 GB** on one card, or a **2x16 GB stack** with layer split - the 39 SWA layers keep the KV cache small, which helps the split case.
- Dense 30B means no MoE sparsity advantage: every token touches all 29.6B parameters, so decode speed on a 16 GB card class rig will trail a sparse model of similar quality. DFlash-2 is the mitigation for single-user latency.
- The xhigh reasoning default is a real cost sink; WebBrain's planner prompts should pin `reasoning_effort` explicitly (low/medium for dispatch, high for hard recovery steps).

Pricing on [OpenRouter](https://openrouter.ai/meta/muse-glimmer-1.5): `meta/muse-glimmer-1.5` is listed with 1,048,576 context at **$0.30/M input, $1.20/M output** - same rates as Glimmer 1.0 but 8x the context window.

## Verdict

Muse Glimmer 1.5 is what happens when a frontier lab treats quantization as a first-class release artifact instead of an afterthought: QAD-trained INT4/NVFP4, quantized KV cache, a speculative drafter, and an official GGUF that runs on the same day llama.cpp merges vision support. For a 2x16 GB or 32 GB local stack it is a credible vision-capable planner candidate - just budget for 32 GB, not 16, and watch the reasoning-effort default.
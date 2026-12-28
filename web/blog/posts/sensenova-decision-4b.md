---
title: >
  SenseNova-Decision-4B: SenseTime's open multimodal decision model that fits any GPU
slug: sensenova-decision-4b
sortOrder: -1050
date: 2026-12-28
readTime: 8 min read
description: >
  SenseTime released SenseNova-Decision-4B on December 23, 2026: a 4B multimodal decision model on a Qwen3.5-4B backbone that answers choice, true/false, score, bounding-box and temporal-grounding questions in one forward pass. Apache 2.0, official GGUFs from 2.76 GB.
excerpt: >
  SenseNova-Decision-4B is not a chat model. Built on Qwen3.5-4B with a hybrid linear/full-attention stack and dedicated decision heads, it reads text, image or video plus a set of questions and returns JSON probabilities, boxes and timestamps - no autoregressive decoding. Apache 2.0, official GGUFs from 2.76 GB, and every quant level fits a 16 GB card.
titleTag: >
  SenseNova-Decision-4B architecture coverage - WebBrain Blog
ogTitle: >
  SenseNova-Decision-4B: SenseTime's open multimodal decision model
ogDescription: >
  Architecture, vendor-reported Decision Index scores, GGUF sizes, and local-hardware fit for SenseTime's 4B multimodal decision model built on Qwen3.5-4B under Apache 2.0.
twitterTitle: >
  SenseNova-Decision-4B: 4B multimodal decision model, 2.76 GB GGUF
twitterDescription: >
  SenseTime open-sources a decision model: Qwen3.5-4B base, text+image+video input, JSON decisions in one forward pass, Apache 2.0.
keywords:
  - SenseNova-Decision-4B
  - SenseTime
  - decision model
  - agent gating
  - tool selection
  - multimodal
  - temporal grounding
  - Qwen3.5-4B
  - GGUF
  - local LLM
tags:
  - decision-model
  - SenseTime
  - GGUF
  - Qwen 3.5
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**SenseTime just pushed the "decision model" category into multimodal territory.** [SenseNova-Decision-4B](https://huggingface.co/sensenova/SenseNova-Decision-4B), published December 23, 2026 by SenseTime's SenseNova team (GitHub: [OpenSenseNova/SenseNova-Decision](https://github.com/OpenSenseNova/SenseNova-Decision)), is a lightweight model that does *not* generate text. You give it a state plus a set of named questions - optionally with an image or a video - and it answers with structured JSON in a single forward pass: option probabilities, true/false scores, ordinal ratings, bounding boxes, or event timestamps. No autoregressive decoding, no streaming. It is Apache 2.0, built on a Qwen3.5-4B backbone, and it ships official GGUF quantizations from 2.76 GB.

If our earlier coverage of [NVIDIA's Nemotron 3.5 Decision 8B](/blog/nemotron-3-5-decision-8b-architecture/) framed the decision model as a text-only agent gate, SenseNova-Decision-4B extends the same idea to **text, image and video** - and shrinks it to a size that runs on any GPU in a workstation.

## What a decision model actually does

A decision model is the opposite of a chat model. Instead of producing the next token, it produces a **probability distribution over a fixed set of answers** you supply. The [model card](https://huggingface.co/sensenova/SenseNova-Decision-4B) defines five request types:

| Task | Request | Output |
| --- | --- | --- |
| Multiple choice (text, image, or video) | `choice` | Selected option + probability over 1-255 candidates |
| True or false | `noul` | Probability the statement is true, in [0,1] |
| Ordinal scoring | `score` | Probabilities for 1-10 levels + expected score |
| Object localization | `bbox` | Normalized box `x1, y1, x2, y2` |
| Temporal grounding | `temporal_grounding` | Start/end times in seconds + a quality estimate |

The intended use, in the card's own words: "classify intent, route requests to tools, select evidence, or verify content." That is a gate, not a planner. The showcase examples are telling - flagging a phishing email, choosing the right "Book now" button among five identical ones for a constrained flight search, checking a support draft against policy, deciding whether a code patch is safe to merge, and **tool-call validation** (blocking a proposed command that would delete database files and run a remote script). For a browser-agent stack, that last one is the headline.

## The architecture: Qwen3.5-4B backbone + decision heads

The [config.json](https://huggingface.co/sensenova/SenseNova-Decision-4B/blob/main/config.json) describes a `SenseNovaDecisionModel` wrapping a `Qwen3_5ForConditionalGeneration` backbone (base: [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B), fine-tuned from the `-Base` checkpoint), plus task-specific prediction heads:

| Item | Value |
| --- | --- |
| Type | Dense (no MoE), multimodal, **non-generative** |
| Backbone | Qwen3.5-4B VL, 32 layers = 24 `linear_attention` + 8 `full_attention` (every 4th layer) |
| Linear attention | Gated linear attention + short conv: 16 key / 32 value heads, head dim 128, conv kernel 4 (Flash Linear Attention, MIT) |
| Full attention | 16 query / 4 KV heads (GQA), head dim 256, output gate |
| Hidden / intermediate | 2,560 / 9,216; vocab 248,320; tied embeddings |
| Context | `max_position_embeddings` 262,144 (256K), multimodal RoPE (theta 10M, partial rotary 0.25) |
| Vision encoder | Depth 24, hidden 1,024, patch 16, spatial merge 2, temporal patch 2, output 2,560 |
| Decision heads | 255-class classifier + image bbox head + temporal head + IoU quality heads |
| Weights | `model.safetensors` 9.09 GB, 748 tensors BF16 (~4.5B params; HF size tag rounds to 5B) |
| License | Apache 2.0 (weights, docs, inference code) |

The key structural point: **a single forward pass yields the probability distribution over up to 255 candidates, the box coordinates, or the temporal boundaries - no text generation.** Dedicated quality heads estimate spatial and temporal IoU, so the model also tells you how much to trust its own box. The 24-of-32 linear-attention stack (the same hybrid pattern as the Qwen4/Qwen3.5-Next line) keeps the per-token KV cost low, which matters at the 256K context window.

Input limits worth knowing: up to 262,144 tokens per question across text and visuals; one image *or* one video per request (never both); video sampling up to 64 frames for clips of 180 seconds or less, and videos up to 3,600 seconds long.

## The numbers (vendor-reported, public suite)

SenseTime evaluates on the public suite of **Decision Index v0.4.1** - the community "JEV Decision Index" by Apolinário (multimodalart), tracked on the [HF Space board](https://huggingface.co/spaces/multimodalart/jev-decision-index). The board's headline "Full score" weights held-out private tests (60% same-skill + 40% new-domain) and does *not* count public benchmarks. SenseTime's reported figures are the **public** numbers:

| Benchmark (Decision Index 0.4.1 public suite) | Result |
| --- | --- |
| Vision Public (11 benchmarks) | **79.02** |
| Text Public (37 benchmarks) | **75.80** |
| Combined (SenseTime's own average) | 77.41 |
| Tools & Automation (5) | 90.15 |
| Language Understanding (9) | 77.60 |
| Retrieval & Classification (6) | 77.28 |
| Arts & Human Taste (6) | 69.11 |
| Knowledge & Reasoning (11) | 65.30 |
| RefCOCO/+/g, deduplicated (1,107 questions) | `Acc@0.5` 90.97%, mIoU 82.71% |
| Cross-domain open grounding (4 OOD, 1,955 questions) | micro `Acc@0.5` 64.50%, mIoU 58.12% |
| Video-187 closed-set recognition (145 questions) | 84.14% |
| Video-187 temporal grounding (42 questions) | mIoU 65.07%, `R1@0.5` 69.05% |

On the card's comparison charts, the 4B model is reported ahead of **Perplexity Decider 27B** (76.74 vision / 69.72 text), **TypeSafe Jev 1.14** (73.97 / 61.21), **Google Gemini Decision 1** (73.86 / 60.93) and **OpenAI GPT-6 Luna** (60.34 / 47.31) - i.e. a 4B open model beating much larger proprietary decision models on the public set.

**Caveats, stated plainly:** these are SenseTime's own runs on the public benchmark set. The "#1 among 4B-scale models" claim depends on which 4B models are counted, and SenseTime has not published a full-index score that includes the held-back private tests. As of this writing there is **no independent Full-score reproduction** on the community board - the model is only five days old. Treat the ranking as vendor-reported until the board catches up.

## Quants and local fit: every level fits every card

Official GGUF conversions landed December 24 ([SenseNova-Decision-4B-GGUF](https://huggingface.co/sensenova/SenseNova-Decision-4B-GGUF), with `-Q8` and `-Q4` repos). Verified file sizes:

| Quant | Size | + mmproj |
| --- | ---: | ---: |
| Q8_0 | 4.50 GB | ~5.17 GB |
| Q4_K_M | 2.76 GB | ~3.43 GB |
| (shared F16 vision projector, `mmproj`) | 0.67 GB | - |

The mmproj (vision projector) is required **even for text-only requests** - pass both file paths to the CLI. This is the rare release where **every quant level fits every card Emre runs**: Q4_K_M + mmproj is ~3.4 GB and Q8_0 + mmproj is ~5.2 GB, so a single 16 GB card (2x RTX 5060 Ti, RTX 4060 Ti) holds the largest quant with two-thirds of its VRAM to spare for context and KV. Even the BF16 safetensors (9.09 GB) fits a 16 GB card. There is no "too big for one GPU" tier here at all.

## Serving and the runtime caveat

Two paths, neither of which is stock llama.cpp or vLLM:

- **Safetensors (Python):** `uv sync` + `inference.py`, built on the transformers Qwen3.5 code. Optional Flash Linear Attention and causal-conv CUDA kernels, plus CUDA Graphs (`--cuda-graph auto|lazy|off`). Works on CUDA, Apple MPS, or CPU - no C++ compilation.
- **GGUF (C++):** a runtime **built on llama.cpp** (SenseNova's own build), requiring build tools; NVIDIA CUDA on Linux/Windows or Metal on Apple silicon, and FFmpeg for video.

Because `sensenova_decision` is a custom architecture with dedicated prediction heads, **upstream llama.cpp and vLLM do not support it yet** - you run SenseNova's runtime. They ship an HTTP service (`serve_sensenova_decision.py`, default `raw` profile, port 18777) and a Gradio demo, and two output profiles: `raw` (original scores, for evaluation/calibration) and `decisive` (fixed threshold rules for true/false and box confidence, preserving the raw values).

## Where it fits in WebBrain

This is not a planner - it will not write your agent loop. It is a **high-frequency gate**, and that is exactly the interesting part. Four concrete angles:

1. **Tool/action gating.** The tool-call-validation showcase - blocking an action that exceeds the user's authorized scope - is the WebBrain action-review safety gate, in a 4B model that runs locally.
2. **Browser element selection.** The flight-selection example (pick the correct "Book now" among five identical buttons under constraints) maps directly to browser-agent DOM element selection.
3. **Policy/compliance review.** Checking a draft reply against a policy and flagging overreaching commitments is a cheap, fast verification pass before an agent acts.
4. **A multimodal sibling to Nemotron Decision 8B.** Where Nemotron is text-only, this reads screenshots and video too - so the same gate can watch a screen recording or a page screenshot, not just text state.

Because it is non-generative (one forward pass, no token streaming), the per-decision cost is low and latency is predictable - the right shape for a gate you call dozens of times per agent loop. Apache 2.0 keeps it clean for commercial use.

Caveats to weigh: no independent Full-score reproduction yet (vendor public-suite numbers only), the "#1 among 4B" claim is population-dependent, the runtime is a custom llama.cpp-based build rather than stock engine support, it is not on OpenRouter, and it covers only Chinese and English.

## Sources

- [Hugging Face model card: sensenova/SenseNova-Decision-4B](https://huggingface.co/sensenova/SenseNova-Decision-4B)
- [GitHub: OpenSenseNova/SenseNova-Decision](https://github.com/OpenSenseNova/SenseNova-Decision) (runtime, build docs, examples)
- [Official GGUF: sensenova/SenseNova-Decision-4B-GGUF](https://huggingface.co/sensenova/SenseNova-Decision-4B-GGUF)
- [Decision Index board: multimodalart/jev-decision-index (HF Space)](https://huggingface.co/spaces/multimodalart/jev-decision-index) and [llmreference Decision Index 0.4 tracker](https://www.llmreference.com/benchmark/decision-index-0-4)
- Base model: [Qwen/Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B)
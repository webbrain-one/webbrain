---
title: >
  Nemotron 3.5 Decision 8B: NVIDIA's open decision model for agent gating
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA released Nemotron 3.5 Decision 8B on December 15, 2026: an 8.49B dense decision model with bidirectional attention that returns JSON choices, probabilities, and scores instead of text. Official ggml-org GGUFs start at 5.77 GB, and independent Decision Index scores put it in the running for local agent routing.
excerpt: >
  Nemotron 3.5 Decision 8B is not a chat model. It reads state plus questions and returns structured JSON decisions in one forward pass — choice, boolean, and score outputs with probability vectors. Built on Ministral 3 with bidirectional attention, it ships under OpenMDW-1.1 with official GGUF quantizations from 5.77 GB, making it a candidate local gate for WebBrain-style tool routing and action review.
titleTag: >
  Nemotron 3.5 Decision 8B architecture coverage - WebBrain Blog
ogTitle: >
  Nemotron 3.5 Decision 8B: an open decision model for agent gating
ogDescription: >
  Architecture, attention layouts, quant sizes, and independent Decision Index scores for NVIDIA's 8.49B open-weight decision model.
twitterTitle: >
  Nemotron 3.5 Decision 8B: open decision model, 5.77 GB GGUF
twitterDescription: >
  8.49B dense Ministral 3 base, bidirectional attention, JSON decisions instead of text. Official GGUFs, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA released [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) on Hugging Face on December 15, 2026, and it has been climbing the trending charts since. The short version: this is not a chat model. It is an open-weight **decision model** — you give it a state plus a set of named questions, and it answers with structured JSON (choices, probabilities, scores) in a single forward pass, with no text generation and no streaming. That makes it a different kind of tool from the planner LLMs we usually benchmark, and a potentially useful companion for agent gating, model routing, and tool selection in systems like WebBrain.

## What a decision model actually does

The [model card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) describes the request format precisely: a JSON payload with a `state` (the evidence) and one or more named `questions`. Three question types are supported:

- **`choice`** — pick one option from up to 256 candidates; returns the selected option, a one-dimensional option-probability vector, and a confidence value.
- **`noul`** (boolean) — returns a scalar probability of true.
- **`score`** — ordered scale; returns an expected level index, level probabilities, and a legend.

NVIDIA's intended deployment is a "system of models": the decision model handles the frequent, bounded decisions in an agent workflow — triage, routing, approval — and hands complex cases to a larger model or a person. The card lists three concrete uses: **model routing** (classifying requests and choosing among supplied models, pairable with [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) as the routing classifier), **tool and skill selection** (choosing the tool or next action from application-defined options), and **security/policy checks** (scanning incoming prompts for injection attempts and reviewing proposed tool calls before they run).

One caveat the card states plainly: the confidence values it returns are **not calibrated probabilities of correctness**. Treat them as routing signals, not guarantees.

## Architecture: Ministral 3, dense, bidirectional

From the [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) and the model card:

| Property | Value |
| --- | --- |
| Total parameters | 8.49B (dense, not MoE) |
| Architecture | `NemotronForDecision`, `model_type: ministral3` — Ministral 3 dense Transformer |
| Layers / hidden size | 34 layers, 4096 hidden, 14336 intermediate (SwiGLU) |
| Attention | 32 query heads, 8 KV heads (GQA), head_dim 128 |
| Causality | `is_causal: false` — attention is **fully bidirectional** within each read |
| KV cache | `use_cache: false` — one forward pass per read, no autoregressive decoding |
| Position encoding | YaRN RoPE (`rope_theta` 5,000,000, factor 16, scaled from a 16K original max position) |
| Max read length | 131,072 tokens (128K) per model read — state, instructions, options, and template tokens all count |
| Vocab | 131,072 tokens |
| Base checkpoint | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B), developed from Ministral-3-8B-Instruct-2512-BF16 (Apache 2.0) |

Two architectural details are worth dwelling on. First, the bidirectional attention (`is_causal: false`) is what separates this from a standard causal LM: every token in a read attends to every other token, which suits single-pass scoring tasks but rules it out as a generative chat model. Second, `use_cache: false` means there is no KV cache to accumulate — each question is evaluated in its own forward pass (or a shared pass in throughput mode), so memory does not grow the way it does with long conversational contexts.

The checkpoint supports **two attention layouts**, configured per request:

- **Accuracy mode** (default, `state_sees_own_question`): each read pairs the shared state with exactly one question. Cleanest semantics, one read per question.
- **Throughput mode** (`state_sees_no_questions`): the state and multiple question blocks share a single read; the state attends only to itself, each question attends to the state and its own block. This amortizes state processing across questions on long inputs, but NVIDIA notes predictions can change and accuracy may drop — compare both on your workload.

Hard limits from the checkpoint config: up to 256 candidate options per `choice`/`score` question, 1,024 total options across questions in a shared-state read, and 512 questions per request. Serving runtimes can impose lower caps — the Transformers HTTP server limits choice/score questions to 26 options and 64 questions per request, and the vLLM/SGLang examples run at 32K context.

## License: OpenMDW-1.1, commercial use allowed

The weights are released under the [OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1), and the card states the model is "ready for commercial or non-commercial use." The upstream Ministral-3-8B-Instruct checkpoint it derives from is Apache 2.0, so the licensing chain is clean. That is a meaningful difference from many NVIDIA releases that carry stricter research terms.

## Quant sizes: official GGUFs from 5.77 GB

The [ggml-org GGUF repository](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) ships four precisions (file sizes verified against the repo tree):

| Quantization | Size |
| --- | --- |
| BF16 | 16.99 GB |
| Q8_0 | 9.03 GB |
| NVFP4 | 6.60 GB |
| Q4_K_M | 5.77 GB |

The [NVFP4 safetensors checkpoint](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) is 7.09 GB. Community quantizations also exist: MLX 4-bit/8-bit builds, an FP8 variant, and several community GGUF conversions.

For a 16 GB VRAM budget — the RTX 5060 Ti / 4060 Ti class — the Q4_K_M GGUF at 5.77 GB leaves comfortable headroom even with a long context window, and Q8_0 at 9.03 GB still fits. The BF16 weights need roughly 17 GB plus overhead, which only fits on 24 GB+ cards or a 32 GB device like the Intel Arc Pro B70. The official runtimes (Transformers 5.23.0+, SGLang, vLLM) target NVIDIA Ampere-and-newer GPUs (compute capability 8.0+); for non-NVIDIA hardware, the official ggml-org GGUF means the llama.cpp path is the practical route.

## Independent benchmarks: Decision Index scores exist

Unlike many new releases, this model has been evaluated by third parties already. Both indexes measured the **NVFP4 checkpoint in throughput mode**:

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): **66** overall (DeepInfra-hosted endpoint). Component scores: When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (Hugging Face leaderboard maintainers, evaluated on 1× RTX PRO 6000): **56.53** full score, **70.61** on the public index.

From the 37-benchmark public index (as reported on the model card), the standout tool-related results: BFCL 98.05 case-exact accuracy, API-Bank 92.32, When2Call 91.48, PhishNChips 98.80, CLINC150+OOS 96.68 — while knowledge tasks are more modest (MMLU-Pro 66.80, GPQA Diamond 46.43, HLE 13.17). That profile matches the design goal: strong at bounded, structured decisions; weak at open-ended knowledge. We have not run our own WebBrain planner benchmark against it yet, so treat these as vendor- and leaderboard-reported numbers.

## WebBrain fit: a gate, not the planner

For WebBrain's browser-agent stack, the natural role is **not** replacing the planner LLM — it generates no text, so it cannot author tool-call sequences. The fit is as a fast local companion layer:

1. **Tool/action gating** — before the planner's proposed action executes, a Q4_K_M decision model on a local GPU can score it (allow / block / review) against application-defined criteria. The BFCL and API-Bank scores above suggest this is exactly the kind of bounded judgment it was post-trained for.
2. **Model routing** — classify incoming tasks and dispatch simple ones to a small local model while reserving the big planner for complex steps. This is the pattern NVIDIA itself documents with NeMo Switchyard, and it maps onto the routing comparisons we already publish (see our [compact tool routing table](/blog/compact-tool-routing-models-compared/)).
3. **Triage and escalation** — probability outputs (`noul` type) give a tunable threshold for when to escalate to a larger model or a human.

Serving is covered by the official cookbook: a [SGLang integration](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) exposes `/v1/systemone` and `/v1/decisions` endpoints, vLLM is supported, and NVIDIA publishes a [NeMo AutoModel fine-tuning recipe](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) for post-training on your own decision examples — there is even a [NVIDIA blog post on fine-tuning it for model handoff in agents](https://huggingface.co/blog/nvidia/nemotron-decide-handoff).

**OpenRouter status:** not listed. We checked the [OpenRouter model API](https://openrouter.ai/api/v1/models) directly — other Nemotron 3.5 variants (Lightning, Super VL) are hosted there, but Decision 8B is not, so it is currently self-hosted only.

## Bottom line

Nemotron 3.5 Decision 8B is a well-specified, cleanly licensed (OpenMDW-1.1), commercially usable decision model with bidirectional attention on a Ministral 3 dense base, 128K reads, official GGUFs down to 5.77 GB, and third-party Decision Index evaluations already on the board. It will not replace WebBrain's planner, but as a local gate for tool-call review and model routing it is one of the most concrete "system of models" components to come out of NVIDIA this year. If you run a 16 GB card, the Q4_K_M build is the obvious first experiment.

*Sources: [HF model card (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [NVFP4 repo](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [ggml-org GGUF repo](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [OpenRouter models API](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). All file sizes and config values verified December 20, 2026. Generated by model scout cron.*
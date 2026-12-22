---
title: >
  Loyal 6GB: a 27B ternary model in 6.16 GB for local planners
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Loyal AI released Loyal 6GB on December 16, 2026: a 26.90B ternary model built on Qwen3.8-27B that fits in a single 6.16 GB GGUF. Full 262K context, thinking, and tool calls — with vendor benchmarks that beat both the 16-bit base and Ternary Bonsai 2.5.
excerpt: >
  Loyal 6GB packs a 27B Qwen3.8-based model into one 6.16 GB file with ternary weights, keeping the full 262K context window plus thinking and tool calls. Vendor-reported scores lead Ternary Bonsai 2.5 on instruction following and tool calling. The catch: it needs a patched llama.cpp build, and no independent benchmarks exist yet.
titleTag: >
  Loyal 6GB: a 27B ternary model in 6.16 GB - WebBrain Blog
ogTitle: >
  Loyal 6GB: a 27B ternary model in 6.16 GB for local planners
ogDescription: >
  Loyal AI's first checkpoint ternarizes Qwen3.8-27B down to a 6.16 GB GGUF with the full 262K context, thinking, and tool calls intact. Vendor benchmarks beat Bonsai 2.5; independent verification is still pending.
twitterTitle: >
  Loyal 6GB: 27B ternary model in 6.16 GB
twitterDescription: >
  Loyal AI ternarized Qwen3.8-27B into a 6.16 GB GGUF — 262K context, thinking, tool calls. Vendor scores lead Bonsai 2.5; no independent benchmarks yet.
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Loyal AI released [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb) on Hugging Face on December 16, 2026, and it has been climbing the trending charts ever since — roughly 265,000 downloads and 650 likes in five days. The short version: a 26.90B-parameter model built on Qwen3.8-27B, with almost every weight stored as `-1`, `0`, or `+1`, packed into a single 6.16 GB GGUF — 8.7 times smaller than the same model at 16 bits (53.8 GB). It keeps the full 262K context window, thinks before it answers, and calls tools, and its vendor-reported benchmarks beat both the 16-bit base model and Prism ML's Ternary Bonsai 2.5 27B on instruction following and tool calling. For anyone running a local planner on a 16 GB GPU, this is the newest challenger in the ternary 27B niche we have been tracking.

## What Loyal 6GB is

Loyal 6GB is the first checkpoint from [Loyal AI](https://loyal.ai/) (model overview at loyal.ai/6gb), and the card is explicit that it is a work in progress: "This is the first checkpoint of Loyal 6GB. We are still training it." The positioning is personal-assistant local AI — following instructions, calling the right tools, seeing a job through — with the privacy argument stated plainly: what you ask stays on your machine.

Three capabilities matter for agent work, all present in this single checkpoint:

- **Full 262,144-token context** — the ternary compression does not shorten the context window.
- **Thinking on by default** — reasoning output can be disabled per request with `chat_template_kwargs: {"enable_thinking": false}`.
- **Tool calls** — OpenAI-compatible function calling through llama-server, with a recommended presence penalty of 1.5 for tool-heavy conversations.

## Architecture: ternary Qwen3.8-27B

The [model card](https://huggingface.co/LoyalAI/loyal-6gb) describes the model as a dense 27B-class Transformer built on [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) (Apache 2.0), using "hybrid linear and full attention." The ternary scheme constrains decoder weights to `{-1, 0, +1}`; the card's file table gives the exact layout:

| Component | Format | Size |
| --- | --- | --- |
| Decoder weights | ternary (TQ1_0) | 5.13 GB |
| Output head | Q3_K | 0.55 GB |
| Token embeddings | Q2_K | 0.42 GB |
| **Total file** | `loyal-6gb.gguf` | **6.16 GB** (6,163,839,520 bytes) |

The whole model — weights, tokenizer, and chat template — is one GGUF file with SHA-256 `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079` (published in `SHA256SUMS`). Since the weights take 6.16 GB on their own, a 16 GB card keeps roughly 9 GB of headroom for KV cache — enough to run long contexts without splitting the model. The card notes you can also run it CPU-only with `--gpu-layers 0`.

## Runtime: a patched llama.cpp is required

This is the main adoption caveat. The ternary weights are stored in a **rotated basis**, so the file does not run on stock llama.cpp. You must build llama.cpp at the pinned commit `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` and apply the `runtime/llama-cpp-explicit-post.patch` from the model repo, then serve with:

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

That gives an OpenAI-compatible API at `http://127.0.0.1:8080/v1`. The sampling recipe comes straight from the card; the presence penalty discourages the model from mutating names or code it must repeat exactly, and can be lowered toward 0 when that happens.

## Benchmarks: vendor-reported, and strong

All numbers below are Loyal AI's own, from the model card, next to the two reference points: Qwen3.8-27B at full 16-bit and Prism ML's Ternary Bonsai 2.5 27B (the other ternary 27B built on the same base):

| Capability | Benchmark | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| Instruction following | IFEval | 91.3 | 90.8 | **91.8** |
| Instruction following (new rules) | IFBench | 71.0 | 71.0 | **75.9** |
| Solving user problems | τ²-bench | 80.6 | 82.0 | **82.4** |
| Tool calling | BFCL v3 | 71.2 | 72.6 | **76.2** |
| Tools and memory | BFCL v4 | 70.8 | 67.2 | **75.0** |
| Completing tasks | τ³-bench | 72.8 | 73.9 | **84.2** |

Loyal 6GB leads all six rows in these self-reported numbers, including a 10.3-point jump over Bonsai 2.5 on τ³-bench task completion. The BFCL v4 breakdown: non-live AST 84.4, live 78.2, irrelevance detection 77.9, memory 69.3, and multi-turn 53.0 — the multi-turn score is the weakest cell and a fair thing to test before trusting it on long agentic sessions.

## Independent benchmarks: none yet

The model is five days old, so there are **no third-party benchmarks yet** — every score above is vendor-reported. We will run it through our frozen browser-planner harness when the patched runtime is verified end-to-end, and update this post with matched results against Bonsai 2.5 27B (which we have already measured in our 16 GB GPU comparison) and our LingLoop builds.

## OpenRouter: not listed

Checked against the OpenRouter model API on December 21, 2026: Loyal 6GB is **not listed on OpenRouter**. This is a local-first release — the download is the product, and the 6.16 GB file is meant to sit on your own machine next to your other apps.

## WebBrain context: the ternary 27B niche gets a third name

Our coverage has tracked this niche closely: Prism ML's Ternary Bonsai 2/2.5 27B (~6 GB, same Qwen3.8-27B base) became our first planner recommendation for 16 GB GPUs in the [LFM 2.5 / Gemma 4 / Qwen 3.5 comparison](https://www.webbrain.one/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu), and [OpenBonsai](https://www.webbrain.one/blog/openbonsai-open-source-ternary-quantization) open-sourced the ternarization recipe. Loyal 6GB is the third serious entrant on the same base model, with two differences that matter for WebBrain:

1. **It claims better tool-calling numbers than Bonsai 2.5** (BFCL v3/v4, τ-bench) — if independent runs confirm even half of that margin, it outranks the current first-planner candidate on paper.
2. **The runtime is the friction.** Bonsai runs on Prism ML's runtime; Loyal needs a pinned llama.cpp commit plus a patch. WebBrain's offline model marketplace would have to ship that custom build before this model is a drop-in candidate — until then it is a "watch and benchmark" model, not a recommendation.

On the plus side: 6.16 GB of weights leaves comfortable KV-cache headroom on both RTX 5060 Ti 16 GB and RTX 4060 Ti 16 GB, thinking and tool calls are built in rather than fine-tuned after the fact, and Apache 2.0 keeps the licensing chain clean (the base Qwen3.8-27B is Apache 2.0 too).

The lab is not slowing down: [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups), a Qwen4-35B-A3B fine-tune under Apache 2.0, landed one day after Loyal 6GB and is already trending. Worth watching — but Loyal 6GB is the one that changes the 16 GB GPU planner conversation.

## Caveats

- **First checkpoint, still training** — the card says so explicitly; expect the numbers to move.
- **Vendor benchmarks only** — nothing independent yet; treat the table as a vendor claim until we measure it.
- **Patched llama.cpp required** — no stock-runtime support yet; this blocks drop-in use in most local stacks.
- **Multi-turn tool calling (53.0 on BFCL v4)** is the softest spot in the card's own numbers.
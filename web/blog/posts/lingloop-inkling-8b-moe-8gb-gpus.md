---
title: >
  LingLoop: an Inkling-inspired 8B MoE that beats a 27B ternary model on tool calling
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  We looped Ling-3.0-tiny's core layers the way Thinking Machines loops Inkling 2 Mini, trained a 12.63M-parameter adapter with the base frozen, and got WebBrain-LingLoop-8B-A1.3B. In our matched quantized run, the 5.62 GB Q4_K_M build scored 59.38% on our sampled BFCL average versus 57.50% for the 5.99 GB ternary Bonsai 2.5 27B.
excerpt: >
  LingLoop takes a frozen 8B hybrid MoE base and runs its 16 core layers twice through a small trained cross-pass adapter. The result scores 61.25% on our sampled BFCL tool-calling average — 10.63 points over the base — and in a matched quantized run, its 5.62 GB Q4_K_M build beats the 5.99 GB ternary Bonsai 2.5 27B (59.38% vs 57.50%).
titleTag: >
  LingLoop: an Inkling-inspired 8B MoE that beats a 27B ternary model on tool calling - WebBrain Blog
ogTitle: >
  LingLoop: an Inkling-inspired 8B MoE for 8 GB GPUs
ogDescription: >
  Looped depth on a frozen 8B MoE base: +10.63 points over the base on sampled BFCL, and a matched Q4_K_M run that out-scores the 5.99 GB ternary Bonsai 2.5 27B.
twitterTitle: >
  LingLoop: 8B looped MoE, 1.3B active, 8 GB fit
twitterDescription: >
  Frozen base + 12.63M-param loop adapter. 61.25% sampled BFCL; beats the ternary Bonsai 2.5 27B in a matched Q4_K_M run.
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  We took [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny), made its 16 core layers run twice the way [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) loops its middle layers, and trained a **12.63M-parameter adapter** with the base weights frozen. The result is [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B): roughly 8B parameters total, 1.3B active per token, about 5.3 GB quantized, and **59.38% on our sampled BFCL tool-calling average in a matched quantized run** — ahead of the 5.99 GB ternary Bonsai 2.5 27B at 57.50%. We posted the full details to [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/).
---

## What LingLoop is

LingLoop is our first looped-depth model. The idea comes from Thinking Machines' Inkling 2 Mini, a looped transformer whose 12 middle layers run three times per forward pass, which we benchmarked earlier on our OpenRouter planner harness. Inkling 2 Mini is large — 26.4B total, 5.4B active, about 20 GB in mixed precision — so it does not fit the 8 GB GPU class WebBrain targets.

LingLoop applies the same structural idea to a small, already-open base: Ling-3.0-tiny, a 24-layer hybrid mixture-of-experts model with 128 experts (8 active per token). The base weights stay frozen; we train only a small cross-pass adapter that lets the second pass of the looped layers read state from the first. Roughly 12.63M trainable parameters did the work.

That design choice is the whole point. Looped depth is usually presented as an architecture change — you retrain or re-implement the model. Here it is an add-on: the base checkpoint is unchanged, the adapter is small, and the second pass runs through isolated virtual layers instead of the physical ones, so the first pass is bit-for-bit the original model's first pass.

## How the loop works

Ling-3.0-tiny's 24 layers are organized as six blocks of `[3 KDA + 1 MLA]` — three KDA attention layers plus one MLA layer each. LingLoop's layout is:

- **Prelude, layers 0..3:** run once
- **Core, layers 4..19:** run twice
- **Coda, layers 20..23:** run once

Pass 0 uses the physical slots `4..19`. Pass 1 runs the same 16 logical layers again, but through **isolated virtual slots `24..39`** — separate weight sets for the recurrent state, so the second pass cannot overwrite the first.

Between the two passes, state is exchanged through the trained adapter:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

The added 12.63M parameters are the depth-attention readers and rank-64 zero-init gates in that exchange. Zero-init means that at the start of training the adapter is close to an identity pass, which keeps the frozen base's behavior intact while the loop learns to do something useful with the second traversal.

The model is still an 8B-parameter machine with about 1.3B active per token. A 2x pass over the core layers costs compute, not capacity — which is exactly the trade a 5.3 GB quantized build can afford on an 8 GB GPU.

We ran the same idea on a bigger base first: [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) loops layers 5..14 of Ring-mini-2.0 with 10.5M added parameters. LingLoop is the smaller sibling, applied to the hybrid KDA/MLA base:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Base | Ring-mini-2.0 | Ling-3.0-tiny |
| Total / active | 16.4B / 1.4B | ~8B / 1.3B |
| Physical layers | 20 | 24 |
| Looped layers | `5..14` | `4..19` |
| Passes | 2 | 2 |
| Virtual slots | `20..29` | `24..39` |
| Added params | 10.5M | 12.63M |
| GGUF arch | `bailingmoe2_loop` | `bailingmoe3_loop` |

## Tool calling: +10.63 points over the base

The benchmark is our sampled BFCL tool-calling evaluation: 80 single-turn Python AST cases and 20 multi-turn simulator cases. All six models below ran the same cases. We evaluated LingLoop from its safetensors checkpoint, Inkling-2-Mini as IQ4_NL GGUF, and the other baselines as Q4_K_M GGUF; the mean weights both suites equally.

| Model | BFCL two-suite mean |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

The looped model beats the 35B-active Qwen3.6 MoE and the Inkling 2 Mini by a wide margin, and lands within 6.25 points of the 27B-dense Qwen3.8 at about a third of the active parameters per token.

The split is where the interesting part is. Against the Ling-3.0-tiny base:

- Single-turn: **73/80 → 74/80** — the base was already near its ceiling on one-shot tool calls, so the loop buys almost nothing there.
- Multi-turn: **2/20 → 6/20** — the loop tripled multi-turn completion.

That pattern is the argument for looped depth in agent settings: one-shot tool calls are a solved problem for small MoE models, but multi-turn tool use is where 8B-class models fall apart, and a second pass over the core layers is a cheap way to give the model a second chance to keep the thread of a multi-step tool conversation.

## Matched 8 GB run: LingLoop Q4_K_M vs Bonsai 2.5 27B

For tool calling at this weight size, we matched LingLoop against the current best ternary-quantized option: [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF), which we covered when the open-sourcing happened. Both GGUF builds ran the same cases with matched prompts, token caps, and scoring. File sizes are decimal GB.

| Matched benchmark | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL single-turn | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL multi-turn | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval strict | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop takes the single-turn and IFEval margins and splits multi-turn. On our sampled average: **59.38% vs 57.50%** — an 8B model with 1.3B active parameters out-scoring a 27B ternary model that is 0.37 GB larger, on the tool-calling workload a browser agent lives or dies by.

Two honest caveats. Multi-turn is still 25% for both models, which is low in absolute terms; the loop doubled it for LingLoop relative to its base, but the whole model class is not yet good at sustained tool conversations. And both numbers come from our sampled subset, not the full BFCL suite.

## What LingLoop is not

A few boundaries worth stating up front, because we state them in the model card too:

- **Text only.** LingLoop is a text model. If you want a local model that can also look at pages, that is a different post.
- **It needs a specific llama.cpp build.** The GGUF arch is `bailingmoe3_loop`, which is not in stock llama.cpp yet. Use a build with `bailingmoe_loop` family support — our validation ran `test-llama-archs -a loop` green on `bailingmoe2_loop`, `bailingmoe3_loop`, and `inkling2_loop`.
- **The quantized builds are experimental.** The BF16 and quantized checkpoints reproduce the single-pass model closely — PPL on a 58-token parity prompt was 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — but independent evaluation is recommended before you build production paths on them.

The 8 GB fit is the headline, though: the Q4_K_M build runs on a single 8 GB GPU with full offload.

## Getting started

Downloads (sizes in decimal GB, from the [model page](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)):

| File | Type | Size |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

Quickstart with a `bailingmoe3_loop`-capable llama.cpp build:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

That completion path is what produced our validation answer (`391` for 17 × 23). Use `--single-turn` instead of `--no-conversation` to apply the base Ling chat template; on the chat path the model may emit a short chain-of-thought before the final answer.

## Community discussion, and what we are watching

The [r/LocalLLaMA thread](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) is where the details and the questions live. The two things we are watching most closely:

1. **Upstreaming the looped arch.** `bailingmoe3_loop` works in our llama.cpp build, but the model is not easy to run until looped-MoE archs land in a stock or widely-used build. Every extra ecosystem build that supports it makes the release real for more people.
2. **Multi-turn is the real frontier.** 25% multi-turn on a matched 8 GB run is the best number we have at this size, but it is still bad in absolute terms. The loop tripled it over the base, which says the direction is right; the size of the remaining gap says there is a lot of work left in small-model agent training.

And if the 8 GB story holds up, the obvious follow-through is RingLoop at 16B for the 12–16 GB class — same loop, bigger base, already on Hugging Face.

## Bottom line

LingLoop is a small bet on a big idea: that looped depth is a cheap, additive upgrade for small open MoE bases rather than a full architecture rewrite. A frozen 8B model plus 12.63M trainable parameters gained 10.63 points of sampled BFCL over its base, beat a 35B-active MoE and a 27B ternary model in matched quantized runs, and fits a single 8 GB GPU.

It is text-only, it needs a specific llama.cpp build, and its multi-turn score is low in absolute terms. But at 5.3 GB, it is currently the strongest tool-calling model we can point a small-GPU WebBrain install at — and it is ours, so we can keep improving it.

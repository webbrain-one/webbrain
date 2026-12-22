---
title: >
  SmolSwarm-9B: Hugging Face's open recipe for training a model to be a swarm teammate
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Hugging Face released SmolSwarm-9B on December 15, 2026: a 9B Qwen3.5 fine-tune trained on its own successful multi-agent collaborations, with a fully open recipe, Apache 2.0 weights, and GGUF quants from 5.68 GB. Four agents beat sixteen on the same math budget with 4.7x fewer tokens.
excerpt: >
  SmolSwarm-9B is not a bigger planner — it is a 9B teammate model fine-tuned on 4,119 of its own collaboration transcripts. On AoPS-400, four of them hit 76.0% where four base agents hit 67.7%, and the gains hold for teams of 8 and 16. Apache 2.0, open dataset, open training code, and Q4_K_M GGUF at 5.68 GB make it cheap to test as a parallel-verification unit.
titleTag: >
  SmolSwarm-9B architecture coverage - WebBrain Blog
ogTitle: >
  SmolSwarm-9B: an open recipe for swarm teammate models
ogDescription: >
  Architecture, self-distillation recipe, collaboration benchmarks, and GGUF quant sizes for Hugging Face's 9B multi-agent teammate model.
twitterTitle: >
  SmolSwarm-9B: 9B teammate model, 5.68 GB GGUF
twitterDescription: >
  Qwen3.5-9B fine-tuned on its own swarm transcripts. No orchestrator, shared message board, 76.0% Team@4 on AoPS-400. Apache 2.0.
keywords:
  - SmolSwarm
  - SmolSwarm-9B
  - multi-agent
  - agent swarm
  - Hugging Face
  - Qwen3.5
  - self-distillation
  - message board
  - Legion
  - GGUF
  - local LLM
tags:
  - Hugging Face
  - multi-agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Hugging Face released [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) in mid-December 2026, and it is one of the few recent open-weight drops that is interesting for a structural reason rather than a raw-scale one. It is not a bigger planner. It is a 9B model fine-tuned to do one specific job well: be a teammate inside a swarm of copies of itself. The weights are Apache 2.0, the training data and recipe are fully open, and the official [GGUF repo](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) starts at 5.68 GB — small enough to run four agents on a single 16 GB card.

## What SmolSwarm-9B actually is

The short version from the [model card](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B): several agents receive the same problem and work on it in parallel on a shared message board. They post plans and partial results, check each other's work with code, and keep their own answer unless someone points to a concrete error. There is no orchestrator — the agents organize themselves on the board via three tools (`message_board.post`, `message_board.read`, `message_board.wait`) inside a sandbox with a shell and a Python interpreter.

The training is the interesting part. This is **self-distillation with no stronger teacher**:

- Base Qwen3.5-9B ran in teams of four on 4,703 competition math problems.
- The team kept only the transcripts where the team reached the right answer **and** the agents actually collaborated (posted plans, cross-checked, revised after reading the board).
- The result is [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math): 4,119 filtered transcripts over 1,953 problems, 102.4M tokens, 52.6M of them assistant-loss tokens.
- Full-parameter SFT on Qwen3.5-9B for 3 epochs (387 steps, peak LR 1e-5), loss computed only on the agent's own turns so the model never trains on teammates' posts. The training config is public in the [smol-swarm repo](https://github.com/huggingface/smol-swarm).

No human demonstrations, no bigger teacher model, no RL. Just filtering your own successful team runs and fine-tuning on them.

## Architecture

SmolSwarm-9B keeps the [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) architecture unchanged:

| Property | Value |
| --- | --- |
| Parameters | ~9B (dense) |
| Base | Qwen/Qwen3.5-9B |
| Attention | Hybrid: Gated DeltaNet linear attention interleaved with gated full attention at a 3:1 ratio |
| Vision | Original Qwen3.5 vision encoder retained |
| Context | Accepts 262,144 tokens; training examples up to 131,072 |
| Thinking | Trained and evaluated with `enable_thinking=False` |
| Sampling defaults | temperature 1.0, top-p 1.0, top-k 40 (from `generation_config.json`) |
| License | Apache 2.0 |

Two deployment details worth noting. First, the checkpoint ships a **prefix-preserving chat template**: earlier turns are rendered exactly as they were before, so a long multi-turn agent trajectory reuses the KV cache from one turn to the next — directly relevant for swarm loops where the board grows every turn. Second, the model was trained with tool calling through the Qwen3 harness, and Hugging Face serves it with vLLM using `--tool-call-parser qwen3_coder` and `--max-model-len 262144`.

## The collaboration numbers

From the card's evaluations (all harness-internal, same protocol for base and fine-tune):

| Setup | AoPS-400 Team@4 | Notes |
| --- | --- | --- |
| 4 base Qwen3.5-9B agents | 67.7% | Reference team |
| 4 SmolSwarm-9B agents | **76.0%** | Trained setting |
| 1 agent, same total token budget | 65.0% | Serial baseline |
| 4 SmolSwarm agents vs 16 base agents | parity | With **4.7x fewer output tokens** |

The generalization claim is the one to watch: they trained only with teams of four, but the improvement holds for teams of 8 and 16 on AoPS, and carries to SmallMath-600 — a benchmark they did not train on (85.2% vs 80.5% for the base team). Critical-path latency is about 2.5x faster than the serial single-agent budget.

The card is also unusually honest about what this is not:

- **Math only.** All training data is competition math. The recipe is designed to carry over to software engineering, but it has not been trained or evaluated there.
- **Not a better solo reasoner.** With a team-sized budget, one SmolSwarm agent is no better than one base agent (65.0% vs 65.5% on AoPS-400). The gain comes from collaboration, not from a stronger model.
- **Harness-bound.** It learned to collaborate inside a specific setup (shared board, sandbox, `team.md` instructions, wake-up checklist). Other prompts or tool formats may behave differently.
- **Collaboration is imperfect.** Agents rarely address specific teammates, and the authors did not measure how often they agree without checking.

There are **no independent third-party benchmarks yet** — every number above comes from Hugging Face's own evaluation harness and model card. The [HF blog post](https://huggingface.co/blog/smolswarm) and the [smol-swarm repo](https://github.com/huggingface/smol-swarm) carry the same figures.

## Quantizations and local fit

The official GGUF repo lists every quant with its on-disk size:

| File | Size |
| --- | --- |
| Q4_K_M | 5.68 GB |
| Q5_K_M | 6.58 GB |
| Q6_K | 7.46 GB |
| Q8_0 | 9.53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5.97 – 12.97 GB |
| BF16 | 17.92 GB |
| mmproj-BF16 (vision) | 0.92 GB |

The card's own llama.cpp launch line runs `Q8_0` with `-ngl 999 -fa on`, quantized KV cache (`-ctk q8_0 -ctv q8_0`), `-c 262144`, and `-np 4` — four parallel slots for four swarm agents. On a 16 GB card, Q4_K_M or Q5_K_M leaves room for four contexts; Q8_0 fits one or two. This is a model where the swarm pattern is affordable locally: the whole point is running several agents, and 5.68 GB per agent makes that a single-GPU exercise.

The model is **not listed on OpenRouter** (verified against the OpenRouter models API on December 22, 2026), so local or self-hosted vLLM are the only serving paths.

## Why it matters for WebBrain

WebBrain's planner work is mostly about one strong model making one good next action. SmolSwarm points at the other axis: **cheap parallel verification**. Four 9B agents cross-checking a plan on a shared board is a different failure profile from one 35B planner — more redundant compute, less single-point-of-failure reasoning, and a token bill that drops when the team converges (the 4.7x figure).

Three concrete takeaways:

1. **The recipe transfers better than the weights.** A math-only 9B teammate is not a WebBrain planner candidate, but "filter your own successful multi-agent transcripts and SFT on them" is a training loop we could run on our own agent traces — the dataset schema, filtering rules, and config are all public.
2. **Prefix-preserving templates are underrated infrastructure.** If WebBrain ever runs board-style multi-turn swarms, KV-cache reuse across turns is the difference between affordable and not.
3. **The honesty section is the benchmark.** "Not a better solo reasoner," "harness-bound," "verify important results independently" — this card tells you exactly what the numbers mean, which is more than most releases do.

Status: worth watching, not worth adopting today. If Hugging Face or anyone else extends the recipe beyond math — the repo says software engineering is the intended next domain — a 9B teammate model at this price becomes a serious building block for parallel agent systems. Until then, it is a recipe to study and a model to keep on the shelf.

## Sources

- Model card: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- GGUF repo: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- Training data: https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- Code + recipe: https://github.com/huggingface/smol-swarm
- HF blog post: https://huggingface.co/blog/smolswarm
- Swarm framework: https://github.com/huggingface/legion
---
title: >
  Agent-Venus-35BA3B: Ant Group's intrinsically safe agentic MoE built on Qwen4-35B-A3B
slug: agent-venus-35ba3b
sortOrder: -610
date: 2026-12-27
readTime: 8 min read
description: >
  Ant Group's Venus Team released Agent-Venus on December 22, 2026: a family of multimodal MoE agent models (125B/6B and 35B/3B) trained for tool use, browser and desktop control with an explicit safety taxonomy. The 35BA3B variant is Apache 2.0 and is a fine-tune of Qwen4-35B-A3B.
excerpt: >
  Agent-Venus is a pair of open-weight agent models from Ant Group: capability and safety co-trained on the same environments, with a 19-tool desktop action space and an open browser harness. The Apache 2.0 35BA3B model keeps the exact Qwen4-35B-A3B checkpoint layout, jumps OSWorld-Verified from 61.2 to 83.1 (vendor-reported), and ships GGUFs from 21 GB.
titleTag: >
  Agent-Venus-35BA3B architecture coverage - WebBrain Blog
ogTitle: >
  Agent-Venus-35BA3B: Ant Group's safe agentic MoE on Qwen4-35B-A3B
ogDescription: >
  Architecture, vendor benchmarks, GGUF sizes, and local-hardware fit for Ant Group's 35B/3B agent model fine-tuned from Qwen4-35B-A3B under Apache 2.0.
twitterTitle: >
  Agent-Venus: 35B/3B agent MoE with OSWorld 83.1, built on Qwen4-35B-A3B
twitterDescription: >
  Ant Group open-sources Agent-Venus under Apache 2.0: a browser/computer-use agent MoE with a 19-tool desktop action space and an open browser harness.
keywords:
  - Agent-Venus
  - inclusionAI
  - Ant Group
  - Qwen4-35B-A3B
  - browser agent
  - computer use
  - MoE
  - GGUF
tags:
  - MoE
  - agent
  - Qwen4
  - GGUF
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**A Chinese fintech giant just released one of the most agent-focused open-weight models of December.** Agent-Venus, published December 22, 2026 by Ant Group's Venus Team under the inclusionAI name, is a family of multimodal Mixture-of-Experts models built specifically for tool use, terminal and file operations, browser use, agentic search and desktop (computer-use) control. The family has two sizes: **Agent-Venus-125BA6B** (125B total / 6B active, base Qwen3.8-Flash-Next, Qwen Community License 1.0) and **Agent-Venus-35BA3B** (35B total / 3B active, base Qwen4-35B-A3B, **Apache 2.0**). The technical report is [arXiv 2612.39625](https://arxiv.org/abs/2612.39625) (submitted December 23, 2026). Every benchmark number in this post is vendor-reported on the team's own harness; there is no independent reproduction yet.

## The pitch: capability and safety co-trained, not traded off

The core claim is that most agent models pay a "safety tax" - safety alignment causes over-refusal and capability regressions. Venus instead co-trains both on the **same executable environments**, varying user intent, available evidence and permission scope. Their taxonomy spans 5 operational contexts, 6 core safety capabilities and 6 assurance areas, and the training pipeline is a "tri-engine" loop (environment engine, harness engine, curation engine) plus three-stage post-training: early safety exposure, turn-level loss masking, and compact safety annealing. Training used a 256K-context multimodal stack on domestic AI accelerators, per the paper.

Practically, this shows up as an agent that is trained to finish authorized work **and** stop at the boundary of authorization - the model card frames it as "completing tasks efficiently while respecting the scope of a user's request."

## The architecture: Qwen4-35B-A3B, unchanged

The 35BA3B checkpoint is `Qwen4MoeForConditionalGeneration` (`qwen4_moe`), and the [config.json](https://huggingface.co/inclusionAI/Agent-Venus-35BA3B/blob/main/config.json) describes the same hybrid stack as its base:

| Item | Value |
| --- | --- |
| Architecture | MoE, hybrid linear + full attention (Qwen4Moe) |
| Parameters | 35B total, ~3B active per token (nominal) |
| Layers | 40 = 30 `linear_attention` + 10 `full_attention` (every 4th layer) |
| Experts | 256 routed, 8 active per token, MoE intermediate size 512 |
| Hidden size | 2,048; attention 16 query heads / 2 KV heads, head dim 256 |
| Context | `max_position_embeddings` 1,048,576 (1M); serving examples use 256K |
| Extras | 1-layer MTP head, ngram and indexer components (as in the base) |
| Vision | Separate tower (depth 27, hidden 1,152, output 2,048); image + video tokens |
| License | Apache 2.0 (the 125BA6B sibling is Qwen Community License 1.0) |

A detail worth knowing if you already run the base: the safetensors index `total_size` of Agent-Venus-35BA3B is **byte-identical** to Qwen/Qwen4-35B-A3B's (113,646,523,896 bytes, 141 shards). Hugging Face's sidebar labels both as "57B params" because the raw tensor count includes the ngram/MTP/vision stack; the nominal 35B/3B figure is what the model card and paper use. Bottom line: **this is a pure fine-tune - same architecture, same footprint, same engine support as the Qwen4-35B-A3B you may already be serving.**

## The numbers (all vendor-reported)

From the [model card](https://huggingface.co/inclusionAI/Agent-Venus-35BA3B) and [GitHub README](https://github.com/inclusionAI/Agent-Venus), on 20 capability benchmarks across four domains (percentages, higher is better):

| Benchmark | Qwen4-35B-A3B (base) | Agent-Venus-35BA3B |
| --- | ---: | ---: |
| OSWorld-Verified (computer use) | 61.2 | **83.1** |
| SaaS-Bench (browser/SaaS) | 61.6 | **76.9** |
| MCP-Atlas | 83.0 | **85.7** |
| SkillsBench | 58.9 | **69.9** |
| GAIA2 | 60.3 | **62.1** |
| AutomationBench | 53.0 | **59.8** |
| VisBrowse | 64.5 | **72.8** |
| WebArena-Verified | 65.5 | 65.5 (tie) |
| Terminal-Bench 4.1 | 5.6 | 12.1 (DeepSeek-V4.1-Flash-1017: 39.4) |
| **Mean of 20** | **57.3** | **64.3** |

The team reports the 35B model beats its base on 19 of 20 benchmarks and ties on WebArena-Verified. The headline jump is computer use: OSWorld-Verified 61.2 → 83.1, and RedTeamCUA task completion 53.5 → 81.0. The weak spot is Terminal-Bench 4.1 (12.1), far below DeepSeek-V4.1-Flash-1017 (39.4) and even the 125B sibling (34.3).

**Safety:** on a 10-benchmark behavioral safety aggregate, 35BA3B scores 81.6 vs the best baseline's 80.5, and on their local reproduction of the Artificial Analysis Safety Index v1 it leads all evaluated open-weight models (75.8 overall; CyberSecEval-AA 76.6 vs the base's 31.1).

**Efficiency:** the fine-tune is not just smarter but shorter. On 16 matched-harness benchmarks it improves 15 scores and generates fewer tokens on 11; on VisBrowse it gains 8.3 points while cutting generated tokens by 81.4% versus the base - directly relevant to agent-loop cost.

Independent coverage so far is commentary, not reproduction: [sandbase.ai](https://www.sandbase.ai/blog/agent-venus-open-weights-permission-scope-2026/) explicitly notes "these are the team's own evaluations; we found no independent reproduction," and [AI Core Updates](https://aicoreupdates.com/article/agent-venus-review-free-125b-agent-license-catch) flags the 125B variant's Qwen Community License as the "license catch."

## Quants and local fit: same ladder as the base

GGUF conversions appeared within days. [bartowski/Agent-Venus-35BA3B-GGUF](https://huggingface.co/bartowski/Agent-Venus-35BA3B-GGUF) (50K+ downloads) lists:

| Quant | Size |
| --- | ---: |
| IQ1_M | 21 GB |
| IQ2_XS | 23 GB |
| IQ3_XS | 28 GB |
| IQ4_XS | 32 GB |
| Q4_K_M | 36 GB |
| Q6_K | 53 GB |

Vision support ships as separate `mmproj` files in the same repo; mradermacher and webmp3 (Sakura) publish alternative conversions. Since the checkpoint is byte-identical to Qwen4-35B-A3B, quant sizes mirror the base model's ladder - if your current Qwen4-35B-A3B quant fits your card, the Venus quant of the same level will too.

For a 32 GB card (Intel Arc Pro B70, or a 2x16 GB stack): **IQ3_XS at 28 GB fits with KV headroom**, IQ2_XS at 23 GB leaves more room, and IQ4_XS at 32 GB is right at the edge with no context space. A single 16 GB card cannot fit any level - the smallest quant is 21 GB. The 10 linear-attention layers plus 2-KV-head GQA keep the per-token KV cost low, which helps at long contexts.

## Serving and the agent stack

vLLM is the reference path (`--tool-call-parser qwen4 --reasoning-parser qwen4`, 256K example context; the team notes end-to-end GPU inference was configuration-checked, not verified). Two operational details matter:

- **Sampling:** temperature 1.0, top_p 0.95, top_k 20 - not the usual greedy defaults.
- **Reasoning effort defaults to `xhigh`.** For planner-style low-latency use, pin `reasoning_effort` to `low` via `chat_template_kwargs`, exactly the trap we saw with Muse-Glimmer-1.5.

On December 25 the team shipped the **Agent-Venus CUA Skill**: 19 native desktop tools with a macOS click demo, an offline check script, and tool definitions in the repo - the base model's default GUI action space reportedly degrades performance, so the Venus tool definitions should travel with each request. They also open-sourced **Venus Browser**, the harness used for SaaS-Bench and WebArena results: screenshots, DOM snapshots, batched tool calls, optional time-limited code execution, and a plan tree that tracks progress and evidence per subtask, plus a Chrome extension.

## Where it fits in WebBrain

This is the most directly relevant agent release on the Qwen4-35B-A3B base you already run. Three concrete angles:

1. **Browser/computer-use planner candidate.** The OSWorld-Verified and SaaS-Bench deltas over the base are the kind of gains a WebBrain planner cares about, and the Apache 2.0 license keeps it clean for commercial use.
2. **Token efficiency.** An 81% token reduction on VisBrowse means cheaper agent loops at equal-or-better scores - the efficiency claim is vendor-reported but the harness CSVs are public in the repo.
3. **Venus Browser as a comparison harness.** Their open browser harness (plan tree, DOM snapshots, batched tool calls) is architecturally close to WebBrain's own browser agent; benchmarking Venus inside it, or WebBrain's harness inside Venus, would be a clean cross-check.

Caveats: no independent benchmark reproduction exists yet (the model is five days old), Terminal-Bench 4.1 is weak, the `xhigh` default reasoning effort will bite in latency-sensitive paths, and the 125B sibling carries the Qwen Community License rather than Apache 2.0.

## Sources

- [Hugging Face model card: inclusionAI/Agent-Venus-35BA3B](https://huggingface.co/inclusionAI/Agent-Venus-35BA3B)
- [GitHub: inclusionAI/Agent-Venus](https://github.com/inclusionAI/Agent-Venus) (benchmarks CSVs, CUA skill, Venus Browser)
- [Technical report: arXiv 2612.39625](https://arxiv.org/abs/2612.39625)
- [bartowski/Agent-Venus-35BA3B-GGUF](https://huggingface.co/bartowski/Agent-Venus-35BA3B-GGUF)
- [sandbase.ai coverage](https://www.sandbase.ai/blog/agent-venus-open-weights-permission-scope-2026/) and [AI Core Updates review](https://aicoreupdates.com/article/agent-venus-review-free-125b-agent-license-catch)
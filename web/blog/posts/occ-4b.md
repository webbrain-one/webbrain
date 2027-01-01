---
title: >
  OCC-4B: a 4.6B agentic fine-tune that quadruples its base model's search score
slug: occ-4b
sortOrder: -1080
date: 2026-12-31
readTime: 7 min read
description: >
  OCC AI released OCC-4B on November 28, 2026: a Qwen3.5-4B fine-tune trained for multi-turn tool use and iterative search. BrowseComp-Plus jumps from 11.30 to 45.13. Apache 2.0, official GGUF from 2.6 GB, runs anywhere Qwen3.5-4B runs.
excerpt: >
  OCC-4B is a small agentic model with an outsized search score: a Qwen3.5-4B fine-tune that 4x's its base on BrowseComp-Plus, adds native function calling and a subagent orchestration preview. Apache 2.0, GGUF from 2.6 GB, fits any consumer card.
titleTag: >
  OCC-4B architecture coverage - WebBrain Blog
ogTitle: >
  OCC-4B: the 4.6B agentic fine-tune that 4x's its base model's search score
ogDescription: >
  Architecture, vendor-reported agentic benchmarks, quant sizes, engine support, and local-hardware fit for OCC AI's Qwen3.5-4B agentic fine-tune under Apache 2.0.
twitterTitle: >
  OCC-4B: 4.6B agentic model, 2.6 GB GGUF, 4x search lift
twitterDescription: >
  OCC AI open-sources OCC-4B: a Qwen3.5-4B fine-tune for multi-turn tool use and iterative search. Apache 2.0, GGUF from 2.6 GB, subagent orchestration preview.
keywords:
  - OCC-4B
  - OCC AI
  - Optimal Cognitive Core
  - agentic model
  - function calling
  - Qwen3.5-4B
  - iterative search
  - local LLM
tags:
  - Qwen 3.5
  - GGUF
  - llama.cpp
  - Agent
  - Function Calling
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**A 4.6B model just quadrupled its own base model's deep-research score.** [OCC-4B](https://huggingface.co/occ-ai/OCC-4B), from the Optimal Cognitive Core group (OCC AI), landed on Hugging Face on November 28, 2026 under Apache 2.0. It is a fine-tune of [Qwen3.5-4B](https://huggingface.co/Qwen/Qwen3.5-4B) trained specifically for multi-turn tool use and iterative search - and on the vendor's five-run averages it takes BrowseComp-Plus from 11.30 (base) to 45.13, a 4x lift, while TRuST goes from 5.60 to 32.10. The model keeps the exact architecture and chat template of Qwen3.5-4B, so it runs anywhere that model runs - and the official GGUF starts at 2.6 GB, which means it fits every card in a consumer stack with room to spare.

This is the counter-programming to the big MoE releases: not more parameters, but a small dense model sharpened on one axis - long-horizon agentic work - and shipped with day-0 engine support.

## What OCC-4B is

OCC AI describes OCC-4B as its "first general-purpose agentic model", built for long-running assistant tasks that combine user interaction and tool use. Three capabilities define it:

- **Agentic training.** Fine-tuned for agentic tasks, with two modes: instruct (default, recommended) and thinking (enabled via `enable_thinking: true` in the chat template).
- **Native function calling.** The model calls tools across multiple turns as the conversation unfolds. vLLM and SGLang ship it with the `qwen3_coder` tool-call parser and `qwen3` reasoning parser out of the box.
- **Iterative search.** It answers questions by searching across sources in a loop - each finding guides the next query, and evidence gets connected along the way. The vendor's long-horizon search tests give every model three browser-style tools: `search` (retrieve snippets), `open` (read pages), `find` (locate text within a page), similar to OpenResearcher.

There is also a **subagent orchestration preview**: OCC-4B can run several copies of itself in parallel as a manager-and-subagents pattern. The manager gets only three tools (`new`, `send`, `wait`); each subagent gets the same search tools as a single agent. On the vendor's numbers this is where the model gets interesting for agent builders - BrowseComp-Plus goes from 45.13 (single agent) to 62.41 (OCC-4B manager + OCC-4B subagents), and TRuST from 32.10 to 41.91.

## The architecture: Qwen3.5-4B, unchanged

The single most important architectural fact: **OCC-4B did not change the architecture.** It is `Qwen3_5ForConditionalGeneration`, the same config as Qwen3.5-4B, and only the language model was fine-tuned - the vision components are inherited unchanged. From `config.json`:

| Property | Value |
| --- | --- |
| Total parameters | 4.66B (BF16) |
| Layers | 32 = 24 linear attention + 8 full attention (hybrid, `full_attention_interval: 4`) |
| Attention | GQA, 16 query heads / 4 KV heads, head dim 256, attention output gate |
| Hidden size | 2560, intermediate 9216, tied embeddings |
| Vocabulary | 248,320 |
| Context | 262,144 tokens (256K) |
| Vision | 24-layer encoder, hidden 1024, projected to 2560 (image + video input, text output) |
| License | Apache 2.0 (base Qwen3.5-4B is also Apache 2.0) |

So this is the same hybrid linear-attention backbone we have covered in the [SenseNova-Decision-4B](/blog/sensenova-decision-4b/) post - 3:1 linear-to-full attention ratio, gated linear attention with conv kernel 4 - but as a full generative chat model trained for tool use instead of a decision head. The 256K context and the vision tower come free from the base.

## The numbers: search up 4x, instruction following flat

All scores below are the vendor's own five-run averages (seeds 0-4) from the model card - there is no independent reproduction yet. The instruct-mode table is the honest one to read:

| Benchmark (Instruct) | OCC-4B | Qwen3.5-4B (base) | Qwen3.8-27B |
| --- | --- | --- | --- |
| BrowseComp-Plus | **45.13** | 11.30 | 40.00 |
| TRuST | **32.10** | 5.60 | 34.90 |
| BFCL V4 Memory | **51.78** | 33.89 | 55.14 |
| BFCL V4 Multi-Turn | 50.53 | 42.63 | 59.15 |
| BFCL V4 Web Search | 43.80 | 24.00 | 48.00 |
| Workplace Assistant | 75.30 | 60.11 | 86.31 |
| GAIA-2 (3 splits) | 35.63 | 25.00 | 35.71 |
| τ²-bench | 73.34 | 69.37 | 65.16 |
| IFBench | 33.27 | 33.53 | 42.00 |

Read the top three rows first: the fine-tune bought search and memory, exactly what it was trained for. BrowseComp-Plus 45.13 beats even Qwen3.8-27B's 40.00 at a sixth of the size, and BFCL V4 Memory (51.78 vs 33.89) is the largest relative jump in the table.

Now the honest caveats. **IFBench is flat** - 33.27 instruct vs the base's 33.53, far behind Gemma 4 31B's 54.20. The agentic training bought search and tool use, not obedience to format constraints. And Workplace Assistant (75.30) and ToolSandbox (55.01) still sit below the larger comparisons. Third-party tracker slm.expert makes the same point: "first general-purpose agentic model" oversells a model that is strongest on one axis.

Thinking mode lifts the agentic scores further - τ²-bench 80.94, BrowseComp-Plus 47.35, BFCL V4 Memory 58.80, IFBench 63.40 (vs 35.33 base) - but at the cost of extra tokens and latency, and GAIA-2 actually drops to 31.08.

One more detail worth knowing: the vendor documents sampling parameters per mode (instruct: temp 0.7 / top_p 0.8 / top_k 20; thinking: temp 0.6 / top_p 0.95 / top_k 20) and even discloses a scorer quirk - Qwen3.8-27B fails τ²-bench trajectories on a lowercase/uppercase transfer-phrase mismatch, so its score is reported with lowercase transfers counted as valid. That level of evaluation transparency is rarer than it should be.

## Quants and hardware fit: everything fits, everywhere

The [official GGUF repo](https://huggingface.co/occ-ai/OCC-4B-GGUF) (published November 26, `library_name: llama.cpp`) ships the full ladder plus a shared vision projector:

| Variant | Size |
| --- | --- |
| IQ4_XS | 2.59 GB |
| Q4_0 | 2.61 GB |
| Q4_K_M | 2.78 GB |
| Q5_K_M | 3.16 GB |
| Q6_K | 3.56 GB |
| Q8_0 | 4.61 GB |
| BF16 / F16 | 8.67 GB |
| mmproj (vision, F16, shared by all variants) | 0.67 GB |

For a 16 GB card, Q8_0 + mmproj is about 5.3 GB - a third of the card, leaving most of the VRAM for KV cache at 256K context. On a 32 GB card (Intel Arc Pro B70) even BF16 + mmproj (~9.3 GB) fits with enormous headroom. IQ4_XS was quantized directly from BF16 without an importance matrix. There is also an [ONNX release](https://huggingface.co/occ-ai/OCC-4B-ONNX) for edge runtimes.

A llama.cpp serve command from the GGUF repo:

```sh
llama-server --offline -m OCC-4B-IQ4_XS.gguf \
  --mmproj mmproj-OCC-4B-F16.gguf --jinja --reasoning off \
  --host 127.0.0.1 --port 8080
```

## Engine support: no traps, day-0 everywhere

Because the architecture and chat template are untouched Qwen3.5-4B, OCC-4B "runs anywhere Qwen3.5-4B runs" - the vendor's own words. Concretely:

- **llama.cpp** via the official GGUF (text + image via mmproj); the embedded template defaults to instruct mode, thinking is a flag.
- **vLLM** and **SGLang** with `--reasoning-parser qwen3 --tool-call-parser qwen3_coder`, OpenAI-compatible endpoints, 256K context. vLLM even has a `--language-model-only` flag to skip the vision encoder and free memory for KV cache.
- **Transformers** natively (`AutoModelForImageTextToText`), no custom code required.

This is the opposite of the decision-model trap we hit with some recent releases: no custom architecture, no fork needed, no waiting for engine PRs.

**OpenRouter:** not listed - we checked the full models API and there is no OCC-4B entry, so local or self-hosted is the only way to run it for now.

## Why it matters for WebBrain

WebBrain's planner and browser-agent loops live or die on three things: reliable function calling, multi-turn state, and search discipline. OCC-4B is a rare small model trained on exactly that combination, and its subagent orchestration preview mirrors the manager/subagent patterns WebBrain already uses - the vendor shows the pattern working with the same model in both roles, which is a cheap way to parallelize research tasks.

Concretely, the fit:

- **Planner/agent candidate at 4B scale.** 2.6-4.6 GB means it can coexist with a larger model on the same card stack - a fast tool-calling executor next to a heavyweight reasoner, instead of either/or.
- **Search-heavy tasks.** The BrowseComp-Plus and TRuST jumps are directly relevant to research-style browser automation, where the model must loop search → open → find without losing the thread.
- **Honest limits.** At 4B, complex multi-step tool chains still depend on harness and prompt design (third-party coverage makes this point), and instruct-mode instruction following is no better than the base - if your pipeline leans on strict output formats, thinking mode (IFBench 63.40) or a bigger model is the fallback.

The group behind it is the same Optimal Cognitive Core that published the OCC-RAG line (arXiv:2606.00683), and the [GitHub repo](https://github.com/optimal-cognitive-core/OCC) carries a technical report PDF - though the model is young (16 stars at the time of writing) and ecosystem traction is still thin.

## Bottom line

OCC-4B is what a focused agentic fine-tune looks like in December 2026: no architecture games, no MoE complexity - a Qwen3.5-4B backbone, agentic training on search and tool use, official GGUF from 2.6 GB, day-0 llama.cpp/vLLM/SGLang support, Apache 2.0. The search scores (4x base on BrowseComp-Plus, 62.41 with subagents) are the headline; the flat IFBench and the vendor-only benchmarks are the asterisk. For anyone running local agent stacks, a 4 GB model that quadruples its base's research score deserves a slot in the test matrix.

*All benchmark numbers are OCC AI's own five-run averages from the model card; no independent reproduction exists yet. Architecture and quant sizes verified against the HF repo and `config.json` on December 31, 2026.*
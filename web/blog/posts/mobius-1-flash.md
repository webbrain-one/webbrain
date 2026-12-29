---
title: >
  MOBIUS-1 Flash: the loop transformer from the vLLM Semantic Router team that decides in 70 ms
slug: mobius-1-flash
sortOrder: -1060
date: 2026-12-29
readTime: 9 min read
description: >
  The vLLM Semantic Router team released MOBIUS-1 Flash on December 28, 2026: an 8B multimodal decision model on a Qwen3.5 backbone whose middle layers run twice - 44 layers of depth in 32. Apache 2.0, INT4 at 6.4 GiB, nine question types, no autoregressive decoding.
excerpt: >
  MOBIUS-1 Flash is not a chat model. Built on Qwen3.5 with a loop recurrence in its middle twelve layers, it reads text, image, video or PDF once, branches a question per ask, and returns probabilities, boxes and spans without generating a single token. Apache 2.0, 6.4 GiB in INT4, and it comes from the team behind vLLM Semantic Router.
titleTag: >
  MOBIUS-1 Flash architecture coverage - WebBrain Blog
ogTitle: >
  MOBIUS-1 Flash: the loop transformer that decides
ogDescription: >
  Architecture, vendor-reported Decision Bench scores, quant sizes, engine-support status, and local-hardware fit for the vLLM Semantic Router team's 8B loop-transformer decision model under Apache 2.0.
twitterTitle: >
  MOBIUS-1 Flash: 8B loop-transformer decision model, 6.4 GiB INT4
twitterDescription: >
  The vLLM Semantic Router team open-sources a decision model: Qwen3.5 base with looped middle layers, nine question types, Apache 2.0, INT4 at 6.4 GiB.
keywords:
  - MOBIUS-1 Flash
  - vllm-sr
  - loop transformer
  - decision model
  - agent gating
  - Qwen3.5
  - semantic router
  - local LLM
tags:
  - decision-model
  - vllm
  - Qwen 3.5
  - loop-transformer
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**The team behind vLLM Semantic Router just shipped a decision model with a twist nobody else has tried at this size.** [MOBIUS-1 Flash](https://huggingface.co/vllm-sr/mobius-1-flash), published December 28, 2026 by "The MOBIUS Team" (the [vllm-sr](https://huggingface.co/vllm-sr) org, home of [vLLM Semantic Router](https://github.com/vllm-project/semantic-router)), is an 8B parameter model that does *not* generate text. You give it a state - text, an image, a video or a PDF - plus any number of named questions, and it answers all of them in one structured pass: choice, yes/no, score, extracted field, marked spans, verification verdicts, relations, bounding boxes, or per-moment tracking. Apache 2.0. The interesting part is the architecture: it is a **loop transformer** - twelve of its thirty-two layers run twice with the same weights, so the question goes 44 layers deep into a model that only stores 32.

If our earlier coverage of [SenseNova-Decision-4B](/blog/sensenova-decision-4b/) framed the decision-model category as "chat model minus the decoder", MOBIUS-1 Flash adds a new dimension: **depth by repetition instead of depth by parameters**. And it arrives with a release note that matters for local users - the engine support plan is tracked in the open, not assumed.

## What a decision model actually does

A decision model produces a probability distribution over answers you supply, not the next token. MOBIUS-1 Flash's [model card](https://huggingface.co/vllm-sr/mobius-1-flash) defines nine request types, split between a frozen core and six pluggable extensions:

| Type | You ask | You get |
| --- | --- | --- |
| Choice | Which of these fits best? | One of up to 255 options + probability for each |
| Yes / No | Is this so? | Yes or no + probability |
| Score | How good, risky, urgent? | One of up to 10 levels + probability for each |
| Extract | What is the value of this field? | Clean text/number/date + where it stands |
| Span | Where are these things mentioned? | Every mention + label + position |
| Verify | Does the source support this answer? | Verdict + the unsupported parts |
| Relation | How are these two connected? | One of 96 relations, or none |
| Box | Where is the thing I describe? | Box + confidence |
| Track | Where does it go? | Box for every moment of a video |

Choice, Yes/No and Score read everything. Extract, Span, Verify and Relation read text and PDF. Box reads images and video; Track reads video. The extensions (Extract, Span, Verify, Relation, Box, Track) are LoRA adapters plus small heads on top of a **frozen core** - load one, all six, or none, and the core's answers stay bit-identical. That is a genuinely useful property: you can add senses without re-validating the base behavior.

The mechanics, per the [engine-support epic](https://github.com/vllm-project/semantic-router/issues/10366): the state is read once, in both directions, through the full-attention layers. Every question is a short branch behind the state - its positions start where the state ends, and it never sees another question. The answer comes from an FP32 readout head (`readout.safetensors`, 4.2 MB) over up to 255 answer codes, then a softmax with a per-question-type temperature. No decoding, no sampling loop, no streaming.

## The architecture: Qwen3.5 backbone, looped middle

The `config.json` is a plain Qwen3.5 text config - `Qwen3_5ForConditionalGeneration`, 32 layers, hidden size 4096, intermediate 12288, 16 query / 4 key-value heads, head dim 256, vocab 248,320, `max_position_embeddings` 262,144 (256K context), RoPE theta 1e7 with interleaved MROPE sections for the multimodal input. The layer stack is the Qwen3.5 hybrid: three `linear_attention` layers (gated linear attention, conv kernel dim 4, 16 key / 32 value heads at dim 128) for every one `full_attention` layer - 24 linear + 8 full in total.

The twist lives in `decision_config.json`, under `recurrence`: three blocks - layers 5-8, 9-12 and 13-16 (1-indexed) - **run twice with the same weights**, each pass going half of the way (steps `[0.5, 0.5]`, scope "all"). The card describes the layout as a prelude of four layers, three loops of four layers each, and a coda of sixteen. Net effect: 44 layers of effective depth in a 32-layer model, at zero extra weight memory. The vendor frames this as "winter of the loop" - GLM-5.4 and Inkling 2 Mini loop to reason; MOBIUS-1 Flash loops to decide.

One read, many answers is the throughput story: up to 256 questions share a single read of the state, and one request may carry 4,096 questions. On one AMD Instinct MI325X in FP8, 64 questions about a 2,000-token text take 222 ms; asked one by one they would take 4.5 seconds. Median single-question latency: 70 ms (FP8), 102 ms (BF16), 103 ms (INT4).

There is also a vision tower - `vision/model.safetensors`, 912 MB - handling images, video and PDF pages.

## A trap for the uninitiated: the loop is invisible to engines

This is worth stating loudly, because the vendor itself flags it as the first item of its engine work order: **`config.json` looks like a plain Qwen3.5.** All 426 tensor names are the base's, and the architecture string is `Qwen3_5ForConditionalGeneration`. The loop exists only in `decision_config.json` under `recurrence`. An engine that loads the package by architecture alone will run every layer once, silently skipping the second pass of layers 5-16. The answers still look plausible - and more of them are wrong. No error is raised.

The practical consequence today: you cannot just point llama.cpp, vLLM or SGLang at the repo and expect correct behavior. The supported paths are the [vLLM Semantic Router model runtime](https://github.com/vllm-project/semantic-router) (`vllm-srun serve` / `vllm-sr serve`, HTTP `/v1/decisions`) or PyTorch with `trust_remote_code=True` (the repo ships `modeling_mobius.py` custom code, requires `transformers>=5.17`). Native support in vLLM, SGLang, Ollama, llama.cpp and stock Transformers is an open epic - [semantic-router#10366](https://github.com/vllm-project/semantic-router/issues/10366), opened December 28, with ten sub-issues (one per model x engine) and zero completed as of this writing. The llama.cpp issue is [#10372](https://github.com/vllm-project/semantic-router/issues/10372). **There are no GGUF files yet** - the vendor's own plan lists "FP8 and INT4 packages, or GGUF files" as work item 4.

## Benchmarks: vendor-run, board-harnessed, unreplicated

All numbers below are the team's own runs with the boards' own tools, reported in [EVALUATION.md](https://huggingface.co/vllm-sr/mobius-1-flash/blob/main/EVALUATION.md). The model is one day old; **no independent benchmark reproduction exists yet**.

- **Decision Bench** (1,071 everyday-software questions): 93.1% BF16 (997 right), 92.8% FP8, 92.3% INT4. That places it above Claude Sonnet 5, GPT-5.6 Luna and GLM-5.3-Flash on that board, and above open models at 57B, 320B and 552B. The others' numbers on the board are the board's own (bench-v4, December 25, 2026); MOBIUS-1 Flash's are self-run.
- **Jev Decision Index** (37 public benchmarks turned into decisions): 71.5, versus Nemotron-3.5-Decision-8B at 70.6, Meteor 9B at 70.5 and the closed Jev 1.16 at 64.6. Standouts: BFCL 98.4, HellaSwag 97.4, PhishNChips 97.2, CLINC150 96.6 - the tool-selection and classification columns are exactly where a gate model should be strong. Weaker spots: ChessBench 19.8, HLE 12.4, MMLU-Pro 70.2 - it is not a reasoner.
- **Calibration**: expected calibration error 0.02 on Decision Bench (says 92%, right 93%). This is the feature that makes it usable as an auto-routing threshold: set a confidence cutoff, pass everything above it, review the rest.

Treat all of it as vendor-reported until someone else runs it. The sealed-half protocol they describe (questions kept sealed until weights froze: 72.0 vs Nemotron's 71.1) is a good-faith signal, but it is still their harness.

## Sizes and hardware fit

Three official packages, all Apache 2.0:

| Build | Weights | With all 6 extensions | Smallest card that took 500 mixed requests | Decision Bench |
| --- | --: | --: | --: | --: |
| BF16 | 15.7 GiB | 18.1 GiB | 24 GB | 93.1% |
| FP8 | 9.2 GiB | 11.8 GiB | 16 GB | 92.8% |
| INT4 | 6.4 GiB | 9.4 GiB | 12 GB | 92.3% |

FP8 and INT4 match BF16 on 99 of 100 answers across 49,971 self-run questions. Quantization is compressed-tensors (groups of 32), shipped as separate HF repos: [FP8](https://huggingface.co/vllm-sr/mobius-1-flash-FP8), [INT4](https://huggingface.co/vllm-sr/mobius-1-flash-INT4).

For a workstation with 16 GB cards (2x RTX 5060 Ti 16 GB, RTX 4060 Ti 16 GB): **FP8 fits on a single 16 GB card with all six extensions loaded** (11.8 GiB), and INT4 leaves even more headroom (9.4 GiB). The 32 GB Intel Arc Pro B70 could hold BF16 plus extensions (18.1 GiB) if the runtime ever targets it. But remember the runtime constraint above: today that means the vllm-sr model runtime or PyTorch CUDA - the timings in the card are AMD MI325X numbers, and NVIDIA/CUDA paths exist through the same runtime, not through llama.cpp.

## Where it fits in a browser-agent stack

Same conclusion as the SenseNova post, different flavor: this is a **high-frequency gate, not a planner**. The question types map cleanly onto agent-stack needs:

- **Box** on a screenshot - "where is the thing I describe" - is direct element-selection support for computer-use loops, and the vendor's own calibration table reports 79-99% right depending on the image domain.
- **Verify** - "does the source support this answer" - is a grounding check for RAG or research answers.
- **Choice + Score with calibration** - route each incoming request to a model or a queue, escalate the low-confidence tail.
- **Span** with PII labels - scrub before text leaves the house.
- **Tool-call validation** - BFCL 98.4 is the strongest tool-selection signal among the open decision models we have covered.

Compared to SenseNova-Decision-4B (2.76 GB GGUF, runs in custom llama.cpp-based runtime today, five question types), MOBIUS-1 Flash is bigger, slower to adopt (no GGUF, no stock engine support), but has nine question types, the loop depth, and comes from the semantic-router team whose whole product is model routing - the integration DNA is there.

The larger sibling, [MOBIUS-1](https://huggingface.co/vllm-sr/mobius-1) (30B, Muse Glimmer 1.5 backbone - the same base we covered in [Muse-Glimmer-1.5-30B](/blog/muse-glimmer-1-5-30b/)), tops Decision Bench at 95.1%. Flash is the one you put in front of everything; the 30B is the accuracy reference.

## OpenRouter

**Not listed.** Checked against the OpenRouter models API on December 29, 2026 - no `vllm-sr` or MOBIUS entries. There is a hosted API via app.vllm-sr.ai with a free key, but that is the vendor's own runtime, not a marketplace listing.

## Verdict

A genuinely novel architecture choice (loop-for-deciding, not loop-for-reasoning) from a credible team, under Apache 2.0, at a size that fits consumer cards - held back today by the absence of GGUF and stock-engine support, and by benchmarks that are entirely vendor-run. Watch [semantic-router#10366](https://github.com/vllm-project/semantic-router/issues/10366): if llama.cpp support (#10372) lands with GGUF, this becomes the most interesting gate model for local stacks. If it stalls, the PyTorch/runtime path is workable but heavy for a per-request gate.
---
title: >
  edama-petit-0.1-31b-a3b: a three-person Tokyo team's from-scratch Mamba-2 MoE reasoning model
slug: edama-petit-0-1-31b-a3b
sortOrder: -600
date: 2026-12-25
readTime: 8 min read
description: >
  Third Intelligence released edama-petit-0.1-31b-a3b on December 21, 2026: a 31.2B-total / 3.2B-active hybrid Mamba-2 + attention MoE reasoning model trained from scratch for Japanese and English, Apache 2.0. Official GGUF quants start at 17.8 GB and were checked with a recent llama.cpp build.
excerpt: >
  edama-petit is a from-scratch Japanese/English reasoning model built by three engineers in about 2.8 months on the NVIDIA Nemotron 3 Nano architecture: 52 layers mixing Mamba-2, MoE and six attention layers. Vendor benchmarks show strong Japanese knowledge and multi-step dialogue but weak single-turn function calling. Official GGUFs from 17.8 GB; no OpenRouter listing yet.
titleTag: >
  edama-petit-0.1-31b-a3b architecture coverage - WebBrain Blog
ogTitle: >
  edama-petit-0.1-31b-a3b: a from-scratch Mamba-2 MoE from Tokyo
ogDescription: >
  Architecture, vendor benchmarks, GGUF sizes, and local-hardware fit for Third Intelligence's 31.2B/3.2B hybrid Mamba-2 MoE reasoning model.
twitterTitle: >
  edama-petit: 31.2B/3.2B Mamba-2 MoE, built from scratch by 3 engineers
twitterDescription: >
  Tokyo's Third Intelligence releases an Apache 2.0 Japanese/English reasoning model on the Nemotron 3 Nano architecture. Official GGUFs from 17.8 GB.
keywords:
  - edama-petit
  - Third Intelligence
  - Mamba-2
  - hybrid MoE
  - Nemotron 3 Nano
  - Japanese LLM
  - GGUF
  - local LLM
tags:
  - Mamba-2
  - MoE
  - Nemotron
  - GGUF
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**A three-person team in Tokyo just released one of the most interesting small MoE models of December.** edama-petit-0.1-31b-a3b, published December 21, 2026 by Third Intelligence under Apache 2.0, is a reasoning language model trained **from scratch** - no inherited foreign weights - for Japanese and English. It is a hybrid Mamba-2 + attention Mixture-of-Experts with 31.2B total parameters and about 3.2B active per token, built on the NVIDIA Nemotron 3 Nano architecture. It is explicitly a **research preview**, and every benchmark number in this post is vendor-reported on the lab's own harness, with no independent reproduction yet.

## The architecture: Mamba-2, attention and MoE in one stack

The model follows the Nemotron 3 Nano layout ([arXiv 2512.20848](https://arxiv.org/abs/2512.20848), `NemotronHForCausalLM`):

| Item | Value |
| --- | --- |
| Architecture | Hybrid Mamba-2 + attention + MoE (Nemotron 3 Nano) |
| Parameters | 31.2B total, ~3.2B active per token |
| Layers | 52 = 23 Mamba-2 + 23 MoE + 6 attention |
| Experts | 128 routed + 1 shared, 6 routed active per token |
| Hidden size | 2,688 |
| Tokenizer | Based on CyberAgent's CALM3-22B, vocab 65,280, tool-call special tokens |
| Context | `max_position_embeddings` 262,144, but quality validated only up to ~64K |
| Languages | Japanese and English |
| Input | Text only (image/video placeholders in the template are leftovers) |

The Mamba-2 majority is the point: 23 of 52 layers are state-space layers with linear-cost inference, and only six layers carry full attention. That keeps the KV cache small - most layers have none - which matters for long-context serving on consumer hardware. The MoE layers route to 6 of 128 experts plus one shared expert, giving the ~3.2B active footprint that makes the model cheap per token.

Per the [PR TIMES release](https://prtimes.com/main/html/rd/p/000000011.000163535.html) and third-party coverage ([Innovative Production](https://innovative-production.jp/en/news/edama-petit-0-1-31b-a3b-japanese-moe-benchmarks-gguf)), the team - Kan Hatakeyama, Holy-fox and Atsushi Saito - trained on roughly 10T tokens in about 2.8 months, then post-trained with SFT plus large-scale RL exceeding 10 million generated solutions across math, science, coding and tool use. The release claims roughly 1/3 the training cost of NVIDIA's comparable August 2026 model and ~1/200 of Llama 3.1 405B - company-reported figures.

## The numbers (all vendor-reported)

Third Intelligence ran every comparison itself on one lighteval-based harness against vLLM, with a 32,768-token thinking budget and forced answer. Highlights from the [model card](https://huggingface.co/third-intelligence/edama-petit-0.1-31b-a3b):

**Strengths:**

- Japanese knowledge is the standout: JamC-QA v1 **81.5** and JCulture **59.5** beat every compared model, including Qwen4-35B-A3B (62.9 / 48.0) and gemma-4-31B-it (66.2 / 43.0).
- Multi-step dialogue: tau2-bench Telecom **98.2** and J-Tau Telecom **85.1**, tied best overall; SecQA v2 **99.0**.
- Math: MATH500 **99.0**, AIME 2026 **88.3**, AIME 2024 **86.7**.
- Overall TrueSkill rating **27.1 mu**, ranked 8th of 19 compared models - ahead of all Japanese from-scratch peers (Sarashina3.2 mini 25.1, LLM-jp 4.1 22.7, PLaMo 3.1 21.7) but behind Qwen4-35B-A3B (29.1), Qwen3.6-35B-A3B (29.7) and gemma-4-31B-it (30.8).

**Weaknesses (stated by the authors themselves):**

- **Single-turn function calling is weak.** BFCL v4 overall is 29.9 out of a possible 60 in their partial setup; in the simple (Python) category, 320 of 400 items failed because no parsable tool call was produced. Multi-turn (42.8) is also below peers.
- Repo-level coding is early: SWE-bench Verified **47.1**, SWE-bench Live **7.5**, LiveCodeBench v6 **61.0** - below Qwen3.6-35B-A3B and gemma-4-26B-A4B-it.
- Long reasoning can degrade: null tokens, repetition, thinking that never ends. The card recommends capping thinking at 32,768 tokens and force-closing with `\n\n\n`.
- Language mixing: reasoning or answers can drift into other languages or regional Japanese dialects.

Third-party coverage ([Mac Studio AI](https://macstudioai.com/edama-petit-0.1-31b-a3b.html), [iownchatgpt](https://iownchatgpt.com/blog/edama-petit-a-japanese-and-english-31b-model-from-scratch), [Superpower Daily](https://superpowerdaily.com/posts/third-intelligence-releases-an-ai-model-it-says-three-people-built-in-2-8-months)) is reporting the same card numbers, not independent runs - so treat the whole table as vendor-reported until someone reproduces it.

## Quants and local fit: official GGUFs, no fork

Unlike most exotic December releases, edama-petit ships with **official GGUFs from the lab itself**. The [GGUF repo](https://huggingface.co/third-intelligence/edama-petit-0.1-31b-a3b-gguf) says the files were built and checked with a recent llama.cpp build (commit `a102920`) and the repo is tagged for llama.cpp use - no fork is pointed to, unlike Dory2.0:

| File | Size |
| --- | --- |
| Q4_0 | 17.8 GB |
| NVFP4 (GGUF) | 19.6 GB |
| Q4_K_M | 24.2 GB |
| Q5_K_M | 25.7 GB |
| Q8_0 | 33.2 GB |

One quirk: the K-quants are larger than the same presets of other 31B models, because the expert matrices have widths of 2,688 and 1,856 - not multiples of the 256-element K-quant block - so llama.cpp stores them as Q5_0/Q5_1 or Q8_0 instead. Also normalize input text to NFC before sending it; decomposed characters tokenize differently.

Serving is a two-liner:

```sh
llama-server -hf third-intelligence/edama-petit-0.1-31b-a3b-gguf:Q4_K_M \
  --jinja -ngl 99 -c 32768 --temp 1.0 --top-p 0.95 --top-k 20
```

vLLM gets `--reasoning-parser nemotron_v3 --tool-call-parser qwen3_coder` - the same parser pair as NVIDIA's Dory2.0, which we covered [yesterday](/blog/nemotron-dory2-0-4b). There are also FP8 (32.6 GB) and NVFP4 (19.6 GB) safetensors for vLLM and an MLX repo for Apple Silicon.

**Hardware math:** the 17.8 GB Q4_0 does **not** fit a single 16 GB card. Q4_K_M at 24.2 GB fits the Intel Arc Pro B70 32 GB with KV headroom, and a 2x16 GB stack (5060 Ti / 4060 Ti) has room for Q4_K_M plus context - and the Mamba-2 majority keeps the KV cache small, so context is the cheap part here. BF16 (~62 GB) needs an 80 GB class GPU.

## Where it fits in WebBrain

The honest planner verdict: **not ready as a WebBrain planner today.** Single-turn function calling - the bread and butter of browser-agent dispatch - is the model's weakest area, and the authors say so plainly. The tau2-bench strength shows multi-step dialogue works when the tool-call format is held together by RL training, but a planner that frequently answers in plain text instead of emitting a tool call is a non-starter for the decide-act-continue loop.

What makes it worth watching anyway:

1. **The Nemotron-H/Mamba-2 lineage is exactly the direction WebBrain's own work moves in.** LingLoop-8B-A1.3B loops core layers of a small model; Cascade-3 and Dory2.0 are the NVIDIA side of the same efficiency story. edama-petit is independent proof that the hybrid Mamba-2 + MoE recipe reproduces well outside NVIDIA - a third-party from-scratch implementation at 1/3 the training cost.
2. **A3B-class active params with a tiny KV cache** is the right shape for 16 GB cards once function calling improves; the 2x16 GB stack can already run Q4_K_M.
3. **Japanese + English from-scratch** fills a real gap - no other open from-scratch JA/EN model of this size class exists.

It is a research preview, not production-ready: the card explicitly says it should not be used for decisions affecting health, safety, rights or finances.

**Not listed on OpenRouter** (verified against the OpenRouter models API on December 25, 2026 - no `edama` entry), so hosted-route benchmarking is not possible yet.

## Sources

- [Model card](https://huggingface.co/third-intelligence/edama-petit-0.1-31b-a3b) / [GGUF repo](https://huggingface.co/third-intelligence/edama-petit-0.1-31b-a3b-gguf) on Hugging Face
- Architecture lineage: [Nemotron 3 Nano paper, arXiv 2512.20848](https://arxiv.org/abs/2512.20848); [Mamba-2 / SSD, arXiv 2405.21060](https://arxiv.org/abs/2405.21060)
- [PR TIMES press release (December 21, 2026)](https://prtimes.com/main/html/rd/p/000000011.000163535.html)
- Third-party coverage: [Innovative Production](https://innovative-production.jp/en/news/edama-petit-0-1-31b-a3b-japanese-moe-benchmarks-gguf), [Mac Studio AI](https://macstudioai.com/edama-petit-0.1-31b-a3b.html), [iownchatgpt](https://iownchatgpt.com/blog/edama-petit-a-japanese-and-english-31b-model-from-scratch), [Superpower Daily](https://superpowerdaily.com/posts/third-intelligence-releases-an-ai-model-it-says-three-people-built-in-2-8-months)
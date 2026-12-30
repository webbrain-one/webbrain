---
title: >
  MiniCPM-o 5.5: the 35B-A3B full-duplex omni agent that watches, listens, and acts at once
slug: minicpm-o-5-5
sortOrder: -1070
date: 2026-12-30
readTime: 8 min read
description: >
  OpenBMB open-sourced MiniCPM-o 5.5 on December 29, 2026: a 35B-A3B MoE omni-modal agent on a Qwen3.5 backbone that calls tools mid-sentence while streaming live video and audio. Apache 2.0, GGUF from 14.4 GiB, day-0 llama.cpp/vLLM/SGLang support.
excerpt: >
  MiniCPM-o 5.5 is the world's first native full-duplex omni-modal agent: a 35B-A3B sparse MoE on a Qwen3.5 hybrid-attention backbone, with vision, audio and TTS in one checkpoint. It keeps perceiving and speaking while tools execute. Apache 2.0, GGUF at 14.4 GiB, day-0 engine support.
titleTag: >
  MiniCPM-o 5.5 architecture coverage - WebBrain Blog
ogTitle: >
  MiniCPM-o 5.5: the full-duplex omni agent that acts mid-sentence
ogDescription: >
  Architecture, vendor-reported full-duplex benchmarks, quant sizes, day-0 engine support, and local-hardware fit for OpenBMB's 35B-A3B omni-modal agent model under Apache 2.0.
twitterTitle: >
  MiniCPM-o 5.5: 35B-A3B full-duplex omni agent, 14.4 GiB GGUF
twitterDescription: >
  OpenBMB open-sources a full-duplex omni agent: Qwen3.5 MoE base with vision+audio+TTS, native tool calling, Apache 2.0, GGUF from 14.4 GiB.
keywords:
  - MiniCPM-o 5.5
  - openbmb
  - ModelBest
  - full-duplex
  - omni-modal agent
  - Qwen3.5
  - MoE
  - local LLM
tags:
  - MiniCPM
  - MoE
  - Qwen 3.5
  - GGUF
  - full-duplex
  - llama.cpp
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**OpenBMB just open-sourced a model that can watch a screen, listen to you, talk back, and call tools - all at the same time.** [MiniCPM-o 5.5](https://huggingface.co/openbmb/MiniCPM-o-5_5), from the Tsinghua THUNLP / ModelBest lab, published its weights on Hugging Face on December 29, 2026 under Apache 2.0. It is a **35B-A3B mixture-of-experts** omni-modal model - 35.9B total parameters, about 3B active per token - built on a Qwen3.5 MoE text backbone with vision, audio and TTS folded into a single checkpoint. The interesting part is the *full-duplex* design: the model keeps perceiving the scene and speaking while tools execute, the way a phone call works, and a lightweight harness called DuFlex lets you steer what it monitors and when it acts without an external state machine.

If our earlier coverage of [SenseNova-Decision-4B](/blog/sensenova-decision-4b/) and [MOBIUS-1 Flash](/blog/mobius-1-flash/) framed the decision-model category as "chat model minus the decoder", MiniCPM-o 5.5 runs the other direction: **a chat model that never stops perceiving.** And unlike some recent releases, it ships with day-0 engine support - llama.cpp, vLLM and SGLang - and GGUF quants that fit a consumer card.

## What "full-duplex omni agent" actually means

Three separate claims are packed into that phrase, and it is worth separating them:

- **Omni (any-to-any).** The model accepts text, images, video and audio as input and produces text *and speech* as output. The `config.json` carries four sub-models: a MoE text backbone, a vision encoder, an audio encoder and a TTS decoder.
- **Full-duplex.** Listening and speaking overlap. The model does not wait for you to finish; it keeps ingesting audio and video while it is mid-sentence, and it can be interrupted (barge-in) and change intent on the fly. The model starts in half-duplex and switches with `model.as_duplex()` / `model.as_fc_duplex()`.
- **Agent.** Native tool calling is woven into the duplex loop. The vendor extends its Omni-Flow into **OmniAgent-Flow**, which uses time-division multiplexing (TDM) to interleave continuous video/audio perception, speech generation, variable-length reasoning and tool execution on one timeline. The model keeps watching and talking *while a tool runs*.

The practical payoff is a model that can run a live browser or camera session, decide to call a tool mid-conversation, and keep narrating while the tool executes - instead of the request/response turn-taking every chat model does.

## The architecture: Qwen3.5 MoE backbone, hybrid attention

The text config is a `qwen3_5_moe_text` model - the same Qwen3.5 MoE lineage as [Agent-Venus-35BA3B](/blog/agent-venus-35ba3b/) we covered earlier, but with OpenBMB's omni scaffolding around it. From `config.json`:

| Property | Value |
| --- | --- |
| Total parameters | 35,944,829,138 (~35.9B) |
| Active per token | ~3B (the "A3B" in 35B-A3B) |
| Text layers | 40 = **30 linear + 10 full attention** (3:1 hybrid) |
| Experts | 256, top-8 routing + 1 shared expert |
| Attention | GQA 16 query / 2 key-value heads, head dim 256 |
| Hidden size | 2048, MoE intermediate 512 |
| Vocab | 248,168 |
| Context | 262,144 (256K) |
| RoPE | theta 1e7, interleaved MROPE ("canvas" mode) |
| Speculative draft | 1 MTP layer (`mtp_num_hidden_layers: 1`) |

The layer stack is the Qwen3.5 hybrid pattern: three `linear_attention` layers for every one `full_attention` layer - 30 linear + 10 full across 40 layers. That is the same sparse-attention recipe as the Qwen4-35B-A3B family, and it is why the model stays cheap to run despite 35.9B total weights: only ~3B are active per token, and the linear-attention layers avoid a growing KV cache.

There is also a **DSpark** draft model (`MiniCPM-o-5_5-VL-only-DSpark`) for speculative decoding - text and vision only, no duplex - which pairs with the built-in MTP layer.

## The omni stack: vision, audio and TTS in one checkpoint

The 35.9B total is not just the text backbone. The config carries three more sub-models:

- **Vision:** a MiniCPM-V 4.7 vision encoder (`minicpmv4_7_vision`), 27 layers, 16x downsampling, batched vision input. This is the same vision lineage as the MiniCPM-V posts in our archive, so screen and image understanding is a known quantity.
- **Audio:** a 24-layer audio encoder, 1-second chunks, its own 51,865-token audio vocabulary.
- **TTS:** a MiniCPM-TTS decoder (`minicpmtts`), 20 layers, s3tokenizer at 16 kHz, streaming in 50-unit chunks - this is what produces the spoken reply.

At runtime you can toggle the components (`init_vision`, `init_audio`, `init_tts`), so you can run a reduced omni configuration - vision + text only, say - instead of always paying for the speech path.

## Benchmarks: vendor-run, unreplicated

All headline numbers are OpenBMB's own, reported in the [model card](https://huggingface.co/openbmb/MiniCPM-o-5_5) and launch materials:

| Benchmark | MiniCPM-o 5.5 | Comparison |
| --- | ---: | --- |
| Omni-StreamingEval | 76.6 | Doubao-Seed-Realtime-1.0 at 61.5 |
| Full-Duplex-Bench (FDB) v1.5 | 86.4 | GPT-Live-1 at 80.1 |
| FDB v3 (tool-use) | 60.0 | Gemini 4 Live at 59.0 |
| OmniLiveAct (Task Pass@1) | 35.0 | baselines at 2.3 / 3.7 / 6.3 |

The vendor positions this as SOTA among omni-modal models under 100B parameters. Two honest caveats, echoed by every third-party review published so far: **FDB v1.5 and FDB v3 are not widely used leaderboards**, and **no independent reproduction exists yet** as of December 30, 2026. There is a wave of third-party coverage - [AI Core Updates](https://aicoreupdates.com/article/minicpm-o-5-5-review-free-voice-ai-that-talks-watches-acts), [OrcaRouter](https://www.orcarouter.ai/blog/minicpm-o-5-5-open-weights), [GPUJournal](https://gpujournal.ai/story/openbmb-minicpm-o-5-5-open-weights-dec-29) - but all of them restate the vendor's figures rather than re-running them.

The most informative number is arguably **OmniLiveAct Task Pass@1 at 35.0**. Relative to baselines (2.3-6.3) it is a large jump, but in absolute terms the vendor's own full-duplex agent benchmark still fails about six tasks in ten. Read the duplex scores as positioning, not as a measured guarantee.

## Sizes, quants, and hardware fit

The release timeline matters here: MiniCPM-o 5.5 launched as a **hosted API only on December 23**, and the open weights (BF16 + GGUF, Apache 2.0) landed on Hugging Face at 15:14 UTC on **December 29** - six days later. An `int4` commit followed on December 30.

Official and community quantizations:

| Build | Size | Fits |
| --- | --: | --- |
| BF16 (16 shards) | ~68 GiB | multi-GPU / server only |
| GGUF Q8_0 | ~34.4 GiB | over a single 32 GB card |
| GGUF Q4_K_M | ~19.7 GiB | Arc Pro B70 32 GB, or a 2x16 GB stack |
| GGUF mix_q3gud_im | ~14.4 GiB | **a single 16 GB card** |
| GPTQ / AWQ | (separate repos) | vLLM paths |

The GGUF repo ([openbmb/MiniCPM-o-5_5-gguf](https://huggingface.co/openbmb/MiniCPM-o-5_5-gguf)) also splits the audio, TTS and vision components into separate GGUF files, and there are dedicated [GPTQ](https://huggingface.co/openbmb/MiniCPM-o-5_5-GPTQ) and [AWQ](https://huggingface.co/openbmb/MiniCPM-o-5_5-AWQ) repos plus the DSpark drafter.

For the workstation this matters: on **2x RTX 5060 Ti 16 GB or an RTX 4060 Ti 16 GB**, the `mix_q3gud_im` quant (~14.4 GiB) fits on a single card, though the 256K-context KV cache leaves little headroom - short-to-medium contexts are the realistic target. On the **32 GB Intel Arc Pro B70** (or a 2x16 GB stack), Q4_K_M (~19.7 GiB) fits with room to spare. The vendor's **Lookahead Expert Scheduling 2.0 (LES 2.0)** is the reason a 35B MoE can run at all on-device: it extends cross-layer expert scheduling from decode into prefill and, combined with quantization, cuts the footprint from 42.4 to **7.58 GiB** and P95 frame-level decision latency from 2.28 s to 0.88 s - but that figure is the vendor's M4 iPad path, not a server build, and it has not been independently verified on consumer GPUs.

Unlike the decision models we covered recently, **engine support is real on day 0**: the model card lists ready-to-run inference across vLLM, vLLM-Omni, SGLang-Omni, llama.cpp and llama.cpp-omni, with day-0 hardware adaptations for Huawei Ascend, Intel, MetaX and Houmo AI, plus multi-chip support via FlagOS. There is no "the config lies to the engine" trap here - the GGUF repo is tagged `library_name: llama.cpp` and the quant files are the supported path.

## Where it fits in a browser-agent stack

This is the most agent-shaped model in our archive, and the relevance to WebBrain is direct but comes with a size caveat:

- **Live screen understanding.** The MiniCPM-V 4.7 vision encoder plus streaming video input is built for exactly the "watch a browser session and react" loop - and it keeps watching while it talks and acts.
- **Native tool calling inside the duplex loop.** OmniAgent-Flow means a tool call does not pause the conversation; the model can dispatch an action, keep narrating, and adapt to a barge-in mid-execution. For a browser agent, that is the difference between a turn-taking script and a continuous operator.
- **DuFlex steering.** The [DuFlex](https://github.com/OpenBMB/MiniCPM-o/blob/main/docs/DuFlex_en.md) harness lets you configure what the model monitors, when it speaks proactively versus acts silently, and whether output is speech or structured UI - without external state-machine scaffolding. That maps cleanly onto a browser-agent policy layer.
- **Foreground/background split.** [CPM-o Desktop](https://github.com/OpenBMB/CPM-o-Desktop) decouples low-latency foreground interaction from long-horizon background execution and integrates external coding agents (Codex, Claude Code) through AgentBus and shared memory - a pattern worth borrowing even if you do not run the model.

The honest counterweight: this is a **35B, speech-centric omni model**, and the parts WebBrain would use (vision + text + tool calling) are bundled with an audio/TTS path we may not need. It is a heavier, more complex deployment than the compact gate/decision models in our recent posts, and its own vendor benchmark puts full-duplex task success at 35%. It is a strong candidate for a *continuous, multimodal operator* role - not a lightweight per-request gate.

## OpenRouter

**Not listed.** Checked against the OpenRouter models API on December 30, 2026 - no `MiniCPM-o` or `openbmb` omni entries. There is a hosted API through ModelBest's platform (platform.modelbest.ai), but that is the vendor's own service, not a marketplace listing.

## Verdict

A genuinely novel category entry - the first open-weights model that natively interleaves full-duplex perception, speech and tool execution - from a credible lab, under Apache 2.0, at a size where the sparse 3B-active MoE makes local inference plausible. The day-0 llama.cpp/vLLM/SGLang support and a 14.4 GiB GGUF remove the usual local-adoption friction. What holds it back from a stronger recommendation: benchmarks that are entirely vendor-run on niche leaderboards, an on-device memory story (LES 2.0) that is unverified outside the vendor's iPad path, and a 35B footprint that is a serious deployment for the vision + tool-calling slice WebBrain would actually use. Watch for an independent OmniLiveAct/FDB reproduction; if the 35% task pass rate holds up under a third-party harness, this is the most interesting *continuous agent* model to have ever been open-sourced.
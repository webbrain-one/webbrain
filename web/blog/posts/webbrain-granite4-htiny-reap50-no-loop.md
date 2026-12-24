---
title: >
  We Didn't Need to Loop Granite 4.0 H-Tiny: Beating Qwen3.5-4B on Real Browser Agents at 1B Active Parameters
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  We tested whether IBM Granite 4.0 H-Tiny (7B-A1B, 36 Mamba-2 + 4 Attention layers) needed weight-shared depth looping for long-DOM browser automation. It didn't: loop-free LoRA SFT plus domain-calibrated REAP-50 expert pruning hit 94.4% Long-DOM (83.3% at 64K), 72.0% BFCL v4, and 47.46% real WebBrain tool accuracy at 969 ms TTFA.
excerpt: >
  We set out to build GraniteLoop — a depth-recurrent version of IBM Granite 4.0 H-Tiny (7B total, 1B active) — to overcome its 50% base Long-DOM grounding score. Controlled ablations proved the 4-attention hybrid architecture was not the bottleneck at all: standard single-pass LoRA SFT hit 94.4% on 2K–32K DOM, 83.3% at 64K, and 47.46% on 177 real WebBrain turns (2×–4× faster than Qwen3.5-4B and LingLoop-2). We are releasing both the 64-expert (4.23 GB) and domain-pruned 32-expert REAP-50 (2.39 GB) models as BF16, LoRA, and GGUF on HuggingFace.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50: No Loop Needed - WebBrain Blog
ogTitle: >
  We Didn't Need to Loop Granite 4.0 H-Tiny for Real Browser Agents
ogDescription: >
  How loop-free LoRA SFT and domain-calibrated REAP-50 pruning turned a 1B-active Mamba-2 hybrid MoE into a 64K browser agent running inside 8 GB GPUs.
twitterTitle: >
  No Loop Needed: WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  94.4% Long-DOM, 83.3% at 64K, 72.0% BFCL v4, and 47.46% real WebBrain tool accuracy at 969 ms TTFA — in stock llama.cpp. BF16, LoRA, and GGUF released.
keywords:
  - IBM Granite 4.0 H-Tiny
  - GraniteMoeHybrid
  - Mamba-2
  - MoE
  - REAP-50
  - expert pruning
  - browser agent
  - WebBrain
  - GGUF
  - llama.cpp
  - local LLM
tags:
  - Benchmark
  - MoE
  - Release
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

We started this project expecting to build **GraniteLoop**: a LingLoop-style, weight-shared depth-recurrent version of [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) (7B total, 1B active parameters; 36 Mamba-2 layers, 4 Attention layers, 64 routed MoE experts). In our Phase 0 baseline, untouched Granite scored just **50.0%** on Query-First Long-DOM 13-digit `ref_id` grounding (**20.8%** DOM-First) and **22.2%** at 64K — a classic symptom of recurrent state compression with too few attention layers.

Before paying the ~50% speed tax of depth recurrence and maintaining a custom `llama.cpp` fork, we ran a strict loop-free control: **what happens if we fix the pruning calibration and give single-pass Granite proper WebBrain SFT?** The answer overturned our original hypothesis. The 4-attention Mamba-2 hybrid was never the wall — missing post-training was.

## Released Models (Apache-2.0)

Both the full 64-expert model (**4.23 GB Q4_K_M**) and our WebBrain-calibrated 32-expert REAP-50 pruned model (**2.39 GB Q4_K_M**, fits comfortably inside an 8 GB GPU at 32K context) are released publicly as **BF16 merged checkpoints**, **LoRA adapters (`r=32`)**, and **GGUF quantizations (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** for stock `llama.cpp`:

| Variant | BF16 Merged | LoRA Adapter (r=32) | GGUF Quants |
| --- | --- | --- | --- |
| **64-Expert Full (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **32-Expert REAP-50 (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## Benchmark Results (Zero Data Leakage)

All models were evaluated on the same RTX 5090 CUDA harness (`llama.cpp` b13361; `llama.cpp-ringloop` for LingLoop-2) with zero overlap between training/calibration sets and `bfcl_v4_single_400`, `long_dom_eval` (72 cases across 2K–32K), `long_dom_64k_eval` (18 cases), or `sft-test.jsonl` (177 real held-out WebBrain episodes):

| Model | Q4_K_M Size | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | Real WB ToolAcc (177) | Real WB Ref (34) | Real WB TTFA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*On the exact same 172K-character 64K DOM prompt, Granite's tokenizer produces **63,476 tokens** while Qwen3.5-4B produces **87,104 tokens (+37.3%)** due to how 13-digit `ref_id` strings are grouped. At an 88K context cap, 11/18 Qwen3.5-4B prompts fit (11/11 correct, 6.93 s TTFA); Granite processed all 18/18 cases in **3.86–4.06 s** TTFA.

## What Actually Worked (and What Failed)

### 1. Why GraniteLoop Was Cancelled

In our controlled `v1` run (just 1,181 examples capped at 4K tokens, 15.8 minutes of training on an RTX 5090), **loop-free** Granite jumped from **50.0% → 95.8%** on Query-First Long-DOM (`8K=100%`, `16K=100%`, `32K=88.9%`) and **20.8% → 84.7%** on DOM-First — beating both Qwen3.5-4B (77.8%) and LingLoop-2 (66.7%) with zero hallucinated IDs. That immediately settled the Go/No-Go gate: depth recurrence would only slow inference down by 2× and require maintaining a custom engine.

### 2. Why Calibration Data and Saliency Formula Make or Break REAP-50

AMD's public `granite-4.0-h-tiny-reap-50-llmcompressor` checkpoint prunes 64 experts down to 32 using 128 math samples. On browser tasks that costs **-14.25 pp** on BFCL (`72.75% → 58.50%`) and **-20.8 pp** on Query-First Long-DOM (`50.0% → 29.2%`).

We recalibrated REAP-50 in a single forward pass over 160 WebBrain, disjoint Long-DOM, and general function-calling traces (195.8K tokens) and compared three saliency formulas before any training:

- **`mean` (official REAP average):** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (assistant/tool-call weighted):** BFCL **69.50%** (+11.0 pp vs AMD), but 32K Long-DOM collapsed to 5.6% because long prompt-reading experts were pruned.
- **`sum` (frequency-weighted activation norm):** BFCL **66.50%** (+8.0 pp vs AMD) and **50.0% Long-DOM QF** — **zero grounding loss** at 50% pruning (`16K=50.0%`, `32K=44.4%`). Mean per-layer Jaccard overlap against AMD's mask is only **0.472** (~11.5 different experts per layer).

Even better, we confirmed that Q4_K/Q6_K GGUF blocks never cross expert boundaries, so slicing any 64-expert Granite GGUF into an exact 2.39 GB 32-expert model takes **~20 seconds** on CPU.

### 3. Fixing Two Subtle Training Bugs (`v1 → v2 → v3 → v4`)

- **BFCL drop in `v1` (-6.25 pp):** Row-level auditing showed 80% of net regressions came from missing **0-call irrelevance** and **2–4 parallel tool calls**. Adding balanced non-BFCL single, parallel, and abstention examples restored BFCL immediately (`v2: 71.75%`, `v3: 75.00%`).
- **Real WebBrain `ref_id` truncation in `v1–v3`:** On the 177 held-out real episodes, `v3` beat Qwen3.5-4B on tool accuracy (`41.24%` vs `39.55%`) but lagged on exact `ref_id` grounding (`11.8%`). Auditing revealed two causes: our earlier context trimmer sometimes dropped the `<tool_response>` turn containing the gold `ref_id`, and 6-tool compact menus shifted distribution relative to production's 46–50 tool menu. In `v4` (`2,834` examples, `max_seq=10,240`), we strictly guaranteed the gold `ref_id` observation remained in every prompt and exposed full 46–50 tool menus on 35% of real episodes — pushing **64e `v4` to 47.46% tool accuracy (+16.4 pp over base), 20.6% ref exact, and 83.3% at 64K**.

## 393× Faster Mamba-2 Training with Triton

Out of the box, HuggingFace `transformers 4.57`'s naive `GraniteMoeHybridMambaLayer.torch_forward` materializes a 6D fp32 tensor that took **67.5 seconds and 28.4 GB VRAM** for a single 1,024-token forward pass on an RTX 5090. Because Mamba-2 SSD without initial state is mathematically identical to scalar-gated linear attention (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`), patching `torch_forward` with the fused Triton kernel in `fla-core` cut `L=1024` forward time to **172 ms** (matching naive forward and backward gradients within 0.4–0.7% bf16 relative L2 error). Combining that with `torch._grouped_mm` for MoE experts and assistant-only `lm_head` projection via `logits_to_keep` kept full `max_seq=10,240` LoRA training comfortably under **18 GB VRAM**.

## Running on Legacy 8 GB GPUs (Polaris Vulkan Note)

On a 2016 **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)** with 34K context:

- **Qwen3.5-4B (2.62 GB)** and **LingLoop-v1 (5.13 GB)** both timed out (`>600 s`) at 16K prefill.
- **Granite REAP-50 (2.39 GB)** ran 100% on GPU inside **5.35 GB VRAM**, sustaining **146.7–175.3 tok/s prefill** and **10.0–10.3 tok/s decode** all the way through **32K**.

One real hardware gotcha: on legacy **AMD Polaris (GCN 4.0)**, the Vulkan `ssm_scan` shader has a race condition that triggers intermittent `'GGGG...'` repetition on Granite hybrid models (reproduced on the untouched IBM base checkpoint too). Offloading only the `<2 MB` SSM scalar/conv tensors to CPU eliminates it 100% (4/4 exact match, 0 corruptions) while keeping **90–100 tok/s prefill**:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

On NVIDIA CUDA, Apple Metal, and newer AMD RDNA Vulkan drivers, run standard full GPU offload without any `-ot` flags:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## Remaining Gap & Next Step

On real multi-turn JSON-escaped `pageContent` turns with 49 tools, Qwen3.5-4B still leads on exact `ref_id` copying (`44.1%` vs `20.6%`), largely because dense attention excels at copying raw digits across noisy JSON escapes when a single `sft-train.jsonl` episode contains only ~434 verifiable `ref_id` rows under 10K tokens. Expanding verified multi-turn `ref_id` traces (plus DPO preference alignment from `dpo-train.jsonl`) is the clear next lever — still completely loop-free.

---
title: >
  Hindi Namin Kinailangang I-loop ang Granite 4.0 H-Tiny: Tinalo ang Qwen3.5-4B sa mga Tunay na Browser Agent sa 1B Active Parameters
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  Sinubukan namin kung kailangan ng IBM Granite 4.0 H-Tiny (7B-A1B, 36 Mamba-2 + 4 Attention layers) ang weight-shared depth looping para sa long-DOM browser automation. Hindi na kailangan: ang walang-loop na LoRA SFT kasama ang domain-calibrated na REAP-50 expert pruning ay nakakuha ng 94.4% Long-DOM (83.3% sa 64K), 72.0% BFCL v4, at 47.46% tunay na katumpakan ng WebBrain tool sa 969 ms TTFA.
excerpt: >
  Sinimulan namin ang proyekto upang bumuo ng GraniteLoop — isang depth-recurrent na bersyon ng IBM Granite 4.0 H-Tiny (7B kabuuan, 1B aktibo) — upang malampasan ang 50% base Long-DOM grounding score nito. Pinatunayan ng mga kontroladong ablation na hindi kailanman naging bottleneck ang 4-attention hybrid architecture: ang karaniwang single-pass LoRA SFT ay umabot sa 94.4% sa 2K–32K DOM, 83.3% sa 64K, at 47.46% sa 177 tunay na WebBrain turns (2×–4× mas mabilis kaysa Qwen3.5-4B at LingLoop-2). Inilalabas namin pareho ang 64-expert (4.23 GB) at domain-pruned na 32-expert REAP-50 (2.39 GB) na mga modelo bilang BF16, LoRA, at GGUF sa HuggingFace.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50: Walang Loop na Kailangan - WebBrain Blog
ogTitle: >
  Hindi Namin Kinailangang I-loop ang Granite 4.0 H-Tiny para sa mga Tunay na Browser Agent
ogDescription: >
  Kung paano ginawang 64K browser agent na tumatakbo sa loob ng 8 GB GPUs ng walang-loop na LoRA SFT at domain-calibrated REAP-50 pruning ang isang 1B-active Mamba-2 hybrid MoE.
twitterTitle: >
  Walang Loop na Kailangan: WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  94.4% Long-DOM, 83.3% sa 64K, 72.0% BFCL v4, at 47.46% tunay na katumpakan ng WebBrain tool sa 969 ms TTFA — sa stock llama.cpp. Inilabas ang BF16, LoRA, at GGUF.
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

Sinimulan namin ang proyektong ito na umaasang bubuo ng **GraniteLoop**: isang estilong LingLoop, weight-shared depth-recurrent na bersyon ng [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) (7B kabuuan, 1B active parameters; 36 Mamba-2 layers, 4 Attention layers, 64 routed MoE experts). Sa aming Phase 0 baseline, ang hindi binagong Granite ay nakakuha lamang ng **50.0%** sa Query-First Long-DOM 13-digit `ref_id` grounding (**20.8%** DOM-First) at **22.2%** sa 64K — isang klasikong sintomas ng recurrent state compression na may napakakaunting attention layers.

Bago magbayad ng ~50% speed tax ng depth recurrence at magpanatili ng custom na `llama.cpp` fork, nagpatakbo kami ng isang mahigpit na walang-loop na kontrol: **ano ang mangyayari kung aayusin namin ang pruning calibration at bibigyan ang single-pass Granite ng tamang WebBrain SFT?** Binaligtad ng sagot ang aming orihinal na hypothesis. Ang 4-attention Mamba-2 hybrid ay hindi kailanman naging hadlang — ang kulang na post-training ang dahilan.

## Mga Inilabas na Modelo (Apache-2.0)

Parehong ang buong 64-expert na modelo (**4.23 GB Q4_K_M**) at ang aming WebBrain-calibrated na 32-expert REAP-50 pruned na modelo (**2.39 GB Q4_K_M**, komportableng kasya sa loob ng 8 GB GPU sa 32K context) ay pampublikong inilabas bilang **BF16 merged checkpoints**, **LoRA adapters (`r=32`)**, at **GGUF quantizations (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** para sa stock `llama.cpp`:

| Variant | BF16 Merged | LoRA Adapter (r=32) | GGUF Quants |
| --- | --- | --- | --- |
| **64-Expert Full (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **32-Expert REAP-50 (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## Mga Resulta ng Benchmark (Zero Data Leakage)

Sinuri ang lahat ng modelo sa parehong RTX 5090 CUDA harness (`llama.cpp` b13361; `llama.cpp-ringloop` para sa LingLoop-2) na may zero overlap sa pagitan ng mga training/calibration set at `bfcl_v4_single_400`, `long_dom_eval` (72 kaso sa 2K–32K), `long_dom_64k_eval` (18 kaso), o `sft-test.jsonl` (177 tunay na held-out WebBrain episodes):

| Modelo | Laki ng Q4_K_M | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | Real WB ToolAcc (177) | Real WB Ref (34) | Real WB TTFA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*Sa eksaktong parehong 172K-character na 64K DOM prompt, gumagawa ang tokenizer ng Granite ng **63,476 tokens** habang ang Qwen3.5-4B ay gumagawa ng **87,104 tokens (+37.3%)** dahil sa kung paano pinapangkat ang 13-digit na `ref_id` strings. Sa 88K context cap, 11/18 Qwen3.5-4B prompts ang nagkasya (11/11 tama, 6.93 s TTFA); pinroseso ng Granite ang lahat ng 18/18 kaso sa **3.86–4.06 s** TTFA.

## Ano ang Talagang Gumana (at Ano ang Nabigo)

### 1. Bakit Kinansela ang GraniteLoop

Sa aming kontroladong `v1` run (1,181 halimbawa lamang na naka-cap sa 4K tokens, 15.8 minutong training sa isang RTX 5090), ang **walang-loop** na Granite ay tumalon mula **50.0% → 95.8%** sa Query-First Long-DOM (`8K=100%`, `16K=100%`, `32K=88.9%`) at **20.8% → 84.7%** sa DOM-First — tinalo pareho ang Qwen3.5-4B (77.8%) at LingLoop-2 (66.7%) na may zero hallucinated IDs. Agad nitong tinapos ang Go/No-Go gate: pababagalin lamang ng depth recurrence ang inference nang 2× at mangangailangan ito ng pagpapanatili ng custom engine.

### 2. Bakit Nakasalalay ang Tagumpay ng REAP-50 sa Calibration Data at Saliency Formula

Ang pampublikong `granite-4.0-h-tiny-reap-50-llmcompressor` checkpoint ng AMD ay nagpu-prune ng 64 experts pababa sa 32 gamit ang 128 math samples. Sa mga browser task, nagdudulot ito ng **-14.25 pp** sa BFCL (`72.75% → 58.50%`) at **-20.8 pp** sa Query-First Long-DOM (`50.0% → 29.2%`).

Muling na-calibrate namin ang REAP-50 sa isang single forward pass sa 160 WebBrain, disjoint Long-DOM, at general function-calling traces (195.8K tokens) at ikinumpara ang tatlong saliency formulas bago ang anumang training:

- **`mean` (opisyal na REAP average):** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (assistant/tool-call weighted):** BFCL **69.50%** (+11.0 pp vs AMD), ngunit bumagsak ang 32K Long-DOM sa 5.6% dahil na-prune ang mga ekspertong nagbabasa ng mahabang prompt.
- **`sum` (frequency-weighted activation norm):** BFCL **66.50%** (+8.0 pp vs AMD) at **50.0% Long-DOM QF** — **zero grounding loss** sa 50% pruning (`16K=50.0%`, `32K=44.4%`). Ang mean per-layer Jaccard overlap laban sa mask ng AMD ay **0.472** lamang (~11.5 iba't ibang experts bawat layer).

Mas mabuti pa, kinumpirma namin na hindi kailanman lumalagpas sa mga hangganan ng expert ang mga Q4_K/Q6_K GGUF block, kaya ang paghiwa ng anumang 64-expert Granite GGUF sa isang eksaktong 2.39 GB 32-expert model ay tumatagal lamang ng **~20 segundo** sa CPU.

### 3. Pag-aayos ng Dalawang Banayad na Training Bug (`v1 → v2 → v3 → v4`)

- **Pagbaba ng BFCL sa `v1` (-6.25 pp):** Ipinakita ng row-level auditing na 80% ng net regressions ay nagmula sa nawawalang **0-call irrelevance** at **2–4 parallel tool calls**. Ang pagdaragdag ng balanseng non-BFCL single, parallel, at abstention examples ay agad na nagbalik sa BFCL (`v2: 71.75%`, `v3: 75.00%`).
- **Tunay na WebBrain `ref_id` truncation sa `v1–v3`:** Sa 177 held-out tunay na episodes, tinalo ng `v3` ang Qwen3.5-4B sa tool accuracy (`41.24%` vs `39.55%`) ngunit nahuli sa eksaktong `ref_id` grounding (`11.8%`). Ibinunyag ng auditing ang dalawang sanhi: kung minsan ay tinatanggal ng aming naunang context trimmer ang `<tool_response>` turn na naglalaman ng gold `ref_id`, at binago ng 6-tool compact menus ang distribution kumpara sa 46–50 tool menu ng production. Sa `v4` (`2,834` halimbawa, `max_seq=10,240`), mahigpit naming tiniyak na nananatili ang gold `ref_id` observation sa bawat prompt at inilantad namin ang buong 46–50 tool menus sa 35% ng mga tunay na episode — na nagtulak sa **64e `v4` sa 47.46% tool accuracy (+16.4 pp higit sa base), 20.6% ref exact, at 83.3% sa 64K**.

## 393× Mas Mabilis na Mamba-2 Training gamit ang Triton

Sa simula, ang naive na `GraniteMoeHybridMambaLayer.torch_forward` ng HuggingFace `transformers 4.57` ay nagmamaterialize ng isang 6D fp32 tensor na umabot ng **67.5 segundo at 28.4 GB VRAM** para sa isang solong 1,024-token forward pass sa isang RTX 5090. Dahil ang Mamba-2 SSD na walang initial state ay pareho sa matematika sa scalar-gated linear attention (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`), ang pag-patch sa `torch_forward` gamit ang fused Triton kernel sa `fla-core` ay nagpababa sa `L=1024` forward time sa **172 ms** (tumutugma sa naive forward at backward gradients sa loob ng 0.4–0.7% bf16 relative L2 error). Ang pagsasama nito sa `torch._grouped_mm` para sa mga MoE expert at assistant-only `lm_head` projection sa pamamagitan ng `logits_to_keep` ay nagpanatili sa buong `max_seq=10,240` LoRA training nang komportable sa ilalim ng **18 GB VRAM**.

## Pagpapatakbo sa mga Lumang 8 GB GPUs (Polaris Vulkan Note)

Sa isang 2016 **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)** na may 34K context:

- Parehong nag-time out (`>600 s`) ang **Qwen3.5-4B (2.62 GB)** at **LingLoop-v1 (5.13 GB)** sa 16K prefill.
- Tumakbo nang 100% sa GPU sa loob ng **5.35 GB VRAM** ang **Granite REAP-50 (2.39 GB)**, na nagpapanatili ng **146.7–175.3 tok/s prefill** at **10.0–10.3 tok/s decode** hanggang **32K**.

Isang tunay na hardware gotcha: sa lumang **AMD Polaris (GCN 4.0)**, ang Vulkan `ssm_scan` shader ay may race condition na nagti-trigger ng paulit-ulit na `'GGGG...'` repetition sa mga Granite hybrid model (naulit din sa hindi binagong IBM base checkpoint). Ang pag-offload lamang ng `<2 MB` SSM scalar/conv tensors sa CPU ay 100% nag-aalis nito (4/4 eksaktong tugma, 0 corruptions) habang pinapanatili ang **90–100 tok/s prefill**:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

Sa NVIDIA CUDA, Apple Metal, at mas bagong mga AMD RDNA Vulkan driver, patakbuhin ang karaniwang full GPU offload nang walang anumang `-ot` flags:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## Natitirang Agwat at Susunod na Hakbang

Sa mga tunay na multi-turn JSON-escaped `pageContent` turns na may 49 tools, nangunguna pa rin ang Qwen3.5-4B sa eksaktong pagkopya ng `ref_id` (`44.1%` vs `20.6%`), higit sa lahat dahil mahusay ang dense attention sa pagkopya ng mga raw digit sa kabila ng maingay na JSON escapes kapag ang isang `sft-train.jsonl` episode ay naglalaman lamang ng ~434 verifiable `ref_id` rows sa ilalim ng 10K tokens. Ang pagpapalawak ng mga na-verify na multi-turn `ref_id` traces (kasama ang DPO preference alignment mula sa `dpo-train.jsonl`) ang malinaw na susunod na hakbang — at ganap pa ring walang loop.

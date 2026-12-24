---
title: >
  Wir mussten Granite 4.0 H-Tiny nicht loopen: Qwen3.5-4B bei echten Browser-Agents mit 1B aktiven Parametern geschlagen
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  Wir haben getestet, ob IBM Granite 4.0 H-Tiny (7B-A1B, 36 Mamba-2 + 4 Attention-Layer) für Long-DOM-Browserautomatisierung Weight-Shared Depth Looping benötigt. Das tat es nicht: Loop-freies LoRA-SFT plus domänenkalibriertes REAP-50-Expert-Pruning erreichten 94,4 % Long-DOM (83,3 % bei 64K), 72,0 % BFCL v4 und 47,46 % echte WebBrain-Tool-Genauigkeit bei 969 ms TTFA.
excerpt: >
  Wir sind angetreten, um GraniteLoop zu bauen — eine tiefenrekurrente Version von IBM Granite 4.0 H-Tiny (7B gesamt, 1B aktiv) —, um dessen Basiswert von 50 % beim Long-DOM-Grounding zu überwinden. Kontrollierte Ablationen bewiesen, dass die Hybrid-Architektur mit 4 Attention-Layern überhaupt kein Flaschenhals war: Standard-Single-Pass-LoRA-SFT erreichte 94,4 % bei 2K–32K DOM, 83,3 % bei 64K und 47,46 % über 177 echte WebBrain-Turns (2×–4× schneller als Qwen3.5-4B und LingLoop-2). Wir veröffentlichen sowohl das 64-Experten-Modell (4,23 GB) als auch das domänengeprunte 32-Experten-REAP-50-Modell (2,39 GB) als BF16, LoRA und GGUF auf HuggingFace.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50: Kein Loop nötig - WebBrain Blog
ogTitle: >
  Wir mussten Granite 4.0 H-Tiny für echte Browser-Agents nicht loopen
ogDescription: >
  Wie loop-freies LoRA-SFT und domänenkalibriertes REAP-50-Pruning ein Mamba-2-Hybrid-MoE mit 1B aktiven Parametern in einen 64K-Browser-Agent für 8-GB-GPUs verwandelten.
twitterTitle: >
  Kein Loop nötig: WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  94,4 % Long-DOM, 83,3 % bei 64K, 72,0 % BFCL v4 und 47,46 % echte WebBrain-Tool-Genauigkeit bei 969 ms TTFA — in Standard-llama.cpp. BF16, LoRA und GGUF veröffentlicht.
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

Wir begannen dieses Projekt mit der Erwartung, **GraniteLoop** zu entwickeln: eine LingLoop-ähnliche, tiefenrekurrente Version mit geteilten Gewichten von [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) (7B Parameter gesamt, 1B aktiv; 36 Mamba-2-Layer, 4 Attention-Layer, 64 geroutete MoE-Experten). In unserer Phase-0-Baseline erzielte das unangetastete Granite beim Query-First Long-DOM 13-stelligem `ref_id`-Grounding nur **50.0%** (**20.8%** bei DOM-First) und **22.2%** bei 64K — ein klassisches Symptom rekurrenter Zustandskompression bei zu wenigen Attention-Layern.

Bevor wir jedoch die ~50 % Geschwindigkeitsstrafe der Tiefenrekurrenz in Kauf nahmen und einen eigenen `llama.cpp`-Fork pflegen mussten, führten wir ein strenges loop-freies Kontrollexperiment durch: **Was passiert, wenn wir die Pruning-Kalibrierung korrigieren und dem Single-Pass-Granite ein sauberes WebBrain-SFT geben?** Das Ergebnis stellte unsere ursprüngliche Hypothese auf den Kopf. Der 4-Attention-Mamba-2-Hybrid war nie die Grenze — fehlendes Post-Training war es.

## Veröffentlichte Modelle (Apache-2.0)

Sowohl das vollständige 64-Experten-Modell (**4.23 GB Q4_K_M**) als auch unser WebBrain-kalibriertes, auf 32 Experten gepruntes REAP-50-Modell (**2.39 GB Q4_K_M**, passt bei 32K Kontext problemlos in eine 8-GB-GPU) werden öffentlich als **zusammengeführte BF16-Checkpoints**, **LoRA-Adapter (`r=32`)** und **GGUF-Quantisierungen (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** für Standard-`llama.cpp` veröffentlicht:

| Variante | BF16 Merged | LoRA-Adapter (r=32) | GGUF-Quants |
| --- | --- | --- | --- |
| **64-Experten Vollmodell (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **32-Experten REAP-50 (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## Benchmark-Ergebnisse (Null Data Leakage)

Alle Modelle wurden auf demselben RTX-5090-CUDA-Testaufbau (`llama.cpp` b13361; `llama.cpp-ringloop` für LingLoop-2) ohne jede Überschneidung zwischen Trainings-/Kalibrierungsdaten und `bfcl_v4_single_400`, `long_dom_eval` (72 Fälle über 2K–32K), `long_dom_64k_eval` (18 Fälle) oder `sft-test.jsonl` (177 echte zurückgehaltene WebBrain-Episoden) evaluiert:

| Modell | Q4_K_M Größe | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | Echte WB ToolAcc (177) | Echte WB Ref (34) | Echte WB TTFA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*Bei exakt demselben 172K-Zeichen langen 64K-DOM-Prompt erzeugt Granites Tokenizer **63,476 Tokens**, während Qwen3.5-4B aufgrund der Gruppierung 13-stelliger `ref_id`-Strings **87,104 Tokens (+37.3%)** erzeugt. Bei einem Kontextlimit von 88K passten 11/18 Qwen3.5-4B-Prompts (11/11 korrekt, 6.93 s TTFA); Granite verarbeitete alle 18/18 Fälle mit **3.86–4.06 s** TTFA.

## Was tatsächlich funktioniert hat (und was gescheitert ist)

### 1. Warum GraniteLoop gestoppt wurde

In unserem kontrollierten `v1`-Lauf (nur 1,181 Beispiele bis 4K Tokens, 15.8 Minuten Training auf einer RTX 5090) sprang das **loop-freie** Granite bei Query-First Long-DOM von **50.0% → 95.8%** (`8K=100%`, `16K=100%`, `32K=88.9%`) und bei DOM-First von **20.8% → 84.7%** — und übertraf damit sowohl Qwen3.5-4B (77.8%) als auch LingLoop-2 (66.7%) bei null halluzinierten IDs. Damit war das Go/No-Go-Gate sofort entschieden: Tiefenrekurrenz hätte die Inferenz nur um 2× verlangsamt und die Wartung einer eigenen Engine erfordert.

### 2. Warum Kalibrierungsdaten und Saliency-Formel über REAP-50 entscheiden

AMDs öffentlicher Checkpoint `granite-4.0-h-tiny-reap-50-llmcompressor` prunt 64 Experten mithilfe von 128 Mathe-Beispielen auf 32 herunter. Bei Browser-Aufgaben kostet das **-14.25 pp** bei BFCL (`72.75% → 58.50%`) und **-20.8 pp** bei Query-First Long-DOM (`50.0% → 29.2%`).

Wir haben REAP-50 in einem einzigen Forward Pass über 160 WebBrain-, disjunkte Long-DOM- und allgemeine Function-Calling-Traces (195.8K Tokens) neu kalibriert und drei Saliency-Formeln vor jeglichem Training verglichen:

- **`mean` (offizieller REAP-Durchschnitt):** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (Assistant-/Tool-Call-gewichtet):** BFCL **69.50%** (+11.0 pp vs. AMD), aber 32K Long-DOM brach auf 5.6% ein, weil Experten für das Lesen langer Prompts geprunt wurden.
- **`sum` (frequenzgewichtete Aktivierungsnorm):** BFCL **66.50%** (+8.0 pp vs. AMD) und **50.0% Long-DOM QF** — **null Grounding-Verlust** bei 50 % Pruning (`16K=50.0%`, `32K=44.4%`). Die mittlere Jaccard-Überlappung pro Layer gegenüber AMDs Maske beträgt nur **0.472** (~11.5 andere Experten pro Layer).

Noch besser: Wir konnten bestätigen, dass Q4_K/Q6_K-GGUF-Blöcke niemals Expertengrenzen überschreiten, sodass das Slicen eines beliebigen 64-Experten-Granite-GGUF in ein exaktes 2.39-GB-32-Experten-Modell auf der CPU nur **~20 Sekunden** dauert.

### 3. Behebung zweier subtiler Trainings-Bugs (`v1 → v2 → v3 → v4`)

- **BFCL-Einbruch in `v1` (-6.25 pp):** Eine Prüfung auf Zeilenebene zeigte, dass 80 % der Netto-Regressionen auf fehlende **0-Call-Irrelevance-Fälle** und **2–4 parallele Tool-Calls** zurückgingen. Das Hinzufügen ausgewogener Nicht-BFCL-Single-, Parallel- und Abstention-Beispiele stellte BFCL sofort wieder her (`v2: 71.75%`, `v3: 75.00%`).
- **Abschneiden echter WebBrain-`ref_id`s in `v1–v3`:** Auf den 177 zurückgehaltenen echten Episoden übertraf `v3` Qwen3.5-4B bei der Tool-Genauigkeit (`41.24%` vs. `39.55%`), fiel aber beim exakten `ref_id`-Grounding zurück (`11.8%`). Eine Analyse deckte zwei Ursachen auf: Unser früherer Kontext-Trimmer entfernte manchmal den `<tool_response>`-Turn mit der Gold-`ref_id`, und kompakte 6-Tool-Menüs verschoben die Verteilung gegenüber dem Produktionsmenü mit 46–50 Tools. In `v4` (`2,834` Beispiele, `max_seq=10,240`) stellten wir strikt sicher, dass die Gold-`ref_id`-Beobachtung in jedem Prompt erhalten blieb, und zeigten bei 35 % der echten Episoden die vollständigen 46–50-Tool-Menüs — was **64e `v4` auf 47.46% Tool-Genauigkeit (+16.4 pp über Base), 20.6% Ref-Exact und 83.3% bei 64K** brachte.

## 393× schnelleres Mamba-2-Training mit Triton

Out of the box materialisiert die naive Methode `GraniteMoeHybridMambaLayer.torch_forward` von HuggingFace `transformers 4.57` einen 6D-fp32-Tensor, der für einen einzigen 1,024-Token-Forward-Pass auf einer RTX 5090 **67.5 Sekunden und 28.4 GB VRAM** benötigte. Da Mamba-2 SSD ohne Initial State mathematisch identisch mit skalar-gegateder Linear Attention ist (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`), senkte das Patchen von `torch_forward` mit dem fusionierten Triton-Kernel aus `fla-core` die Forward-Zeit für `L=1024` auf **172 ms** (bei Übereinstimmung der Forward- und Backward-Gradienten innerhalb von 0.4–0.7 % relativem bf16-L2-Fehler). In Kombination mit `torch._grouped_mm` für MoE-Experten und einer auf den Assistant beschränkten `lm_head`-Projektion über `logits_to_keep` blieb das vollständige LoRA-Training mit `max_seq=10,240` bequem unter **18 GB VRAM**.

## Betrieb auf älteren 8-GB-GPUs (Polaris-Vulkan-Hinweis)

Auf einer **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)** aus dem Jahr 2016 mit 34K Kontext:

- **Qwen3.5-4B (2.62 GB)** und **LingLoop-v1 (5.13 GB)** liefen bei 16K Prefill beide in ein Timeout (`>600 s`).
- **Granite REAP-50 (2.39 GB)** lief zu 100 % auf der GPU innerhalb von **5.35 GB VRAM** und erreichte durchgehend bis **32K** **146.7–175.3 tok/s Prefill** und **10.0–10.3 tok/s Decode**.

Ein echter Hardware-Stolperstein: Auf älteren **AMD Polaris (GCN 4.0)**-GPUs hat der Vulkan-Shader `ssm_scan` eine Race Condition, die bei Granite-Hybridmodellen sporadisch zu `'GGGG...'`-Wiederholungen führt (auch beim unangetasteten IBM-Base-Checkpoint reproduziert). Werden nur die `<2 MB` großen SSM-Skalar-/Conv-Tensoren auf die CPU ausgelagert, verschwindet das Problem zu 100 % (4/4 exakte Übereinstimmung, 0 Korruptionen) bei weiterhin **90–100 tok/s Prefill**:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

Auf NVIDIA CUDA, Apple Metal und neueren AMD-RDNA-Vulkan-Treibern genügt ein Standard-Full-GPU-Offload ohne `-ot`-Flags:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## Verbleibende Lücke & nächster Schritt

Bei echten Multi-Turn-`pageContent`-Turns mit JSON-Escaping und 49 Tools liegt Qwen3.5-4B beim exakten Kopieren von `ref_id` weiterhin vorn (`44.1%` vs. `20.6%`), vor allem weil Dense Attention rohe Ziffern über verrauschte JSON-Escapes hinweg besonders zuverlässig kopiert, während eine einzelne `sft-train.jsonl`-Episode unter 10K Tokens nur ~434 verifizierbare `ref_id`-Zeilen enthält. Der Ausbau verifizierter Multi-Turn-`ref_id`-Traces (plus DPO-Präferenzabgleich aus `dpo-train.jsonl`) ist der klare nächste Hebel — und bleibt weiterhin komplett loop-frei.

---
title: >
  We hoefden Granite 4.0 H-Tiny niet te loopen: Qwen3.5-4B verslagen op echte browser-agents met 1B actieve parameters
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  We hebben getest of IBM Granite 4.0 H-Tiny (7B-A1B, 36 Mamba-2 + 4 Attention-lagen) weight-shared depth looping nodig had voor browserautomatisering met lange DOM's. Dat bleek niet zo: loop-vrije LoRA SFT plus domeingekalibreerde REAP-50 expert pruning haalde 94,4% op Long-DOM (83,3% op 64K), 72,0% op BFCL v4 en 47,46% echte WebBrain tool-nauwkeurigheid bij 969 ms TTFA.
excerpt: >
  We begonnen met het plan om GraniteLoop te bouwen — een diepte-recurrente versie van IBM Granite 4.0 H-Tiny (7B totaal, 1B actief) — om de basisscore van 50% op Long-DOM grounding te overstijgen. Gecontroleerde ablaties bewezen dat de hybride architectuur met 4 Attention-lagen helemaal niet het knelpunt was: standaard single-pass LoRA SFT haalde 94,4% op 2K–32K DOM, 83,3% op 64K en 47,46% op 177 echte WebBrain-turns (2×–4× sneller dan Qwen3.5-4B en LingLoop-2). We brengen zowel het 64-expertmodel (4,23 GB) als het domeingetrimde 32-expert REAP-50 model (2,39 GB) uit als BF16, LoRA en GGUF op HuggingFace.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50: Geen loop nodig - WebBrain Blog
ogTitle: >
  We hoefden Granite 4.0 H-Tiny niet te loopen voor echte browser-agents
ogDescription: >
  Hoe loop-vrije LoRA SFT en domeingekalibreerde REAP-50 pruning van een Mamba-2 hybride MoE met 1B actieve parameters een 64K browser-agent maakten die op 8 GB GPU's draait.
twitterTitle: >
  Geen loop nodig: WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  94,4% Long-DOM, 83,3% op 64K, 72,0% BFCL v4 en 47,46% echte WebBrain tool-nauwkeurigheid bij 969 ms TTFA — in standaard llama.cpp. BF16, LoRA en GGUF uitgebracht.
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

We begonnen dit project met de verwachting om **GraniteLoop** te bouwen: een LingLoop-achtige, diepte-recurrente versie met gedeelde gewichten van [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) (7B totaal, 1B actieve parameters; 36 Mamba-2-lagen, 4 Attention-lagen, 64 gerouteerde MoE-experts). In onze Fase 0-baselinemeting scoorde onaangepaste Granite slechts **50.0%** op Query-First Long-DOM 13-cijferige `ref_id`-grounding (**20.8%** op DOM-First) en **22.2%** op 64K — een klassiek symptoom van recurrente toestandscompressie met te weinig Attention-lagen.

Voordat we de ~50% snelheidsboete van diepterecurrentie betaalden en een eigen `llama.cpp`-fork moesten onderhouden, draaiden we een strikte loop-vrije controle: **wat gebeurt er als we de pruning-kalibratie herstellen en single-pass Granite degelijke WebBrain SFT geven?** Het antwoord zette onze oorspronkelijke hypothese op zijn kop. De 4-attention Mamba-2 hybride was nooit de muur — het ontbreken van post-training was dat wel.

## Uitgebrachte modellen (Apache-2.0)

Zowel het volledige 64-expertmodel (**4.23 GB Q4_K_M**) als ons WebBrain-gekalibreerde 32-expert REAP-50 geprunede model (**2.39 GB Q4_K_M**, past ruim in een 8 GB GPU bij 32K context) zijn publiek uitgebracht als **BF16 samengevoegde checkpoints**, **LoRA-adapters (`r=32`)** en **GGUF-kwantisaties (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** voor standaard `llama.cpp`:

| Variant | BF16 Samengevoegd | LoRA-adapter (r=32) | GGUF-kwantisaties |
| --- | --- | --- | --- |
| **64-Expert Volledig (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **32-Expert REAP-50 (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## Benchmarkresultaten (geen datalekkage)

Alle modellen zijn geëvalueerd op dezelfde RTX 5090 CUDA-testopstelling (`llama.cpp` b13361; `llama.cpp-ringloop` voor LingLoop-2) met nul overlap tussen trainings-/kalibratiesets en `bfcl_v4_single_400`, `long_dom_eval` (72 cases over 2K–32K), `long_dom_64k_eval` (18 cases) of `sft-test.jsonl` (177 echte achtergehouden WebBrain-episodes):

| Model | Q4_K_M Grootte | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | Echte WB ToolAcc (177) | Echte WB Ref (34) | Echte WB TTFA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*Op exact dezelfde 172K-tekens lange 64K DOM-prompt produceert de tokenizer van Granite **63,476 tokens**, terwijl Qwen3.5-4B **87,104 tokens (+37.3%)** produceert door de manier waarop 13-cijferige `ref_id`-strings worden gegroepeerd. Bij een contextlimiet van 88K pasten 11/18 Qwen3.5-4B-prompts (11/11 correct, 6.93 s TTFA); Granite verwerkte alle 18/18 cases in **3.86–4.06 s** TTFA.

## Wat echt werkte (en wat faalde)

### 1. Waarom GraniteLoop werd geannuleerd

In onze gecontroleerde `v1`-run (slechts 1,181 voorbeelden afgekapt op 4K tokens, 15.8 minuten training op een RTX 5090) sprong **loop-vrije** Granite van **50.0% → 95.8%** op Query-First Long-DOM (`8K=100%`, `16K=100%`, `32K=88.9%`) en **20.8% → 84.7%** op DOM-First — waarmee het zowel Qwen3.5-4B (77.8%) als LingLoop-2 (66.7%) versloeg met nul gehallucineerde ID's. Dat beslechtte de Go/No-Go-poort direct: diepterecurrentie zou inferentie alleen maar 2× vertragen en het onderhoud van een eigen engine vereisen.

### 2. Waarom kalibratiedata en saliency-formule REAP-50 maken of breken

AMD's publieke `granite-4.0-h-tiny-reap-50-llmcompressor`-checkpoint prunet 64 experts naar 32 op basis van 128 wiskundevoorbeelden. Op browsertaken kost dat **-14.25 pp** op BFCL (`72.75% → 58.50%`) en **-20.8 pp** op Query-First Long-DOM (`50.0% → 29.2%`).

We herkalibreerden REAP-50 in één enkele forward pass over 160 WebBrain-, disjuncte Long-DOM- en algemene function-calling-traces (195.8K tokens) en vergeleken vóór enige training drie saliency-formules:

- **`mean` (officiële REAP-gemiddelde):** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (gewogen op assistent/tool-call):** BFCL **69.50%** (+11.0 pp vs AMD), maar 32K Long-DOM stortte in naar 5.6% omdat experts voor het lezen van lange prompts werden gepruned.
- **`sum` (frequentiegewogen activatienorm):** BFCL **66.50%** (+8.0 pp vs AMD) en **50.0% Long-DOM QF** — **nul verlies aan grounding** bij 50% pruning (`16K=50.0%`, `32K=44.4%`). De gemiddelde Jaccard-overlap per laag ten opzichte van AMD's masker is slechts **0.472** (~11.5 andere experts per laag).

Sterker nog, we bevestigden dat Q4_K/Q6_K GGUF-blokken nooit expertgrenzen overschrijden, zodat het snijden van elke 64-expert Granite GGUF naar een exact 2.39 GB 32-expertmodel slechts **~20 seconden** op de CPU duurt.

### 3. Het verhelpen van twee subtiele trainingsbugs (`v1 → v2 → v3 → v4`)

- **BFCL-daling in `v1` (-6.25 pp):** Controle op rijniveau toonde aan dat 80% van de netto regressies voortkwam uit ontbrekende **0-call irrelevance**- en **2–4 parallelle tool-calls**. Het toevoegen van gebalanceerde niet-BFCL enkelvoudige, parallelle en onthoudingsvoorbeelden herstelde BFCL onmiddellijk (`v2: 71.75%`, `v3: 75.00%`).
- **Afkappen van echte WebBrain `ref_id`'s in `v1–v3`:** Op de 177 achtergehouden echte episodes versloeg `v3` Qwen3.5-4B op tool-nauwkeurigheid (`41.24%` vs `39.55%`), maar bleef achter op exacte `ref_id`-grounding (`11.8%`). Analyse bracht twee oorzaken aan het licht: onze eerdere context-trimmer verwijderde soms de `<tool_response>`-turn met de gouden `ref_id`, en compacte 6-toolmenu's verschoven de verdeling ten opzichte van het productiemenu met 46–50 tools. In `v4` (`2,834` voorbeelden, `max_seq=10,240`) garandeerden we strikt dat de gouden `ref_id`-observatie in elke prompt behouden bleef en boden we volledige 46–50-toolmenu's aan op 35% van de echte episodes — waarmee **64e `v4` steeg naar 47.46% tool-nauwkeurigheid (+16.4 pp boven basis), 20.6% exacte ref en 83.3% op 64K**.

## 393× snellere Mamba-2 training met Triton

Standaard materialiseert HuggingFace `transformers 4.57`'s naïeve `GraniteMoeHybridMambaLayer.torch_forward` een 6D fp32-tensor die **67.5 seconden en 28.4 GB VRAM** kostte voor één enkele 1,024-token forward pass op een RTX 5090. Omdat Mamba-2 SSD zonder begintoestand wiskundig identiek is aan scalair-gegate lineaire aandacht (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`), bracht het patchen van `torch_forward` met de gefuseerde Triton-kernel in `fla-core` de forward-tijd voor `L=1024` terug naar **172 ms** (met forward- en backward-gradiënten binnen 0.4–0.7% relatieve bf16 L2-fout). In combinatie met `torch._grouped_mm` voor MoE-experts en assistent-alleen `lm_head`-projectie via `logits_to_keep` bleef volledige `max_seq=10,240` LoRA-training ruim onder **18 GB VRAM**.

## Draaien op oudere 8 GB GPU's (Polaris Vulkan-opmerking)

Op een **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)** uit 2016 met 34K context:

- **Qwen3.5-4B (2.62 GB)** en **LingLoop-v1 (5.13 GB)** kregen beide een time-out (`>600 s`) bij 16K prefill.
- **Granite REAP-50 (2.39 GB)** draaide 100% op de GPU binnen **5.35 GB VRAM**, met aanhoudend **146.7–175.3 tok/s prefill** en **10.0–10.3 tok/s decode** tot en met **32K**.

Eén echt hardware-aandachtspunt: op oudere **AMD Polaris (GCN 4.0)** heeft de Vulkan `ssm_scan`-shader een race condition die incidentele `'GGGG...'`-herhaling veroorzaakt op Granite hybride modellen (ook gereproduceerd op het onaangepaste IBM-basischeckpoint). Alleen de `<2 MB` SSM scalaire/conv-tensoren naar de CPU offloaden verhelpt dit 100% (4/4 exacte match, 0 corrupties) met behoud van **90–100 tok/s prefill**:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

Op NVIDIA CUDA, Apple Metal en nieuwere AMD RDNA Vulkan-drivers draai je standaard volledige GPU-offload zonder enige `-ot`-vlaggen:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## Resterend gat & volgende stap

Op echte multi-turn JSON-geëscapete `pageContent`-turns met 49 tools gaat Qwen3.5-4B nog steeds aan kop bij het exact kopiëren van `ref_id` (`44.1%` vs `20.6%`), vooral omdat dense attention uitblinkt in het kopiëren van ruwe cijfers door ruisige JSON-escapes heen wanneer één `sft-train.jsonl`-episode slechts ~434 verifieerbare `ref_id`-rijen onder 10K tokens bevat. Het uitbreiden van geverifieerde multi-turn `ref_id`-traces (plus DPO-voorkeursafstemming uit `dpo-train.jsonl`) is de duidelijke volgende stap — nog steeds volledig loop-vrij.

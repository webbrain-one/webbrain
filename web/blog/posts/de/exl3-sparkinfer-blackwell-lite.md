---
title: >
  EXL3 ist derzeit das beste Quantisierungsformat für lokale KI — besonders auf Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (das von QTIP abgeleitete Trellis-Format von turboderp) ist die beste Bit-reduzierte Quantisierung für lokale KI auf Blackwell-lite-Hardware. Jetzt läuft es über SparkInfer, den vLLM-Fork, etwa 3x schneller — auch bei ungeraden GPU-Anzahlen und auf dem DGX Spark.
excerpt: >
  EXL3 hält mehr Qualität pro Bit als GGUF oder EXL2, konvertiert günstig, und seine Trellis-GEMMs passen perfekt zu Blackwell-sm_120/sm_121-Hardware. SparkInfer (vLLM-Fork) hat es nativ integriert, und wir erreichen etwa die 3-fache Durchsatzrate von ExLlamaV3 — mit sinnvollem Tensor-/Expert-Parallelismus sogar bei ungeraden Kartenanzahlen.
cardTitle: >
  EXL3 ist derzeit das beste Quantisierungsschema für lokale KI
titleTag: >
  EXL3: Beste Quantisierung für lokale KI auf Blackwell Lite — WebBrain-Blog
ogTitle: >
  EXL3 ist derzeit das beste Quantisierungsschema für lokale KI
ogDescription: >
  Von QTIP abgeleitete Trellis-Quantisierung, nativ im SparkInfer-vLLM-Fork: ~3x ExLlamaV3-Durchsatz, fraktionale bpw, TP bei ungeraden Kartenanzahlen, DGX-Spark-Unterstützung. Plus die EXL3-Model Cards von turboderp.
twitterTitle: >
  EXL3 ist derzeit das beste Quantisierungsschema für lokale KI
twitterDescription: >
  SparkInfer + EXL3 = ~3x ExLlamaV3-Tempos auf Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). Funktioniert mit ungeraden Kartenanzahlen. trellis > alles bei niedrigem bpw.
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  Wir haben die letzten Monate damit verbracht, lokale Modelle auf jede nur denkbare Weise laufen zu lassen — GGUF, EXL2, NVFP4, IQ-Quants, was auch immer — und das Urteil wird klar: EXL3 von turboderp ist derzeit das beste Quantisierungsschema für lokale KI, und die Lücke ist auf Blackwell-lite-Hardware am größten (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). Was sich kürzlich geändert hat: Es steckt nicht mehr in nur einer Engine fest. SparkInfer, der vLLM-Fork, hat es nativ integriert und rendert EXL3-Checkpoints jetzt mit ungefähr der 3-fachen Durchsatzrate, die wir auf ExLlamaV3 bekamen.
---

## Warum EXL3 bei niedrigen Bitraten alles schlägt

EXL3 ist eine gestraffte Variante von **QTIP** von Cornell RelaxML. Wo GGUF-i-Quants und EXL2 auf Rundungs-Tricks pro Block setzen, kodiert EXL3 hochdimensionale Gewichtungsvektoren in *optimale Tail-Biting-Trellis-Strukturen* — mit prozeduralen Codebooks und einem fused Viterbi-Kernel. Praktisch bedeutet das zweierlei:

1. **Mehr Qualität pro Bit.** Bei 3–4 bpw halten EXL3-Modelle den Zusammenhang, wo ältere Formate anfangen auseinanderzufallen. Im Repo von turboderp bleibt Llama-3.1-70B-EXL3 bei **1.6 bpw** kohärent — mit einem 3-bpw-Head und einem 4096-Token-Cache passt das komplette 70B unter 16 GB VRAM.
2. **Fraktionale Bitraten.** `convert.py -b 4.25` — man zielt auf eine Bitrate, die die Karten exakt füllt. Kein „4 Bit sind 2 GB zu wenig, 5 Bit passen nicht“ mehr.

Die Konvertierungsökonomie ist ebenfalls ein großer Teil der Geschichte. Die README vergleicht mit **AQLM**: Ein 70B mit AQLM zu quantisieren kostet ~720 GPU-Stunden auf einem A100 (damals etwa $850). EXL3 berechnet die Hessians on the fly mit dem fused Viterbi-Kernel und erledigt die gesamte Konvertierung in **einem Schritt** — ein paar Minuten für kleine Modelle, ein paar Stunden für 70B+, auf einer einzelnen RTX 4090. Deshalb hat das Format tatsächlich eine Bibliothek vorquantisierter Modelle statt ein paar Schaufenster-Repos.

Anders als EXL2 (das Tensoren umbenannte, damit sie in eine Llama-förmige Welt passten) behält EXL3 die ursprüngliche HF-Dateistruktur — und genau das machte es möglich, es in eine echte Serving-Engine zu werfen.

## SparkInfer: EXL3 ist aus ExLlamas Single-User-Sandbox ausgebrochen

ExLlamaV3 selbst bekam dieses Jahr einen massiven Speedup — die Kernel von v1.0.0 verdoppelten den Durchsatz in etwa (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). Mit DFlash-Draft-Unterstützung erreicht es 140+ tok/s auf einer einzelnen RTX PRO 6000 bei agentischen/Coding-Traces.

Aber ExLlama ist eine Single-Process-Bibliothek — schlechte Nebenläufigkeit, unhandlich fürs Serven. Deshalb kommt es auf die SparkInfer-Integration an. **SparkInfer ist ein Blackwell-nativer Fork von vLLM** (von den Leuten um Local Inference Lab / Bittensor) mit einem eigenen CUDA-Kernel-Satz („B12X“). Er zielt genau auf die Consumer-/Edge-Blackwell-Familie — `sm_120` (RTX-50-Serie) und `sm_121` (DGX Spark), ausdrücklich *nicht* Rechenzentrum. Und sein EXL3-Trellis-Backend ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) lädt native EXL3-Checkpoints — inklusive rank-geschnittener GLM/DeepSeek-MoE-Payloads — **ohne Repacking oder Requantisierung**. Man startet einfach mit `--quantization exl3`.

Das Ergebnis, von unserem Rig (4x RTX PRO 6000, TP4, CUDA 13.2, MTP-Speculative-Decoding):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 bei 3.0–3.5 bpw</strong> — ~48.9 tok/s Single-Stream bei den ersten Integrationen, <strong>121 tok/s Single-Stream mit MTP3</strong> im aktuellen SparkInfer-Release, 297 tok/s bei C4, 436 tok/s aggregiert bei C8</li>
        <li>8K-Prefill: ~3,200–3,700 tok/s</li>
        <li>251K-Token-Kontext mit fp8/NVFP4-KV auf vier Karten, wobei der KV deutlich kleiner bleibt als ein GGUF-Build desselben Modells</li>
</ul>
</div>

Das ist ungefähr das **3-Fache** des nachhaltigen Durchsatzes, den wir mit denselben EXL3-Checkpoints unter ExLlamaV3 bekamen. Die Gewinne kommen von den Blackwell-nativen Kerneln selbst — SparkInfer beansprucht +86 % Decode gegenüber llama.cpp auf einer RTX 5090 (512 tok/s bei 128 Kontext mit Qwen3.6-35B-A3B) — plus vLLM-Klasse-Batching auf einem Format, das zuvor nur Single-Stream-fähig war.

## Blackwell lite ist die natürliche Heimat für EXL3

„Blackwell lite“ ist die sm_120/sm_121-Familie — die GPUs, die auf dem Schreibtisch sitzen statt im Rack:

- **RTX 5090** (32 GB) — der König des Decodes bei 128 Kontext; SparkInfer maß dort 512 tok/s
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — 40/96-GB-Workstations; die PRO 6000 ist der Sweet Spot für Modelle der DGX-Klasse zu Hause, ohne das DGX-Rauschen
- **DGX Spark (GB10)** — 128 GB Unified Memory, sm_121. EXL3 ist das, was MoE-Modelle der DeepSeek-Klasse dort tatsächlich passen lässt: Der DeepSeek-V4-Flash-EXL3-Build treibt einen vollständig residenten 284B-MoE mit 262K-Token-Kontext auf einem *einzelnen* Spark (~38–49 tok/s, ~1,055 tok/s Prefill)

Kräftige Rechenzentrums-GPUs sind hier kaum relevant — das sind genau die Maschinen, auf denen sich die Qualität-pro-Bit des Formats als Passen oder Nicht-Passen zeigt.

## Ungerade Kartenanzahlen funktionieren endlich

Tensor Parallel in Standard-vLLM verlangt, dass die Head-Anzahlen des Modells glatt durch die GPU-Anzahl teilbar sind, und `--tensor-parallel-size 3` wird bei vielen Modellen nicht unterstützt. Die flexiblen Tensor- und Expert-Parallel-Splits von ExLlamaV3 haben ungerade Setups von Tag eins beherrscht (platzierung pro Ebene und pro Expert mit Parallelismus-Limits pro Ebene), und SparkInfer erbt diese Flexibilität mit dem vLLM-Scheduler obendrauf.

Unser 3-GPU-Box (5090 + zwei PRO 4000 — ja, wirklich) läuft rund. Es gibt öffentliche Logs von **GLM-5.2 (753B), serviert mit TP=3 über drei DGX Sparks** bei 15–16 tok/s Decode mit 215K Kontext — eine Modellgröße, die bei jeder bezahlbaren Konfiguration mit gerader Kartenanzahl schlicht außer Reichweite ist. Gemischte Kartengrößen funktionieren ebenfalls, denn die rank-geschnittenen EXL3-Checkpoints scheren sich nicht um einheitliches VRAM; man parallelisiert Experts und Kanäle, nicht Speicherpools.

## Die Model Cards von turboderp sind einen Klick wert

Auf dem [Hugging-Face-Account](https://huggingface.co/turboderp) von turboderp liegen inzwischen **148 Modelle**, mit einer gepflegten [EXL3-Modellkollektion](https://hf.co/collections/turboderp/exl3-models). Die Cards dort sind ungewöhnlich gut: Jede dokumentiert bpw-Varianten, KV-Cache-Optionen und welche Runtime sie tatsächlich getestet hat. Aktuelle Highlights:

| Modell | Warum interessant |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | Das Gemeinschafts-Arbeitspferd (~574 Downloads). Bei 4.15 bpw turbo-getrieben durch DFlash-Speculative-Decoding — 177+ tok/s auf Coding-Traces, einzelne PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 Experts bei ~3 bpw. Passt auf einen DGX Spark; die Card enthält die Spark-Profile. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | Das kleine Denkmodell, richtig gemacht — das, was wir auf WebBrains lokalem Pfad für günstige agentische Aufgaben laufen. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Geschwistermodell des obigen, mehr Kapazität pro VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | OpenAIs offenes MoE, ~3 bpw; 120B im zweistelligen GB-Bereich. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | Gleiche Gewichtsklasse, andere Kompromisse; gut für Rigs mit 3×24GB. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / assistant-Variante | brandneu (Stunden alt) — das 30B-Creative-Modell in nativem EXL3. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Coder-spezialisiert; hervorragende Coding-Qualität bei ~2.5–3 bpw pro GB. |

## So fährt man es tatsächlich

- **Einzelner Nutzer, eine GPU:** Bleib bei ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — installieren, auf ein Modellverzeichnis zeigen, fertig.
- **Serving / mehrere Nutzer / mehrere GPUs:** Nutze den SparkInfer-vLLM-Fork. Rechne mit einem Source-Build (CUDA 13.x für Blackwell), dann `--quantization exl3`, setze `--tensor-parallel-size` auf deine Kartenanzahl (ungerade geht), ergänze auf Workstations `--kv-cache-dtype fp8` oder NVFP4 auf GB10.
- **DGX Spark:** Folge einem gepinnten Rezept (z. B. dem [DeepSeek-V4-Flash + SparkInfer-Rezept](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — der Attention-Pfad von sm_121 und das EXL3-Laden sind verdrahtet, und die KV-Cache-Einstellungen sind hier wichtiger als auf x86.

## Fazit

GGUF ist weiterhin die sichere Standardwahl, wenn du CPU-/Apple-/AMD-Portabilität brauchst, und NVFP4 hat seinen Platz auf Rechenzentrums-Blackwell. Aber wenn dir die Maschine gehört, die Karten von NVIDIA sind und dir **Qualität pro Bit pro Dollar** wichtig ist, dann ist EXL3 das Format und Blackwell lite + SparkInfer der Stack der Stunde. ~3x gegenüber ExLlamaV3 auf denselben Dateien, echtes Serving bei Nebenlast, ungerade Kartenanzahlen willkommen und eine First-Party-Bibliothek bereits konvertierter Modelle. Das ist das beste lokale KI-Setup, das ich heute kenne.

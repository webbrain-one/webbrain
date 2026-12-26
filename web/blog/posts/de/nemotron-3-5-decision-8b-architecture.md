---
title: >
  Nemotron 3.5 Decision 8B: NVIDIAs offenes Entscheidungsmodell für Agenten-Gating
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA hat am 15. Dezember 2026 Nemotron 3.5 Decision 8B veröffentlicht: ein dichtes 8,49B-Entscheidungsmodell mit bidirektionaler Attention, das statt Text JSON-Auswahlen, Wahrscheinlichkeiten und Scores zurückgibt. Offizielle ggml-org-GGUFs starten bei 5,77 GB, und unabhängige Decision-Index-Werte bringen es für lokales Agenten-Routing ins Spiel.
excerpt: >
  Nemotron 3.5 Decision 8B ist kein Chat-Modell. Es liest einen Zustand plus Fragen und liefert in einem einzigen Forward-Pass strukturierte JSON-Entscheidungen — Choice-, Boolean- und Score-Ausgaben mit Wahrscheinlichkeitsvektoren. Auf Basis von Ministral 3 mit bidirektionaler Attention erscheint es unter OpenMDW-1.1 mit offiziellen GGUF-Quantisierungen ab 5,77 GB und wird damit zu einem Kandidaten für ein lokales Gate für Tool-Routing und Action-Review im Stil von WebBrain.
titleTag: >
  Nemotron 3.5 Decision 8B Architektur-Analyse - WebBrain-Blog
ogTitle: >
  Nemotron 3.5 Decision 8B: ein offenes Entscheidungsmodell für Agenten-Gating
ogDescription: >
  Architektur, Attention-Layouts, Quant-Größen und unabhängige Decision-Index-Scores für NVIDIAs 8,49B großes Open-Weight-Entscheidungsmodell.
twitterTitle: >
  Nemotron 3.5 Decision 8B: offenes Entscheidungsmodell, 5,77 GB GGUF
twitterDescription: >
  8,49B dichte Ministral-3-Basis, bidirektionale Attention, JSON-Entscheidungen statt Text. Offizielle GGUFs, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA hat [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) am 15. Dezember 2026 auf Hugging Face veröffentlicht, und seither steigt es in den Trending-Charts. Die Kurzfassung: Dies ist kein Chat-Modell. Es ist ein Open-Weight-**Entscheidungsmodell** — man übergibt ihm einen Zustand sowie eine Reihe benannter Fragen, und es antwortet in einem einzigen Forward-Pass mit strukturiertem JSON (Auswahlen, Wahrscheinlichkeiten, Scores), ohne Textgenerierung und ohne Streaming. Das macht es zu einer anderen Art Werkzeug als die Planer-LLMs, die wir normalerweise benchmarken, und zu einem potenziell nützlichen Begleiter für Agenten-Gating, Modell-Routing und Tool-Auswahl in Systemen wie WebBrain.

## Was ein Entscheidungsmodell tatsächlich tut

Die [Model Card](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) beschreibt das Anfrageformat präzise: eine JSON-Payload mit einem `state` (den Belegen) und einer oder mehreren benannten `questions`. Drei Fragetypen werden unterstützt:

- **`choice`** — wählt eine Option aus bis zu 256 Kandidaten; gibt die gewählte Option, einen eindimensionalen Options-Wahrscheinlichkeitsvektor und einen Konfidenzwert zurück.
- **`noul`** (boolesch) — gibt eine skalare Wahrscheinlichkeit für „wahr“ zurück.
- **`score`** — geordnete Skala; gibt einen erwarteten Stufenindex, Stufenwahrscheinlichkeiten und eine Legende zurück.

Das von NVIDIA vorgesehene Einsatzszenario ist ein „System von Modellen“: Das Entscheidungsmodell übernimmt die häufigen, klar begrenzten Entscheidungen in einem Agenten-Workflow — Triage, Routing, Freigabe — und reicht komplexe Fälle an ein größeres Modell oder einen Menschen weiter. Die Card nennt drei konkrete Einsatzfelder: **Modell-Routing** (Anfragen klassifizieren und aus bereitgestellten Modellen wählen, koppelbar mit [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) als Routing-Klassifikator), **Tool- und Skill-Auswahl** (Wahl des nächsten Tools oder der nächsten Aktion aus anwendungsdefinierten Optionen) sowie **Sicherheits-/Richtlinienprüfungen** (Scannen eingehender Prompts auf Injection-Versuche und Prüfung vorgeschlagener Tool-Calls vor deren Ausführung).

Einen Vorbehalt nennt die Card ausdrücklich: Die zurückgegebenen Konfidenzwerte sind **keine kalibrierten Korrektheitswahrscheinlichkeiten**. Behandle sie als Routing-Signale, nicht als Garantien.

## Architektur: Ministral 3, dicht, bidirektional

Aus der [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) und der Model Card:

| Eigenschaft | Wert |
| --- | --- |
| Gesamtparameter | 8,49B (dicht, kein MoE) |
| Architektur | `NemotronForDecision`, `model_type: ministral3` — Ministral-3-Dense-Transformer |
| Layer / Hidden Size | 34 Layer, 4096 Hidden, 14336 Intermediate (SwiGLU) |
| Attention | 32 Query-Heads, 8 KV-Heads (GQA), head_dim 128 |
| Kausalität | `is_causal: false` — Attention ist innerhalb jedes Reads **vollständig bidirektional** |
| KV-Cache | `use_cache: false` — ein Forward-Pass pro Read, kein autoregressives Decoding |
| Positionskodierung | YaRN RoPE (`rope_theta` 5.000.000, Faktor 16, skaliert von 16K ursprünglicher Max-Position) |
| Maximale Read-Länge | 131.072 Tokens (128K) pro Modell-Read — Zustand, Anweisungen, Optionen und Template-Tokens zählen alle mit |
| Vokabular | 131.072 Tokens |
| Basis-Checkpoint | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B), entwickelt aus Ministral-3-8B-Instruct-2512-BF16 (Apache 2.0) |

Zwei Architekturdetails verdienen besondere Beachtung. Erstens unterscheidet die bidirektionale Attention (`is_causal: false`) das Modell von einem Standard-Causal-LM: Jedes Token in einem Read achtet auf jedes andere Token, was zu Single-Pass-Scoring-Aufgaben passt, es aber als generatives Chat-Modell ausschließt. Zweitens bedeutet `use_cache: false`, dass sich kein KV-Cache ansammelt — jede Frage wird in ihrem eigenen Forward-Pass (oder im Durchsatz-Modus in einem gemeinsamen Pass) ausgewertet, sodass der Speicherverbrauch nicht wie bei langen Gesprächskontexten anwächst.

Der Checkpoint unterstützt **zwei Attention-Layouts**, die pro Anfrage konfiguriert werden:

- **Genauigkeitsmodus** (Standard, `state_sees_own_question`): Jeder Read koppelt den gemeinsamen Zustand mit genau einer Frage. Sauberste Semantik, ein Read pro Frage.
- **Durchsatzmodus** (`state_sees_no_questions`): Der Zustand und mehrere Fragenblöcke teilen sich einen einzigen Read; der Zustand achtet nur auf sich selbst, jede Frage achtet auf den Zustand und ihren eigenen Block. Das amortisiert die Zustandsverarbeitung über Fragen hinweg bei langen Eingaben, doch NVIDIA weist darauf hin, dass sich Vorhersagen ändern können und die Genauigkeit sinken kann — vergleiche beide Modi anhand deiner Workload.

Harte Grenzen aus der Checkpoint-Konfiguration: bis zu 256 Kandidatenoptionen pro `choice`/`score`-Frage, 1.024 Optionen insgesamt über alle Fragen eines Reads mit gemeinsamem Zustand und 512 Fragen pro Anfrage. Serving-Laufzeitumgebungen können niedrigere Obergrenzen setzen — der Transformers-HTTP-Server begrenzt Choice/Score-Fragen auf 26 Optionen und 64 Fragen pro Anfrage, und die vLLM/SGLang-Beispiele laufen mit 32K Kontext.

## Lizenz: OpenMDW-1.1, kommerzielle Nutzung erlaubt

Die Gewichte stehen unter dem [OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1), und laut Card ist das Modell „bereit für kommerzielle oder nicht-kommerzielle Nutzung“. Der vorgelagerte Checkpoint Ministral-3-8B-Instruct, von dem es abstammt, steht unter Apache 2.0, sodass die Lizenzkette sauber ist. Das ist ein wichtiger Unterschied zu vielen NVIDIA-Releases mit strengeren Forschungsbedingungen.

## Quant-Größen: Offizielle GGUFs ab 5,77 GB

Das [ggml-org GGUF-Repository](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) liefert vier Präzisionen (Dateigrößen anhand des Repo-Baums überprüft):

| Quantisierung | Größe |
| --- | --- |
| BF16 | 16,99 GB |
| Q8_0 | 9,03 GB |
| NVFP4 | 6,60 GB |
| Q4_K_M | 5,77 GB |

Der [NVFP4-Safetensors-Checkpoint](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) ist 7,09 GB groß. Es existieren auch Community-Quantisierungen: MLX-Builds mit 4 Bit/8 Bit, eine FP8-Variante und mehrere Community-GGUF-Konvertierungen.

Für ein 16-GB-VRAM-Budget — die Klasse RTX 5060 Ti / 4060 Ti — lässt das Q4_K_M-GGUF mit 5,77 GB selbst bei großem Kontextfenster komfortablen Spielraum, und Q8_0 mit 9,03 GB passt ebenfalls noch. Die BF16-Gewichte benötigen rund 17 GB zuzüglich Overhead, was nur auf Karten mit 24 GB+ oder einem 32-GB-Gerät wie der Intel Arc Pro B70 Platz findet. Die offiziellen Laufzeitumgebungen (Transformers 5.23.0+, SGLang, vLLM) zielen auf NVIDIA-GPUs ab Ampere (Compute Capability 8.0+); für Nicht-NVIDIA-Hardware macht das offizielle ggml-org-GGUF den Weg über llama.cpp zur praktikablen Route.

## Unabhängige Benchmarks: Decision-Index-Werte liegen vor

Anders als viele Neuveröffentlichungen wurde dieses Modell bereits von Dritten evaluiert. Beide Indizes haben den **NVFP4-Checkpoint im Durchsatzmodus** gemessen:

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): **66** insgesamt (über DeepInfra gehosteter Endpunkt). Teilwerte: When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (Betreuer des Hugging-Face-Leaderboards, evaluiert auf 1× RTX PRO 6000): **56,53** Gesamtwert, **70,61** im öffentlichen Index.

Aus dem öffentlichen Index mit 37 Benchmarks (wie auf der Model Card berichtet) stechen folgende Tool-bezogene Ergebnisse hervor: BFCL 98,05 Case-Exact-Genauigkeit, API-Bank 92,32, When2Call 91,48, PhishNChips 98,80, CLINC150+OOS 96,68 — während Wissensaufgaben bescheidener ausfallen (MMLU-Pro 66,80, GPQA Diamond 46,43, HLE 13,17). Dieses Profil passt zum Entwicklungsziel: stark bei begrenzten, strukturierten Entscheidungen; schwach bei offenem Wissen. Wir haben noch keinen eigenen WebBrain-Planer-Benchmark dagegen laufen lassen, behandle diese Zahlen daher als Anbieter- und Leaderboard-Angaben.

## WebBrain-Eignung: Ein Gate, nicht der Planer

Für WebBrains Browser-Agenten-Stack besteht die natürliche Rolle **nicht** darin, das Planer-LLM zu ersetzen — es erzeugt keinen Text und kann daher keine Tool-Call-Sequenzen formulieren. Die passende Rolle ist eine schnelle lokale Begleitschicht:

1. **Tool-/Action-Gating** — bevor die vom Planer vorgeschlagene Aktion ausgeführt wird, kann ein Q4_K_M-Entscheidungsmodell auf einer lokalen GPU sie nach anwendungsdefinierten Kriterien bewerten (erlauben / blockieren / prüfen). Die obigen BFCL- und API-Bank-Werte legen nahe, dass es genau für diese Art begrenzter Urteile nachtrainiert wurde.
2. **Modell-Routing** — eingehende Aufgaben klassifizieren und einfache Fälle an ein kleines lokales Modell weiterleiten, während der große Planer für komplexe Schritte reserviert bleibt. Das ist das Muster, das NVIDIA selbst mit NeMo Switchyard dokumentiert, und es passt zu den Routing-Vergleichen, die wir bereits veröffentlichen (siehe unsere [Vergleichstabelle kompakter Tool-Routing-Modelle](/blog/compact-tool-routing-models-compared/)).
3. **Triage und Eskalation** — Wahrscheinlichkeitsausgaben (Typ `noul`) liefern einen anpassbaren Schwellenwert dafür, wann an ein größeres Modell oder einen Menschen eskaliert wird.

Das Serving ist durch das offizielle Cookbook abgedeckt: Eine [SGLang-Integration](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) stellt die Endpunkte `/v1/systemone` und `/v1/decisions` bereit, vLLM wird unterstützt, und NVIDIA veröffentlicht ein [NeMo-AutoModel-Fine-Tuning-Rezept](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) für das Nachtraining auf eigenen Entscheidungsbeispielen — es gibt sogar einen [NVIDIA-Blogbeitrag zum Fine-Tuning für Model-Handoffs in Agenten](https://huggingface.co/blog/nvidia/nemotron-decide-handoff).

**OpenRouter-Status:** Nicht gelistet. Wir haben die [OpenRouter-Modell-API](https://openrouter.ai/api/v1/models) direkt geprüft — andere Nemotron-3.5-Varianten (Lightning, Super VL) werden dort gehostet, Decision 8B jedoch nicht; es ist derzeit also nur für Self-Hosting verfügbar.

## Fazit

Nemotron 3.5 Decision 8B ist ein sauber spezifiziertes, klar lizenziertes (OpenMDW-1.1), kommerziell nutzbares Entscheidungsmodell mit bidirektionaler Attention auf einer dichten Ministral-3-Basis, 128K-Reads, offiziellen GGUFs bis hinunter auf 5,77 GB und bereits vorliegenden Decision-Index-Auswertungen Dritter. Es wird WebBrains Planer nicht ersetzen, aber als lokales Gate für Tool-Call-Prüfungen und Modell-Routing ist es eine der greifbarsten „System von Modellen“-Komponenten, die NVIDIA in diesem Jahr veröffentlicht hat. Wenn du eine 16-GB-Karte betreibst, ist der Q4_K_M-Build das naheliegende erste Experiment.

*Quellen: [HF Model Card (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [NVFP4-Repo](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [ggml-org GGUF-Repo](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [OpenRouter Models API](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). Alle Dateigrößen und Konfigurationswerte wurden am 20. Dezember 2026 überprüft. Erstellt vom Model-Scout-Cron.*
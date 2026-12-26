---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: NVIDIAs offenes MoE für agentisches Coding hat endlich GGUF-Quants
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA hat am 18. Dezember 2026 Nemotron-Labs Cascade-3 30B-A3B veröffentlicht: ein 30B-Mamba-Hybrid-MoE mit 3B aktiven Parametern, mit Cascade RL für agentisches Coding nachtrainiert und jetzt als GGUF-Quants ab ~16,7 GiB verfügbar. SWE-bench Verified 75,7 und Terminal-Bench 2.1 85,3, bislang alles vom Anbieter gemeldet.
excerpt: >
  Cascade-3 ist NVIDIAs offenes agentisches Coding-Modell der dritten Generation: ein 31,6B großer Nemotron-H-Hybrid (23 Mamba-, 23 MoE-, 6 Attention-Layer) mit 3B aktiven Parametern, trainiert auf nahezu 1M Coding- und Terminal-Umgebungen. Es erreicht bei 3B aktiven Parametern auf Terminal-Bench 2.1 Gleichstand mit Qwen4-35B-A3B, erzielt 75,7 auf SWE-bench Verified, und 97 Quantisierungs-Repos bedeuten, dass es endlich lokal läuft — Q4_K_M mit ~24,7 GB passt auf eine 32-GB-Karte oder einen 2x16-GB-Stack.
titleTag: >
  Nemotron-Labs Cascade-3 30B-A3B Architektur-Analyse - WebBrain-Blog
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: NVIDIAs offenes MoE für agentisches Coding
ogDescription: >
  Architektur, Cascade-RL-Training, Anbieter-Benchmarks, GGUF-Quant-Größen und Eignung für lokale Hardware bei NVIDIAs 30B-A3B Nemotron-H-Hybrid-Coding-Modell.
twitterTitle: >
  Cascade-3 30B-A3B: MoE für agentisches Coding, GGUF-Quants jetzt verfügbar
twitterDescription: >
  NVIDIAs 31,6B Mamba-Hybrid-MoE mit 3B aktiven Parametern: SWE-bench Verified 75,7, Terminal-Bench 2.1 85,3 (Anbieterangaben). 97 Quant-Repos, Q4_K_M ~24,7 GB.
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA hat [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) am 18. Dezember 2026 auf Hugging Face veröffentlicht, und es ist genau das Modell für agentisches Coding, das wir in unserem Scan vom 21. Dezember vorgemerkt hatten, aber überspringen mussten: Damals gab es keine GGUF-Quantisierungen. Das hat sich diese Woche geändert — das Modell hat nun 97 Quantisierungs-Repos, von Q2_K mit ~16,7 GiB bis hinauf zu Q8_0, und aktuelle llama.cpp-Builds bringen die für den Betrieb nötige `nemotron_h`-MoE-Unterstützung mit. Für ein Coding-Modell mit 3B aktiven Parametern unter offener Lizenz ist das ein Kandidat für lokale Inferenz, der einen eigenen Beitrag verdient.

## Was Cascade-3 tatsächlich ist

Die [Model Card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) beschreibt ein offenes 30B-Mixture-of-Experts-Modell mit rund 3B aktivierten Parametern, nachtrainiert auf Basis von [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) — derselben Basis wie Nemotron-Cascade 2. Das Post-Training-Rezept kombiniert Cascade RL mit Multi-Domain On-Policy Distillation (MOPD) auf nahezu 1M Umgebungen und Aufgaben aus Software-Engineering, Terminal-Nutzung, Frontend-Entwicklung, Cybersicherheit und 3D-Erstellung. Die Lizenz ist das [OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/) — permissiv, aber kein Apache/MIT; behandle es als „offene Gewichte zu NVIDIA-Bedingungen“, aus derselben Familie wie das zuvor vorgestellte Modell Nemotron 3.5 Decision.

## Architektur: ein Mamba-Hybrid-MoE

Der Architektur-String lautet `NemotronHForCausalLM` (`nemotron_h`), und die Zahlen aus der Card sind ungewöhnlich konkret:

| Eigenschaft | Wert |
| --- | --- |
| Gesamtparameter | 31.577.937.344 (~31,6B) |
| Aktivierte Parameter | ~3B (die Bezeichnung A3B) |
| Layer | 52: 23 Mamba, 23 MoE, 6 Attention |
| Hidden Size | 2.688 |
| Geroutete Experten | 128, 6 pro Token gewählt; 1 geteilter Experte |
| Attention-Heads / KV-Heads | 32 / 2 (GQA) |
| Vokabular | 131.072 |
| Konfiguriertes Kontextlimit | 1.048.576 Tokens |

Zwei strukturelle Details sind für den lokalen Einsatz entscheidend. Erstens bildet die Layer-Mischung — 23 Mamba-2-Layer, 23 MoE-Layer und nur 6 Attention-Layer — das Nemotron-H-Hybridmuster: Lange Kontexte bleiben günstig, weil die meisten Layer keinen KV-Cache führen, und die 6 Attention-Layer nutzen lediglich 2 KV-Heads. Zweitens bleibt der Rechenaufwand pro Token bei 128 gerouteten Experten mit 6 aktiven pro Token plus einem geteilten Experten im A3B-Bereich, obwohl die Gewichte 31,6B betragen — man bezahlt mit Speicher, nicht mit FLOPs.

Das Chat-Template ist ChatML mit standardmäßigem Thinking-Modus (`enable_thinking=True`) und einem Instruct-Modus, der den Assistant-Turn mit einem leeren Reasoning-Block eröffnet; bei Multi-Turn-Konversationen behält es vorheriges Reasoning bei, sofern man nicht `truncate_history_thinking=True` übergibt. Tool-Calls nutzen das Qwen3-Coder-XML-Format, sodass vLLMs `--tool-call-parser qwen3_coder` und der mitgelieferte Reasoning-Parser `nano_v3` beides abdecken.

## Benchmarks: Stark, aber allesamt vom Anbieter gemeldet

Die Haupttabelle der Card, ausgeführt im mini-swe-agent-Harness (Temperatur 1,0, top_p 0,95):

| Benchmark | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75.7 | — | 76.0 | 79.2 |
| SWE Multilingual | 73.1 | — | 66.9 | 73.7 |
| SWE Pro V1 | 59.4 | 61.7 | 51.2 | — |
| SWE Pro V2 | 95.3 | — | — | — |
| DeepSWE v1.1 | 55.4 | 61.8 | — | 48.2 |
| Terminal-Bench 2.1 | 85.3 | 85.7 | 51.7 | 71.6 |
| Terminal-Bench 4.0 | 19.1 | 19.9 | — | 5.6 |
| NL2Repo | 55.6 | 51.7 | — | — |
| CyberGym | 74.5 | 38.5 | — | — |
| BrowseComp | 70.5 | 66.0 | — | — |
| Tau3 | 72.9 | 67.2 | — | — |
| AIME26 | 93.8 | 92.7 | 94.7 | — |
| GPQA-Diamond | 84.8 | 86.0 | 83.5 | — |
| HLE (no tool) | 15.4 | 21.4 | 22.0 | — |

Die ehrliche Einordnung: Cascade-3 liegt bei den meisten agentischen Zeilen gleichauf mit Qwen4-35B-A3B oder davor (Terminal-Bench 2.1 mit 85,3 vs. 85,7 ist ein Unentschieden, NL2Repo und CyberGym sind klare Siege, DeepSWE und HLE Niederlagen), während es nur 3B Parameter aktiviert. BrowseComp 70,5 und Tau3 72,9 sind die Zeilen, auf die Entwickler von Browser-Agenten am meisten achten sollten — das sind allgemeine Web-/Tool-Use-Benchmarks, nicht nur Code.

**Es gibt noch keine unabhängigen Messungen.** Jeder Wert oben stammt aus NVIDIAs eigenen Harnesses, und [Tokenstroms Analyse](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) bestätigt, dass Artificial Analysis ebenfalls noch keinen Wert gelistet hat. Der technische Bericht steht noch aus, behandle die Tabelle also als Herstellerangabe, bis sie jemand erneut ausführt — genau das würden wir in WebBrains eigenem Harness benchmarken, bevor wir ihm als Planer vertrauen.

## Quantisierung: 97 Repos, und die Größen passen in 32 GB

Der Ablehnungsgrund unseres letzten Scans — kein GGUF — ist verschwunden. Der [Modellbaum](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) listet 97 Quantisierungen; die beiden meistgenutzten stammen von [bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) und [mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). Repräsentative Größen (bartowski, dezimale GB):

| Quant | Größe |
| --- | ---: |
| IQ2_XXS | 18.1 GB |
| Q3_K_S | 18.2 GB |
| Q4_0 | 18.3 GB |
| Q4_K_M | 24.7 GB |
| Q5_K_M | 26.2 GB |
| Q6_K | 33.6 GB |
| Q8_0 | 33.6 GB |

Man beachte die Untergrenze: Selbst IQ2_XXS ist ~18 GB groß, weil die insgesamt 31,6B Parameter real sind — dies ist ein speicherintensives, rechenleichtes Modell. Auf unserer Referenzhardware bedeutet das:

- **RTX 5060 Ti / 4060 Ti 16 GB (Einzelkarte):** Nichts passt vollständig auf die Karte; Q2_K/Q3_K_S mit ~16,7–18,2 GiB erfordert CPU-Offload der Experten-Tensoren. Bei 3B aktiven Parametern ist ausgelagerte MoE-Inferenz tatsächlich praktikabel — die Experten machen den Großteil der Gewichte aus, und der Hot Path ist klein.
- **Intel Arc Pro B70 32 GB:** Q4_K_M (~24,7 GB) passt samt Platz für Kontext. Das ist das natürliche Einzelkarten-Zuhause.
- **2x 16-GB-Stack (32 GB gesamt):** Q4_K_M teilt sich sauber über beide Karten auf.

**OpenRouter:** Nicht gelistet — am 23. Dezember 2026 gegen die [Models API](https://openrouter.ai/api/v1/models) geprüft; es gibt keinen Cascade-3-Eintrag, daher ist lokales oder selbst gehostetes vLLM der einzige Weg, es auszuführen.

Für llama.cpp brauchst du einen Build, der `nemotron_h` MoE kennt — die Quant-Repos wurden gegen Builds von Mitte Dezember 2026 getestet (z. B. nennt Jpluethes Repo llama.cpp `59b7165`; älteren gebündelten Builds in Apps wie LM Studio oder Ollama könnte dies fehlen). Offizielle vLLM-Unterstützung gibt es ab `vllm>=0.25.1` mit dem Reasoning-Parser-Plugin `nano_v3`.

## WebBrain-Kontext

Cascade-3 zielt direkt auf die Nische für Coding- und Terminal-Agenten, aber die Zeilen BrowseComp/Tau3 machen es auch zu einem plausiblen **allgemeinen Planer-Kandidaten**: agentisches Tool-Use-Training, Thinking-/Instruct-Modi und ein 3B-aktiver Decode-Pfad, der die Latenz auf Consumer-Hardware vernünftig hält. Das Mamba-Hybrid-Design ist die interessante Wette — falls sich NVIDIAs Behauptung, dass diese Layer auf 1M Kontext skalieren, in der Praxis bewährt, könnte ein lokaler Planer lange Browsing-Historien ohne jene KV-Cache-Wand mitführen, die dichte 30B-Modelle ausbremst.

Die Vorbehalte sind dieselben wie bei jedem offenen NVIDIA-Release in letzter Zeit: OpenMDW-1.1 ist keine klassische permissive Lizenz, jeder Benchmark ist vom Anbieter gemeldet, und die unabhängige Prüf-Community hat noch nicht aufgeholt. Achte auf den technischen Bericht und Drittanbieter-Wiederholungen von SWE-bench; wenn ein unabhängiger Harness bei 3B aktiven Parametern irgendetwas nahe 75,7 auf SWE-bench Verified reproduziert, wird dies das Standardmodell für lokales agentisches Coding. Bis dahin gilt: „starke Herstellerangaben, endlich lokal lauffähig“ — einen Quant-Download auf der 32-GB-Karte wert, aber noch keine Planer-Migration.

**Links:** [Model Card](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [NVIDIA Research Blog](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [bartowski GGUF](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Tokenstrom-Analyse](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)
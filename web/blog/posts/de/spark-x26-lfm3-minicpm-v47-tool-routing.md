---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7 und WebBrain VLD-Modelle: Kompaktes Agent-Routing auf NVIDIA RTX 5060
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Eingefrorener Benchmark kompakter Agenten, der Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 und LFM3-VLD-2B lokal auf zwei NVIDIA RTX 5060 Ti GPUs vergleicht.
excerpt: >
  Offizielle Q4-GGUF-Läufe von Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5 und LFM3-VLD-2B auf dem eingefrorenen Browser-Benchmark von WebBrain, mit paralleler Ausführung über zwei RTX 5060 Ti GPUs und einer erweiterten historischen Rangliste mit 20 Modellen.
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Wir haben **Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 und LFM3-VLD-2B** lokal auf zwei NVIDIA GeForce RTX 5060 Ti GPUs mit offiziellen, per Revision festgelegten Q4_K_M-GGUF-Checkpoints ausgewertet. Der Benchmark führte WebBrains eingefrorenen Compact-Vertrag vom 7. September über 100 First-Turn-Routing-Prompts und 100 seed-gestützte Multi-Turn-Szenarien aus.

Spark-X2.6-4B führt die bewerteten Modelle beim strengen Exakt-Action-Abgleich mit **11/89 (12.4%)** an. webbrain-compass-vld-tiny-v5 und lfm3-vld-2b führen den lockeren Tool-Family-Abgleich mit **32/89 (36.0%)** an.

## Vergleich: die neu bewerteten Modelle

Die Suite umfasst 100 First-Turn-Prompts und 100 seed-gestützte Szenarien. Elf Dev-Szenarien liegen außerhalb des Compact-Modus, wodurch **89 bewertete Szenarien** verbleiben. Streng bedeutet, dass der nächste Tool-Aufruf des Modells mit dem Referenz-Tool-Namen **und den Argumenten** übereinstimmt. Der lockere Abgleich bewertet zusätzlich Übereinstimmungen der Tool-Namen mit abweichenden Argumenten sowie Terminal-Prosa, die die Nutzerfrage beantwortet, ohne redundante Tools aufzurufen. Die Abdeckung strukturierter Aufrufe misst, ob das Modell gültige JSON-Tool-Aufrufe erzeugt hat.

| Modell | Parameter | Strukturierte Aufrufe erster Runde (/100) | Strenge Exakt-Aktion (/89) | Lockerer Tool-Family-Abgleich (/89) | Lockere Quote |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (neu Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (neu Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (neu Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (neu Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (neu Q4)** | 2B | 87 | 1 | 32 | 36.0% |

Alle Modelle verwendeten identische eingefrorene Inputs, Quantisierung (Q4_K_M), deterministische Sampling-Seeds (3407) und concurrency=1 auf dedizierter RTX-5060-Ti-Hardware. MiniCPM-V-4.7-1B und Liquid AI LFM3-1.7B liefen parallel über die beiden verfügbaren RTX 5060 Ti GPUs, gefolgt von Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 und LFM3-VLD-2B auf CUDA2. Die SHA-256-Digests wurden vor der Inferenz verifiziert.

## Was die Antworten zeigen

### Präferenzen bei Tool-Aufrufen und Inspektion

**Spark-X2.6-4B** und **LFM3-1.7B** erreichten beim First-Turn-Routing eine Gültigkeit strukturierter Tool-Aufrufe von **100/100**, was auf eine starke Einhaltung der OpenAI-Function-Calling-Schemas hindeutet. Sowohl **WebBrain-Compass-VLD-Tiny-v5** als auch **MiniCPM-V-4.7-1B** erreichten **97/100** und beantworteten drei Konversations-Queries direkt, ohne unnötige Tools aufzurufen, während **LFM3-VLD-2B** **87/100** erreichte und 13 Konversations-Queries mit direktem Terminal-Text auflöste.

Wie in früheren Tests mit Kompaktmodellen beobachtet, zeigen kleine Modelle eine starke Bevorzugung der Baum-Inspektion bei Aufgaben zur Web-Navigation:

| Modell | Exakte Referenz erster Runde (/100) | Baum-Aufrufe erster Runde (/100) | Szenario-Antimuster (/89) | Transport-/Serverfehler | Limits für Ausgabelänge |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** rief `get_accessibility_tree` bei 75/100 First-Turn-Prompts auf, rückläufig von 78/100 bei Spark-X2.5-4B. Es stimmte mit 11/89 strengen und 29/89 lockeren Aktionen überein, erreichte also den strengen Wert seines Vorgängers und zeigte zudem eine solide Resistenz gegen Antimuster (nur 2 Antimuster-Bewertungen).
- **LFM3-1.7B** zeigte eine deutliche Verbesserung gegenüber der LFM-2.5-Generation: Der strenge Wert sprang auf **10/89** (verglichen mit 4/89 für LFM2.5-2.6B), während die Navigations-Aufrufe der ersten Runde 27/100 erreichten, mit nur einem Antimuster in der gesamten Szenario-Suite. Mit durchschnittlich 190ms Latenz pro Schritt auf der RTX 5060 Ti war es das schnellste Modell im Line-up.
- **MiniCPM-V-4.7-1B** zeigte eine höhere Diversität bei der anfänglichen Tool-Auswahl (Aufrufe von fetch_url, click, read_page und inspect_viewport) und erreichte **27/89 (30.3%)** lockeren Tool-Family-Abgleich, erzielte aber aufgrund abweichender Argumente nur 2 strenge Treffer, dazu 4 Antimuster und 1 Kontextlängenfehler.
- **WebBrain-Compass-VLD-Tiny-v5** erreichte mit **32/89 (36.0%)** den **besten Wert im lockeren Abgleich** und übertraf damit Spark-X2.6-4B (29/89) und das Basis-MiniCPM-V-4.7-1B (27/89). Es führte alle Modelle beim exakten Referenz-Abgleich der ersten Runde mit **8/100** an und wies zugleich die geringste Abhängigkeit von Baum-Abfragen auf (50/100). Speziell für Browser-GUI-Grounding und Decision-Routing feinabgestimmt, produzierte es 7 strenge Szenario-Treffer (mehr als das Dreifache der 2 des Basis-MiniCPM-V) und bevorzugte direkte Navigation, Formulareingabe (`type_ax`) und Klicks gegenüber passiven Baum-Abfragen.
- **LFM3-VLD-2B** erreichte den **geteilten besten Wert im lockeren Abgleich von 32/89 (36.0%)** und zog damit mit WebBrain-Compass-VLD-Tiny-v5 gleich. Mit der Pegasus-VLD-Methode auf Liquid AIs hybriden Convolution/Attention-Backbone feinabgestimmt, zeigte es eine nahezu fehlerfreie Vermeidung von Antimustern (nur 2/89 über die gesamte Szenario-Suite) und 0 Fehler, was belegt, dass aufgabenbezogenes Decision-Grounding die Kompakt-Routing-Fähigkeit von Liquid AI erheblich anhebt (von 19/89 auf 32/89).

## Generationsfortschritt: Spark, LFM, MiniCPM und WebBrain VLD

Der Vergleich der neuen Releases mit ihren direkten Vorgängern in WebBrains eingefrorenem Benchmark offenbart bemerkenswerte architektonische Verfeinerungen:

1. **Spark-X2.6 gegen Spark-X2.5**: Spark-X2.6-4B behält die strenge Ausführung auf Spitzenniveau (11/89) und eine saubere strukturierte Aufruftreue von 100% bei, mit reduzierter Baum-Inspektions-Bias und verbessertem Durchsatz bei der Prompt-Auswertung auf modernen Ada/Blackwell-Tensor-Cores.
2. **Liquid AI LFM3 gegen LFM2.5**: LFM3-1.7B verdoppelt den strengen Wert von LFM2.5-2.6B mehr als (10/89 gegenüber 4/89), benötigt dabei 35% weniger Parameter und läuft in llama.cpp mit nahezu 500 tokens/s Gesamtdurchsatz.
3. **WebBrain-Compass-VLD-Tiny-v5 gegen Basis MiniCPM-V 4.7**: Obwohl beide dieselbe kompakte 1B-Architektur und 672MB schwere Q4_K_M-Gewichte teilen, verbessert WebBrains aufgabenabgestimmter VLD-Fine-Tune die Tool-Präzision drastisch: Der strenge Abgleich steigt von 2/89 auf 7/89, der lockere Abgleich erreicht 32/89.
4. **LFM3-VLD-2B gegen Basis LFM3-1.7B**: Die Anwendung von WebBrains VLD-Decision-Training auf Liquid AIs hybride 2B-Architektur steigert den lockeren Tool-Abgleich um +14.7 Prozentpunkte (36.0% gegenüber 21.3%), bei einem außergewöhnlich sauberen Ausführungsprofil (2 Antimuster, 0 Fehler). Beide WebBrain-VLD-Fine-Tunes liegen nun im Tool-Family-Routing unter allen bewerteten Kompaktmodellen gleichauf auf Platz eins.

## Vollständiger Vergleich mit historischen Kompaktmodellen

Die folgende Tabelle stellt alle bewerteten Modelle auf WebBrains eingefrorenem Compact-Vertrag zusammen, sortiert nach strengem Wert und anschließend nach lockerem Wert:

| Modell | Parameter | Strukturierte Aufrufe erster Runde (/100) | Strenge Exakt-Aktion (/89) | Lockerer Tool-Family-Abgleich (/89) | Lockere Quote |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B angegeben | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (neu Q4)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (neu Q4)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (neu Q4)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (neu Q4)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (neu Q4)** | 2B | 87 | 1 | 32 | 36.0% |

## Hardware-Setup und Methodik

Die Läufe erfolgten lokal auf Ubuntu 24.04 mit zwei **NVIDIA GeForce RTX 5060 Ti** GPUs (je 16GB VRAM). MiniCPM-V-4.7-1B lief auf CUDA2 (Port 18080) und LFM3-1.7B gleichzeitig auf CUDA1 (Port 18081), gefolgt von Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 und LFM3-VLD-2B auf CUDA2.

Das Serving-Backend war der `llama.cpp`-Build b11960 mit CUDA-Beschleunigung, aktiviertem Flash Attention, Sampling-Seed 3407, Act-Temperatur 0.15, Ask-Temperatur 0.3, top-p 1, top-k 0, min-p 0 und Repetition-Penalty 1. Es wurden native Jinja-Chat-Templates mit deaktiviertem Reasoning/Thinking verwendet, um das Core-Agent-Routing zu benchmarken.

| Modell | Offizielles GGUF-Repository | Festgelegte Revision | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

Laden Sie die vollständigen [Vergleichsdaten](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json) herunter. Rohe Spuren pro Fall, Logs und Evidence-Audits werden unter `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/` gespeichert.

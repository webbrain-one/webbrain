---
title: >
  Loyal 6GB: ein 27B-Ternärmodell in 6,16 GB für lokale Planer
slug: loyal-6gb-ternary-27b
sortOrder: -540
date: 2026-12-21
readTime: 6 min read
description: >
  Loyal AI hat am 16. Dezember 2026 Loyal 6GB veröffentlicht: ein 26,90B-Ternärmodell auf Basis von Qwen3.8-27B, das in eine einzige 6,16 GB große GGUF-Datei passt. Voller 262K-Kontext, Thinking und Tool-Calls — mit Anbieter-Benchmarks, die sowohl die 16-Bit-Basis als auch Ternary Bonsai 2.5 schlagen.
excerpt: >
  Loyal 6GB packt ein 27B-Modell auf Qwen3.8-Basis mit Ternärgewichten in eine einzige 6,16 GB große Datei und behält dabei das volle 262K-Kontextfenster samt Thinking und Tool-Calls bei. Vom Anbieter gemeldete Werte führen bei Befolgung von Anweisungen und Tool-Calling vor Ternary Bonsai 2.5. Der Haken: Es erfordert einen gepatchten llama.cpp-Build, und es gibt noch keine unabhängigen Benchmarks.
titleTag: >
  Loyal 6GB: ein 27B-Ternärmodell in 6,16 GB - WebBrain-Blog
ogTitle: >
  Loyal 6GB: ein 27B-Ternärmodell in 6,16 GB für lokale Planer
ogDescription: >
  Der erste Checkpoint von Loyal AI ternarisiert Qwen3.8-27B auf eine 6,16 GB große GGUF-Datei bei vollständig erhaltenem 262K-Kontext, Thinking und Tool-Calls. Anbieter-Benchmarks schlagen Bonsai 2.5; eine unabhängige Überprüfung steht noch aus.
twitterTitle: >
  Loyal 6GB: 27B-Ternärmodell in 6,16 GB
twitterDescription: >
  Loyal AI hat Qwen3.8-27B in eine 6,16 GB GGUF-Datei ternarisiert — 262K Kontext, Thinking, Tool-Calls. Anbieterwerte schlagen Bonsai 2.5; noch keine unabhängigen Benchmarks.
keywords:
  - Loyal 6GB
  - ternary quantization
  - Qwen3.8-27B
  - local LLM
  - GGUF
  - tool calling
  - planner benchmark
tags:
  - Loyal AI
  - ternary quantization
  - local LLM
  - Qwen 3.8
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Loyal AI hat [Loyal 6GB](https://huggingface.co/LoyalAI/loyal-6gb) am 16. Dezember 2026 auf Hugging Face veröffentlicht, und seither klettert es in den Trending-Charts nach oben — rund 265.000 Downloads und 650 Likes in fünf Tagen. Die Kurzfassung: ein 26,90B-Parameter-Modell auf Basis von Qwen3.8-27B, bei dem fast jedes Gewicht als `-1`, `0` oder `+1` gespeichert wird, verpackt in eine einzige 6,16 GB große GGUF-Datei — 8,7-mal kleiner als dasselbe Modell in 16 Bit (53,8 GB). Es behält das volle 262K-Kontextfenster, denkt vor der Antwort nach und ruft Tools auf, und seine vom Anbieter gemeldeten Benchmarks schlagen sowohl das 16-Bit-Basismodell als auch Ternary Bonsai 2.5 27B von Prism ML bei der Befolgung von Anweisungen und beim Tool-Calling. Für alle, die einen lokalen Planer auf einer 16-GB-GPU betreiben, ist dies der neueste Herausforderer in der Ternär-27B-Nische, die wir verfolgen.

## Was Loyal 6GB ist

Loyal 6GB ist der erste Checkpoint von [Loyal AI](https://loyal.ai/) (Modellübersicht unter loyal.ai/6gb), und die Model Card macht deutlich, dass es sich um ein laufendes Projekt handelt: „Dies ist der erste Checkpoint von Loyal 6GB. Wir trainieren ihn noch.“ Die Positionierung zielt auf lokale KI als persönlichen Assistenten — Anweisungen befolgen, die richtigen Tools aufrufen, eine Aufgabe zu Ende führen — mit dem klar formulierten Datenschutzargument: Was du fragst, bleibt auf deinem Rechner.

Drei Fähigkeiten sind für Agenten-Arbeit entscheidend, und alle drei sind in diesem einzelnen Checkpoint vorhanden:

- **Voller 262.144-Token-Kontext** — die Ternärkompression verkürzt das Kontextfenster nicht.
- **Thinking standardmäßig aktiviert** — die Reasoning-Ausgabe lässt sich pro Anfrage mit `chat_template_kwargs: {"enable_thinking": false}` deaktivieren.
- **Tool-Calls** — OpenAI-kompatibles Function-Calling über llama-server, mit einer empfohlenen Presence Penalty von 1,5 für Tool-lastige Konversationen.

## Architektur: ternäres Qwen3.8-27B

Die [Model Card](https://huggingface.co/LoyalAI/loyal-6gb) beschreibt das Modell als dichten Transformer der 27B-Klasse auf Basis von [Qwen3.8-27B](https://huggingface.co/Qwen/Qwen3.8-27B) (Apache 2.0) mit „hybrider linearer und voller Attention“. Das Ternärschema beschränkt die Decoder-Gewichte auf `{-1, 0, +1}`; die Dateitabelle der Card gibt das genaue Layout an:

| Komponente | Format | Größe |
| --- | --- | --- |
| Decoder-Gewichte | ternary (TQ1_0) | 5,13 GB |
| Output-Head | Q3_K | 0,55 GB |
| Token-Embeddings | Q2_K | 0,42 GB |
| **Gesamtdatei** | `loyal-6gb.gguf` | **6,16 GB** (6.163.839.520 Bytes) |

Das gesamte Modell — Gewichte, Tokenizer und Chat-Template — steckt in einer einzigen GGUF-Datei mit dem SHA-256 `fd6c4ab8bad7bd626b70c14fe139818b2501c54ced96130672afc01aed8ec079` (veröffentlicht in `SHA256SUMS`). Da die Gewichte allein 6,16 GB belegen, behält eine 16-GB-Karte rund 9 GB Spielraum für den KV-Cache — genug, um lange Kontexte ohne Aufteilung des Modells auszuführen. Die Card weist darauf hin, dass man es mit `--gpu-layers 0` auch rein auf der CPU betreiben kann.

## Laufzeitumgebung: Ein gepatchtes llama.cpp ist erforderlich

Das ist der wichtigste Vorbehalt für den Einsatz. Die Ternärgewichte sind in einer **rotierten Basis** gespeichert, sodass die Datei nicht mit dem Standard-llama.cpp läuft. Man muss llama.cpp beim gepinnten Commit `1f1e6cb26a478c772d8d1c1d456f62ecd1a3be6c` bauen, den Patch `runtime/llama-cpp-explicit-post.patch` aus dem Modell-Repository anwenden und den Server dann wie folgt starten:

```bash
./build/bin/llama-server \
  --model loyal-6gb.gguf \
  --ctx-size 262144 \
  --gpu-layers 99 \
  --flash-attn on \
  --jinja \
  --reasoning-format deepseek \
  --temp 1.0 --top-p 0.95 --top-k 20 --min-p 0 \
  --presence-penalty 1.5
```

Das stellt eine OpenAI-kompatible API unter `http://127.0.0.1:8080/v1` bereit. Das Sampling-Rezept stammt direkt aus der Card; die Presence Penalty verhindert, dass das Modell Namen oder Code verändert, die es exakt wiederholen muss, und kann bei Bedarf in Richtung 0 gesenkt werden.

## Benchmarks: Vom Anbieter gemeldet und stark

Alle folgenden Zahlen stammen von Loyal AI selbst aus der Model Card, neben zwei Referenzpunkten: Qwen3.8-27B in vollen 16 Bit und Prism MLs Ternary Bonsai 2.5 27B (dem anderen 27B-Ternärmodell auf derselben Basis):

| Fähigkeit | Benchmark | Qwen3.8-27B (16-bit) | Bonsai 2.5 27B | Loyal 6GB |
| --- | --- | ---: | ---: | ---: |
| Befolgung von Anweisungen | IFEval | 91.3 | 90.8 | **91.8** |
| Befolgung von Anweisungen (neue Regeln) | IFBench | 71.0 | 71.0 | **75.9** |
| Lösen von Nutzerproblemen | τ²-bench | 80.6 | 82.0 | **82.4** |
| Tool-Calling | BFCL v3 | 71.2 | 72.6 | **76.2** |
| Tools und Speicher | BFCL v4 | 70.8 | 67.2 | **75.0** |
| Aufgabenabschluss | τ³-bench | 72.8 | 73.9 | **84.2** |

Loyal 6GB führt bei diesen selbst gemeldeten Zahlen in allen sechs Zeilen, einschließlich eines Sprungs um 10,3 Punkte gegenüber Bonsai 2.5 beim Aufgabenabschluss in τ³-bench. Die Aufschlüsselung für BFCL v4: Non-live AST 84,4, Live 78,2, Irrelevanz-Erkennung 77,9, Memory 69,3 und Multi-Turn 53,0 — der Multi-Turn-Wert ist die schwächste Zelle und ein sinnvoller Punkt für eigene Tests, bevor man dem Modell lange Agenten-Sitzungen anvertraut.

## Unabhängige Benchmarks: Noch keine

Das Modell ist fünf Tage alt, daher gibt es **noch keine Benchmarks von Drittanbietern** — jeder Wert oben ist vom Anbieter gemeldet. Wir werden es durch unseren eingefrorenen Browser-Planer-Harness laufen lassen, sobald die gepatchte Laufzeitumgebung End-to-End verifiziert ist, und diesen Beitrag mit abgestimmten Ergebnissen gegen Bonsai 2.5 27B (das wir bereits in unserem 16-GB-GPU-Vergleich gemessen haben) und unsere LingLoop-Builds aktualisieren.

## OpenRouter: Nicht gelistet

Gegen die OpenRouter-Modell-API am 21. Dezember 2026 geprüft: Loyal 6GB ist **nicht auf OpenRouter gelistet**. Dies ist ein Local-First-Release — der Download ist das Produkt, und die 6,16 GB große Datei ist dafür gedacht, neben deinen anderen Apps auf deinem eigenen Rechner zu liegen.

## WebBrain-Kontext: Die Ternär-27B-Nische bekommt einen dritten Namen

Unsere Berichterstattung hat diese Nische eng verfolgt: Prism MLs Ternary Bonsai 2/2.5 27B (~6 GB, gleiche Qwen3.8-27B-Basis) wurde im [LFM 2.5 / Gemma 4 / Qwen 3.5-Vergleich](https://www.webbrain.one/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu) unsere erste Planer-Empfehlung für 16-GB-GPUs, und [OpenBonsai](https://www.webbrain.one/blog/openbonsai-open-source-ternary-quantization) hat das Ternarisierungs-Rezept als Open Source veröffentlicht. Loyal 6GB ist der dritte ernsthafte Kandidat auf demselben Basismodell, mit zwei Unterschieden, die für WebBrain zählen:

1. **Es beansprucht bessere Tool-Calling-Werte als Bonsai 2.5** (BFCL v3/v4, τ-bench) — falls unabhängige Läufe auch nur die Hälfte dieses Vorsprungs bestätigen, überholt es auf dem Papier den aktuellen Top-Planer-Kandidaten.
2. **Die Laufzeitumgebung ist der Reibungspunkt.** Bonsai läuft auf Prism MLs Laufzeitumgebung; Loyal benötigt einen gepinnten llama.cpp-Commit plus Patch. WebBrains Offline-Modell-Marktplatz müsste diesen Custom-Build ausliefern, bevor das Modell ein Drop-in-Kandidat ist — bis dahin ist es ein Modell zum „Beobachten und Benchmarken“, keine Empfehlung.

Auf der Habenseite: 6,16 GB Gewichte lassen sowohl auf einer RTX 5060 Ti 16 GB als auch auf einer RTX 4060 Ti 16 GB angenehmen Spielraum für den KV-Cache, Thinking und Tool-Calls sind von Haus aus eingebaut statt nachträglich feinabgestimmt, und Apache 2.0 hält die Lizenzkette sauber (auch die Basis Qwen3.8-27B steht unter Apache 2.0).

Das Labor legt kein langsameres Tempo vor: [Pack-of-Pups](https://huggingface.co/LoyalAI/Pack-of-Pups), ein Fine-Tune von Qwen4-35B-A3B unter Apache 2.0, erschien einen Tag nach Loyal 6GB und trendet bereits. Beachtenswert — doch Loyal 6GB ist das Modell, das die Diskussion rund um 16-GB-GPU-Planer verändert.

## Vorbehalte

- **Erster Checkpoint, noch im Training** — die Card sagt das ausdrücklich; man sollte damit rechnen, dass sich die Zahlen noch bewegen.
- **Nur Anbieter-Benchmarks** — bisher nichts Unabhängiges; betrachte die Tabelle als Herstellerangabe, bis wir sie selbst gemessen haben.
- **Gepatchtes llama.cpp erforderlich** — noch keine Unterstützung durch Standard-Laufzeitumgebungen; das blockiert den Drop-in-Einsatz in den meisten lokalen Stacks.
- **Multi-Turn-Tool-Calling (53,0 auf BFCL v4)** ist der schwächste Punkt in den eigenen Zahlen der Card.
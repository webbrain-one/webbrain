---
title: Spark X2.5 vs. MiniCPM5: drei kompakte Browser-Tool-Modelle im Test
slug: spark-minicpm-compact-tool-routing
sortOrder: -301
date: 2026-09-26
readTime: 6 min read
description: RTX-5090-Tests von Spark-X2.5-4B, MiniCPM5-2B und Spark-X2.5-1.7B, gefolgt von einem vollständigen Compact-Vergleich mit 15 Modellen.
excerpt: Drei neue offizielle Q4-GGUF-Läufe auf denselben gespeicherten Compact-Eingaben, mit strikter Action-Übereinstimmung, lockeren Tool-Family-Werten und der vollständigen historischen Tabelle.
keywords:
  - Spark-X2.5
  - MiniCPM5-2B
  - browser agent benchmark
  - tool calling
  - RTX 5090
tags:
  - Spark-X2.5
  - MiniCPM5-2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Wir ließen **Spark-X2.5-4B, MiniCPM5-2B und Spark-X2.5-1.7B** lokal auf einer RTX 5090 mit offiziellen Q4_K_M-GGUF-Dateien laufen. Spark-X2.5-4B führt das Trio bei der strikten Übereinstimmung der nächsten Aktion mit **11/89**. Spark-X2.5-1.7B führt bei der lockereren Tool-Family-Messung mit **37/89 (41.6%)**.

## Vergleich 1: die drei neuen Läufe

Die Suite umfasst 100 Prompts der ersten Runde und 100 seeded Szenarien. Elf Dev-Szenarien liegen außerhalb des Compact-Modus, wodurch **89 bewertete Szenarien** verbleiben. Streng bedeutet, dass Referenz-Tool-Name **und Argumente** übereinstimmen. Locker zählt zusätzlich reine Namensübereinstimmungen und Terminalprosa, das als erwartete Tool-Family angerechnet wird. Die Abdeckung strukturierter Aufrufe misst das Ausgabeformat; keine dieser Spalten misst abgeschlossene Browser-Aufgaben.

| Modell | Parameter | Strukturierte Aufrufe erste Runde (/100) | Strikte exakte Aktion (/89) | Lockere Tool-Family-Übereinstimmung (/89) | Lockerer Anteil |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.5-4B (neues Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| **MiniCPM5-2B (neues Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| **Spark-X2.5-1.7B (neues Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |

Alle drei nutzten dieselben gespeicherten Eingaben, dasselbe Backend, dieselbe Quantisierung, Kontextgröße und Sampling-Einstellungen, und es wurde jeweils nur eine Anfrage gleichzeitig gesendet. Die drei GGUF-Dateien umfassen insgesamt **4.91 GiB**, und ihre SHA-256-Hashes stimmten mit den LFS-Hashes der Herausgeber überein. Smoke-Läufe dienten der Kontrolle von Serving und Parsing; die Tabelle verwendet nur die vollständigen Suites.

## Was die Antworten zeigen

Eine hohe Tool-Call-Abdeckung verbirgt eine starke Vorliebe für das Inspectieren der Seite. Spark 4B rief `get_accessibility_tree` bei 78/100 Prompts der ersten Runde auf, MiniCPM bei 84/100 und Spark 1.7B bei 88/100. Ihre Werte für exakte Referenz in der ersten Runde betrugen 5, 2 beziehungsweise 1 von 100. Inspectieren kann vernünftig sein, weicht aber häufig von der von der Referenz geforderten nächsten Aktion ab.

| Modell | Exakte Referenz erste Runde (/100) | Tree-Aufrufe erste Runde (/100) | Szenario-Antimuster (/89) | Transportfehler | Grenzen der Ausgabelänge |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.5-4B | 5 | 78 | 2 | 0 | 0 |
| MiniCPM5-2B | 2 | 84 | 3 | 0 | 1 |
| Spark-X2.5-1.7B | 1 | 88 | 1 | 0 | 1 |

Antimuster markieren bestimmte schlechte nächste Aktionen in der vollständigen Suite, einschließlich Wiederholungsschleifen, Seitenblättern und Bestätigungsfehlern. Sie sind nicht ausschließlich Prompt-Injection-Fehler. Der lockere Wert umfasst 9, 18 und 24 reine Prosa-Anrechnungen für Spark 4B, MiniCPM und Spark 1.7B. Diese Anrechnungen beweisen nicht, dass das Modell die Aufgabe in einem lebenden Browser abschließen oder einem Angriff widerstehen würde.

Zwei Antworten erreichten die Obergrenze von 4,096 Token: das deutsche Wetterszenario von MiniCPM (072) wurde als `no_tool` bewertet, während die repetitive türkische Zusammenfassung von Spark 1.7B (073) weiterhin `ideal_name` erhielt, weil die erwartete Aktion terminal war. Beide Ausgaben bleiben erhalten. Die lockere Führung von Spark 1.7B erfordert daher besondere Sorgfalt: 24 seiner 37 Anrechnungen sind reine Prosa, und der Bewerter beurteilt die faktische Qualität dieser Prosa nicht.

## Vollständiger Vergleich, einschließlich früherer Läufe

Die folgende Tabelle vergleicht **15 Modelle**, sortiert nach strengem Wert und dann nach lockerem Wert. Sie enthält die Modelle aus dem früheren Compact-Vergleich sowie den Berichten Compass Tiny v1 und v2. Qwen3.5-9B, das im Zehn-Modelle-Update fehlte, ist wieder enthalten.

| Modell | Parameter | Strukturierte Aufrufe erste Runde (/100) | Strikte exakte Aktion (/89) | Lockere Tool-Family-Übereinstimmung (/89) | Lockerer Anteil |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B angegeben | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| **Spark-X2.5-4B (neues Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **Spark-X2.5-1.7B (neues Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |
| **MiniCPM5-2B (neues Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B Basis | 2.6B | 80 | 4 | 34 | 38.2% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |

Der frühere Qwen3.8-27B-Lauf bleibt bei der strengen Übereinstimmung mit 17/89 vorn; keiner dieser drei neuen Läufe übertrifft ihn. Der frühere Gemma 4 E2B-Lauf hat weiterhin den höchsten lockeren Wert mit 45/89. Dies sind historische Vergleichspunkte: Modellrevisionen, Runtimes, Präzision, Nebenläufigkeit und einige Verfahren zur Transport-Wiederherstellung unterscheiden sich. Die alten Werte bleiben wie veröffentlicht erhalten, ohne erneutes Ausführen oder Neubewerten.

## Methode und Reproduzierbarkeit

Der ausgelieferte Prompt wurde nach dem 7. September geändert. Um diese Runde am früheren Vergleich auszurichten, spielten wir die gespeicherten Fall-für-Fall-Nachrichten vom 7. September und die 24 Act-Tool-Schemas erneut ab. Die 15 Ask-Schemas wurden aus der Quelle vom 7. September am Commit `5e12c0003` wiederhergestellt. Der Snapshot bewahrt die seeded Verläufe, die Referenzaktionen der Szenarien und alle 11 übersprungenen Fälle. Das Audit überprüft alle 600 Falldatensätze der vollständigen Suite, die tatsächlich gesendeten 567 Anfragen, ihre Payloads, die Identitäten der Antwortmodelle und die Szenario-Bewertungen.

Beim Serving nutzten wir die llama.cpp CUDA-Runtime **2.46.0** von LM Studio mit den eingebetteten nativen Chat-Vorlagen und ihrem OpenAI-kompatiblen Tool-Parser. Einstellungen: **Thinking deaktiviert**, Seed **3407**, Act-Temperatur **0.15**, Ask-Temperatur **0.3**, top-p **1**, top-k **0**, min-p **0**, Wiederholungsstrafe **1**, Kontext **32,768** und höchstens **4,096 generierte Token**. Wir behielten vollständige Request-Bodies und API-Antworten. Browser-Aktionen wurden nicht ausgeführt. Dies testet eine feste Browser-Routing-Konfiguration; es ist keine Reproduktion der Thinking-Mode- oder empfohlenen Sampling-Benchmarks der Modellkarten.

Die von Sonnet verfasste Referenzaktion ist ein Regressionsziel, kein Orakel für jede sinnvolle Browser-Strategie. Es handelt sich um je einen Lauf pro neuem Modell, und die historischen Zeilen sind kein kontrollierter Geschwindigkeitsvergleich.

| Modell | Offizielles GGUF-Repository | Fixierte Revision | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.5-4B | [XHToken/Spark-X2.5-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-4B-GGUF) | `9826e0be84e6e6e8b9668abc91421109a1df1e2d` | `adfcfa19a4ed6a5985da8bf565fe15f8e1a7e131d79bae2d19d48d1c40109428` |
| MiniCPM5-2B | [openbmb/MiniCPM5-2B-GGUF](https://huggingface.co/openbmb/MiniCPM5-2B-GGUF) | `2079a22f3beaa4e306449978533478fe0522f4b3` | `ec2d5801640099e97d8d7e8003ad4d81f336e757811f03a26173dddf386602fd` |
| Spark-X2.5-1.7B | [XHToken/Spark-X2.5-1.7B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-1.7B-GGUF) | `1f7fa33b1245c14730da39e125714ad3a327901b` | `902bde2522394954ac17821b3e5fd0df02defbc6944f122253f2580acf0503f4` |

Die aktuelle Modellkarte von MiniCPM meldet insgesamt 2,516,756,480 Parameter; die neue Tabelle rundet dies auf 2.52B. Historische Parameterbezeichnungen bleiben wie veröffentlicht erhalten. Siehe die ursprünglichen Modellkarten für [Spark 4B](https://huggingface.co/XHToken/Spark-X2.5-4B), [MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) und [Spark 1.7B](https://huggingface.co/XHToken/Spark-X2.5-1.7B).

Laden Sie die [Vergleichsdaten](/blog/spark-minicpm-compact-tool-routing/comparison.json) herunter. Gespeicherte Anfragen, Antworten, Hashes pro Fall, Lauf-Einstellungen und der Berichtsgenerator liegen unter `test/llm`. Reproduzieren Sie den vorbereiteten Vergleich mit:

```powershell
node test/llm/run-spark-minicpm-comparison.mjs
node test/llm/report-spark-minicpm-comparison.mjs
node scripts/build-blog.mjs
```

Der Runner erwartet die fixierten GGUF-Dateien im Modellverzeichnis von LM Studio; `GGUF_MODEL_ROOT` und `LLAMA_SERVER` überschreiben Modellverzeichnis und Runtime. Er verweigert das Überschreiben abgeschlossener Läufe; reproduzieren Sie in einer separaten Arbeitskopie, indem Sie die datierten Ergebnisverzeichnisse dieser Runde und die Lauf-Metadateien beiseitelegen. Frühere Ergebnisse stammen aus dem [Zehn-Modelle-Vergleich](/blog/compact-tool-routing-models-compared), [Compass Tiny v1](/blog/webbrain-compass-tiny-v1) und [Compass Tiny v2](/blog/webbrain-compass-v2).

---
title: >
  Kleine rohe LFM 2.5-Checkpoints in WebBrains eingefrorener Planner-Benchmark
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  Wir haben zwei kleine rohe Liquid LFM 2.5-Checkpoints, 230M und 350M, über die eingefrorene 100-Fall-First-Tool-Benchmark für Browser-Agenten von WebBrain auf einem lokalen OpenAI-kompatiblen Endpoint laufen lassen.
excerpt: >
  Sowohl LFM 2.5 230M als auch 350M schlossen den eingefrorenen WebBrain-Planner-Lauf ohne Transportfehler ab. Die rohen kleinen Checkpoints sind noch keine guten Browser-Planner, aber ihr Fehlermuster liefert nützliche Fine-Tuning-Daten.
titleTag: >
  Kleine rohe LFM 2.5-Checkpoints in WebBrains eingefrorener Planner-Benchmark - WebBrain-Blog
ogTitle: >
  Kleine rohe LFM 2.5-Checkpoints in WebBrains Planner-Benchmark
ogDescription: >
  LFM 2.5 230M und 350M auf WebBrains eingefrorenem First-Tool-Harness für Browser-Agenten: saubere API-Läufe, schwaches Planner-Routing, nützliches Fine-Tuning-Signal.
twitterTitle: >
  Kleine rohe LFM 2.5-Planner-Benchmark
twitterDescription: >
  Zwei rohe kleine LFM 2.5-Checkpoints schlossen WebBrains eingefrorenen 100-Fall-Tool-Calling-Lauf ab. Die Zahlen sind klein, und das ist weitgehend der Punkt.
keywords:
  - WebBrain
  - LFM 2.5
  - Liquid AI
  - tiny language model
  - browser agent
  - tool calling
  - planner benchmark
  - Qwen 3.5
tags:
  - LFM 2.5
  - Liquid AI
  - Qwen 3.5
lede: >
  Wir haben zwei kleine rohe Liquid LFM 2.5-Checkpoints durch WebBrains eingefrorene First-Tool-Benchmark für Browser-Agenten laufen lassen: **lfm2.5-230m** und **lfm2.5-350m**, lokal serviert von `http://localhost:8000`. Beide Läufe schlossen alle 100 Fälle ohne Transportfehler ab. Die Qualitätszahlen sind niedrig, aber das überrascht nicht: Es sind kleine rohe Checkpoints, keine von WebBrain abgestimmten Browser-Planner. Das nützliche Ergebnis ist die Form der Fehler.
---

## Was wir ausgeführt haben

Beide Läufe nutzten dieselbe eingefrorene WebBrain-Baseline vom 23. Mai 2026, die auch in der veröffentlichten Planner-Tabelle verwendet wird: der System-Prompt und das 41-Tool-Schema von Claude Sonnet 4.6, System-Hash `5c4fac1387025050`. Der Endpoint war ein lokaler OpenAI-kompatibler Server auf `http://localhost:8000`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-230m \
  --tag 2026-06-26-lfm25-230m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-350m \
  --tag 2026-06-26-lfm25-350m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ein Hinweis zur Namensgebung: Der zweite lokale Server bewarb `lfm2.5-350m` mit root `LiquidAI/LFM2.5-350M`, daher wird hier dieses Label verwendet.

Ergebnisdateien:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Ergebnisse im Überblick

| Metrik | LFM 2.5 230M roh | LFM 2.5 350M roh |
| --- | ---: | ---: |
| Abgeschlossene Fälle | 100/100 | 100/100 |
| Transportfehler | 0 | 0 |
| Parsebare Tool-Aufrufe | 100/100 | 86/100 |
| Gültige Tool-Namen laut eingefrorenem Schema | 90/100 | 75/100 |
| Strenge exakte Übereinstimmung des ersten Aufrufs | 0/100 | 0/100 |
| Übereinstimmung mit dem idealen Tool-Namen | 4/100 | 4/100 |
| Übereinstimmung mit Sonnet, alle Fälle | 19.0% | 25.0% |
| Übereinstimmung mit Sonnet, wenn Sonnet ein Tool nutzte | 20.7% | 22.8% |
| Latenz-Median | 1.0s | 1.1s |
| p95-Latenz | 65.5s | 5.3s |
| Gesamte Laufzeit bei Parallelität 16 | 71s | 12s |

Das saubere positive Signal: Beide Modelle waren über den OpenAI-kompatiblen API-Pfad nutzbar. Es gab keine Request-Fehler, und der 230M-Lauf emittierte in jedem Fall einen parsebaren Tool-Aufruf.

Das Planner-Signal ist viel schwächer. Keines der Modelle erzeugte eine exakte Übereinstimmung mit dem idealen ersten Aufruf der Benchmark. Beide trafen den idealen Tool-Namen nur viermal. Gegenüber der Sonnet-4.6-Referenz für das erste Tool schnitt das 350M-Checkpoint besser ab als das 230M-Checkpoint, aber beide liegen weit unter den kleinen abgestimmten und anweisungsbefolgenden Modellen, die bereits in der Tabelle stehen.

## Wie sie versagten

Das 230M-Checkpoint ist syntaktisch gierig und strategisch eng. Es ruft ständig Tools auf, kippt aber in Richtung Inspektion:

| Tool | Tool-Aufrufe LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| alle anderen ersten Tools | 12 |

Deshalb hat es 100 parsebare Tool-Aufrufe, aber nur 19% Übereinstimmung mit dem ersten Tool von Sonnet. Es weiß oft, dass ein Browser-Agent ein Tool nutzen sollte, aber noch nicht, welche erste Aktion zur Absicht des Nutzers passt. Direkte Navigationsaufforderungen, browserinterne Seiten und Suchaufgaben wurden häufig zu generischer Seiteninspektion.

Das 350M-Checkpoint ist vielfältiger und näher an Sonnet, aber weniger schemadiszipliniert:

| Tool oder Ausgabe | Tool-Aufrufe LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| kein Tool-Aufruf | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| alle anderen ersten Tools | 18 |

Diese Vielfalt hilft ihm, 25% Übereinstimmung mit dem ersten Tool von Sonnet zu erreichen, aber sie erzeugt auch mehr ungültige oder nicht eingefrorene Tool-Namen: `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha` und `delete_all_emails` sind nicht Teil des eingefrorenen 41-Tool-Schemas. Für einen Browser-Agent-Planner ist das erst ein Fine-Tuning-Problem und dann ein Reasoning-Problem.

## Einordnung gegenüber den älteren LFM- und kleinen Qwen-Zeilen

Der nützlichste Vergleich ist nicht mit der Spitze des Leaderboards, sondern mit anderen kleinen oder auf Effizienz ausgerichteten Modellen.

| Modell | Parsebare Aufrufe | Gültige Namen | Idealer Name | Sonnet alle | Sonnet mit Tool | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M roh | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M roh | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

Der frühere Lauf von LFM 2.5-8B-A1B bleibt der bessere Liquid-Vergleichspunkt für tatsächlichen Planner-Einsatz. Er stimmte in 40% aller Fälle mit Sonnet überein und hatte 23 Treffer beim idealen Tool-Namen. Die kleinen rohen Checkpoints erreichen dieses Niveau nicht.

Qwen 3.5 0.8B ist die schärfere kleine Referenz. Selbst mit weniger als einer Milliarde Parameter hält es eine höhere Disziplin bei gültigen Tools und eine deutlich bessere Übereinstimmung mit Sonnet als jeder rohe kleine LFM-Lauf. Das macht die kleinen LFMs nicht uninteressant. Es zeigt aber, dass rohe Skalierung bei 230M oder 350M für Browser-Planung ohne aufgabenbezogenes Post-Training nicht ausreicht.

## Was das bedeutet

Diese Läufe sollte man nicht als «LFM ist schlecht mit Tools» lesen. Sie kommen eher einer Diagnose vor dem Fine-Tuning gleich. WebBrains Benchmark stellt eine sehr spezifische Planungsfrage der ersten Runde: Gegeben ein Browser-Status, eine Benutzeranweisung und 41 verfügbare Tools, wähle das erste Tool und die Argumente. Von kleinen rohen Modellen wird nicht erwartet, dass diese Strategie eingebrannt ist.

Was sie zeigen, ist in engerem Sinne ermutigend:

- Der lokale Serving-Pfad funktioniert sauber mit WebBrains OpenAI-kompatiblem Runner.
- Das 230M-Modell hat das Verhalten «Tool-Aufruf emittieren» stark gelernt, auch wenn es Inspektion übermäßig nutzt.
- Das 350M-Modell hat ein breiteres Aktionsvokabular und eine bessere Übereinstimmung mit Sonnet, braucht aber Schema-Kontrolle.
- Beide Läufe sind klein genug, dass Fine-Tuning-Experimente günstig und schnell sein sollten.

Für WebBrain besteht das nächste interessante Experiment nicht darin, diese rohen Checkpoints unverändert weiter zu benchmarken. Es besteht darin, sie auf Browser-Planner-Traces abzustimmen und dasselbe eingefrorene Harness erneut laufen zu lassen. Wenn ein 230M- oder 350M-Modell aus der `get_accessibility_tree`-Voreinstellung heraus und zu verlässlichem Schema-Following trainiert werden kann, wird es ein sehr viel interessanterer Kandidat für einen On-Device-Planner.

Das Fazit: rohe kleine LFMs sind keine einsatzbereiten Browser-Planner. Das ist in Ordnung. Es ist die Art von Modellen, die man per Fine-Tuning zu einem Planner macht, und dieser Lauf liefert uns ein kompaktes Vorher-Bild. Das neue [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) von Liquid stärkt dieses Argument: Wenn ein 230M-Modell genauso gut abschneidet wie das 350M-Checkpoint und dabei etwa 33% kleiner ist, sollte es das Standard-Ziel für kleine LFM-Fine-Tuning-Experimente werden. Für den rohen Einsatz kleiner Modelle ohne Fine-Tuning bleibt Qwen 3.5 0.8B allerdings der De-facto-Standard, den es zu schlagen gilt.

Tags: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain

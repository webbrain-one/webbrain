---
title: >
  MiniMax M3 und WebBrain Compass 1.0 betreten den eingefrorenen WebBrain-Planner-Benchmark
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  Wir haben MiniMax M3 über OpenRouter und WebBrain Compass 1.0 über api.webbrain.one gegen den eingefrorenen 100-Fall-First-Tool-Benchmark für Browser-Agents von WebBrain laufen lassen und anschließend die Vergleichstabelle zu Sonnet 4.6 aktualisiert.
excerpt: >
  MiniMax M3 erreichte 75% First-Tool-Übereinstimmung mit Sonnet, unterhalb des älteren MiniMax M2.7-Laufs. WebBrain Compass 1.0 erreichte 73% Übereinstimmung mit deutlich geringeren Laufkosten, aber höherer Latenz auf diesem Testpfad.
titleTag: >
  MiniMax M3 und WebBrain Compass 1.0 betreten den eingefrorenen WebBrain-Planner-Benchmark - WebBrain-Blog
ogTitle: >
  MiniMax M3 und WebBrain Compass 1.0 im eingefrorenen Planner-Bench von WebBrain
ogDescription: >
  Zwei neue gehostete OpenAI-kompatible Läufe stoßen zum WebBrain-First-Tool-Benchmark: MiniMax M3 über OpenRouter und WebBrain Compass 1.0 über api.webbrain.one.
twitterTitle: >
  MiniMax M3 und WebBrain Compass 1.0 Planner-Benchmark
twitterDescription: >
  MiniMax M3: 75% Sonnet-Übereinstimmung. WebBrain Compass 1.0: 73%. Derselbe eingefrorene WebBrain-Harness mit 41 Tools.
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  Wir haben zwei gehostete OpenAI-kompatible Planner-Läufe in den eingefrorenen First-Tool-Benchmark von WebBrain aufgenommen: **minimax/minimax-m3** über OpenRouter und **webbrain-cloud 1.0** über `https://api.webbrain.one/v1`. Die Überraschung: MiniMax M3 schlägt in diesem Harness das ältere MiniMax-M2.7-Ergebnis nicht. WebBrain Compass liegt bei der Sonnet-Übereinstimmung knapp hinter M3, kostet im Replay deutlich weniger, war auf diesem Endpoint-Pfad aber viel langsamer.
---

## Was wir ausgeführt haben

Beide Läufe nutzten dieselben 100 Single-Turn-Prompts für Browser-Agents und dieselbe eingefrorene Baseline, die wir für vergleichbare Planner-Ergebnisse verwenden:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Der Kompatibilitätsanker ist der eingefrorene WebBrain-Prompt und das 41-Tool-Schema von Sonnet 4.6 vom 23. Mai 2026, System-Hash `5c4fac1387025050`. Beide gehosteten Endpoints unterstützen native OpenAI Structured Tools, daher nutzten die veröffentlichten Läufe den alten eingefrorenen Toolset als native `tools`, nicht den Text-Call-Fallback, den wir für Kompatibilitätsexperimente mit lokalen Chat-Templates verwenden.

Ergebnisdateien:

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## Ergebnisse im Überblick

| Kennzahl | MiniMax M3 über OpenRouter | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| Abgeschlossene Fälle | 100/100 | 100/100 |
| Transportfehler | 0 | 0 |
| Geparste Tool-Aufrufe | 85/100 | 90/100 |
| Strenge exakte Übereinstimmung des ersten Aufrufs | 17/100 | 16/100 |
| Toolnamen-Übereinstimmung vs. Ideal | 32/100 | 35/100 |
| Sonnet-Übereinstimmung, alle Fälle | 75.0% | 73.0% |
| Sonnet-Übereinstimmung, wenn Sonnet ein Tool nutzte | 73.9% | 72.8% |
| Median-Latenz | 3.1s | 8.8s |
| p95-Latenz | 8.2s | 47.1s |
| Gesamte Wall-Time | 214s bei Concurrency 2 | 1,388s bei Concurrency 1 |
| Berichtete Laufkosten | $1.06 | $0.12 |

Die klare Lesart: MiniMax M3 ist ein solider gehosteter Planner, aber kein Upgrade gegenüber unserem gespeicherten MiniMax-M2.7-Ergebnis für genau diesen First-Tool-Benchmark. WebBrain Compass 1.0 ist bei der Sonnet-Übereinstimmung etwas schwächer, aber in den berichteten Nutzungsfeldern günstiger und erzeugte mehr geparste Tool-Aufrufe.

Bei der Latenz ist eine Einschränkung nötig. MiniMax M3 lief mit Concurrency 2, passend zum älteren Lauf im OpenRouter-Stil. WebBrain Compass musste mit Concurrency 1 laufen; ein Versuch mit Concurrency 2 erzeugte aus dieser Umgebung heraus Transportfehler. Vergleichen Sie die Median-Latenz pro Fall also direkt, betrachten Sie die Wall-Time aber als endpointpfadspezifisch.

## MiniMax M3 vs MiniMax M2.7

Das ist der Vergleich, der mir am wichtigsten war.

| Modell | Geparste Aufrufe | Exakt | Name | Sonnet alle | Sonnet mit Tool | Median | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

M3 ist nicht katastrophal zurückgefallen. Es folgt Sonnet weiterhin besser als die meisten lokalen Läufe. Aber das ältere M2.7-Ergebnis bleibt bei jeder Qualitätskennzahl, die wir hier veröffentlichen, stärker: mehr geparste Tool-Aufrufe, mehr exakte Erstaktionen, höhere Toolnamen-Übereinstimmung und bessere Sonnet-Übereinstimmung. M3 berichtete für dieses Replay auch deutlich höhere Kosten.

Das heißt nicht, dass M3 insgesamt das schwächere Modell ist. Es ist ein schmales Routing-Harness für Browser-Agents mit First-Tool, eingefroren auf ein älteres WebBrain-Schema. Es heißt aber, dass wir M2.7 nicht still durch M3 in der Planner-Tabelle ersetzen sollten, nur weil der Modellname neuer ist.

## WebBrain Compass 1.0

WebBrain Compass 1.0 landete bei der Sonnet-Übereinstimmung knapp unter MiniMax M3:

| Modell | Geparste Aufrufe | Exakt | Name | Sonnet alle | Sonnet mit Tool | Median | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

Das Profil ist anders. WebBrain Compass erzeugte mehr Tool-Aufrufe und eine leicht bessere Punktzahl bei den idealen Toolnamen als M3, stimmte aber seltener mit den First-Tool-Entscheidungen von Sonnet überein und hatte in diesem Lauf eine viel höhere Latenz. Es berichtete auch deutlich niedrigere Kosten für das Replay über 100 Fälle.

Für den Produkteinsatz ist das ein vernünftiges Standard-Cloud-Profil: günstig, OpenAI-kompatibel, mit nativer Tool-Unterstützung und nah genug an der Spitze der gehosteten Planner-Tier, um nützlich zu sein. Für die Benchmark-Rangliste sitzt es beim Sonnet-Score über alle Fälle unter MiniMax M3 und über der Zeile Qwen 3.5 4B.

## Aktualisierter Sonnet-4.6-Vergleich

Diese Tabelle nutzt den gespeicherten Claude-Sonnet-4.6-Lauf als First-Tool-Referenz. "Match all" zählt alle 100 Prompts. "Match when Sonnet tooled" zählt nur die 92 Prompts, in denen Sonnet einen Tool-Aufruf emittierte. "Exact" und "Name" sind das strengere Replay gegen `expected/NNN.json`, nicht die Sonnet-Referenz.

| # | Modell | Match alle | Match wenn Sonnet toolte | Tool-Aufruf-Rate | Gültige-Namen-Rate | Exakt | Name | Median |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

Die Spitze der Tabelle wird voller, aber die Schlussfolgerung hat sich nicht geändert. Das beste gespeicherte Ergebnis bei der Sonnet-Übereinstimmung bleibt der Cluster Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7. MiniMax M3 steigt knapp unterhalb dieses Clusters ein. Weil M3 ungefähr doppelt so groß ist wie M2.7, ist dieses Ergebnis für diese Aufgabe kaum zu rechtfertigen: größer, teurer und schwächer im eingefrorenen Planner-Lauf ist kein lohnender Tausch.

WebBrain Compass 1.0 sitzt eine Zeile tiefer, ist hier aber die brauchbarere Produktgeschichte. Es ist ein guter Neuzugang mit einer kostenlosen Tier und gibt Nutzenden einen funktionierenden WebBrain-Pfad, wenn kein lokales LLM bereitsteht. Es dürfte sich außerdem weiter verbessern, wenn wir die Browser-seitigen Optimierungen rund um den gehosteten Pfad feintunen.

## Was ändert sich

Für das gehostete Planner-Routing würde ich MiniMax M2.7 vor MiniMax M3 in der Tabelle behalten, bis M3 einen Durchlauf mit einem neueren Prompt oder einem anderen Tool-Format gewinnt. M3 ist gut, aber das eingefrorene WebBrain-Ergebnis rechtfertigt keinen Wechsel des Standardmodells, zumal das neuere Modell etwa doppelt so groß ist.

Für WebBrain Compass ist das Ergebnis eher produkt- als ranglistenorientiert. Es passierte die alte Structured-Tool-Schnittstelle sauber, schloss im finalen Lauf alle 100 Fälle ohne Transportfehler ab und blieb bei der Sonnet-Übereinstimmung nah an der gehosteten MiniMax-Tier. Die Latenz braucht Arbeit an den Endpoints, aber das Verhältnis von Qualität zu Kosten ist nutzbar, und die kostenlose Tier macht es zu einer praktischen Standardwahl für alle, die WebBrain ausprobieren wollen, bevor sie ein lokales Modell einrichten.

Der nächste faire Test ist der aktuelle Produktions-Prompt und das aktuelle Tool-Schema, nicht der eingefrorene vom 23. Mai. Der eingefrorene Lauf beantwortet die Frage "Wie vergleicht es sich mit unseren historischen Zeilen?" Der Lauf mit Live-Schema beantwortet "Wohin sollte WebBrain heute routen?"

Schlagwörter: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark

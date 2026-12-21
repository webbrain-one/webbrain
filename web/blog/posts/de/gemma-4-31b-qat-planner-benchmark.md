---
title: >
  Gemma 4 31B QAT wird still der beste lokale Gemma-Planer, den wir getestet haben
slug: gemma-4-31b-qat-planner-benchmark
sortOrder: 0
date: 2026-06-20
readTime: 7 min read
description: >
  Wir haben google/gemma-4-31B-it-qat-w4a16-ct über vLLM gegen WebBrains eingefrorene First-Tool-Call-Harness für Browser-Agenten getestet. Sie verbessert sich gegenüber dem älteren Gemma 4 31B int4-Lauf und schlägt Qwen 3.6 27B knapp bei der strengen Qualität der ersten Aktion, während sie deutlich schneller läuft.
excerpt: >
  Gemma 4 31B QAT wird nicht wie eine neue Generation vermarktet, verhält sich aber in WebBrains lokalem Planer-Bench wie ein bedeutendes Upgrade: 95/100 geparste Calls, 19% exakt, 37% Übereinstimmung beim Tool-Namen und 0.55s Median-Latenz.
titleTag: >
  Gemma 4 31B QAT WebBrain Planer-Benchmark - WebBrain-Blog
ogTitle: >
  Gemma 4 31B QAT wird der beste lokale Gemma-Planer, den wir getestet haben
ogDescription: >
  Der QAT-w4a16-Lauf von Gemma 4 31B verbessert sich gegenüber dem älteren Gemma 31B int4-Ergebnis und schlägt Qwen 3.6 27B knapp bei der strengen Qualität der ersten Aktion.
twitterTitle: >
  Gemma 4 31B QAT WebBrain Planer-Benchmark
twitterDescription: >
  QAT macht aus Gemma 4 31B einen stärkeren und schnelleren lokalen Planer für Browser-Agenten.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 31B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.6 27B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.6 27B
lede: >
  Wir haben **google/gemma-4-31B-it-qat-w4a16-ct** durch dieselbe eingefrorene WebBrain First-Tool-Call-Harness laufen lassen, die wir für Vergleiche lokaler Planer nutzen. Das Ergebnis ist klein beim Branding und groß in der Praxis: Der QAT-Build verbessert sich gegenüber dem älteren Gemma 4 31B int4-Ergebnis, schlägt Qwen 3.6 27B knapp bei der strengen Qualität der ersten Aktion und das mit Sub-Sekunden-Median-Latenz.
---

## Was wir ausgeführt haben

Bei dem Endpunkt handelte es sich um einen lokalen vLLM-Server, der Folgendes bereitstellte:

```text
model id: gemma-4-31b
root: google/gemma-4-31B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Wir verwendeten dieselbe eingefrorene Legacy-Planer-Harness wie im letzten Beitrag zu lokalen Modellen:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-31b \
  --tag 2026-06-20-vllm-legacy \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Das bedeutet 100 Single-Turn-Prompts für Browser-Agenten, der WebBrain-System-Prompt vom 23. Mai für Claude Sonnet 4.6 und das Schema mit 41 Tools, Kompatibilität mit Legacy-Text-Calls, kein natives OpenAI `tools`-Feld und jeweils eine aktive Anfrage.

Die Ergebnisdateien liegen unter:

```text
test/llm/results/2026-06-20-vllm-legacy_chrome_gemma-4-31b_frozen
```

## Das Ergebnis

| Metrik | Gemma 4 31B QAT w4a16 |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Geparste Calls | 95/100 |
| Exakter Match beim ersten Call | 19/100 |
| Übereinstimmung Tool-Name | 37/100 |
| Durchschnittliche Latenz | 0.67s |
| Median-Latenz | 0.55s |
| p95-Latenz | 1.07s |
| Langsamster Fall | 5.01s |
| Beobachteter GPU-Speicher | ~30.1 GB belegt auf RTX 5090 |

Dies ist das beste Ergebnis für einen lokalen Planer aus der Gemma-Familie, das wir bisher gespeichert haben.

Der ältere Gemma 4 31B int4 AutoRound-Lauf war bereits nützlich, aber der QAT-Build verbessert hier jede Metrik zur ersten Aktion, die zählt:

| Modell | Geparste Calls | Exakt | Name | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intel Gemma 4 31B int4 AutoRound | 88/100 | 14% | 34% | 0.63s | 1.46s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s | 1.07s |

Die Verbesserung ist nicht nur eine Bereinigung des Formats. Das QAT-Modell reduzierte Antworten ohne Tool von 12 auf 5, steigerte exakte Matches beim ersten Call um 5 Punkte und verringerte die übertriebene Vorsicht der `get_accessibility_tree`-Gewohnheit leicht von 45 Calls auf 41. Es prüft Seiten weiterhin häufig, bleibt aber seltener stecken, bevor ein brauchbarer erster Zug gemacht wird.

## Der Vergleich mit Qwen 3.6 27B

Das ist der Teil, der den Lauf über die Gemma-Familie hinaus interessant macht.

| Modell | Geparste Calls | Exakt | Name | Median-Latenz |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s |

Also ja: In diesem strengen Replay der ersten Aktion schlägt Gemma 4 31B QAT Qwen 3.6 27B bei der Qualität knapp. Es ist kein Erdrutsch. Es sind +3 geparste Calls, +1 Punkt bei exakten Matches und ein Gleichstand beim Tool-Namen. Aber der Latenzunterschied ist alles andere als knapp: 0.55s Median gegenüber 10.2s.

Das ergibt ein ganz anderes Profil als der übliche Kompromiss "größeres lokales Modell ist schlauer, aber langsamer". Hier ist der QAT-Gemma-Lauf in diesem vLLM-Setup sowohl etwas besser als auch drastisch schneller.

Die Benennung ist außerdem erfrischend wörtlich. Das fühlt sich wie die Art von Verbesserung an, die man wohl "Gemma 4.1 31B" genannt hätte, wenn sie als konventionelles Checkpoint-Update erschienen wäre. Google hat stattdessen den Mechanismus benannt: QAT. Das ist vermutlich ehrlicher. Das Modell behauptet nicht, eine neue Generation zu sein; es ist eine quantization-aware, auf Serving ausgerichtete Variante, die sich wie ein echtes Planer-Upgrade verhält.

Die Analogie zum Sprung von Qwen 3.5 auf Qwen 3.6 ist nützlich, aber mit einer Einschränkung: Wir haben in diesem WebBrain-Ergebnissatz keinen gespeicherten Qwen 3.5 27B-Lauf. Das ist also kein gemessenes Vorher/Nachher im Qwen-Stil. Es ist eine Analogie auf Verhaltensebene: dieselbe Basisfamilie fühlt sich plötzlich nützlicher für das Agent-Routing an, weil die eingesetzte Variante die praktische Grenze zwischen Qualität und Geschwindigkeit verschoben hat.

## Sonnet 4.6 als Referenz

Das strenge Replay des idealen ersten Calls ist nützlich, aber der ältere WebBrain-Benchmark nutzte eine andere Referenz: Behandle Claude Sonnet 4.6 als Wahrheit und frag, wie oft jedes Modell dasselbe erste Tool gewählt hat.

Hier ist diese Sicht aktualisiert um die neueren Läufe. Die ursprünglichen Mai-Zeilen stammen aus dem veröffentlichten Sonnet-Export. Die neueren Zeilen wurden gegen dieselben 100 Sonnet-Tool-Namen-Auswahlen aus diesem Export bewertet, diese Tabelle handelt also von der Übereinstimmung beim ersten Tool, nicht von gleichen Argumenten.

| # | Modell | Übereinstimmung alle | Übereinstimmung wenn Sonnet toolte | Tool-Call-Rate | Rate gültiger Namen | Median |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100% | 100% | 92% | 92% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 3.1s |
| 4 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 87% | 0.63s |
| 5 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 5.5s |
| 6 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 1.4s |
| 7 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 10.3s |
| 8 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 89% | 0.91s |
| 9 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 4.5s |
| 10 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 2.6s |
| 11 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 0.35s |
| 12 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 75% | 4.0s |
| 13 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 1.9s |
| 14 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 3.2s |
| 15 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 93% | 0.48s |
| 16 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 5.9s |
| 17 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 0.45s |
| 18 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 0.78s |
| 19 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 81% | 5.0s |
| 20 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 1.7s |

Das ist die stärkste Version des QAT-Ergebnisses. In der Sonnet-Referenztabelle gleichzieht Gemma 4 31B QAT die beste Punktzahl über alle Fälle aus dem früheren Benchmark und gewinnt den Tiebreaker bei den 92 Prompts, in denen Sonnet tatsächlich ein Tool aufrief. Es ist nur ein kleiner Qualitätsvorsprung, aber er kommt mit einer enormen Latenzlücke: 0.55s Median für QAT gegenüber 10.2s für Qwen 3.6 27B.

Die neueren kleinen und Spezial-Läufe ergeben durch diese Linse mehr Sinn. DiffusionGemma bleibt eine Geschichte über Geschwindigkeit, nicht über Spitzenwerte bei der Sonnet-Übereinstimmung. Gemma 4 12B Coder und North sind sehr gut parsebar, aber bei der Wahl des ersten Tools weniger Sonnet-ähnlich. VibeThinker bleibt nahe dem Ende, was zu der Warnung auf dem eigenen Model-Card über Tool-Calls und den Einsatz autonomer Agenten passt. Molmo2 8B ist in dieser Harness faktisch kein Planer für textbasierte Tool-Calls.

## Vision-Probe

Die Vision-Probe bestand ebenfalls.

Anhand des Screenshots der Google-Passwortverifizierung erkannte Gemma 4 31B QAT korrekt:

- die Seite zur Verifizierung des Google-Konto-Passworts,
- den sichtbaren Kontotext,
- das Passwortfeld und den leeren Wert,
- das Ankreuzfeld "Passwort anzeigen",
- den Fehlerzustand "Geben Sie ein Passwort ein".

Die Timing war ebenfalls solide:

| Vision-Probe-Metrik | Wert |
| --- | ---: |
| TTFT | 1.31s |
| Gesamtzeit | 3.50s |
| Prompt-Tokens | 595 |
| Completion-Tokens | 152 |

Ein kleiner Fehler: Das Modell listete "Blockers: None" auf, obwohl ein Authentifizierungs-Prompt offensichtlich ein Blocker fürs Weitermachen ist. Für WebBrain ist das die Art von Detail, das eine Anpassung des Folge-Prompts meist nachschärfen kann. Wichtig ist, dass das Endpunkt Bildeingaben akzeptierte und eine strukturierte Bildbeschreibung erzeugte, die der Planer nutzen kann.

## Was das ändert

In der aktuellen Tabelle der lokalen WebBrain-Planer gehört Gemma 4 31B QAT nun über den älteren Gemma 31B int4-Lauf und knapp über Qwen 3.6 27B bei der strengen Qualität der ersten Aktion.

Das breitere Leaderboard hat weiterhin stärkere Action-Router. MiniMax M2.7, Sonnet 4.6 und Qwen 3.6 35B-A3B schlagen es in den gespeicherten Läufen weiterhin bei exakter oder rein namensorientierter Übereinstimmung. Aber Gemma 4 31B QAT hat die beste Balance, die wir von einem lokalen Gemma gesehen haben: hohe Parsebarkeit, wettbewerbsfähige Auswahl der ersten Aktion, funktionierende Vision und eine Latenz, die den Browser-Loop interaktiv wirken lässt.

Die klare Erkenntnis: Das ist nicht nur eine kleinere Datei oder ein Serving-Trick für mehr Tempo. In dieser Harness hat QAT aus Gemma 4 31B einen besseren Planer für Browser-Agenten gemacht.

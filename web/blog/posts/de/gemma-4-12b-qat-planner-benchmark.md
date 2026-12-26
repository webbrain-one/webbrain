---
title: >
  Gemma 4 12B QAT ist schnell genug für WebBrain, aber Qwen 3.5 9B routet noch etwas besser
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  Wir haben google/gemma-4-12B-it-qat-w4a16-ct über vLLM gegen WebBrains eingefrorenes First-Tool-Call-Harness für Browser-Agenten bei Parallelität 8 getestet und dann denselben Vision-Probe wie in früheren Local-Model-Beiträgen ausgeführt.
excerpt: >
  Gemma 4 12B QAT landet als sehr schneller lokaler WebBrain-Planer: 92/100 geparste Calls, 14% exakt, 33% Tool-Name-Übereinstimmung, 0.43s Median pro Anfrage und ein funktionierender, aber unvollkommener Vision-Probe.
titleTag: >
  Gemma 4 12B QAT WebBrain-Planer-Benchmark - WebBrain-Blog
ogTitle: >
  Gemma 4 12B QAT ist ein schneller lokaler WebBrain-Planer
ogDescription: >
  Der 12B-QAT-Gemma-Lauf schlägt das ältere Gemma 4 12B Coder Fable5 Composer 2.5-Ergebnis, aber Qwen 3.5 9B hat weiterhin einen kleinen Vorsprung bei der Routing-Qualität.
twitterTitle: >
  Gemma 4 12B QAT WebBrain-Planer-Benchmark
twitterDescription: >
  92 geparste Calls, 14 exakte First-Actions, 0.43s Median und ein gemischter Vision-Probe für Gemma 4 12B QAT auf vLLM.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  Wir haben **google/gemma-4-12B-it-qat-w4a16-ct** über WebBrains eingefrorenes First-Tool-Call-Planer-Harness auf dem aktuell laufenden lokalen vLLM-Server an Port 8000 ausgeführt. Das Ergebnis ist eine nützliche mittlere Kategorie: deutlich schneller als der ältere Gemma 4 12B Coder Fable5 Composer 2.5-Lauf und stärker beim Routing, aber bei der strengen First-Action-Qualität noch einen kleinen Schritt hinter Qwen 3.5 9B.
---

## Was wir ausgeführt haben

Der laufende vLLM-Server meldete:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Der Planer-Befehl war dasselbe eingefrorene Legacy-Harness wie im kürzlichen Gemma 4 31B QAT-Beitrag, mit einem wichtigen betrieblichen Unterschied: Dieser Lauf nutzte Parallelität 8, weil diese vLLM-Instanz aktuell so konfiguriert ist, dass sie acht parallele Anfragen erlaubt.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Das bedeutet 100 Single-Turn-Browser-Agent-Prompts, das Claude Sonnet 4.6 WebBrain-System-Prompt und das 41-Tool-Schema vom 23. Mai, Legacy-Text-Call-Kompatibilität, kein natives OpenAI-`tools`-Feld und bis zu acht aktive Anfragen gleichzeitig.

Der saubere Durchlauf hat alle 100 Fälle ohne Transportfehler in 7.7 Sekunden Wall-Time abgeschlossen. Die Latenzzahlen unten sind weiterhin Antwort-Latenzen pro Fall, nicht die Wall-Time geteilt durch 100.

Ergebnisdateien:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## Das Ergebnis

| Metrik | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Geparste Calls | 92/100 |
| Exakte First-Call-Übereinstimmung | 14/100 |
| Tool-Name-Übereinstimmung | 33/100 |
| Durchschnittliche Latenz | 0.52s |
| Median-Latenz | 0.43s |
| p95-Latenz | 0.73s |
| Langsamster Fall | 2.70s |
| Benchmark-Walltime | 7.7s bei Parallelität 8 |

Das Modell ist decisiv: nur acht Antworten ohne Tool und keine Anfragefehler im finalen Lauf. Es hat weiterhin die vertraute Angewohnheit lokaler Planer, die Seite vor der Aktion übermäßig zu lesen: `get_accessibility_tree` war in 43 Fällen das erste Tool.

## Die Tabelle der naheliegenden lokalen Modelle

Das ist die nützlichste Vergleichsebene für den 12B-QAT-Lauf. Die Tabelle nutzt dieselbe strenge `idealFirstToolCall`-Bewertung wie der vorherige QAT-Benchmark, plus den Sonnet-Referenz-Tool-Name-Abgleich, den das ältere lokale Leaderboard verwendet.

| Modell | Auslieferungspfad | Geparste Calls | Exakt | Name | Sonnet-Übereinstimmung | Sonnet mit Tool | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

Die klare Lesart:

- Gegenüber **Qwen 3.5 9B** ist Gemma 4 12B QAT schneller und hat zwei mehr geparste Calls, aber Qwen gewinnt die strenge Action-Qualität weiterhin knapp: +1 exakte Übereinstimmung, +2 Tool-Name-Übereinstimmungen und +3 Sonnet-Referenzpunkte.
- Gegenüber **Gemma 4 12B Coder Fable5 Composer 2.5** ist das QAT-Modell der bessere Browser-Agent-Planer: +5 exakte Übereinstimmungen, +7 Tool-Name-Übereinstimmungen, +6 Sonnet-Referenzpunkte und etwa 4.4x niedrigere Median-Latenz.
- Gegenüber **Gemma 4 31B QAT** ist das 12B-Modell klar die kleinere Kategorie. Es ist in diesem Parallelität-8-Lauf schneller, aber das 31B-Modell hat weiterhin einen echten Qualitätsvorsprung: +5 exakte Übereinstimmungen, +4 Tool-Name-Übereinstimmungen und +10 Sonnet-Referenzpunkte.

Der 12B-QAT-Checkpoint ist also nicht der neue lokale Routing-Anführer. Er ist der bessere kleine Gemma-Planer.

## Was Parallelität 8 ändert

Der Lauf wurde bewusst gesättigt. Mit `--concurrency 8` hält das Harness bis zu acht Chat-Completion-Anfragen in Bearbeitung, weshalb das gesamte 100-Fall-Replay in 7.7 Sekunden fertig wurde und die GPU-Auslastung höher aussieht als in einem normalen WebBrain-Browser-Loop.

Das ist für Durchsatz-Tests nützlich, aber so verhält sich ein interaktives Extension-Tab normalerweise nicht. Für das Produktgefühl zählt die Median-Latenz pro Fall mehr: 0.43s sind hier bequem interaktiv. Für die Server-Dimensionierung zählt die Wall-Time: vLLM kann das eingefrorene Replay beim Batching paralleler Prompts sehr schnell durcharbeiten.

## Vision-Probe

Derselbe feste Google-Passwortverifizierungs-Screenshot wurde über `test/vision-probe.mjs` gesendet:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

Zeiten:

| Vision-Probe-Metrik | Wert |
| --- | ---: |
| TTFT | 1.90s |
| Gesamtzeit | 3.49s |
| Prompt-Tokens | 595 |
| Completion-Tokens | 176 |

Was es richtig erkannt hat:

- die Google-Konto-Passwortverifizierungsseite,
- das Passwortfeld und den leeren Wert,
- die Checkbox "Passwort anzeigen",
- die Aktionen "Anderen Weg versuchen" und "Weiter",
- den roten Passwortfehlerzustand und den Text "Passwort eingeben".

Was es übersehen hat:

- Es las `esokullu@gmail.com` als `ewakullu@gmail.com` falsch.
- Es schrieb weiterhin `Blockers: None`, obwohl ein leeres Passwortfeld auf einem Verifizierungsbildschirm den Fortschritt offensichtlich blockiert.

Das macht das Vision-Ergebnis für das Bewusstsein des Seitenzustands nutzbar, aber nicht sauber genug für identifier-sensitives Routing. Verglichen mit dem früheren Vision-Lauf von Qwen 3.5 9B ist der Gemma 12B QAT-Endpoint viel günstiger bei Image-Tokens und schneller Ende-zu-Ende, aber Qwens UI-OCR und Konto-Chip-Klassifizierung bleiben stärker. Verglichen mit Gemma 4 31B QAT ist die Gesamtzeit fast identisch, aber das 12B-Modell verliert den Konto-String.

## Was das ändert

Gemma 4 12B QAT ist nun das lokale Gemma-Ergebnis, das ich nutzen würde, wenn das 31B-Modell zu groß ist und der ältere 12B-Coder-Build die Alternative wäre. Es ist für First-Action-Routing wesentlich besser als dieser Coder-Lauf und schnell genug, dass sich der Browser-Loop sofort anfühlen sollte.

Es verdrängt Qwen 3.5 9B nicht als den kleinen lokalen Planer mit dem saubereren Routing-Profil. Qwen trifft in diesem gespeicherten Replay weiterhin leicht bessere First-Tool-Entscheidungen. Der Grund für Gemma 4 12B QAT ist Geschwindigkeit, Konsistenz innerhalb der Gemma-Familie und ein funktionierender Low-Token-Vision-Pfad. Der Grund für Qwen 3.5 9B ist besseres Affordance-/OCR-Verhalten und ein kleiner, aber realer Vorsprung bei der First-Action-Qualität.

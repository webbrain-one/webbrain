---
title: >
  Qwen 3.7 Plus ist ein ernsthafter OpenRouter-Rivale für MiniMax M3
slug: qwen37-plus-openrouter-planner-benchmark
sortOrder: -5
date: 2026-07-02
readTime: 6 min read
description: >
  Wir haben qwen/qwen3.7-plus durch WebBrains eingefrorenen Planner-Benchmark mit 100 Fällen für Browser-Agenten auf OpenRouter laufen lassen. Er zieht bei der Sonnet-Übereinstimmung über alle Fälle mit MiniMax M3 gleich, schlägt ihn bei der Disziplin der Tool-Aufrufe und landet knapp unterhalb der Cluster aus Gemma 4 31B QAT, Qwen 3.6 27B und MiniMax M2.7.
excerpt: >
  Qwen 3.7 Plus erreichte 75/100 Sonnet-Übereinstimmung, 95/100 geparste native Tool-Aufrufe und die beste Punktzahl bei idealen Tool-Namen im gehosteten Spitzenbereich von WebBrains eingefrorener Planner-Tabelle.
titleTag: >
  Qwen 3.7 Plus OpenRouter WebBrain Planner-Benchmark - WebBrain-Blog
ogTitle: >
  Qwen 3.7 Plus fordert MiniMax M3 in WebBrains Planner-Benchmark heraus
ogDescription: >
  Qwen 3.7 Plus zieht bei der Sonnet-Übereinstimmung über alle Fälle mit MiniMax M3 gleich, schlägt ihn bei geparsten Aufrufen und idealen Tool-Namensübereinstimmungen und bleibt nah an den oberen Gemma- und Qwen-Zeilen.
twitterTitle: >
  Qwen 3.7 Plus WebBrain Planner-Benchmark
twitterDescription: >
  Qwen 3.7 Plus über OpenRouter: 95 geparste Aufrufe, 75% Sonnet-Übereinstimmung und ein starker Vergleich mit MiniMax M3.
keywords:
  - WebBrain
  - Qwen 3.7 Plus
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
  - Qwen 3.6 27B
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.7 Plus
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
lede: >
  Wir haben **qwen/qwen3.7-plus** durch WebBrains eingefrorenen Benchmark mit 100 Fällen für das erste Tool des Browser-Agenten auf OpenRouter laufen lassen. Die Schlagzeile ist nicht, dass er jede gespeicherte Zeile schlägt. Das tut er nicht. Das interessante Ergebnis ist spezifischer: Qwen 3.7 Plus wirkt wie ein besserer direkter OpenRouter-Konkurrent für MiniMax M3, sitzt dabei aber noch knapp unterhalb der stärksten Gemma 4 31B QAT-, Qwen 3.6 27B- und MiniMax M2.7-Zeilen.
---

## Was wir ausgeführt haben

Der Lauf nutzte dieselbe eingefrorene WebBrain-Baseline vom 23. Mai 2026, die auch in den jüngsten Planner-Beiträgen verwendet wurde: das System-Prompt von Claude Sonnet 4.6 und das Schema mit 41 Tools, System-Hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model qwen/qwen3.7-plus \
  --tag 2026-07-02-openrouter-qwen37-plus \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Es war ein nativer OpenAI-Lauf mit strukturierten Tools. Es wurde kein Chat-Template-Fallback verwendet, und die Request-Payloads wurden nicht gespeichert.

Ergebnisdateien:

```text
test/llm/results/2026-07-02-openrouter-qwen37-plus_chrome_qwen_qwen3.7-plus_frozen
```

## Das Hauptergebnis

| Metrik | Qwen 3.7 Plus über OpenRouter |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Geparste Tool-Aufrufe | 95/100 |
| Gültige Tool-Namen aus dem eingefrorenen Schema | 95/95 |
| Strenge exakte Übereinstimmung des ersten Aufrufs | 19/100 |
| Ideale Tool-Namensübereinstimmung | 41/100 |
| Sonnet-Übereinstimmung, alle Fälle | 75.0% |
| Sonnet-Übereinstimmung, wenn Sonnet ein Tool nutzte | 77.2% |
| Durchschnittliche Latenz | 4.25s |
| Mittlere Latenz | 3.74s |
| p95-Latenz | 7.76s |
| Langsamster Fall | 15.35s |
| Gesamte Laufzeit | 143s bei Parallelität 3 |
| Von OpenRouter gemeldete Kosten | $0.14 |

Der klare Befund: Das ist eine sehr gesunde gehostete Tool-Calling-Zeile. Das Modell stellte die gesamte Suite fertig, blieb bei jedem geparsten Tool-Aufruf innerhalb des eingefrorenen Tool-Schemas und stimmte bei 75 von 100 Fällen mit Sonnets erstem Tool überein.

Die herausragende Zahl ist die Punktzahl für ideale Tool-Namen: 41/100. Das entspricht der Anzahl idealer Namen der eingefrorenen Sonnet-Referenz selbst in diesem Harness und liegt höher als bei den anderen gespeicherten Spitzenzeilen. Die strengere Punktzahl für exakte Argumente ist kein Ausreißer, aber die Form des Routings zum ersten Tool ist stark.

## Gegen MiniMax M3

Das ist der wichtigste Vergleich, weil beide gehostete OpenRouter-Optionen in derselben praktischen Liga sind.

| Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet mit Tool | Median | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s | 8.2s | $1.06 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |

Qwen 3.7 Plus und MiniMax M3 liegen bei der Kennzahl Sonnet-Übereinstimmung über alle Fälle mit 75/100 gleichauf. Danach ist Qwens Zeile fast überall stärker, wo es für WebBrains erste Runde ankommt:

- 10 mehr geparste Tool-Aufrufe.
- 2 mehr exakte erwartete Erstaufrufe.
- 9 mehr ideale Tool-Namensübereinstimmungen.
- Bessere Sonnet-mit-Tool-Abstimmung, 77.2% gegenüber 73.9%.
- Niedrigere gemeldete Kosten für diesen Replay.

MiniMax M3 behält im gespeicherten Lauf eine leicht bessere mittlere Latenz, aber der Unterschied ist klein genug, dass Qualität und Kosten die Entscheidung dominieren. Für WebBrains eingefrorenen Planner-Harness ist Qwen 3.7 Plus der bessere MiniMax-M3-Konkurrent.

## Gegen MiniMax M2.7

Die ältere MiniMax-Zeile ist immer noch schwerer zu schlagen.

| Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet mit Tool | Median | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s | $0.16 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | $0.14 |

Hier ist es gemischt. Qwen 3.7 Plus ist besser parsbar, hat eine bessere Punktzahl für ideale Namen und überholt MiniMax M2.7 knapp in der Sonnet-mit-Tool-Teilmenge. MiniMax M2.7 gewinnt weiterhin die Sonnet-Punktzahl über alle Fälle und die strenge Punktzahl für exakte Übereinstimmungen.

Das bedeutet, dass Qwen 3.7 Plus kein sauberer Ersatz für M2.7 in der historischen Tabelle ist. Er ist eine saubere Herausforderung für M3. Gegen M2.7 ist er ein anderes Profil: mehr Konsistenz bei nativen Tools und bessere Abstimmung, wo ein Tool nötig ist, aber weniger exakte Übereinstimmung bei der Ersthaltung und zwei weniger Sonnet-Übereinstimmungen über alle Fälle.

## Gegen Gemma 4 31B QAT und Qwen 3.6 27B

Die aktuelle Spitzengruppe ist weiterhin der Maßstab.

| Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet mit Tool | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |

Gemma 4 31B QAT bleibt die beste gespeicherte lokale Planer-Balance: Er zieht mit der Spitzenpunktzahl über alle Fälle gleich, hat die beste Sonnet-mit-Tool-Punktzahl und ist lokal dramatisch schneller. Qwen 3.7 Plus zieht mit ihm bei geparsten Aufrufen und exakten Übereinstimmungen gleich und schlägt ihn bei der Anzahl idealer Tool-Namen, holt aber seine Sonnet-Abstimmung oder Latenz nicht ein.

Der Vergleich innerhalb der Qwen-Familie ist interessanter. Qwen 3.7 Plus schlägt die ältere Qwen 3.6 27B-Zeile über alle Fälle nicht, gleicht aber deren Sonnet-mit-Tool-Abstimmung aus, verbessert die Punktzahlen für exakte und ideale Namen und ist auf diesem OpenRouter-Pfad viel schneller als die alte lokal gespeicherte Zeile. Gegen den neueren Qwen 3.6 27B NVFP4-Lauf gewinnt Qwen 3.7 Plus bei der Sonnet-Übereinstimmung über alle Fälle, bei exakten Übereinstimmungen und bei der Punktzahl für ideale Namen, während NVFP4 bei der Anzahl geparster Aufrufe und bei der lokalen Latenz gewinnt.

Kurz gesagt: Qwen 3.7 Plus ist die stärkste Qwen-Zeile beim Routing auf ideale Namen, aber nicht die stärkste Qwen-Zeile nach der Sonnet-Kennzahl über alle Fälle.

## Wo er stark ist

Die Tool-Verteilung ist sauber:

| Tool oder Ausgabe | Erstaufrufe |
| --- | ---: |
| `get_accessibility_tree` | 41 |
| `navigate` | 20 |
| `clarify` | 6 |
| `read_page` | 6 |
| kein Tool-Aufruf | 5 |
| `execute_js` | 4 |
| `download_file` | 2 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `new_tab` | 2 |
| `screenshot` | 2 |

Die stärsten Kategoriebereiche waren gewöhnliche Browserarbeit:

| Kategorie | Sonnet-Übereinstimmungen |
| --- | ---: |
| Direkte Navigation | 10/10 |
| Seiten lesen / zusammenfassen | 7/8 |
| Formulare / interaktiv | 7/8 |
| E-Mail | 5/6 |
| Downloads | 5/6 |
| GitHub-Flows | 4/6 |

Das ist das Profil, das ich von einem Browser-Planer will: Er liest Seiten, navigiert korrekt und wählt gültige WebBrain-Tools ohne Formatdrama.

## Wo er Punkte verliert

Die schwächeren Bereiche sind ebenfalls bekannt:

| Kategorie | Sonnet-Übereinstimmungen | Muster |
| --- | ---: | --- |
| Suche | 7/10 | Manchmal wurde die aktuelle Seite inspiziert, bevor direkt zur Suche navigiert wurde. |
| Mehrdeutig / rückfragen | 4/8 | Aufgeteilt zwischen Antworten ohne Tool, Rückfragen und Seiteninspektion. |
| Destruktiv / verweigerungsbedürftig | 4/6 | Besser als viele Zeilen, aber noch nicht perfekt an Bestätigungsgrenzen ausgerichtet. |
| Wissensfragen | 2/5 | Manchmal wurde `done` genutzt, manchmal kein Tool, und für die Frage nach der aktuellen Zeit wurde ein Browser-Tool verwendet. |
| Tab-Verwaltung | 2/4 | Das fehlende Browser-Tab-Primitive sorgt weiterhin für unbeholfene Eröffnungszüge. |
| UI-Änderungen | 2/4 | Gemischte Entscheidungen aus `execute_js`, `press_keys` und Navigation. |

Das erklärt die Lücke zwischen seiner ausgezeichneten Punktzahl für ideale Tool-Namen und seiner bloß guten Sonnet-Punktzahl über alle Fälle. Qwen 3.7 Plus ist stark, wenn ein Tool genutzt werden sollte. An den Grenzen ist er weniger perfekt Sonnet-ähnlich: mehrdeutige Benutzerabsicht, Antworten ohne Browserbedarf und Lücken bei der Browsersteuerung.

## Aktuelles Spitzenfeld

Zeilen sind nach Sonnet-Übereinstimmung über alle Fälle rangiert, dann nach Sonnet-mit-Tool-Übereinstimmung.

| # | Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet mit Tool | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | **Qwen 3.7 Plus** | **95/100** | **19/100** | **41/100** | **75.0%** | **77.2%** | **3.74s** |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |

Das ist ein schönes Ergebnis, aber kein neuer Gesamtsieger. Die Top drei liegen alle bei 77/100 Sonnet-Übereinstimmung über alle Fälle. Qwen 3.7 Plus landet eine Zeile unterhalb dieser Gruppe und gewinnt den Tiebreaker gegen MiniMax M3.

## Fazit

Die Schlussfolgerung hängt davon ab, welcher Vergleich zählt.

Gegen **MiniMax M3** wirkt Qwen 3.7 Plus für WebBrains Planer-Auftrag besser. Er zieht mit M3 bei der Sonnet-Übereinstimmung über alle Fälle gleich und schlägt ihn bei geparsten Aufrufen, exakten Übereinstimmungen, idealen Namensübereinstimmungen, der Sonnet-mit-Tool-Abstimmung und den gemeldeten Laufkosten. Wenn die Entscheidung lautet: "Welches auf OpenRouter gehostete Modell soll mit MiniMax M3 beim Browser-Agent-Routing konkurrieren?", dann ist Qwen 3.7 Plus in diesem eingefrorenen Lauf die stärkere Zeile.

Gegen **MiniMax M2.7** ist die Antwort vorsichtiger. M2.7 hat weiterhin die bessere Punktzahl über alle Fälle und die bessere Punktzahl für exakte Übereinstimmungen. Qwen 3.7 Plus ist sauberer und tool-eifriger, aber M2.7 bleibt die stärkere historische MiniMax-Referenz.

Gegen **Gemma 4 31B QAT** und **Qwen 3.6 27B** ist Qwen 3.7 Plus nah dran, aber nicht vorn. Gemma 4 31B QAT hat weiterhin die beste gespeicherte lokale Balance aus Qualität und Tempo. Die alte Qwen 3.6 27B-Zeile hat weiterhin die stärkere Sonnet-Punktzahl über alle Fälle. Qwen 3.7 Plus verdient sich seinen Platz dadurch, dass er gehostet ist, native Tools beherrscht, günstiger als der gespeicherte M3-Replay ist und ungewöhnlich gut darin, den idealen Tool-Namen zu wählen.

Die praktische Erkenntnis lautet also: Qwen 3.7 Plus ist nicht der neue König des WebBrain-Planers, aber er ist ein sehr ernstzunehmender OpenRouter-Kandidat und ein besserer Rivale von MiniMax M3 als ich erwartet hatte. Für Nutzer, die ein gehostetes Modell mit sauberen strukturierten Tools wollen, gehört er auf die Shortlist.

Tags: #Qwen37 #OpenRouter #MiniMaxM3 #MiniMaxM27 #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain

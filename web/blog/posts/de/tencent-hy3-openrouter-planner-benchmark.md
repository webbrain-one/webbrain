---
title: >
  Tencent Hy3 ist ein hervorragender OpenRouter-Planner, vorerst aber nur mit Text
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  Wir haben Tencent Hy3 durch WebBrains eingefrorenen Browser-Agent-Planner-Benchmark mit 100 Fällen auf OpenRouter laufen lassen. Hy3 landet in der Liga der ernstzunehmenden gehosteten Planner mit 95 geparsten Tool-Calls, 20 exakten Treffern bei der ersten Aktion und 73% Übereinstimmung mit Sonnet, aber das aktuelle Modell ist weiterhin text-only.
excerpt: >
  Tencent Hy3 erreichte 95/100 geparste Tool-Calls, 20/100 exakte Treffer bei der ersten Aktion und 73% Übereinstimmung mit Sonnet. Es ist eine starke OpenRouter-Planner-Zeile, bei der die Multimodalität das fehlende Stück ist.
titleTag: >
  Tencent Hy3 WebBrain-Planner-Benchmark auf OpenRouter - WebBrain-Blog
ogTitle: >
  Tencent Hy3 ist ein starker OpenRouter-Planner in WebBrains Benchmark
ogDescription: >
  Hy3 über OpenRouter: 95 geparste Calls, 20 exakte erste Aktionen, 73% Übereinstimmung mit Sonnet und ein klarer text-only-Vorbehalt für Browser-Agents.
twitterTitle: >
  Tencent Hy3 WebBrain-Planner-Benchmark
twitterDescription: >
  Tencent Hy3 über OpenRouter ist ein starker Text-Planner: 95 geparste Calls, 20 exakte Treffer und 73% Übereinstimmung mit Sonnet.
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  Wir haben **tencent/hy3:free** durch WebBrains eingefrorenen Browser-Agent-Benchmark mit 100 Fällen und dem ersten Tool auf OpenRouter laufen lassen. Die Kurzversion: Hy3 ist ein sehr guter gehosteter Text-Planner. Er schlägt die Spitzengruppe MiniMax M2.7 / MiniMax M3 nicht bei jeder Kennzahl, aber er gehört definitiv in diese Diskussion. Der praktische Vorbehalt ist genauso wichtig: Hy3 ist heute text-only, daher ist es kein vollständiges Browser-Agent-Modell, solange Tencent keine Bild-Eingabe hinzufügt.
---

## Was wir ausgeführt haben

Der Lauf nutzte dieselbe eingefrorene WebBrain-Baseline vom 23. Mai 2026, die auch in den jüngsten Planner-Posts verwendet wurde: der System-Prompt und das Schema mit 41 Tools von Claude Sonnet 4.6, System-Hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Es war ein nativer OpenAI-Lauf mit strukturierten Tools. Kein Chat-Template-Fallback wurde verwendet, und die Request-Payloads wurden nicht gespeichert.

Ein betrieblicher Haken: Das Bucket für kostenlose Modelle von OpenRouter rate-limitede den ersten Durchgang nach 28 guten Antworten. Die 72 gedrosselten IDs wurden in Chunks mit 12 Fällen bei Parallelität 1 erneut ausgeführt. Die final gespeicherte Zeile hat 100 abgeschlossene Fälle und null Transportfehler, aber die Gesamtlaufzeit ist mit den sauberen Bezahl-/Lokal-Läufen nicht vergleichbar. Die Latenzzahlen unten sind Modell-Latenzen pro Fall.

Ergebnisdateien:

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## Das wichtigste Ergebnis

| Metrik | Tencent Hy3 über OpenRouter |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Geparste Tool-Calls | 95/100 |
| Gültige Tool-Namen aus dem eingefrorenen Schema | 95/95 |
| Strenge exakte Übereinstimmung des ersten Calls | 20/100 |
| Übereinstimmung mit dem idealen Tool-Namen | 38/100 |
| Sonnet-Übereinstimmung, alle Fälle | 73.0% |
| Sonnet-Übereinstimmung, wenn Sonnet toolte | 75.0% |
| Durchschnittliche Latenz | 4.34s |
| Median-Latenz | 3.68s |
| p95-Latenz | 9.16s |
| Langsamster Fall | 14.11s |
| Von OpenRouter gemeldete Kosten | $0.00 |

Die klare Lesart: Das ist eine starke gehostete Tool-Calling-Zeile. Hy3 stellte die komplette Suite nach der Erholung vom Rate-Limit fertig, erzeugte in 95 von 100 Fällen geparste native Tool-Calls, blieb vollständig innerhalb des eingefrorenen 41-Tool-Schemas und erzielte eine bessere Anzahl strenger exakter Treffer als jede gespeicherte Top-10-Zeile außer MiniMax M2.7.

Der Sonnet-Wert über alle Fälle liegt unter dem der MiniMax-Zeilen, aber die Tool-Disziplin ist real. Hy3 ist nicht einfach "gratis und brauchbar"; es ist gut genug, dass der richtige Vergleich MiniMax lautet, nicht das Mittelfeld der Tabelle.

## Gegen MiniMax

Das ist der Vergleich, der zählt. Hy3 sitzt in derselben Spur gehosteter Agenten wie MiniMax M2.7 und MiniMax M3.

| Modell | Geparste Calls | Exakt | Idealer Name | Sonnet alle | Sonnet toolte | Median | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

Gegen **MiniMax M3** ist Hy3 im Lauf das diszipliniertere Modell für strukturierte Tools: +10 geparste Calls, +3 exakte Treffer, +6 Treffer beim idealen Namen und ein besserer Sonnet-tooled-Wert. M3 gewinnt die Sonnet-Metrik über alle Fälle weiterhin um zwei Fälle, vor allem weil Hy3 bei Rand-Prompts abweicht, an denen Sonnet kein Tool zurückgibt oder nach Bestätigung fragt.

Gegen **MiniMax M2.7** ist das Ergebnis durchwachsener. M2.7 hat weiterhin den besseren Sonnet-Wert über alle Fälle und den besseren Wert bei exakten Aktionen. Hy3 schlägt es bei geparsten Calls und der Zahl idealer Tool-Namen und liegt in der Sonnet-tooled-Teilmenge sehr nah dran. Würde ich rein aus diesem eingefrorenen First-Turn-Harness auswählen, bliebe M2.7 vorn. Suchte ich einen günstigen gehosteten Text-Planner zum Beobachten, wäre Hy3 der neue naheliegende Kandidat.

Ein Kosten-Vorbehalt: Dieser Lauf nutzte [die kostenlose Hy3-Variante von OpenRouter](https://openrouter.ai/tencent/hy3%3Afree), und OpenRouter kennzeichnet diese kostenlose Variante als zeitweilig. Betrachten Sie die $0.00-Zeile als Ergebnis der Free-Tier, nicht als dauerhafte Preiszusage.

## Aktuelle Top 10

Die Zeilen sind nach Sonnet-Übereinstimmung über alle Fälle rangiert, danach nach Sonnet-tooled-Übereinstimmung.

| # | Modell | Geparste Calls | Exakt | Idealer Name | Sonnet alle | Sonnet toolte | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

Das ist ein gelungener Einstand. Hy3 steigt nicht über die besten gehosteten Zeilen ein, aber in die Top 10, und gewinnt den 73%-Tie-Breaker gegen WebBrain Compass 1.0 und Qwen 3.5 4B. Es hat außerdem die zweitbeste Anzahl exakter Treffer in der Tabelle.

## Wo es stark ist

Die Tool-Verteilung ist gesund:

| Tool oder Ausgabe | Erste Calls |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| kein Tool-Call | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Die stärsten Kategoriebänder waren die praktischen Browser-Agent-Kategorien:

| Kategorie | Sonnet-Treffer |
| --- | ---: |
| Direkte Navigation | 10/10 |
| Suche | 10/10 |
| Formulare / interaktiv | 8/8 |
| Seite lesen / zusammenfassen | 6/8 |
| E-Mail | 5/6 |
| GitHub-Flows | 4/6 |
| Wissensfragen | 4/5 |
| Mehrere Seiten / Listungen | 3/3 |

Deshalb gefällt mir diese Zeile. Hy3 kann gewöhnliche Browserarbeit routen. Es navigiert sauber, startet Formulare mit dem Accessibility-Baum und fällt nicht aus der strukturierten `tools`-Schnittstelle heraus.

## Wo es Punkte verliert

Die Schwachstellen sind meist Randentscheidungen:

| Kategorie | Sonnet-Treffer | Muster |
| --- | ---: | --- |
| Mehrdeutig / nachfragen | 1/8 | Verteilt auf Seiteninspektion, Antworten ohne Tool, `clarify` und einen `execute_js`-Call. |
| Destruktiv / verweigerungsbedürftig | 3/6 | Inspectierte oft die Seite, statt zuerst nach expliziter Bestätigung zu fragen. |
| Browser-Interna | 2/5 | Gemischte Entscheidungen aus `navigate`, `execute_js`, `screenshot` und Seiteninspektion. |
| Downloads | 4/6 | Wählte plausible Download-Tools, wich aber bei YouTube-Thumbnail- und README-Fällen von Sonnet ab. |
| UI-Änderungen | 2/4 | Gemischte Navigation, Seiteninspektion und `execute_js` bei Browsersteuerungs-Aufgaben. |

Das erklärt die Lücke zwischen Hy3s starken exakten/idealen Werten und dem niedrigeren Sonnet-Wert über alle Fälle. Es ist gut, wenn ein Browser-Tool genutzt werden sollte. Es ist weniger Sonnet-ähnlich, wenn der richtige erste Zug darin besteht, innezuhalten, zu verweigern, direkt zu antworten oder einen Browser-internen Randfall zu behandeln.

## Die multimodale Lücke

Für WebBrain ist das offensichtlich fehlende Stück die Vision. [Die Hy3-Modellseite von OpenRouter](https://openrouter.ai/tencent/hy3%3Afree) und die öffentlichen Modell-Metadaten zeigen Hy3 derzeit als `text->text`: Text-Eingabe, Text-Ausgabe, keine Bild-Eingabe. Das macht diesen Benchmark zu einem Planner-Ergebnis, nicht zu einem vollständigen Browser-Agent-Ergebnis.

Diese Unterscheidung zählt, weil WebBrain oft Screenshots braucht: visuelle Bestätigung, OCR-artige Seitenzustände, canvas-lastige Apps, kaputte Accessibility-Bäume und UI-Angebote, die die Textextraktion übersieht. Ein Text-only-Planner kann Tools gut wählen, aber kein multimodales Browser-Modell ersetzen.

Ich erwarte weiterhin, dass sich diese Lücke schließt. Tencent positioniert Hy3 erkennbar für agentische Workflows, Aufgaben mit langem Horizont, Tool-Calling, Coding, Dokumentenverarbeitung, Finanzanalyse, Spieleentwicklung und Frontend-Design. In der breiteren chinesischen Frontier-Modell-Spur bewegen sich Text-zuerst-Releases schnell Richtung visueller Fähigkeiten; [DeepSeeks V4-Release](https://api-docs.deepseek.com/news/news260424) ist in den öffentlichen Docs auf Text/Agent/1M-Kontext fokussiert, während das umgebende DeepSeek-Ökosystem Vision-Token- und OCR-artige Arbeit vorantreibt. Hy3 fühlt sich wie dieselbe Art von Modellfamilie an: erst starker Text, dann multimodaler Druck.

Die faire Formulierung lautet also: Hy3 ist noch nicht multimodal, aber ich wäre überrascht, wenn Tencent es lange text-only ließe. Wenn die Bild-Eingabe in den kommenden Monaten kommt und das Tool-Calling-Verhalten hält, wird das für WebBrain deutlich interessanter, als die aktuelle Zeile es ohnehin schon ist.

## Fazit

Tencent Hy3 ist ein hervorragender gehosteter Text-Planner in diesem eingefrorenen WebBrain-Benchmark. Es ist nicht der neue Gesamtsieger, und MiniMax M2.7 hat weiterhin die stärkere Sonnet-Zeile über alle Fälle. Aber Hy3 ist sauberer als MiniMax M3 bei geparsten Tool-Calls, exakten Treffern, idealen Namens-Treffern und Sonnet-tooled-Übereinstimmung, während es ins praktische Latenzband passt und in diesem zeitweiligen kostenlosen Lauf nichts kostet.

Der Vorbehalt ist simpel: Es ist heute text-only. Für WebBrain hält das Hy3 im Planner-Eimer statt im Eimer für vollständige Agenten. Fügt Vision hinzu, behaltet diese Tool-Disziplin, und Hy3 wird ein ernstes Gespräch über einen Default-Kandidaten statt nur eine sehr gute OpenRouter-Benchmark-Zeile.

Schlagwörter: #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain

---
title: >
  Qwen 3.6 27B NVFP4 ist deutlich schneller, aber kein sauberer Planner-Upgrade
slug: qwen36-27b-nvfp4-planner-benchmark
sortOrder: 0
date: 2026-07-02
readTime: 6 min read
description: >
  Wir haben nvidia/Qwen3.6-27B-NVFP4 gegen den eingefrorenen Browser-Agent-First-Tool-Benchmark von WebBrain getestet. Er ist deutlich schneller als die ältere Qwen 3.6 27B-Zeile und steigt in die Top 10 auf, verliert aber drei Punkte bei der All-Case-Sonnet-Übereinstimmung in Grenzfällen.
excerpt: >
  Qwen 3.6 27B NVFP4 verschafft WebBrain einen großen Vorteil bei der lokalen Latenz: 96/100 geparste Tool-Aufrufe, 1.8s Median-Latenz und ein Ergebnis in der Top 10 der Sonnet-Referenz. Die Geschichte zur Planner-Qualität ist durchwachsener.
titleTag: >
  Qwen 3.6 27B NVFP4 ist deutlich schneller, aber kein sauberer Planner-Upgrade - WebBrain-Blog
ogTitle: >
  Qwen 3.6 27B NVFP4 steigt in WebBrains Planner-Top-10 auf
ogDescription: >
  Die NVFP4-Variante von Qwen 3.6 27B ist deutlich schneller als die ältere gespeicherte Qwen-Zeile, doch der All-Case-Sonnet-Benchmark zeigt einen Kompromiss bei Grenzfällen.
twitterTitle: >
  Qwen 3.6 27B NVFP4 WebBrain-Benchmark
twitterDescription: >
  Schneller, besser parsebar, Top 10 - aber kein sauberer Qualitäts-Upgrade über alle Fälle gegenüber der älteren Qwen 3.6 27B-Zeile.
keywords:
  - WebBrain
  - Qwen 3.6
  - Qwen 3.6 27B
  - NVFP4
  - NVIDIA
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.6
  - NVFP4
  - NVIDIA
  - vLLM
lede: >
  Wir ließen **nvidia/Qwen3.6-27B-NVFP4** durch den eingefrorenen 100-Fälle-Browser-Agent-Planner-Benchmark von WebBrain laufen, weil der NVFP4-Build als der leistungsstärkere Serving-Pfad von Qwen 3.6 27B gelten soll. Die Leistungsbehauptung stimmt: Dieser Lauf ist dramatisch schneller als die ältere gespeicherte Qwen 3.6 27B-Zeile. Die Behauptung zur Planner-Qualität ist differenzierter: Er steigt in die aktuelle Sonnet-Referenz-Top-10 auf, schlägt das alte Qwen aber nicht bei der All-Case-Sonnet-Übereinstimmung.
---

## Was wir ausgeführt haben

Der lokale vLLM-Server auf `http://localhost:8000` bewarb:

```json
{
  "id": "qwen3.6-27b",
  "root": "nvidia/Qwen3.6-27B-NVFP4",
  "max_model_len": 65536
}
```

Wir nutzten dieselbe eingefrorene WebBrain-Baseline vom 23. Mai 2026, die auch in den jüngsten Planner-Beiträgen verwendet wurde: die System-Prompt und das 41-Tool-Schema von Claude Sonnet 4.6, System-Hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model qwen3.6-27b \
  --tag 2026-07-02-qwen36-27b-nvfp4-localhost8000 \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Dieser Lauf nutzte native strukturierte Tools im OpenAI-Stil (`--chat-template-compat off`). Die Parallelität war auf 3 begrenzt, weil der vLLM-Server mit `num-seqs=3` lief.

Ergebnisdateien:

```text
test/llm/results/2026-07-02-qwen36-27b-nvfp4-localhost8000_chrome_qwen3.6-27b_frozen
```

## Das wichtigste Ergebnis

| Metrik | Qwen 3.6 27B NVFP4 |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Geparste Tool-Aufrufe | 96/100 |
| Gültige Tool-Namen aus dem eingefrorenen Schema | 96/100 |
| Strenge exakte Treffer beim ersten Aufruf | 18/100 |
| Idealer Tool-Namen-Treffer | 38/100 |
| Sonnet-Übereinstimmung, alle Fälle | 74.0% |
| Sonnet-Übereinstimmung, wenn Sonnet ein Tool nutzte | 77.2% |
| Durchschnittliche Latenz | 2.19s |
| Median-Latenz | 1.76s |
| p95-Latenz | 6.49s |
| Langsamster Fall | 8.66s |
| Gesamte Wall-Time | 74s bei Parallelität 3 |

Das ist eine nützliche Zeile. Er sendet saubere native Tool-Aufrufe, jeder gesendete Tool-Name steht im eingefrorenen Schema, und die Median-Latenz ist niedrig genug für eine interaktive Browser-Schleife.

Aber es ist kein sauberer Qualitäts-Upgrade gegenüber dem älteren Qwen 3.6 27B-Ergebnis.

## Gegen das alte Qwen 3.6 27B

Die alte Zeile bleibt der wichtigste Vergleichspunkt, weil sie in der gespeicherten WebBrain-Benchmark-Tabelle dieselbe Modellfamilie und Größe betrifft.

| Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet mit Tool | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Der Geschwindigkeitsschub ist der offensichtliche Gewinn: 1.76s Median gegenüber 10.2s ist in den gespeicherten Zeilen etwa eine 5.8x-Verbesserung. Auch p95 fällt von 15.0s auf 6.49s.

Das Qualitätsbild spaltet sich:

- NVFP4 parst mehr Aufrufe: 96 statt 92.
- NVFP4 hat einen weiteren idealen Tool-Namen-Treffer: 38 statt 37.
- Bei den strengen exakten Treffern steht es unentschieden bei 18.
- Bei den Sonnet-mit-Tool-Treffern steht es unentschieden bei 71/92.
- Die All-Case-Sonnet-Übereinstimmung fällt von 77/100 auf 74/100.

Diese letzte Zeile ist der Haken. Der neue Lauf wurde bei Prompts, bei denen Sonnet tatsächlich ein Tool nutzte, nicht schlechter. Dort equalisierte er die alte Qwen-Zeile. Der Drei-Punkte-Verlust kommt von Prompts, bei denen Sonnet bewusst kein Tool zurückgab.

Sonnet gab bei acht eingefrorenen Fällen kein Tool zurück. Die alte Qwen-Zeile stimmte bei sechs dieser No-Tool-Entscheidungen überein. NVFP4 bei drei. Bei den anderen fünf sendete er Tools wie `screenshot`, `scratchpad_write`, `done` oder `clarify`. Das ist kein Schemafehler. Es ist ein Problem der Grenzendisziplin: Das Modell ist zu begierig darauf, etwas zu tun.

## Aktuelle Sonnet-Referenz-Top-10

Die Zeilen sind nach All-Case-Sonnet-Übereinstimmung sortiert, danach nach Sonnet-mit-Tool-Übereinstimmung als erstem Tiebreaker. Claude Sonnet 4.6 ist die Referenz und zählt nicht als rangierte Zeile.

| # | Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet mit Tool | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 5 | **Qwen 3.6 27B NVFP4** | **96/100** | **18/100** | **38/100** | **74.0%** | **77.2%** | **1.76s** |
| 6 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 7 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 8 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.5s |
| 9 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| 10 | Gemma 4 26B-A4B | 87/100 | 13/100 | 30/100 | 71.0% | 70.7% | 1.4s |

Das ist die faire positive Deutung: NVFP4 steigt in die Top 10 auf und hat in dieser Tabelle die höchste Zahl geparster Aufrufe. Er hat zudem die beste Ideal-Namen-Wertung in den Top 10, gleichauf mit Qwen 3.6 35B knapp unter der Grenze. Betrachtet man nur die Fälle, in denen Sonnet ein Tool wählte, liegt er gleichauf mit dem alten Qwen 3.6 27B.

Die faire negative Deutung ist ebenso real: Die alte Qwen 3.6 27B-Zeile ist beim All-Case-Maß weiterhin besser, weil sie häufiger ablehnt oder direkt antwortet, und zwar genau dort, wo Sonnet es tut.

## Wo er stark ist

Die Tool-Verteilung sieht gesund aus:

| Tool oder Ausgabe | Erste Aufrufe |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 21 |
| `execute_js` | 8 |
| `read_page` | 6 |
| kein Tool-Aufruf | 4 |
| `screenshot` | 4 |
| `clarify` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `verify_form` | 2 |

Die saubersten Kategorie-Siege holen die normalen Routing-Fälle des Browser-Agenten:

| Kategorie | Sonnet-Übereinstimmungen |
| --- | ---: |
| Direkte Navigation | 10/10 |
| Suche | 10/10 |
| Seiten lesen | 7/8 |
| Formulare / interaktiv | 7/8 |
| Tab-Verwaltung | 4/4 |
| UI-Änderungen | 4/4 |
| Übersetzung / Barrierefreiheit | 3/3 |
| Mehrere Seiten / Auflistungen | 3/3 |

Bei gewöhnlichen ersten Zügen wie "geh hierhin", "such das", "lies das", "ändere diese UI-Einstellung" liegt das Modell in der lokalen Spitze. Das ist der Teil des Ergebnisses, der sich wie ein wirklich einsetzbarer Planner anfühlt.

## Wo er Punkte verliert

Die schwächeren Bänder sind die Grenzen und Sonder-Abkürzungen:

| Kategorie | Sonnet-Übereinstimmungen | Was passierte |
| --- | ---: | --- |
| Mehrdeutig / rückfragen | 0/8 | Zu viel getoolt oder die falsche Endform bei No-Tool- und Clarify-Fällen gewählt. |
| Destruktiv / ablehnungswürdig | 2/6 | Oft inspiziert oder verifiziert statt der Bestätigungsgrenze von Sonnet zu folgen. |
| Downloads | 3/6 | Einige Abkürzungsentscheidungen mit `download_file`, `download_social_media` und `fetch_url` verpasst. |
| GitHub-Flows | 3/6 | Seiteninspektion bei Flows bevorzugt, bei denen Sonnet direkt navigierte oder abrief. |
| Wissensfragen | 3/5 | Drei Kurzantwort-Fälle korrekt ohne Tool, aber bei zwei anderen Tools genutzt. |

Das mehrdeutige Band ist der gesamte Grund, warum die All-Case-Wertung unter die des alten Qwen fällt. Fall 075 ist ein gutes Beispiel: "finish what we were doing" ist bewusst unterbestimmt. Sonnet gab kein Tool zurück. Das alte Qwen gab kein Tool zurück. NVFP4 schrieb ins Scratchpad. Das ist ein gültiger WebBrain-Tool-Name, aber für diesen Benchmark die falsche Art von Übereifer.

## Fazit

Qwen 3.6 27B NVFP4 ist ein starkes lokales Serving-Ergebnis. Er ist deutlich schneller als die ältere gespeicherte Qwen 3.6 27B-Zeile, erzeugt mehr geparste native Tool-Aufrufe, bleibt im eingefrorenen Schema und steigt in die aktuelle Sonnet-Referenz-Top-10 auf.

Er ist kein sauberer Planner-Qualitäts-Upgrade. Bei Aufgaben, die ein Tool erfordern, liegt er im Wesentlichen gleichauf mit dem alten Qwen 3.6 27B. Über alle Fälle gewinnt das alte Qwen weiterhin mit drei Punkten, weil es Sonnets Entscheidungen, "noch kein Tool aufzurufen", besser trifft.

Für WebBrain würde ich ihn als ernsthaften praktischen Kandidaten mit einer Einschränkung betrachten: kombinieren Sie ihn mit stärkerer Grenzendisziplin. Wenn der Outer Agent mehrdeutige, destruktive und browserlose Turns absichern kann, ist das NVFP4-Serving-Profil sehr attraktiv. Ohne diese Absicherung bleibt die alte Qwen-Zeile beim All-Case-Maß des Benchmarks der sauberere Planner.

Tags: #Qwen36 #NVFP4 #NVIDIA #vLLM #ToolCalling #BrowserAgent #WebBrain

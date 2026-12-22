---
title: >
  Kompaktes Tool-Routing im Vergleich: 10 Modelle von 2B bis 35B
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Eine aktualisierte WebBrain-Compact-Benchmark-Tabelle, die Compass Tiny mit Gemma 4, Qwen 3.5, Qwen 3.6, Qwen 3.8, Nanbeige und dem LFM2.5-Basismodell vergleicht.
excerpt: >
  Sechs neue lokale Läufe erweitern den Compact-Vergleich. Qwen3.8-27B führt bei der Genauigkeit für strenge exakte Aktionen, während ein lockereres, reine Namens-Treffer einbeziehendes Maß eine andere Reihenfolge ergibt.
titleTag: >
  Kompaktes Tool-Routing: 10 Modelle im Vergleich - WebBrain-Blog
ogTitle: >
  Kompaktes Tool-Routing: 10 Modelle im Vergleich
ogDescription: >
  Die neuesten WebBrain-Compact-Routing-Ergebnisse für Compass Tiny, Gemma 4, Qwen, Nanbeige und LFM2.5.
twitterTitle: >
  Kompaktes Tool-Routing: die aktualisierte WebBrain-Tabelle
twitterDescription: >
  Zehn Modelle von 2B bis 35B, gemessen an derselben Compact-Browser-Tool-Suite.
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Wir haben sechs lokale Modelle in den WebBrain-Compact-Routing-Benchmark aufgenommen.** Die aktualisierte Tabelle umfasst nun 10 Modelle von 2B bis 35B. Qwen3.8-27B führt bei der Genauigkeit für strenge exakte Aktionen und bei der Abdeckung strukturierter Aufrufe im ersten Durchlauf. Ein separates, lockereres Maß auf Tool-Familien-Ebene ergibt eine andere Reihenfolge, sollte aber nicht als End-to-End-Szenarienerfolg gelesen werden.
------

## Aktualisierte Ergebnisse

Die Suite enthält 100 Prompts im ersten Durchlauf und 100 Szenarien mit Zustand. Elf Szenarien liegen bewusst außerhalb des Compact-Modus, sodass 89 bewertete Szenarien verbleiben. **Strenge exakte Aktion** verlangt, dass sowohl der Referenz-Toolname als auch seine Argumente übereinstimmen. **Lockere Tool-Familien-Übereinstimmung** berücksichtigt zusätzlich Übereinstimmungen allein nach Namen und Ausgaben in Textform, die der erwarteten Tool-Familie zugeordnet werden; sie ist diagnostisch, kein Punktwert für Task-Erfolg.

| Modell | Parameter | Strukturierte Aufrufe im ersten Durchlauf | **Strenge exakte Aktion (/89)** | Lockere Tool-Familien-Übereinstimmung (/89) | Lockere Trefferquote |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B angegeben | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B Basis | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## Auffällig

- Qwen3.8-27B erzielt das stärkste Ergebnis bei strengen exakten Aktionen und die höchste Rate strukturierter Aufrufe im ersten Durchlauf.
- Gemma 4 E2B führt nur im lockeren Maß: 8 der 45 anerkannten Ergebnisse sind exakt, während 37 reine Namens-Treffer oder gleichwertige Text-Treffer sind. Qwen3.8 erzielt 17 exakte Ergebnisse und 22 zusätzliche lockere Übereinstimmungen.
- Die Modellgröße allein ist nicht die eigentliche Aussage, aber auch nicht das lockere Ranking. Die strenge und die lockere Spalte messen unterschiedliches Verhalten und sollten gemeinsam gelesen werden.

## Hinweise

Die sechs neuen Zeilen—Gemma 4 E2B, Gemma 4 E4B, Gemma 4 12B QAT, Nanbeige4.2-3B, Qwen3.5-4B und Qwen3.5-2B—wurden lokal als 4-Bit-Modelle über LM Studio ausgeführt. Die Parallelität variierte von eins bis vier, daher ist dies eine Qualitätstabelle und kein Geschwindigkeitsvergleich. Die angezeigte E4B-Zeile stammt aus dem zweiten Lauf mit Parallelität 2; der erste ergab 13 exakte und 42 lockere Übereinstimmungen, was eine moderate Lauf-zu-Lauf-Streuung zeigt.

Der Runner erfasst die nächste Antwort des Modells, ohne die Browser-Aktion auszuführen. Dies sind Routing-Ergebnisse, keine End-to-End-Abschlussraten. Die von Sonnet verfasste Referenzaktion ist ein Regressionsziel und kein Orakel: Ein vorsichtiges Modell darf durchaus erst prüfen und dann handeln. Im gepaarten E2B/Qwen3.8-Vergleich waren alle 19 nur E2B zugesprochenen Szenarien lockere `ideal_name`-Ergebnisse, keine exakten Aktionen-und-Argumente-Übereinstimmungen.

Schlagwörter: #WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny

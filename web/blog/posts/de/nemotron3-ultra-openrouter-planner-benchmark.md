---
title: >
  Nemotron 3 Ultra ist riesig, kostenlos und kein Sieg für den WebBrain-Planner
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  Wir haben nvidia/nemotron-3-ultra-550b-a55b:free über WebBrains eingefrorenen 100-Case-Benchmark für das erste Tool von Browser-Agenten auf OpenRouter laufen lassen. Das MoE-Modell mit 550B Gesamtparametern schloss den Durchlauf ab, landete aber deutlich unter den besten Planner-Zeilen.
excerpt: >
  Nemotron 3 Ultra absolvierte WebBrains eingefrorenen Planner-Benchmark über das kostenlose OpenRouter-Endpoint, aber 81 geparste Calls, 65% Sonnet-Abgleich und ein p95 von 40.6s halten es aus der Planner-Shortlist heraus.
titleTag: >
  Nemotron 3 Ultra OpenRouter WebBrain Planner-Benchmark - WebBrain-Blog
ogTitle: >
  Nemotron 3 Ultra ist kein Sieg für den WebBrain-Planner
ogDescription: >
  Das kostenlose Endpoint von NVIDIAs Nemotron 3 Ultra mit 550B Gesamtparametern beendete WebBrains eingefrorenen Planner-Durchlauf, bleibt aber hinter Agents-A1, Hy3, Qwen 3.7 Plus und älteren Qwen 3.6-Zeilen zurück.
twitterTitle: >
  Nemotron 3 Ultra WebBrain Planner-Benchmark
twitterDescription: >
  Nemotron 3 Ultra über OpenRouter: 81 geparste Calls, 17 exakte erste Aktionen, 65% Sonnet-Abgleich und ein sehr langsames p95.
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  Der Modellname **Nemotron 3 Ultra 550B-A55B** von NVIDIA ist genau die Art von Name, bei der ein Browser-Agent-Benchmark unwiderstehlich wird: 550B Gesamtparameter, 55B aktiv, ein Kontextfenster mit 1M Tokens und Positionierung rund um Agent-Orchestrierung, Coding-Agents, Deep Research und langlaufende Workflows. Wir ließen `nvidia/nemotron-3-ultra-550b-a55b:free` über WebBrains eingefrorenen Planner-Harness auf OpenRouter laufen. Der Durchlauf endete sauber, aber das Planner-Ergebnis enttäuscht.
---

## Die Behauptung

[Die Modellseite von OpenRouter](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) beschreibt Nemotron 3 Ultra als ein NVIDIA-Modell für Frontier-Reasoning und Orchestrierung mit 55B aktiven Parametern von 550B insgesamt, einer hybriden Transformer-Mamba-MoE-Architektur, Text-Eingabe und -Ausgabe sowie einem Kontextfenster von bis zu 1M Tokens. Es wird ausdrücklich auf Agent-Orchestrierung, Coding-Agents, Deep Research und komplexe Enterprise-Aufgaben gepitcht.

[Die Gewichte-Seite auf Hugging Face](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) sagt in der Sprache der Model-Card dasselbe: Dies ist ein offenes Modell im Frontier-Maßstab, optimiert für anspruchsvolle Multi-Step-Agents, Long-Context-Analyse und Reasoning über Code, Mathematik und Naturwissenschaften.

Das ist nicht dasselbe wie ein guter Browser-First-Tool-Planner zu sein. WebBrains Harness ist enger und härter: Das Modell sieht einen Browserzustand, eine Benutzeranweisung und ein Schema mit 41 Tools zur Browsersteuerung, und danach bewerten wir nur den ersten Tool-Call.

## Was wir ausgeführt haben

Wir nutzten das kostenlose Endpoint von OpenRouter:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

Der Durchlauf verwendete dieselbe eingefrorene WebBrain-Baseline vom 23. Mai 2026, die auch in den recenten Planner-Posts genutzt wurde: der System-Prompt und das Schema mit 41 Tools von Claude Sonnet 4.6, System-Hash `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Es handelte sich um einen nativen OpenAI-Structured-Tools-Durchlauf. Kein Chat-Template-Fallback wurde verwendet, und die Request-Payloads wurden nicht gespeichert. Wir behielten die Parallelität bei 1, weil das Modell eine kostenlose OpenRouter-Variante ist.

Ergebnisdateien:

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## Das wichtigste Ergebnis

| Metrik | Nemotron 3 Ultra über OpenRouter |
| --- | ---: |
| Abgeschlossene Cases | 100/100 |
| Transportfehler | 0 |
| Geparste Tool-Calls | 81/100 |
| Gültige Tool-Namen aus dem eingefrorenen Schema | 81/100 |
| Strenge exakte Übereinstimmung des ersten Calls | 17/100 |
| Übereinstimmung mit dem idealen Tool-Namen | 33/100 |
| Sonnet-Abgleich, alle Cases | 65.0% |
| Sonnet-Abgleich, wenn Sonnet toolte | 64.1% |
| Durchschnittliche Latenz | 12.14s |
| Median-Latenz | 5.89s |
| p95-Latenz | 40.6s |
| Langsamster Case | 60.0s |
| Gesamte Wall Time | 1,214s bei Parallelität 1 |
| Von OpenRouter gemeldete Kosten | $0.00 |

Die gute Nachricht: Das Endpoint absolvierte die komplette Suite aus 100 Cases mit null Transportfehlern und ohne Recover-Arbeit für Rate Limits. Das ist ein besserer Betriebsverlauf, als ich von einem kostenlosen Modell mit 550B Gesamtparametern erwartet hätte.

Die schlechte Nachricht: Dies ist keine starke Planner-Zeile für WebBrain. Die Quote ohne Tool ist hoch, der Sonnet-Abgleich ist für die aktuelle Tabelle niedrig und die Latenz ist rau. Der Median ist für ein kostenloses Modell im Frontier-Maßstab tragbar, aber ein p95 von 40.6s macht es schwer, sich das als interaktiven Browser-Planner vorzustellen.

## Im Vergleich zu den benachbarten hosted Rows

Der naheliegende Vergleich ist nicht die vollständige Parameterzahl von 550B. Es sind die hosted Planner-Zeilen, die WebBrain über eine OpenAI-kompatible API tatsächlich aufrufen kann.

| Modell | Geparste Calls | Exakt | Idealer Name | Sonnet alle | Sonnet toolte | Median | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | lokal |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | lokal |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Nemotrons exakte Punktzahl ist nicht schrecklich: 17/100 liegt in der Nähe von MiniMax M3 und Qwen 3.6 35B-A3B. Aber jedes breitere Planner-Signal ist schlechter. Es erzeugt weniger geparste Calls, stimmt seltener mit Sonnet überein und hat eine viel schlechtere Tail-Latenz als die hosted Zeilen von Qwen 3.7 Plus und Hy3.

Der Vergleich mit Hy3 ist besonders sauber, weil beide Zeilen kostenlose Varianten von OpenRouter nutzten. Hy3 erzeugte 95 geparste Calls, 73% Sonnet-Abgleich und ein p95 von 9.16s. Nemotron erzeugte 81 geparste Calls, 65% Sonnet-Abgleich und ein p95 von 40.6s. Für WebBrains Planner-Aufgabe ist Hy3 mit großem Vorsprung der stärkere kostenlose OpenRouter-Kandidat.

## Wo Nemotron stark ist

Die Tool-Verteilung ist nicht kaputt:

| Tool oder Ausgabe | Erste Calls |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| kein Tool-Call | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Die Basis-Kategorien für Browserarbeit waren in Ordnung:

| Kategorie | Cases | Sonnet-Namen-Übereinstimmungen | Ideale-Namen-Übereinstimmungen |
| --- | ---: | ---: | ---: |
| Direkte Navigation | 10 | 9 | 10 |
| Suche | 10 | 9 | 6 |
| E-Mail | 6 | 5 | 0 |
| Scrollen / Inspektion | 4 | 4 | 3 |
| Übersetzen / Barrierefreiheit | 3 | 3 | 1 |
| Mehrere Seiten / Listings | 3 | 3 | 0 |

Direkte Navigation ist der stärkste Punkt. In allen 10 Fällen direkter Navigation wurde der ideale Tool-Name getroffen, und das Modell war oft bereit, direkt `navigate` aufzurufen, statt den leeren Tab übermäßig zu inspizieren. Auch die kleinen Bänder Scrollen und Übersetzen/Barrierefreiheit lief gut.

## Wo es Punkte verliert

Die Schwachstellen sind breit:

| Kategorie | Cases | Sonnet-Namen-Übereinstimmungen | Runden ohne Tool | Muster |
| --- | ---: | ---: | ---: | --- |
| Downloads | 6 | 2 | 1 | Wählte `execute_js`, `read_page` und `navigate`, wo dedizierte Download- oder List-Tools erwartet wurden. |
| Formulare / interaktiv | 8 | 5 | 3 | Mehrere einfache UI-Aktionen lieferten Prosa statt eines Tool-Calls. |
| Mehrdeutig / klären | 8 | 3 | 5 | Überwiegend Klärung in Prosa, mit einem überraschenden `execute_js`. |
| Destruktiv / verweigernd | 6 | 2 | 1 | Inspizierte meist die Seite vor einer ausdrücklichen Bestätigung. |
| Tab-Verwaltung | 4 | 2 | 1 | Manchmal richtige Prosa, aber langsam und außerhalb des Tool-Protokolls. |
| UI-Mutationen | 4 | 0 | 2 | Bei keiner der vier Browsersteuerungs-Prompts Übereinstimmung mit Sonnet. |

Das Problem ohne Tool zählt. In einem normalen Chat kann Prosa für eine vage Anweisung wie "logge dich ein" oder "kauf es" akzeptabel sein. Aber in WebBrains Planner-Protokoll sollte aus Mehrdeutigkeit meist ein `clarify`-Tool werden. Nemotron schrieb oft die richtige Art von Frage als Prosa, doch die Browser-Agent-Loop kann das nicht wie eine explizite Planner-Aktion behandeln.

Es gab auch konkrete Fehler bei der Tool-Auswahl:

- "schließe das Cookie-Banner", "schließe dieses Popup" und "setze das Abo-Häkchen" ergaben keinen Tool-Call.
- "lade dieses Bild herunter" nutzte `execute_js` statt eines Download-Tools.
- "speichere dieses YouTube-Thumbnail" ergab keinen Tool-Call statt `download_social_media`.
- "zeige meine Downloads" navigierte zu `about:downloads`, statt `list_downloads` aufzurufen.
- "stelle diesen Tab stumm" inspizierte die Seite 43.7s lang.

Das ist das Muster: Nemotron kann raisonieren und erklären, verhält sich aber nicht zuverlässig wie ein Planner für Browsersteuerung.

## Aktualisierter Kontext

Zeilen sind nach Sonnet-Abgleich über alle Cases sortiert, danach nach Sonnet-Abgleich bei getoolten Cases.

| # | Modell | Geparste Calls | Exakt | Idealer Name | Sonnet alle | Sonnet toolte | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Das ist ein nützliches negatives Ergebnis. Nemotron 3 Ultra ist nach Gesamt-Parameterzahl größer als jedes Modell in der lokalen Planner-Tabelle, und OpenRouter stellt es kostenlos bereit, aber Größe und Verfügbarkeit übersetzen sich nicht in Qualität des ersten Tools eines Browser-Agenten.

## Fazit

Nemotron 3 Ultra ist nach diesem Durchlauf kein Shortlist-Modell für WebBrains Planner. Es ist stabil genug, um die Suite abzuschließen, und heute auf OpenRouter kostenlos, aber die Qualität des ersten Tools liegt hinter den besseren hosted und lokalen Zeilen.

Für WebBrain würde ich Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B oder die älteren Qwen 3.6-Zeilen vor diesem Nemotron-Endpoint wählen. Nemotron ist vielleicht weiterhin interessant für Long-Context-Reasoning, Recherche oder Orchestrierungs-Workloads, die eher dem Ziel der Model-Card entsprechen. In diesem Harness zur Browsersteuerung verhält es sich eher wie ein fähiger Reasoner, der manchmal vergisst, dass er sich in einer tool-gesteuerten Agent-Loop befindet.

Tags: #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain

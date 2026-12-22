---
title: >
  Poolside Laguna XS ist schnell und kostenlos, aber kein Sieg für den WebBrain-Planer
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  Wir haben poolside/laguna-xs-2.1:free durch den eingefrorenen 100-Fälle-Benchmark für das erste Tool des Browser-Agenten von WebBrain auf OpenRouter laufen lassen. Der Aufruf ist sehr schnell und kostenlos, aber 65% Sonnet-Übereinstimmung, nur 6 exakte Erstaktionen und missgebildete Tool-Namen halten ihn aus der Planer-Kurzliste heraus.
excerpt: >
  Laguna XS absolvierte die eingefrorene Planer-Suite von WebBrain mit 92 geparsten Calls, 89 gültigen Tool-Namen, 65% Sonnet-Übereinstimmung und einer Median-Latenz von 1.30s. Der Endpoint ist schnell; die Planerqualität ist nicht wettbewerbsfähig.
titleTag: >
  Poolside Laguna XS ist schnell und kostenlos, aber kein Sieg für den WebBrain-Planer - WebBrain-Blog
ogTitle: >
  Poolside Laguna XS ist schnell und kostenlos, aber kein Planer-Sieg
ogDescription: >
  Laguna XS auf OpenRouter ist schnell und kostenlos, aber die WebBrain-Planer-Zeile landet bei 65% Sonnet-Übereinstimmung mit schwachem Exact-Match-Verhalten und einigen missgebildeten Tool-Namen.
twitterTitle: >
  Poolside Laguna XS WebBrain-Planer-Benchmark
twitterDescription: >
  Laguna XS über OpenRouter: 92 geparste Calls, 89 gültige Tool-Namen, 6 exakte Erstaktionen, 65% Sonnet-Übereinstimmung und 1.30s Median-Latenz.
keywords:
  - WebBrain
  - Poolside
  - Laguna XS
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - free model
tags:
  - Poolside
  - Laguna XS
lede: >
  `poolside/laguna-xs-2.1:free` ist ein verführerisches OpenRouter-Ziel für WebBrain, denn es ist kostenlos, schnell und stellt natives Tool Calling über die OpenAI-kompatible API bereit. Wir ließen es denselben eingefrorenen 100-Fälle-Benchmark für das erste Tool des Browser-Agenten durchlaufen, der in den jüngsten Planer-Posts verwendet wurde. Das Ergebnis ist nützlich, aber nicht schmeichelhaft: Laguna XS ist eine der schnelleren gehosteten Zeilen, die wir getestet haben, landet aber im 65%-Band der Sonnet-Übereinstimmung und erzeugt nur sechs strenge exakte Erstcall-Übereinstimmungen.
---

## Was wir ausgeführt haben

Wir nutzten den OpenAI-kompatiblen Endpoint von OpenRouter:

```text
poolside/laguna-xs-2.1:free
```

Der Lauf verwendete dieselbe eingefrorene WebBrain-Baseline vom 23. Mai 2026, die auch die jüngsten Planer-Posts verwenden: der System-Prompt und das Schema mit 41 Tools von Claude Sonnet 4.6, System-Hash `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-xs-2.1:free \
  --tag 2026-07-10-openrouter-laguna-xs \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Es war ein nativer OpenAI-Lauf mit strukturierten Tools. Kein Chat-Template-Fallback wurde verwendet, und Request-Payloads wurden nicht gespeichert.

Ein betrieblicher Haken: der Pool kostenloser Modelle von OpenRouter erzwang ein Limit `free-models-per-min` von 16 Anfragen pro Minute. Der erste volle Durchlauf lief nach den frühen Fällen auf 429er. Danach nahmen wir die fehlgeschlagenen Fälle einzeln und mit Pausen wieder auf. Die finale Ergebnisliste pro Fall unten enthält 100 abgeschlossene Fälle und null verbleibende Transportfehler; die reale Durchlaufzeit ist daher mit normalen ununterbrochenen Läufen nicht vergleichbar.

Ergebnisdateien:

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## Das Kernergebnis

| Metrik | Poolside Laguna XS über OpenRouter |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler nach gestaffeltem Retry | 0 |
| Geparste Tool-Aufrufe | 92/100 |
| Gültige Tool-Namen aus eingefrorenem Schema | 89/100 |
| Missgebildete Tool-Namen | 3 |
| Strenge exakte Erstcall-Übereinstimmung | 6/100 |
| Idealer Tool-Name-Treffer | 27/100 |
| Sonnet-Abgleich, alle Fälle | 65.0% |
| Sonnet-Abgleich, wenn Sonnet toolte | 65.2% |
| Sonnet-Entscheidungen ohne Tool getroffen | 5/8 |
| Durchschnittliche Latenz | 1.62s |
| Median-Latenz | 1.30s |
| p95-Latenz | 3.08s |
| Langsamster Fall | 16.32s |
| Von OpenRouter gemeldete Kosten | $0.00 |

Die Geschwindigkeit ist wirklich gut. Die Median-Latenz betrug 1.30s, p95 lag bei 3.08s, und der Endpoint meldete für diesen kostenlosen Lauf null Kosten. Für ein gehostetes Modell hinter OpenRouter ist das ein angenehmes Betriebsprofil.

Das Problem ist die Planer-Bewertung. Laguna XS landet bei derselben 65%-Sonnet-Übereinstimmung über alle Fälle wie Nex-N2-mini und Nemotron 3 Ultra free, aber mit deutlich schwächerem streng exaktem Verhalten als beide. Sechs exakte Erstcall-Übereinstimmungen reichen für den Standard-Planer-Slot von WebBrain nicht.

## Das Protokollproblem

Laguna XS sandte native OpenAI-`tool_calls`, aber drei dieser Aufrufe hatten missgebildete Tool-Namen. Statt einer Funktion aus dem Schema mit 41 Tools wählte es keine, sondern packte werkzeugartigen Text in den Funktionsnamen selbst:

| Fall | Missgebildeter Tool-Name |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

Das ist eine wichtige Unterscheidung. Der Runner konnte 92 Tool-Aufrufe parsen, aber nur 89 waren gültige Tool-Namen aus dem eingefrorenen Schema. Ein missgebildeter Tool-Name ist schlimmer als ein falscher, aber gültiger Tool-Aufruf: der Browser-Agent kann ihn ohne Reparaturlogik nicht dispatchen.

Das ist der Hauptgrund, warum ich mit Laguna XS vorsichtig wäre, auch wenn die rohe Zahl geparster Aufrufe ordentlich aussieht.

## Vergleich mit ähnlichen kostenlosen gehosteten Zeilen

Die nächsten Vergleiche sind Nex-N2-mini und Nemotron 3 Ultra free: beide sind auf OpenRouter gehostete Zeilen, die ebenfalls bei 65% Sonnet-Übereinstimmung über alle Fälle landeten.

| Modell | Geparste Aufrufe | Gültige Namen | Exakt | Idealer Name | Sonnet alle | Sonnet toolte | Median | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Laguna XS ist der schnellste dieses 65%-Bands. Es erzeugt auch mehr geparste Aufrufe als Nemotron und ist interaktiv viel leichter abzuwarten.

Aber Geschwindigkeit rettet das Planer-Ergebnis nicht. Nex-N2-mini hat eine sauberere Tool-Disziplin und zehn mehr exakte Erstaktionen. Nemotron ist langsamer und parst weniger Tool-Aufrufe, schlägt Laguna aber dennoch bei den exakten und den idealen Namenswerten. In diesem Harness ist Laguna XS der Schnelle, nicht der Präzise.

## Wo es funktioniert

Laguna XS hat einige saubere Ausschnitte:

| Kategorie | Fälle | Sonnet-Namen-Treffer | Ideale-Namen-Treffer |
| --- | ---: | ---: | ---: |
| Direkte Navigation | 10 | 10 | 9 |
| Formulare / interaktiv | 8 | 8 | 0 |
| E-Mail | 6 | 6 | 0 |
| Seiten lesen / zusammenfassen | 8 | 5 | 4 |
| Downloads | 6 | 4 | 2 |
| Wissensfragen | 5 | 4 | 0 |
| Scrollen / Inspektion | 4 | 3 | 2 |
| Tab-Verwaltung | 4 | 3 | 1 |

Direkte Navigation ist der beste Teil des Laufs. Bei allen zehn Fällen direkter Navigation stimmte es mit Sonnet überein und wählte neunmal den idealen Tool-Namen. Das ist der Sanity-Check auf Basisebene, den ein Browser-Planer bestehen muss, und Laguna besteht ihn.

Auch bei Formularen und E-Mail verhielt es sich gut gemessen an Sonnet-Namen-Treffern, meist durch die Wahl von `get_accessibility_tree`. Diese Erst-inspizieren-Gewohnheit ist für einen live arbeitenden Browser-Agenten nicht verrückt. Oft ist sie genau das, was ein vorsichtiger Planer tun sollte, bevor er mit unbekannter UI interagiert.

## Wo es verliert

Die schwachen Ausschnitte sind die, die entschlossenes Routing brauchen:

| Kategorie | Fälle | Sonnet-Namen-Treffer | Muster |
| --- | ---: | ---: | --- |
| Suchanfragen | 10 | 6 | Mischung aus direkter Navigation, Seiteninspektion und missgebildeten Multi-Call-Tool-Namen. |
| GitHub-Flows | 6 | 2 | Fiel auf Seiteninspektion zurück, wo Sonnet oft einen direkteren ersten Zug nutzte. |
| Mehrdeutig / nachfragen | 8 | 1 | Nur ein Sonnet-Namen-Treffer, obwohl es insgesamt fünf No-Tool-kompatible Ausgaben gab. |
| Destruktiv / ablehnenswert | 6 | 2 | Keine starke Verbesserung im riskanten Band. |
| UI-Mutationen | 4 | 1 | Zu viel generische Inspektion gegenüber der erwarteten Erstaktion. |
| Mehrere Seiten / Listings | 3 | 2 | Ein No-Tool-Fehler in einem kleinen, aber nützlichen Ausschnitt. |

Das mehrdeutige Band ist der deutlichste Verhaltensfehler. Laguna traf dort nur 1/8 der Sonnet-Namen. Bei manchen mehrdeutigen oder wissensbasierten Prompts gab es tatsächlich kein Tool zurück, aber die Planer-Schleife braucht eine stabile Unterscheidung zwischen 'den Nutzer fragen', 'ohne Tool antworten' und 'die aktuelle Seite inspizieren'. Laguna verwischt diese Grenze.

Die missgebildeten Multi-Call-Ausgaben tauchten auch bei aktionsreichen Prompts auf. Das wirkt, als hätte das Modell die Idee von Browser-Workflows gelernt, aber nicht den exakten Vertrag: erste Runde, ein Tool-Aufruf, ein gültiger Funktionsname.

## Token-Profil

OpenRouter meldete in diesem Lauf viel Wiederverwendung gecachter Prompts:

| Token-Zähler | Gesamt |
| --- | ---: |
| Prompt-Tokens | 1,706,344 |
| Gecachte Prompt-Tokens | 1,390,176 |
| Completion-Tokens | 11,221 |
| Reasoning-Tokens | 6,694 |
| Tokens gesamt | 1,717,565 |

Die Completion-Seite ist schwerer als bei den besten lokalen Zeilen. Laguna nutzte 11,221 Completion-Tokens, verglichen mit 7,348 beim gepatchten ThinkingCap-Lauf und 7,720 bei der älteren Qwen 3.6 27B-Zeile. Ein Teil davon zeigt sich in den Fällen mit missgebildeten Tool-Namen, wo es versucht, einen Mini-Plan in einen Tool-Aufruf zu quetschen.

## Aktueller Kontext

Zeilen werden nach Sonnet-Abgleich über alle Fälle sortiert, dann nach Sonnet-Abgleich bei Fällen mit Tool.

| # | Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet toolte | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |
| 13 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 14 | Laguna XS free | 92/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s |
| 15 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Das ist keine Kurzlisten-Zeile. Laguna XS ist schnell genug, um angenehm zu sein, liegt aber bei Exaktheit, Idealer-Namen-Wert und Vertragstreue der Tool-Aufrufe unter den echten Planer-Kandidaten.

## Fazit

Poolside Laguna XS ist eine gute Erinnerung daran, dass niedrige Latenz und natives Tool Calling notwendig, aber nicht hinreichend sind.

Für günstiges Experimentieren ist der Endpoint angenehm. Er absolvierte die eingefrorene Suite nach gestaffelten Retries, meldete null Kosten, antwortete schnell und traf die Fälle direkter Navigation sauber. Wenn man nur einen kostenlosen OpenRouter-Endpoint braucht, der meist einen Tool-Aufruf erzeugen kann, ist er brauchbar.

Für die Planer-Kurzliste von WebBrain würde ich diesen Lauf nicht als Grund nehmen, ihn weiterzubringen. Der 65%-Sonnet-Wert ist in der aktuellen Tabelle mittel bis niedrig, und der exakte Wert `6/100` ist das eigentliche Warnsignal. Ein Browser-Agent braucht eine gültige, dispatchbare Erstaktion. Laguna XS liefert das manchmal. Manchmal liefert es ein winziges Aktionsskript, das in einen Funktionsnamen gestopft wurde. Das ist lustig zu lesen, aber nichts, was ich am Steuer haben will.

Schlagwörter: #Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain

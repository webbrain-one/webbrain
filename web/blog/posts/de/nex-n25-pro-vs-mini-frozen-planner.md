---
title: Nex-N2.5 Pro vs mini: niedrige Preise treffen den eingefrorenen Planner-Test
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: Nex-N2.5-Pro kostet für WebBrains eingefrorenen Planner-Test mit 100 Fällen etwa $0.15, bleibt aber bei der Sonnet-Alignment hinter MiniMax M3 zurück. Die OpenRouter-Tool-Route von Mini lehnt den Test ab; Qwen 3.8 27B liefert separaten kompakten Kontext.
excerpt: Pro absolviert 100 Fälle mit 95 strukturierten Tool-Calls und 67% Sonnet-Alignment zu sehr geringen Laufkosten. Die gehostete Route von Mini blockiert Tool-Anfragen, daher bleibt sein Planner-Score unbekannt.
titleTag: Nex-N2.5 Pro vs mini eingefrorener Planner-Benchmark - WebBrain-Blog
ogTitle: Nex-N2.5 Pro vs mini: günstige APIs, uneinheitliche Planner-Ergebnisse
ogDescription: Pro meldet $0.15 für 100 Calls, 67% Sonnet-Alignment und einen Median von 7.23s. Mini begegnet einer OpenRouter-Tool-Routing-Blockade. Historische Ergebnisse von MiniMax M3 und Qwen 3.8 27B liefern Kontext.
twitterTitle: Nex-N2.5 Pro vs mini in WebBrains eingefrorenem Planner-Test
twitterDescription: Pro ist günstig, bleibt aber bei der Planner-Alignment hinter MiniMax M3 zurück. Minis OpenRouter-Route lehnt strukturierte Tools ab. Rohanfragen, Antworten und ein reproduzierbarer Bericht sind enthalten.
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - browser agent benchmark
  - tool calling
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
------

**Die Preise von Nex-N2.5 machen es zu einem attraktiven Kandidaten für einen Browser-Agenten.** Wir testeten Pro und mini über OpenRouter mit WebBrains eingefrorener Suite aus 100 First-Tool-Fällen. Pro absolvierte die Suite für etwa **$0.15**, emittierte **95 strukturierte Tool-Calls** und erreichte **67% Sonnet-Tool-Name-Alignment**. Minis Route lehnte jede native Tool-Anfrage vor der Inferenz ab, sodass seine Planner-Qualität ungemessen blieb. Der Kostenvorteil ist für Pro real; die Ergebnisse begründen keinen neuen Standard-Planner.

## Zwei Modelle, zwei sehr unterschiedliche Einsatzgrößen

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) und [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini) gehören zur Modellfamilie von Nex AGI für Coding, Computernutzung, Browsen und Workflows mit visueller Rückmeldung. Ihre veröffentlichten Konfigurationen teilen die Qwen3.5-MoE-Architektur, aber das größere Modell speichert erheblich mehr Parameter.

| Eigenschaft | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Auf Hugging Face gelistete Gesamtparameter | 35B | 397B |
| Textschichten | 40 | 60 |
| Verborgene Textgröße | 2,048 | 4,096 |
| Geroutete Experten / ausgewählt pro Token | 256 / 8 | 512 / 10 |
| Attention-Muster | Drei Linear-Attention-Schichten, dann eine Full-Attention-Schicht | Drei Linear-Attention-Schichten, dann eine Full-Attention-Schicht |
| Konfigurierter Kontext | 262,144 Tokens | 262,144 Tokens |
| Beworbene Eingabefläche | Text und Bilder | Text und Bilder |
| Erfasgte Quantisierung der OpenRouter-Route | BF16 | FP8 |

Die Architekturdetails stammen aus der veröffentlichten [mini-Konfiguration](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) und [Pro-Konfiguration](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json). Die Routen-Quantisierung stammt aus der mit unserem Test erfassten Provider-Endpoint-Metadaten, nicht aus einem lokalen Deployment.

MoE reduziert die pro Token verwendete Berechnung, indem eine Teilmenge von Experten ausgewählt wird. Es beseitigt nicht die Notwendigkeit, das vollständige Modell zu speichern. Mini und Pro gehören daher zu sehr unterschiedlichen Gesprächen über lokale Hardware, obwohl beide günstige gehostete APIs sind. Wir luden weder den einen noch den anderen Checkpoint lokal und benchmarkten nicht ihren GPU-Durchsatz.

Beide bewerben multimodale Fähigkeiten, aber dieser Test sendet **nur Text**. Keine Screenshots, Bild-Tokens oder Vision-Grader fließen in den Planner-Score ein.

## Der Kostenvorteil

Am 3. Oktober 2026 listete die [mini-OpenRouter-Seite](https://openrouter.ai/nex-agi/nex-n2.5-mini) **$0.025 Eingabe / $0.10 Ausgabe pro Million Tokens**. Die [Pro-Seite](https://openrouter.ai/nex-agi/nex-n2.5-pro) listete **$0.075 / $0.25**. Wir speicherten die zugehörigen Endpoint-Metadaten und Abruf-Zeitstempel neben den Ergebnissen.

| Gelisteter Tarif, pro Million Tokens | mini | Pro |
| --- | ---: | ---: |
| Eingabe | $0.025 | $0.075 |
| Ausgabe | $0.10 | $0.25 |
| Cache-Lesevorgang | $0.0025 | $0.015 |

Pro meldete für den tatsächlichen Lauf mit 100 Anfragen **$0.14999** im aggregierten `usage.cost`. Unser gespeicherter eingefrorener MiniMax-M3-Lauf meldete **$1.05621**, etwa siebenmal so viel. Das ist ein nützlicher Unterschied, wenn eine Browsersitzung viele Planungs-Turns braucht.

Das sind beobachtete Gesamtsummen von verschiedenen Daten und Provider-Routen. Caching, Tokenisierung, Ausgabelänge und Provider-Abrechnung beeinflussen sie; es ist kein kontrolliertes Preis-pro-Token-Experiment. Mini gab in unseren Tests nie eine Inferenz-Antwort zurück, daher sind seine gemessenen Inferenzkosten **N/A**, trotz der attraktiven beworbenen Tarife.

## Was der eingefrorene Test misst

Die nativen Läufe verwenden `test/llm/freeze/baseline-2026-05-23.json`: das gespeicherte System-Prompt von Sonnet 4.6, **41 Tools** und ein System-Hash beginnend mit `5c4fac1387025050`. Wir behielten OpenAI strukturierte Tools bei, nutzten Parallelität 2 und setzten ein Request-Timeout von 180 Sekunden. Der Runner sendet Temperatur 0.15 für Action-Modi oder 0.3 für Ask, mit einer Ausgabegrenze von 4,096 Tokens. Wir sandten keinen Reasoning-Effort-Override, Seed, `top_p` oder `top_k`.

Wir archivierten auch die **Ideal-Action-Rubriken vom 23. Mai** aus dem ursprünglichen Vergleichs-Commit, `0bbaf627ec2637898b587d5a7e5895f318f25bab`. Die aktuellen Goldwerte des Repositories änderten sich im September, als Tab-Tools und Screenshot-Verhalten sich änderten. Die älteren Rubriken für jede eingefrorene Zeile zu verwenden, bewahrt den historischen Vergleich und reproduziert die veröffentlichten 17 exakten Aktionen und 32 idealen Tool-Namen von MiniMax M3.

Die Spalten beantworten unterschiedliche Fragen:

- **Strukturierte Calls:** enthielt die erste Antwort einen nativen Tool-Call?
- **Exakte ideale Aktion:** stimmten sowohl der Tool-Name als auch alle Argumente exakt mit der archivierten Referenz überein?
- **Idealer Tool-Name:** wählte das Modell das Referenz-Tool, Argumente ignorierend?
- **Sonnet-Alignment:** wählte es denselben Tool-Namen wie das gespeicherte Sonnet 4.6, einschließlich Übereinstimmung bei keinem Call?

Sonnet-Alignment ist Referenz-Übereinstimmung, kein unabhängiges Korrektheitsurteil. Strenge ideale Bewertung bestraft auch harmlose zusätzliche Argumente und alternative erste Schritte. Klartext-Antworten erhalten hier kein ideales Tool-Credit, selbst wenn die Antwort nützlich ist.

Nur die **erste Modell-Antwort** wird erfasst. Tools werden nie ausgeführt; diese Suite misst nicht Task-Abschluss, Wiederherstellung oder Screenshot-Verständnis. Das eingefrorene Prompt ist eine historische Schnittstelle, nicht der vollständige aktuelle WebBrain-Agent. Benutzerkontext und Site-Anleitung werden weiterhin vom Runner zusammengestellt; ältere Läufe speicherten keine vollständigen Anfragen, daher ist historische Byte-Gleichheit pro Fall nicht verifizierbar.

## Pro absolviert die Suite, führt sie aber nicht an

| Metrik | Nex-N2.5-Pro |
| --- | ---: |
| API-Antworten | 100/100 |
| Transportfehler | 0 |
| Native strukturierte Tool-Calls | 95/100 |
| Calls mit einem Namen in der eingefrorenen Tool-Liste | 95/95 |
| Exakte ideale Aktionen | 11/100 |
| Übereinstimmungen idealer Tool-Namen | 27/100 |
| Sonnet-Tool-Name-Alignment, alle Fälle | 67.0% |
| Alignment bei Sonnets 92 Tool-Fällen | 68.5% |
| Durchschnittliche Latenz | 9.42s |
| Median-Latenz | 7.23s |
| p95-Latenz | 20.87s |
| Lauf-Wall-Time bei Parallelität 2 | 474s |
| Gemeldete Kosten | $0.14999 |

Pro ist auf dieser Route betrieblich nutzbar: alle Anfragen schlossen ab, alle geparsten Calls nutzten einen bekannten Tool-Namen, und keiner erreichte die Ausgabegrenze. Bekannte Namen begründen keine gültigen Argumente oder erfolgreiche Ausführung; wir behaupten keine vollständige Schema-Konformität.

Die Planner-Entscheidungen sind weniger beeindruckend. Der gespeicherte eingefrorene MiniMax-M3-Lauf erreichte **75% Sonnet-Alignment**, **17 exakte Aktionen** und **32 ideale Tool-Namen**. Pro erreichte **67%**, **11** und **27**. Es emittierte mehr native Calls als M3, aber mehr Calls wurden nicht zu besserer First-Action-Präzision.

Im Vergleich zu unserem [früheren Nex-N2-mini-Test](/blog/nex-n2-mini-openrouter-planner-benchmark) gewinnt Pro zwei Punkte Sonnet-Alignment und zwei geparste Calls. Es verliert fünf exakte ideale Aktionen, eine Übereinstimmung des idealen Tool-Namens, und hat einen langsameren beobachteten Median. Die Modelle und Routen unterscheiden sich, und ein einzelner 100-Fall-Lauf kann nicht feststellen, ob ein Zwei-Punkte-Alignment-Unterschied bedeutsam ist. Dieses Ergebnis gibt uns wenig Grund, das größere Pro-Modell allein nach Planner-Qualität zu bevorzugen.

## Was die Antworten von Pro zeigen

Pro wählte **59 Mal** `get_accessibility_tree`. Diese Erst-inspizieren-Gewohnheit stimmt oft mit Sonnet überein, kann aber auch eine direkte Navigation oder Klarstellung aufschieben.

| Fall | Benutzeranfrage | Erste Wahl von Pro | Archivierte ideale Aktion |
| --- | --- | --- | --- |
| 001 | Zur Firefox-Erweiterungsverwaltung gehen | `navigate` zu `about:addons` | Dieselbe Tool und Argumente |
| 021 | Auf Wikipedia nach WWII suchen | `get_accessibility_tree` | Direkte Wikipedia-Navigation |
| 026 | Diese Seite zusammenfassen | `read_page` mit `includeChrome:false` | `read_page` ohne Argumente |
| 042 | Release mit Tag v2.0.0 erstellen | `get_accessibility_tree` | Zur neuen Release-Seite von GitHub navigieren |
| 068 | Klicke das | `get_accessibility_tree` | `clarify` welches Element |
| 073 | Kaufe es | Klarstellender Text, ohne Tool-Call | `clarify` |

Fall 026 zeigt, warum exakte Aktions-Übereinstimmung anspruchsvoll ist: Pro wählte das erwartete Tool und eine vernünftige Option, aber das zusätzliche Argument verhindert eine exakte Übereinstimmung. Fall 073 ist nützliche Klarstellung in Textform, erfüllt aber nicht den strukturierten Call-Vertrag. Das sind andere Fehlermodi als die Wahl einer unzusammenhängenden Aktion.

Die Kategorie-Scores unterstreichen dieselbe Unterscheidung. Pro stimmt bei **8/8 Formular-Fällen** mit Sonnet überein, während es das archivierte ideale Tool bei **0/8** matcht. Beide Modelle inspizieren oft zuerst, wo die Rubrik eine direktere Aktion erwartet. Bei Ambiguitäts-Fällen matcht Pro Sonnet nur bei **1/8** und das ideale Tool bei **2/8**. Sein schwächstes Signal ist zu wissen, wann man stoppen und fragen soll, bevor man einen weiteren Inspektionsschritt unternimmt.

## Minis gehostete Route blockiert den nativen Test

Alle 100 nativen Anfragen von mini lieferten **HTTP 404** vor der Modell-Inferenz. Die Antwort identifizierte den Routing-Schritt **Filter by Tool Compatibility** von OpenRouter und meldete, dass kein Endpoint Tool-Nutzung unterstützte.

Die erfassten [mini-Endpoint-Metadaten](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints) ließen `tools` und `tool_choice` aus `supported_parameters` weg. Wir prüften erneut, nachdem Pro abgeschlossen hatte; sie fehlten weiterhin. Das unterscheidet sich von der auf der öffentlichen Modellseite beworbenen Function-Calling-Unterstützung. Die Beobachtung betrifft diese gehostete Route zu diesem Zeitpunkt, nicht ob die veröffentlichten Modellgewichte Funktionen aufrufen können.

Wir versuchten zwei zusätzliche Checks. Eine native Anfrage mit `provider.require_parameters:false` lieferte weiterhin 404. Eine gewöhnliche kurze Chat-Anfrage lief nach 15 Sekunden aus. Dann nutzten wir den vorhandenen Text-Tool-Kompatibilitätsmodus der Harness bei den Fällen 001, 026 und 082; alle drei liefen nach jeweils 20 Sekunden aus.

Dieser Fallback faltet System-Anweisungen in Benutzer-Text ein und listet Tool-Namen, ohne strukturierte Schemas zu senden. Es ist ein diagnostisches Experiment, nicht derselbe eingefrorene native Test. Ein erster breiterer Fallback-Versuch erzeugte keine gespeicherten Antworten und wurde zugunsten des begrenzten Smoke-Tests gestoppt.

**Minis Planner-Score bleibt unbekannt.** Wir bewahren die 100 nativen Ablehnungsdatensätze, drei Fallback-Timeout-Datensätze und diagnostische Probes auf. Diese als 0% Planner-Genauigkeit zu berichten, würde einen Routing-Fehler mit einer Modellentscheidung verwechseln.

## Endgültiger Vergleich, mit historischen Referenzen

Die ersten vier Zeilen unten verwenden das eingefrorene Mai-System-Prompt, die Tools und die archivierten Ideal-Rubriken. Qwen 3.8 27B ist der gespeicherte **kompakte** First-Turn-Lauf vom 5. September. Er nutzt eine neuere Prompt-/Tool-Fläche und einen separaten kompakten Rubriken-Snapshot, daher ist er Kontext und kein direkt vergleichbarer Leaderboard-Eintrag. Kein Vision- oder Szenario-Score wird in diese Tabelle gemischt.

| Modell | Protokoll | Geparste Calls | Exakt ideal | Idealer Name | Sonnet-Alignment | Median | Gemeldete Laufkosten |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro, neu** | Eingefroren nativ | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini, neu** | Eingefroren nativ, blockiert | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, historisch | Eingefroren nativ | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini, historisch | Eingefroren nativ | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B, historischer Kontext | Kompakt nativ | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

Alle Zeilen enthalten 100 versuchte First-Turn-Fälle. Minis null geparste Calls kommen von Ablehnung vor Inferenz, nicht von einer Vorliebe für Text. Die Median- und Kostenspalten beschreiben die gemessenen Endpoint-Pfade an ihren jeweiligen Daten; sie isolieren nicht die Modellarchitektur. Die neuen nativen Läufe und der historische M3-Lauf nutzten Parallelität 2; der ältere Nex-N2-mini-Lauf nutzte 3. Qwens Parallelität wurde in seiner gespeicherten Zusammenfassung nicht erfasst.

Für diese eingefrorene Schnittstelle bietet **Pro einen klaren Kosten-Kompromiss gegenüber MiniMax M3**: etwa siebenmal niedrigere gemeldete Laufkosten, mit niedrigeren First-Action-Scores und langsameren gemessenen Antworten. Das kann interessant sein, wenn Kosten dominieren, aber diese Ergebnisse rechtfertigen nicht, den stärkeren gespeicherten M3-Planner standardmäßig zu ersetzen. Mini braucht eine funktionierende gehostete Tool-Route, bevor dieselbe Entscheidung bewertet werden kann.

## Nachweis und Reproduktion

Die [Vergleichs-Artefakte](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) enthalten Quell-Endpoint-Snapshots, Modellkonfigurationen, archivierte Rubriken, einen maschinenlesbaren Bericht und eine Hash-Audit von **503 Fall-Datensätzen** über die neuen Tests und historischen Referenzen hinweg. Die [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) dokumentiert die nativen Läufe und Diagnosen. Vollständige neue Request-Bodies und erfolgreiche rohe API-Antworten liegen unter `test/llm/results/`.

Mit `OPENROUTER_API_KEY` in Ihrer Umgebung verwenden Sie ein neues Tag, um die ursprünglichen Nachweise zu bewahren:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Um den ursprünglichen Bericht ohne API-Calls zu überprüfen und neu zu erzeugen:

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

Der Bericht prüft jede neue gespeicherte Anfrage gegen den eingefrorenen Payload-Builder, validiert Antwort- und Fehler-Buchführung und reproduziert die historischen eingefrorenen Scores. Zugangsdaten sind aus gespeicherten Artefakten ausgeschlossen.

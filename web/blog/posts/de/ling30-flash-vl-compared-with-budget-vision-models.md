---
title: Ling 3.0 Flash VL im Vergleich mit Budget-Vision-Modellen
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: Ling 3.0 Flash VL erzielt 65 von 100 Browser-Screenshots für $0.0054 auf OpenRouter, verglichen mit sechs Budget-Qwen-Vision-Modellen mit denselben Bildern, demselben Prompt und derselben archivierten Bewertungsmatrix.
excerpt: Ling kostet in unseren gespeicherten Runs weniger als jede Budget-Qwen-Referenz, mit 65 strengen Bestehens und einer mittleren Latenz von 3.57 Sekunden. Reasoning erscheint trotz der Deaktivierungs-Kwargs weiterhin, und 22 Antworten erreichen das Output-Limit.
titleTag: Ling 3.0 Flash VL im Vergleich mit Budget-Vision-Modellen - WebBrain-Blog
ogTitle: Ling 3.0 Flash VL im Vergleich mit Budget-Vision-Modellen
ogDescription: Ein echter Test mit 100 Screenshots gegen sechs Budget-Qwen-Referenzen. Dieselben Produktions-Inputs und derselbe Grader, datierte Serving-Ergebnisse und rohe OpenRouter-Nachweise.
twitterTitle: Ling 3.0 Flash VL versus Budget-Qwen-Vision-Modelle
twitterDescription: 65 strenge Bestehens, mittlere Latenz von 3.57 Sekunden und eine Rechnung über $0.0054 für 100 Screenshots. Starke Preise, mit Vorbehalten bei Reasoning und Ausgabeformat.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - budget vision models
  - Qwen3-VL
  - Qwen3.5-35B-A3B
  - OpenRouter
  - screenshot benchmark
  - browser agent
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL schließt unseren Browser-Vision-Test mit 100 Screenshots mit 65 strengen Bestehens, einer mittleren Rubrik-Bewertung von 88.1% und einer gemeldeten Rechnung von nur $0.0054 ab.** Die mittlere Latenz von 3.57 Sekunden liegt zwischen den beiden stärksten Budget-Qwen-Vision-Referenzen: 30B-A3B Instruct bei 2.23 Sekunden und 32B Instruct bei 4.61 Sekunden. Ling ist der günstigste gemessene Lauf in diesem Vergleich, aber Output-Budget und Antwortformat brauchen Aufmerksamkeit.

## Diesmal echte Screenshots

Unser früherer [Vergleich von Ling 3.0, Nex und MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) testete nur textuelle Planner-Aufrufe. Hier erhält Ling **100 echte 1280×720-Screenshots** über `image_url`, ohne Accessibility-Bäume oder extrahierten Seitentext. Die Aufgabe besteht darin, den aktuellen Viewport für den Planungs-Agenten von WebBrain zu beschreiben. Wir bitten ihn nicht, Tools zu wählen oder Browser-Aktionen auszuführen.

[Die Modellkarte von inclusionAI](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) beschreibt ein natives Bild-/Videomodell mit **124B Gesamtparametern, 5.5B aktiv pro Token** und bis zu 256K Kontext. [Die OpenRouter-Route](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) unterstützt visuelle Eingaben. Die kleine aktive Zahl betrifft die Berechnung pro Token; sie macht daraus kein lokal zu ladendes 5.5B-Modell.

Wir vergleichen es mit den sechs Modellen in unserem [Budget-Qwen-Vision-Benchmark](/blog/qwen-budget-vision-openrouter). **Nur Ling wurde am 7. Oktober neu getestet; die Qwen-Antworten bleiben ihre Läufe vom 22. August.** Wir haben dieselben Bilder, denselben Produktions-Prompt, dieselben Fragen und denselben Grader wiederverwendet. Der Bericht prüft jeden Image-Hash, verifiziert die Bytes von Prompt/Scorer/Frage/Rubrik gegen die August-Git-Revision und reproduziert alle **600 historischen Case-Scores exakt**.

Jede Anfrage nutzt getrennte System- und User-Meldungen, **Temperatur 0**, **max_tokens 800**, Streaming-Nutzung und die ursprünglichen Chat-Template-Kwargs `enable_thinking: false`, `think: false` und `thinking: false`. Der Nutzertext ist fest; fallspezifische Fokusfragen werden nicht gesendet. Wir behalten das Provider-Auto-Routing bei und nutzen Parallelität zwei. Alle 100 Ling-Antworten kamen von **Novita**, ohne API-Fehler oder Wiederholungen. Ein separater Preflight mit einem Bild ist archiviert, aber aus dem Ranking und der 100-Case-Rechnung ausgeschlossen.

## Sieben Modelle, ein Screenshot-Vertrag

Der Produktions-Prompt verlangt sechs Abschnitte: Seitenzweck, exakte sichtbare Zeichenketten, Eingabezustände, Zustandssignale, Hindernisse und Unbekannte. Der ursprüngliche deterministische Grader kombiniert gewichtete Faktenprüfungen mit einer proportionalen Abschnittsstruktur-Bewertung. Ein strenges Bestehen erreicht die Case-Schwelle und besteht jede kritische Prüfung. **Sechs vollständige Abschnitte werden separat gemessen, nicht als unabhängiges hartes Bestehens-Gate.** Dies sind Rubrik-Bestehens, keine abgeschlossenen Browsertasks oder ein menschliches Urteil über allgemeine visuelle Intelligenz.

| Model | Run date | Strict passes / 100 | Mean rubric | Mean latency | Completion tokens | Reported cost / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | Aug 22 | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | Aug 22 | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | Aug 22 | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | Oct 7 | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | Aug 22 | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | Aug 22 | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | Aug 22 | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Ling endet vier Bestehens hinter 32B Instruct und drei hinter 30B-A3B Instruct, während es beide Qwen-Denkvarianten bei strenger Bestehens-Zahl und mittlerer Latenz schlägt. Gegenüber 32B bestehen beide Modelle 58 Bildschirme; allein Ling besteht sieben und allein Qwen elf. Gegenüber 30B-A3B Instruct sind die entsprechenden Zahlen 58, sieben und zehn. Diese kleinen Abstände stammen von je einem Lauf pro Modell und unterschiedlichen Serving-Daten; sie begründen keine stabile statistische Rangfolge.

Die Tabelle nutzt **tatsächlich aufsummierte `usage.cost`**, mit 100 numerischen Kosten-Datensätzen pro Modell. Eine Nachprüfung der historischen Dateien ergibt **$0.07214 für Qwen3.5-35B-A3B** statt der $0.099 des älteren Beitrags, und **$0.50678 für alle sechs Qwen-Läufe**. Dieser Vergleich nutzt diese reproduzierbaren Rohrechnungen. Jede Latenz in dieser Tabelle ist ein Mittelwert, kein Median.

## Reasoning überlebt die Deaktivierungs-Kwargs

Lings Rechnung umfasst **120,800 Prompt-Tokens** und **51,778 Completion-Tokens**, einschließlich **33,885 gemeldeter Reasoning-Tokens**. Alle 100 Antworten melden Reasoning-Nutzung trotz der Thinking-Deaktivierungs-Kwargs der Anfrage. Deshalb können wir dies keinen effektiven Nicht-Denk-Lauf nennen. Die Modellkarte dokumentiert `enable_thinking: false` für direktes Serving, aber über diese Route gesendet eliminierte es das gemeldete Reasoning nicht.

Die Route liefert **22 Antworten mit `finish_reason: "length"`** zurück. Das zählt bei einem Budget von 800 Tokens: Die gemessene Konfiguration liefert die knappe finale Beschreibung, die der Planner erwartet, bisweilen nicht. Wir haben die Obergrenze für Ling nicht erhöht und die Reasoning-Steuerungen nicht geändert, weil das das Protokoll gegenüber den gespeicherten Qwen-Läufen verändert hätte. Ein separater Lauf mit verifizierter Reasoning-Steuerung oder einem größeren Budget könnte eine andere Konfiguration messen; diese Ergebnisse sagen deren Score nicht voraus.

Case **046** macht den Unterschied sichtbar. Der Screenshot hat einen Upload-Fehler-Toast mit “Upload failed” und “Network connection lost.” Ling erkennt diese Zeichenketten in einer langen Analyse/Entwurfsantwort, erreicht dann aber das Limit, bevor der angeforderte Abschnitt zu Zustandssignalen entsteht. Es erzielt **33.3%** und fällt bei den kritischen Toast-Prüfungen durch. Es sah die relevanten Belege, lieferte sie aber nicht in dem Abschnitt, den der Grader prüft.

Es gibt auch eine Grader-Grenze. In **Case 021** beschreibt Ling die Seite als “Sign-in page” und listet korrekt die Atlas-Überschrift und Steuerelemente. Die archivierte Zweckprüfung akzeptiert “sign in” oder “login,” aber nicht die Schreibung mit Bindestrich, also markiert sie ein kritisches Versagen. Wir lassen die August-Rubrik für jedes Modell unverändert und zeigen dieses Beispiel, damit die wörtliche Übereinstimmung des Scores klar wird. Es ist kein direktes Maß dafür, wie oft das Modell einen Login-Bildschirm versteht.

Der Abschnittsparser findet alle sechs nummerierten Abschnitte in **98 Antworten**; keine Ausgabe ist leer. Eine nummerierte Analyse kann selbst dieser Struktur ähneln, daher belegt Abschnittsabdeckung allein keine korrekte Formatierung. Die Bewertung nutzt den finalen `content`; die neuen Rohstreams bewahren den separaten Reasoning-Nachweis. Historische `reasoningChars: 0`-Felder spiegeln die Stream-Feldkonvention des alten Runners wider, nicht den Beweis, dass kein Reasoning stattfand.

## Wo sich die visuellen Ergebnisse unterscheiden

Strenge Bestehensquoten nach Schwierigkeit, mit 20 Screenshots pro Band:

| Band | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Easy | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Basic | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Intermediate | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| Advanced | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Challenging | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Ling hält auf fortgeschrittenen Bildschirmen durch, fällt dann im anspruchsvollen Band auf zehn Bestehens. Kategorien zeigen spezifischere Stärken und Schwächen; jede hat nur fünf Cases, daher verschiebt ein Ergebnis die Quote um zwanzig Punkte.

| Category | Ling passes / 5 | Best individual Qwen passes / 5 |
| --- | ---: | ---: |
| Multilingual OCR | **3** | 2 |
| Calendar | 5 | 5 |
| Chart reading | 5 | 5 |
| Form validation | 1 | 1 |
| Modal overlays | 0 | 1 |
| Consent banners | 2 | 5 |
| Occlusion and contrast | 2 | 5 |

Mehrsprachiges OCR ist Lings klarster Kategorievorteil in diesem kleinen Korpus. Es gleich den perfekten Kalender-, Diagramm-, Tabellen- und Kanban-Ergebnissen, löst aber die üblichen Overlay- und Validierungsfehler des Budgetsegments nicht. **Alle achtzehn Screenshots, die bei jedem Qwen-Modell scheiterten, scheitern auch bei Ling.** Seine sieben einzigartigen Bestehens gegenüber einer der führenden Qwen-Referenzen liegen anderswo; Ling hinzuzufügen entfernt die gemeinsame Versagensmenge nicht.

## Sehr günstig, mit einer Konfigurationsfrage

Alle Ling-Antworten nutzen die erfassten Aktionspreise von Novita vom 7. Oktober: **$0.021/M Eingabe, $0.0616/M Ausgabe und $0.0042/M gecachte Eingabe**, beworben als 72%-Rabatt. Die Nutzung meldet **20,480 gecachte Prompt-Tokens**, also **17.0%** der Prompt-Gesamtzahl. Die beobachtete Rechnung spiegelt daher sowohl die Aktion als auch diesen Cache-Zustand. Sie ist keine zukünftige Preisgarantie oder ein Geschwindigkeitstest ohne Cache.

Zur gemessenen Rechnung würden 1,000 gleichwertige Screenshots etwa **$0.054** kosten, unter Annahme derselben Token-Nutzung, Preise und Cache-Bedingungen. Das ist ungefähr viermal günstiger als der gespeicherte 32B-Instruct-Lauf und 4.5-mal günstiger als 30B-A3B Instruct. Lings erfolgreiche Anfragen haben einen **Median von 3.46 Sekunden** und einen **p95 von 4.88 Sekunden**, während die vollständige Tabelle der Vergleichbarkeit wegen Mittelwerte behält.

Für genau diesen Produktionsvertrag behält Qwen3-VL-30B-A3B Instruct die besser gemessene Kombination aus strengen Bestehens und Latenz. Ling bietet eine erheblich niedrigere Rechnung mit wettbewerbsfähigen Bestehens, braucht aber ausdrückliche Aufmerksamkeit für Reasoning-Steuerung, Abschneiden und Ausgabevalidierung. Der niedrige Preis macht diese Nacharbeit lohnend; der aktuelle Lauf etabliert bereits ein nutzbares Budget-Vision-Ergebnis, ohne zu behaupten, die Serving-Konfiguration sei optimal.

## Rohdaten und Reproduktion

[Die 100 rohen Ling-Cases und die Zusammenfassung](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) enthalten finalen Text, vollständige rohe SSE-Streams, Nutzung, Provider, Finish-Grund, Latenz, Prompt-Metadaten und Image-Hashes. [Der separate Preflight](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production) ist ebenfalls committet. Screenshots bleiben im geteilten Korpus; Zugangsdaten und Authorization-Header fehlen.

[Die Vergleichs- und Audit-Artefakte](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) enthalten alle sieben Zeilen, Bestehens-Unterschiede auf Case-Ebene, archivierte Rubriken, Fixture-/Quellen-Hashes, Endpoint-Metadaten und den historischen Regressionscheck. Der unveränderte Grader wird auf alle 700 bewerteten Screenshots angewendet.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Für einen neuen Live-Lauf setzen Sie `VISION_PROBE_KEY` in der Prozessumgebung und wählen Sie ein neues Tag, damit die committeten Antworten intakt bleiben:

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Tags: #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain

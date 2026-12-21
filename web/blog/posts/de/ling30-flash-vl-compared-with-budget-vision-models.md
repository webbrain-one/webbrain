---
title: Ling 3.0 Flash VL im Vergleich mit Budget-Vision-Modellen
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: Ling 3.0 Flash VL erzielt 65 von 100 Browser-Screenshots für $0.0054 auf OpenRouter, verglichen mit sechs Budget-Qwen-Vision-Modellen mit denselben Bildern, derselben Prompt und archivierter Rubrik.
excerpt: Ling kostet in unseren gespeicherten Runs weniger als jede Budget-Qwen-Referenz, mit 65 strengen Bestehens und 3.57 Sekunden mittlerer Latenz. Reasoning erscheint trotz der Deaktivierungs-kwargs weiterhin, und 22 Antworten stoßen an das Output-Limit.
titleTag: Ling 3.0 Flash VL im Vergleich mit Budget-Vision-Modellen - WebBrain-Blog
ogTitle: Ling 3.0 Flash VL im Vergleich mit Budget-Vision-Modellen
ogDescription: Ein echter 100-Screenshot-Test gegen sechs Budget-Qwen-Referenzen. Dieselben Produktions-Inputs und derselbe Bewerter, datierte Serving-Ergebnisse und rohe OpenRouter-Nachweise.
twitterTitle: Ling 3.0 Flash VL versus Budget-Qwen-Vision-Modelle
twitterDescription: 65 strenge Bestehens, 3.57 Sekunden mittlere Latenz und eine Rechnung von $0.0054 für 100 Screenshots. Starke Preise, mit Vorbehalten bei Reasoning und Ausgabeformat.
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

**Ling 3.0 Flash VL schließt unseren Browser-Vision-Test mit 100 Screenshots mit 65 strengen Bestehens, einer mittleren Rubrikbewertung von 88.1% und einer gemeldeten Rechnung von nur $0.0054 ab.** Die mittlere Latenz von 3.57 Sekunden liegt zwischen den beiden stärksten Budget-Qwen-Vision-Referenzen: 30B-A3B Instruct bei 2.23 Sekunden und 32B Instruct bei 4.61 Sekunden. Ling ist der günstigste gemessene Run in diesem Vergleich, doch sein Output-Budget und sein Antwortformat brauchen Aufmerksamkeit.

## Diesmal echte Screenshots

Unser früherer [Vergleich von Ling 3.0, Nex und MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) testete nur Planner-Aufrufe mit Text. Hier erhält Ling **100 echte 1280×720-Screenshots** über `image_url`, ohne Accessibility-Bäume oder extrahierten Seitentext. Die Aufgabe besteht darin, den aktuellen Viewport für den Planungs-Agenten von WebBrain zu beschreiben. Wir bitten ihn nicht, Tools zu wählen oder Browser-Aktionen auszuführen.

[Die Modellkarte von inclusionAI](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) beschreibt ein natives Bild-/Videomodell mit **124B Gesamtparametern, 5.5B aktiv pro Token** und bis zu 256K Kontext. [Die Route von OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) unterstützt visuelle Eingaben. Die kleine aktive Zahl betrifft die Berechnung pro Token; sie macht daraus kein 5.5B-Modell zum lokalen Laden.

Wir vergleichen es mit den sechs Modellen in unserem [Budget-Qwen-Vision-Benchmark](/blog/qwen-budget-vision-openrouter). **Nur Ling wurde am 7 Oktober neu getestet; die Qwen-Antworten bleiben ihre Runs vom 22 August.** Wir haben dieselben Bilder, die Produktions-Prompt, die Fragen und den Bewerter wiederverwendet. Der Bericht prüft jeden Image-Hash, verifiziert die Bytes von Prompt/Scorer/Frage/Rubrik gegen die Git-Revision vom August und reproduziert **alle 600 historischen Case-Bewertungen exakt**.

Jede Anfrage nutzt getrennte System- und User-Messages, **temperature 0**, **max_tokens 800**, Streaming-Nutzung und die ursprünglichen Chat-Template-kwargs `enable_thinking: false`, `think: false` und `thinking: false`. Der User-Text ist fest; fallspezifische Fokusfragen werden nicht gesendet. Wir behalten das Auto-Routing des Providers bei und verwenden die Nebenläufigkeit zwei. Alle 100 Ling-Antworten kamen von **Novita**, ohne API-Fehler oder Wiederholungen. Ein separater Preflight mit einem Bild ist archiviert, aber aus dem Ranking und der Rechnung über 100 Cases herausgerechnet.

## Sieben Modelle, ein Screenshot-Vertrag

Die Produktions-Prompt verlangt sechs Abschnitte: Seitenzweck, exakte sichtbare Zeichenketten, Eingabezustände, Zustandssignale, Blocker und Unbekanntes. Der ursprüngliche deterministische Bewerter kombiniert gewichtete Faktenprüfungen mit einer proportionalen Struktur-Bewertung je Abschnitt. Ein strenges Bestehen erreicht die Case-Schwelle und besteht jede kritische Prüfung. **Sechs vollständige Abschnitte werden separat gemessen und sind keine unabhängige harte Bestehensschwelle.** Es sind Rubrik-Bestehens, keine abgeschlossenen Browser-Aufgaben oder ein menschliches Urteil über allgemeine visuelle Intelligenz.

| Modell | Laufdatum | Strenge Bestehens / 100 | Mittlere Rubrik | Mittlere Latenz | Completion-Tokens | Gemeldete Kosten / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | 22. Aug | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | 22. Aug | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | 22. Aug | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | 7. Okt | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | 22. Aug | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | 22. Aug | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | 22. Aug | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Ling endet vier Bestehens hinter 32B Instruct und drei hinter 30B-A3B Instruct, während es beide Qwen-Thinking-Varianten bei Anzahl strenger Bestehens und mittlerer Latenz schlägt. Gegenüber 32B bestehen beide Modelle 58 Screens; allein Ling besteht sieben und allein Qwen elf. Gegenüber 30B-A3B Instruct sind die entsprechenden Zahlen 58, sieben und zehn. Diese kleinen Abstände entstehen aus je einem Run pro Modell und unterschiedlichen Serving-Daten; sie begründen keine stabile statistische Rangfolge.

Die Tabelle nutzt **tatsächlich aufsummierte `usage.cost`**, mit 100 numerischen Kostendatensätzen pro Modell. Eine Nachprüfung der historischen Dateien ergibt **$0.07214 für Qwen3.5-35B-A3B** statt der $0.099 im älteren Beitrag und **$0.50678 für alle sechs Qwen-Runs**. Dieser Vergleich verwendet diese reproduzierbaren rohen Rechnungen. Jede Latenz in dieser Tabelle ist ein Mittelwert, kein Median.

## Reasoning übersteht die Deaktivierungs-kwargs

Lings Rechnung umfasst **120,800 Prompt-Tokens** und **51,778 Completion-Tokens**, einschließlich **33,885 gemeldeter Reasoning-Tokens**. Alle 100 Antworten melden Reasoning-Nutzung trotz der Thinking-Deaktivierungs-kwargs der Anfrage. Deshalb können wir keinen wirksamen Nicht-Thinking-Run daraus machen. Die Modellkarte dokumentiert `enable_thinking: false` für direktes Serving, doch über diese Route gesendet beseitigte es das gemeldete Reasoning nicht.

Die Route liefert **22 Antworten mit `finish_reason: "length"`**. Das wiegt bei einem Budget von 800 Tokens: Die gemessene Konfiguration liefert die knappe abschließende Beschreibung, die der Planner erwartet, manchmal nicht. Wir haben die Obergrenze für Ling nicht erhöht und die Reasoning-Steuerung nicht geändert, weil das das Protokoll gegenüber den gespeicherten Qwen-Runs verändert hätte. Ein separater Run mit verifizierter Reasoning-Steuerung oder größerem Budget könnte eine andere Konfiguration messen; diese Ergebnisse sagen deren Bewertung nicht voraus.

Case **046** macht den Unterschied sichtbar. Der Screenshot zeigt eine Toast-Meldung über einen Upload-Fehler mit “Upload failed” und “Network connection lost.” Ling erkennt diese Zeichenketten in einer langen Analyse-/Entwurfsantwort, erreicht dann aber das Limit, bevor er den verlangten Abschnitt mit Zustandssignalen hervorbringt. Er erzielt **33.3%** und fällt bei den kritischen Toast-Prüfungen durch. Er sah den relevanten Nachweis, lieferte ihn aber nicht in dem Abschnitt, den der Bewerter prüfte.

Es gibt auch eine Grenze des Bewerters. In **Case 021** beschreibt Ling die Seite als “Sign-in page” und listet Atlas-Überschrift und Bedienelemente korrekt auf. Die archivierte Zweckprüfung akzeptiert “sign in” oder “login”, aber nicht die Schreibung mit Bindestrich, und markiert daher ein kritisches Versagen. Wir lassen die August-Rubrik für jedes Modell unverändert und zeigen dieses Beispiel, damit die wörtliche Übereinstimmung der Bewertung klar wird. Es ist kein direktes Maß dafür, wie oft das Modell einen Login-Bildschirm versteht.

Der Abschnittsparser findet alle sechs nummerierten Abschnitte in **98 Antworten**; keine Ausgabe ist leer. Eine nummerierte Analyse kann selbst dieser Struktur ähneln, daher belegt Abschnittsabdeckung allein keine korrekte Formatierung. Die Bewertung verwendet den finalen `content`; die neuen rohen Streams bewahren den separaten Reasoning-Nachweis. Historische Felder `reasoningChars: 0` spiegeln die Stream-Feldkonvention des alten Runners wider, nicht den Beweis, dass kein Reasoning stattfand.

## Wo die visuellen Ergebnisse abweichen

Strenge Bestehensquoten nach Schwierigkeit, mit je 20 Screenshots pro Band:

| Band | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Leicht | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Basis | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Mittel | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| Fortgeschritten | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Anspruchsvoll | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Ling hält auf fortgeschrittenen Screens durch, fällt dann aber im anspruchsvollen Band auf zehn Bestehens. Kategorien zeigen spezifischere Stärken und Schwächen; jede hat nur fünf Cases, daher verschiebt ein Ergebnis die Quote um zwanzig Punkte.

| Kategorie | Ling Bestehens / 5 | Beste einzelne Qwen Bestehens / 5 |
| --- | ---: | ---: |
| Mehrsprachige OCR | **3** | 2 |
| Kalender | 5 | 5 |
| Diagrammlesen | 5 | 5 |
| Formularvalidierung | 1 | 1 |
| Modal-Overlays | 0 | 1 |
| Zustimmungs-Banner | 2 | 5 |
| Verdeckung und Kontrast | 2 | 5 |

Mehrsprachige OCR ist Lings klarster Kategorienvorteil in diesem kleinen Korpus. Er erreicht dieselben perfekten Ergebnisse bei Kalender, Diagramm, Tabelle und Kanban, löst aber die gemeinsamen Overlay- und Validierungsfehler des Budget-Segments nicht. **Alle achtzehn Screenshots, die bei jedem Qwen-Modell scheiterten, scheitern auch bei Ling.** Seine sieben einzigartigen Bestehens gegenüber einer der führenden Qwen-Referenzen liegen anderswo; Ling hinzuzufügen entfernt diesen gemeinsamen Fehlersatz nicht.

## Sehr günstig, mit einer Konfigurationsfrage

Alle Ling-Antworten verwenden die erfassten Aktionspreise von Novita vom 7 Oktober: **$0.021/M Eingabe, $0.0616/M Ausgabe und $0.0042/M zwischengespeicherte Eingabe**, beworben als 72% Rabatt. Die Nutzung meldet **20,480 zwischengespeicherte Prompt-Tokens**, also **17.0%** der Prompt-Gesamtzahl. Die beobachtete Rechnung spiegelt daher sowohl die Aktion als auch diesen Cache-Zustand. Sie ist keine zukünftige Preisgarantie oder ein Geschwindigkeitstest ohne Cache.

Bei der gemessenen Rechnung würden 1,000 gleichwertige Screenshots etwa **$0.054** kosten, bei gleichem Token-Verbrauch, gleichen Preisen und Cache-Bedingungen. Das ist ungefähr viermal günstiger als der gespeicherte 32B-Instruct-Run und 4.5-mal günstiger als 30B-A3B Instruct. Lings erfolgreiche Anfragen haben einen **Median von 3.46 Sekunden** und **4.88 Sekunden p95**, während die vollständige Tabelle der Vergleichbarkeit wegen Mittelwerte behält.

Für genau diesen Produktionsvertrag behält Qwen3-VL-30B-A3B Instruct die besser gemessene Kombination aus strengen Bestehens und Latenz. Ling bietet eine erheblich niedrigere Rechnung mit konkurrenzfähigen Bestehens, braucht aber ausdrückliche Aufmerksamkeit für Reasoning-Steuerung, Abschneiden und Ausgabevalidierung. Der niedrige Preis macht diese Nacharbeit lohnend; der aktuelle Run begründet bereits ein nützliches Budget-Vision-Ergebnis, ohne zu behaupten, die Serving-Konfiguration sei optimal.

## Rohe Ergebnisse und Reproduktion

Die [100 rohen Ling-Cases und die Zusammenfassung](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) enthalten finalen Text, vollständige rohe SSE-Streams, Nutzung, Provider, Finish-Grund, Latenz, Prompt-Metadaten und Image-Hashes. Der [separate Preflight](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production) ist ebenfalls committet. Screenshots bleiben im gemeinsamen Korpus; Zugangsdaten und Authorization-Header fehlen.

Die [Vergleichs- und Audit-Artefakte](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) enthalten alle sieben Zeilen, Bestehens-Unterschiede auf Case-Ebene, archivierte Rubriken, Fixture- und Quellen-Hashes, Endpoint-Metadaten und den historischen Regressionscheck. Der unveränderte Bewerter wird auf alle 700 bewerteten Screenshots angewendet.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Für einen neuen Live-Run setzen Sie `VISION_PROBE_KEY` in der Prozessumgebung und wählen Sie ein frisches Tag, damit die committeten Antworten erhalten bleiben:

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Schlagwörter: #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain

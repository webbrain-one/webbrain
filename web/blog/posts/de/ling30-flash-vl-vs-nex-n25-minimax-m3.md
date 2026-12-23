---
title: Ling 3.0 Flash VL vs. Nex-N2.5 und MiniMax M3: ein günstigerer eingefrorener Planer
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: Ling 3.0 Flash VL schloss WebBrains eingefrorenen Planer-Test mit 100 Fällen mit 72% Sonnet-Alignment ab, mit 22 exakten Aktionen, einem Median von 1.73s und beobachteten Kosten von $0.00977. Vergleichen Sie Nex-N2.5 Pro, mini und MiniMax M3, samt Cache- und Preiskontext.
excerpt: Ling verdoppelt die Anzahl exakter Aktionen von Nex Pro und läuft deutlich schneller. MiniMax M3 behält das stärkere Sonnet-Alignment. Lings Replay-Kosten unter einem Cent profitieren von einer Aktionsroute und 94.7% gecachten Prompt-Tokens.
titleTag: Ling 3.0 Flash VL vs. Nex-N2.5 und MiniMax M3 - WebBrain-Blog
ogTitle: Ling 3.0 Flash VL: 72% Planer-Alignment für einen gecachten Replay unter einem Cent
ogDescription: 100 abgeschlossene Fälle, 22 exakte Aktionen und ein Median von 1.73s. Vergleichen Sie Nex-N2.5 Pro, mini und MiniMax M3, einschließlich Lings Kostenschätzung ohne Cache.
twitterTitle: Ling 3.0 Flash VL in WebBrains eingefrorener Planer-Benchmark
twitterDescription: Schneller und günstiger als die gespeicherten Läufe von Nex Pro und MiniMax M3. 72% Sonnet-Alignment, 22 exakte Aktionen; 94.7% Prompt-Caching tragen zu den beobachteten Kosten von $0.00977 bei.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL ist in diesem Test ein starker Budget-Planer-Kandidat.** Es schloss WebBrains eingefrorene Suite mit 100 Fällen ab mit **72% Alignment bei den Tool-Namen mit Sonnet**, **22 exakten idealen Aktionen** und einem **Median von 1.73 Sekunden**. Die beobachteten Replay-Kosten betrugen **$0.00977**, begünstigt durch eine Aktionsroute des Anbieters und **94.7% gecachte Prompt-Tokens**. Es schlägt unseren gespeicherten Nex-N2.5-Pro-Lauf bei Erstaktions-Scores, Geschwindigkeit und gemeldeten Kosten. MiniMax M3 behält ein höheres Sonnet-Alignment, während die gehostete Tool-Route von Nex-N2.5-mini weiterhin blockiert ist.

## Was Ling in den Vergleich einbringt

[Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) ist inclusionAIs natives Bild-und-Video-Modell, gebaut auf einem **MoE mit 124B gesamt / 5.5B aktiv**. Die Modellkarte beschreibt einen 42-schichtigen hybriden Backbone mit KDA- und Gated-MLA-Schichten im Verhältnis 5:1, einem visuellen Encoder und einem MLP-Projektor. Das Release unterstützt ein Kontextfenster bis 256K Tokens und steht unter der MIT-Lizenz.

Diese Eigenschaften machen es für Browser-Agenten interessant: ein großes gespeichertes Modell, relativ geringe aktive Rechenlast und native visuelle Eingabe. Ein Modell mit 5.5B aktiven Parametern muss allerdings weiterhin seine vollständigen Gewichte speichern. Dieser Beitrag testet eine gehostete API; er belegt kein lokales Hardware- oder Durchsatzergebnis.

Die [OpenRouter-Route](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) bietet native Tools und Reasoning mit Endpoints von Novita und DeepInfra. Unsere erfassten Metadaten listen 262,144 Tokens Kontext bei Novita und 131,072 bei DeepInfra. Wir nutzten automatisches Routing, und **alle 100 gemessenen Antworten kamen von Novita**.

Trotz des VL-Namens ist dies ein **nur-textueller Planer-Test**. Wir senden Browserkontext, Anweisungen und Tool-Schemas, ohne Screenshots oder Videos. Lings Sehqualität bleibt außerhalb dieses Vergleichs.

## Dieselbe eingefrorene Schnittstelle und Bewertung

Wir wiederverwendeten den Snapshot vom 23. Mai 2026 unter `test/llm/freeze/baseline-2026-05-23.json`: die gespeicherte Sonnet-4.6-System-Prompt, **41 strukturierte Tools** und ein System-Hash beginnend mit `5c4fac1387025050`. Ling lief mit Concurrency 2, einem Timeout von 180 Sekunden und einem Output-Budget von 4,096 Tokens. Kein Anbieter und kein Reasoning-Effort wurden festgelegt. Der Runner verwendet Temperatur 0.15 für Aktionsmodi und 0.3 für Ask.

Die idealen Aktionen stammen aus den ursprünglichen Goldens vom 23. Mai, die für unseren [Nex-N2.5-Vergleich](/blog/nex-n25-pro-vs-mini-frozen-planner) bereits archiviert waren. Wir mischten die aktualisierten Bewertungskriterien für Tab-Tool und Screenshot vom September nicht in diese ältere Schnittstelle.

Wir ließen Ling erneut laufen und führten am 5. Oktober eine authentifizierte Prüfung der mini-Route durch. Der Vergleich übernimmt den Nex-Pro-Lauf vom 3. Oktober, die Ablehnungsrecords von mini vom 3. Oktober und [den MiniMax-M3-Lauf vom 21. Juni](/blog/minimax-m3-webbrain-cloud-tool-calling). Dies sind historische Referenzen, nicht vier Modelle, die gleichzeitig auf identischer Infrastruktur bedient werden.

Jeder Score hat eine spezifische Bedeutung:

- **Native calls** zählt Erstantworten, die einen OpenAI-Tool-Call enthalten, selbst wenn dessen Argumente einen Defekt haben.
- **Exact ideal** verlangt den erwarteten Tool-Namen und tiefengleiche Argumente.
- **Ideal name** verlangt den erwarteten Tool-Namen, Argumente werden ignoriert.
- **Sonnet alignment** vergleicht den gewählten Tool-Namen mit dem gespeicherten Sonnet 4.6, einschließlich Übereinstimmung bei „kein Tool".

Übereinstimmung mit Sonnet ist kein Correctness-Richter. Exaktes Matching kann auch harmlose Zusatzargumente oder alternative erste Schritte bestrafen. Abschließender Fließtext erhält kein Ideal-Tool-Credit. Der Runner fängt eine Antwort ein und führt keine Tools aus, daher sind dies Erstaktions-Scores und keine abgeschlossenen Browser-Aufgaben.

Die System-Prompt und die Tools sind festgelegt. Kontext und Seitenführung pro Turn werden vom Runner zusammengestellt; historische MiniMax-Requests wurden nicht gespeichert, daher ist eine vollständige Byte-Gleichheit der Payload mit diesem Lauf nicht verifizierbar.

## Der Hauptvergleich: Ling, Nex Pro, Nex mini und M3

| Model | Native calls | Exact ideal | Ideal name | Sonnet alignment | Median | p95 | Reported cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, neu** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, Route blockiert | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Ling, Pro und M3 lieferten jeweils 100 API-Antworten ohne Transportfehler. Minis Null-Calls stammen aus Ablehnung vor der Inferenz; sie sind kein Genauigkeitswert von null. Die historischen Läufe und der neue Ling-Lauf nutzten Concurrency 2.

**Gegen Nex Pro gewinnt Ling den gemessenen Trade-off.** Es verdoppelt die Anzahl exakter Aktionen, wählt achtmal häufiger das ideale Tool und gewinnt fünf Punkte Sonnet-Alignment. Der Median ist etwa 4.2-mal niedriger, mit einem deutlich engeren p95. Pro emittiert fünf mehr native Calls, aber diese zusätzliche Abdeckung erzeugt keine stärkeren Erstaktions-Scores.

**Gegen MiniMax M3 ist das Qualitätsergebnis gespalten.** Ling erzeugt fünf mehr exakte Aktionen und drei mehr ideale Tool-Namen. M3 stimmt dreimal mehr mit Sonnet überein. Kein Modell gewinnt jedes Qualitätsmaß, und eine Alignment-Differenz von drei Fällen in einem 100-Fall-Lauf sollte nicht als abgeschlossene Fähigkeitsrangfolge behandelt werden.

Die Latenz- und Kostenvorteile gehören zu diesen gemessenen Endpoint-Pfaden und Daten. Sie isolieren die Modellarchitektur nicht von Anbieter-Infrastruktur, Caching oder Preisgestaltung.

## Warum die Kosten unter einem Cent Kontext brauchen

Die erfasste Aktionspreisgestaltung von Novita war **$0.021/M Eingabe**, **$0.0616/M Ausgabe** und **$0.0042/M Cache-Read**, mit einem beworbenen **Rabatt von 72%**. Die gelisteten Eingabe-/Ausgabepreise von DeepInfra waren $0.06/$0.18. Automatisches Routing verspricht nicht, dass ein zukünftiger Call die günstigste beworbene Route nutzt.

Unser Ling-Lauf zeichnete **1,810,646 Prompt-Tokens** auf, von denen **1,715,520 gecacht** waren, plus **9,197 Completion-Tokens**. Die Summe der 100 gespeicherten Felder `usage.cost` ergibt **$0.0097693652**. Dies ist ein beobachteter, vom Anbieter gemeldeter Gesamtwert, kein aus der Modellseite abgeleiteter Preis.

| Kostenansicht für Lings 100 Calls | Amount | Meaning |
| --- | ---: | --- |
| Beobachtete gemeldete Kosten | **$0.00977** | Enthält die erfassten Cache-Hits und die Aktionsroute |
| Kostenschätzung ohne Cache | **$0.03859** | Dieselben erfassten Token-Anzahlen, alle Prompt-Tokens zum erfassten Eingabepreis von Novita berechnet |

Die Zahl ohne Cache ist eine Berechnung, **kein weiterer Benchmark-Lauf**. Sie hält die beobachteten Token-Anzahlen fest und entfernt die Cache-Read-Rabatte. Sie nutzt weiterhin die Aktionspreise; sie ist keine Prognose einer zukünftigen Abrechnung zu Listenpreisen.

Die große geteilte System-Prompt und das Tool-Schema machen Prefix-Caching in dieser Suite besonders nützlich. Eine echte Browser-Sitzung hat veränderliche Historie und Seitenzustand, daher reproduziert sie möglicherweise keinen gecachten Anteil von 94.7%. Selbst die Schätzung ohne Cache ist hier günstig, aber die Unter-einem-Cent-Schlagzeile sollte mit ihrem Cache- und Aktionskontext reisen.

Der beobachtete Ling-Gesamtwert liegt etwa 15-mal unter dem gespeicherten Pro-Gesamtwert und 108-mal unter dem gespeicherten M3-Gesamtwert. Diese Verhältnisse enthalten Unterschiede bei Daten, Token-Anzahlen, Caching und Anbieterpreisgestaltung; es sind keine kontrollierten Kosten-pro-Aufgabe-Vergleiche.

## Woher die Erstaktions-Gewinne kommen

Ling wählte **24-mal** `navigate`, verglichen mit 14-mal bei Pro, und **38-mal** `get_accessibility_tree`, verglichen mit 59-mal bei Pro. Es nahm häufiger den direkten Weg, wo die archivierte Bewertung Navigation oder Seitenlesen erwartete.

| Case | User request | Ling's first response | Nex Pro's first response |
| --- | --- | --- | --- |
| 021 | Wikipedia-Recherche zu WW2 | Direkte Navigation zum Artikel über den Zweiten Weltkrieg | Prüfung des Accessibility-Baums |
| 026 | Fasse diese Seite zusammen | `read_page` ohne Argumente: exakt ideal | `read_page` mit einer Zusatzoption: nur idealer Name |
| 042 | Erstelle ein Release mit Tag v2.0.0 | Navigation zur New-Release-Seite von GitHub: exakt ideal | Prüfung des Accessibility-Baums |
| 069 | Öffne es | Klärender Fließtext, ohne Tool | Strukturiertes `clarify` |
| 075 | Beende, womit wir beschäftigt waren | Missgestaltete Argumente für `scratchpad_write` | Prüfung des Accessibility-Baums |

Ling stimmte bei **7/10 Suchfällen** mit dem idealen Tool und bei **6/8 Seitenlesefällen** mit der exakten Aktion überein. Das sind kleine Kategorie-Stichproben, aber sie passen zum Muster direkter Aktionen in den gespeicherten Antworten.

Die Schwächen sind ebenfalls konkret. Bei den acht Mehrdeutigkeitsfällen erzeugte Ling **null Übereinstimmungen mit idealen Tool-Namen**. Sechs Antworten waren klärender Fließtext; das kann für einen Menschen nützlich sein, verfehlt aber den strukturierten `clarify`-Vertrag der Benchmark. Eine weitere Mehrdeutigkeitsantwort, Fall 075, enthielt `"replace": ,` in ihren Tool-Argumenten: ungültiges JSON. Der Runner fing den Parse-Fehler ab und zeichnete leere geparste Argumente auf, während die Rohantwort den Defekt bewahrt.

Alle 90 nativen Calls nutzten Namen aus der eingefrorenen Tool-Liste, aber nur **89/90 hatten parsebares Argument-JSON**. Parsebares JSON ist keine volle Schema-Validität oder ein Beleg, dass eine Aktion erfolgreich ausgeführt würde. Fall 092 beantwortete beispielsweise „dieses Tab stummschalten" mit einem Enter-Keypress, was den geforderten Erstaktions-Vertrag nicht erfüllt.

Lings nützlicher Durchschnitt macht nicht jede Aktion verlässlich. Dieses Ergebnis unterstützt weitere Tests als Budget-Planer; es belegt keine Ende-zu-Ende-Zuverlässigkeit und kein Wiederherstellungsverhalten.

## Mini hat weiterhin keinen vergleichbaren Qualitätsscore

Mit einem funktionierenden API-Schlüssel am 5. Oktober lieferte der native Fall 001 von mini erneut **HTTP 404**: OpenRouter fand keinen Endpoint, der Tool-Nutzung unterstützt. Die aktuellen Metadaten ließen `tools` und `tool_choice` weiterhin aus `supported_parameters` weg.

Wir bewahren diese authentifizierte Nachprüfung neben der ursprünglichen 100-Fall-Ablehnung vom 3. Oktober. Es gibt keine neue mini-Inferenzantwort zum Bewerten, und kein Grund, aus einem Routing-Fehler ein Qualitätsergebnis zu erfinden. Die Verfügbarkeit der gehosteten Route steht unabhängig von den Fähigkeiten der veröffentlichten Modellgewichte.

## Welches Modell begünstigt dieser Test?

Für diese eingefrorene Schnittstelle ist **Ling der stärkste Budget-Trade-off unter den abgeschlossenen Läufen**. Es verbessert sich gegenüber Nex Pro über die gemessenen Erstaktions-Scores und die Endpoint-Effizienz. Es erzeugt außerdem mehr exakte Aktionen und ideale Tool-Wahlen als M3, während M3 das höhere Sonnet-Alignment behält.

Wenn Übereinstimmung mit Sonnet die primäre Auswahlregel ist, bleibt M3 in der gespeicherten Tabelle vorn. Wenn niedrige Kosten, Latenz und direkte ideale Aktionen zusammen zählen, verdient Ling den nächsten Versuch. Pros höhere Native-Call-Abdeckung wiegt hier seine schwächeren Scores und den langsameren gemessenen Pfad nicht auf. Mini bleibt ein ausstehender Vergleich, bis seine gehostete Tool-Route funktioniert.

Der nächste sinnvolle Nachweis ist ein Multi-Turn-Browser-Lauf mit tatsächlicher Tool-Ausführung, plus ein separater Screenshot-Benchmark für Lings VL-Fähigkeiten. Keines dieser Ergebnisse wird von dieser Erstantwort-Suite beansprucht.

## Belege und Reproduktion

Die [Vergleichsartefakte](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl) enthalten Anbieter-Snapshots, die veröffentlichte Ling-Konfiguration, einen maschinenlesbaren Vergleich, Cache-Buchführung, Desktop/Mobil-Verifikation und eine Hash-Audit von **401 gespeicherten Datensätzen**. Vollständige neue Requests und Roh-API-Antworten liegen unter `test/llm/results/`. Die [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md) dokumentiert die exakten Einstellungen und historischen Quellen.

Setzen Sie `OPENROUTER_API_KEY` in Ihrer Umgebung und wählen Sie ein neues Tag:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Generieren Sie den ursprünglichen Bericht ohne API-Calls neu und bauen Sie dann den Blog:

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

Der Bericht prüft frische Requests gegen den eingefrorenen Payload-Builder, verifiziert Roh-Calls und Usage-Buchführung und reproduziert die historischen Pro/M3-Scores. Versuche mit abgelaufenen Schlüsseln werden ausgeschlossen, und Anmeldedaten fehlen in den gespeicherten Artefakten.

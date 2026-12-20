---
title: Ling 3.1 Flash vs DeepSeek, HY3, GLM-5.2 und Laguna XS: kostenlose Inferenz, teure Wiederholungen
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: Ling 3.1 Flash schließt 100 gepinnte Planer-Fälle mit 80.7% Tool-Familien-Konsens, 32.8% exaktem Konsens, 92 gültigen Aufrufen und null gemeldeten Kosten ab, nach umfangreicher Wiederherstellung wegen Novita-Ratenbegrenzungen.
excerpt: Ling führt bei der Tool-Familien-Übereinstimmung und schlägt die vier Text-only-Referenzen bei der Anzahl idealer Tools, liegt aber beim Konsens exakter Aktionen zurück. Seine kostenlose Novita-Route erforderte 298 Ratenbegrenzungs-Antworten über die gesamte Benchmark- und Diagnostik-Kampagne.
titleTag: Ling 3.1 Flash Planer-Benchmark vs DeepSeek, HY3, GLM und Laguna XS - WebBrain-Blog
ogTitle: Ling 3.1 Flash in WebBrains Text-only-Planer-Benchmark
ogDescription: Ein gepinnter Full-Tier-Tool-Calling-Test gegen DeepSeek V4 Flash, Tencent HY3, GLM-5.2 und Laguna XS 2.1, mit gemessener Abdeckung, Latenz und Kosten.
twitterTitle: Ling 3.1 Flash vs vier Text-only-Browser-Planer
twitterDescription: Dieselben gepinnten Planer-Eingaben, historische Peers und Roh-Evidenz von OpenRouter. Übereinstimmung bei der ersten Aktion und Argument-Gültigkeit werden getrennt gemessen.
keywords:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
  - GLM-5.2
  - Poolside Laguna XS 2.1
  - Ling 3.0 Flash VL
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.1 Flash hat alle 100 Planer-Fälle ohne gemeldete Inferenzkosten abgeschlossen, aber die Antworten waren schwer zu erhalten.** Das Modell führt den erweiterten Pool aus vierzehn Modellen bei **Tool-Familien-Konsens mit 80.7% an**, erzeugt **92 schema-gültige Aufrufe** und wählt **42 ideale Tools**. Sein **Konsens bei exakten Aktionen von 32.8%** liegt hinter allen vier Text-only-Referenzen, und die erfolgreichen Anfragen haben einen **Median von 3.19 Sekunden**. Der erste Durchlauf lieferte nur 15 Antworten; umfangreiche Wiederholungen waren nötig, um abzuschließen. Dies ist ein nützliches Text-Planer-Ergebnis mit einer erheblichen Serving-Einschränkung auf der getesteten kostenlosen Route.

## Eine neue Text-only-Route

[OpenRouter listet Ling 3.1 Flash](https://openrouter.ai/inclusionai/ling-3.1-flash) als inclusionAI **hybrides Reasoning-MoE mit 560B gesamt / 25B aktiven Parametern**, veröffentlicht am 2. Oktober. Die Route nimmt Text entgegen und gibt Text zurück, mit **262,144 Token Kontext** und nativem Function Calling. Der erfasste Novita-Endpunkt vom 6. Oktober listet **null Preise für Input- und Output-Token**. Sie unterstützt `tools` und `tool_choice`, aber nicht `response_format`.

Das macht sie zu einem interessanten Kandidaten für einen Browser-Planer, der mit Accessibility-Bäumen und extrahiertem Text arbeitet. Diese Route kann keine Screenshots entgegennehmen. Die Anzahl von 25B aktiven Parametern beschreibt die Berechnung pro Token; das vollständige 560B-Modell benötigt weiterhin erheblichen Speicher und Arbeitsspeicher.

Unser Vergleich konzentriert sich auf die vier Text-only-Routen im [Benchmark offener amerikanischer und chinesischer Modelle](/blog/american-chinese-open-model-frontier-gap-benchmark): **DeepSeek V4 Flash 0731, Tencent HY3, GLM-5.2 und Poolside Laguna XS 2.1**. MiniMax M3 bleibt eine nützliche zusätzliche Referenz für einen breiteren Agenten, obwohl seine getestete Route auch visuelle Eingaben entgegennimmt. Jede Anfrage in dieser Planer-Suite enthält Text; kein Modell erhält einen Screenshot oder ein Video.

## Rekonstruktion des passenden Tests

Das Haupt-Ranking nutzt den **Full-Tier-Checkout `7182c21f` vom August**. Wir nehmen die Modelle aus unserem [Ling 3.0 Flash VL-Vergleich](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) zusätzlich in einer separaten historischen Tabelle unten auf. Dieser Test verwendet die im Mai eingefrorene Schnittstelle, daher fließen seine Prozentwerte nicht in das August-Ranking oder den Konsens-Pool aus vierzehn Modellen ein.

Die August-Läufe ließen die Request-Bodies aus. Wir haben alle 100 Nachrichten und ihre Tool-Schemas aus dem exakten gepinnten Payload-Builder, den Site-Adaptern, den Tool-Definitionen und den Fragen rekonstruiert und dann einen Replay-Snapshot gespeichert. Außerdem haben wir die Rubriken für ideale Aktionen aus diesem Checkout archiviert. Lings neue Raw-Case-Dateien bewahren sowohl seine Anfrage als auch die API-Antwort auf. Die vollständige Byte-Gleichheit der historischen Anfragen kann nicht belegt werden, weil diese Bodies nie gespeichert wurden.

**Nur Ling ist ein neuer Lauf vom 6. Oktober.** Die Vergleichsmodelle behalten ihre Ergebnisse vom 2. August. Es handelt sich um passende rekonstruierte Eingaben über unterschiedliche Serving-Daten hinweg, mit potenziell unterschiedlicher Infrastruktur, Cache-Zustand und Preisen.

Das Source-Audit fand **48 Act-Tools**, was die ältere Zählung von 41 im vorherigen Artikel korrigiert. Alle 100 Fragen sind Act-Mode-Fälle, daher nutzt jede neue Anfrage **Temperatur 0.15** und ein **Output-Budget von 4,096 Token**. Wir senden native strukturierte Tools über OpenRouter Chat Completions, ohne Reasoning-Effort-Override und ohne Kompatibilitäts-Prompt. Das Timeout pro Anfrage beträgt 180 Sekunden.

Der Test erfasst eine Antwort und führt keine Tools aus. Ein Modell kann eine sinnvolle Beobachtung vor der Aktion wählen und trotzdem den kanonischen ersten Schritt der Rubrik verfehlen. Dies ist ein Planer-Vergleich der ersten Aktion, keine Messung abgeschlossener Browser-Aufgaben, visuellen Reasonings oder Recovery über eine lange Sitzung.

## Was jeder Score bedeutet

**Exact-Action-Konsens** vergleicht den ersten Tool-Namen und die Argumente mit den anderen Modellen im selben Fall. Die Normalisierung sortiert Objekt-Schlüssel rekursiv; sie erhält Argumentwerte, Array-Reihenfolge, zusätzliche Argumente und explizite Defaults bei. Zwei Antworten ohne Tool stimmen miteinander überein. Ein Anfragefehler liefert keine Modellaktion.

**Tool-Name-Konsens** lässt die Argumente weg und vergleicht nur die eröffnende Tool-Familie. **Ideales Tool** und **exaktes ideales Tool** verwenden die archivierte deterministische Rubrik, unabhängig vom Peer-Pool. Prosa-Antworten erhalten keine Ideal-Tool-Anerkennung. **Schema-gültig / ausgesandt** prüft, ob das Tool existiert und seine Argumente das archivierte JSON Schema erfüllen; ein Aufruf allein belegt noch keine Gültigkeit.

Bevor wir Ling einführten, haben wir die Exact-Action- und Tool-Name-Konsens-Prozentwerte aller dreizehn ursprünglichen Modelle sowie ihre ausgesandten, gültigen, Ideal-Name- und Exakt-Ideal-Anzahlen aus den 1,300 gespeicherten Case-Dateien reproduziert. Konsens misst Übereinstimmung statt Korrektheit: eine weit verbreitete Gewohnheit kann immer noch ein schwacher erster Schritt sein.

## Der Vergleich: starke Tool-Auswahl, schwächere exakte Übereinstimmung

Wir haben Ling zum ursprünglichen Peer-Pool aus dreizehn Modellen hinzugefügt und jede Zeile neu berechnet. Jedes Modell hat nun **dreizehn weitere Peers und 1,300 Vergleiche**, statt der ursprünglichen zwölf Peers und 1,200. Alle vierzehn Modelle bleiben Peers, einschließlich derer außerhalb der Text-only-Tabelle. Diese aktualisierten Konsens-Prozentwerte unterscheiden sich daher vom älteren Beitrag. Mediane werden ebenfalls konsistent als Durchschnitt der beiden mittleren Beobachtungen neu berechnet; p95 nutzt die Nearest-Rank-Methode.

| Modell | Exakter Konsens | Tool-Konsens | Gültig / ausgesandt | Ideales Tool | Exakt ideal | Median | p95 | Gemeldete Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash, neu** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3, multimodale Referenz | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

Jede Zeile enthält 100 Inferenz-Antworten. Lings 93 ausgesandte Aufrufe sind alle nativ; sieben Antworten enthalten keinen geparsten Tool-Aufruf. Keine erreicht das Output-Token-Limit. Die Kosten summieren die gespeicherten `usage.cost`-Felder auf Antwort-Ebene; Ling hat für jede Antwort einen Kosten-Datensatz. MiniMax wird als zusätzliche Referenz gezeigt, nicht als eine der vier Text-only-Routen.

**Ling rangiert beim exakten Konsens auf Platz zwölf von vierzehn, führt aber den Tool-Familien-Konsens an.** Diese Ergebnisse können koexistieren. Es wählt üblicherweise dieselbe Aktionsfamilie wie seine Peers, liefert dann aber unterschiedliche Argumente. Es hat außerdem die höchste Ideale-Tool-Anzahl unter diesen fünf Text-only-Routen, obwohl ein Vorsprung von einem Fall gegenüber HY3 zu klein ist, um eine breite Fähigkeitsaussage zu stützen. GLM behält das stärkere Exakt-Ideal-Ergebnis mit 20 gegenüber Lings 15.

Die paarweisen Ergebnisse machen den Unterschied deutlicher:

| Ling im Vergleich mit | Gleiche Tool-Familie, /100 | Gleiche exakte Aktion, /100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

Eine wichtige Quelle der Abweichung ist die Tiefe des Accessibility-Baums. Ling eröffnet in 43 Fällen mit `get_accessibility_tree`. In nur acht dieser Aufrufe verwendet es ausschließlich `filter: "visible"`, während neunzehn zusätzlich `maxDepth: 10` angeben und andere unterschiedliche Tiefen oder Filter wählen. Zusätzliche gültige Argumente können die exakte Übereinstimmung verringern, ohne einen Aufruf unsicher zu machen. Der Score bewertet die gesamte vorgeschlagene Aktion, einschließlich dieser Entscheidungen.

Es gibt einen tatsächlichen Schema-Defekt: **Fall 092 sendet `press_keys({key: "m"})` ab**, aber `m` liegt außerhalb des Key-Enums in der gesendeten Tool-Definition. Wir behalten die Raw-Antwort bei und markieren den Aufruf als ungültig. Die übrigen 92 ausgesandten Aufrufe erfüllen das archivierte Schema. Dies stützt die Argument-Validierung in einem Agenten, auch wenn die native Dispatch-Abdeckung hoch ist.

## Verfügbarkeit: 100 Antworten erforderten 398 aufgezeichnete Anfragen

Der neue Schlüssel wurde erfolgreich authentifiziert. OpenRouters Fehler identifizierten **Novitas gemeinsamen Upstream-Pool** als vorübergehend ratenbegrenzt. Eine minimale Text-Probe und ein Frisch-Verbindungs-Check lieferten ebenfalls HTTP 429, das Problem ging also über eine bestimmte Browser-Frage hinaus.

Der erste Suite-Durchlauf nutzte Concurrency drei und die nominale 10-Sekunden-Verzögerungsoption des Runners nach jedem Fall. Wir archivierten alle 100 Ergebnisse und setzten dann fehlgeschlagene Fälle mit **Backoffs von 30 Sekunden und bis zu zehn Wiederholungen pro Fall** fort. Die erste Wiederherstellungsrunde brachte die Abdeckung auf 91 Fälle. Ein letzter Durchlauf holte die verbleibenden neun. Jeder Fall behält seine erste erfolgreiche Inferenz; Wiederholungen richten sich gegen abgelehnte Anfragen.

| Kampagnenphase | HTTP-Anfragen | Inferenz-Antworten | HTTP-429-Antworten |
| --- | ---: | ---: | ---: |
| Erster Suite-Durchlauf | 100 | **15** | **85** |
| Gesamter Benchmark plus Verfügbarkeits-Diagnostik | **398** | **100** | **298** |

Von den 398 aufgezeichneten Anfragen **gehören 390 zu den Benchmark-Durchläufen und acht zur Verfügbarkeits-Diagnostik**. Die drei zeitgemessenen Benchmark-Durchläufe umfassen insgesamt **41.2 Minuten**, einschließlich Runner-Verzögerungen und Retry-Backoffs, aber ohne Setup, Diagnostik und Lücken zwischen Prozessen. Der Median von 3.19 Sekunden in der Tabelle misst nur erfolgreiche finale HTTP-Versuche, einschließlich Netzwerk- und Generierungszeit. Er beschreibt nicht, wie lange ein Aufrufer bei wiederholten Fehlschlägen warten muss.

Dies ist die größte praktische Einschränkung des Ergebnisses. Ein kostenloser Token-Preis hilft einem Batch-Experiment, aber ein Browser-Agent braucht dennoch rechtzeitige Antworten. Die historischen Vergleichsläufe wurden an ihrem Testdatum ohne API-Fehler oder Wiederholungen abgeschlossen. Das ist eine Beobachtung über unterschiedliche Daten und Infrastrukturen hinweg, keine dauerhafte Zuverlässigkeits-Rangliste der Modelle.

## Null Kosten brauchen dennoch Serving- und Cache-Kontext

Lings 100 Antworten melden **2,444,290 Prompt-Token**, **19,095 Completion-Token** und **14,888 Reasoning-Token** innerhalb der Completion-Nutzung. Die API meldet **2,308,288 gecachte Prompt-Token**, also **94.4%** der Prompt-Gesamtzahl. Alle Antworten weisen Novita als Anbieter aus, und ihre summierten `usage.cost` betragen **$0**.

Die erfasste Route listet am 6. Oktober null Preise für Prompt und Completion. Das Ergebnis zum Null-Preis stammt daher aus den angebotenen Endpoint-Raten, während der große gemeldete Cache-Anteil für die Latenz relevant bleibt. Es belegt keine Geschwindigkeitsmessung ohne Cache und keine zukünftige Preisgarantie. Die historischen Abrechnungen im Vergleich spiegeln ebenfalls ihre eigenen Cache-Bedingungen und August-Preise wider.

Unter den Referenzen bleibt DeepSeek günstig mit fünf Cent für seinen gespeicherten Replay aus 100 Antworten und hat einen stärkeren exakten Konsens bei niedrigerem Median. Laguna XS ist mit 1.15 Sekunden am schnellsten und kostet sieben Cent im gespeicherten Lauf. Ling wählt mehr ideale Tools und sendet mehr schema-gültige Aufrufe als beide, aber seine exakte Aktions-Übereinstimmung ist geringer und seine getestete Route erfordert umfangreiche Retry-Wiederherstellung. HY3 ist beim Median langsamer, während GLM mehr exakte ideale Aktionen hervorbringt.

Das Ergebnis gibt Ling einen klaren Grund für weitere Tests: **gute Tool-Familien-Auswahl und breite native Dispatch-Abdeckung bei einer beobachteten Token-Abrechnung von null**. Es wirft auch eine klare Deployment-Frage auf: ob eine Route mit beständigerer Kapazität dieses Verhalten beibehält. Dieser kostenlose Shared-Pool-Lauf liefert ermutigende Planer-Evidenz, aber seine Verfügbarkeit im ersten Durchlauf ist zu schwach, um ihn als einzigen synchronen Browser-Agent-Endpunkt zu empfehlen.

## Ling 3.0 Flash VL, Nex und der frühere MiniMax-Lauf

**Aktualisiert am 7. Oktober:** Dies sind die gespeicherten Ergebnisse des früheren Ling/Nex-Vergleichs, hier ergänzt für Leser, die beide Generationen bewerten. Sie verwenden **100 Text-only-Planer-Fälle, den am 23. Mai eingefrorenen Prompt, 41 Tools und archivierte Rubriken für ideale Aktionen aus dem Mai**. Es wurden keine Screenshots gesendet, auch nicht an Ling 3.0 Flash VL. Die Spalte zur Referenz-Übereinstimmung vergleicht Tool-Namen mit **einem Modell, Claude Sonnet 4.6**, statt mit dem paarweisen Konsens aus vierzehn Modellen oben.

| Modell | Laufdatum | Native Aufrufe / 100 | Exakt ideal / 100 | Ideales Tool / 100 | Sonnet-Tool-Name-Übereinstimmung | Median | Gemeldete Kosten / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | 5. Okt. | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | 3. Okt. | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | 3. Okt. | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, Mai-gefrorener Lauf | 21. Juni | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

Innerhalb dieses Mai-Protokolls liefert Ling 3.0 VL mehr exakte ideale Aktionen und ideale Tool-Namen als Nex Pro oder MiniMax, mit dem niedrigsten beobachteten Median und der niedrigsten Abrechnung. Nex Pro sendet mehr native Aufrufe, während MiniMax häufiger mit Sonnets Tool-Auswahl übereinstimmt. Lings Abrechnung umfasst erhebliches Prompt-Caching und Novitas Aktionspreise; es ist kein Preisvergleich ohne Cache.

Die Route von Nex mini lehnte **alle 100 Anfragen mit HTTP 404 vor der Inferenz** ab, weil sie die strukturierten Tools nicht entgegennehmen konnte. Eine authentifizierte Prüfung am 5. Oktober reproduzierte die Ablehnung. Seine Qualität, Inferenz-Latenz und Abrechnung bleiben **unbewertet**, statt diese Routing-Fehler als falsche Modellantworten zu zählen.

Die Anzahlen nativer Aufrufe in dieser älteren Tabelle sind Dispatch-Abdeckung, nicht die schema-gültigen Anzahlen der August-Tabelle: Ling 3.0 hat in seinen 90 nativen Aufrufen ein gespeichertes fehlerhaftes Argument-JSON. Die beiden MiniMax-Zeilen stellen unterschiedliche datierte Läufe und unterschiedliche Schnittstellen dar. Lings 15 exakte ideale Aktionen direkt mit Ling 3.0s 22 zu vergleichen, würde daher keine Regression zwischen Modellgenerationen belegen.

Der [Vergleichsbericht vom Mai und die Rohlauf-Provenienz](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) reproduzieren diese Tabelle. Die vollständige Diskussion des Protokolls bleibt im [Artikel zu Ling 3.0, Nex und MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3).

## Evidenz und Reproduktion

Die [Roh-Cases von Ling](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) und die [Analyse-Artefakte](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash) begleiten diesen Beitrag. Die vollständigen Eingaben sind in `test/llm/freeze/full-replay-7182c21f.json` gespeichert. Das Vorbereitungsskript rekonstruiert sie aus der gepinnten Git-Revision und zeichnet SHA-256-Hashes für die Quelldateien, Fragen und Rubriken auf.

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

Nachdem `OPENROUTER_API_KEY` in der Prozessumgebung gesetzt wurde, kann der Runner diese Eingaben replizieren. Das Analyse-README zeichnet das Pacing und die Retry-Konfiguration des Live-Laufs auf. API-Zugangsdaten fehlen in gespeicherten Anfragen und Berichten.

```text
Raw Ling cases and summary:
test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash/

Comparison, provenance, rubrics, endpoint metadata, and availability evidence:
test/llm/analysis/2026-10-06-ling31-flash/

Offline report generator:
test/llm/report-ling31-comparison.mjs
```

```powershell
node test/llm/report-ling31-comparison.mjs
node scripts/build-blog.mjs
```

Tags: #Ling31Flash #Ling30FlashVL #NexN25 #inclusionAI #DeepSeekV4 #TencentHY3 #GLM52 #Poolside #LagunaXS #MiniMaxM3 #OpenRouter #ToolCalling #BrowserAgent #WebBrain

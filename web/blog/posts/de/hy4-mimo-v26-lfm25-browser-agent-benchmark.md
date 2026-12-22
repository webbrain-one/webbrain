---
title: HY4, MiMo V2.6 und Liquid LFM2.5: 600 Browser-Agent-Tests
slug: hy4-mimo-v26-lfm25-browser-agent-benchmark
sortOrder: -350
date: 2026-10-14
readTime: 9 min read
description: Vier neue OpenRouter-Planer und zwei Screenshot-Durchläufe: HY4 Preview, MiMo V2.6 Pro und Flash sowie Liquid LFM2.5. Fixierte Eingaben, Konsens über siebzehn Modelle, gemessene Latenz und Kosten sowie committete Rohergebnisse.
excerpt: MiMo Pro führt die vier neuen Planer bei Konsens und idealen Tool-Wahlen an. Flash erreicht 81 bestehene Screenshot-Tests mit einem Planer-Median von 1.20 Sekunden und einer Planer-Rechnung von einem Cent. HY4 und Liquid liegen bei der exakten Aktionsübereinstimmung zurück.
titleTag: HY4, MiMo V2.6 und Liquid LFM2.5 Browser-Benchmark - WebBrain-Blog
ogTitle: HY4, MiMo V2.6 und Liquid LFM2.5: 600 Browser-Agent-Tests
ogDescription: 400 Planer-Fälle und 200 Screenshots, null API-Fehler. Dieselben archivierten Eingaben, datierte historische Referenzen, tatsächliche Nutzungsrechnungen und vollständige Roh-Evidenz.
twitterTitle: HY4 vs MiMo V2.6 vs Liquid LFM2.5 in WebBrain
twitterDescription: Planer-Konsens über siebzehn Modelle plus MiMo-Screenshot-Ergebnisse gegen Qwen3.8 und GLM-5.3 Flash. Qualität der Erstantion, Vision, Latenz und Kosten separat gemessen.
keywords:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
  - OpenRouter
  - browser agent benchmark
  - tool calling
  - vision model
  - open weights
tags:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**MiMo-V2.6-Flash ist das klarste Budget-Ergebnis in dieser neuen Charge:** 81 streng bestandene Screenshot-Tests, ein **Planer-Median von 1.20s** und eine **Rechnung von $0.0110 für 100 Planer-Anfragen**. Wir haben es zusammen mit Tencent HY4 Preview, MiMo-V2.6-Pro und Liquid LFM2.5-24B-A2B getestet: **400 neue Erstantions-Planer-Fälle und 200 neue Screenshots**, alle ohne API-Fehler oder Wiederholung abgeschlossen. Ihre unterschiedlichen Stärken ergeben mehr Sinn, wenn Planung, Vision, Serving-Latenz und Kosten in getrennten Spalten bleiben.

**Pro führt die neuen Planer bei Konsens und Anzahl idealer Tools an; Flash gewinnt den gemessenen Kompromiss aus Budget und Screenshots.** HY4 gibt die meisten schema-gültigen Erst-Aufrufe in der neuen Gruppe aus, während Liquid von einem viel kleineren Modell schnell dispatcht. Beide liegen beim MiMo-Paar bei der exakten Aktionsübereinstimmung zurück, sodass keines in diesem Test zum automatischen Ersatz der stärkeren historischen Planer wird.

## Vier sehr unterschiedliche Modelle

Dieser Beitrag erweitert unseren [Benchmark amerikanischer und chinesischer Frontier-Planer](/blog/american-chinese-open-model-frontier-gap-benchmark) und den [Vergleich Qwen3.8 Flash vs GLM-5.3 Flash](/blog/qwen38-flash-vs-glm53-flash). Alle vier neuen OpenRouter-Routen unterstützen native Tools; nur das MiMo-Paar akzeptiert Screenshots.

| Modell | Angegebene Gesamt- / aktive Parameter | Eingaben auf der angefragten Route | Beworbener Kontext |
| --- | --- | --- | ---: |
| Tencent HY4 Preview | 770B / 49B Backbone | Text | 1,048,576 |
| MiMo-V2.6-Pro | 1.02T / 42B | Text, Bild, Video, Audio | Bis zu 1,050,000 |
| MiMo-V2.6-Flash | 309B / 15B | Text, Bild, Video, Audio | Bis zu 1,050,000 |
| Liquid LFM2.5-24B-A2B | 24B / etwa 2B | Text | 128,000 auf dieser Route |

Die [Tencent-HY4-Karte](https://huggingface.co/tencent/Hy4-preview) beschreibt ein 78-Schicht-MoE mit gated sparse attention und bereichsübergreifender Index-Wiederverwendung. Ihre Backbone-Zählungen schließen eine separate 10B-Multi-Token-Prediction-Schicht aus. Tencent markiert außerdem übermäßiges Reasoning und Überverifikation als Preview-Einschränkungen. Ein Erstantions-Test kann dessen Eröffnungs-Dispatch bewerten, aber nicht feststellen, wie viel Arbeit es über eine lange Sitzung hinweg abschließt.

Die Karten [MiMo Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL) und [MiMo Flash](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL) beschreiben sparse Sprach-Backbones, native visuelle/Audio-Komponenten und bestärkendes Lernen über Agenten-Domänen und Harnesses hinweg. Pro verfügt über viel mehr gespeicherte Kapazität. Das bedeutet nicht, dass es einen eingeschränkten Screenshot-Beschreibungstest gewinnen oder über einen bestimmten Anbieter schneller antworten muss.

Die [Veröffentlichung von Liquid am 13. Oktober](https://www.liquid.ai/blog/lfm2-5-24b-a2b) ist ein kleineres Open-Weight-Modell für lokale Agenten. Es kombiniert gated short convolutions, grouped-query attention und sparse Experten; anders als sein Vorgänger ist es reasoning-only. Liquid bewirbt 131,072 Kontext für den Checkpoint, während dieser OpenRouter-Endpoint 128,000 auflistet. Wir haben seine gehostete Route getestet, daher sind diese Messungen keine Ergebnisse für Geschwindigkeit oder Speicher eines lokalen Geräts. Aktive Zählungen beschreiben Arbeit pro Token, nicht die gesamten zu ladenden Gewichte.

## Die Eingaben angleichen, bevor Ergebnisse verglichen werden

Alle vier Planer spielen die August-Quelle der vollen Stufe **`7182c21f`** erneut ab: **100 Chrome-Act-Fälle, 48 native Tools, Temperatur 0.15 und max_tokens 4,096**. Wir wenden kein Reasoning-Effort-Override, kein Prompt-Folding und keine Kompatibilitätssyntax an. Nur die angefragte Modell-ID ändert sich. Neue Dateien speichern sowohl die Anfrage als auch die Roh-API-Antwort.

Das Offline-Audit reproduziert zunächst den Konsens sowie die Zählungen für schema-gültige Aufrufe, ideale Tools und exakte ideale Aktionen aller dreizehn ursprünglichen Modelle aus **1,300 historischen Antworten**. Dann fügen wir diese vier vollständigen neuen Durchläufe hinzu und bewerten den gesamten **Pool aus siebzehn Modellen** neu, mit sechzehn Peers und **1,600 Vergleichen pro Modell**. Die alten Prozentwerte des Dreizehn-Modell-Pools werden nicht unverändert in die neue Tabelle übernommen.

Der exakte Konsens vergleicht das zuerst vorgeschlagene Tool und seine Argumente, nachdem die Objektschlüssel rekursiv sortiert wurden. Werte, Standardwerte und zusätzliche Argumente bleiben bedeutsam. Der Tool-Konsens ignoriert die Argumente. Schema-Gültigkeit und die archivierte kanonische ideale Aktion sind separate Prüfungen. Antworten ohne Tool können miteinander übereinstimmen; Konsens misst Übereinstimmung, nicht Ground Truth. Kein Browser-Tool wird ausgeführt.

**Nur die vier neuen Planer und die beiden MiMo-Screenshot-Durchläufe sind Inferenz vom 14. Oktober.** Die Planer-Peers behalten die Ergebnisse vom 2. August, die Qwen/GLM-Screenshot-Referenzen behalten die Ergebnisse vom 27. August, und Lings Screenshot-Zeile wiederverwendet ihren Durchlauf vom 7. Oktober. Ihre Infrastruktur, Preise, Caches und Serving-Daten unterscheiden sich. Alte Planer-Bodies wurden weggelassen; die Quellenrekonstruktion verifiziert die passende beabsichtigte Payload, ohne volle historische Byte-Gleichheit zu beweisen. Die Roh-UTC-Timestamps beginnen am 13. Oktober; das lokale Testdatum ist der 14. Oktober in Istanbul.

## Planer-Qualität, Geschwindigkeit und die tatsächliche Rechnung

Die Ränge unten stammen aus allen siebzehn Modellen; die Tabelle zeigt die vier neuen Routen und fünf nützliche historische Referenzen. Der vollständige Pool bleibt im gespeicherten Bericht.

| Rang | Modell | Exakter Konsens | Tool-Konsens | Gültig / ausgegeben | Ideales Tool | Exakt ideal | Median | p95 | Kosten / 100 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | DeepSeek V4 Flash 0731 | 50.9% | 79.6% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.0504 |
| 2 | Tencent HY3 | 47.4% | 77.8% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.2459 |
| 3 | MiMo-V2.6-Pro | 43.6% | 78.6% | 95 / 95 | 44 | 16 | 6.12s | 46.68s | $0.1246 |
| 6 | GLM-5.2 | 42.8% | 75.9% | 86 / 89 | 39 | 20 | 1.73s | 4.44s | $0.5452 |
| 7 | MiMo-V2.6-Flash | 41.9% | 73.0% | 96 / 97 | 37 | 17 | 1.20s | 4.26s | $0.0110 |
| 9 | MiniMax M3 | 40.6% | 74.6% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.5038 |
| 10 | Poolside Laguna XS 2.1 | 39.6% | 73.2% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.0729 |
| 14 | Tencent HY4 Preview | 27.5% | 78.6% | 98 / 98 | 36 | 16 | 5.81s | 11.64s | $0.2961 |
| 15 | Liquid LFM2.5-24B-A2B | 24.9% | 68.2% | 94 / 95 | 23 | 6 | 1.83s | 6.68s | $0.0829 |

HY4 gibt **98 native Erst-Aufrufe** aus, von denen **98** das archivierte Schema erfüllen, und erreicht **36 ideale Tool-Namen**. Dessen Median von 5.81s und die Rechnung von $0.2961 gehören zur getesteten Tencent-Route. Das kleinere Modell von HY3 behält sein eigenes datiertes Ergebnis; das gemeinsame Neu-Scoring über siebzehn Modelle macht deren Übereinstimmungsspalten vergleichbar, ohne identische Serving-Bedingungen nahezulegen.

HY4s **exakter Konsens von 27.5%** liegt deutlich unter HY3s 47.4%, auch wenn dessen **Tool-Konsens von 78.6%** HY3s 77.8% leicht übersteigt. Es wählt oft dieselbe breite Tool-Familie mit unterschiedlichen Argumenten. Dieses Ergebnis liefert saubere Dispatch-Evidenz, begründet aber kein Planer-Upgrade gegenüber HY3 und stützt keine Behauptung über die Reasoning-Qualität bei langen Aufgaben.

MiMo Pro rangiert **dritter im vollständigen Pool aus siebzehn Modellen** und führt die vier neuen Modelle mit **43.6% exaktem Konsens, 44 idealen Tools und 95 gültigen Erst-Aufrufen** an. Dessen Position liegt nur knapp über Sonnets Übereinstimmungswert, der Rang ist also kein Beleg für einen breiten Fähigkeitsvorsprung. Dessen **p95 von 46.68s** ist eine erhebliche Serving-Einschränkung für einen interaktiven Planer. In Fall 070 sagt der Nutzer schlicht „Einloggen“ auf einer leeren New-Tab-Seite. Pro fragt, welche Seite zu nutzen ist, und trifft damit die ideale Tool-Familie; dessen längere Frage, Optionen und Erklärung verfehlen den exakten Argument-String des Rubrics. Das ist eine nützliche Klärung, selbst wenn sie mit einem Peer nicht übereinstimmt, der zuerst die leere Seite liest. Weder die Nichtübereinstimmung noch die Latenz identifiziert für sich allein die zugrunde liegende Ursache.

Flash gibt **97 native Erst-Aufrufe** aus, davon **96 schema-gültig**, bei der niedrigsten Rechnung und dem niedrigsten Median der neuen Durchläufe. Liquid gibt **95 native Erst-Aufrufe** aus, davon **94 gültig**, und antwortet mit einem **Median von 1.83s**. Liquids winziger aktiver Pfad macht dessen gehostetes Ergebnis interessant, aber Flash ist in diesen Durchläufen sowohl schneller als auch günstiger; der gehostete Preis folgt nicht allein der aktiven Parameteranzahl.

Liquid liegt auch bei der Routing-Konformität zurück: **23 ideale Tools, sechs exakte ideale Aktionen und 24.9% exakter Konsens**. Es liest in 56 Fällen zuerst den Accessibility-Baum. Das kann ein nützlicher Beobachtungsschritt sein, aber diese Suite führt ihn nicht aus und testet nicht, ob das Modell sich erholt, um die Aufgabe abzuschließen. Hohe native Abdeckung löscht nicht die geringere Übereinstimmung und die schwächeren Ideal-Aktions-Ergebnisse.

Zwei konkrete Erst-Aufruf-Defekte bleiben: **Flash Fall 058** gibt `extract_data({headings: ""})` ohne das erforderliche `type`-Feld aus; **Liquid Fall 092** gibt `press_keys({key: "m"})` aus, außerhalb des gesendeten key-Enums. Wir markieren beide als ungültig und behalten die ursprünglichen Antworten. Die Erst-Aufrufe von HY4 und Pro haben in diesem Durchlauf keine Schema-Defekte. Natives Function Calling profitiert weiterhin von einer Argumentvalidierung vor der Ausführung.

Es gibt auch legitime Prosa-Antworten. Fall 082 fragt nach der Hauptstadt Frankreichs; eine korrekte Antwort „Paris“ ohne Tool reduziert die native Aufruf-Abdeckung und verfehlt die kanonische `done`-Aktion. Wir wandeln solche Antworten nicht in Tool-Aufrufe um, um die Ergebnisse zu verbessern. Die neuen Durchläufe haben **2, 5, 3 und 5 Antworten ohne Tool**, jeweils in der Reihenfolge HY4/Pro/Flash/Liquid. Keine davon ist ein API-Ausfall.

Mehrfach-Aufruf-Antworten erfordern dieselbe Sorgfalt: **6, 3, 11 und 1 Antworten** enthalten mehrere native Aufrufe. Der Benchmark vergleicht und validiert nur deren **ersten** Aufruf. Die übrigen Aufrufe bleiben in der Roh-Evidenz und werden nicht ausgeführt oder bewertet. Die Gültigkeit des Erst-Aufrufs ist keine Behauptung, dass jede in einer Antwort vorgeschlagene Aktion gültig ist.

## Vision: Flash führt diese kleine Kohorte an

Beide MiMo-Routen erhalten **100 echte 1280×720-Screenshots**, den ursprünglichen Produktions-Prompt mit sechs Abschnitten, festen Nutzertext, Temperatur **0** und ein Maximum von **800 Tokens**. Die ursprünglichen thinking-deaktivierenden kwargs bleiben erhalten, ohne zusätzliches Reasoning-Override oder Provider-Pin. HY4 und Liquid erhalten keine Bilder und bleiben für Vision unbewertet.

Der Bericht prüft die Parität von Bild/Prompt/Frage/Rubric/Scorer und reproduziert alle **300 gespeicherten Qwen/GLM/Ling-Bewertungen**. Ein strenger Pass kombiniert genug gewichtete Substring-Evidenz mit dem Fall-Schwellenwert und dem Critical-Check-Gate. Sechs nummerierte Abschnitte sind ein separates Abdeckungsmaß, keine unabhängige harte Pass-Anforderung. Wörtliches Matching kann ein erkanntes Synonym ablehnen, und das Ergebnis ist kein menschliches Maß für allgemeine visuelle Intelligenz.

| Modell | Strenge Pässe / 100 | Rubric-Mittel | Median | p95 | Kosten / 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MiMo-V2.6-Flash | 81 | 94.3% | 1.91s | 4.59s | $0.0214 |
| Qwen3.8 Flash | 79 | 94.8% | 8.49s | 13.43s | $0.0411 |
| MiMo-V2.6-Pro | 77 | 94.0% | 5.73s | 11.59s | $0.0645 |
| GLM-5.3 Flash | 76 | 93.8% | 5.49s | 8.92s | $0.0211 |
| Ling 3.0 Flash VL | 65 | 88.1% | 3.46s | 4.88s | $0.0054 |

Flashs **81 Pässe** führen die fünf Zeilen, gegenüber Pros **77**. Dessen Screenshot-Median liegt bei **1.91s**, verglichen mit **5.73s** bei Pro, und dessen Rechnung von $0.0214 ist etwa ein Drittel von Pros $0.0645. Qwen und GLM bleiben datierte Referenzen; GLMs alte Rechnung spiegelt dessen August-Launch-Promotion, nicht die Behauptung, dass dieser Preis heute noch verfügbar ist. Kleine Pass-Abstände aus je einem Durchlauf begründen kein stabiles statistisches Ranking.

**Ling 3.0 Flash VL ist eine kompatible historische Vision-Referenz.** Dessen [Screenshot-Test vom 7. Oktober](/blog/ling30-flash-vl-compared-with-budget-vision-models) verwendete dieselben 100 Bild-Hashes, dasselbe System-/Nutzer-Prompt, Temperatur 0, ein Maximum von 800 Tokens, thinking-deaktivierende kwargs und den unveränderten Scorer. Dessen 65 Pässe kosteten $0.0054, etwa ein Viertel von Flashs Rechnung, mit einem Median von 3.46 Sekunden. Diese Rechnung spiegelt Novitas datierte Promotion und den Cache-Zustand. Lings früherer Text-Planer-Test verwendete das Mai-Protokoll mit 41 Tools, daher geht er nicht in das siebzehn-Modell-Planer-Ranking oben ein. Für diese Ergänzung wurde keine neue Ling-Inferenz ausgeführt.

Qwen hat weiterhin den höchsten **gewichteten Rubric-Mittelwert, 94.8%**, gegenüber Flashs 94.3%. Flash und Qwen bestehen beide 75 Screenshots; nur Flash besteht sechs und nur Qwen besteht vier. Flash und Pro teilen sich ebenfalls 75 Pässe, mit sechs nur-Flash- und zwei nur-Pro-Pässen. Strenge Schwellenwert-Pässe und durchschnittlich wiederhergestellte Evidenz beschreiben unterschiedliche Aspekte derselben Antworten.

Strenge Pass-Raten nach Schwierigkeit, zwanzig Bilder pro Band:

| Band | MiMo-V2.6-Flash | Qwen3.8 Flash | MiMo-V2.6-Pro | GLM-5.3 Flash | Ling 3.0 VL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Leicht | 85% | 70% | 85% | 80% | 70% |
| Basis | 75% | 85% | 80% | 70% | 70% |
| Mittel | 90% | 85% | 80% | 85% | 65% |
| Fortgeschritten | 75% | 80% | 65% | 80% | 70% |
| Anspruchsvoll | 80% | 75% | 75% | 65% | 50% |

Flash erzielt **4/5 bei mehrsprachigem OCR**, verglichen mit **2/5** bei Pro. Es bewältigt außerdem alle fünf Checkout-, E-Mail-, Diagramm-, Foto- und Karten-Fälle. Pro gewinnt den Kalender-Vergleich mit 4/5 zu 3/5 und Okklusion/Kontrast mit 5/5 zu 4/5. Jede Kategorie hat nur fünf Fälle, daher verändert ein Screenshot deren Prozentwert um zwanzig Punkte.

Die gemeinsamen Fehlschläge bleiben wichtig: **beide MiMo-Modelle erzielen 0/5 bei Modal-Overlays und 1/5 bei Formularvalidierung**, genau wie Qwen3.8 und GLM-5.3 in ihren gespeicherten Durchläufen. Flashs höhere aggregierte Pass-Anzahl beseitigt nicht diese spezifischen Contract-Schwächen.

Alle neuen Screenshot-Ausgaben sind nicht leer und haben sechs geparste Abschnitte. **Keiner der beiden MiMo-Durchläufe erreicht das Token-Limit.** Pro meldet **1,438 Reasoning-Tokens** innerhalb der Completion-Nutzung trotz der deaktivierenden kwargs; Flash meldet null. Lings gespeicherter Durchlauf meldet **33,885 Reasoning-Tokens und 22 längenbegrenzte Antworten** bei 98 geparsten Ausgaben mit sechs Abschnitten unter demselben Budget. Dessen Route eliminierte gemeldetes Reasoning ebenfalls nicht; das Ergebnis misst daher die gelieferte Konfiguration, nicht die Obergrenze des Modells mit anderen Reasoning-Steuerungen. Die historischen Finish-Gründe von Qwen/GLM wurden nicht erfasst, daher bleiben deren Clipping-Zählungen unbekannt. Die Roh-Streams von MiMo und Ling bewahren die Reasoning-Evidenz; historische `reasoningChars: 0`-Felder sind eine alte Parser-Konvention.

## Cache-, Anbieter- und Budget-Kontext

Der Token-Verbrauch der Planer erklärt, warum Listenpreise allein einen Großteil der Rechnung verfehlen:

| Planer | Prompt-Tokens | Completion-Tokens | Reasoning-Tokens innerhalb der Completion | Cache-Anteil der Prompts |
| --- | ---: | ---: | ---: | ---: |
| Tencent HY4 Preview | 2,317,050 | 12,780 | 9,158 | 89.1% |
| MiMo-V2.6-Pro | 2,334,035 | 13,593 | 9,517 | 89.5% |
| MiMo-V2.6-Flash | 2,333,851 | 3,159 | 0 | 98.2% |
| Liquid LFM2.5-24B-A2B | 2,412,778 | 30,106 | 28,066 | 97.6% |

Der System-Prompt und die Tools wiederholen sich über die Fälle hinweg, was jedem Modell erhebliche gemeldete Cache-Wiederverwendung beschert. Flashs Makora-Route listet einen besonders niedrigen Cache-Read-Preis; Liquids Cache-Read-Rabatt ist im Verhältnis zu dessen Eingaberate viel kleiner, und dessen Reasoning steuert ebenfalls Completion-Tokens bei. Das hilft zu erklären, warum das kleinere Liquid-Modell im gehosteten Replay mehr kostet. Ein zukünftiger uncached Durchlauf, ein anderer Anbieter oder längere Ausgaben hätten eine andere Rechnung.

HY4s 100 Planer-Antworten identifizieren Tencent. Flash nutzt Makora für beide Suiten; Liquid nutzt dessen eigenen Anbieter. Pros Planer-Antworten nutzen DeepInfra und Novita, während alle Pro-Screenshots DeepInfra nutzen. Die Routen wurden automatisch gewählt. HY4s erfasster Tencent-Endpoint hat auch eine tageszeitabhängige Preisgestaltung; wir verwenden die von der API gemeldete Gebühr, statt einen einzelnen Header-Tarif auf jedes Token anzuwenden.

Sechs unabhängige Runner führen parallel aus, mit drei Anfragen pro Planer-Modell und zwei pro Vision-Modell. Die Median-Latenz nutzt den Durchschnitt der beiden mittleren erfolgreichen Anfragen; p95 ist das Next-Rank-95-Perzentil. Beide umfassen Netzwerk-, Anbieter- und Generierungszeit. Es sind keine isolierten Modell-Compute- oder uncached Durchsatz-Messungen.

Alle Referenz-Latenzen werden mit derselben Prozedur neu berechnet. Ein Median kann leicht von einem früheren Artikel abweichen, der die untere mittlere Beobachtung wählte, etwa Qwens Screenshot-Median von 8.49 Sekunden hier gegenüber 8.42 Sekunden im Originalbeitrag.

Die Kampagne vom 14. Oktober verzeichnet **606 Chat-Completions-Anfragen: 600 bewertete Fälle plus sechs separate Preflights**, mit null API-Fehlern und null Wiederholungen. Die bewerteten Durchläufe kosteten insgesamt **$0.6005**; einschließlich der Preflights beträgt die beobachtete Rechnung **$0.6335**. Keine dieser 600 neuen Antworten endet mit einer Längenbegrenzung. Die wiederverwendeten historischen Referenz-Durchläufe sind aus dieser Kampagnen-Rechnung ausgeschlossen. API-Keys und Authorization-Header sind aus der Evidenz ausgeschlossen.

Für diese Workload ist **Flash der stärkste neue Budget-Standard, den es zu untersuchen gilt**: günstig, schneller Erst-Dispatch, die höchste Screenshot-Pass-Anzahl hier und breites multimodales Eingabe. HY4 und Pro verdienen weiterhin Bewertung über ihre idealen Tool-Wahlen und die Argument-Gültigkeit, statt auf einen einzigen Konsens-Rang reduziert zu werden. Liquid ist das auf lokale Agenten ausgerichtete Mitglied der Gruppe, mit einem nützlichen gehosteten Dispatch-Ergebnis; die Bewertung dessen Gerätevorteils erfordert einen echten lokalen Durchlauf. Diese Schlussfolgerungen betreffen die gemessene Eröffnungsaktion und den Screenshot-Contract, nicht die langfristige Aufgabenvollendung.

## Rohergebnisse und Reproduktion

Das [Analyse-Verzeichnis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-14-hy4-mimo26-lfm25) enthält den Bericht über siebzehn Modelle, Fall-Hashes, archivierte ideale Aktionen, historische Regressionen, paarweise Pass-Unterschiede, Anbieter-Metadaten, Kampagnen-Timings und die Logs aller sechs Runner. Die Roh-[Planer-Ergebnisse](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results) verwenden den Tag `2026-10-14-openrouter-hy4-mimo26-lfm25-full-7182`; die Roh-[MiMo-Vision-Ergebnisse](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results) verwenden `2026-10-14-openrouter-mimo26-vision`. Separate Preflight-Verzeichnisse werden daneben committet.

Jeder neue Planer-Fall speichert die vollständige Anfrage und API-Antwort. Jeder neue Vision-Fall speichert rohes SSE, finalen Text, Nutzung, Anbieter, Finish-Grund, Latenz, Prompt-Metadaten und Bild-Hashes; die geteilten PNGs bleiben im Korpus. Alle 600 neuen Fall-Ergebnisse und sechs Preflights begleiten diesen Beitrag. Die [100 Roh-Ling-Vision-Fälle](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) sind bereits committet; dieses Update prüft sie erneut und wiederverwendet sie.

```powershell
node test/llm/report-hy4-mimo26-lfm25.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Das Analyse-README hält die Live-Einstellungen und Rekonstruktionsbefehle fest. Der Orchestrator verweigert das Überschreiben gespeicherter Evidenz; wähle frische Tags für zukünftige Inferenz. Historische Regression und Berichtserzeugung erfordern keinen API-Key.

Tags: #HY4 #MiMoV26 #LiquidAI #LFM25 #OpenRouter #BrowserAgent #ToolCalling #Vision #WebBrain

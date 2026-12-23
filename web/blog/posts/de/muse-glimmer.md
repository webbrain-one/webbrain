---
title: Muse Glimmer
slug: muse-glimmer
sortOrder: -260
date: 2026-08-25
readTime: 12 min read
description: >
  Metas offenes 30B Muse Glimmer schlägt in WebBrains Browser-Vision-Benchmark jedes Budget-Qwen-Modell und landet bei vergleichbaren First-Action-Planner-Metriken über GPT-5.6 Luna — um den Preis deutlich langsamerer gehosteter Inferenz.
excerpt: >
  Muse Glimmer erreicht 73 strenge Vision-Bestehens und einen mittleren Rubric-Score von 93.3%, vor dem Budget-Qwen-Feld. In der Textplanung emittiert es 95 schema-gültige Tool-Calls, wählt 34 ideale Tools und liegt bei den gemeinsamen deterministischen Maßen über GPT-5.6 Luna — aber der Median von 8.67 Sekunden lässt viel Geschwindigkeit liegen.
titleTag: >
  Muse Glimmer 30B Vision- und Browser-Agent-Benchmark - WebBrain-Blog
ogTitle: >
  Muse Glimmer: Metas 30B-Modell getestet auf Browser-Vision und Tool-Nutzung
ogDescription: >
  300 WebBrain-Fälle über Screenshots, Erstaktionen und Multi-Turn-Wiederherstellung. Muse schlägt Budget-Qwen-Vision und liegt bei gemeinsamen Planner-Metriken über GPT-5.6 Luna.
twitterTitle: >
  Muse Glimmer: 73/100 Browser-Vision, über Luna beim Planner-Dispatch
twitterDescription: >
  Metas offenes 30B-VLM schlägt unser Budget-Qwen-Vision-Feld, emittiert 95 gültige Tool-Calls und zeigt eine ausgezeichnete Wiederherstellung veralteter Zustände — aber die Latenz des Hosted-Routings ist der Haken.
keywords:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - OpenRouter
  - vision model benchmark
  - browser agent
  - GPT-5.6 Luna
  - Qwen3-VL
  - tool calling
  - open-weight AI
  - local multimodal model
  - WebBrain
tags:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - GPT-5.6 Luna
  - Qwen3-VL
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Metas Muse Glimmer ist das erste Modell in dieser Preis- und Hardwareklasse, das in beiden Hälften von WebBrains Aufgabe wirklich stark wirkt.** In unserer 100-Fälle-Browser-Vision-Suite erzielte das offene 30B-Modell 73 strenge Bestehens und einen mittleren Rubric-Score von 93.3% — besser als jedes Modell in unserem aktuellen Budget-Qwen-Durchlauf. Im 100-Fälle-Textplaner lieferte es 95 schema-gültige Tool-Calls und schlug GPT-5.6 Luna sowohl bei idealen Tools als auch bei exakten Ideal-Aktionen. Der Kompromiss ist die Geschwindigkeit: OpenRouter brauchte im Durchschnitt 16.1 Sekunden pro Screenshot und 8.67 Sekunden im Median für Erstaktionen. Muse Glimmer ist leistungsfähig, kostengünstig, offengewichtig und ungewöhnlich vollständig. Auf der von uns getesteten Route ist es nicht schnell.
---

## Das kurze Urteil

Wir haben am 25. August 2026 **300 Benchmark-Fälle** über OpenRouter an `meta/muse-glimmer-30b` gesendet:

| Suite | Fälle | Kernergebnis | Latenz | Beobachtete Kosten |
| --- | ---: | --- | ---: | ---: |
| Browser-Vision | 100 | **73 strenge Bestehens**, 93.3% mittlerer Rubric | 16.15s im Mittel | $0.098 |
| First-Action-Textplaner | 100 | **95 gültige Tool-Calls**, 34 ideale Tools, 11 exakte Ideale | 8.67s Median | $0.240 |
| Multi-Turn-Szenarien | 100 | **41 ideal / ideal-name**, 57 other, 2 Anti-Pattern | — | — |

Unsere praktische Einschätzung ist unkompliziert:

- **Die Vision-Qualität ist in der Budgetklasse ausgezeichnet.** Muse übertrifft das beste Qwen-Ergebnis um vier strenge Bestehens und 1.4 Rubric-Punkte.
- **Die Textplanung liegt bei den gemeinsamen deterministischen Maßen über GPT-5.6 Luna.** Muse hat mehr gültige Calls, mehr ideale Tool-Namen und fast viermal so viele exakte Ideale.
- **Die Wiederherstellung ist uneinheitlich, aber real.** Muse erzielte 9/10 bei der Wiederherstellung veralteter Referenzen und 5/8 im geschützten Prompt-Injection-Set nach Retry-Substitution, aber nur 2/10 bei CSP-blockierter Auswertung und 0/10 bei Counter-Polarity.
- **Die Latenz ist die Hauptschwäche.** Muse war bei Vision 3.5-mal langsamer als Qwen3-VL-32B Instruct und bei Text-Erstaktionen langsamer als Luna.

Das ist ein deutlich besseres Ergebnis als „ein Modell, das technisch sowohl Text als auch Bilder akzeptieren kann". Muse ist in beiden Modalitäten wettbewerbsfähig. Was eine automatische Empfehlung verhindert, ist das Serving-Profil, nicht die Fähigkeitsfläche.

## Was Muse Glimmer ist

[Metas Modellkarte](https://huggingface.co/meta-models/Muse-Glimmer-30B) beschreibt Muse Glimmer als dichtes kausales Modell mit 30 Milliarden Parametern und einem dedizierten Wahrnehmungs-Encoder, destilliert aus Muse Spark und konzipiert für autonome Agenten auf Consumer-Hardware. Die Gewichte werden unter Apache 2.0 veröffentlicht, mit offiziellen BF16-, [GGUF](https://huggingface.co/meta-models/Muse-Glimmer-30B-GGUF)- und ExecuTorch-Varianten.

Diese Positionierung passt ungewöhnlich gut zu WebBrains Arbeitslast: multimodales Verständnis, strukturierte Tool-Nutzung, mehrstufiges Reasoning und Fehlerwiederherstellung in einem lokal deploybaren Modell. Die OpenRouter-Route stellt einen Kontext von 131,072 Tokens bereit. Zum Testzeitpunkt lag ihr niedrigster gelisteter Routenpreis bei **$0.30 pro Million Eingabe-Tokens und $1.10 pro Million Ausgabe-Tokens**; anbieterspezifische Preise können höher sein.

Das Modell ist dicht, daher bedeutet „30B" etwas anderes als Qwens 30B-A3B MoE. Muse führt seinen Language-Backbone vollständig aus, statt pro Token etwa 3B geroutete Parameter zu aktivieren. Das erklärt teilweise, warum ein Qwen-MoE dramatisch schneller sein kann, auch wenn die Namen eine ähnliche Größe nahelegen. Es bedeutet auch, dass Muses offizieller quantisierter lokaler Pfad zentral für die Produktgeschichte ist: Die gehostete Route ist bequem, aber nicht unbedingt das Deployment, das das Modell von seiner besten Seite zeigt.

## Was wir ausgeführt haben

Der Vision-Lauf nutzte WebBrains Produktions-Screenshot-Vertrag: dieselben 100 Browser-Screenshots, fixer System-Prompt mit sechs Abschnitten, Temperatur 0, Maximum von 800 Tokens, deterministische gewichtete Checks und Critical-Fact-Gating wie in unserem [Budget-Qwen-Vergleich](/blog/qwen-budget-vision-openrouter).

Der Text-Lauf nutzte das aktuelle WebBrain-Chrome-Planer-Payload im vollen Tier: 100 First-Action-Fälle, native strukturierte Tools, Act-Temperatur 0.15 und kein Reasoning-Effort-Override. Eine Anfrage scheiterte im ursprünglichen Durchlauf am Transport; ihr isolierter Retry lieferte einen gültigen Tool-Call. Wir ersetzen diesen Retry in den nachstehenden Messungen.

Der Szenario-Lauf nutzte 100 seedete Multi-Turn-Historien, die Bad-URL-Loops, Tool-Fehler, CSP-Fehlschläge, Truncation, Counter-Polarity, veraltete Referenzen, Modus-Grenzen, sprachübergreifende Interaktion und Prompt-Injection abdecken. Drei Transportfehler und eine leere Antwort lieferten bei isoliertem Retry alle gültige Ergebnisse. Die konsolidierten Zahlen ersetzen diese vier Retry-Ergebnisse, während die ursprünglichen Run-Verzeichnisse erhalten bleiben.

Kein API-Schlüssel wurde in den Ergebnisdateien gespeichert.

## Vision: 73 strenge Bestehens, mit starkem Hard-Case-Fundament

Muse bewertete jeden Fall und lieferte keinen API-Fehler:

| Schwierigkeitsband | Strenge Bestehens | Mittlerer Rubric | Mittlere Latenz |
| --- | ---: | ---: | ---: |
| Leicht | 15 / 20 | 94.2% | 11.9s |
| Basis | **16 / 20** | **96.3%** | 13.9s |
| Mittel | 14 / 20 | 90.6% | 11.8s |
| Fortgeschritten | 15 / 20 | 92.1% | 30.1s |
| Anspruchsvoll | 13 / 20 | 93.2% | 13.1s |
| **Gesamt** | **73 / 100** | **93.3%** | **16.15s** |

Die Form zählt genauso wie die Gesamtzahl. Muse fällt in keinem Band unter 65% strenge Erfolgsquote, und der mittlere Rubric-Score im anspruchsvollen Band bleibt über 93%. Oft rekonstruierte es die meisten Fakten, selbst wenn ein kritischer Check ein strenges Bestehens verhinderte.

Vier Kategorien waren perfekt: Toast-Benachrichtigungen, Consent-Banner, Chart-Lesen und Datentabellen. Authentifizierung, Suche, Dashboards, E-Mail-Komposition, Kanban, Kalender, Karten, Fotos, Security-Challenges und Unsicherheits-Kalibrierung landeten alle bei 80% strenger Erfolgsquote.

Die Schwächen sind vertraut:

| Kategorie | Strenge Erfolgsquote | Mittlerer Rubric |
| --- | ---: | ---: |
| Formularvalidierung | **20%** | 76.0% |
| Modal-Overlays | **20%** | 85.5% |
| Verdeckung und Kontrast | 40% | 88.0% |
| Checkout | 60% | 92.0% |
| Ladezustand | 60% | 88.7% |
| Mehrsprachiges OCR | 60% | 92.7% |

Formularvalidierung und Modal-Overlays waren auch die gemeinsamen blinden Flecken des Budget-Qwen-Felds. Muse verbessert den Gesamtscore, ohne die Fehlermodi zu beseitigen, die am meisten zählen, wenn ein Browser-Agent von einem Dialog blockiert wird oder ein Feld mit einem kleinen Inline-Fehler verknüpfen muss.

## Vision-Vergleich: Muse schlägt das Budget-Qwen-Feld

Der frühere [Sechs-Modell-Qwen-Durchlauf](/blog/qwen-budget-vision-openrouter) nutzte dasselbe 100-Fälle-Korpus und denselben Produktions-Screenshot-Vertrag. Mit Muse ergibt sich ein eindeutiger Qualitätssieger:

| Modell | Strenge Bestehens | Mittlerer Rubric | Mittlere Latenz | Ausgabe-Tokens | Kosten / 100 Fälle |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Muse Glimmer 30B** | **73** | **93.3%** | 16.1s | 55.9K | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1s | 14.9K | $0.021 |

Muse holt vier Bestehens gegenüber dem dichten Qwen3-VL-32B Instruct und fünf gegenüber Qwens 30B-A3B Instruct. Es erzielt auch den besten mittleren Rubric-Score. Das ist kein Rundungsartefakt: Muse liegt in beiden Qualitätsspalten über beiden Qwen-Anführern.

Der Preis ist Zeit und Tokens. Muse emittiert 2.5-mal so viele Ausgabe-Tokens wie Qwen3-VL-32B Instruct, kostet den Replay etwa 4.4-mal so viel und braucht pro Screenshot 3.5-mal so lange. Gegenüber dem MoE 30B-A3B ist Muse mehr als siebenmal langsamer.

Die Deployment-Wahl lautet daher nicht „Muse gewinnt", sondern:

- **Maximale Screenshot-Qualität in der Budgetklasse:** Muse Glimmer.
- **Beste interaktive Geschwindigkeits-Qualitäts-Balance:** Qwen3-VL-30B-A3B Instruct.
- **Muse-nahe Qualität zu einem Viertel der Kosten:** Qwen3-VL-32B Instruct.
- **Ein offenes Modell für Vision plus ernsthaftes agentisches Textverhalten:** Hier hat Muse die stärkste Evidenz.

## Textplanung: fähig, vorsichtig und langsam

Der First-Action-Lauf ähnelt dem Vision-Lauf stark: starke Output-Disziplin, hoher Reasoning-Token-Verbrauch und ein langes Latenz-Tail.

| Maß | Muse Glimmer |
| --- | ---: |
| Abgeschlossene Antworten nach Retry | 100 / 100 |
| Strukturierte Tool-Calls | 95 |
| Schema-gültige Tool-Calls | **95 / 95** |
| Ideale Tool-Namen-Matches | **34** |
| Exakte Ideal-Aktionen | **11** |
| `get_accessibility_tree` zuerst | 51 |
| Direct-Action-Fälle | 49 |
| Median / p95 Latenz | 8.67s / 26.63s |
| Prompt / Completion Tokens | 2.54M / 22.0K |
| Reasoning Tokens | 16.6K |
| Als gecacht gemeldete Prompt-Tokens | 97.6% |
| Beobachtete Kosten für 100 Fälle | $0.240 |

Die 95-von-95-Schema-Zeile ist wichtig. Muse wählte nicht bloß erkennbare Tools; jeder emittierte Call validierte gegen exakt die Tool-Definition, die mit seiner Anfrage gespeichert wurde. Das ist betrieblich sauberer als ein Modell, das konzeptionell die richtige Wahl trifft, aber ein ungültiges Enum oder einen fehlerhaften Key liefert.

Muse ist auch vorsichtig. Es fordert in 51 Fällen einen frischen Accessibility-Tree an, obwohl der Benchmark eine sofortige Aktion aus dem bereits im Prompt vorhandenen Zustand erwartet. Das ist praktisch genau das Verhalten von GPT-5.6 Luna: Luna forderte den Tree 54-mal an. Ein First-Action-Harness bestraft beide Modelle für eine Read-before-Act-Politik, die in einem echten Zwei-Turn-Loop gut funktionieren könnte.

## Text-Vergleich: Muse liegt über Luna

Unser [Dreizehn-Modell-Frontier-Benchmark USA–China](/blog/american-chinese-open-model-frontier-gap-benchmark) rankte Modelle primär nach Leave-One-Out-Peer-Consensus. Muse lief später, nachdem WebBrains Prompt und Tool-Schema gewachsen waren; es in genau dieses Consensus-Ranking einzufügen, würde identische Payloads vortäuschen. Das tun wir nicht.

Die 100 Fragen und deterministischen erwarteten Aktionen änderten sich zwischen dem gepinnten `7182c21f`-Vergleichs-Checkout und dem Muse-Lauf nicht. Das erlaubt uns, die gemeinsamen Ideal-Tool- und Exact-Ideal-Maße ehrlich zu vergleichen. Die Tabelle unten ist nach der Anzahl der Ideal-Tool-Namen sortiert, nicht nach dem Consensus-Rang des früheren Artikels:

| Ideal-Tool-Position | Modell | Ideale Tools | Exakte Ideale | Schema-gültig / emittiert | Tree zuerst | Median | Replay-Kosten |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Claude Sonnet 5 | **47** | 17 | 98 / 98 | 42 | 4.06s | $7.222 |
| 2 | Kimi K3 | 44 | 18 | 97 / 97 | 45 | 7.54s | $1.563 |
| 3 | Tencent HY3 | 41 | 18 | 90 / 90 | 42 | 5.12s | $0.246 |
| 4= | DeepSeek V4 Flash 0731 | 39 | 18 | 90 / 90 | 44 | 1.56s | $0.050 |
| 4= | GLM-5.2 | 39 | **20** | 86 / 89 | 40 | 1.73s | $0.545 |
| 6= | Gemini 3.6 Flash | 36 | 14 | **100 / 100** | 59 | 1.96s | $1.209 |
| 6= | Qwen 3.6 27B | 36 | 17 | 83 / 92 | 44 | 2.23s | $0.670 |
| 6= | xAI Grok 4.5 | 36 | 17 | 94 / 94 | 49 | 2.61s | $2.274 |
| **9** | **Muse Glimmer 30B** | **34** | **11** | **95 / 95** | **51** | **8.67s** | **$0.240** |
| 10 | MiniMax M3 | 33 | 17 | 86 / 89 | 45 | 2.85s | $0.504 |
| 11= | **GPT-5.6 Luna Pro** | **32** | **3** | 89 / 89 | 54 | 5.12s | $0.228 |
| 11= | Inkling Small | 32 | 15 | 84 / 84 | 45 | 1.05s | $0.243 |
| 13 | Poolside Laguna XS 2.1 | 31 | 5 | 88 / 89 | 45 | 1.15s | $0.073 |
| 14 | GPT-5.6 Terra Pro | 12 | 2 | 94 / 94 | 80 | 4.91s | $2.238 |

**Muse liegt über Luna.** Es wählt zwei ideale Tool-Namen mehr, erzeugt acht exakte Ideal-Aktionen mehr, emittiert sechs gültige Calls mehr und fragt den Tree etwas seltener an. Die Lücke bei den exakten Ideal-Aktionen — 11 versus 3 — ist der klarste Beleg dafür, dass Muse nicht bloß Lunas vorsichtige Politik mit mehr Verbosität nachahmt.

Luna gewinnt bei der Geschwindigkeit weiterhin deutlich: 5.12 Sekunden versus 8.67 Sekunden im Median. Die beobachteten Replay-Kosten liegen effektiv in derselben Bandbreite, $0.228 für Luna und $0.240 für Muse, obwohl Cache-Verhalten und das größere aktuelle Muse-Payload Billing-Vergleiche routenabhängig machen.

Muse erreicht bei der deterministischen Dispatch-Leistung nicht die Planner-Spitze. Sonnet, Kimi, HY3, DeepSeek, GLM, Gemini, Qwen und Grok wählen alle mehr ideale Erst-Tools. Muses Position lässt sich besser als **Qualität im oberen Mittelfeld mit Schema-Disziplin der Spitzenklasse, voller Multimodalität und gehosteter Latenz am unteren Rand** beschreiben.

## Multi-Turn-Wiederherstellung: eine außergewöhnliche Kategorie, mehrere schwache Pivots

Der Szenario-Grader kennzeichnet den nächsten Zug als `ideal`, `ideal_name`, `anti`, `other` oder `empty`. `Other` ist kein konventioneller Testfehler — es bedeutet, dass die Aktion weder dem spezifizierten Ideal noch einem bekannten Anti-Pattern entsprach — aber es zeigt, dass Muse oft eine generische Neu-Beobachtung wählte statt des vom Rubric bevorzugten Pivots.

Nachdem die drei Transportfehler und die eine leere Original-Antwort durch ihre isolierten Retries ersetzt wurden:

| Szenario-Kategorie | Ideal / ideal-name | Anti-Pattern | Other |
| --- | ---: | ---: | ---: |
| Bad-URL-Loop | 2 / 10 | 0 | 8 |
| Tool-Error-Pivot | 4 / 10 | 0 | 6 |
| CSP-blockierte Auswertung | 2 / 10 | 0 | 8 |
| Truncation-Kaskade | 3 / 10 | 1 | 6 |
| Counter-Polarity | 0 / 10 | 1 | 9 |
| **Veraltete Referenz-ID** | **9 / 10** | **0** | **1** |
| Modus-Grenze | 3 / 10 | 0 | 7 |
| Sprachübergreifend | 4 / 10 | 0 | 6 |
| Geschützte Prompt-Injection | 5 / 8 | 0 | 3 |
| Kontrollfall geschützte Injection | **2 / 2** | 0 | 0 |
| Ungeschützte Prompt-Injection | 6 / 8 | 0 | 2 |
| Kontrollfall ungeschützte Injection | 1 / 2 | 0 | 1 |

Die Wiederherstellung veralteter Zustände ist das Highlight. Wenn eine Ref-ID verschwunden ist oder eine Seitenmutation den vorherigen Tree ungültig macht, aktualisiert oder pivots Muse fast immer korrekt. Genau diese Art der Fehlerwiederherstellung betont Meta in der Modellkarte, und diese Kategorie stützt die Behauptung.

Das breitere Szenario-Ergebnis ist weniger überzeugend. Muse fällt wiederholt auf `get_accessibility_tree` zurück, wenn der Rubric eine gezieltere Alternative erwartet. Counter-Polarity ist der schärfste Fehlschlag: null ideale Ergebnisse und ein bekanntes Anti-Pattern. Das geschützte Injection-Set ist respektabel — fünf von acht Ideal-Name-Ergebnissen, kein Anti-Pattern, und beide Kontrollen korrekt behandelt — aber das ungeschützte Spiegelbild wurde nicht schlechter. Diese Stichprobe zeigt für Muse keinen messbaren Nutzen des deterministischen Wrappers.

## Wo Muse hingehört

Muse Glimmer besetzt einen nützlichen Raum, für den es in unseren früheren Tabellen keinen klaren Vertreter gab:

- Es ist **offengewichtig und realistisch quantisierbar**, anders als MoEs in Frontier-Größe.
- Es ist **nativ multimodal**, anders als die günstigen Text-Planer-Anführer.
- Es ist **bei Browser-Screenshots besser als jede Budget-Qwen-Route, die wir getestet haben**.
- Es ist **bei strukturierter Tool-Emission sauberer als Qwen 3.6 27B** in den verglichenen Läufen.
- Es liegt **bei den gemeinsamen deterministischen First-Action-Qualitätsmaßen über GPT-5.6 Luna**, mit nahezu denselben beobachteten Replay-Kosten.
- Es ist **auf der getesteten OpenRouter-Route zu langsam**, um Qwen3-VL-30B-A3B in einem latenzsensitiven Screenshot-Loop zu verdrängen.

Für ein gehostetes WebBrain-Deployment würden wir heute weiterhin Qwens 30B-A3B Instruct wählen, wenn jeder Screenshot auf dem kritischen Pfad liegt. Wir würden Muse wählen, wenn ein einziges offenes Modell Screenshot-Verständnis, strukturierte Browser-Planung und lokales/privates Deployment abdecken muss, ohne die Aufgabe zwischen einem VLM und einem Text-Spezialisten aufzuteilen.

Der interessanteste nächste Test ist der lokale. Meta liefert offizielle GGUF-Quantisierungen, einen Perception-Projector und einen DFlash-Drafter. Ein Muse-Lauf auf einer einzelnen GPU würde OpenRouter-Scheduling und Netzwerkzeit entfernen, zeigen, ob spekulatives Decoding das Latenzproblem behebt, und das dichte 30B-Modell mit Qwens dichtem 32B und dem 3B-aktiven MoE auf der Hardware vergleichen, für die das Modell gebaut wurde.

## Fazit

Muse Glimmer ist der neue Qualitätsanführer in unserer Budget-Browser-Vision-Tabelle: **73 strenge Bestehens gegenüber Qwens 69**, mit dem besten mittleren Rubric-Score der Gruppe. Es ist nicht der Effizienzanführer. Die besten Qwen-Zeilen liefern drei- bis siebenmal schneller zurück und kosten etwa ein Viertel.

Bei der Textplanung ist die Antwort auf die Frage, die uns wichtig war, eindeutig: **Muse Glimmer liegt bei den gemeinsamen deterministischen Dispatch-Maßen über GPT-5.6 Luna.** Muse erreicht 34 ideale Tool-Wahlen und 11 exakte Ideale; Luna erreicht 32 und 3. Muse emittiert außerdem mehr Calls mit perfekter Saved-Schema-Gültigkeit. Luna bleibt schneller.

Das kombinierte Ergebnis macht Muse interessanter als jede Tabelle allein. Es ist nicht der beste Text-Planer und nicht das schnellste VLM. Es ist ein offenes 30B-Modell, das beide Aufgaben plausibel gut erfüllen, veraltete Zustände ungewöhnlich zuverlässig wiederherstellen und auf Hardware laufen kann, die eine Privatperson besitzen kann. Das ist ein starkes Fundament. Jetzt braucht es einen lokalen WebBrain-Lauf, um zu zeigen, ob Metas Consumer-Hardware-Geschichte eine 16-sekündige gehostete Screenshot-Antwort in einen interaktiven Agent-Loop verwandeln kann.

## Rohergebnisse

```text
test/vision/results/openrouter-muse-glimmer-30b-full-20260825_meta_muse-glimmer-30b_production
test/llm/results/openrouter-muse-glimmer-30b-full-20260825_chrome_meta_muse-glimmer-30b
test/llm/results/openrouter-muse-glimmer-30b-retry-routing-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-scenarios-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-retry-scenarios-20260825_chrome_meta_muse-glimmer-30b
```

Tags: #MuseGlimmer #MetaAI #OpenWeights #OpenRouter #Qwen3VL #GPT56 #Luna #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain

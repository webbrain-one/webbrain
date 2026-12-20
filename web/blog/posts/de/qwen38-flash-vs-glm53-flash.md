---
title: >
  Qwen3.8 Flash vs GLM-5.3 Flash: Das Budget-Multimodal-Segment wurde gerade komplett neu gemischt
slug: qwen38-flash-vs-glm53-flash
sortOrder: -270
date: 2026-08-27
readTime: 9 min read
description: >
  Wir haben Qwen3.8 Flash und GLM-5.3 Flash in 400 WebBrain-Browser-Agent-Fällen getestet. Beide sind riesige multimodale MoEs mit kleinen aktiven Pfaden, Millionen-Token-Kontext und nahezu identischen Listenpreisen. Qwen gewinnt bei Vision; GLM gewinnt bei den Kosten – solange der vorübergehende Launch-Rabatt gilt.
excerpt: >
  Qwen3.8 Flash erreicht 79 streng bewertete Vision-Erfolge und einen Planer-Median von 2.55 Sekunden. GLM-5.3 Flash landet bei 76 Vision-Erfolgen, folgt häufiger der kanonischen ersten Route und kostet nur dann die Hälfte, solange seine 50%-Launch-Aktion läuft.
titleTag: >
  Qwen3.8 Flash vs GLM-5.3 Flash Browser-Benchmark - WebBrain-Blog
ogTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: 400 Browser-Agent-Tests
ogDescription: >
  Zwei neue multimodale MoEs, 400 WebBrain-Fälle, null finale Fehler. Qwen gewinnt bei Vision-Qualität und Textgeschwindigkeit; GLM gewinnt bei Aktionspreis und Vision-Latenz.
twitterTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: Das Budget-Segment wurde gerade neu gemischt
twitterDescription: >
  Qwen: 79/100 Vision und 2.55s Planer-Median. GLM: 76/100 Vision und ein vorübergehender 50%-Preisvorteil. Architektur, Preise und vollständige WebBrain-Ergebnisse.
keywords:
  - Qwen3.8 Flash
  - GLM-5.3 Flash
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - cheap AI API
  - WebBrain
tags:
  - Qwen 3.8 Flash
  - GLM-5.3 Flash
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Zwei Releases, die innerhalb von Stunden eintrafen, ließen die alte Budget-Multimodal-Shortlist uralt aussehen.** Qwen3.8 Flash und GLM-5.3 Flash sind keine winzigen Modelle. Es sind enorme sparse Systeme, die für jedes Token nur einen kleinen Bruchteil ihrer Gewichte ausführen, Text, Bilder und Video akzeptieren und Kontextfenster von rund einer Million Token bereitstellen. Auf OpenRouter sind ihre regulären Token-Preise nahezu identisch. Wir schickten beide durch WebBrains Suite mit 100 Text-Planner-Fällen und die Produktions-Vision-Suite mit 100 Fällen: **400 finale Fall-Ergebnisse, null Fehler**. Qwen gewann bei Vision-Qualität und Textgeschwindigkeit. GLM folgte unserem kanonischen First-Action-Hinweis häufiger, antwortete bei Screenshots schneller und war nur günstiger, weil sein Launch-Preis vorübergehend halbiert ist.
---

## Das kurze Urteil

Beide sind glaubwürdige Ein-Modell-Backends für einen Browser-Agenten. Keines benimmt sich wie ein Ramsch-Checkpoint.

| Modell | Text-Planer | Browser-Vision | Bestes Argument dafür |
| --- | --- | --- | --- |
| **Qwen3.8 Flash** | 97 Tool-Calls + 3 terminale Prosa-Antworten; 2.55s Median | **79 streng bewertete Erfolge**, **94.8%** mittlerer Rubric | Bessere Vision insgesamt und deutlich schnellere Text-Planung |
| **GLM-5.3 Flash** | **100 Tool-Calls**; mehr kanonische erste Routen | 76 streng bewertete Erfolge, 93.8% mittlerer Rubric; **5.49s Median** | Schnellere Screenshots und außergewöhnlicher Aktionspreis |

Das entscheidende Wort beim Thema Preise ist **Aktionspreis**. Am 27. August 2026 listete [OpenRouter GLM-5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) für **$0.075 pro Million Input-Token und $0.25 pro Million Output-Token**. Das ist ein vorübergehender Rabatt von 50%, geplant bis zum 9. September 2026. Der eigentliche Listenpreis beträgt $0.15/$0.50, fast identisch mit [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash) für $0.16/$0.47.

GLM ist also nicht grundsätzlich ein Modell zum halben Preis neben Qwen. Es ist ein gleich teuer kalkuliertes Modell, das gerade einen halbierten Launch-Aufkleber trägt.

## Zwei verschiedene Wege, ein Riesenmodell günstig zu machen

„Flash" stand früher für einen kleinen dichten Checkpoint oder einen aggressiv destillierten Ableger. Diese beiden Releases wählen einen interessanteren Weg: einen großen Kapazitätspool behalten und dann die aktive Berechnung pro Token deutlich verkleinern.

| Modell | Spracharchitektur (offengelegt) | Aktiv pro Token | Layer | Long-Context-Design | OpenRouter-Kontext |
| --- | --- | ---: | ---: | --- | ---: |
| Qwen3.8 Flash | 125B-Hauptmodell, plus 51B N-Gramm-Embeddings und ein 4B-Multi-Token-Prediction-Head | **6B** | 48 | Gated DeltaNet + Qwen Sparse Attention | 1,000,000 |
| GLM-5.3 Flash | 320B sparse MoE | **18B** | 45 | lineare Attention + sparse Attention + IndexPool | 1,310,720 beworben; Provider-Route endet knapp bei 1M |

Diese Gesamtzahlen brauchen Einordnung. „6B aktiv" bedeutet nicht, dass Qwen ein 6B-Download ist, und „18B aktiv" macht GLM nicht zu einem Consumer-großen 18B-Checkpoint. Die Gewichte sind weiterhin groß. Klein wird der **Hot Path**: die Parameter und die Attention-Arbeit, die bei der Erzeugung jedes Tokens berührt werden. Das macht gehostete Inferenz günstig, und das macht unkonventionelle lokale Deployments interessant — kalte Kapazität auslagern, während der aktive Pfad schnell bleibt.

### Qwen: 6B aktiv, mit aus dem Hot Path ausgelagertem Gedächtnis

Die Produktions-Route `qwen/qwen3.8-flash` basiert auf dem offenen Release [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next), mit Produktionsfunktionen wie einem 1M-Standardkontext und eingebauten Tools. Qwen nennt Flash-Next eine frühe Vorschau der Architektur hinter Qwen4.

Ihre 48 Layer wiederholen ein 3:1-Muster: drei Gated-DeltaNet-Layer, gefolgt von einem Qwen-Sparse-Attention-Layer, mit MoE-Blöcken nach beiden. DeltaNet komprimiert die laufende Historie in einen State fester Größe; sparse Attention ruft periodisch präzise Informationen aus dem breiteren Kontext ab. Pro Token aktivieren nur 6B der 125B-Parameter des Hauptmodells.

Die ungewöhnlichere Idee ist die zusätzliche **N-Gramm-Embedding-Tabelle mit 51B Parametern**. Qwen speichert nützliche Kurzphrase-Muster in einer großen Lookup-Struktur, die günstig zu indexieren und leichter auszulagern ist als normale Transformer-Berechnung. Die Kapazität wächst, ohne bei jedem Token jeden Parameter durch den Beschleuniger zu zwingen. Das ist kein kleines Modell. Es ist ein großes Modell, das so entworfen ist, dass der Großteil seiner Größe rechnerisch ruhig bleibt.

### GLM: ein größerer aktiver Pfad, aber nur halb so viele Layer wie sein Vorfahre

[GLM-5.3 Flash](https://huggingface.co/zai-org/GLM-5.3-Flash) ist das erste nativ multimodale Modell der GLM-5-Familie. Es hat 320B Gesamt-Parameter, 18B aktiv pro Token und 45 Layer. Z.ai vergleicht das mit GLM-4.5s 355B gesamt, 32B aktiv und 92 Layern: ähnliche gespeicherte Kapazität, fast die Hälfte der aktiven Parameter und etwa die halbe Tiefe.

GLM mischt ebenfalls lineare und sparse Attention. Lineare Attention hält den lokalen State günstig; sparse Attention greift zurück auf den globalen Kontext. IndexPool reduziert Speicher und Latenz des sparse Indexers selbst, indem dessen Keys gepoolt werden, während Manifold-Constrained Hyper-Connections den Residual-Pfad verbreitern, ohne die üblichen Skalierungskosten zu zahlen. [Z.ai berichtet](https://z.ai/blog/glm-5.3-flash) von 3× weniger Attention-Compute und einem 4.4× kleineren durchschnittlichen KV-Cache als das volle GLM-5.3.

Beide Architekturen landen beim selben Produktversprechen: genug Gesamtkapazität für modernes Coding, Agent- und visuelle Arbeit behalten, aber keine Dense-Modell-Preise mehr zahlen, um sie zu nutzen.

## OpenRouter-Preise: nach dem Sale nahezu gleich

OpenRouter-Preise pro Million Token am 27. August:

| Modell | Input jetzt | Output jetzt | Cache-Read jetzt | Normaler/Listen-Input | Normaler/Listen-Output |
| --- | ---: | ---: | ---: | ---: | ---: |
| `z-ai/glm-5.3-flash` | **$0.075** | **$0.25** | $0.015 | $0.15 | $0.50 |
| `qwen/qwen3.8-flash` | $0.16 | $0.47 | $0.016 | $0.16 | $0.47 |

Zum Listenpreis ist GLM-Input sechs Prozent günstiger und Output sechs Prozent teurer. Für die meisten realen Workloads ist das dieselbe Preisklasse. Die aktuelle Zwei-zu-eins-Lücke ist eine Launch-Aktion, kein architektonisches Gesetz; Budget-Entscheidungen, die aus der Rabatt-Spalte getroffen werden, sollten ein Ablaufdatum enthalten.

Unsere Läufe zeigen auch, warum Listenpreise nicht die ganze Rechnung sind. Beide Text-Läufe meldeten mehr als 2.4M gecachte Prompt-Tokens, weil sich der WebBrain-System-Prompt und die Tool-Schemas wiederholen. Qwen gab weniger Completion-Tokens im Text-Planer aus, während die beiden Vision-Läufe fast exakt gleich viele ausgaben. Die genaue Workload-Mischung entscheidet, welcher der nahezu identischen Listenpreise günstiger ist.

## Was wir getestet haben

Beide Modell-IDs wurden am 27. August 2026 über dasselbe OpenRouter-Konto bedient.

Der **reguläre LLM-Lauf** nutzte WebBrains 100-Fall-Chrome-First-Action-Korpus auf Full-Tier: aktuelle Act/Ask-Prompts, native OpenAI-kompatible Tool-Schemas, Temperatur 0.15 und kein Reasoning-Effort-Override. Er erfasst eine Antwort und führt das Tool nicht aus. Der kanonische `idealFirstToolCall` ist ein deterministischer Routing-Hinweis, keine vollständige End-to-End-Erfolgsnote; ein Modell, das vor dem Klick sicher den Accessibility-Baum liest, kann den Hinweis verfehlen und die Live-Aufgabe trotzdem korrekt abschließen.

Der **Vision-Lauf** nutzte WebBrains 100 Browser-Screenshots und den exakten Produktions-Vision-Vertrag: den ausgelieferten Prompt mit sechs Abschnitten, Temperatur 0, Maximum 800 Token, gewichtete Faktenprüfungen und Critical-Fact-Gating. Ein streng bewerteter Erfolg verlangt sowohl genug gewichtete Evidenz als auch jeden kritischen Fakt.

Zwei Qwen-Text-Requests und zwei Qwen-Vision-Requests liefen in temporäre Upstream-429-Rate-Limits. Alle vier gelangen beim Wiederholungsversuch. Jede finale Fall-Datei ist vollständig, und kein API-Key wurde in den Ergebnissen gespeichert.

Die separate 100-Fall-Multi-Turn-Recovery-Suite haben wir in diesem Durchlauf nicht einbezogen.

## Vision: Qwen gewinnt mit drei, GLM gewinnt die Uhr

| Modell | Streng bewertete Erfolge | Mittlerer Rubric | Median | p95 | Output-Tokens | Beobachtete Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.041 |
| **GLM-5.3 Flash** | 76 / 100 | 93.8% | **5.49s** | **8.92s** | 45.1K | **$0.021 Aktion** / ~$0.042 Liste |

Qwens Führung bei der Qualität ist real, aber knapp: drei streng bewertete Erfolge und knapp ein Rubric-Punkt. GLMs Führung bei der Latenz ist größer. Bei Screenshots antwortete es im Median etwa drei Sekunden früher und hielt sein p95 unter Qwens Median plus einer halben Sekunde.

Die Schwierigkeitskurve zeigt, woher der Drei-Erfolge-Unterschied kommt:

| Schwierigkeitsband | Qwen3.8 Flash | GLM-5.3 Flash |
| --- | ---: | ---: |
| Leicht | 70% | **80%** |
| Basis | **85%** | 70% |
| Mittel | 85% | 85% |
| Fortgeschritten | 80% | 80% |
| Anspruchsvoll | **75%** | 65% |

Qwen ist am schweren Ende stärker und bei Authentifizierungs-Screens dramatisch besser: 5/5 streng bewertete Erfolge gegen GLMs 2/5. GLM gewinnt Foto-Verständnis 5/5 zu 4/5, mehrsprachiges OCR 3/5 zu 2/5 und Suchergebnisse 5/5 zu 4/5.

Die Überschneidung ist aufschlussreich. Beide bestehen 72 Fälle. Nur Qwen besteht sieben; nur GLM besteht vier; beide scheitern bei 17. Die gemeinsamen blinden Flecken sind dieselben, die mehrere Modell-Generationen überlebt haben: **beide erzielen 0/5 bei Modal-Overlays und 1/5 bei Formularvalidierung**. Mehr Parameter und neuere Attention beheben nicht automatisch einen kleinen Inline-Fehler, der dem falschen Feld zugeordnet ist, oder einen Dialog, dessen Blocker präzise beschrieben werden muss.

## Text-Planung: Qwen ist schneller, GLM folgt dem Hinweis häufiger

| Modell | Tool-Calls | Idealer Name oder terminale Antwort | Exakt ideal | Baum zuerst | Median | p95 | Beobachtete Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **GLM-5.3 Flash** | **100** | **41** | **13** | 48 | 7.24s | 16.49s | **$0.045 Aktion** / ~$0.089 Liste |
| **Qwen3.8 Flash** | 97 + 3 terminale Prosa | 36 | 12 | 54 | **2.55s** | **11.54s** | $0.057 |

Qwens drei Prosa-Antworten waren Wissensfragen, bei denen die erwartete terminale Aktion `done` war; zählt man sie als akzeptable terminale Antworten, kommt es auf 36 Ergebnisse mit idealem Namen oder terminalem Abschluss. GLM gibt in jedem Fall ein strukturiertes Tool aus und erreicht 41 kanonische Tool-Namen.

Die niedrigen Exakt-Gesamtwerte brauchen dieselbe Vorsicht wie jeder First-Action-Artikel, den wir veröffentlichen. Viele Fehler sind harmlose Argument-Unterschiede wie ein angehängter Slash, ein explizites Read-Limit oder gleichwertige URL-Kodierung. Wichtiger ist: Beide Modelle wählen oft `get_accessibility_tree`, wo der deterministische Hinweis einen sofortigen Klick erwartet. GLM tut das 48-mal und Qwen 54-mal. In einer Live-Browser-Schleife ist Lesen vor Handeln häufig klug; dieses Harness misst Dispatch-Konformität, nicht finale Aufgabenerledigung.

Die sauberere betriebliche Unterscheidung ist Tempo. Qwens Median von 2.55 Sekunden ist ausgezeichnet für ein multimodales Modell mit 6B aktiven Parametern, das den kompletten WebBrain-Prompt und Tool-Satz trägt. GLM ist bei Text mehr als doppelt so langsam, obwohl es auf der von uns getesteten Screenshot-Route deutlich schneller ist. Provider-Scheduling, Vision-Vorverarbeitung, Cache-Verhalten und Modellarchitektur tragen alle bei; „Flash" ist keine universelle Latenzklasse.

## Die alte Budget-Qwen-Shortlist ist veraltet

Vor fünf Tagen endete unser [Vergleich von sechs Qwen-Budget-Modellen](/blog/qwen-budget-vision-openrouter) mit Qwen3-VL-32B Instruct bei 69 streng bewerteten Erfolgen und Qwen3-VL-30B-A3B Instruct bei 68. Das waren gute Ergebnisse. Sie sind bereits von zwei Generalisten-Modellen überholt worden, die zusätzlich ernstzunehmende Text-Planung, Millionen-Token-Kontext, Bild-Input und Video-Input beherrschen.

| Modell | Vision-Erfolge | Mittlerer Rubric | Mittlere Latenz | Kosten / 100 Vision-Fälle |
| --- | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79** | **94.8%** | 8.8s | $0.041 |
| **GLM-5.3 Flash** | 76 | 93.8% | 5.9s | **$0.021 Aktion** / ~$0.042 Liste |
| Muse Glimmer 30B | 73 | 93.3% | 16.1s | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | $0.022 |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | $0.024 |

Zum aktuellen Aktionspreis von GLM ist das neuere 320B-A18B-Modell **pro Token günstiger als jede Qwen-Route in dieser alten Budget-Tabelle** und übertrifft deren besten streng bewerteten Score um sieben. Qwen3.8 Flash kostet pro 100 Screenshots etwa zwei Cent mehr als die alten Instruct-Spezialisten, kauft aber zehn zusätzliche Erfolge gegenüber dem 32B-Spitzenreiter und ersetzt eine reine Vision-Kaufentscheidung durch einen modernen multimodalen Generalisten.

Es gibt keinen guten Grund mehr, auf OpenRouter zuerst nach den archaischen Budget-Routen von Qwen3-VL zu greifen. Die Ausnahmen sind eng und messbar: Qwen3-VL-30B-A3B bleibt der Latenz-Sieger bei 2.2 Sekunden, und Qwen3-VL-32B bleibt die absolute Zwei-Cent-Option. Wenn diese letzten Millisekunden oder Cent die bindende Einschränkung sind, behaltet sie. Für ein neues allgemeines Browser-Agent-Deployment bietet die aktuelle Flash-Generation eine größere Fähigkeitsfläche und deutlich bessere Vision, ohne das Budget-Segment zu verlassen.

## Welches soll man verwenden?

- **Bestes einzelnes gehostetes Standardmodell:** Qwen3.8 Flash. Es gewinnt bei streng bewerteter Vision-Qualität, hat die stärkere Untergrenze bei anspruchsvollen Fällen, und sein Text-Planer-Median ist weniger als halb so hoch wie GLMs.
- **Bestes Preis-Leistungs-Verhältnis während der Launch-Aktion:** GLM-5.3 Flash. Es liegt bei der Vision-Qualität leicht zurück, ist aber bei Screenshots schneller, gibt in jedem Planer-Fall ein Tool aus und kostet aktuell die Hälfte des eigentlichen Listenpreises.
- **Beste Wahl nach der Aktion:** behandelt sie beim Token-Preis als nahezu gleich. Wählt Qwen für Vision-Trefferquote und Text-Latenz; wählt GLM für Screenshot-Latenz und etwas bessere Konformität mit der kanonischen ersten Route.
- **Beste aufgeteilte WebBrain-Konfiguration heute:** Qwen ist der schnellere Text-Planer; GLM ist der schnellere Vision-Sub-Call. WebBrain kann diese Rollen getrennt konfigurieren, wenn Latenz wichtiger ist als überall dieselbe Modell-ID zu nutzen.

Die größere Lehre ist architektonisch. Die nützliche Kennzahl für kleine Modelle ist nicht mehr die Zahl im Modellnamen. Qwen trägt weit über hundert Milliarden Parameter im Hauptmodell, während sechs Milliarden aktiviert werden. GLM speichert 320 Milliarden, während achtzehn aktiviert werden. Beide können deutlich leistungsfähiger sein als die 8B- und 30B-Budget-Checkpoints von gestern, ohne dass jedes erzeugte Token das ganze Modell durchlaufen muss.

Das Budget-Segment wurde nicht nur ein bisschen besser. Es wurde deutlich größer, deutlich moderner und — in GLMs vorübergehendem Fall — sogar günstiger.

## Rohergebnisse

```text
test/llm/results/2026-08-27-openrouter-full_chrome_qwen_qwen3.8-flash
test/llm/results/2026-08-27-openrouter-full_chrome_z-ai_glm-5.3-flash
test/vision/results/2026-08-27-openrouter-full_qwen_qwen3.8-flash_production
test/vision/results/2026-08-27-openrouter-full_z-ai_glm-5.3-flash_production
```

Das Benchmark-Harness, die Screenshots, Rubrics und Ergebnis-Dateien liegen in [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) und [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Tags: #Qwen38Flash #GLM53Flash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain

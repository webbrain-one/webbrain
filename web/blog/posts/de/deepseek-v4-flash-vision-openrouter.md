---
title: >
  DeepSeek V4 Flash Vision Exp im Test: ein starker Planer mit experimentellen Augen
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  Wir haben DeepSeek V4 Flash Vision Exp in 200 Browser-Agent-Fällen von WebBrain getestet. Die Textplanung schlägt Qwen3.8 Flash und GLM-5.3 Flash, aber die experimentelle Vision-Route bleibt hinter beiden zurück.
excerpt: >
  DeepSeek V4 Flash Vision Exp liefert unter unseren drei neuen Flash-Modellen das beste Routing der Erstaktion und einen Planer-Median von 2.60 Sekunden. Die Vision-Seite ist schnell, aber nur 68 von 100 Screenshots bestehen die strenge Bewertung.
titleTag: >
  DeepSeek V4 Flash Vision Exp Benchmark auf OpenRouter - WebBrain-Blog
ogTitle: >
  DeepSeek V4 Flash Vision Exp: 200 Tests mit Browser-Agenten
ogDescription: >
  Ein MoE mit 284B Gesamt- und 13B aktiven Parametern gewinnt unseren Textplanungs-Vergleich, bleibt bei Browser-Vision aber hinter Qwen und GLM. Architektur, dynamische Preise, Latenz, Kosten und Rohergebnisse.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp: schneller Planer, experimentelle Augen
twitterDescription: >
  45 kanonische-oder-terminale Planer-Ergebnisse, 16 exakte Routen und ein Median von 2.60s. Vision ist mit 5.13s Median schnell, erreicht aber nur 68/100 strenge Bestehens.
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Die experimentelle multimodale Route von DeepSeek ist ein besserer Browser-Planer, als ihr Name vermuten lässt—and ein schwächeres Vision-Modell, als der Name nahelegt.** Wir schickten `deepseek/deepseek-v4-flash-vision-exp` durch den Corpus mit 100 Chrome-Planungsfällen und 100 Screenshots mit Produktions-Prompts von WebBrain auf OpenRouter. Alle 200 Anfragen wurden abgeschlossen. DeepSeek erzeugte mehr kanonische Erstaktionen als Qwen3.8 Flash oder GLM-5.3 Flash, erreichte den hervorragenden Planer-Latenz-Median von Qwen und lieferte die beste p95. Bei Screenshots war es der Schnellste der drei, doch die strenge Qualität fiel auf **68/100**, elf Bestehens hinter Qwen. Das ist ein starkes agentisches Textmodell mit nützlichen experimentellen Augen—noch nicht die beste multimodale Standardwahl für alle Fälle.
---

## Das kurze Urteil

DeepSeek V4 Flash Vision Exp spaltet sich sauber in zwei Persönlichkeiten:

| Rolle | Ergebnis DeepSeek | Position unter den drei Flash-Modellen |
| --- | ---: | --- |
| Textplanung | **45** ideale-Namen-oder-terminale Ergebnisse; **16** exakte Ideale | **Beste Routing-Konformität** |
| Planer-Latenz | 2.60s Median; **8.55s p95** | Im Median praktisch gleichauf mit Qwen; beste Latenz im Auslauf |
| Browser-Vision | 68 strenge Bestehens; mittlerer Bewertungswert 89.5% | Dritter, hinter Qwens 79 und GLMs 76 |
| Vision-Latenz | **5.13s Median; 7.60s p95** | **Am schnellsten** |
| Beobachtete Kosten | $0.0942 für alle 200 Aufrufe | In unserem Lauf leicht unter Qwen; über GLM im Aktionspreis |

Die Route ergibt Sinn, wenn Text, Coding, Reasoning oder Tool-Nutzung dominiert und Screenshots gelegentlich sind. Wenn Browser-Vision eine gleichberechtigte Workload ist, bleibt Qwen3.8 Flash die stärkere Standardwahl in einem Modell. Wenn Rollen aufgeteilt werden können, ist DeepSeek ein attraktiver Planer in Kombination mit einem besseren Vision-Spezialisten.

## Was steckt wirklich hinter der Vision-Route?

[OpenRouter beschreibt DeepSeek V4 Flash Vision Exp](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp) als experimentelle Version von [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731) mit Bildunterstützung. Es nimmt Text und Bilder entgegen, gibt Text zurück, stellt ein Kontextfenster von 1,048,576 Tokens bereit und unterstützt Tool-Aufrufe sowie `low`, `high` und `max` Reasoning-Aufwand.

Der gut dokumentierte Teil ist das Text-Rückgrat. Der genaue Vision-Aufsatz ist öffentlich noch nicht dokumentiert. OpenRouter sagt, die Route ergänze Bildverständnis und erhalte die Textfähigkeiten des Basismodells, aber weder die Auflistung dort noch die öffentliche 0731-Modellkarte von DeepSeek spezifizieren visuellen Encoder, Projektor, Bild-Token-Budget oder multimodales Trainingsrezept. Diese Details sollte man nicht aus Marketingtexten rückerschließen, daher behandelt dieser Artikel den Vision-Stack als gemessene Black Box.

### Ein 284B-Modell mit 13B heißem Pfad

Die zugrunde liegende [DeepSeek-V4-Architektur](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) ist eine sparse Mixture of Experts mit **284 Milliarden Kernparametern und 13 Milliarden aktivierten pro Token**. Sie ist enorm in gespeicherter Kapazität, aber Flash-groß in der Live-Berechnung. Der Instruct-Checkpoint speichert MoE-Experten-Gewichte in FP4, während die meisten Attention-, Normalisierungs- und Router-Parameter FP8 bleiben.

DeepSeek kombiniert zwei Mechanismen für lange Kontexte:

- **Compressed Sparse Attention (CSA)** ruft eine kleine Menge relevanter Positionen ab, statt dicht über die gesamte Sequenz zu attendieren.
- **Heavily Compressed Attention (HCA)** pflegt eine viel kleinere Repräsentation umfassenderer Historie.

Der offizielle Bericht sagt, die V4-Familie erreiche eine Million-Token-Kontext, während ihr Pro-Modell bei dieser Länge 27% der Einzel-Token-Inferenz-FLOPs von DeepSeek V3.2 und 10% von dessen KV-Cache verbraucht. Manifold-Constrained Hyper-Connections verstärken den Signalfluss über Schichten hinweg, und der Trainings-Stack ist auf den Muon-Optimizer umgestellt. DeepSeek trainierte V4 auf mehr als 32 Billionen Tokens vor, zog domänenspezifische Experten mit überwachtem Feintuning und GRPO heran und konsolidierte sie anschließend durch On-Policy-Distillation.

Die 0731-Revision fügt dem Checkpoint **DSpark Speculative Decoding** hinzu. Die Modellkarte von DeepSeek sagt, Ziel- und Entwurfskomponenten würden gemeinsam ausgeliefert und könnten in vLLM pro Schritt sieben spekulative Tokens vorschlagen. Das erklärt auch ein sonst verwirrendes Zahlenpaar: OpenRouter beschreibt den Kern als 284B/13B, während die Hugging-Face-Metadaten zum 0731-Repository nach dem angefügten spekulativen Modul rund 304B gespeicherte Parameter melden. Diese Erklärung ist eine Inferenz aus der veröffentlichten Checkpoint-Struktur, keine separate Parameterbehauptung von DeepSeek.

Das ist der wichtige architektonische Punkt: DeepSeek V4 Flash ist kein kleines Modell. Es ist ein sehr großes sparse Modell, das nur einen kleinen Teil seiner Kapazität heiß halten, Langzeit-Kontext aggressiv komprimieren und beim Decoding voraus-spekulieren soll.

## Die Preise von OpenRouter haben eine Uhr anhängend

Am 27. August 2026 listete die Models-API von OpenRouter diese Standardtarife:

| Modell | Eingabe / 1M | Ausgabe / 1M | Cache-Lesen / 1M | Kontext |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 Aktion** | **$0.25 Aktion** | $0.015 | 1,310,720 |

DeepSeek ist in dieser Gruppe nicht die günstigste Route. Zu Standardtarifen kostet die uncached Eingabe 47% mehr als bei Qwen und die Ausgabe 40% mehr. Die befristete Einführungsaktion von GLM vergrößert den Abstand erheblich.

Es gibt auch eine ungewöhnliche Tageszeit-Override. Der Live-Modell-Datensatz von OpenRouter verdoppelt DeepSeek Vision Exp an Werktagen von **01:00–04:00 UTC** und **06:00–10:00 UTC** auf **$0.44 Eingabe, $1.32 Ausgabe und $0.014 Cache-Lesen pro Million Tokens**. An Wochenenden und in den übrigen Werktagsstunden gilt der Standardtarif. Ein Kostenmodell für Produktion sollte daher die UTC-Planung einbeziehen, nicht nur den Preis aus der Schlagzeile.

Unsere Tests liefen außerhalb dieser Spitzenfenster. OpenRouter meldete:

| Workload | Prompt-Tokens | Completion-Tokens | Beobachtete Kosten |
| --- | ---: | ---: | ---: |
| 100 Textplaner-Aufrufe | 2.587M | 25.2K | $0.0495 |
| 100 Vision-Aufrufe in Produktion | 75.1K | 50.7K | $0.0447 |
| **Gesamt** | **2.662M** | **76.0K** | **$0.0942** |

Diese Gesamtsumme lag trotz DeepSeeks höherer Listenpreise etwa vier Prozent unter unserem Qwen-Lauf, vor allem weil Anbieter Bilder unterschiedlich tokenisieren und abrechnen. Sie lag 43% über der Aktionsrechnung von GLM. Behandle diese beobachteten Summen als Messungen von Route und Workload, nicht als Ersatz für Token-Preise.

## Was wir ausgeführt haben

Der **gewöhnliche LLM-Benchmark** nutzte WebBrains Corpus mit 100 Chrome-Erstaktionsfällen auf Full-Stufe. Jeder Fall trägt den aktuellen System-Prompt, den Seitenkontext und die produktionsreifen OpenAI-kompatiblen Tool-Schemas. Der Runner fängt eine Antwort ein und führt die Aktion nicht aus. Wir verwendeten dieselbe Temperatur und keine Override des Reasoning-Aufwands wie im Vergleich von Qwen3.8 Flash und GLM-5.3 Flash.

Der kanonische `idealFirstToolCall` ist bewusst ein Routing-Hinweis, keine vollständige Aufgabenbewertung. Ein vorsichtiges Modell mag den Accessibility-Baum prüfen, wo der Fixture sofortiges Klicken erwartet, und verhält sich in einer Live-Schleife trotzdem gut. Exakte Treffer sind für Regressionstests nützlich, entsprechen aber nicht dem Ende-zu-Ende-Erfolg im Browser.

Der **Vision-Benchmark** schickte 100 Browser-Screenshots durch den exakten Produktions-Vision-Vertrag von WebBrain: fester System-Prompt mit sechs Abschnitten, Temperatur 0, ein Maximum von 800 Tokens, gewichtete Faktenprüfungen und Gating kritischer Fakten. Ein strenges Bestehen verlangt sowohl die Score-Schwelle als auch jeden kritischen Fakt.

DeepSeek empfiehlt Temperatur 1.0 und größere Reasoning-Budgets für seine schwierigsten Agent-Aufgaben. Wir haben diese Einstellungen bewusst nicht übernommen: Dieser Lauf misst das Modell unter WebBrains normalen schnellen Planer- und Screenshot-Pfaden, apfel-zu-apfel mit den anderen beiden Modellen—nicht die Reasoning-Obergrenze von DeepSeek.

Alle 200 Anfragen kehrten erfolgreich zurück. In den gespeicherten Ergebnissen ist kein API-Schlüssel und kein Authorization-Header vorhanden.

## Textplanung: DeepSeek übernimmt die Führung

| Modell | Tool-Aufrufe | Idealer Name oder terminale Antwort | Exaktes Ideal | Baum zuerst | Median | p95 | Beobachtete Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 7 Prosa-Antworten | **45** | **16** | **43** | 2.60s | **8.55s** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24s | 16.49s | **$0.0446 Aktion** |
| Qwen3.8 Flash | 97 + 3 Prosa-Antworten | 36 | 12 | 54 | **2.55s** | 11.54s | $0.0572 |

DeepSeek gewinnt beide Konformitätsspalten. Es wählte in 39 Fällen den erwarteten Tool-Namen und gab in sechs `done`-Fällen die richtige terminale Prosa-Antwort, was 45 ideale-Namen-oder-terminale Ergebnisse ergab. Sechzehn Aufrufe entsprachen auch den kanonischen Argumenten exakt. Die niedrigere Summe strukturierter Aufrufe ist weniger beunruhigend, als sie zunächst wirkt: sechs der sieben Prosa-Antworten waren die richtige terminale Antwort, während die siebte die erwartete Rückfrage in normalem Text stellte, statt das Tool `clarify` aufzurufen.

Es liest den Accessibility-Baum auch weniger reflexartig. DeepSeek wählte 43 Mal zuerst `get_accessibility_tree`, gegenüber 48 für GLM und 54 für Qwen. Das hilft der kanonischen Konformität, wenn eine direkte Navigation oder ein spezialisiertes Tool bereits gerechtfertigt ist, obwohl erstes Lesen in einer echten Browser-Sitzung weiterhin klug sein kann.

Die Latenz ist der entscheidendere Sieg. Qwen bleibt im Median 43 Millisekunden schneller—funktional ein Unentschieden—doch DeepSeek verkürzt Qwens p95 um drei Sekunden und GLMs um fast acht. Über den gesamten Satz brauchte DeepSeek im Durchschnitt 3.46 Sekunden pro Antwort.

Das Ergebnis passt zur Positionierung der 0731-Veröffentlichung. DeepSeek hat Flash speziell für agentische Arbeit erneut post-trainiert und liefert native Tool-Schemas plus ein Modul für spekulative Decoding. In unserem Harness zeigen sich diese Verbesserungen als bessere Disziplin der Erst-Route und als engerer Latenz-Auslauf.

## Vision: am schnellsten, aber elf Bestehens hinter Qwen

| Modell | Strenge Bestehens | Mittlerer Bewertungswert | Median | p95 | Ausgabe-Tokens | Beobachtete Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13s** | **7.60s** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49s | 8.92s | 45.1K | **$0.0211 Aktion** / ~$0.042 Liste |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.0411 |

DeepSeek ist zweifellos schnell. Es übertrumpft GLM sowohl im Median als auch in der p95 und ist deutlich schneller als Qwen. Aber die Qualitätslücke ist zu groß, um sie als Schwellenrauschen abzutun: DeepSeek verliert acht strenge Bestehens gegen GLM und elf gegen Qwen, während sein mittlerer Bewertungswert mehr als vier Punkte unter den von Qwen fällt.

Die Schwierigkeitskurve macht das Muster sichtbar:

| Schwierigkeit | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Leicht | 70% | **80%** | 70% |
| Basis | 75% | 70% | **85%** |
| Mittel | 75% | **85%** | **85%** |
| Fortgeschritten | 65% | **80%** | **80%** |
| Anspruchsvoll | 55% | 65% | **75%** |

Die experimentelle Route hält bei gewöhnlichen Formularen, Tabellen und Dashboards durch, verschlechtert sich aber schneller, sobald Screenshots dicht, mehrsprachig, verdeckt oder kalibrierungsintensiv werden. Bei Toast-Benachrichtigungen, Consent-Bannern, Diagrammlesen, Datentabellen und Kanban-Boards bestand es alle fünf Fälle. Bei Authentifizierung, Kalender und mehrsprachiger OCR schaffte es nur 2/5, bei Formularvalidierung 1/5 und bei modalen Overlays 0/5.

Einige dieser Misserfolge sind gemeinsam. Qwen und GLM erzielten im selben Lauf ebenfalls 0/5 bei modalen Overlays und 1/5 bei Formularvalidierung. Die Vision-Route ist dort nicht einzigartig defekt. Die größere Sorge ist der anspruchsvolle Bereich, in dem Qwen 15 Bestehens hält, GLM 13 und DeepSeek 11.

Mit 68 strengen Bestehens landet DeepSeek exakt neben dem älteren Ergebnis von Qwen3-VL-30B-A3B und eines hinter Qwen3-VL-32B aus unserem [Vision-Vergleich für kleine Budgets](/blog/qwen-budget-vision-openrouter). Das ist für eine frisch angefügte experimentelle Fähigkeit achtbar, aber es setzt die Budget-Stufe für Vision nicht neu, wie Qwen3.8 Flash und GLM-5.3 Flash es taten.

## Der richtige Weg, es einzusetzen

- **Bester Grund für DeepSeek:** textlastige Browser-Agenten. Es führt das kanonische Routing, erreicht Qwens Median fast und hat die beste p95.
- **Beste multimodale Standardwahl in einem Modell:** Qwen3.8 Flash. Dessen Planer ist im Median ebenso reaktionsschnell und dessen Vision-Qualität wesentlich stärker.
- **Bester aktueller Wert bei häufigen Screenshots:** GLM-5.3 Flash, solange der Einführungsrabatt gilt. Es hält fast die gesamte Qualität von Qwen, nähert sich DeepSeeks Vision-Geschwindigkeit und kostet heute viel weniger.
- **Beste aufgeteilte Konfiguration:** DeepSeek als Hauptplaner, mit Qwen oder GLM für die Beschreibung von Screenshots. WebBrain kann beide Rollen getrennt konfigurieren.

DeepSeek V4 Flash Vision Exp bleibt als Einzelmodell-Endpoint nützlich, wenn Bilder gelegentlich sind und ein Anbieterwechsel unerwünscht ist. Es nimmt das Bild entgegen, erzeugt schnell eine strukturierte Beschreibung und hält das hervorragende agentische Rückgrat von V4 Flash für den Rest der Schleife verfügbar. Das `exp`-Suffix der Modell-ID sollte man schlicht ernst nehmen: Der Vision-Stack ist messbar und funktional, aber noch nicht so ausgereift wie die Textseite.

## Rohergebnisse

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

Der Benchmark-Harness, die Screenshots, die Bewertungen und die vollständigen Ergebnisdateien liegen in [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) und [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Die direkt vergleichbare Analyse von Qwen3.8 Flash und GLM-5.3 Flash steht in [unserem vorherigen Beitrag](/blog/qwen38-flash-vs-glm53-flash).

Tags: #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain

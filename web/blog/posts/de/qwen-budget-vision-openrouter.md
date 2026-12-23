---
title: >
  Sechs günstige Qwen-Vision-Modelle im Vergleich: 600 Anfragen, 54 Cent über OpenRouter
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  Wir haben jedes aktuelle Qwen-Vision-Modell unter einem Dollar auf OpenRouter durch WebBrains Browser-Vision-Benchmark mit 100 Fällen laufen lassen. Qwen3-VL-32B Instruct gewann bei der Qualität, das MoE 30B-A3B zog mit doppelter Geschwindigkeit gleich, und die Thinking-Varianten stellten vier- bis fünfmal so viele Output-Tokens in Rechnung für wenig oder keinen Zugewinn.
excerpt: >
  Dense 32B Instruct holt sich mit 69 strengen Passes die Qualitätskrone. Das MoE 30B-A3B liegt mit der halben Latenz einen Pass dahinter. Beide Thinking-Varianten kosteten 4-5x mehr Output-Tokens und schlugen ihre Instruct-Schwestern nicht — außer bei 8B, wo Thinking 13 Passes wert war.
titleTag: >
  Sechs günstige Qwen-Vision-Modelle auf OpenRouter verglichen - WebBrain-Blog
ogTitle: >
  Sechs günstige Qwen-Vision-Modelle auf OpenRouter verglichen
ogDescription: >
  600 Bildanfragen, null Fehler, 54 Cent insgesamt. Worin sich Qwens günstige Vision-Modelle wirklich unterscheiden: Latenz, Output-Token-Verbrauch und eine harte Klippe unterhalb von 30B.
twitterTitle: >
  Sechs günstige Qwen-Vision-Modelle auf OpenRouter verglichen
twitterDescription: >
  Qwen3-VL-32B Instruct gewinnt unseren Browser-Benchmark mit 100 Fällen für $0.02 pro vollständigem Durchlauf. Thinking-Varianten stellen 4-5x die Tokens in Rechnung. Alle Tabellen im Beitrag.
keywords:
  - Qwen3-VL
  - OpenRouter
  - vision model benchmark
  - browser agent
  - qwen3.5-35b-a3b
  - Qwen3-VL-32B Instruct
  - Qwen3-VL-30B-A3B
  - reasoning models
  - vision language model
  - WebBrain
tags:
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Du brauchst keine teure API, um einem Browser-Agenten Augen zu geben.** Wir schoben alle sechs aktuellen Qwen-Vision-Modelle unter einem Dollar auf OpenRouter durch unseren [Browser-Vision-Benchmark mit 100 Fällen](https://github.com/webbrain-one/webbrain/tree/main/test/vision) — dieselben Screenshots, derselbe Produktions-Prompt mit sechs Abschnitten, dieselbe strenge Bewertungsmatrix, mit der wir WebBrains eigenes Vision-Subsystem bewerten. Alle 600 Anfragen liefen ohne einen einzigen Fehler durch, und der gesamte Sweep kostete **$0.53**. Das dichte Qwen3-VL-32B Instruct gewann bei der Qualität. Sein MoE-Pendant zog mit doppelter Geschwindigkeit gleich. Und die beiden "Thinking"-Varianten stellten vier- bis fünfmal so viele Output-Tokens in Rechnung für einen Zugewinn, den du an einer Hand abzählen kannst.
---

## Das Aufgebot

Sechs Modell-IDs, alle am 22. August 2026 über dasselbe OpenRouter-Konto bedient. Preise sind OpenRouter-Listenpreise pro Million Tokens:

| Model | Architecture | In / 1M tok | Out / 1M tok |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | dichtes VL, 8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | dichtes VL, 8B + Reasoning | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | MoE VL, ~3B aktiv | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | MoE VL, ~3B aktiv + Reasoning | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | dichtes VL, 32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | MoE-Generalist (Text+Bild+Video) | $0.25 | $1.25 |

Beachte, was in dieser Tabelle fehlt: jedes teure Modell. Die teuerste Zeile kostet einen viertel Cent pro 1K Input-Tokens. Das ist das Budget-Segment, und die Frage ist, wie viel Leistung sich hier unten hält.

## Ergebnisse

Jedes Modell sah alle 100 Fälle mit WebBrains Produktions-Screenshot-Vertrag: Temperatur 0, max 800 Tokens, sechs Pflichtabschnitte, strenge Matrix-Bewertung gegen erwartete Fakten. Ein strenger Pass bedeutet, dass der vollständige Vertrag plus die gewichteten Fakten des Falls ohne kritischen Widerspruch wiederhergestellt wurden.

| Model | Strict passes | Mean rubric | Mean latency | Output tokens | Cost / 100-case run |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

Drei Dinge springen ins Auge.

**Der erste Platz ist ein verkleidetes Unentschieden.** Das dichte 32B erzielt einen strengen Pass und eine halbe Matrix-Punkt mehr als das MoE 30B-A3B. Aber das MoE antwortet in 2.2 Sekunden, wo das dichte Modell 4.6 braucht. Für einen interaktiven Browser-Agenten, der seine eigenen Screenshots beobachtet, kumuliert sich Latenz über jeden Schritt einer Aufgabe; wir würden das MoE für Produktionsschleifen und das dichte Modell wählen, wenn du maximale Genauigkeit pro Anfrage willst.

**Der Generalist schlägt die Spezialisten nicht.** Qwen3.5-35B-A3B ist die flaggschiffartige Option — größere Kontextklasse, Videoeingabe, neueste Generation. Auf Browserbildschirmen landete er auf Platz drei, hinter beiden dedizierten VL-Schwestern, und verbrannte dabei 2-4x deren Output-Tokens. Wenn deine Last Screenshots sind, sind die VL-abgestimmten Zeilen schlicht besser und günstiger.

**Das 8B Instruct ist ein anderes Produkt.** Mit 48 strengen Passes liegt es zwanzig Punkte hinter den Spitzenreitern, und die Form seiner Fehlerkurve zählt mehr als der Durchschnitt, auf den wir gleich eingehen.

## Was das extra Geld kauft

Strenge Pass-Quote nach Schwierigkeitsband (je 20 Fälle):

| Band | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Leicht | 60% | 65% | 70% | 65% | 70% | 80% |
| Basis | 65% | 70% | 80% | 80% | 75% | 70% |
| Mittel | 50% | 65% | 70% | 65% | 80% | 60% |
| Fortgeschritten | 35% | 55% | 60% | 50% | 65% | 70% |
| Anspruchsvoll | 30% | 50% | 60% | 50% | 55% | 55% |

Das 8B Instruct fällt genau dort von einer Klippe, wo ein Browser-Agent die meiste Hilfe braucht: harte Overlays, verdeckte Steuerelemente, mehrdeutige Zustände. Jedes Modell ab 30B hält über alle fünf Bände eine raue 55-70%-Untergrenze. Unterhalb von 30B behält nur die Thinking-Variante diese Form.

## Thinking: bei 8B sinnvoll, bei 30B nicht

Dies ist das sauberste Experiment im Set, weil beide Größen gepaarte Instruct/Thinking-Checkpoints ausliefern:

- **Bei 8B:** Thinking bringt **+13 strenge Passes** (61 vs 48). Wenn du an kleine Modelle gebunden bist, rettet der Reasoning-Checkpoint tatsächlich harte Fälle — das Advanced-Band springt von 35% auf 55%.
- **Bei 30B:** Thinking *verliert* sechs Passes (62 vs 68). Was auch immer die zusätzlichen Tokens kaufen, sie kaufen auch Überdenken leichter Bildschirme.

So oder so zahlst du dafür: die Thinking-Varianten emittierten **4-5x die Completion-Tokens** ihrer Instruct-Schwestern (75.5K vs 14.9K bei 8B; 68.5K vs 17.1K bei 30B), liefen etwa dreimal langsamer und kosteten zu Listenpreisen rund achtmal mehr pro Lauf.

Ein Messvorbehalt für alle, die das nachbauen: unser Harness erfasst `reasoning_content` im OpenAI-Stil, während OpenRouter Reasoning über sein eigenes `reasoning`-Feld streamt, daher ist unser erfasster Reasoning-Text leer, obwohl der Tokenverbrauch klar macht, dass das Reasoning stattfand und abgerechnet wurde. Scores wurden nur über finale Inhalte berechnet, was fair ist — aber betrachte unsere "reasoning chars"-Felder in den committeten Ergebnissen als Null per Konvention, nicht per Beobachtung.

## Wo sie alle scheitern

Strenge Pass-Quoten auf Kategorieebene legen gemeinsame blinde Flecken frei, die keine Menge Parametern in diesem Segment behob:

| Category | Best of six | Worst of six |
| --- | ---: | ---: |
| form-validation | 20% (zwei Modelle) | 0% (vier Modelle) |
| modal-overlay | 20% (zwei Modelle) | 0% (vier Modelle) |
| multilingual-OCR | 40% (35B-Generalist) | 0% (drei Modelle) |
| calendar | 100% | 20% (8B Instruct) |
| checkout | 80% | 20% (8B Instruct) |
| consent-banner | 100% | 0% (8B Instruct) |

Formularvalidierung und Modal-Overlays sind über die gesamte Breite brutal — genau das sind die Zustände, in denen ein Automatisierungs-Agent zuverlässiges Sehen am nötigsten braucht, und das ganze Budget-Segment verfehlt sie meist. Toast-Benachrichtigungen, Datentabellen und Diagrammlesen sind dagegen fast überall kostenlose 100%-Erfolge.

Achtzehn der 100 Fälle scheiterten bei **allen sechs Modellen**. Das ist die ehrliche Untergrenze dieses Preissegments heute, und eine nützliche Zielliste für Fine-Tunes wie [unser 450M Browser-spezifisches Modell](/blog/tiny-vision-models-compared-ii).

Noch eins zum Schluss: bei Fall 001 — einem gewöhnlichen Login-Bildschirm — war das *einzige* Modell mit perfektem Score das 8B Instruct, der schwächste Gesamtleister. Jede größere Schwester ließ Details fallen. Kleine Modelle sind unzuverlässig; Ranglisten auch.

## Welchen sollst du anrufen

- **Produktions-Browser-Agent:** Qwen3-VL-30B-A3B Instruct — Genauigkeit am 90. Perzentil bei 2.2 s Median und ~$0.24 pro tausend Screenshots.
- **Maximale Genauigkeit pro Anfrage:** Qwen3-VL-32B Instruct, ein Pass besser, doppelt so langsam.
- **Festgefahren unter 10B:** nimm die Thinking-Variante ohne schlechtes Gewissen — sie ist das einzige kleine Modell hier, das auf harten Seiten nicht einbricht.
- **Für Vision-Workloads überspringen:** Qwen3.5-35B-A3B (gutes Modell, falsches Werkzeug) und beide Thinking-Varianten ab 30B (mehr zahlen für weniger Score).

Der komplette Harness — Screenshots, erwartete Fakten, Scoring-Code und alle sechs committeten Ergebnisverzeichnisse — liegt in [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) auf GitHub.

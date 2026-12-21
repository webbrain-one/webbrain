---
title: >
  Einführung von WebBrain Compass Tiny: Compact-Tool-Routing in Edge-Größe für WebBrain
slug: webbrain-compass-tiny-v1
sortOrder: -281
date: 2026-09-05
readTime: 6 min read
description: >
  WebBrain Compass Tiny v1 ist eine private Vorschau auf ein 2.6B-Modell, das für den Compact-Tool-Loop von WebBrain entwickelt wurde. In unserer ersten Routing-Suite erreicht es dieselbe Tool-Namen-Konformität wie Qwen3.6-35B-A3B und übertrifft das lokale LFM2.5-Basismodell, von dem es trainiert wurde, um acht Routing-Ergebnisse – bei einer Größe, die für den Edge-Einsatz gedacht ist.
excerpt: >
  Ein 2.6B-Modell ersetzt kein 35B-Modell beim allgemeinen Reasoning. Aber innerhalb des engen, produktionsnahen Compact-Routing-Loops von WebBrain erreicht Compass Tiny v1 dieselbe Tool-Namen-Konformität wie Qwen3.6-35B-A3B und übertrifft sein vergleichbares lokales Basismodell um acht Routing-Ergebnisse.
titleTag: >
  Einführung von WebBrain Compass Tiny v1 - WebBrain-Blog
ogTitle: >
  WebBrain Compass Tiny v1: Compact-Browser-Tool-Routing am Edge
ogDescription: >
  Ein erster Blick auf die Vorschau des 2.6B-Compact-Modells von WebBrain, dessen Tool-Routing-Benchmark und was eine Open-Weights-Veröffentlichung erfordern würde.
twitterTitle: >
  WebBrain Compass Tiny v1: ein Compact-Modell in Edge-Größe
twitterDescription: >
  Compass Tiny v1 erreicht bei WebBrain Compact Tool-Namen-Routing dasselbe wie ein 35B-Qwen-Modell. Weitere Tests und die Arbeit an v1.1/v2 stehen bevor.
keywords:
  - WebBrain Compass Tiny
  - browser agent
  - tool calling
  - compact mode
  - edge AI
  - LFM2.5
  - Qwen
tags:
  - WebBrain Compass Tiny
  - edge AI
  - LFM 2.5
  - Qwen
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain Compass Tiny v1 ist unser erstes Modell in Edge-Größe, das für den Compact-Browser-Tool-Loop entwickelt wurde.** Wir behaupten nicht, dass 2.6B Parameter ein 35B-Modell beim allgemeinen Reasoning erreichen. Was diese erste Suite zeigt, ist enger gefasst: eine fokussierte, fundierte Routing-Policy kann ein kleines Modell innerhalb eines echten Browser-Agents nützlich machen. Compass erreicht bei der Auswahl des erwarteten Tool-Namens dasselbe wie Qwen3.6-35B-A3B und übertrifft das LFM2.5-2.6B-Basismodell, von dem es trainiert wurde, um acht Routing-Ergebnisse. Qwen3.8-27B bleibt der Qualitätsführer, überall dort, wo seine Kosten und sein Footprint passen.
---

## Die Kurzfassung

Compass Tiny v1 ist heute eine private Vorschau. Wir bereiten eine Open-Weights-Veröffentlichung vor, damit es heruntergeladen und lokal ausgeführt werden kann, sobald die verbleibenden Prüfungen zu Veröffentlichung, Herkunft und Packaging abgeschlossen sind. Bis diese Arbeit beendet ist, handelt es sich nicht um einen öffentlichen Download, und dieser Artikel ist keine Veröffentlichungsankündigung.

Das Modell ist auf drei Compact-Verhaltensweisen in WebBrain abgestimmt:

1. Antwort geben oder eine Rückfrage stellen, wenn das der gerechtfertigte nächste Schritt ist.
2. Einen fundierten Compact-Tool-Call ausgeben, wenn der Seitenkontext das trägt.
3. Enthalten oder eskalieren, wenn eine direkte Ausführung nicht gerechtfertigt wäre.

Das ist enger gefasst als „ein universell intelligenteres Modell zu sein", und die Enge ist der Punkt. Ein Browser-Agent muss seine nächste Aktion aus einer begrenzten Tool-Auswahl wählen.

## Was wir gemessen haben

Wir haben die aktuelle Compact-Chrome-Suite ausgeführt: 100 First-Action-Fälle und 100 zustandsbehaftete Szenarien. Elf der Szenarien sind bewusst außerhalb des Compact-Scope, daher werden sie vom Nenner der Szenario-Qualität ausgeschlossen. Das ergibt 89 bewertete Szenarien.

Die Tabelle berichtet zwei unterschiedliche Signale. Exakte Referenzaktion bedeutet, dass Tool und Argumente mit der kanonischen nächsten Aktion übereinstimmten. Erwarteter Tool-Name honoriert das Modell dafür, zum richtigen Tool zu greifen, auch wenn die Argumente abweichen; das misst Routing statt einer abgeschlossenen Browser-Aufgabe.

Die kanonische nächste Aktion wurde von Sonnet verfasst. Sie dient als Regressionsreferenz, nicht als Oracle für jede sinnvolle Live-Browser-Strategie: ein sorgfältiges Modell könnte etwas inspizieren, bevor es direkt darauf klickt. Beachten Sie das beim Lesen der Exakt-Referenz-Spalte.

| Modell | Parameter | Strukturierte Aufrufe im ersten Turn | Exakte Referenzaktion (von 89) | Erwarteter Tool-Name (von 89) |
| --- | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | **42** |
| **WebBrain Compass Tiny v1** | **2.6B** | **81 / 100** | 4 | **42** |
| LFM2.5-2.6B base (local) | 2.6B | 80 / 100 | 4 | 34 |
| Qwen3.5-9B | 9B | 84 / 100 | 2 | 12 |

Compass schlägt das 35B-Modell bei der strengen Referenz also nicht. Bei Tool-Namen-Routing erreicht es in dieser Compact-Suite dasselbe. Zudem liegt es 30 Erwartet-Tool-Namen-Ergebnisse über dem 9B-Qwen und acht über dem lokalen LFM-Basismodell. Für ein Modell, das nahe der Edge des Produkts laufen soll, wo Größe, VRAM, Latenz und Steuerbarkeit genauso zählen wie reine allgemeine Fähigkeit, ist das eine gute Ausgangsposition.

## Der kontrollierte Basismodell-Vergleich

Die Basismodell-Zeile ist der Vergleich, der uns am meisten interessiert. Wir haben die pinnte Basisrevision `LiquidAI/LFM2.5-2.6B` lokal über dieselbe vLLM-Version, denselben LFM2-Parser, Tokenizer, BF16-Präzision, dasselbe 32K-Kontextfenster, denselben Compact-Prompt, dieselben Tools und dieselbe Benchmark-Harness bereitgestellt, die wir für Compass verwendet haben.

Das Basismodell erzeugte 80 strukturierte Aufrufe im ersten Turn, vier Exakt-Referenz-Szenarioaktionen und 34 Erwartet-Tool-Namen-Ergebnisse. Compass erzeugte 81, vier und 42. Bei dieser bewusst engen Messung lässt das Fine-Tuning die Exakt-Referenz-Zahl unverändert und fügt acht Erwartet-Compact-Routing-Ergebnisse hinzu.

Das ist ein begrenztes Ergebnis, und wir berichten es lieber als eines. Compass macht keinen breiten Sprung der allgemeinen Intelligenz gegenüber seinem Basismodell. WebBrain-spezifisches Training hat die Routing-Policy für die nächste Aktion in die gewünschte Richtung bewegt, ohne das Modell größer zu machen.

## Wo die größeren Modelle weiterhin gewinnen

Qwen3.8-27B ist in diesem Vergleich das beste Modell, wenn sein Budget und sein Deployment-Footprint akzeptabel sind. Es hat die höchste Exakt-Referenz-Bewertung, gibt beinahe jedes Mal einen Tool-Call im ersten Turn aus und hat in diesem Durchlauf die Szenarien schnell abgeschlossen.

Compass ist nicht als Ersatz für diese Klasse positioniert. Die Aussage ist kleiner: ein 2.6B-Spezialist kann bereits eine klar abgegrenzte WebBrain-Compact-Entscheidung bewältigen, sodass jeder risikoarme Browser-Schritt nicht mehr durch einen viel größeren Planner laufen muss.

Qwen3.6-35B-A3B ist ebenfalls ein wichtiger Referenzpunkt, und sein Gleichstand mit Compass beim erwarteten Tool-Namen sollte nicht als gleiche allgemeine Intelligenz überinterpretiert werden. Er ist ein Beleg für Aufgabenspezialisierung. Er sagt nichts über breites Reasoning, Coding, Wissen, Mehrsprachigkeit oder Browser-Zuverlässigkeit über lange Horizonte aus.

## Wie es weitergeht

Die Auswertung steht erst am Anfang. Wir fügen weitere Browser-Oberflächen, längere Trajektorien, Tool-Ergebnis-Wiederherstellung, kalibriertes Eskalationsverhalten und breitere mehrsprachige Fälle hinzu.

Die Arbeits-Roadmap enthält Compass v1.1 und irgendwann v2, mit mehr Daten, gezielteren Auswertungen und klareren Release-Artefakten. Wenn diese Arbeit gelingt, wird diese private Vorschau zu einer Open-Weights-Option für Teams, die WebBrain-natives Compact-Verhalten wollen, ohne jede Aktion durch ein großes Cloud-Modell zu routen.

## Hinweise zur Reproduzierbarkeit

Jedes Modell in der Tabelle lief gegen dieselbe Compact-Chrome-Harness und dieselben strukturierten Tool-Schemas. Der Runner erfasst die nächste Antwort und führt die Browser-Aktion nicht aus, daher sind diese Zahlen Routing-Metriken statt End-to-End-Erfolgsraten. Provider-Routen, Sampling-Verhalten und Modellrevisionen ändern sich alle mit der Zeit, lesen Sie dies also als datierte Benchmark-Aufnahme statt als ständige Rangliste.

Tags: #WebBrain #CompassTiny #BrowserAgent #ToolCalling #EdgeAI #CompactMode #LFM25 #OpenWeights

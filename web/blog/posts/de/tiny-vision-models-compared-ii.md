---
title: >
  Kleine Vision-Modelle im Vergleich II: WebBrain, Gemma 4 und größere Qwen-3.5-Modelle steigen ins Rennen ein
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  WebBrain VL 2 450M stößt in unserem Browser-Vision-Benchmark mit 100 Fällen zu Qwen 3.5 2B und 4B sowie Gemma 4 E4B, wobei die früheren Qwen- und LFM-Baselines zum Kontext beibehalten werden.
excerpt: >
  Ein browser-spezifisches 450M-Fine-Tune erreicht dieselbe Strict-Pass-Bandbreite wie Qwen 3.5 2B und Gemma 4 E4B und bleibt klein genug für WebGPU. Es wird WebBrains lokales Standard-Vision-Modell.
titleTag: >
  Kleine Vision-Modelle im Vergleich II: WebBrain vs Qwen 3.5 und Gemma 4 - WebBrain-Blog
ogTitle: >
  Kleine Vision-Modelle im Vergleich II: WebBrain gesellt sich zu Qwen und Gemma
ogDescription: >
  WebBrain VL 2 450M erzielt 44 Strict Passes in einem Browser-Benchmark mit 100 Fällen, nah an Qwen 3.5 2B und Gemma 4 E4B mit deutlich weniger Parametern.
twitterTitle: >
  WebBrain VL 2 450M steigt ins Rennen der kleinen Vision-Modelle ein
twitterDescription: >
  44/100 Strict Passes in WebBrains Browser-Vision-Suite: ähnlich wie Qwen 3.5 2B und Gemma 4 E4B mit etwa einem Viertel bis einem Neuntel der Parameter.
keywords:
  - WebBrain VL 2 450M
  - WebBrain
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
  - Gemma 4 E4B
  - LFM2.5-VL
  - WebGPU
  - browser vision
  - vision-language model
tags:
  - WebBrain VL 2 450M
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ein 450M-Modell, das für eine schmale Aufgabe trainiert wurde, kann bei genau dieser Aufgabe mit viel größeren Generalisten-Vision-Modellen mithalten.** WebBrain VL 2 450M bestand 44 unserer 100 Browser-Vision-Fälle in seiner eingesetzten ONNX/WebGPU-Konfiguration. Qwen 3.5 2B bestand 39 und Gemma 4 E4B bestand 41. Deren mittlere Rubric-Scores bleiben höher, das ist also keine Behauptung, dass 450M beide Modelle umfassend schlägt. Es ist ein Beleg dafür, dass aufgaben-spezifisches Fine-Tuning ein winziges Modell in dieselbe nützliche Browser-Beobachtungs-Bandbreite bringen kann.
---

## Die erweiterte Tabelle

Unser [erster Vergleich kleiner Vision-Modelle](/blog/tiny-vision-models-qwen38-reference/) legte die Baseline fest: die fertigen LFM2.5-VL-Modelle waren kompakt, aber schwach unter WebBrains exaktem Screenshot-Vertrag, während Qwen 3.5 0.8B für seine Größe unerwartet leistungsfähig war.

Dieser Nachfolgeartikel fügt vier Zeilen hinzu: **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** und **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**. Jedes Modell sah dieselben 100 Screenshots, denselben Produktions-Prompt mit sechs Abschnitten und dieselbe deterministische Rubric.

![Strict-Pass-Ergebnisse für webbrain-vl-2, drei Qwen-3.5-Größen, gemma4-e4b und lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Ein Benchmark, ein Produktions-Prompt und 100 zurückgehaltene Browser-Screenshots. Ein Strict Pass verlangt den vollständigen Beobachtungsvertrag mit sechs Abschnitten.*

| Modell | Parameterklasse | Strict Passes | Mittlere Rubric | Fehler | Lesart |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | Stärkstes Modell in dieser Tabelle kleiner Modelle |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, eingesetztes ONNX | **453M** | **44/100** | 76.2% | 0 | Beste Strict-Pass-Effizienz; WebGPU-bereit |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | Bessere partielle Abdeckung, drei vollständige Passes weniger |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | Ähnliche gesamte Browser-Beobachtungs-Bandbreite |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | Starke fertige Sub-1B-Baseline |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | Öfter partielle Belege als vollständige Antworten |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | Der fertige Ausgangspunkt |

Die vollständige [Benchmark-Quelle, Screenshots, erwartete Fakten, Scoring-Code und eingecheckte Ergebnisdateien liegen auf GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

LFM2.5-VL-3B lassen wir in diesem Vergleich bewusst außen vor. Sein Lauf folgte dem nummerierten Ausgabevertrag mit sechs Abschnitten nicht zuverlässig, daher würde die Aufnahme in eine Rangliste kompakter Modelle vor allem Formatierungsversagen messen statt nützliches visuelles Verständnis. Über dieses Ergebnis sprechen wir separat in der Fine-Tuning-Geschichte.

## Strict Pass und mittlere Rubric messen unterschiedliche Dinge

Ein Strict Pass ist eine vollständige Antwort gemäß WebBrains Produktionsvertrag. Das Modell muss sechs nummerierte Abschnitte zurückgeben, die Seitenzweck, exakten sichtbaren Text, Eingabefelder, Zustandssignale, Blocker und Unbekanntes abdecken. Es muss die gewichteten Fakten für diesen Fall ohne kritischen Widerspruch oder selbstbewusste Vermutung rekonstruieren.

Der mittlere Rubric-Score gibt Teilpunkte. Ein Modell kann einen Seitentitel, zwei Controls und eine Fehlermeldung korrekt lesen und dennoch den Fall verfehlen, weil es das Modal übersah, das den gesamten Viewport blockierte. Diese Antwort zählt zum mittleren Score, aber nicht zur Strict-Pass-Zählung.

Deshalb brauchen die drei mittleren Zeilen sorgfältige Formulierungen:

- WebBrain V2 hat **mehr vollständige Passes** als Gemma E4B und Qwen 2B.
- Gemma und Qwen haben **höhere durchschnittliche Rubric-Scores**, das heißt, sie rekonstruieren über alle 100 Fälle mehr der erwarteten Belege.
- Die faire Schlussfolgerung ist, dass alle drei eine ähnliche Aufgabenleistungs-Bandbreite besetzen—not dass das 450M-Modell universell besser ist.

## Was das Fine-Tuning gebracht hat

WebBrain V2 nutzt dieselbe LFM2.5-VL-450M-Basis mit 452,847,616 Parametern wie die Ein-Pass-Basiszeile. Nur 4,128,768 LoRA-Parameter—etwa 0.91% des Modells—waren trainierbar. Der zusammengeführte Checkpoint wird nach dem Training kein Modell mit Milliarden Parametern; er bleibt ein 453M-Modell, dessen Verhalten auf Browser-Screenshots und WebBrains Antwortvertrag umgelenkt wurde.

Das eingesetzte Paket verwendet FP16-Embeddings und Vision-Encoder-Gewichte mit einem symmetrisch-Q4-zusammengeführten Decoder. Sein vollständiges Browser-Paket ist etwa **0.81 GB**. Zum Vergleich: die lokalen Artefakte in dem neuen Vergleich waren etwa 1.75 GB für Qwen 2B MLX 4-bit, 3.06 GB für Qwen 4B MLX 4-bit und 6.86 GB für Gemma E4B MLX 4-bit. Diese Byte-Anzahlen sind nicht perfekt austauschbar—WebBrain nutzt ONNX, während die anderen Zeilen MLX nutzen—aber sie beschreiben den praktischen Unterschied bei Download und Speicher.

Nach nominaler Parameteranzahl hat WebBrain V2 etwa **ein Viertel so viele Parameter wie Qwen 2B** und **ein Neuntel so viele wie Gemma E4B**. Das ist das Effizienzergebnis, das Feiern verdient.

![Leistungs-gegen-Parameter-Streudiagramm für webbrain-vl-2, Qwen 3.5, gemma4-e4b und lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Mit Parametern auf der X-Achse und Strict Passes auf der Y-Achse ist WebBrain V2 der deutliche Effizienz-Ausreißer oben links. Gemmas E4B-Kennzeichnung bezeichnet seine effektive 4B-Klasse.*

## Qwen 4B führt diese Tabelle weiterhin an

Qwen 3.5 4B ist die stärkste Zeile unter den hier gesammelten Modellen: 55 Strict Passes und ein mittlerer Rubric-Score von 83.4%. Sein Vorteil hält in schwierigeren Fällen an, und es ist zuverlässiger bei mehrsprachiger OCR als die kleineren Zeilen.

Wenn dein Deployment es komfortabel hosten kann, ist Qwen 4B in dieser Gruppe die hochwertigere Generalisten-Wahl. Das WebBrain-Ergebnis adressiert eine andere Randbedingung: wie viel Browser-spezifische Vision in einen extension-freundlichen lokalen Sidecar passt, der über WebGPU läuft.

## Warum WebBrain V2 der Standard wird

WebBrain liest den Browser normalerweise zuerst über strukturierte Quellen: Seitentext, DOM-Zustand, Barrierefreiheits-Informationen, URLs und Tool-Ergebnisse. Vision wird aufgerufen, wenn Pixel Informationen enthalten, die diese Quellen verpasst haben—Diagramme, Canvas-Inhalte, ausgewählte Zustände, Overlays, kontrastarme Labels oder ein Screenshot nach einer bedeutsamen Zustandsänderung.

Diese Architektur belohnt einen kompakten Spezialisten. Das Modell muss den Planner nicht ersetzen und nicht jedes multimodale Problem lösen. Es muss einen Browser-Viewport oft genug in zuverlässige Belege verwandeln, um den Haupt-Agenten freizuschalten, während Screenshots lokal und der Download angemessen bleiben.

Für diese Rolle ist V2 ein wesentlicher Upgrade gegenüber dem rohen 450M-Fallback:

- 44 Strict Passes statt einer in der vergleichbaren eingesetzten/fertigen Tabelle;
- keine API- oder Pro-Bild-Token-Kosten nach dem Download;
- ein echter Transformers.js/WebGPU-Smoke-Pass, nicht nur serverseitige ONNX-Inferenz;
- ein Open-Weight-Checkpoint, öffentlicher Datensatz, Bewertungs-Artefakte und Release-Manifeste.

Wir machen daher **WebBrain VL 2 450M zum Standard-Modell für lokale Vision in WebBrain** und ersetzen damit das fertige Verhalten von LFM2.5-VL-450M für diesen Fallback-Platz. Wie immer sollte der Agent wirkungsmächtige visuelle Behauptungen durch eine zweite Quelle absichern, bevor er klickt, absendet, zahlt oder den Kontozustand ändert.

## Die Kraft des Fine-Tunings

WebBrain VL 2 450M ist ein kleines Open-Weight-Vision-Modell, das auf Browser-Aufgaben ausgerichtet ist und auf WebGPU läuft. In diesem Test schnitt es ähnlich wie Qwen 3.5 2B und Gemma 4 E4B ab—mit deutlich weniger Parametern, etwa einem Viertel bis einem Neuntel.

Das schrumpft nicht jedes Vision-Problem auf 450M Parameter. Es zeigt, dass ein schmaler Produktionsvertrag, ein zurückbehaltener Benchmark, gezielte Daten und diszipliniertes Fine-Tuning ein kleines Modell viel weiter bringen können, als sein roher Checkpoint vermuten lässt.

Die Kraft des Fine-Tunings, genau genommen.

Tags: #WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI

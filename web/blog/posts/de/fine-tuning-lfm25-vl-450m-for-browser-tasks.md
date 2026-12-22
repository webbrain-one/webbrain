---
title: >
  Von 16K auf 50K Browser-Screenshots: LFM2.5-VL-450M feinabstimmen
slug: fine-tuning-lfm25-vl-450m-for-browser-tasks
sortOrder: -230
date: 2026-08-22
readTime: 10 min read
description: >
  Wie WebBrain das 450M-Vision-Language-Modell von Liquid AI mit einem geprüften ersten Datensatz mit 16,646 Beispielen, einem gezielten zweiten Datensatz mit 50,000 Beispielen, LoRA und einem zurückgehaltenen Test mit 100 Fällen zu einem Browser-Spezialisten machte.
excerpt: >
  Das rohe 450M-Modell startete nahe null gegen den strengen Browser-Vertrag von WebBrain. Zwei Datenrunden brachten es auf 44/100 im ausgelieferten WebGPU-Paket—über einem 3B-LFM-Lauf und in derselben Bandbreite wie deutlich größere Qwen- und Gemma-Modelle.
titleTag: >
  LFM2.5-VL-450M für Browser-Aufgaben feinabstimmen - WebBrain-Blog
ogTitle: >
  Von 16K zu 50K Screenshots: WebBrain VL 2 450M aufbauen
ogDescription: >
  Ein reproduzierbarer Bericht über die Daten, das LoRA-Training, die Validierung, den ONNX-Export und den Browser-Benchmark hinter WebBrains 450M-WebGPU-Vision-Modell.
twitterTitle: >
  Die Fine-Tuning-Geschichte hinter WebBrain VL 2 450M
twitterDescription: >
  Basismodell: nahe null strenge Bestehens. Erster Datensatz: 30/100. 50K-Datensatz: 36/100 in PyTorch und 44/100 im ausgelieferten WebGPU-Paket.
keywords:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - fine-tuning
  - LoRA
  - browser screenshots
  - GUI dataset
  - WebGPU
  - ONNX
  - teacher distillation
tags:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - LoRA
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Das erste Benchmark-Ergebnis war schlecht genug, um nützlich zu sein.** Das fertige LFM2.5-VL-450M konnte Fragmente des Browserzustands rekonstruieren, erfüllte aber fast nie WebBrains exakten Screenshot-Vertrag mit sechs Abschnitten. Wir hielten das Modell klein und änderten stattdessen die Daten. Eine erste Trainingsrunde um ein 20K-Ziel produzierte 16,646 akzeptierte Beispiele. Eine zweite Runde erweiterte das Korpus auf genau 50,000 Screenshots und visierte die verbleibenden Fehler an. Das ausgelieferte Ergebnis besteht nun 44 derselben 100 zurückgehaltenen Fälle—und läuft im Browser über WebGPU.
---

## Warum mit LFM2.5-VL-450M beginnen?

Der naheliegende Weg, die Sehqualität zu verbessern, ist ein größeres Modell. Für WebBrains lokalen Fallback ist diese Antwort unvollständig. Das Modell muss in eine Erweiterung herunterladen, neben der Hauptlast des Browsers Platz finden, Screenshots auf dem Gerät behalten und auf WebGPU-Implementierungen von Consumer-Hardware laufen.

[LFM2.5-VL-450M von Liquid AI](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) gab uns eine nützliche Ausgangsform: einen wirklich kleinen multimodalen Checkpoint, eine Architektur, die für Browser-Inferenz exportiert werden konnte, und eine Modellfamilie, die zur Anpassung entworfen ist. Der rohe Checkpoint war bei unserem ganz bestimmten Antwortvertrag nicht bereits gut. Das war das Experiment.

Das Ziel war bewusst eng. Erzeuge bei einem Browser-Viewport von 1280×720 sechs Abschnitte für einen Browser-Automatisierungs-Agenten:

1. Zweck der Seite und aktuelle Aufgabe;
2. exakter sichtbarer Text;
3. bedienbare Elemente und Eingabefelder;
4. Signale für Zustand, Auswahl, Laden oder Validierung;
5. Blockierer wie Modals, Consent-Ebenen und Sicherheits-Challenges;
6. Unbekanntes, unlesbarer Text und Unsicherheit.

Das Ziel war nicht, einem 450M-Modell die gesamte Computer Vision beizubringen. Es war, es bei genau diesem einen Produktionsaufruf deutlich besser zu machen.

## Das unveränderte Evaluations-Gate

Wir froren eine Suite mit 100 Fällen ein, bevor wir den finalen Checkpoint auswählten. Sie umfasst Authentifizierungsbildschirme, Suchergebnisse, Checkout, Validierung, Modals, Toast-Meldungen, Ladezustände, Consent-Banner, Dashboards, Diagramme, Tabellen, E-Mail, Kanban, Kalender, Karten, Fotos, mehrsprachige OCR, Okklusion, Sicherheits-Challenges und die Kalibrierung von Unsicherheit.

[Die Suite ist öffentlich auf GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Trainings- und Validierungsbilder wurden auf exakte und wahrgenommene Überlappung mit diesen 100 Fällen geprüft. Der Benchmark lief erst nach der Checkpoint-Auswahl; er wurde nicht als Trainings-Loss oder als Early-Stopping-Orakel benutzt.

Diese Trennung ist wichtig. Ohne sie könnte „44/100“ einfach bedeuten, dass das Modell unseren Release-Test auswendig gelernt hat.

## Runde eins: ein 20K-Ziel, 16,646 akzeptierte Beispiele

Das erste Korpus war als Browser-GUI-Datensatz mit etwa 20K geplant. Lizenzprüfungen, Deduplizierung, strukturelle Validierung und Label-Review ließen **16,646 akzeptierte Zeilen** übrig:

| Quelle | Akzeptierte Zeilen | Rolle |
| --- | ---: | --- |
| HuggingFaceM4/WebSight | 9,561 | Breite Webseitenslayouts und Text |
| Farama Foundation MiniWoB++ | 4,592 | Kompakte Browser-Aufgaben und Steuerungen |
| docling-project/ScreenParse | 2,493 | Bildschirm-Parsing und GUI-Struktur |
| **Gesamt** | **16,646** | Erstes eingefrorenes Trainingskorpus |

Jeder Screenshot wurde mit WebBrains Produktions-System-Prompt und einer Lehrer-Antwort mit sechs Abschnitten gepaart. Die Antwort zählte genauso wie das Bild: Ein Modell kann einen Login-Bildschirm erkennen und trotzdem bei WebBrain scheitern, wenn es Labels erfindet, Blockierer auslässt oder die geforderten Abschnitte ignoriert.

Dieses erste LoRA-Fine-Tuning bewegte das Ergebnis der Release-Linie von **0/100 strengen Bestehens und 4.17% mittlerer Rubrik** auf **30/100 und 70.06%** unter demselben PyTorch/Transformers-Evaluationspfad. Das war nicht produktionsreif, aber es bewies, dass das kleine Basismodell erhebliche aufgabenspezifische Kapazität hatte.

## Runde zwei: die nützlichen Zeilen behalten, die Fehler anvisieren

Das 50K-Korpus warf Runde eins nicht weg. Es behielt die 16,646 geprüften Beispiele und fügte **33,354 gezielte Browser-GUI-Screenshots** hinzu, was genau 50,000 eindeutige Zeilen ergab:

| Komponente | Zeilen |
| --- | ---: |
| Geprüftes Korpus aus Runde eins | 16,646 |
| Gezieltes synthetisches Browser-GUI-Korpus | 33,354 |
| **Gesamt** | **50,000** |

„Synthetisch“ heißt hier nicht, dass ein Bildgenerator ungefähre Websites malte. Wir erzeugten kontrollierte HTML/CSS-Browser-Oberflächen und renderten sie als Screenshots in einem echten Browser. Das gab uns exaktes Wissen über die Labels, Zustände, Blockierer, deaktivierten Steuerungen, Overlays, Kontraste und mehrsprachigen Strings in jeder Szene.

Die gezielte Mischung konzentrierte sich auf die Fehlermodi, die Runde eins aufgedeckt hatte: 8,000 Beispiele mehrsprachige OCR, 4,500 Formulare, 3,500 Modal- und Consent-Zustände, 3,500 Tabellen, 2,500 Authentifizierungsszenen, 2,500 Ladezustände, 2,500 Dashboards, 2,500 Kalender, 1,500 Beispiele für Okklusion und Kontrast, plus allgemeine Browser-Beobachtungen.

Lehrer-Labels wurden hauptsächlich von `qwen/qwen3.6-35b-a3b` erzeugt, mit 366 akzeptierten Labels einer lokalen Q4-Variante. Strukturelle Filter und Grounding-Filter verwarfen fehlerhafte Ausgaben, aber Lehrer-Labels können weiterhin OCR-Fehler oder Halluzinationen enthalten; das Dataset Card sagt das ausdrücklich.

Die finale Aufteilung enthält **46,879 Trainingszeilen und 3,121 Validierungszeilen**, gruppiert nach Aufgabe/Website und dedupliziert über die Bildidentität.

[Der 50K-Datensatz ist auf Hugging Face veröffentlicht](https://huggingface.co/datasets/webbrain-one/webbrain-vl-2-450M-dataset), mit Provenienz auf Zeilenebene, Split-Metadaten, Lehrer-Identifikatoren und im Dataset Card dokumentierten Leakage-Prüfungen.

## Weniger als ein Prozent des Modells trainieren

Runde zwei nutzte überwachtes LoRA-Fine-Tuning auf einer RTX 4090 mit 24 GB VRAM:

| Einstellung | Wert |
| --- | --- |
| Basismodell-Checkpoint | LiquidAI/LFM2.5-VL-450M |
| Parameter gesamt | 452,847,616 |
| Trainierbare LoRA-Parameter | 4,128,768, etwa 0.91% |
| LoRA-Konfiguration | rank 16, alpha 32, dropout 0.05 |
| Effektive Batch-Größe | 16 |
| Precision | BF16 |
| Trainingsdauer | ein Epoch, 2,929 Schritte |
| Spitzen-VRAM | 23,272 MiB |

Der Validierungs-Loss verbesserte sich bis zum Ende weiter. Der deterministische Post-Training-Evaluator maß 0.326301 bei Schritt 2,500 und 0.324976 bei Schritt 2,929, also wählten wir den finalen Checkpoint, statt früh zu stoppen.

Nur der Adapter ist klein. Nach dem Merge bleibt das veröffentlichte Modell in derselben Klasse von 453M Parametern wie sein Basismodell; mehr Trainingsbeispiele ändern die Gewichte, nicht die Anzahl der Parameter.

## Was sich über die zwei Runden änderte

Der sauberste Linien-Vergleich nutzt denselben PyTorch/Transformers-Evaluator:

| Checkpoint | Trainingsbeispiele | Strenge Bestehens | Mittlere Rubrik | Fehler |
| --- | ---: | ---: | ---: | ---: |
| Fertiges LFM2.5-VL-450M | 0 | 0/100 | 4.17% | 0 |
| WebBrain V1 | 16,646 | 30/100 | 70.06% | 0 |
| **WebBrain V2** | **50,000** | **36/100** | **74.99%** | **0** |

Die erste Datenrunde brachte den dramatischen Gewinn. Die zweite brachte eine kleinere, aber reale Verbesserung auf derselben zurückgehaltenen Suite: sechs zusätzliche volle Bestehens und 4.93 Punkte mittlere Rubrik. Das ist eine vertraute Fine-Tuning-Kurve. Sobald ein kleines Modell die breite Aufgabe und die Ausgabe-Grammatik gelernt hat, verbessern mehr Daten vor allem schwierige Randfälle, statt den ersten Sprung zu wiederholen.

Der frühere [Benchmark kleiner Modelle](/blog/tiny-vision-models-qwen38-reference/) meldete den rohen 450M-Checkpoint bei 1/100 und 21.6% über MLX. Das ist ein anderer Inferenz- und Decoding-Stack als die PyTorch-Zeile der Release-Linie oben, deshalb ziehen wir die eine Zahl nicht von der anderen ab. Beide Messungen erzählen dieselbe praktische Geschichte: Das nicht feinabgestimmte Modell lag weit unter den browser-spezifischen Checkpoints.

## Das ausgelieferte WebGPU-Ergebnis

Trainingserfolg reicht nicht, wenn der Browser-Export einbricht. Wir mergten den Adapter, exportierten das Modell nach ONNX, hielten die Embeddings und den Vision-Encoder in FP16, um Detail in kleinem Text und GUI zu bewahren, und quantisierten den gemergten Decoder zu symmetrischem Q4.

Das ausgelieferte Paket bestand einen echten Transformers.js/WebGPU-Smoke-Test und erzeugte dieses Release-Gate-Ergebnis:

| Deployment | Strenge Bestehens | Mittlere Rubrik | Sechs-Abschnitte-Vollständigkeit | Fehler |
| --- | ---: | ---: | ---: | ---: |
| WebBrain V2, PyTorch | 36/100 | 74.99% | — | 0 |
| **WebBrain V2, ONNX Q4/FP16** | **44/100** | **76.24%** | **87/100** | **0** |

![Strenge-Bestehens-Ergebnisse für webbrain-vl-2, drei Qwen-3.5-Größen, gemma4-e4b und lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Die ausgelieferte WebGPU-Zeile wird neben denselben Kompaktmodell-Benchmark-Ergebnissen gezeigt, die wir im erweiterten Vergleich verwenden.*

Quantisierung verspricht normalerweise keine höhere Qualität. Autoregressive Generierung kann sich mit numerischem Format, Runtime-Kernels und Decoding-Verhalten verschieben, und in dieser Suite überschritten diese Verschiebungen zufällig mehr strenge Schwellen. Wir veröffentlichen beide Zeilen, statt so zu tun, als sei eine Runtime eine universelle Eigenschaft des Checkpoints.

[Das gemergte Modell](https://huggingface.co/webbrain-one/webbrain-vl-2-450M) und [das WebGPU-fertige ONNX-Paket](https://huggingface.co/webbrain-one/webbrain-vl-2-450M-onnx) sind beide auf Hugging Face verfügbar.

## Ein 450M-Spezialist gegen deutlich größere Modelle

Das feinabgestimmte 450M-Modell tat etwas, das die rohe Größe nicht vorhersagt. Sein ausgeliefertes Ergebnis von 44/100 liegt in derselben Bandbreite strenger Bestehens wie Qwen 3.5 2B mit 39/100 und Gemma 4 E4B mit 41/100. Qwen und Gemma behalten höhere mittlere Rubrik-Werte, deshalb ist die richtige Behauptung aufgabenspezifische Gleichwertigkeit, nicht universelle Überlegenheit.

![Streuung von Leistung gegen Parameterzahl für webbrain-vl-2, Qwen 3.5, gemma4-e4b und lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Mit Parametern auf der X-Achse und strengen Bestehens auf der Y-Achse steht das browser-spezifische 450M-Modell oben links für sich. Gemma E4B ist in seiner effektiven 4B-Klasse gezeigt.*

Das Ergebnis gegen LFM2.5-VL-3B ist dramatischer. Der 3B-MLX-Lauf erzielte 0/100 strenge Bestehens und eine mittlere Rubrik von 7.76%, weil er den geforderten nummerierten Sechs-Abschnitte-Vertrag wiederholt ignorierte. WebBrain V2 folgte diesem Vertrag deutlich zuverlässiger und erzielte 44/100, obwohl es etwa ein Siebtel so viele Parameter hat.

Das beweist **nicht**, dass 450M allgemein ein stärkeres Vision-Modell ist als LFM 3B. Es beweist etwas für Produkt-Engineering Nützlicheres: Unter WebBrains exaktem Browser-Observation-Prompt und Grader ist der kleinere Spezialist deutlich wirksamer als der größere fertige Checkpoint.

Lob an Liquid AI. Ein Fine-Tuning kann nur Kapazität und Anpassungsfähigkeit freilegen, die im Basismodell existieren. LFM2.5-VL-450M gab uns von beidem genug, um einen nützlichen Browser-Spezialisten zu bauen, ohne die Erweiterung in eine mehr Gigabyte große Inferenz-Maschine zu verwandeln.

## Ein deutlich günstigerer WebBrain-Stack

WebBrain kann Planung und Vision trennen, statt für jeden Turn ein multimodales API zu bezahlen:

1. Führe die Haupt-Schleife aus Text und Tools über einen günstigen gehosteten Planner wie [Poolside Laguna S 2.1 auf OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark/) aus.
2. Route die Minderheit der Aufrufe, die tatsächlich Pixel brauchen, lokal über WebGPU an WebBrain VL 2 450M.
3. Belege wirkungsstarke Beobachtungen weiter mit DOM, Accessibility und browser-nativem Zustand.

Die Ökonomie ist attraktiv. Unser gespeicherter Replay des Laguna-S-Planners mit hohem Reasoning über 100 Fälle meldete **$0.0227**, während ein separater 100-Fall-Planner-Replay mit GPT-5.6 Luna Pro **$0.228** meldete—etwa zehnmal so viel. Diese Läufe nutzten unterschiedliche Benchmark-Revisionen und sollten nicht als kontrollierter Billing-Vergleich behandelt werden, aber sie zeigen die Größenordnung der verfügbaren Budgetstufe. OpenRouter-Preise und Cache-Verhalten können sich ebenfalls ändern.

Die lokale Vision-Seite fügt nach dem Modell-Download keine entfernte Image-Token-Rechnung hinzu. Das macht es plausibel, WebBrain mit einem günstigen Text-only-API und privatem lokalem Screenshot-Fallback bei etwa einer Größenordnung niedrigeren beobachteten Planner-Kosten als ein ohnehin wirtschaftlicher gehosteter Weg wie Luna zu betreiben, ohne visuelle Rekonstruktion ganz aufzugeben.

Wenn du ein starkes lokales multimodales Modell betreiben kannst oder ein Frontier-Vision-API bevorzugst, bleiben das ausgezeichnete Optionen. Der Punkt ist, dass sie nicht mehr die einzige stimmige Art sind, einem Browser-Agenten Augen zu geben.

## Was das Experiment uns lehrte

Mehr Parameter sind ein leistungsstarker General-Purpose-Prior. Bessere Daten sind ein leistungsstarker produktspezifischer Prior.

Das fertige 450M-Modell war für WebBrains Screenshot-Vertrag nicht gut genug. Die ersten 16,646 akzeptierten Beispiele brachten ihm die Aufgabe bei. Das 50K-Korpus verbreiterte schwierige Browser-Zustände und verbesserte das zurückgehaltene Ergebnis erneut. Der ONNX-Export bewahrte—und verbesserte in diesem Release-Lauf sogar leicht—das Verhalten in der Runtime, die Nutzer tatsächlich ausführen.

Das ist die Kraft des Fine-Tunings: nicht 450M universell gleich 4B zu machen, sondern 450M ungewöhnlich gut in genau der Aufgabe zu machen, die dein System braucht.

Tags: #WebBrain #LFM25VL #LiquidAI #FineTuning #LoRA #WebGPU #ONNX #BrowserVision #LocalAI #TeacherDistillation

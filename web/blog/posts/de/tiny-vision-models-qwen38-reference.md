---
title: >
  Kleine Vision-Modelle im Vergleich: LFM 2.5 VL vs Qwen 3.5 0.8B
slug: tiny-vision-models-qwen38-reference
sortOrder: -220
date: 2026-08-21
readTime: 7 min read
description: >
  Qwen 3.8 27B setzte in WebBrains Browser-Vision-Benchmark mit 100 Fällen eine starke Referenz von 74/100. Wir vergleichen es mit Qwen 3.5 0.8B und den lokalen VLMs mit 450M und 1.6B von Liquid AI — und erklären, warum ein schwacher Benchmark-Wert trotzdem einen nützlichen Fallback beschreiben kann.
excerpt: >
  Qwen 3.8 27B ist klar besser. Die Überraschung: Qwen 3.5 0.8B und die winzigen LFM2.5-VL-Modelle können noch immer verwertbaren Browser-Zustand rekonstruieren — besonders dann, wenn Vision ein lokaler Fallback ist und nicht der gesamte Agent.
titleTag: >
  Kleine Vision-Modelle im Vergleich: LFM 2.5 VL vs Qwen 3.5 0.8B - WebBrain-Blog
ogTitle: >
  Kleine Vision-Modelle im Vergleich: LFM 2.5 VL vs Qwen 3.5 0.8B
ogDescription: >
  Ein strenger WebBrain-Vision-Benchmark mit 100 Fällen lässt Qwen 3.8 27B deutlich vorn liegen und zeigt, wo lokale Modelle unter 2B in einem Browser-Agenten dennoch ihren Platz verdienen können.
twitterTitle: >
  Kleine Vision-Modelle im Vergleich: LFM 2.5 VL vs Qwen 3.5 0.8B
twitterDescription: >
  Qwen 3.8 27B erzielte 74/100. Qwen 3.5 0.8B erzielte 20. Die winzigen LFM2.5-VL-Modelle erzielten weniger — aber Fallback-Vision ist ein anderes Produktproblem.
keywords:
  - WebBrain
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
  - local vision model
  - WebGPU
  - browser agent
  - Apocalypse Mode
  - vision benchmark
tags:
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Kleine Vision-Modelle sind kein Ersatz für eine Frontier-API oder ein starkes lokales Modell wie Qwen 3.8 27B.** Unser neuer Benchmark mit 100 Fällen macht das deutlich. Er zeigt auch etwas Nützlicheres: Ein winziges Modell kann gut genug sein, wenn Vision ein gelegentlicher lokaler Fallback ist und nicht das Gehirn, das die gesamte Browser-Sitzung steuert.
---

## Das Ergebnis auf einen Blick

Wir haben eine neue Suite aus 100 Fällen rund genau den Screenshot-Beschreibungs-Call gebaut, den WebBrain für `inspect_viewport`, Screenshot-Tools und automatisches Screenshot-Routing nutzt. Der [vollständige Benchmark — Bilder, Bewertungsraster, Validierung und Runner — ist auf GitHub verfügbar](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Die Fälle steigern sich von großen, offensichtlichen Bedienelementen zu dichten Tabellen, Diagrammen, mehrsprachigem OCR, Overlays, widersprüchlichen Signalen, Verdeckungen und bewusst unlesbarem Text.

[Qwen 3.8 27B NVFP4](https://huggingface.co/unsloth/Qwen3.8-27B-NVFP4) ist die Hauptreferenz. Es ist das Ergebnis, gegen das wir die kleinen Modelle vergleichen — nicht die Behauptung, dass jedes 27B-Deployment oder jede API dieselbe Zahl hervorbringen würde.

| Modell | Parameter | Bestanden | Mittlere Rasterpunktzahl | Einordnung |
| --- | ---: | ---: | ---: | --- |
| **Qwen 3.8 27B NVFP4** | 27B | **74/100** | **93.2%** | Starke lokale Referenz |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | **20/100** | 41.6% | Unerwartet fähiger Winzling |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | **12/100** | **44.4%** | Bessere Teildeckung, niedrigere strenge Bestehensrate |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | **1/100** | 21.6% | Sehr kleiner Fallback, kein allgemeiner VLM-Ersatz |

Wir vergleichen hier bewusst nicht die Latenz. Qwen 3.8 27B lief als NVFP4 über vLLM auf einer Remote-GPU; Qwen 3.5 0.8B lief über LM Studio; die LFM-Zeilen nutzten MLX. Das sind unterschiedliche Maschinen, Quantisierungen und Inference-Stacks. Der Qualitätsvergleich ist trotzdem nützlich, weil jede Zeile dieselben 100 Bilder, denselben Production-Prompt und denselben deterministischen Grader erhielt. Die Geschwindigkeitszahlen wären kein kontrollierter Modellvergleich.

## Was „bestanden“ bedeutet

Das ist kein allgemeines Image-Captioning-Ranking. Es prüft einen schmalen, aber wichtigen Browser-Agenten-Vertrag.

Für jeden 1280×720-Viewport muss das Modell sechs strukturierte Abschnitte zurückgeben: Seitenzweck, exakter sichtbarer Text, Eingabefelder, Zustandssignale, Blocker und Unbekanntes. Der Grader prüft gewichtete Fakten und markiert kritische Fehler. Eine flüssige Antwort besteht nicht, wenn sie den blockierenden Modal übersieht, ein exaktes Button-Label verändert, einen Status der falschen Tabellenzeile zuordnet oder bewusst unlesbaren Text selbstbewusst errät.

Diese Strenge erklärt, warum die mittlere Rasterpunktzahl neben der binären Bestehensrate zählt. LFM2.5-VL-450M bestand nur einen Fall, aber die mittlere Punktzahl von 21.6% zeigt, dass es noch immer nützliche Beweisstücke extrahierte. LFM2.5-VL-1.6B hatte eine etwas höhere mittlere Punktzahl als Qwen 3.5 0.8B, doch Qwen überschritt die volle Erfolgsschwelle häufiger. Qwens nützliche Fakten konzentrierten sich mehr auf vollständige Antworten; das 1.6B-LFM verteilte mehr Teilpunkte über die Suite.

## Qwen 3.8 27B ist die klare Referenz

Qwen 3.8 27B bestand 74 Fälle und hielt eine mittlere Rasterpunktzahl von 93.2%. Wichtiger noch: Es blieb nützlich, als die Suite schwerer wurde: 85% bei einfachen Fällen, 80% bei Basis- und mittleren Fällen, 70% bei fortgeschrittenen Fällen und 55% beim anspruchsvollen letzten Fünftel.

Es räumte mehrere browserrelevante Kategorien ab: Dashboards, Diagramme, Datentabellen, Kanban-Boards, Toast-Benachrichtigungen, Consent-Banner, normale Fotos und kontrastarmes oder verdecktes Content. Diese Breite ist das, wie ein primäres lokales Vision-Modell aussehen sollte. Es liest nicht bloß großen Text; es erhält Beziehungen und Zustände über verschiedene Interface-Typen hinweg.

Wenn du Qwen 3.8 27B lokal ausführen kannst, ist es die naheliegende Wahl unter diesen vieren. Eine starke Frontier-Vision-API ist auch eine vernünftige Wahl, wenn lokale Hardware, Setup-Zeit oder Modellspeicher wichtiger sind als Screenshots auf dem Gerät zu behalten.

## Qwen 3.5 0.8B ist die Überraschung

Das interessante Ergebnis bei den kleinen Modellen ist Qwen 3.5 0.8B. Zwanzig bestandene Fälle von 100 sind meilenweit von der 27B-Referenz entfernt, aber für ein Modell unter einer Milliarde Parametern bemerkenswert.

Seine Fähigkeit war nicht gleichmäßig verteilt. Es bestand alle fünf Datentabellen-Fälle, vier von fünf Foto-Verstehens-Fällen und drei von fünf Karten-und-Reisefällen. Bei Authentifizierung, Checkout, Modals, Consent, E-Mail, Kanban, mehrsprachigem OCR und Unsicherheits-Kalibrierung war es deutlich weniger zuverlässig.

Dieses Profil macht es zum Kandidaten für gezieltes Routing, nicht zu einem universellen Vision-Backend. Wenn WebBrain bereits weiß, dass die aktuelle Aufgabe Zeilenextraktion, ein einfaches Foto oder eine Karte ist, kann das 0.8B-Modell überraschend gute Belege liefern. Wenn die Aufgabe von einem flüchtigen Fehler, einem Blocker oder exaktem kleinem UI-Text abhängt, rät der Benchmark davon ab, ihm allein zu vertrauen.

Wir haben Qwen 3.5 0.8B noch nicht in den WebGPU-Pfad von WebBrain eingebunden. Die Auslieferung über LM Studio oder vLLM ist unkompliziert, aber den vollständigen multimodalen Stack in die Browser-Runtime zu integrieren, ist ein anderes Engineering-Problem. Das Ergebnis ist stark genug, dass wir die Erkundung für lohnenswert halten.

## Die LFM-Ergebnisse sind eine Baseline, keine Obergrenze

Die rohen LFM2.5-VL-Zahlen sind bescheiden. Das 1.6B-Modell bestand 12 Fälle; das 450M-Modell einen. Das größere LFM war bei Fotos, Tabellen, Kanban-Boards und Karten am nützlichsten. Der 450M-Checkpoint rekonstruierte häufig etwas sichtbaren Text oder den groben Seitenzustand, scheiterte aber am vollständigen Vertrag — besonders an exakten Labels, Blockern und Unsicherheit.

Wir sollten dazu ehrlich sein. LFM2.5-VL-450M ist nicht nahe an Qwen 3.8 27B, und dieser Run rechtfertigt nicht, es als allgemeinen Ersatz für ein Frontier-VLM zu behandeln.

Es ist auch nicht das Ende der LFM-Geschichte. Liquid AI empfiehlt ausdrücklich Use-Case-Fine-Tuning für beide Checkpoints, 450M und 1.6B, und veröffentlicht Pfade für überwachtes Fine-Tuning. Wir haben die Modelle von der Stange getestet. Wir haben sie noch nicht auf WebBrains Screenshot-Format, Zustände von Bedienelementen, Disziplin bei exakten Labels, Blocker-Erkennung oder das Verhalten „nicht raten“ feinabgestimmt.

Das macht diese Ergebnisse zu einer nützlichen Ausgangsaufnahme. Ein WebBrain-spezifischer Trainingssatz könnte direkt die Fehler anvisieren, die dieser Benchmark aufdeckt. Fine-Tuning ist keine Garantie, und jede Verbesserung müsste dieselbe zurückgehaltene Suite überstehen, aber die LFM-Familie ist für dieses Experiment ungewöhnlich praktisch, weil die Checkpoints klein und ausdrücklich zur Anpassung gedacht sind.

## Warum WebBrain den 450M-Fallback trotzdem ausliefert

WebBrain beauftragt das Vision-Modell nicht, den gesamten Agenten zu steuern. Der Haupt-Planner wählt weiterhin Tools, denkt über die Historie nach und entscheidet, was als Nächstes geschieht. Browser-Zustand lässt sich oft aus der URL, dem Seitentext, dem DOM, dem Accessibility-Tree und Tool-Ergebnissen rekonstruieren. Vision kommt ins Spiel, wenn diese Quellen unvollständig sind: Canvases, Diagramme, ausgewählte Zustände, visuelle Blocker, kaputte Semantik oder ein Screenshot nach einer wichtigen Zustandsänderung.

Das bedeutet, dass das lokale Vision-Modell verhältnismäßig selten genutzt wird. Seine Aufgabe ist es, visuelle Belege hinzuzufügen, wenn der gewöhnliche Browser-Lesepfad nicht ausreicht.

Für diese Rolle hat LFM2.5-VL-450M drei Produktvorteile, selbst wenn seine strenge Benchmark-Punktzahl schwach ist:

- **Es ist klein genug für einen Fallback im Browser.** Das ONNX-Paket von WebBrain ist etwa 770 MB groß und läuft über WebGPU auf unterstützten Chromium-Systemen.
- **Screenshots können auf dem Gerät bleiben.** Die visuelle Beobachtung wird zum Textkontext für den ausgewählten Planner, statt einen Bild-Upload zu einem Remote-Dienst zu erfordern.
- **Es teilt sich eine Familie mit dem Offline-Text-Stack von WebBrain.** [Apocalypse Mode](/blog/why-we-built-apocalypse-mode) nutzt LFM2.5 2.6B für lokale Textgenerierung und kann sie mit Offline-Retrieval aus installierten Wikipedia- und Dokumenten-Indizes anreichern. Der Vision-Sidecar mit 450M gibt diesem robusten lokalen Stack ein kompaktes Paar Augen.

In einem Offline- oder verschlechterten Netzwerkszenario ist der Vergleich nicht immer „450M gegen die beste API“. Er kann lauten: „450M gegen gar kein Vision-Modell“. Der Benchmark sagt uns, seine Aussagen eng und seine Ausgaben belegt zu halten; er sagt nicht, dass der Fallback wertlos ist.

## Ein praktischer Split-Stack

Unsere bevorzugte Architektur bleibt modular:

1. Nutze **Qwen 3.8 27B lokal**, wenn du die Hardware hast und eine starke private multimodale Referenz willst.
2. Nutze eine **Frontier-Vision-API**, wenn du verwaltete Qualität bevorzugst und den Bilddaten-Pfad des Anbieters akzeptierst.
3. Oder koppele einen günstigen Text-only-Planner — wie [Laguna S 2.1 über OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark) — mit WebBrains lokalem LFM2.5-VL-450M-Fallback.

Die dritte Option wird leicht unterschätzt. Ein Browser-Agent muss nicht für jeden Planungsturn einen bildfähigen Call einkaufen, wenn nur eine Minderheit der Zustände Pixel-Inspektion erfordert. Ein günstiges Textmodell kann die Hauptschleife fahren; der lokale Sidecar kann die visuelle Lücke nur dann füllen, wenn nötig.

WebBrain arbeitet auch an größeren modell-spezifischen Vision-Pfaden. Experimentelle Checkpoints für [Laguna XS 2.1 Vision](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) und [DeepSeek V4 Flash Vision](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4) sind auf unserer Hugging-Face-Seite verfügbar. Diese Projekte zielen darauf ab, starke Text-first-Modelle nativ für Screenshots nutzbar zu machen, statt dauerhaft von einem separaten winzigen Captioner abzuhängen.

Die aktuelle Bonsai 27B-Option steht getrennt von diesem Vergleich. Sie ist ein Beta-, Text-only-Pfad für WebBrains lokalen Stack, also ersetzt sie den Vision-Fallback nicht und gehört nicht in diese Vision-Tabelle.

## Fazit

Kleine Modelle ersetzen keine Frontier-APIs oder ein neues lokales Modell wie Qwen 3.8 27B. Das ist auch nicht ihre Bestimmung.

Qwen 3.8 27B ist in diesem Run die klare Qualitätswahl. Qwen 3.5 0.8B ist das überraschendste kleine Modell und verdient mehr Arbeit, besonders wenn wir seine Browser-/WebGPU-Integration praktisch machen können. LFM2.5-VL-1.6B ist ein nützliches Anpassungsziel. LFM2.5-VL-450M hat heute eine schlechte strenge Erfolgsrate, bleibt aber klein, privat, offline verfügbar und kann partielle visuelle Belege rekonstruieren, wenn WebBrains normale Seiten-Lese-Tools nicht ausreichen.

Das bedeutet „es funktioniert“ hier. Nicht, dass ein 450M-Modell zu einem 27B-Modell wird, und nicht, dass eine glückliche Caption es vertrauenswürdig macht. Es bedeutet, dass das System teure oder schwergewichtige Vision für die Fälle reservieren kann, die sie brauchen, einen kompakten Fallback auf dem Gerät behalten, dessen Beobachtungen mit browser-nativen Belegen abgleichen und den kleinen Checkpoint durch aufgabenspezifisches Fine-Tuning mit der Zeit verbessern kann.

Tags: #WebBrain #Qwen38 #Qwen35 #LFM25VL #WebGPU #LocalAI #VisionLanguageModel #BrowserAgent #ApocalypseMode

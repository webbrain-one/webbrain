---
title: >
  WebBrain 31 bringt Offline-WebGPU-Vision in Nur-Text-Modelle
slug: webbrain-31-offline-webgpu-vision
sortOrder: -170
date: 2026-08-14
readTime: 5 min read
description: >
  WebBrain 31.0.0 ergänzt optionale Offline-Vision auf Basis von WebGPU und Liquid AIs sub-1GB LFM2.5-VL-450M und gibt starken Nur-Text-Modellen eine lokale visuelle Schicht.
excerpt: >
  WebBrain 31.0.0 kann ein leichtgewichtiges Vision-Modell lokal über WebGPU ausführen und dessen visuelle Beobachtungen an den ursprünglichen Nur-Text-Planer übergeben. Das macht günstige Modelle wie DeepSeek V4 Flash und Laguna S 2.1 leistungsfähiger, ohne sie in größere multimodale Checkpoints zu verwandeln.
titleTag: >
  WebBrain 31 Offline-WebGPU-Vision für Nur-Text-Modelle - WebBrain-Blog
ogTitle: >
  WebBrain 31 bringt Offline-WebGPU-Vision in Nur-Text-Modelle
ogDescription: >
  Liquid AIs sub-1GB LFM2.5-VL-450M gibt WebBrain eine optionale lokale visuelle Schicht, während das ursprüngliche Textmodell des Nutzers der Planer bleibt.
twitterTitle: >
  WebBrain 31: Offline-WebGPU-Vision für Nur-Text-Modelle
twitterDescription: >
  Eine leichtgewichtige lokale visuelle Schicht bedeutet, dass günstige Nur-Text-Planer den visuellen Browserzustand verstehen können, ohne auf einen größeren multimodalen Checkpoint zu wechseln.
keywords:
  - WebBrain 31
  - WebGPU
  - offline vision
  - Liquid AI
  - LFM2.5-VL-450M
  - DeepSeek V4 Flash
  - Laguna S 2.1
  - local AI
  - browser agent
  - text-only model
tags:
  - WebBrain 31
  - WebGPU
  - Liquid AI
  - LFM2.5-VL-450M
html: true
lede: >
  **WebBrain 31.0.0 ergänzt optionale Offline-Vision auf Basis von WebGPU.** Es nutzt Liquid AIs [LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M), ein Vision-Sprachmodell mit 450M Parametern, dessen Gewichte unter einem Gigabyte liegen. Es ist klein genug, um als lokale visuelle Schicht im Browser zu laufen, und zugleich fähig genug für das Screenshot-Verständnis und das visuelle Grounding, die ein Browser-Agent braucht.
---

## Vision von WebBrain, Planung von Ihrem Modell

Der wichtige Teil dieses Designs ist, dass das lokale Vision-Modell Ihr Hauptmodell nicht ersetzt.

WebBrain nutzt LFM2.5-VL-450M, um den visuellen Browserzustand zu inspizieren—Screenshots, sichtbare Steuerelemente, Layout-Beziehungen, ausgewählte Elemente, Dialoge, Diagramme, Canvases und andere Details, die möglicherweise weder im Seitentext noch im Accessibility-Baum erscheinen. Anschließend wandelt es diese Beobachtungen in Text um, den das Hauptmodell verarbeiten kann.

Das schafft eine klare Arbeitsteilung:

1. **LFM2.5-VL-450M sieht die Seite lokal.** Der Vision-Schritt läuft über WebGPU auf dem Gerät des Nutzers.
2. **WebBrain wandelt den nützlichen visuellen Zustand in Kontext um.** Der Planer erhält die Informationen, die er braucht, ohne native Bildeingabe zu erfordern.
3. **Das ursprüngliche Modell des Nutzers entscheidet, was zu tun ist.** Sein Checkpoint, Serving-Setup und Nur-Text-Schnittstelle können unverändert bleiben.

Mit anderen Worten: WebBrain liefert die Augen, während das von Ihnen gewählte Modell das Gehirn bleibt.

## Wie es in WebBrain 31 aussieht

In aktuellen Versionen befindet sich die Einstellung unter **Settings → Models → Vision**. Der Tab hieß in WebBrain 31.0.0 Multimodal. Aktivieren Sie **LFM2.5-VL local fallback**, um das ONNX-Modell auf Ihrer GPU auszuführen. Der aktive Provider kümmert sich weiterhin um Planung und Tool-Aufrufe; der In-Browser-Fallback liest Screenshots lokal.

<figure>
  <img src="/assets/webbrain-31-lfm25-vl-local-fallback-settings.png" alt="WebBrain 31.0.0 Multimodal-Vision-Einstellungen mit aktiviertem LFM2.5-VL local fallback" width="1586" height="1384" loading="lazy">
  <figcaption>WebBrain 31.0.0 mit aktiviertem LFM2.5-VL local fallback. Screenshots bleiben auf dem Gerät, während der ursprüngliche aktive Provider weiterhin für Planung und Tool-Aufrufe zuständig ist.</figcaption>
</figure>

## Warum ein so kleines Vision-Modell ausreicht

LFM2.5-VL-450M nutzt einen 350M-Sprach-Backbone mit einem 86M-Parameter SigLIP2-Vision-Encoder. Die Model Card von Liquid AI meldet stärkere Vision-Leistung in der realen Welt als die vorherige LFM2-VL-450M-Generation, zusammen mit verbessertem Instruction Following, mehrsprachigem visuellem Verständnis, Objekterkennung und Bounding-Box-Vorhersage.

Es soll keinen Frontier-Planer ersetzen, und genau deshalb passt es in diese Architektur. WebBrain braucht vom lokalen Modell die Extraktion nützlicher visueller Belege: welcher Text sichtbar ist, welches Steuerelement ausgewählt aussieht, wo ein Dialog die Seite blockiert, ob ein Fehlerzustand aufgetreten ist, oder was ein Diagramm und ein Canvas zeigen. Das größere Textmodell kann die Planung über längere Horizonte, die Tool-Auswahl und das Reasoning übernehmen.

Das ONNX-Paket, das WebBrain nutzt, lädt bei erster Verwendung etwa 770 MB von Hugging Face herunter und cached es dann lokal. Der Download läuft im Hintergrund, Sie können also zu anderen Tabs wechseln oder Settings schließen, während er weiterläuft—halten Sie einfach Chrome offen. Einmal gecached, liefert es Vision, ohne Screenshots an eine Remote-Vision-API zu senden. Wenn der Hauptplaner ebenfalls lokal ist, kann der komplette WebBrain-Workflow auf dem Gerät bleiben.

## Das macht starke Nur-Text-Modelle deutlich nützlicher

Unsere jüngsten Benchmarks deuten immer wieder auf dieselbe Chance: Einige der besten Preis-Leistungs-Ergebnisse stammen von Modellen, deren Hauptbegrenzung nicht die Planungsqualität ist, sondern das Fehlen von Bildeingabe.

In unserem [aktuellen Planner-Benchmark mit dreizehn Modellen](/blog/american-chinese-open-model-frontier-gap-benchmark) **belegte DeepSeek V4 Flash den ersten Platz nach Exact-Action-Konsens der Peers**. Die vollständige Replay der 100 Fälle kostete etwa fünf Cent. Es war schnell, günstig und hochgradig konkurrenzfähig—aber Nur-Text.

**[Poolside Laguna S 2.1 zeigte einen ähnlichen Kompromiss in seiner Klasse.](/blog/poolside-laguna-s-openrouter-planner-benchmark)** Es erreichte 71% Sonnet-Alignment in unserem Run mit angefordertem hohem Reasoning, antwortete mit einer Medianzeit von 1.52 Sekunden, und die Replay der 100 Fälle kostete weniger als drei Cent. MiniMax M3 erzielte in diesem eingefrorenen Test vier Punkte mehr, aber seine gespeicherte Replay kostete $1.06. Lagunas OpenRouter-Route war ebenfalls Nur-Text.

Das sind unterschiedliche Benchmark-Perspektiven, daher sollten die Prozentwerte nicht zu einem Ranking kombiniert werden. Das konsistente Produktsignal ist entscheidend: DeepSeek V4 Flash und Laguna S 2.1 schnitten beide für ihre jeweilige Klasse und Preisstufe gut ab, während sie dramatisch weniger kosteten als starke Peers. Bei beiden war Vision die auffällig fehlende Fähigkeit.

Dieses Fehlen von Vision zählte. Ein Browser-Agent kann oft aus URLs, Seitentext, DOM und Accessibility-Daten handeln, aber manche entscheidenden Informationen existieren nur visuell: eine Canvas-gerenderte Oberfläche, ein kaputter Accessibility-Baum, ein ausgewählter Tab, eine deaktivierte Schaltfläche, ein Drag-Ziel, ein Diagramm oder der Endzustand nach einer Aktion.

WebBrain 31 verändert die Gleichung der Modellauswahl. Statt von einem starken, günstigen Textmodell zu einer größeren oder teureren multimodalen Variante zu wechseln, können Nutzer das ursprüngliche DeepSeek V4 Flash, Laguna S 2.1 oder ein anderes Nur-Text-Modell behalten und WebBrain den fehlenden visuellen Kontext lokal bereitstellen lassen.

## Günstiger, privater und flexibler

Die Trennung von Vision und Planung hat drei praktische Vorteile:

- **Geringere Kosten.** Visuelles Verständnis erfordert keinen bezahlten Bild-Aufruf pro Screenshot, und Nutzer können eine günstige Nur-Text-Route für die Haupt-Agent-Schleife behalten.
- **Mehr Privatsphäre.** Wenn Offline-Vision aktiviert ist, werden Screenshots auf dem Gerät verarbeitet, statt zu einem Vision-Provider hochgeladen zu werden. Ist der Planer remote, folgt dessen normaler Textkontext weiterhin dem Datenpfad dieses Providers; das Bild selbst muss das nicht.
- **Mehr Wahl.** Nutzer müssen nicht auf ein spezielles Vision-Fine-Tune warten oder von einem Modell abrücken, das für ihre Aufgaben bereits gut performt. Der ursprüngliche, unveränderte Text-Checkpoint kann bleiben.

Das ist auch ein nachhaltigerer Weg, WebBrain zu verbessern. Eine leichtgewichtige visuelle Schicht kann vielen verschiedenen Planern dienen, sodass jeder starke Nur-Text-Release zu einer vollständigeren Browser-Agent-Option wird, ohne dass für jedes Modell ein neuer multimodaler Aufsatz nötig wäre.

## Jetzt verfügbar in WebBrain 31.0.0

Offline-WebGPU-Vision ist in WebBrain 31.0.0 optional. Nutzer mit kompatibler Browser- und Geräteunterstützung können das lokale Modell unter **Settings → Models → Vision** aktivieren, während bestehende lokale und gehostete Vision-Konfigurationen für Menschen verfügbar bleiben, die sie bevorzugen oder ein anderes Fähigkeitsprofil brauchen.

Wir teilen weiterhin Kompatibilitätshinweise und echte WebBrain-Vision-Ergebnisse, je mehr Leute den lokalen Fallback nutzen.

Vor allem Dank an **Liquid AI**, LFM2.5-VL-450M quelloffen und frei verfügbar gemacht zu haben. Ein fähiges Vision-Modell unter einem Gigabyte ist das, was diese aufgeteilte Architektur praktisch macht, und die Veröffentlichung unter der LFM Open License gibt Projekten wie WebBrain ein Fundament zum Aufbauen.

Tags: #WebBrain #WebGPU #OfflineAI #LiquidAI #LFM25VL #LocalAI #BrowserAgent

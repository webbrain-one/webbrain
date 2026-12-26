---
title: >
  Vorstellung von OpenBonsai: Open-Source-Ternärquantisierung für winzige On-Device-Modelle
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai ist ein Open-Source-Framework unter Apache-2.0 für Ternärquantisierung, das 9B-Modelle wie Qwen3.5-9B von 18 GB auf etwa 2 GB komprimiert – auf einer einzelnen RTX 5090.
excerpt: >
  Prism ML hat gezeigt, dass 9B-Modelle mit Ternärgewichten in 2 GB passen können, aber die Kompressions-Pipeline blieb geschlossen. OpenBonsai ist ein Apache-2.0-Rezept, um eigene Modelle und Fine-Tunes zu ternarisieren.
titleTag: >
  Vorstellung von OpenBonsai: Open-Source-Ternärquantisierung - WebBrain-Blog
ogTitle: >
  Vorstellung von OpenBonsai: Open-Source-Ternärquantisierung für On-Device-Modelle
ogDescription: >
  OpenBonsai bringt offene Ternärquantisierung in lokale KI: komprimiere Qwen3.5-9B von ~18 GB auf ~2 GB in 5 Stunden auf einer einzelnen RTX 5090.
twitterTitle: >
  Vorstellung von OpenBonsai: Open-Source-Ternärquantisierung
twitterDescription: >
  Komprimiere 9B-Modelle auf ~2 GB mit offener Ternärquantisierung. OpenBonsai lässt dich eigene Modelle und Fine-Tunes mit Prism-ML-Kompatibilität ternarisieren.
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Unser langfristiges Ziel für WebBrain ist ein On-Device-WebGPU-Modell im Kern des Browser-Agenten.** Jüngste Experimente mit kombinierten Vision-Sprach- und Entscheidungsmodellen — darunter [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) und [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) — zeigen, dass kompakte Architekturen immer näher kommen. Aber kleine Modelle von Grund auf zu trainieren, ist nicht der einzige Weg: Die Verkleinerung leistungsfähiger Basismodelle durch Ternärquantisierung eröffnet einen völlig anderen Weg.
---

## Die fehlende Hälfte des Ternär-Rezepts

Prism ML hat mit seinen Ternary-Bonsai-Releases gezeigt, was Ternärquantisierung leisten kann: ein 9B-Modell in etwa 2 GB Speicher zu packen, indem die Gewichte auf Ternärwerte `{-1, 0, +1}` beschränkt werden.

Die Gewichte wurden offen veröffentlicht, aber die Kompressions-Pipeline blieb hinter verschlossenen Türen. Man konnte ein bestehendes Ternär-Checkpoint feinabstimmen, aber wenn man ein eigenes BF16-Modell oder ein spezialisiertes Fine-Tune trainiert hatte, gab es kein öffentliches Werkzeug, um es in dasselbe Format zu komprimieren. Der Weg von voller Präzision hin zu Ternärgewichten blieb eine proprietäre Blackbox.

Das war die Lücke, die wir schließen wollten.

## Kalibrierung anhand von Reasoning-Spuren

Ein kürzlich erschienenes Paper von Intel Labs China (Wang et al., *"Attend to Your Own Thoughts"*) lieferte die zentrale Erkenntnis.

Herkömmliche Post-Training-Quantisisierung bewertet die Wichtigkeit von Gewichten über generische Textkorpora. Wenn ein Modell jedoch auf Ternärpräzision komprimiert wird, verwässert eine generische Kalibrierung die nuancierten Aktivierungspfade, die das schrittweise Reasoning steuern. Wang et al. schlugen einen anderen Ansatz vor: die Kompression anhand der eigenen Reasoning-Spuren des Modells zu kalibrieren.

Indem der Quantisierer an die internen Aktivierungen angepasst wird, die beim echten Problemlösen erzeugt werden, schützt die Pipeline die Gewichte, die Entscheidungsfindung und Planung antreiben.

Wir haben diesen Ansatz in unserem Labor implementiert und iterativ verfeinert, wobei autonome Agent-Workflows den Experimentierzyklus beschleunigten.

## Was OpenBonsai liefert

Das Ergebnis ist **OpenBonsai**, ein Apache-2.0-Framework, das beliebige BF16-Modelle und Fine-Tunes in Ternärgewichte komprimiert, die mit der Laufzeitumgebung von Prism ML kompatibel sind.

Die ersten Ergebnisse auf Consumer-Hardware:

- **Qwen3.5-9B:** ~18 GB (BF16), komprimiert auf ~2 GB im Ternärformat.
- **Laufzeit:** Direkte Drop-in-Kompatibilität mit dem `llama.cpp`-Fork von Prism ML.
- **Hardware-Fußabdruck:** Die Kompression von Anfang bis Ende dauert ~5 Stunden auf einer einzelnen NVIDIA GeForce RTX 5090.
- **Portabilität:** Dieselbe Pipeline komprimierte Qwen3-8B ohne architekturspezifische Code-Anpassungen.

## Eine Forschungs-Vorschau

Dies ist eine Forschungs-Vorschau, kein fertiges Produkt. Während die komprimierten Modelle kohärente Generierungen mit einem Bruchteil des Speicherfußabdrucks erzeugen, bleibt im Vergleich zu unkomprimierten Basismodellen und den proprietären Releases von Prism ML ein messbarer Qualitätsunterschied.

Statt die Pipeline privat zu halten, bis jeder Benchmark gelöst war, veröffentlichen wir den Code, das erste Checkpoint und unsere Fehlerprotokolle. Das Repository dokumentiert unsere Benchmarks, bekannte Fehlermodi und Kalibrierungsexperimente, die sich nicht bewährt haben, und gibt der Community eine konkrete Basis, auf der sie aufbauen kann.

## Ressourcen und Checkpoints

Das Framework und die ersten Checkpoints sind ab heute verfügbar:

- 🤗 **Modell-Checkpoint:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **Code & Pipeline:** [esokullu/openbonsai auf GitHub](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **Projekt-Dokumentation:** [openbonsai.org](https://openbonsai.org)

Wenn du extreme Quantisierung erkundest oder Agenten auf Edge-Hardware betreibst, probiere es aus. Pull Requests und Replikationsberichte sind willkommen.

Schlagwörter: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain

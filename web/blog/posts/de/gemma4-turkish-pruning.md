---
title: >
  Gemma 4 26B-A4B so prunen, dass es auf kleinen GPUs läuft
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  Ein praktischer Expert-Pruning-Durchlauf mit Gemma 4 26B-A4B: Experten mit niedriger Aktivierung für türkische + englische Workloads entfernen, dann die Qualität mit einem kurzen LoRA-Heal zurückgewinnen.
excerpt: >
  Router-Hooks + Experten-Aktivierungstelemetrie + chirurgische Long-Tail-Entfernung + kurzer LoRA-Heal. Früher Durchlauf: 128→101 Experten pro Ebene, 26B→21B Parameter, ~11 GB als 4-Bit-GGUF, mit solider türkischer Sprachkompetenz und Code-Performance.
cardTitle: >
  Gemma 4 26B-A4B für kleine GPUs prunen: türkisch zuerst, sprachagnostischer MoE-Eingriff
titleTag: >
  Gemma 4 26B-A4B für kleine GPUs prunen: türkisch zuerst, sprachagnostisch - WebBrain-Blog
ogTitle: >
  Gemma 4 26B-A4B für kleine GPUs prunen
ogDescription: >
  128→101 Experten pro Ebene, 26B→21B Parameter, ~11 GB 4-Bit-GGUF. Router-Hooks + Long-Tail-Expertenentfernung + kurzer LoRA-Heal.
twitterTitle: >
  Gemma 4 26B-A4B für kleine GPUs prunen
twitterDescription: >
  Türkisch-zuerst-PoC, sprachagnostische Methode: Router-Telemetrie, chirurgisches Experten-Pruning, kurze LoRA-Recovery.
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  Ich prune Google Gemma 4 26B-A4B für einen türkischen + englischen Einsatz. Der Proof of Concept ist türkisch zuerst, aber die Methode ist sprachagnostisch: messen, welche Experten tatsächlich genutzt werden, den Long Tail entfernen und dann mit einem kurzen LoRA-Heal die Schnitte ausgleichen.
---

## Warum das bei MoE-Modellen funktioniert

MoE-Modelle entwickeln eine implizite Spezialisierung. In der Praxis trennen sich die Experten von Gemma 4 still nach Schriften und Mustern auf: CJK-Zeichen, Kyrillisch, Devanagari, arabische Schrift, Hangul und mehr. Für türkische + englische Workloads aktiviert ein relevanter Teil der Experten kaum.

## Methode

- Die Router anzapfen und Aktivierungsstatistiken pro Experte auf türkischen + Code- + Mathe- + weblastigen Daten sammeln.
- Experten mit geringem Nutzen im Long Tail gezielt auf Ebenen-Ebene beschneiden.
- Einen kurzen LoRA-Heal auf türkischen Instruktionsdaten fahren, damit sich das Modell an die reduzierte Expertenmenge anpasst.

## Frühe Ergebnisse

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> Experten pro Ebene</li>
        <li><strong>26B → 21B</strong> Parameter (~<strong>21%</strong> kleiner)</li>
        <li>Größe des 4-Bit-GGUF: ~<strong>11 GB</strong></li>
        <li>Passt auf <strong>24 GB</strong>-GPUs; möglich auf <strong>12 GB</strong> mit <strong>IQ4_XS</strong></li>
        <li>Türkische Sprachkompetenz + Code + Allgemeinwissen bleiben in praktischen Checks solide</li>
      </ul>
</div>

## Warum beschneiden + heilen statt neu trainieren oder einfach finetunen?

**Von Grund auf vor trainieren** dauert Monate und große Budgets und wirft den Wert des Gemma-Pretrainings weg. **Nur finetunen** behält das volle schwergewichtige Modell. **Beschneiden + heilen** bewahrt den wertvollen Kern und entfernt, was dieser Einsatz nicht nutzt.

## Warum das als Nächstes zählt

Auch wenn VRAM günstiger wird, wollen wir weiterhin spezialisierte kleinere Modelle Seite an Seite laufen lassen (Planer, Vision, Coder). Pruning ist das richtige operative Werkzeug: von einem starken Modell ausgehen und nur behalten, was der Aufgabe dient.

Modell-Link: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

Tags: #LLM #MoE #Pruning

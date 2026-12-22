---
title: Einführung von openfal für lokale Bild- und Videogenerierung
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  openfal stellt Bild- und Videomodelle über eine API im fal-Stil auf lokaler Hardware bereit, mit einer Anfrage-Warteschlange, einem Python-SDK und einem Browser-Studio.
excerpt: >
  Ein lokaler Inferenzserver für Qwen-Image-2.1, Wan 2.2 und MiniMax H3 mit einer API und Warteschlange, die Apps nutzen können.
keywords:
  - openfal
  - WebBrain
  - local inference
  - image generation
  - video generation
  - self-hosting
  - RTX 5090
tags:
  - openfal
  - image generation
  - video generation
---

**openfal** gibt Anwendungen eine lokale API zur Generierung von Bildern und Videos. Das Projekt entstand aus Anfragen nach Videoerklärungen in WebBrain. Die Offline-Bearbeitung dieser Anfragen erforderte eine Möglichkeit, die Mediengenerierung auf demselben Rechner wie dem Browser-Agenten auszuführen.

## Vom Prompt zur Datei

Apps können Aufträge über eine HTTP-API im fal-Stil oder das Python-SDK einreichen. Der Server gibt für jeden Auftrag in der Warteschlange eine Anfrage-ID zurück. Clients können den Status abfragen oder Server-Sent Events abonnieren und anschließend das fertige Bild oder Video abrufen. Das browserbasierte Studio ermöglicht es Entwicklern, dieselben Workflows interaktiv auszuprobieren.

Die API deckt die Generierung und Bearbeitung von Bildern mit Qwen-Image-2.1, die Videogenerierung mit Wan 2.2 sowie ausgewählte Bild- und Videoworkflows mit MiniMax H3 ab. Der Server lauscht standardmäßig auf localhost. Mit den erforderlichen Modelldateien und Eingaben auf der Festplatte kann die Generierung offline ausgeführt werden.

## Wie openfal den Speicher nutzt

Inspiriert unter anderem von Stratas Ansatz im Umgang mit Hardwaregrenzen kann openfal während der Inferenz Modellblöcke zwischen System-RAM und Rechengerät verschieben. Dadurch belegen weniger Modellgewichte gleichzeitig VRAM. Die Speicheranforderungen variieren je nach Modell und Konfiguration.

## Was die Tests auf der RTX 5090 gemessen haben

In den veröffentlichten Tests auf einer einzelnen RTX 5090 erreichte openfal durchschnittlich **3.98 Sekunden** pro warmer Qwen-Image-2.1-Turbo-Anfrage bei 1344 × 768 und acht Schritten. Der Benchmark vergleicht Latenz und Spitzen-VRAM über vier Workloads hinweg mit ComfyUI und vLLM-Omni. Die schnellste Engine variierte je nach Workload. Der Bericht erfasst Unterschiede bei den Engine-Einstellungen und den Längen der Videoausgaben. [RTX 5090 Benchmark-Bericht](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## openfal ausführen

- [Quellcode und Einrichtungsanleitung](https://github.com/webbrain-one/openfal)
- [Projektwebsite und Schnellstart](https://openfal.org/)

openfal ist ein unabhängiges Projekt. Der Servercode ist MIT-lizenziert, und die Modellgewichte behalten ihre Upstream-Lizenzen.

Wenn Sie einen Lauf auf einer kleineren GPU teilen, geben Sie das GPU-Modell, den verfügbaren VRAM, den Checkpoint und die Generierungseinstellungen an.

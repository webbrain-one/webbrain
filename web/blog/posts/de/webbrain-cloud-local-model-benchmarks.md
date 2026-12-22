---
title: >
  WebBrain Compass ist live, und das sind die lokalen Modelle, die wir als Nächstes benchmarken
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  WebBrain Compass ist im neuesten main-Branch jetzt live, sodass Sie WebBrain ausprobieren können, ohne ein lokales LLM laufen zu lassen oder einen eigenen API-Schlüssel mitzubringen. Die gehostete Route ist anfragebegrenzt, aber es reicht, um zu spüren, wie der Browser-Agent wirkt. Als Nächstes: Benchmarks für VibeThinker-3B, Gemma 4 12B Coder, DiffusionGemma 26B und Cohere North-Mini-Code 30B über praktische Local-VRAM-Bänder hinweg.
excerpt: >
  WebBrain Compass ist im neuesten main-Branch live, das heißt, Sie können WebBrain ohne lokales LLM oder API-Zugang ausprobieren. Es ist anfragebegrenzt, aber nützlich für einen ersten Blick. Wir stellen außerdem das nächste Local-Model-Benchmark-Set nach Hardware-Band auf: 4-12GB, 12-24GB und 24-64GB VRAM.
titleTag: >
  WebBrain Compass ist live, sowie die nächste Liste der Local-Model-Benchmarks - WebBrain-Blog
ogTitle: >
  WebBrain Compass ist live, sowie die nächste Liste der Local-Model-Benchmarks
ogDescription: >
  Probieren Sie WebBrain aus dem neuesten main-Branch ohne lokales LLM oder API-Schlüssel und verfolgen Sie dann unsere nächsten Benchmarks für praktische lokale Modelle nach VRAM-Stufe.
twitterTitle: >
  WebBrain Compass ist live
twitterDescription: >
  Für einen begrenzten ersten Blick sind kein lokales LLM und kein API-Schlüssel nötig. Als Nächstes: Local-Model-Benchmarks nach VRAM-Stufe.
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  Zwei Updates. Erstens: **WebBrain Compass ist jetzt live** im neuesten `main`-Branch, sodass Sie WebBrain ohne lokales LLM und ohne eigenen API-Zugang nutzen können. Es ist auf eine kleine Anzahl gehosteter Anfragen begrenzt, aber das reicht, um den Produkt-Loop zu sehen, den Browser-Agent-Flow zu testen und zu entscheiden, ob Sie ein eigenes lokales oder API-gestütztes Modell einbinden möchten. Zweitens: Unser nächster Benchmark-Durchlauf konzentriert sich auf die besten lokalen Modelle für die Hardware, die die Leute tatsächlich haben, gruppiert nach VRAM.
---

## WebBrain Compass ist live

Bisher bedeutete ein ernsthaftes Ausprobieren von WebBrain, dass man eines von zwei Dingen bereithalten musste: einen lokalen Modellserver oder einen API-Schlüssel für einen gehosteten Modellanbieter. Das ist nach wie vor das beste Setup für die dauerhafte Nutzung, aber für einen ersten Blick zu viel Reibung.

Der neue Cloud-Pfad beseitigt diese Erststart-Hürde. Laden Sie den neuesten `main`-Branch aus dem [WebBrain GitHub Repo](https://github.com/webbrain-one/webbrain) herunter und installieren Sie ihn, dann starten Sie WebBrain wie gewohnt. Sie können die integrierte WebBrain Compass Route für eine begrenzte Anzahl von Anfragen nutzen, ohne ein lokales LLM oder einen externen API-Anbieter zu konfigurieren.

Das ist nicht als unbegrenzte gehostete Stufe gedacht. Der Gedanke ist einfacher: Sie sollten WebBrain installieren, den Browser-Agenten ausprobieren und sehen können, ob der Workflow sinnvoll ist, bevor Sie Zeit mit dem Setup von Modellen verbringen.

<div class="callout">
<strong>Empfohlener Pfad:</strong> installieren Sie aus dem neuesten <code>main</code>-Branch, probieren Sie zuerst die begrenzten WebBrain Compass Anfragen, und wechseln Sie dann zu einem lokalen oder API-gestützten Modell, wenn Sie bereit für eine intensivere Nutzung sind.
</div>

## Was wir als Nächstes benchmarken

Die nächste Benchmark-Serie dreht sich um praktische lokale Bereitstellung. "Bestes Modell" ist keine einzelne Kategorie. Ein Modell, das auf einer 48GB-Karte exzellent ist, kann für jemanden mit Laptop-GPU irrelevant sein, und ein winziges Modell, das schnell genug ist, um zu begeistern, kann für anspruchsvollere Browser-Agent-Planung zu schwach sein.

Deshalb gruppieren wir die nächsten Kandidaten nach ungefährem VRAM-Band.

## 4GB bis 12GB VRAM

| Modell | Warum es auf der Liste steht |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | Das ist der Small-Model-Kandidat, der am ehesten über sein Gewicht hinauszuschlagen scheint. Die Behauptung der Community ist einfach: Er schlägt Modelle in seiner Größenklasse und fordert viel größere heraus, wobei schon die vorherige Version starke Leistungen in Mathe-Benchmarks zeigte. Für WebBrain stellt sich die Frage, ob sich dieses Reasoning auf die Tool-Auswahl und die Browser-Steuerung übertragen lässt. |

Das Nützliche an einem 3B-Modell ist nicht nur, dass es passt. Es kann schnell genug sein, um den Browser-Agent-Loop auf Hardware interaktiv wirken zu lassen, auf der 12B+-Modelle lästig wären. Wenn VibeThinker-3B beim Tool Calling standhält, wird es ein ernstzunehmender Standardkandidat für den Einstieg in die lokale Nutzung.

## 12GB bis 24GB VRAM

| Modell | Warum es auf der Liste steht |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | Aufgebaut auf einer bereits starken Basis, auf Coding getunt, mit reduzierten Ablehnungen und mit einem 262k-Kontextfenster-Ziel veröffentlicht. Die Fable-Traces machen es besonders interessant für Agent-Arbeit, bei der das Modell langen Task-State und Edit-Intent im Gedächtnis halten muss. |

Das ist wahrscheinlich die wichtigste Stufe für WebBrain-Nutzer mit einer einzelnen Consumer-GPU. Ein guter 12B-Coder kann groß genug sein, um über unübersichtliche Seiten zu reasonen, und klein genug, um lokal zu laufen, ohne jede Aktion in eine Wartezeit zu verwandeln.

## 24GB bis 64GB VRAM

| Modell | Warum es auf der Liste steht |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | Gemma 4 26B war bereits eine der funktionalsten offenen Local-Model-Familien für unseren Anwendungsfall. Die Diffusion-Variante ist interessant, weil Nutzer extrem hohen Durchsatz auf Consumer-Hardware melden. Wenn dieses Tempo erhalten bleibt und die Tool-Qualität stimmt, könnte das den Local-Agent-Tradeoff verändern. |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | Ein neues 30B-Coding-Modell eines Labs, das Code und Retrieval durchgehend ernst genommen hat. Das ist der Kandidat, um die lokale Coding-Decke zu durchstoßen: nichts für das kleinste Setup, aber sehr testenswert für Nutzer, die stärkere lokale Planung und Code-Edit-Verhalten wollen. |

Auf dieser Stufe beginnt Local bei der Qualität mit kleinen gehosteten Modell-Routen zu konkurrieren, während das Privatsphäre- und Latenzprofil der eigenen Hardware erhalten bleibt. Die Benchmark-Frage lautet nicht nur "welches Modell erzielt den höchsten Score?". Sie lautet auch "welches Modell liefert die beste Aktionsqualität pro Sekunde?"

## Was wir nicht zuerst testen

Die breitere Empfehlungsliste von 0xSero nannte auch GLM-5.2-REAP für sehr große Multi-GPU-Setups. Das lassen wir bei diesem ersten WebBrain-Local-Benchmark-Durchlauf bewusst außen vor.

Das ist kein Urteil über das Modell. Es ist eine Scope-Entscheidung. Sobald ein Setup so etwas wie mehrere Workstation-GPUs oder geclusterte kleine Systeme braucht, beantwortet es die Frage der meisten WebBrain-Nutzer nicht mehr: Was soll ich lokal auf der Hardware laufen lassen, die ich bereits habe?

## So werden wir sie bewerten

Der erste Durchlauf nutzt denselben Grundstandard wie unsere aktuellen Browser-Agent-Posts: eingefrorene Prompts und Tool-Schemas, Tool-Auswahl für die erste Aktion, Parsebarkeit, Latenz und Fehlermodi. Uns interessiert Modellverhalten, das den Kontakt mit dem echten Browser-Loop übersteht, nicht nur Leaderboard-Behauptungen.

Die Hauptfragen für jedes Modell lauten:

- Ruft es Tools zuverlässig auf, oder verfällt es zurück in Chat-Assistent-Prosa?
- Wählt es die richtige erste Browser-Aktion?
- Erzeugt es jedes Mal parsebare Argumente?
- Bleibt es schnell genug, damit sich der Agent noch nutzbar anfühlt?
- Lehnt es normale Browser-Arbeit öfter ab, als es sollte?

Der Cloud-Pfad gibt allen schon heute einen reibungsarmen Weg, WebBrain auszuprobieren. Der Local-Benchmark-Durchlauf soll die nächste Entscheidung klarer machen: Wenn Sie bereit sind, über die begrenzten gehosteten Anfragen hinauszugehen, welches Modell sollten Sie auf Ihrer eigenen Hardware laufen lassen?

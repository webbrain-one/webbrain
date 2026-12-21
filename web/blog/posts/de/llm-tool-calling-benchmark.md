---
title: >
  13 LLMs, 100 Browser-Aufgaben, zwei Baselines: Welches Modell wählt wirklich das richtige Tool?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  Wir haben 13 lokale und API-LLMs auf 100 echten Tool-Calling-Aufgaben von Browser-Agenten gegen Konsensabstimmung und Claude Sonnet 4.6 bewertet. Der Sieger hängt davon ab, welche Frage man stellt.
excerpt: >
  Wir haben 13 lokale Modelle und API-Modelle auf 100 echten Tool-Calling-Aufgaben von Browser-Agenten gegen Konsensabstimmung und Claude Sonnet 4.6 getestet. Der Konsens-Sieger (Qwen 3.6-35B-A3B mit 94%) ist nicht der Sieger beim Sonnet-Abgleich (Qwen 3.6-27B mit 77%) — und diese Lücke sagt etwas Nützliches darüber, was „richtig" für Tool Calling bedeutet.
titleTag: >
  13 LLMs, 100 Browser-Aufgaben, zwei Baselines: Welches Modell wählt wirklich das richtige Tool? - WebBrain-Blog
ogTitle: >
  13 LLMs, 100 Browser-Aufgaben: Welches Modell wählt das richtige Tool?
ogDescription: >
  Benchmark von 13 Modellen auf echten Browser-Agent-Aufgaben gegen Konsensabstimmung und Claude Sonnet 4.6. Der Konsens-Sieger ist nicht der Sieger beim Sonnet-Abgleich.
twitterTitle: >
  13 LLMs, 100 Browser-Aufgaben: Welches Modell wählt das richtige Tool?
twitterDescription: >
  Konsens-Sieger ≠ Sieger beim Sonnet-Abgleich. Vollständige Daten und interaktiver Explorer enthalten.
keywords:
  - LLM benchmark
  - tool calling
  - browser agent
  - Qwen 3.6
  - Claude Sonnet
  - consensus voting
  - WebBrain
  - self-hosted LLM
  - MoE
  - Gemma 4
tags:
  - Qwen 3.6
  - Claude Sonnet
  - Gemma 4
html: true
lede: >
  Unsere bisherigen Blogposts drehten sich um Vision — welches Modell einen Screenshot am besten liest. Dieser hier handelt von der anderen Hälfte eines Browser-Agenten: **Tool-Nutzung und Reasoning**. Wir haben 13 Modelle durch 100 echte WebBrain-Prompts geschickt und auf zwei Arten bewertet: gegen Mehrheitskonsens und gegen Claude Sonnet 4.6. Der Konsens-Sieger ist nicht der Sieger beim Sonnet-Abgleich — und diese Lücke sagt etwas Nützliches darüber, was „richtig" für Tool Calling bedeutet.
---

## Das Setup

WebBrain leitet Browser-Automatisierung über Tool-Aufrufe — `click`, `type`, `scroll`, `navigate` und so weiter. Das Planner-LLM sieht eine Seitenbeschreibung und einen Nutzer-Prompt und wählt dann ein Tool und dessen Argumente. Wir sammelten 100 repräsentative Prompts aus echten Sitzungen und führten sie über 13 Modelle aus, meist selbst gehostet auf lokaler Hardware via llama.cpp und vLLM, plus ein API-Modell (MiniMax M2.7 über OpenRouter).

Jedes Modell erhielt denselben System-Prompt, denselben Seitenkontext und dieselbe Nutzeranweisung. Wir protokollierten die erste Tool-Wahl, Latenz, Token-Anzahlen und Kosten.

## Zwei Wege zu bewerten

Für diese 100 Prompts gibt es keine von Hand gelabelte Ground Truth. Stattdessen nutzten wir zwei Referenzsignale:

- **Konsensabstimmung** — nimm pro Prompt das Tool, das die Mehrheit aller 13 Modelle wählte. Bewerte jedes Modell danach, wie oft es mit der Mehrheit übereinstimmte.
- **Sonnet-4.6-Abgleich** — nutze Claude Sonnet 4.6 (via API) als starke Referenz. Bewerte jedes Modell danach, wie oft seine Wahl mit der von Sonnet übereinstimmte.

Keins von beiden ist perfekt. Konsens belohnt Popularität, nicht Korrektheit — wenn die meisten Modelle denselben Fehler machen, ist der Konsens falsch. Sonnet ist ein starkes Modell, aber nicht unfehlbar, und es kann stilistische Vorlieben haben, die von gleichwertig gültigen Alternativen abweichen. Beide Baselines zu nutzen, bringt Modelle zum Vorschein, die *robust* sind (mit der Masse übereinstimmen), und Modelle, die *an einer starken Referenz ausgerichtet* sind (dem Urteil von Sonnet folgen).

## Ergebnisse: Konsens-Rangliste

| # | Modell | Übereinstimmung | Tool-Call-Rate | Gültige-Tool-Rate |
| --- | --- | --- | --- | --- |
| 1 | **Qwen 3.6-35B-A3B** | 94.2% | 93% | 93% |
| 2 | Qwen 3.6-27B | 87.0% | 87% | 87% |
| 3 | Intel Gemma 4-31B-it-int4 | 87.3% | 87% | 87% |
| 4 | Qwen 3.5-4B | 85.8% | 85% | 85% |
| 5 | MiniMax M2.7 | 84.1% | 90% | 90% |
| 6 | Gemma 4-26B-A4B | 81.7% | 89% | 89% |
| 7 | Gemma 4-E2B | 81.5% | 85% | 84% |
| 8 | Gemma 4-E4B | 80.5% | 85% | 85% |
| 9 | Qwen 3.5-9B | 80.0% | 82% | 82% |
| 10 | Browser-Use Qwen 30B-A3B | 78.2% | 84% | 84% |
| 11 | Nemotron Omni 30B | 52.8% | 76% | 75% |
| 12 | Qwen 3.5-0.8B | 48.8% | 88% | 88% |
| 13 | Qwen 3.5-2B | 43.0% | 82% | 82% |

**Beide Qwen-3.6-Modelle sind hier ausgezeichnet.** Das 35B-A3B MoE dominiert den Konsens mit 94%, und das dichte 27B folgt knapp dahinter mit 87%. Die MoE-Architektur zählt für den Betrieb: 35B insgesamt, aber nur 3B aktiv bedeutet, dass es auf bescheidener Hardware läuft und dabei aus einem viel größeren Parameterpool schöpft. Intels int4-Quantisierung von Gemma 4 landet ebenfalls in der Spitzengruppe. Darunter clustern die meisten Modelle im Bereich 78–86%. Die Modelle unter 4B (0.8B und 2B) fallen auseinander — sie *führen* zwar weiterhin mit hohen Raten Tool-Aufrufe *aus*, wählen aber fast die Hälfte der Zeit das falsche Tool.

## Ergebnisse: Sonnet-4.6-Abgleich

| # | Modell | Abgleich (alle) | Abgleich (nur Tool) | Tool-Call-Rate |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">Referenz</span> | 100% | 100% | 92% |
| 1 | **Qwen 3.6-27B** | 77.0% | 77.2% | 90% |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 90% |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 87% |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 85% |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 89% |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 93% |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 82% |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 85% |
| 9 | Nemotron Omni 30B | 66.0% | 66.3% | 76% |
| 10 | Gemma 4-E2B | 60.0% | 59.7% | 85% |
| 11 | Browser-Use Qwen 30B-A3B | 59.0% | 58.7% | 84% |
| 12 | Qwen 3.5-0.8B | 53.0% | 52.2% | 88% |

Hier mischt sich die Rangliste neu. **Qwen 3.6-27B** (das dichte Modell, nicht das MoE) nimmt den ersten Platz mit 77% Abgleich, gleichauf mit MiniMax — wodurch das 27B das genauere der beiden Qwen-Modelle ist, gemessen an einer Frontier-Referenz. Der Konsens-Champion, Qwen 3.6-35B-A3B, fällt mit 70% auf Platz 6 zurück.

## Die interessante Lücke

Dasselbe Modell kann beim Konsens Platz 1 und beim Sonnet-Abgleich Platz 6 belegen. Was ist los?

Qwen 3.6-35B-A3B ist das Modell, mit dem andere Modelle am meisten übereinstimmen — es verankert den Konsens. Aber Sonnet 4.6 trifft oft *andere* Wahlen, denen das 35B MoE nicht folgt. Das dichte 27B folgt Sonnet enger, möglicherweise weil Sonnet ebenfalls ein dichtes Modell ist und sie ähnliche Reasoning-Muster für mehrdeutige Fälle teilen.

<div class="callout">
<strong>Was das in der Praxis bedeutet:</strong> Wenn du einen selbst gehosteten Browser-Agenten baust und das Modell willst, das die sichersten, vorhersagbarsten Wahlen trifft, ist Qwen 3.6-35B-A3B deine beste Wahl — es ist das, worin alle anderen übereinstimmen. Willst du das Modell, dessen Urteil einem Frontier-API-Modell am meisten ähnelt, steht das dichte Qwen 3.6-27B näher am Reasoning von Sonnet. Beides sind gültige Strategien. Wähle je nachdem, ob dir Konsens-Sicherheit oder Frontier-Ausrichtung wichtiger ist.
</div>

## Weitere Erkenntnisse

### Qwen-Modelle unter 4B sind nicht bereit für Tool Calling

Sowohl Qwen 3.5-0.8B als auch 3.5-2B halten Tool-Call-Raten über 82% — sie *versuchen*, Tools aufzurufen. Aber sie wählen 43–53% der Zeit das falsche. Eine hohe Tool-Call-Rate bei geringer Genauigkeit ist schlimmer als das Aufrufen zu verweigern, denn der Agent handelt zuversichtlich auf der falschen Aktion.

### Gemma 4 ist rasend schnell

Gemma-4-Modelle sind die Latenz-Sieger über die gesamte Bandbreite. Die Median-Antwortzeiten liegen bei etwa 450–630 ms auf llama.cpp — die schnellsten im gesamten Test. Qwen-Modelle sind spürbar langsamer, wobei das dichte 27B mit ~10.3 Sekunden mit Abstand das langsamste ist. Wir wandten keine Inferenz-Optimierung (spekulares Decoding, kontinuierliches Batching, Quantisierungs-Tuning) auf die Qwen-Modelle an, es gibt also Spielraum, diese Lücke zu schließen. Aber out of the box gilt: Wenn du Sub-Sekunden-Tool-Routing brauchst, ist Gemma 4 die Antwort.

### MiniMax M2.7: stark, aber mit Kompromissen

MiniMax M2.7 teilt sich mit 77% den ersten Platz beim Sonnet-Abgleich und punktet auch beim Konsens gut. Es ist ein wirklich gutes Tool-Calling-Modell. Aber es hat keine Vision-Fähigkeit und ist parametermäßig ein viel größeres Modell — auf Consumer-Hardware kannst du es nicht selbst hosten. Für einen Browser-Agenten, der sowohl Tool-Routing *als auch* Screenshot-Verständnis braucht, kann MiniMax nur eine dieser Rollen füllen. Es kostete $0.16 für den kompletten 100-Prompt-Lauf über OpenRouter, was für eine API günstig ist, aber unendlich mehr als die $0 der selbst gehosteten Modelle.

### Nemotron Omni 30B ist solide

NVIDIAs Nemotron Omni 30B-A3B führt hier keine Rangliste an, ist aber eine verlässliche Mittelklasse-Wahl mit 53% Konsens und 66% Sonnet-Abgleich. Die niedrigere Tool-Call-Rate (76%) bedeutet, dass es beim Routing konservativer ist — es lehnt manchmal ab, ein Tool zu wählen, statt falsch zu raten. Für Anwendungsfälle, in denen False Positives teuer sind, hat diese Vorsicht Wert.

### Qwen 3.5-4B: die größte Überraschung im Benchmark

Das ist das Ergebnis, das uns wirklich überraschte. Mit nur 4B Parametern erreicht Qwen 3.5-4B 86% Konsens-Übereinstimmung und 73% Sonnet-Abgleich — konkurrenzfähig mit Modellen, die das 7-Fache seiner Größe haben. Es schlägt das 9B Qwen bei beiden Metriken. Es besiegt jede Gemma-4-Variante beim Konsens. Selbst beim Sonnet-Abgleich sticht es MiniMax knapp aus. Für die Menge VRAM, die es nutzt (≤8 GB), ist die Tool-Calling-Qualität bemerkenswert. Wenn du einen Browser-Agenten auf knapper Hardware baust, verdient dieses winzige Modell ernsthafte Beachtung.

### Unter 2B: Gemma 4-E2B ist die Beste der Kleinen

In der leichtesten Gewichtsklasse (unter 2B Parametern) schlägt Gemma 4-E2B klar sowohl Qwen 3.5-0.8B als auch 3.5-2B. Es erreicht 82% Konsens-Übereinstimmung, wo die beiden Qwen-Modelle unter 2B nur 43–49% schaffen. Das E2B hat außerdem die schnellste Latenz im gesamten Benchmark. Es ist nicht genau genug, um unbeaufsichtigt vertraut zu werden, aber wenn du ein winziges Modell zur Vorfilterung oder zum spekulativen Routing auf extrem begrenzter Hardware brauchst, ist Gemma 4-E2B die einzige Option unter 2B, die in Betracht kommt.

## Die Rohdaten erkunden

Alle Benchmark-Daten sind offen. Das Repo enthält sowohl Tabellen als auch einen interaktiven HTML-Explorer, mit dem du die Unterschiede pro Aufgabe untersuchen kannst:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

Enthaltene Dateien:

- `llm_browser_agent_vs_consensus.xlsx` — vollständiger Konsens-Benchmark mit Aufschlüsselungen pro Aufgabe
- `llm_browser_agent_vs_sonnet.xlsx` — Sonnet-4.6-Vergleich mit Aufschlüsselungen pro Aufgabe
- `llm_browser_agent_vs_sonnet_simple.html` — interaktive Rangliste und Matrix pro Aufgabe (lokal im Browser öffnen)

## Was wir damit tun

WebBrain nutzt Qwen 3.6-35B-A3B bereits als Standard-Planner für selbst gehostete Deployments. Dieser Benchmark bestätigt diese Wahl für konsens-sicheres Routing. Wir erkunden außerdem einen hybriden Ansatz: das MoE für schnelles Routing bei eindeutigen Prompts nutzen und für mehrdeutige Fälle, in denen Frontier-Urteil wichtiger ist als Geschwindigkeit, auf das dichte 27B (oder einen API-Aufruf an Sonnet) zurückfallen.

Die Daten pro Aufgabe zeigten auch bestimmte Prompt-Kategorien, in denen alle lokalen Modelle von Sonnet abweichen — das sind Kandidaten für verbesserte System-Prompts oder Few-Shot-Beispiele in der Tool-Calling-Pipeline.

Tags: #LLM #Benchmark #ToolCalling #BrowserAgent

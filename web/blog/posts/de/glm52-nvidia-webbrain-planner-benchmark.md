---
title: >
  GLM-5.2 ist noch nicht WebBrains neue Planner-Referenz
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  Wir haben z-ai/glm-5.2 auf NVIDIA durch WebBrains Frozen-, Full-, Mid- und Compact-Suiten für Browser-Agent-First-Tool-Planner laufen lassen. Als Frontier-Open-Model-Kandidat sollte er stärker sein als die alte Sonnet-Referenz, doch dieses enge Planner-Ergebnis fällt vorsichtiger aus.
excerpt: >
  GLM-5.2 schloss vier 100-Fall-WebBrain-Planner-Suiten nach fortgesetzten Läufen ohne Transportfehler ab. Die Frozen-Zeile landet bei 69 % Sonnet-Übereinstimmung, 21 exakten ersten Calls und 36 Treffern bei den idealen Tool-Namen.
titleTag: >
  GLM-5.2 NVIDIA WebBrain-Planner-Benchmark - WebBrain-Blog
ogTitle: >
  GLM-5.2 ist noch nicht WebBrains neue Planner-Referenz
ogDescription: >
  z-ai/glm-5.2 absolvierte WebBrains Frozen-, Full-, Mid- und Compact-Planner-Suiten auf NVIDIA, doch seine First-Tool-Ergebnisse machen ihn noch nicht zu einem neuen WebBrain-Referenzpunkt.
twitterTitle: >
  GLM-5.2 WebBrain-Planner-Benchmark
twitterDescription: >
  GLM-5.2 über NVIDIA: Frozen-/Full-/Mid-/Compact-Ergebnisse des WebBrain-First-Tool-Planners, mit 69 % Frozen-Sonnet-Übereinstimmung und ohne Aussagen zur Serving-Geschwindigkeit.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` ist genau die Art von offenem Frontier-Model-Kandidat, der WebBrain aufmerken lassen sollte. Wir haben ihn durch den eingefrorenen WebBrain-Planner-Satz sowie die aktuellen Full-, Mid- und Compact-Prompt-Tiers über NVIDIAs OpenAI-kompatible Chat-Completions-API laufen lassen. Die Erwartung war hoch: Diese Modellklasse sollte in vielen allgemeinen Settings besser sein als die ältere Sonnet-Referenz. In WebBrains Browser-Planner-Harness für das erste Tool fällt das Ergebnis zwar nützlich, aber nicht referenzsetzend aus.
---

## Warum dieser Lauf zählt

Die [API-Referenz von NVIDIA](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) führt `z-ai/glm-5.2` als Large Language Model, das über die Chat-Completions-API verfügbar ist. Das machte es zu einem naheliegenden Ziel für einen WebBrain-Planner-Check: derselbe Runner, dieselbe First-Tool-Bewertungslinse, aber ein Modell, das näher an der Frontier stehen sollte als der ältere Sonnet-Snapshot, den wir als stabile Referenzlinie verwenden.

Dieser letzte Satz ist wichtig. Wir verstehen „Sonnet match" **nicht** als universellen Intelligenzwert. In diesen Beiträgen bedeutet er etwas Engeres: Hat das Modell denselben ersten Tool-Namen gewählt wie die gespeicherte Claude Sonnet 4.6-Zeile vom 23. Mai 2026? Diese Sonnet-Zeile ist nützlich, weil sie uns einen festen, echten Browser-Agent-Verhaltenstrace liefert. Heilig ist sie nicht.

Die Frage hier war einfach: Kann GLM-5.2 ein besserer WebBrain-Planner-Referenzpunkt werden oder zumindest die alte Sonnet-artige Baseline klar verdrängen?

Nicht aus diesem Lauf.

## Was wir ausgeführt haben

Der Frozen-Run nutzte dieselbe WebBrain-Baseline vom 23. Mai 2026, die auch in den jüngsten Planner-Beiträgen verwendet wurde: das System-Prompt von Claude Sonnet 4.6 und das 41-Tool-Schema, System-Hash `5c4fac1387025050`.

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Anschließend führten wir die aktuellen WebBrain-Act-Prompt-Tiers mit den aktuellen Tool-Schemas aus:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

Es war ein nativer OpenAI-Structured-Tools-Lauf. Es wurde kein Chat-Template-Fallback verwendet, und die Request-Payloads wurden nicht gespeichert.

Ein betrieblicher Hinweis: Wir haben NVIDIAs Free-Tier genutzt, daher dauerte der komplette Satz lange und benötigte fortgesetzte Durchläufe. Auf Grundlage dieses Laufs würde ich keine Aussage zur Serving-Performance treffen.

Resultatdateien im Repo:

| Suite | Ergebnisverzeichnis |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Ergebnisse

| Suite | Fälle | Geparst / gültig | Exakter erster Call | Idealer Tool-Name | Sonnet-Übereinstimmung | Sonnet-Übereinstimmung wenn Sonnet toolte |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Frozen | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Full | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Mid | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compact | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

Der gesundeste Teil des Ergebnisses ist die Zuverlässigkeit: Alle vier einbezogenen Suites schlossen mit 100/100 Fällen ab, und jeder geparste erste Tool-Call nutzte einen für das Schema dieser Suite gültigen Tool-Namen.

Die Einschätzung der Planner-Qualität fällt gemischter aus. Die Frozen-Zeile ist der sauberste Apfel-mit-Apfel-Vergleich gegen den alten Sonnet-Trace und landet bei 69/100 Übereinstimmung mit den Sonnet-Namen. Das ist respektabel, aber nicht genug, um GLM-5.2 zum neuen Anker dieses Benchmarks zu machen. Die aktuellen Full-, Mid- und Compact-Tiers bleiben alle in etwa im selben Band, was nützlich ist, weil es darauf hindeutet, dass das Ergebnis kein Artefakt des Frozen-Prompts ist.

Auch die Exakt- und Idealnamen-Scores sind vorsichtig zu lesen. GLM-5.2 kann sinnvolle Browser-Tools wählen, landet in diesen Frozen-Fällen aber nicht konsequent auf WebBrains kanonischer Erster-Aktion.

## Einordnung

Meine Lesart: GLM-5.2 bleibt ein wichtiges Modell, das in der WebBrain-Matrix behalten werden sollte, aber dieses Ergebnis ersetzt die alte Sonnet-Referenz nicht. In breiteren Modellfähigkeiten sollte es stärker sein als dieser ältere Sonnet-Snapshot; dieses Harness stellt schlicht eine andere, engere Frage.

Der bessere nächste Vergleich ist vermutlich keine weitere alte Sonnet-Zeile, sondern die nächste Frontier-Batch: ChatGPT 5.6 Sol, Claude Fable 5 und andere neue Top-Tier-Systeme, sobald sie sich durch dieselbe Suite praktisch laufen lassen. Möglicherweise führen wir GLM-5.2 auch außerhalb des Free-Tiers erneut aus, wo die betrieblichen Rahmenbedingungen sauberer sind.

Vorerst lautet die konservative Schlussfolgerung:

> GLM-5.2 ist ein ernstzunehmender WebBrain-Planner-Kandidat, aber noch nicht WebBrains neuer Planner-Referenzpunkt.

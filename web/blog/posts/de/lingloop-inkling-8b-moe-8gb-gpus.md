---
title: >
  LingLoop: ein von Inkling inspiriertes 8B-MoE, das ein 27B-ternäres Modell beim Tool-Calling schlägt
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  Wir haben die Kernlagen von Ling-3.0-tiny so in eine Schleife gelegt, wie Thinking Machines die Lagen von Inkling 2 Mini schleift, einen Adapter mit 12.63M Parametern bei eingefrorenem Basismodell trainiert und WebBrain-LingLoop-8B-A1.3B erhalten. In unserem vergleichenden quantisierten Lauf erzielte das Q4_K_M-Build mit 5.62 GB 59.38% auf unserem bemonsterten BFCL-Mittelwert gegenüber 57.50% für das 5.99 GB große ternäre Bonsai 2.5 27B.
excerpt: >
  LingLoop nimmt eine eingefrorene hybride 8B-MoE-Basis und lässt ihre 16 Kernlagen über einen kleinen trainierten Cross-Pass-Adapter zwei Mal durchlaufen. Das Ergebnis erzielt 61.25% auf unserem bemonsterten BFCL-Tool-Calling-Mittelwert — 10.63 Punkte über der Basis — und in einem vergleichenden quantisierten Lauf schlägt das Q4_K_M-Build mit 5.62 GB das 5.99 GB große ternäre Bonsai 2.5 27B (59.38% vs 57.50%).
titleTag: >
  LingLoop: ein von Inkling inspiriertes 8B-MoE, das ein 27B-ternäres Modell beim Tool-Calling schlägt - WebBrain-Blog
ogTitle: >
  LingLoop: ein von Inkling inspiriertes 8B-MoE für 8-GB-GPUs
ogDescription: >
  Geloopte Tiefe auf einer eingefrorenen 8B-MoE-Basis: +10.63 Punkte über der Basis auf bemonstertem BFCL, und ein vergleichender Q4_K_M-Lauf, der das 5.99 GB große ternäre Bonsai 2.5 27B übertrifft.
twitterTitle: >
  LingLoop: 8B-gelooptes MoE, 1.3B aktiv, 8-GB-Fit
twitterDescription: >
  Eingefrorene Basis + Schleifen-Adapter mit 12.63M Parametern. 61.25% bemonstertes BFCL; schlägt das ternäre Bonsai 2.5 27B in einem vergleichenden Q4_K_M-Lauf.
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  Wir nahmen [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny), ließen ihre 16 Kernlagen zwei Mal laufen, so wie [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) ihre mittleren Schichten schleift, und trainierten einen **Adapter mit 12.63M Parametern** bei eingefrorenen Grundgewichten. Das Ergebnis ist [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B): rund 8B Parameter insgesamt, 1.3B aktiv pro Token, etwa 5.3 GB quantisiert, und **59.38% auf unserem bemonsterten BFCL-Tool-Calling-Mittelwert in einem vergleichenden quantisierten Lauf** — vor dem 5.99 GB großen ternären Bonsai 2.5 27B mit 57.50%. Die vollständigen Details haben wir in [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) veröffentlicht.
---

## Was LingLoop ist

LingLoop ist unser erstes Modell mit geloopter Tiefe. Die Idee stammt von Thinking Machines' Inkling 2 Mini, einem geloopten Transformer, dessen 12 mittlere Schichten drei Mal pro Forward-Pass laufen und den wir früher auf unserem OpenRouter-Planer-Harness getestet hatten. Inkling 2 Mini ist groß — 26.4B insgesamt, 5.4B aktiv, etwa 20 GB in gemischter Präzision — und passt daher nicht in die 8-GB-GPU-Klasse, die WebBrain anstrebt.

LingLoop wendet dieselbe strukturelle Idee auf ein kleines, bereits offenes Basismodell an: Ling-3.0-tiny, ein 24-schichtiges hybrides Mixture-of-Experts-Modell mit 128 Experten (8 aktiv pro Token). Die Grundgewichte bleiben eingefroren; wir trainieren nur einen kleinen Cross-Pass-Adapter, mit dem der zweite Durchlauf der geloopten Schichten Zustand aus dem ersten lesen kann. Ungefähr 12.63M trainierbare Parameter haben die Arbeit getan.

Diese Designentscheidung ist der ganze Punkt. Geloopte Tiefe wird normalerweise als Architekturänderung präsentiert — man trainiert das Modell neu oder implementiert es neu. Hier ist sie ein Add-on: der Basis-Checkpoint bleibt unverändert, der Adapter ist klein, und der zweite Durchlauf läuft über isolierte virtuelle Schichten statt über die physischen, sodass der erste Durchlauf bit-for-bit der erste Durchlauf des Originalmodells ist.

## Wie die Schleife funktioniert

Die 24 Schichten von Ling-3.0-tiny sind als sechs Blöcke aus `[3 KDA + 1 MLA]` organisiert — jeweils drei KDA-Aufmerksamkeitsschichten plus eine MLA-Schicht. LingLoops Layout ist:

- **Prelude, Schichten 0..3:** laufen einmal
- **Core, Schichten 4..19:** laufen zweimal
- **Coda, Schichten 20..23:** laufen einmal

Pass 0 nutzt die physischen Slots `4..19`. Pass 1 durchläuft dieselben 16 logischen Schichten erneut, aber über **isolierte virtuelle Slots `24..39`** — getrennte Gewichtsätze für den rekurrierenden Zustand, damit der zweite Durchlauf den ersten nicht überschreiben kann.

Zwischen den beiden Durchläufen wird Zustand über den trainierten Adapter ausgetauscht:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

Die hinzugefügten 12.63M Parameter sind die Depth-Attention-Leser und die rank-64 Zero-Init-Gates in diesem Austausch. Zero-Init bedeutet, dass der Adapter zu Trainingsbeginn nahe an einem Identitätsdurchlauf liegt, was das Verhalten des eingefrorenen Basismodells intakt hält, während die Schleife lernt, mit dem zweiten Durchlauf etwas Nützliches zu tun.

Das Modell ist weiterhin eine Maschine mit 8B Parametern mit etwa 1.3B aktiven pro Token. Ein 2x-Durchlauf über die Kernschichten kostet Rechenleistung, nicht Kapazität — genau der Handel, den ein quantisiertes 5.3-GB-Build auf einer 8-GB-GPU sich leisten kann.

Wir haben dieselbe Idee zuerst auf einem größeren Basismodell getestet: [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) schleift die Schichten 5..14 von Ring-mini-2.0 mit 10.5M hinzugefügten Parametern. LingLoop ist die kleinere Variante, angewendet auf das hybride KDA/MLA-Basismodell:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Basis | Ring-mini-2.0 | Ling-3.0-tiny |
| Gesamt / aktiv | 16.4B / 1.4B | ~8B / 1.3B |
| Physische Schichten | 20 | 24 |
| Geloopte Schichten | `5..14` | `4..19` |
| Durchläufe | 2 | 2 |
| Virtuelle Slots | `20..29` | `24..39` |
| Hinzugefügte Parameter | 10.5M | 12.63M |
| GGUF-Architektur | `bailingmoe2_loop` | `bailingmoe3_loop` |

## Tool-Calling: +10.63 Punkte gegenüber der Basis

Der Benchmark ist unsere bemonsterte BFCL-Tool-Calling-Auswertung: 80 Single-Turn-Fälle mit Python-AST und 20 Multi-Turn-Fälle mit Simulator. Alle sechs Modelle unten liefen dieselben Fälle. Wir haben LingLoop aus seinem Safetensors-Checkpoint ausgewertet, Inkling-2-Mini als IQ4_NL-GGUF und die anderen Baselines als Q4_K_M-GGUF; der Mittelwert gewichtet beide Suiten gleich.

| Modell | BFCL-Mittelwert über zwei Suiten |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

Das geloopte Modell schlägt das Qwen3.6 MoE mit 35B aktiven Parametern und Inkling 2 Mini deutlich und liegt innerhalb von 6.25 Punkten beim dichten 27B-Qwen3.8 — bei etwa einem Drittel der aktiven Parameter pro Token.

Die Aufschlüsselung ist der interessante Teil. Gegenüber der Ling-3.0-tiny-Basis:

- Single-Turn: **73/80 → 74/80** — die Basis war bei einmaligen Tool-Aufrufen bereits nahe an ihrer Obergrenze, daher holt die Schleife dort fast nichts heraus.
- Multi-Turn: **2/20 → 6/20** — die Schleife hat die Multi-Turn-Vollendung verdreifacht.

Dieses Muster ist das Argument für geloopte Tiefe in Agenten-Einstellungen: einmalige Tool-Aufrufe sind für kleine MoE-Modelle ein gelöstes Problem, aber Multi-Turn-Tool-Nutzung ist der Punkt, an dem 8B-Klassenmodelle scheitern, und ein zweiter Durchlauf über die Kernschichten ist ein preiswerter Weg, dem Modell eine zweite Chance zu geben, den Faden einer mehrstufigen Tool-Konversation zu halten.

## Vergleichender 8-GB-Lauf: LingLoop Q4_K_M gegen Bonsai 2.5 27B

Für Tool-Calling bei dieser Gewichtsgröße haben wir LingLoop gegen die aktuell beste ternaär-quantisierte Option verglichen: [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF), über die wir bei der Open-Source-Veröffentlichung berichtet hatten. Beide GGUF-Builds liefen dieselben Fälle mit abgestimmten Prompts, Token-Obergrenzen und Scoring. Dateigrößen sind dezimale GB.

| Vergleichender Benchmark | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL Single-Turn | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL Multi-Turn | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval strict | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop holt sich den Single-Turn- und IFEval-Vorsprung und teilt sich Multi-Turn. In unserem bemonsterten Durchschnitt: **59.38% vs 57.50%** — ein 8B-Modell mit 1.3B aktiven Parametern, das ein 27B-ternäres Modell schlägt, das 0.37 GB größer ist, bei der Tool-Calling-Workload, über die ein Browser-Agent lebt oder stirbt.

Zwei ehrliche Einschränkungen. Multi-Turn liegt bei beiden Modellen weiterhin bei 25%, was absolut niedrig ist; die Schleife hat es für LingLoop gegenüber der Basis verdoppelt, aber die gesamte Modellklasse ist noch nicht gut bei ausgedehnten Tool-Konversationen. Und beide Zahlen stammen aus unserer bemonsterten Teilmenge, nicht aus der vollständigen BFCL-Suite.

## Was LingLoop nicht ist

Einige Grenzen, die wir von vornherein benennen, weil wir sie auch in der Model Card so festhalten:

- **Nur Text.** LingLoop ist ein Textmodell. Wer ein lokales Modell will, das auch Seiten ansehen kann, für den ist das ein anderer Beitrag.
- **Es braucht einen bestimmten llama.cpp-Build.** Die GGUF-Architektur ist `bailingmoe3_loop`, die es in Standard-llama.cpp noch nicht gibt. Verwenden Sie einen Build mit Unterstützung der `bailingmoe_loop`-Familie — unsere Validierung lief `test-llama-archs -a loop` grün auf `bailingmoe2_loop`, `bailingmoe3_loop` und `inkling2_loop`.
- **Die quantisierten Builds sind experimentell.** Die BF16- und quantisierten Checkpoints reproduzieren das Single-Pass-Modell eng — PPL auf einem 58-Token-Paritäts-Prompt war 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — aber eine unabhängige Auswertung wird empfohlen, bevor Sie Produktionspfade darauf aufbauen.

Die 8-GB-Passung ist dennoch die Schlagzeile: Das Q4_K_M-Build läuft auf einer einzelnen 8-GB-GPU mit vollem Offload.

## Erste Schritte

Downloads (Größen in dezimalen GB, von der [Modellseite](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)):

| Datei | Typ | Größe |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

Schnellstart mit einem `bailingmoe3_loop`-fähigen llama.cpp-Build:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

Dieser Completion-Pfad hat unsere Validierungsantwort hervorgebracht (`391` für 17 × 23). Verwenden Sie `--single-turn` statt `--no-conversation`, um die Ling-Chat-Vorlage der Basis anzuwenden; auf dem Chat-Pfad kann das Modell einen kurzen Chain-of-Thought vor der endgültigen Antwort ausgeben.

## Diskussion in der Community und worauf wir achten

Der [r/LocalLLaMA-Thread](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) ist der Ort, an dem die Details und die Fragen leben. Die zwei Dinge, die wir am genauesten beobachten:

1. **Die geloopte Architektur upstreamen.** `bailingmoe3_loop` funktioniert in unserem llama.cpp-Build, aber das Modell ist nicht einfach auszuführen, bis geloopte MoE-Architekturen in einem Standard- oder weit verbreiteten Build landen. Jedes zusätzliche Ökosystem-Build, das es unterstützt, macht das Release für mehr Menschen real.
2. **Multi-Turn ist die eigentliche Frontier.** 25% Multi-Turn in einem vergleichenden 8-GB-Lauf ist die beste Zahl, die wir in dieser Größe haben, aber sie ist absolut immer noch schlecht. Die Schleife hat sie gegenüber der Basis verdreifacht, was sagt, dass die Richtung stimmt; die Größe der verbleibenden Lücke sagt, dass noch viel Arbeit in der Agenten-Trainierung kleiner Modelle steckt.

Und wenn die 8-GB-Story trägt, liegt der naheliegende Folgeschritt bei RingLoop mit 16B für die 12–16-GB-Klasse — dieselbe Schleife, größeres Basismodell, bereits auf Hugging Face.

## Fazit

LingLoop ist eine kleine Wette auf eine große Idee: dass geloopte Tiefe ein preiswertes, additives Upgrade für kleine offene MoE-Basismodelle ist, statt eines vollständigen Architektur-Neuschreibens. Ein eingefrorenes 8B-Modell plus 12.63M trainierbare Parameter gewann 10.63 Punkte bemonstertes BFCL gegenüber seiner Basis, schlug ein 35B-aktives MoE und ein 27B-ternäres Modell in vergleichenden quantisierten Läufen und passt auf eine einzelne 8-GB-GPU.

Es ist nur Text, es braucht einen bestimmten llama.cpp-Build, und sein Multi-Turn-Score ist absolut genommen niedrig. Aber mit 5.3 GB ist es derzeit das stärkste Tool-Calling-Modell, auf das wir eine kleine GPU-WebBrain-Installation richten können — und es gehört uns, also können wir es weiter verbessern.

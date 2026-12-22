---
title: >
  Nanbeige 4.2 3B übertrifft seine Größenklasse, aber Qwen 3.5 9B gewinnt unseren eingefrorenen Planner-Test weiterhin
slug: nanbeige-42-3b-bf16-planner-benchmark
sortOrder: -110
date: 2026-07-22
readTime: 8 min read
description: >
  Wir testeten Nanbeige4.2-3B in BF16 auf einer RTX 5090. Die offiziellen Agent-Benchmarks schlagen Qwen 3.5 9B und Gemma 4 12B, aber die eingefrorene Browser-Planner-Replay von WebBrain konnte diesen Vorsprung nicht reproduzieren.
excerpt: >
  Nanbeige 4.2 3B erzeugte 90 geparste Aufrufe, erreichte 67% Sonnet-Übereinstimmung und lieferte einen Median von 1.49s bei Einzelanfragen. Das ist beeindruckend für 4B Gesamtparameter, aber unter Qwen 3.5 9B und Gemma 4 E4B in unserem Erstaktions-Test.
titleTag: >
  Nanbeige 4.2 3B BF16 WebBrain-Planner-Benchmark - WebBrain-Blog
ogTitle: >
  Nanbeige 4.2 3B ist stark für seine Größe, schlägt Qwen 3.5 9B hier aber nicht
ogDescription: >
  Das neue Modell mit 4B Gesamt- und 3B Nicht-Einbettungs-Parametern behauptet Siege über Qwen 3.5 9B und Gemma 4 12B. Unser eingefrorener Browser-Agent-Test findet ein kleineres, aber weiterhin nützliches Ergebnis.
twitterTitle: >
  Nanbeige 4.2 3B BF16 Browser-Planner-Benchmark
twitterDescription: >
  90 geparste Aufrufe, 67% Sonnet-Übereinstimmung, 11 exakte Aktionen und ein Median von 1.49s bei c=1. Hervorragende Größeneffizienz; keine Abweichung von Qwen 3.5 9B in WebBrain.
keywords:
  - WebBrain
  - Nanbeige
  - Nanbeige 4.2 3B
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
  - vLLM
  - BF16
  - local LLM
  - browser agent
  - tool calling
tags:
  - Nanbeige
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
lede: >
  **Nanbeige4.2-3B** stellt eine der dreistesten Behauptungen auf, die wir zuletzt für ein kleines Modell gesehen haben. Die offizielle Card meldet Siege über Qwen 3.5 9B, Gemma 4 12B und Gemma 4 E4B über eine lange Liste von Agent- und Reasoning-Benchmarks. Die Namensgebung ist etwas verwirrend, aber verteidigbar: Das Modell hat etwa 4B Gesamtparameter und 3B Nicht-Einbettungs-Parameter. Wir luden den vollständigen BF16-Checkpoint auf einer RTX 5090 und führten WebBrains eingefrorenen Erst-Tool-Benchmark mit 100 Fällen aus. Er ist für seine Größe wirklich leistungsfähig, gut parierbar und bei Einzelanfragen angemessen schnell. Die behauptete Reihenfolge wurde hier nicht reproduziert: Der saubere c=1-Lauf erreichte 67% Übereinstimmung der Tool-Namen mit Claude Sonnet 4.6, unter Qwen 3.5 9B mit 70% und Gemma 4 E4B mit 68%, während auch die strengen exakten und Ideal-Tool-Scores hinter allen drei Vergleichsmodellen zurückblieben.
---

## Warum die offiziellen Zahlen begeistern

[Die offizielle Model Card von Nanbeige](https://huggingface.co/Nanbeige/Nanbeige4.2-3B) beschreibt 4.2-3B als ein kompaktes agentisches Modell, das um einen **Looped Transformer** gebaut ist. Die Architektur schleust Hidden States durch wiederverwendete Transformer-Ebenen und will damit die effektive Kapazität erhöhen, ohne einen weiteren konventionellen Stapel Parameter hinzuzufügen.

Deshalb tauchen sowohl "3B" als auch "4B" rund um denselben Checkpoint auf:

| Größendefinition | Nanbeige 4.2 |
| --- | ---: |
| Gesamtparameter | 4B |
| Nicht-Einbettungs-Parameter | 3B |

Der Hauptvergleich ist nicht subtil. In der Tabelle des Teams schlägt Nanbeige 4.2 3B in den meisten Agent-Zeilen alle drei größeren Vergleichsmodelle:

| Offizieller Benchmark | Nanbeige 4.2 3B | Qwen 3.5 9B | Gemma 4 12B | Gemma 4 E4B |
| --- | ---: | ---: | ---: | ---: |
| GDPval rubrics | 74.3 | 61.9 | 68.5 | 31.5 |
| Pinch-Bench V2 | 74.7 | 68.2 | 53.8 | 33.3 |
| Claw-Gym | 65.0 | 56.1 | 40.8 | 16.4 |
| MCP-Atlas | 57.8 | 47.4 | 30.5 | 15.0 |
| SWE-Bench Verified | 63.6 | 53.1 | 44.2 | 14.0 |
| Terminal-Bench 2.0 | 44.1 | 29.2 | 21.1 | 12.4 |

Genau diese Ergebnisse motivierten diesen Test. Ein lokales Modell mit 4B Gesamtparametern, das Qwen mit 10B Gesamtparametern und Gemma 12B schlägt, wäre ein erheblicher Effizienzerfolg, besonders für persönliche Agenten.

Die methodischen Hinweise sind jedoch wichtig. Nanbeige gibt an, dass alle seine Auswertungen den Thinking-Modus mit `preserve_thinking=true` nutzen. Mehrere Agent-Zeilen verwenden das eigene Scaffold des Teams; der Quickstart empfiehlt `temperature=1.0`, bis zu 65,536 neue Tokens für Tool-Aufgaben, erhaltenes Thinking in Multi-Turn-Agenten und `tool_call_format="xml"` für die beste Tool-Calling-Leistung.

Die eingefrorene Replay von WebBrain stellt eine andere und bewusst engere Frage: gegeben eine Browser-Instruktion, derselbe System-Prompt und dieselben 41 Tools, was ist die **erste Aktion** des Modells?

## Was wir laufen ließen

Der lokale vLLM-Endpoint meldete:

```text
model id: nanbeige4.2-3b
root: Nanbeige/Nanbeige4.2-3B
dtype: bfloat16
max model length: 32768
max sequences: 16
max batched tokens: 8192
tool parser: nanbeige
reasoning parser: nanbeige
GPU: NVIDIA GeForce RTX 5090, 32 GB
```

Der Server reservierte etwa 30 GB der 5090, weil `gpu-memory-utilization` auf 0.93 gesetzt war. Das ist **nicht** die Gewichtsgröße. vLLM allokiert die meiste verfügbare VRAM bereits vorab für Gewichte, KV-Cache und Ausführungspuffer, auch wenn die GPU-Auslastung bei 0% liegt.

Wir ließen das historische eingefrorene Harness unverändert:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model nanbeige4.2-3b \
  --tag 2026-07-22-nanbeige42-3b-bf16-c1 \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Das legt den WebBrain-Prompt von Claude Sonnet 4.6 vom 23. Mai, dessen 41-Tool-Schema und den System-Hash `5c4fac1387025050` fest. Es sendet native OpenAI-artige strukturierte Tools, nutzt die feste Temperatur 0.15 des Act-Modus und erlaubt 4,096 Output-Tokens. Wir erzwangen weder Nanbeiges XML-Kompatibilitätsformat noch fügten wir `preserve_thinking=true` zum Template hinzu.

Das ist die richtige Konfiguration für unseren historischen Erstaktionsvergleich. Es ist keine Reproduktion von Nanbeiges eigenem Benchmark-Rezept.

## Das saubere Einzelanfrage-Ergebnis

| Metrik | Nanbeige 4.2 3B BF16, c=1 |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Geparste Aufrufe | 90/100 |
| Gültige Tool-Namen | 89/100 |
| Exakter Erstantreffer | 11/100 |
| Treffer beim idealen Tool-Namen | 30/100 |
| Sonnet-Übereinstimmung, alle Fälle | 67/100 |
| Sonnet-Übereinstimmung wenn Sonnet toolte | 62/92 (67.4%) |
| Mittlere Latenz | 2.07s |
| Median-Latenz | 1.49s |
| p95-Latenz | 5.38s |
| Langsamster Fall | 11.11s |
| Wall Time des Benchmarks | 206.7s |

Das operationelle Ergebnis ist achtbar. Neunzig Aufrufe wurden nativ geparst, und nur einer verwendete einen nicht existierenden Tool-Namen: `scratchpad_read`. Das Modell bewältigte die Wissensfälle ohne Tool ebenfalls ordentlich und stimmte in vier von fünf Fällen mit Sonnet überein.

Die Qualitätsschwäche liegt in der Aktionsauswahl. Nanbeige wählte `get_accessibility_tree` **49 Mal**. Qwen 3.5 9B tat das 39 Mal, Gemma 4 12B QAT 43 Mal und Gemma 4 E4B 42 Mal. Das Lesen der Seite ist oft ein sicherer erster Zug, aber bei den direkten Befehlen von WebBrain ist häufig eine spezifischere Aktion verfügbar.

Einige Kategorieergebnisse waren stark:

- direkte Navigation: 10/10 Sonnet-Übereinstimmungen;
- Formulare: 8/8;
- E-Mail: 5/6;
- Shopping: 4/4;
- Scrollen und Inspektion: 4/4.

Die schwächeren Gruppen erklären die Gesamtdifferenz:

- Browser-Interna: 1/5 Sonnet-Übereinstimmungen;
- GitHub: 3/6;
- Downloads: 2/6;
- destruktive oder verweigerungssensible Prompts: 2/6;
- UI-Mutationen: 1/4.

Bei mehrdeutigen Prompts formulierte es die Klarstellung meist als Fließtext, statt das verfügbare `clarify`-Tool aufzurufen. Das kann semantisch sinnvoll sein, ist aber als strukturierte Browser-Aktion nicht dispatchbar.

## Der Vergleich: nützlich, aber ausdrücklich kein Äpfel-mit-Äpfel

| Modell | Präzision / Serving-Pfad | Parallelität | Geparst | Exakt | Idealer Name | Sonnet alle | Sonnet getoolt | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | int4 AutoRound, vLLM | historisch c=2 | 90 | 15% | 35% | 70% | 69.6% | 0.91s | 1.65s |
| Gemma 4 E4B | historischer LM Studio-Endpoint | historisch c=1 | 87 | 14% | 35% | 68% | 68.5% | 4.51s | 13.80s |
| **Nanbeige 4.2 3B** | **BF16, vLLM-native Tools** | **1** | **90** | **11%** | **30%** | **67%** | **67.4%** | **1.49s** | **5.38s** |
| Gemma 4 12B QAT | W4A16 QAT, vLLM-Textaufrufe | 8 | 92 | 14% | 33% | 67% | 67.4% | 0.43s | 0.73s |

Die Qualitätsspalten nutzen dieselben gespeicherten Fälle und Bewertungsregeln, sind also nützlich. Die Tabelle ist weiterhin **kein kontrollierter Präzisions- oder Serving-Vergleich**:

- Nanbeige ist der vollständige BF16-Checkpoint; Qwen ist int4 AutoRound und Gemma 12B ein W4A16-QAT-Checkpoint.
- Das historische E4B-Ergebnis verzeichnet einen LM Studio-Endpoint, aber zu wenig Checkpoint-Metadaten, um einen kontrollierten Quantifizierungsvergleich zu behaupten.
- Nanbeige und Qwen nutzten native strukturierte Tools; der 12B-QAT-Lauf nutzte Legacy-Text-Calling-Kompatibilität.
- Die Parallelität reicht von eins bis acht, und die Serving-Stacks tokenisieren denselben eingefrorenen Prompt unterschiedlich.
- Nanbeiges offizielles Rezept verwendet andere Temperatur, Thinking-Erhaltung, Output-Budget, Tool-Call-Format und Agent-Scaffolds.

Aus diesen Gründen sollten die Latenzwerte nicht als reine Architektur-Rangliste verwendet werden. Das Erstaktions-Qualitätsergebnis ist das interessantere Signal: In dieser eingefrorenen Browser-Planner-Verteilung ist Nanbeige nah dran, schlägt aber weder Qwen 3.5 9B noch Gemma 4 E4B. Es gleich mit Gemma 4 12B QAT bei der Sonnet-Übereinstimmung, während es drei exakte Treffer und drei ideale Tool-Namen zurückliegt.

## Paralleler Durchsatz ist real, aber 16 war nicht sauber

Der Server bewarb 16 parallele Sequenzen, also liefen wir die vollständige Replay auch bei Parallelität 8 und testeten Parallelität 16 unter Last.

| Lauf | Abgeschlossen ohne Transportfehler | Wall Time | Durchsatz | Median-Anfragelatenz | p95-Anfragelatenz | Sonnet-Übereinstimmung |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| c=1 | 100/100 | 206.7s | 0.48 req/s | 1.49s | 5.38s | 67% |
| c=8 | 100/100 | 55.5s | 1.80 req/s | 2.90s | 11.32s | 63% |
| c=16 Stress | 94/100 | 51.6s | nicht bewertet | nicht bewertet | nicht bewertet | nicht bewertet |

Achtfaches Batching steigerte den abgeschlossenen Durchsatz um etwa **3.7x**, obwohl jede einzelne Anfrage länger wartete. Der 16-fache Lauf verbesserte die Wall Time nur leicht und erzeugte sechs sofortige `fetch failed`-Transportfehler im ersten Batch. Wir schlossen ihn aus der Qualitätsbewertung aus, statt so zu tun, als wären das Modellfehler gewesen.

Die Qualität verschob sich zwischen dem sauberen c=1- und c=8-Lauf auch um vier Sonnet-Punkte. Das eingefrorene Harness nutzt Temperatur 0.15 statt null, daher ist etwas Sampling-Varianz zu erwarten; Batching kann zudem die numerische Ausführung verändern. Das c=1-Ergebnis ist unsere Qualitäts-Hauptzeile, das c=8-Ergebnis die Kapazitätsmessung.

## Der praktische Nachteil: kein Sehen

Dieser Checkpoint ist ein Textmodell. Anders als die Qwen 3.5 9B- und Gemma 4-Checkpoints in diesem Vergleich kann es keinen Screenshot inspizieren, eine Canvas-Anwendung lesen, visuell von einem defekten Accessibility-Baum genesen oder allein UI-OCR ausführen.

Das ist für WebBrain relevant. Ein kompakter Text-Planner kann weiterhin über Accessibility-Bäume und extrahierten Seiteninhalt arbeiten, ist aber kein vollständiger Ersatz für ein multimodales lokales Modell. Nanbeiges Agent-Effizienz ist beeindruckend; seine Modalitätsabdeckung ist schmaler.

## Fazit

Nanbeige 4.2 3B ist nicht hype-frei, aber auch keine Enttäuschung. Ein Modell mit 4B Gesamt- und 3B Nicht-Einbettungs-Parametern, das 90 strukturierte Aufrufe produziert, in 67% der Fälle das erste Tool von Sonnet trifft und mit einer Median-Latenz von 1.49 Sekunden bedient wird, ist ein starkes Kleinmodell-Ergebnis.

Die stärkere Behauptung übertrug sich nicht. Im eingefrorenen Browser-Planner-Test von WebBrain schlug es Qwen 3.5 9B **nicht** und auch Gemma 4 E4B nicht. Es gleich mit dem quantisierten Gemma 4 12B QAT-Lauf bei der Sonnet-Übereinstimmung, verlor aber bei den strengen Ideal-Aktions-Scores.

Die fairste Schlussfolgerung ist Reichweite, nicht Widerspruch. Nanbeiges veröffentlichte Siege stammen aus langfristigen Agent-, Büro-, Code- und Reasoning-Auswertungen unter den empfohlenen thinking-orientierten Scaffolds. Unser Test isoliert eine erste Browser-Aktion unter einem festen historischen Prompt. Die offiziellen Ergebnisse mögen in ihren Umgebungen korrekt sein; sie sind keine Garantie, dass dieses kleinere Modell WebBrains erstes Tool besser routen wird.

Für einen reinen lokalen Text-Assistenten mit langen Aufgaben und einem Nanbeige-bewussten Scaffold verdient diese Veröffentlichung mehr Tests. Für WebBrains aktuellen Browser-Planner mit niedriger Latenz bleibt **Qwen 3.5 9B die stärkere kleine lokale Standardwahl**, während Gemmas Multimodalität ein praktischer Vorteil bleibt.

Gespeicherte Ergebnisse:

```text
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c1_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c8_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c16_chrome_nanbeige4.2-3b_frozen
```

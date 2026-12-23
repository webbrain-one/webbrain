---
title: >
  Liquid LFM 2.5-8B-A1B beim Browser-Tool-Calling: Wo sich das neue On-Device-MoE einordnen lässt
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  Wir haben Liquid AIs LFM 2.5-8B-A1B (8.3B gesamt / 1.5B aktive MoE) in unseren Tool-Calling-Benchmark für Browser-Agents aufgenommen. Gegen Claude Sonnet 4.6 schlägt er beide kleinen Qwens, verliert aber gegen Gemma 4-E2B. Außerdem: ein Tool-Schema-Drift-Bug, der unsere Bewertung von allem verändert, und warum die Lizenz-Asymmetrie (LFMs $10M-Umsatzklippe vs. Gemma 4s schlichtes Apache 2.0) die Distillation-Entscheidung zu Gemma kippt.
excerpt: >
  Liquid AIs frisch erschienenes LFM 2.5-8B-A1B (8.3B gesamt / 1.5B aktive sparse MoE) stößt zu unserem Browser-Agent-Benchmark. Es schlägt beide kleinen Qwens und liegt in Reichweite von Gemma 4-E2B gegen Claude Sonnet 4.6 — aber für den Distillation-Slot kleiner Modelle gewinnt schlichtes Apache 2.0 weiterhin gegen LFM-Lizenz mit der $10M-Umsatzklippe. Außerdem: ein Tool-Schema-Drift-Bug, den wir entdeckt haben, und der Freeze-Fix, den wir ausgeliefert haben.
titleTag: >
  Liquid LFM 2.5-8B-A1B beim Browser-Tool-Calling: Wo sich das neue On-Device-MoE einordnen lässt - WebBrain-Blog
ogTitle: >
  Liquid LFM 2.5-8B-A1B beim Browser-Tool-Calling: Wo es hinpasst
ogDescription: >
  Liquid AIs On-Device-MoE mit 8B/1.5B aktiv in unserem Browser-Agent-Benchmark — und der Methodik-Bug, den er ans Licht brachte.
twitterTitle: >
  Liquid LFM 2.5-8B-A1B beim Browser-Tool-Calling: Wo es hinpasst
twitterDescription: >
  Ein On-Device-8B/1.5B-aktives MoE vs. Sonnet 4.6. Plus: ein Tool-Schema-Drift-Bug, der rückwirkend unsere Bewertung jedes künftigen Benchmarks verändert.
keywords:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
  - MoE
  - tool calling
  - browser agent
  - Claude Sonnet 4.6
  - WebBrain
  - Liquid Foundation Model
  - sparse mixture of experts
tags:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
html: true
lede: >
  Wir haben **LFM 2.5-8B-A1B** von Liquid AI — das gerade veröffentlichte On-Device-sparse-Mixture-of-Experts-Modell — in unseren Tool-Calling-Benchmark für Browser-Agents aufgenommen. Gegen Claude Sonnet 4.6 schlägt es beide kleinen Qwens (0.8B und 2B) und landet in Reichweite von Gemma 4-E2B, obwohl es pro Token nur 1.5B Parameter aktiviert. Derselbe Lauf förderte zudem einen Methodik-Bug zutage, der rückwirkend unsere Bewertung jedes künftigen Benchmarks verändert: Wenn das WebBrain-Tool-Schema zwischen Läufen driftet, wird der Score „vs Sonnet" unfair. Wir haben ihn behoben, indem wir das Schema einfroren.
---

## Was ist LFM 2.5-8B-A1B?

Liquid AI brachte [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b) am 28. Mai 2026 heraus — nur Tage vor diesem Benchmark. Es ist eine hybride Sparse-MoE für den On-Device-Einsatz: **8.3B Parameter gesamt, 1.5B aktiv pro Token** (das „A1B" im Namen steht für etwa 1B aktive Parameter). Die Architektur kombiniert Liquids LFM2-Backbone (24 Ebenen: 18 gated Short-Konvolutionen-„LIV"-Blöcke und 6 Grouped-Query-Attention-Blöcke) mit Sparse-MoE-FFNs pro Ebene ab Ebene 3 — 32 Experten pro Ebene mit Top-4-Routing über normalisiertes-Sigmoid-Gating. Das Kontextfenster umfasst 131,072 Tokens. Pretraining: 38T Tokens, plus RL-Posttraining in großem Maßstab, das Instruction Following, Tool-Nutzung, Mathematik und Wissensreasoning explizit anstrebt.

Das Labor wurde aus der Liquid-Neural-Networks-Forschung des MIT ausgegründet und hat die LFM-Serie auf Effizienz am Edge aufgebaut — Smartphones, Laptops, NPUs — statt der Genauigkeit in Frontier-Größe hinterherzujagen. Die 8B-A1B-Variante ist außerdem explizit ein *Reasoning-Modell*: Es erzeugt vor der finalen Antwort eine explizite Chain of Thought. Dieses Detail ist wichtig dafür, wie sich das Modell bei Browser-Aufgaben verhält. Offene Gewichte liegen auf [Hugging Face](https://huggingface.co/LiquidAI). Wir testeten über das `maternion/lfm2.5`-Ollama-Paket auf `localhost:11434` — dieselbe Harness wie beim Rest unseres Benchmarks.

Was uns aufhorchen ließ: Liquid AI behauptet, die 2.5-Linie führe vor kleinen Modellen derselben Klasse bei IFEval und IFBench, und hob Tool-Nutzung als erstklassiges RL-Trainingsziel hervor. Browser-Tool-Calling ist ein strengerer Test — das Modell muss aus einem großen Schema das richtige Tool auswählen und gültige Argumente übergeben. Wir wollten sehen, ob die Behauptung zum Tool-Training hält, wenn das Schema aus echten WebBrain-Tools besteht.

## Der Bug, den wir entdeckten (und was wir änderten)

Der erste LFM-2.5-Lauf sah schrecklich aus — 34% Übereinstimmung mit Sonnet, letzter Platz unter 14 Modellen. Wir wollten das gerade aufschreiben, da fiel uns etwas Verdächtiges auf: Die System-Prompt und die Tool-Liste, die LFM 2.5 sah, waren nicht dieselben, die Sonnet eine Woche zuvor gesehen hatte.

Das Tool-Schema von WebBrain lebt in `src/chrome/src/agent/tools.js` und entwickelt sich zwischen Releases weiter. Zwischen dem Baseline-Lauf am 23. Mai (den Sonnet definierte) und dem LFM-Lauf am 30. Mai waren zwei Tools entfernt (`execute_js`, `download_file`) und drei hinzugekommen (`drag_drop`, `hover`, `wait_for_stable`). Auch die System-Prompt hatte sich geändert. Damit waren 8 von Sonnets 100 Picks Tools, auf die LFM 2.5 gar keinen Zugriff hatte. „Übereinstimmung mit Sonnet" gegen ein anderes Schema zu bewerten, ist ungültig.

Wir behoben das durch einen **eingefrorenen Baseline**-Modus im Benchmark-Runner: eine Momentaufnahme der System-Prompt und des Tools-Arrays aus Sonnets Lauf, wörtlich abgespielt für jeden Vergleich. Der Runner akzeptiert jetzt `--freeze freeze/baseline-2026-05-23.json` und fixiert das Schema. Erneuter Lauf von LFM 2.5 unter dem eingefrorenen Baseline:

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>Der Freeze ist nicht kosmetisch.</strong> Er brachte LFM 2.5 von <strong>34% → 40%</strong> Übereinstimmung mit Sonnet. Sechs Prozentpunkte kamen allein dadurch zurück, dass das Modell dieselbe Tool-Liste und System-Prompt bekam wie die Referenz. Das ist die Größe des Methodik-Fehlers, den wir vorher hatten — und er wäre auch in jeden künftigen Vergleich eingepreist gewesen. Jeder Benchmark, den wir von nun an veröffentlichen, nutzt den eingefrorenen Baseline.
</div>

## Wie LFM 2.5 sich einordnet

Unter dem eingefrorenen Baseline landet LFM 2.5 bei 40% Übereinstimmung mit Sonnet, 38% bei der strengeren Metrik „Übereinstimmung, wenn Sonnet ein Tool wählte" (die die 8 Fälle ausschließt, in denen Sonnet kein Tool zurückgab), und 83% Tool-Call-Rate. Hier ist, wo es sich ins Leaderboard einfügt:

| # | Modell | Übereinstimmung mit Sonnet | Übereinstimmung (nur Tool) | Tool-Call-Rate | Klasse |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">Referenz</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B dicht |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B dicht |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B aktiv |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B aktiv |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B dicht |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B effektiv |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B effektiv |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B aktiv |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">neu</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B aktiv** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B dicht |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B dicht |

## Der richtige Vergleich: nach aktiver / effektiver Rechenleistung

Der Rohrang (12 von 14) ist irreführend, weil die Spalte „Gesamtparameter" über diese Modelle sehr Unterschiedliches aussagt. LFM 2.5-8B-A1B hat 8.3B gespeicherte Gewichte, aber nur 1.5B feuern pro Token. Die E-Serie von Gemma 4 nutzt MatFormer + Per-Layer Embeddings, sodass „2.3B effektiv" trotz größerer Speicher-Fußabdrucks tatsächlich die Laufzeitkosten sind. Die kleinen Qwen-3.5-Modelle sind schlicht dicht. Der ehrliche Vergleich geht über *aktive oder effektive Parameter zur Inferenzzeit*:

| Modell | Aktiv / effektiv | Gespeichert | Übereinstimmung mit Sonnet | Tool-Call-Rate |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B effektiv | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B (dicht) | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B aktiv | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B (dicht) | 0.8B | 0.8B | 37.0% | 90% |

Im Band von 1–2.5B aktiven Parametern bleibt Gemma 4-E2B mit 63% der klare Browser-Agent-Champion — nichts in dieser Gewichtsklasse kommt nahe heran. LFM 2.5 landet mit 40% auf dem zweiten Platz und schlägt beide kleinen Qwens mit 3–4 Punkten bei vergleichbarer aktiver Rechenleistung. Bemerkenswert: LFM 2.5 hat in dieser Gruppe den größten *gespeicherten* Fußabdruck (8.3 GB Gewichte in fp16, oder etwa 4.6 GB in int4) — es ist klein zur Laufzeit, aber nicht klein auf der Platte — der MoE-Trade-off.

Die Behauptung von Liquid AI, die 2.5-Linie sei auf Tool-Nutzung getrimmt, wird von den Daten teilweise gestützt. Die Tool-Call-Rate von 83% liegt zwischen den „tool-sicher-aber-falsch" kleinen Qwens (89–90%) und Sonnets bedachterem 92%. Das Modell hat gelernt, im richtigen Tempo *nach Tools zu greifen*. Wo es schwächelt, ist die Tool*Auswahl* — das passende Tool für eine gegebene DOM-steuernde Aufgabe. Wir vermuten, dass das teilweise am Reasoning-only-Training liegt: Ein CoT-zuerst-Modell verbrennt Tokens mit Grübeln, bevor es handelt, was bei einem One-Shot-Benchmark wie „kein Tool-Call" aussehen kann, selbst wenn die zugrunde liegende Entscheidung in einer zweiten Runde korrekt gewesen wäre.

## Wo LFM 2.5 von Sonnet abweicht

In der Aufschlüsselung pro Aufgabe ist die Abweichung systematisch, nicht zufällig. LFM 2.5 hat eine klare Tool-Präferenz-Bias gegenüber Sonnet:

- **Nutzt `get_accessibility_tree` zu wenig:** 18 Picks gegen Sonnets 32. Der Accessibility Tree ist das kanonische „Sieh dir die Seitenstruktur an, bevor du handelst"-Tool, und Sonnet greift häufiger danach als nach jedem anderen.
- **Nutzt `navigate` zu wenig:** 14 gegen Sonnets 23. LFM 2.5 geht manchmal zu `new_tab` oder `research_url`, wo Sonnet einfach den aktuellen Tab navigiert.
- **Nutzt `read_page` und `research_url` zu viel:** 13 + 9 gegen Sonnets 5 + 0. Sonnet wählt `research_url` in diesen 100 Fällen nie. LFM 2.5 greift als Standardantwort zu Inhalt-lesen-Tools.
- **Gibt öfter kein Tool zurück:** 17 Fälle, in denen LFM 2.5 nur Text ausgab, gegen Sonnets 8. Dreizehn davon überschneiden mit Fällen, in denen Sonnet ein echtes Tool wählte.

Das liest sich weniger wie „das Modell kann über Browser-Aktionen nicht raisonieren" und mehr wie „das Modell hat eine andere Theorie davon, was man zuerst tut". Sein Instinkt ist, Inhalt zu lesen, bevor es darauf handelt; Sonnets Instinkt ist, zuerst die Seitenstruktur zu inspizieren. Beides sind kohärente Strategien. Sie sind nur verschieden.

## Wo LFM 2.5 für WebBrain passt

Mit 1.5B aktiven Parametern pro Token besetzt LFM 2.5-8B-A1B eine nützliche Nische für On-Device-Inferenz: vergleichbare Laufzeitkosten wie Gemma 4-E2B (2.3B effektiv), offene Gewichte, von Tag eins für Laptops und NPUs entworfen und auf Tool-Nutzung getrimmt. Wir haben [bereits früher](/blog/llm-tool-calling-benchmark) darüber geschrieben, in künftigen WebBrain-Releases Browser-interne Inferenz über WebGPU auszuliefern, und das Modellauswahl-Problem für diesen Pfad ist grundlegend anders als die Frage „bestes Modell auf einer kräftigen GPU". Man will etwas, dessen *Compute pro Token* niedrig bleibt, in die verfügbaren Browser-Speicherbudgets passt und sich anmutig zurücknimmt, wenn der Rechner des Nutzers unter Last steht. In dieser Betrachtung ist ein MoE, das jeweils nur 1.5B aktiviert, genau die Architektur, die man will — man zahlt einmalige Gewichtsladekosten und läuft dann günstig.

Für reines Tool-Routing bei Browser-Aufgaben heute ist Gemma 4-E2B mit 63% weiterhin die kleine Modellwahl. LFM 2.5 ist der Vize in seiner Compute-Klasse mit 40%, und das Modell ist brandneu — dies ist die erste WebBrain-Messung, die wir dazu haben. Liquid AIs Fokus auf On-Device-Deployment bedeutet auch, dass die Inferenz-Story (Quantisierung, mobile NPU-Pfade, deterministische Latenz) bei ihnen ernster genommen wird als bei Labs, die auf Cloud-Skalen-Serving zielen. Das zählt für unseren Use Case.

Zwei konkrete Dinge, die wir als Nächstes probieren: (1) die WebBrain-System-Prompt anpassen, um die Tool-Auswahl in Richtung „erst inspizieren" statt „erst lesen" zu schubsen — diese Änderung allein könnte mehrere Punkte zurückholen, ohne irgendetwas nachzutrainieren; (2) erneut mit einem Multi-Turn-Agent-Loop statt Single-Shot-Bewertung laufen, denn ein CoT-Reasoning-Modell wird bei der „erster-Tool-Call"-Auswertung wahrscheinlich unterbewertet.

## Fazit: Für Distillation weiterhin Gemma 4-E2B

Für alle, die ein kleines Modell auswählen, um *darauf aufzubauen* — distillieren, feintunen, in einer Extension oder App ausliefern — ist die Entscheidung derzeit nicht knapp. Gemma 4-E2B ist die bessere Wahl, und das nicht nur wegen der 23-Punkte-Lücke beim Browser-Tool-Calling (63% gegen 40% gegen Sonnet).

Die Lizenz zählt ebenfalls. Gemma 4 erscheint unter [schlichtem Apache 2.0](https://ai.google.dev/gemma/terms) — eine echte Änderung gegenüber früheren Gemma-Generationen, die eine eigene eingeschränkte Lizenz mitbrachten. Keine Umschwellen, keine Nutzungsvorbehalte, keine Pflicht, zurückzukommen und neu zu verhandeln. Man darf Gemma 4 feintunen, das Derivat kommerziell weitergeben und sogar mit Googles eigenen Produkten konkurrieren, ohne jemanden zu fragen.

LFM 2.5 erscheint unter der [LFM Open License v1.0](https://www.liquid.ai/lfm-license), die von Apache-2.0 abgeleitet ist, aber eine folgenreiche Klausel hinzufügt: Kommerzielle Nutzung ist kostenlos *nur solange Ihr Jahresumsatz unter $10M USD liegt*. Überschreiten Sie die Schwelle, endet die kommerzielle Lizenzgewährung — Sie müssen `sales@liquid.ai` für eine kostenpflichtige Lizenz kontaktieren. Von Liquids Seite ergibt das völlig Sinn. Sie haben nicht das Budget „Forschung als Verlustführer" von Google, und die $10M-Untergrenze ist so kalibriert, dass Hobbyisten, Forscher und Startups vor Umsatz die Modelle frei nutzen können, während das Enterprise-Segment Geld bringt. Für ein junges Labor ist das ein vernünftiges Geschäftsmodell.

Aber wenn Sie ein Startup oder ein Open-Source-Projekt sind, das entscheidet, welches Modell Sie auf Ihre eigene Hardware-Zielplattform distillieren, ist diese $10M-Klippe ein Problem Ihres künftigen Ichs, über das man nachdenken sollte. Wenn Ihr Projekt Erfolg hat und die Schwelle in drei Jahren überschreitet, stehen Sie vor der Wahl, mitten im Flug neu zu verhandeln oder Ihren Stack auf eine andere Basis umzuschreiben. Gemma 4 hat dieses Risiko nicht — die Lizenz, mit der Sie starten, ist die Lizenz, die Sie behalten.

Also: LFM 2.5 ist eine interessante On-Device-Architektur aus einem Labor, das man im Blick behalten sollte, und wir werden die Linie erneut testen, wenn sie sich weiterentwickelt. Für WebBrains kleinen Modell-Slot heute bleiben wir bei Gemma 4-E2B.

## Reproduzierbarkeit

Der eingefrorene Baseline (System-Prompt + Tool-Array aus Sonnets Lauf vom 23. Mai, 41 Tools, System-Hash `5c4fac1387025050`) und der Runner-Patch liegen im Repo. Um dieses LFM-2.5-Ergebnis gegen eine eigene Ollama-Instanz zu reproduzieren:

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

Sie sollten ein Banner wie dieses sehen:

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

Wenn Sie dieses Banner nicht sehen, läuft der Run auf dem live driftenden Schema und die Zahlen sind nicht vergleichbar.

Alle Daten und der interaktive Explorer:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — Tabellen und die pro-Aufgabe HTML-Matrix
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — die Momentaufnahme, auf die der Runner fixiert ist

Tags: #LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI

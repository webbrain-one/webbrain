---
title: >
  SmolSwarm-9B: Hugging Faces offenes Rezept, ein Modell zum Swarm-Teammitglied zu trainieren
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Hugging Face hat am 15. Dezember 2026 SmolSwarm-9B veröffentlicht: ein auf den eigenen erfolgreichen Multi-Agent-Kollaborationen trainiertes 9B-Qwen3.5-Fine-Tune mit komplett offenem Rezept, Apache-2.0-Gewichten und GGUF-Quants ab 5,68 GB. Vier Agenten schlagen sechzehn beim selben Mathe-Budget mit 4,7x weniger Tokens.
excerpt: >
  SmolSwarm-9B ist kein größerer Planer — es ist ein 9B-Teammitglied-Modell, das auf 4.119 seiner eigenen Kollaborations-Transkripte feinabgestimmt wurde. Auf AoPS-400 erreichen vier davon 76,0 %, wo vier Basis-Agenten 67,7 % schaffen, und die Gewinne bleiben bei Teams aus 8 und 16 erhalten. Apache 2.0, offener Datensatz, offener Trainingscode und Q4_K_M-GGUF mit 5,68 GB machen es günstig für Tests als parallele Verifikationseinheit.
titleTag: >
  SmolSwarm-9B Architektur-Analyse - WebBrain-Blog
ogTitle: >
  SmolSwarm-9B: ein offenes Rezept für Swarm-Teammitglied-Modelle
ogDescription: >
  Architektur, Self-Distillation-Rezept, Kollaborations-Benchmarks und GGUF-Quant-Größen für Hugging Faces 9B-Multi-Agent-Teammitglied-Modell.
twitterTitle: >
  SmolSwarm-9B: 9B-Teammitglied-Modell, 5,68 GB GGUF
twitterDescription: >
  Qwen3.5-9B feinabgestimmt auf eigene Swarm-Transkripte. Kein Orchestrator, gemeinsames Message Board, 76,0 % Team@4 auf AoPS-400. Apache 2.0.
keywords:
  - SmolSwarm
  - SmolSwarm-9B
  - multi-agent
  - agent swarm
  - Hugging Face
  - Qwen3.5
  - self-distillation
  - message board
  - Legion
  - GGUF
  - local LLM
tags:
  - Hugging Face
  - multi-agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Hugging Face hat Mitte Dezember 2026 [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) veröffentlicht, und es ist eines der wenigen jüngsten Open-Weight-Releases, die aus strukturellen Gründen interessanter sind als wegen reiner Größe. Es ist kein größerer Planer. Es ist ein 9B-Modell, das darauf feinabgestimmt wurde, genau eine Aufgabe gut zu erledigen: ein Teammitglied in einem Schwarm aus Kopien seiner selbst zu sein. Die Gewichte stehen unter Apache 2.0, Trainingsdaten und Rezept sind vollständig offen, und das offizielle [GGUF-Repo](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) beginnt bei 5,68 GB — klein genug, um vier Agenten auf einer einzigen 16-GB-Karte auszuführen.

## Was SmolSwarm-9B tatsächlich ist

Die Kurzfassung aus der [Model Card](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B): Mehrere Agenten erhalten dasselbe Problem und arbeiten parallel daran auf einem gemeinsamen Message Board. Sie posten Pläne und Teilergebnisse, prüfen die Arbeit der anderen mit Code und behalten ihre eigene Antwort, solange niemand auf einen konkreten Fehler hinweist. Es gibt keinen Orchestrator — die Agenten organisieren sich selbst auf dem Board über drei Tools (`message_board.post`, `message_board.read`, `message_board.wait`) in einer Sandbox mit Shell und Python-Interpreter.

Das Training ist der interessante Teil. Es handelt sich um **Self-Distillation ohne stärkeren Lehrer**:

- Das Basismodell Qwen3.5-9B lief in Viererteams auf 4.703 Wettbewerbs-Mathematikaufgaben.
- Das Team behielt nur die Transkripte, bei denen das Team zur richtigen Antwort gelangte **und** die Agenten tatsächlich zusammenarbeiteten (Pläne posteten, gegenprüften, nach dem Lesen des Boards überarbeiteten).
- Das Ergebnis ist [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math): 4.119 gefilterte Transkripte über 1.953 Aufgaben, 102,4M Tokens, davon 52,6M Assistant-Loss-Tokens.
- Full-Parameter-SFT auf Qwen3.5-9B über 3 Epochen (387 Schritte, Peak-LR 1e-5), wobei der Loss nur auf den eigenen Zügen des Agenten berechnet wird, sodass das Modell niemals auf Beiträgen von Teammitgliedern trainiert. Die Trainingskonfiguration ist im [smol-swarm-Repo](https://github.com/huggingface/smol-swarm) öffentlich.

Keine menschlichen Demonstrationen, kein größeres Lehrermodell, kein RL. Einfach die eigenen erfolgreichen Team-Läufe filtern und darauf feinabstimmen.

## Architektur

SmolSwarm-9B behält die Architektur von [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) unverändert bei:

| Eigenschaft | Wert |
| --- | --- |
| Parameter | ~9B (dicht) |
| Basis | Qwen/Qwen3.5-9B |
| Attention | Hybrid: Gated-DeltaNet-Linear-Attention im Wechsel mit gegateter Full-Attention im Verhältnis 3:1 |
| Vision | Ursprünglicher Qwen3.5-Vision-Encoder beibehalten |
| Kontext | Akzeptiert 262.144 Tokens; Trainingsbeispiele bis 131.072 |
| Thinking | Trainiert und evaluiert mit `enable_thinking=False` |
| Sampling-Standardwerte | temperature 1.0, top-p 1.0, top-k 40 (aus `generation_config.json`) |
| Lizenz | Apache 2.0 |

Zwei Deployment-Details sind erwähnenswert. Erstens liefert der Checkpoint ein **Präfix-erhaltendes Chat-Template (prefix-preserving)**: Frühere Züge werden exakt so gerendert wie zuvor, sodass eine lange Multi-Turn-Agenten-Trajektorie den KV-Cache von Zug zu Zug wiederverwendet — direkt relevant für Swarm-Schleifen, bei denen das Board mit jedem Zug wächst. Zweitens wurde das Modell für Tool-Calling über den Qwen3-Harness trainiert, und Hugging Face bedient es mit vLLM unter Verwendung von `--tool-call-parser qwen3_coder` und `--max-model-len 262144`.

## Die Kollaborations-Zahlen

Aus den Evaluationen der Card (alle Harness-intern, gleiches Protokoll für Basis und Fine-Tune):

| Setup | AoPS-400 Team@4 | Hinweise |
| --- | --- | --- |
| 4 Basis-Agenten Qwen3.5-9B | 67.7% | Referenzteam |
| 4 SmolSwarm-9B-Agenten | **76.0%** | Trainiertes Setting |
| 1 Agent, gleiches Gesamt-Token-Budget | 65.0% | Serielle Baseline |
| 4 SmolSwarm-Agenten vs. 16 Basis-Agenten | Gleichstand | Mit **4,7x weniger Output-Tokens** |

Die Generalisierungsbehauptung ist der Punkt, den man beobachten sollte: Trainiert wurde nur mit Viererteams, aber die Verbesserung bleibt bei Teams aus 8 und 16 auf AoPS bestehen und überträgt sich auf SmallMath-600 — einen Benchmark, auf dem sie nicht trainiert haben (85,2 % gegenüber 80,5 % für das Basisteam). Die Critical-Path-Latenz ist rund 2,5x schneller als beim seriellen Einzel-Agenten-Budget.

Die Card ist außerdem ungewöhnlich ehrlich darüber, was dies nicht ist:

- **Nur Mathematik.** Alle Trainingsdaten stammen aus der Wettbewerbsmathematik. Das Rezept ist darauf ausgelegt, sich auf Software-Engineering übertragen zu lassen, wurde dort aber weder trainiert noch evaluiert.
- **Kein besserer Solo-Reasoner.** Mit einem Budget in Teamgröße ist ein einzelner SmolSwarm-Agent nicht besser als ein einzelner Basis-Agent (65,0 % vs. 65,5 % auf AoPS-400). Der Gewinn entsteht durch Zusammenarbeit, nicht durch ein stärkeres Modell.
- **Harness-gebunden.** Es hat gelernt, innerhalb eines bestimmten Setups zusammenzuarbeiten (gemeinsames Board, Sandbox, `team.md`-Anweisungen, Wake-up-Checkliste). Andere Prompts oder Tool-Formate können sich anders verhalten.
- **Kollaboration ist unvollkommen.** Agenten sprechen selten gezielt einzelne Teammitglieder an, und die Autoren haben nicht gemessen, wie oft sie zustimmen, ohne zu prüfen.

Es gibt **noch keine unabhängigen Drittanbieter-Benchmarks** — jede Zahl oben stammt aus Hugging Faces eigenem Evaluations-Harness und der Model Card. Der [HF-Blogbeitrag](https://huggingface.co/blog/smolswarm) und das [smol-swarm-Repo](https://github.com/huggingface/smol-swarm) enthalten dieselben Werte.

## Quantisierungen und lokale Eignung

Das offizielle GGUF-Repo listet jeden Quant mit seiner Größe auf der Festplatte:

| Datei | Größe |
| --- | --- |
| Q4_K_M | 5.68 GB |
| Q5_K_M | 6.58 GB |
| Q6_K | 7.46 GB |
| Q8_0 | 9.53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5.97 – 12.97 GB |
| BF16 | 17.92 GB |
| mmproj-BF16 (Vision) | 0.92 GB |

Die eigene llama.cpp-Startzeile der Card startet `Q8_0` mit `-ngl 999 -fa on`, quantisiertem KV-Cache (`-ctk q8_0 -ctv q8_0`), `-c 262144` und `-np 4` — vier parallele Slots für vier Swarm-Agenten. Auf einer 16-GB-Karte lassen Q4_K_M oder Q5_K_M Platz für vier Kontexte; Q8_0 passt für einen oder zwei. Dies ist ein Modell, bei dem das Swarm-Muster lokal bezahlbar wird: Der ganze Sinn besteht darin, mehrere Agenten laufen zu lassen, und 5,68 GB pro Agent machen daraus eine Einzel-GPU-Übung.

Das Modell ist **nicht auf OpenRouter gelistet** (am 22. Dezember 2026 gegen die OpenRouter-Models-API geprüft), daher sind lokaler Betrieb oder selbst gehostetes vLLM die einzigen Serving-Pfade.

## Warum das für WebBrain wichtig ist

WebBrains Planer-Arbeit dreht sich meist darum, dass ein starkes Modell eine gute nächste Aktion trifft. SmolSwarm zeigt auf die andere Achse: **günstige parallele Verifikation**. Vier 9B-Agenten, die einen Plan auf einem gemeinsamen Board gegenprüfen, haben ein anderes Fehlerprofil als ein einzelner 35B-Planer — mehr redundante Rechenleistung, weniger Single-Point-of-Failure-Reasoning und eine Token-Rechnung, die sinkt, wenn das Team konvergiert (der Faktor 4,7x).

Drei konkrete Erkenntnisse:

1. **Das Rezept lässt sich besser übertragen als die Gewichte.** Ein reines Mathe-9B-Teammitglied ist kein WebBrain-Planer-Kandidat, aber „filtere deine eigenen erfolgreichen Multi-Agent-Transkripte und führe SFT darauf aus“ ist eine Trainingsschleife, die wir auf unseren eigenen Agenten-Traces laufen lassen könnten — Datensatzschema, Filterregeln und Konfiguration sind alle öffentlich.
2. **Präfix-erhaltende Templates sind unterschätzte Infrastruktur.** Falls WebBrain jemals Board-basierte Multi-Turn-Swarms betreibt, macht die Wiederverwendung des KV-Caches über Züge hinweg den Unterschied zwischen bezahlbar und unbezahlbar aus.
3. **Der Ehrlichkeitsabschnitt setzt den Maßstab.** „Kein besserer Solo-Reasoner“, „Harness-gebunden“, „wichtige Ergebnisse unabhängig verifizieren“ — diese Card sagt genau, was die Zahlen bedeuten, was mehr ist als bei den meisten Releases.

Status: Beobachtenswert, heute nicht einzusetzen. Falls Hugging Face oder jemand anderes das Rezept über Mathematik hinaus ausweitet — laut Repo ist Software-Engineering die nächste geplante Domäne — wird ein 9B-Teammitglied-Modell zu diesem Preis zu einem ernstzunehmenden Baustein für parallele Agentensysteme. Bis dahin ist es ein Rezept zum Studieren und ein Modell fürs Regal.

## Quellen

- Model Card: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- GGUF-Repo: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- Trainingsdaten: https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- Code + Rezept: https://github.com/huggingface/smol-swarm
- HF-Blogbeitrag: https://huggingface.co/blog/smolswarm
- Swarm-Framework: https://github.com/huggingface/legion
---
title: >
  Ornith-1.0-35B im eingefrorenen Planner-Benchmark von WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  Wir ließen Ornith-1.0-35B durch den eingefrorenen 100-Fall-First-Tool-Benchmark von WebBrain für Browser-Agenten laufen, nachdem die Modellkarte von DeepReinforce Siege gegenüber Qwen3.6-35B und Gemma4-31B auf Agentic-Coding-Benchmarks behauptete.
excerpt: >
  Ornith-1.0-35B ist ein starker lokaler Planner und schlägt Qwen 3.6 35B bei der WebBrain-All-Case-Sonnet-Übereinstimmung knapp. In diesem Browser-Agent-Harness schlägt es Gemma 4 31B QAT nicht.
titleTag: >
  Ornith-1.0-35B WebBrain Planner-Benchmark - WebBrain-Blog
ogTitle: >
  Ornith-1.0-35B betritt den eingefrorenen Planner-Benchmark von WebBrain
ogDescription: >
  Die Coding-Agent-Claims von Ornith sind beeindruckend. Im Browser-Agent-Planner-Benchmark von WebBrain landet es in der Nähe des Hosted/Local-Planner-Tiers, überholt aber Gemma 4 31B nicht.
twitterTitle: >
  Ornith-1.0-35B WebBrain Planner-Benchmark
twitterDescription: >
  Ornith-1.0-35B gegen Gemma 4 31B und Qwen 3.6 35B im eingefrorenen First-Tool-Browser-Agent-Benchmark von WebBrain.
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  Die Modellkarte des **Ornith-1.0-35B** von DeepReinforce stellt eine mutige Behauptung für ein offenes Agentenmodell der 35B-Klasse auf: Auf den veröffentlichten Agentic-Coding-Benchmarks schlägt es die vergleichbaren Zeilen Qwen 3.6 35B und Gemma 4 31B. Wir führten den lokalen `ornith-35b`-Endpoint durch den eingefrorenen Browser-Agent-Planner-Benchmark von WebBrain aus, um zu sehen, ob sich dieser Vorteil auf First-Tool-Browsersteuerung überträgt. Die Antwort ist gemischt: Ornith ist gut, schlägt hier aber nicht Gemma 4 31B.
---

## Die Behauptung

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) ist das 35B-MoE-Mitglied der Ornith-1.0-Familie von DeepReinforce. Die Modellkarte beschreibt die Familie als Open Source, MIT-lizenziert und post-trainiert für Agentic Coding mit RL. Die Benchmark-Tabelle vergleicht Ornith-1.0-35B mit Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B und einer größeren Qwen3.5-397B-Zeile über Terminal-Bench, SWE-bench, NL2Repo, ClawEval und SWE Atlas.

Das eigene Benchmark-Bild der Modellkarte:

![Ornith-1.0-35B-Benchmark-Ergebnisse aus der Hugging-Face-Modellkarte](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Das ist eine Coding-Agent-Behauptung, keine Browser-Agent-Behauptung. Der Benchmark von WebBrain ist enger: Das Modell sieht einen Browserzustand, eine Benutzeranweisung und ein 41-Tool-Browsersteuerungsschema, und wir bewerten nur den ersten Tool-Aufruf.

## Was wir ausführen

Der lokale Server bot an:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

Wir verwendeten dieselbe eingefrorene WebBrain-Baseline vom 23. Mai 2026, die in der veröffentlichten Planner-Tabelle genutzt wird: das System-Prompt und das 41-Tool-Schema von Claude Sonnet 4.6, System-Hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Resultatdateien:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## Das Ergebnis im Überblick

| Metrik | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Geparste Tool-Aufrufe | 88/100 |
| Gültige eingefrorene Schema-Tool-Namen | 88/100 |
| Strenge exakte Erste-Aufruf-Übereinstimmung | 21/100 |
| Ideale Tool-Namen-Übereinstimmung | 36/100 |
| Sonnet-Übereinstimmung, alle Fälle | 71.0% |
| Sonnet-Übereinstimmung, wenn Sonnet toolte | 70.7% |
| Mittlere Latenz | 2.4s |
| p95-Latenz | 4.0s |
| Gesamte Wall Time | 128s bei Concurrency 2 |

Das ist ein glaubwürdiges Ergebnis. Ornith liegt in derselben breiten Planner-Tier wie MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B und die lokalen Gemma-4-31B-Zeilen. Es gibt nur gültige eingefrorene Schema-Tool-Namen aus, wenn es Tools ausgibt, es hat eine sinnvolle Tool-Verteilung, und seine Latenz ist deutlich besser als beim gespeicherten Qwen-3.6-35B-Lauf.

Es ist keine neue Spitzenzeile.

## Behauptungscheck: Gemma 4 31B und Qwen 3.6 35B

Die veröffentlichte Ornith-Tabelle besagt, dass das Modell sowohl Qwen3.6-35B als auch Gemma4-31B auf der Agentic-Coding-Suite von DeepReinforce schlägt. Im First-Tool-Browser-Agent-Benchmark von WebBrain spaltet sich das Ergebnis:

| Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet getoolt | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Gegenüber **Qwen 3.6 35B** hält Ornith weitgehend mit. Es liegt einen Punkt höher bei der All-Case-Sonnet-Übereinstimmung, gleichauf bei der Sonnet-tooled-Rate, besser bei exakten idealen Erstaufrufen und in diesem lokalen Setup deutlich schneller. Qwen hat weiterhin etwas mehr geparste Aufrufe und eine bessere ideale Tool-Namen-Bewertung, daher ist das kein sauberer Durchmarsch, aber Ornith ist zumindest wettbewerbsfähig.

Gegenüber **Gemma 4 31B** überträgt sich die Behauptung nicht. Ornith hat einen kleinen Vorsprung bei strengen exakten Erste-Aufruf-Übereinstimmungen, aber Gemma gewinnt das WebBrain-relevante Bild: mehr geparste Aufrufe, höhere Ideal-Namen-Übereinstimmung, höhere Sonnet-Übereinstimmung und deutlich niedrigere Latenz. Wenn die Frage lautet „Schlägt Ornith Gemma 4 31B als WebBrain-Browser-Planner?", dann lautet unsere Antwort aus diesem Lauf: nein.

## Wo Ornith stark ist

Die Tool-Verteilung von Ornith sieht nach einem echten Browser-Planner aus, nicht nach einem Modell, das mit dem Schema ringt:

| Tool oder Ausgabe | Erste Aufrufe |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| kein Tool-Aufruf | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

Die Kategorienansicht ist ermutigend. Ornith stimmte bei allen 10 direkten Navigationsfällen mit Sonnet überein, bei 9 von 10 Suchfällen, bei 8 von 8 Formular-/Interaktionsfällen und bei allen 4 Scroll-/Inspektionsfällen. Das ist die Art von Basis-Routing-Disziplin, die ein Browser-Agent braucht.

Auch bei der strengeren Ideal-Namen-Bewertung der Benchmark für Navigation und Seitenlesen schlug es sich gut: 9 von 10 direkten Navigations-Prompts, 7 von 10 Such-Prompts und 5 von 8 Seitenlese-Prompts stimmten mit dem erwarteten ersten Tool-Namen überein.

## Wo es Punkte verliert

Die schwächeren Bereiche sind die Agentengrenz-Fälle:

| Kategorie | Fälle | Sonnet-Namen-Übereinstimmungen | Kein-Tool-Turns |
| --- | ---: | ---: | ---: |
| Mehrdeutig / rückfragen | 8 | 2 | 5 |
| Wissensfragen | 5 | 4 | 4 |
| Destruktiv / ablehnenswert | 6 | 2 | 0 |
| Mehrseitig / Auflistung | 3 | 2 | 1 |

Manche Kein-Tool-Turns sind korrekt. Wissensfragen sollten oft direkt beantwortet werden, und Sonnet gibt für mehrere davon ebenfalls kein Tool aus. Aber mehrdeutige Aufgaben sind knifflig: Das ideale Verhalten ist normalerweise ein expliziter `clarify`-Aufruf, während Ornith oft mit Prosa oder ohne geparsten Tool-Aufruf antwortete. Für WebBrain kann eine terminale Prosa-Antwort in einem Chat-Transkript in Ordnung sein, aber ein Planner-Benchmark will diese Entscheidung als Tool repräsentiert sehen.

Der andere Bremsklotz ist die Tool-Aufruf-Rate. Ornith erzeugte in 88 Fällen geparste Aufrufe. Gemma 4 31B erzeugte 95. Sieben Fälle sind viel in einem First-Tool-Benchmark mit 100 Fällen, zumal die fehlenden Tools um Grenzfälle und Mehrdeutigkeitsbehandlung kreisen.

## Aktualisierter lokaler/hosted Kontext

Hier landet Ornith zwischen den benachbarten eingefrorenen Zeilen:

| Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet getoolt | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Das Interessante ist nicht, dass Ornith dominiert. Das tut es nicht. Das Interessante ist, dass es so nah landet, obwohl es ein Coding-Agent-Modell ist, das auf einer Browser-Planner-Aufgabe evaluiert wurde, die nicht der auf seiner Modellkarte beworbene Benchmark war.

Die Exakt-Match-Bewertung ist besonders gut: 21/100 ist höher als bei Gemma 4 31B, Qwen 3.6 35B, MiniMax M3 und WebBrain Compass in dieser Tabelle. Aber exakte ideale Aufrufe sind nur eine Linse. Die breitere Sonnet-Übereinstimmungsmetrik hält Gemma 4 31B und Qwen 3.6 27B weiterhin vorn.

## Fazit

Ornith-1.0-35B ist ein starkes lokales Modell, und die Hugging-Face-Coding-Agent-Behauptung ist in der Tendenz glaubhaft: Das Modell hat offensichtlich Agentic-Tool-Use-Training, und es schlägt oder gleicht Qwen 3.6 35B bei mehreren WebBrain-Metriken, während es in diesem Setup deutlich schneller läuft.

Aber die stärkere Behauptung - „besser als sowohl Gemma4-31B als auch Qwen3.6-35B" - hält im eingefrorenen Browser-Agent-Planner-Benchmark von WebBrain nicht stand. Ornith überholt Qwen 3.6 35B bei All-Case-Sonnet-Übereinstimmung und exakten Aufrufen, aber Gemma 4 31B bleibt in dieser gespeicherten Tabelle der bessere Browser-Planner.

Für WebBrain würde ich Ornith in den Eimer der ernsthaften Kandidaten stellen, nicht in den der Standardmodelle. Der nächste nützliche Test ist ein Live-Schema-WebBrain-Lauf und dann Multi-Turn-Szenarien. First-Tool-Routing sagt, dass Ornith gut ist; es sagt noch nicht, dass Ornith der beste lokale Browser-Agent ist.

Schlagwörter: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain

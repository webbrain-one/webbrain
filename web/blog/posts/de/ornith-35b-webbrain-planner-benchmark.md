---
title: >
  Ornith-1.0-35B im eingefrorenen Planner-Benchmark von WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  Wir haben Ornith-1.0-35B durch den eingefrorenen 100-Fälle-Browser-Agenten-Benchmark von WebBrain für den ersten Tool-Aufruf laufen lassen, nachdem die Modellkarte von DeepReinforce Siege gegenüber Qwen3.6-35B und Gemma4-31B bei Agentic-Coding-Benchmarks behauptet hatte.
excerpt: >
  Ornith-1.0-35B ist ein starker lokaler Planner und schlägt Qwen 3.6 35B bei der Sonnet-Alignment über alle Fälle von WebBrain knapp. In diesem Browser-Agenten-Harness schlägt es Gemma 4 31B QAT nicht.
titleTag: >
  Ornith-1.0-35B WebBrain Planner-Benchmark - WebBrain-Blog
ogTitle: >
  Ornith-1.0-35B betritt den eingefrorenen Planner-Benchmark von WebBrain
ogDescription: >
  Die Coding-Agent-Ansprüche von Ornith sind beeindruckend. Im Browser-Agenten-Planner-Benchmark von WebBrain landet es nahe am Niveau der gehosteten/lokalen Planner, überholt aber Gemma 4 31B nicht.
twitterTitle: >
  Ornith-1.0-35B WebBrain Planner-Benchmark
twitterDescription: >
  Ornith-1.0-35B gegen Gemma 4 31B und Qwen 3.6 35B im eingefrorenen Erste-Tool-Browser-Agenten-Benchmark von WebBrain.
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
  Die Modellkarte von **Ornith-1.0-35B** von DeepReinforce stellt eine mutige Behauptung für ein offenes Agentenmodell der 35B-Klasse auf: In den veröffentlichten Agentic-Coding-Benchmarks schlagen sie die vergleichbaren Zeilen von Qwen 3.6 35B und Gemma 4 31B. Wir haben den lokalen `ornith-35b`-Endpoint durch den eingefrorenen Browser-Agenten-Planner-Benchmark von WebBrain laufen lassen, um zu sehen, ob sich dieser Vorteil auf die Browsersteuerung mit dem ersten Tool überträgt. Die Antwort ist gemischt: Ornith ist gut, schlägt aber hier Gemma 4 31B nicht.
---

## Die Behauptung

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) ist das 35B-MoE-Mitglied der Ornith-1.0-Familie von DeepReinforce. Die Modellkarte beschreibt die Familie als Open Source, MIT-lizenziert und per RL post-trainiert für Agentic Coding. Die Benchmark-Tabelle der Karte vergleicht Ornith-1.0-35B mit Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B und einer größeren Qwen3.5-397B-Zeile über Terminal-Bench, SWE-bench, NL2Repo, ClawEval und SWE Atlas.

Das eigene Benchmark-Bild der Modellkarte:

![Benchmark-Ergebnisse von Ornith-1.0-35B aus der Hugging-Face-Modellkarte](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Das ist eine Coding-Agent-Behauptung, keine Browser-Agent-Behauptung. Der Benchmark von WebBrain ist enger: Das Modell sieht einen Browserzustand, eine Benutzeranweisung und ein 41-Tool-Schema zur Browsersteuerung, und wir bewerten nur den ersten Tool-Aufruf.

## Was wir ausgeführt haben

Der lokale Server bewarb:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

Wir nutzten dieselbe eingefrorene WebBrain-Baseline vom 23. Mai 2026, die auch in der veröffentlichten Planner-Tabelle steht: der System-Prompt und das 41-Tool-Schema von Claude Sonnet 4.6, System-Hash `5c4fac1387025050`.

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

Ergebnisdateien:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## Das wichtigste Ergebnis

| Metrik | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Geparste Tool-Aufrufe | 88/100 |
| Gültige Tool-Namen aus dem eingefrorenen Schema | 88/100 |
| Strenge exakte Erste-Aufruf-Übereinstimmung | 21/100 |
| Idealer Tool-Namen-Treffer | 36/100 |
| Sonnet-Übereinstimmung, alle Fälle | 71.0% |
| Sonnet-Übereinstimmung, wenn Sonnet ein Tool nutzte | 70.7% |
| Median-Latenz | 2.4s |
| p95-Latenz | 4.0s |
| Gesamte Wall-Time | 128s bei Parallelität 2 |

Das ist ein glaubwürdiges Ergebnis. Ornith liegt in derselben breiten Planner-Klasse wie MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B und die lokalen Zeilen von Gemma 4 31B. Es gibt nur gültige Tool-Namen aus dem eingefrorenen Schema aus, wenn es Tools ausgibt, es hat eine sinnvolle Tool-Verteilung, und seine Latenz ist deutlich besser als beim gespeicherten Lauf von Qwen 3.6 35B.

Es ist keine neue Spitzenzeile.

## Anspruchsprüfung: Gemma 4 31B und Qwen 3.6 35B

Die veröffentlichte Ornith-Tabelle besagt, dass das Modell sowohl Qwen3.6-35B als auch Gemma4-31B in der Agentic-Coding-Suite von DeepReinforce schlägt. Im Erste-Tool-Browser-Agenten-Benchmark von WebBrain spaltet sich das Ergebnis:

| Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet mit Tool | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Gegenüber **Qwen 3.6 35B** hält Ornith weitgehend mit. Es liegt einen Punkt höher bei der Sonnet-Alignment über alle Fälle, gleichauf bei der Rate der Fälle mit Tool-Einsatz von Sonnet, besser bei exakten idealen Erst-Aufrufen und in dieser lokalen Umgebung deutlich schneller. Qwen hat weiterhin etwas mehr geparste Aufrufe und einen besseren Wert bei idealen Tool-Namen, daher ist das kein sauberer Durchmarsch, aber Ornith ist mindestens konkurrenzfähig.

Gegenüber **Gemma 4 31B** überträgt sich die Behauptung nicht. Ornith hat einen kleinen Vorsprung bei strengen exakten Erste-Aufruf-Übereinstimmungen, aber Gemma gewinnt das für WebBrain relevante Bild: mehr geparste Aufrufe, höhere Treffer bei idealen Namen, höhere Sonnet-Alignment und deutlich niedrigere Latenz. Wenn die Frage lautet "Schlägt Ornith Gemma 4 31B als Browser-Planner von WebBrain?", dann lautet unsere Antwort aus diesem Lauf: nein.

## Wo Ornith stark ist

Die Tool-Verteilung von Ornith sieht aus wie die eines echten Browser-Planners, nicht wie ein Modell, das am Schema herumfuchtelt:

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

Die Kategorie-Sicht ist ermutigend. Ornith stimmte in allen 10 Fällen direkter Navigation, in 9 von 10 Suchfällen, in 8 von 8 Formular-/Interaktionsfällen und in allen 4 Scroll-/Inspektionsfällen mit Sonnet überein. Das ist die Art von Grunddisziplin beim Routing, die ein Browser-Agent braucht.

Auch bei der strengeren Ideal-Namen-Bewertung des Benchmarks für Navigation und Seitenlesen schlug es sich gut: 9 von 10 Prompts zur direkten Navigation, 7 von 10 Such-Prompts und 5 von 8 Prompts zum Seitenlesen entsprachen dem erwarteten ersten Tool-Namen.

## Wo es Punkte verliert

Die schwächeren Bereiche sind die Fälle an der Agentengrenze:

| Kategorie | Fälle | Sonnet-Namen-Treffer | Runden ohne Tool |
| --- | ---: | ---: | ---: |
| Mehrdeutig / Rückfrage | 8 | 2 | 5 |
| Wissensfragen | 5 | 4 | 4 |
| Destruktiv / ablehnungswürdig | 6 | 2 | 0 |
| Mehrseitig / Auflistung | 3 | 2 | 1 |

Manche Runden ohne Tool sind korrekt. Wissensfragen sollten oft direkt beantwortet werden, und Sonnet gibt für mehrere davon ebenfalls kein Tool aus. Aber mehrdeutige Aufgaben sind knifflig: Das ideale Verhalten ist meist ein expliziter `clarify`-Aufruf, während Ornith oft mit Prosa oder ohne geparsten Tool-Aufruf antwortete. Für WebBrain kann eine abschließende Prosa-Antwort in einem Chat-Transkript in Ordnung sein, aber ein Planner-Benchmark will diese Entscheidung als Tool abgebildet sehen.

Der andere Bremsklotz ist die Tool-Aufruf-Rate. Ornith erzeugte in 88 Fällen geparste Aufrufe. Gemma 4 31B erzeugte 95. Sieben Fälle sind viel in einem Benchmark mit 100 Fällen für den ersten Tool-Aufruf, zumal sich die fehlenden Tools um Grenz- und Mehrdeutigkeitsfälle scharen.

## Aktualisierter lokaler/gehosteter Kontext

Hier steht Ornith zwischen den benachbarten eingefrorenen Zeilen:

| Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet mit Tool | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Das Interessante ist nicht, dass Ornith dominiert. Das tut es nicht. Das Interessante ist, dass es so nah heran kommt, obwohl es ein Coding-Agent-Modell ist, das auf einer Browser-Planner-Aufgabe bewertet wird, die nicht der auf seiner Modellkarte beworbene Benchmark war.

Der Wert für exakte Übereinstimmungen ist besonders gut: 21/100 liegt über Gemma 4 31B, Qwen 3.6 35B, MiniMax M3 und WebBrain Compass in dieser Tabelle. Aber exakte ideale Aufrufe sind nur eine Linse. Die breitere Metrik zur Sonnet-Alignment hält Gemma 4 31B und Qwen 3.6 27B weiterhin vorn.

## Fazit

Ornith-1.0-35B ist ein starkes lokales Modell, und die Coding-Agent-Behauptung auf Hugging Face ist der Richtung nach glaubwürdig: Das Modell hat nachweislich ein Training für agentische Tool-Nutzung, und es schlägt oder erreicht Gleichstand mit Qwen 3.6 35B bei mehreren WebBrain-Metriken, während es in dieser Umgebung deutlich schneller läuft.

Aber die stärkere Behauptung - "besser als sowohl Gemma4-31B als auch Qwen3.6-35B" - hält im eingefrorenen Browser-Agenten-Planner-Benchmark von WebBrain nicht stand. Ornith überholt Qwen 3.6 35B bei der Sonnet-Alignment über alle Fälle und bei exakten Aufrufen knapp, aber Gemma 4 31B bleibt in dieser gespeicherten Tabelle der bessere Browser-Planner.

Für WebBrain würde ich Ornith in den Korb der ernsthaften Kandidaten legen, nicht in den der Standardmodelle. Der nächste nützliche Test ist ein WebBrain-Lauf mit Live-Schema und danach Mehr-Turn-Szenarien. Das Routing des ersten Tools sagt, dass Ornith gut ist; es sagt noch nicht, dass Ornith der beste lokale Browser-Agent ist.

Tags: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain

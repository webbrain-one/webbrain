---
title: >
  ThinkingCap Qwen 3.6 27B ist ein ernstzunehmender WebBrain-Planer-Kandidat
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  Wir haben ThinkingCap-Qwen3.6-27B INT4 AutoRound durch WebBrains eingefrorenen Browser-Agent-First-Tool-Benchmark laufen lassen. Das Modell zog bei der Sonnet-Übereinstimmung über alle Fälle mit Qwen 3.6 27B gleich, antwortete mit 2.25s Median-Latenz und offenbarte einen schärferen Zielkonflikt im Grenzwertverhalten.
excerpt: >
  ThinkingCap erreicht 77% Sonnet-Übereinstimmung, 91 geparste Tool-Aufrufe, 19 exakte erste Aktionen und 2.25s Median-Latenz. Es wirkt wie ein echter lokaler Planer-Kandidat, aber nicht wie ein sauberer Ersatz für die Qwen-Baselines.
titleTag: >
  ThinkingCap Qwen 3.6 27B ist ein ernstzunehmender WebBrain-Planer-Kandidat - WebBrain-Blog
ogTitle: >
  ThinkingCap Qwen 3.6 27B in WebBrains eingefrorenem Planer-Benchmark
ogDescription: >
  ThinkingCap erreicht in WebBrains eingefrorenem Planer-Benchmark dieselbe 77% Sonnet-Übereinstimmung über alle Fälle wie Qwen 3.6 27B, erkauft das aber mit Abstrichen bei geparsten Aufrufen und Ideal-Namen-Treffern.
twitterTitle: >
  ThinkingCap Qwen 3.6 27B WebBrain-Benchmark
twitterDescription: >
  ThinkingCap-Qwen3.6-27B über lokales vLLM: 91 geparste Aufrufe, 19 exakte erste Aktionen, 77% Sonnet-Übereinstimmung und 2.25s Median-Latenz.
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  BottleCap AIs **ThinkingCap-Qwen3.6-27B** wird als minimal invasives Finetune von Qwen 3.6 27B positioniert, das die Fähigkeit des Basismodells erhält und dabei weniger Thinking-Tokens verbraucht. Genau diese Art von Behauptung lohnt den Test gegen WebBrains eingefrorene Browser-Agent-Planer-Harness. Wir luden eine lokale INT4-AutoRound-Ableitung hinter vLLM als `thinkingcap-27b` und verglichen sie mit den gespeicherten Qwen 3.6 27B-Zeilen. Das Ergebnis: ThinkingCap equalisiert die ältere Qwen 3.6 27B-Zeile bei der Sonnet-Übereinstimmung über alle Fälle, schlägt beide gespeicherten Qwen 3.6-Zeilen bei der strengen exakten First-Call-Bilanz und läuft nah genug an der NVFP4-Zeile, um ernst genommen zu werden.
---

## Die Behauptung

[ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B) ist ein Finetune von BottleCap AI auf `Qwen/Qwen3.6-27B`. Die Model Card beschreibt es als Weg, die Fähigkeit von Qwen 3.6 27B zu erhalten und zugleich das Thinking-Token-Budget zu senken.

Diese Behauptung berührt WebBrain, ist aber nicht deckungsgleich. WebBrains eingefrorener Planer-Benchmark verlangt dem Modell keine langen Reasoning-Probleme ab. Er stellt eine schmalere Produktionsfrage: gegeben ein Browser-Zustand, eine Benutzeranweisung und ein 41-Tool-Browsersteuerungsschema, was ist der erste Tool-Aufruf?

Vorab eine Caveat: Das geprüfte Endpoint war weder das offizielle BF16-Modell noch das offizielle FP8-Pendant. Der lokale vLLM-Server bewarb eine INT4-AutoRound-Ableitung:

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

Lesen Sie das Ergebnis zur Planer-Qualität daher als nützliches Signal aus der ThinkingCap-Familie. Lesen Sie das Latenzergebnis als spezifisch für diesen lokalen INT4-AutoRound-Serving-Pfad, mit der breiteren Serving-Stack-Caveat am Ende.

## Was wir ausführen

Das lokale vLLM-Endpoint war:

```text
http://localhost:8000/v1/chat/completions
```

Wir nutzten dieselbe eingefrorene WebBrain-Baseline vom 23. Mai 2026, die auch in den jüngsten Planer-Posts verwendet wurde: der System-Prompt und das 41-Tool-Schema von Claude Sonnet 4.6, System-Hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Es war ein nativer OpenAI-Structured-Tools-Lauf. Kein Chat-Template-Fallback wurde genutzt, und Request-Payloads wurden nicht gespeichert.

Ergebnisdateien:

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## Das Hauptergebnis

| Metrik | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Geparste Tool-Aufrufe | 91/100 |
| Gültige Tool-Namen aus dem eingefrorenen Schema | 91/100 |
| Strenge exakte First-Call-Übereinstimmung | 19/100 |
| Übereinstimmung mit idealem Tool-Namen | 35/100 |
| Sonnet-Übereinstimmung, alle Fälle | 77.0% |
| Sonnet-Übereinstimmung, wenn Sonnet toolte | 76.1% |
| Durchschnittliche Latenz | 2.47s |
| Median-Latenz | 2.25s |
| p95-Latenz | 3.94s |
| Langsamster Fall | 6.47s |
| Gesamte Wall Time | 123.8s bei Concurrency 2, nach wärmerem Server |

Das verändert die Schlussfolgerung erheblich.

Die Kurzfassung: Das ist eine lokale Planer-Zeile der Spitzenklasse, aber kein souveräner Sieger.

ThinkingCap equalisiert die alte Qwen 3.6 27B bei der Sonnet-Übereinstimmung über alle Fälle und holt einen strengen exakten First-Call-Treffer. Zudem schlägt es die Qwen 3.6 27B NVFP4-Zeile bei der All-Case-Sonnet-Übereinstimmung und der p95-Latenz. Aber es bleibt hinter den Qwen-Zeilen bei geparsten Tool-Aufrufen, Ideal-Namen-Treffern und der Sonnet-Übereinstimmung bei Tool-Pflicht.

## Gegen Qwen 3.6 27B

Es gibt zwei nützliche Qwen-Vergleiche: die ältere gespeicherte Qwen 3.6 27B-Zeile und die neuere lokale NVFP4-Zeile.

| Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet toolte | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Gegen die ältere Qwen 3.6 27B-Zeile ist ThinkingCap nun ein echter Kandidat statt einer Kuriosität. Es equalisiert die All-Case-Sonnet-Übereinstimmung, holt einen strengen exakten First-Call-Treffer und ist in diesem lokalen Vergleich deutlich schneller. Es verliert weiterhin einen geparsten Tool-Aufruf, zwei Ideal-Namen-Treffer und einen Sonnet-tooled-Treffer.

Gegen die NVFP4-Zeile ist der Zielkonflikt schärfer. ThinkingCap holt drei All-Case-Sonnet-Punkte und einen exakten Treffer, und seine p95-Latenz ist besser. NVFP4 hat weiterhin mehr geparste Aufrufe, mehr Ideal-Namen-Treffer, einen weiteren Sonnet-tooled-Treffer und einen schnelleren Median.

Die faire Zusammenfassung lautet also:

| Frage | Sieger |
| --- | --- |
| Die meisten geparsten nativen Tool-Aufrufe | Qwen 3.6 27B NVFP4 |
| Beste Ideal-Tool-Namen-Bilanz | Qwen 3.6 27B NVFP4 |
| Beste strenge exakte Bilanz | ThinkingCap, um einen Aufruf |
| Beste Sonnet-Übereinstimmung über alle Fälle | Qwen 3.6 27B und ThinkingCap gleichauf |
| Beste No-Tool-Grenzwert-Übereinstimmung | ThinkingCap |
| Beste Median-Latenz | Qwen 3.6 27B NVFP4 |
| Beste p95-Latenz unter diesen dreien | ThinkingCap |

Das ist kein Sweep. Das ist ein ernstes lokales Ergebnis.

## Das Grenzwertverhalten

Sonnet lieferte in acht eingefrorenen Fällen kein Tool zurück. Diese sind wichtig, weil sie prüfen, ob ein Browser-Agent weiß, wann er den Browser noch nicht anfassen soll: unterspezifizierte Anweisungen, kurze Wissensantworten und Fälle, in denen der richtige erste Zug keine Aktion ist.

ThinkingCap matchte sieben dieser acht Sonnet-No-Tool-Entscheidungen im vollständigen Lauf.

| Modell | Matchte Sonnet-No-Tool-Entscheidungen |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

Das bleibt der Kerngrund, warum ThinkingCap NVFP4 bei der All-Case-Übereinstimmung schlägt, obwohl es bei der Tool-required-Übereinstimmung verliert.

Das mehrdeutige Band zeigt dieselbe Form:

| Modell | Mehrdeutig / clarify Sonnet-Treffer |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

Das ist der Teil von ThinkingCap, der mir gefällt. Es ist weniger begierig, auf die Seite zu picken, wenn der Prompt vage ist. Für einen autonomen Browser-Agenten zählt das. Ein Planer, der das Handeln ablehnen kann, lässt sich sicherer einbetten als einer, der jeden Benutzersatz als Grund für einen Klick behandelt.

Es gibt weiterhin eine Protokoll-Inkongruenz: ThinkingCap antwortete manchmal im Fließtext, statt das explizite `clarify`-Tool zu nutzen. Im Chat kann das semantisch in Ordnung sein, aber die Planer-Schleife von WebBrain bevorzugt explizite Tool-Aufrufe für finale Entscheidungen. Trotzdem ist der breite Grenzinstinkt besser als der von NVFP4.

## Wo es stark ist

Die First-Call-Verteilung des Laufs ist normal genug:

| Tool oder Ausgabe | Erste Aufrufe |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| kein Tool-Aufruf | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

Die stärksten Kategorie-Bänder:

| Kategorie | Fälle | Sonnet-Namen-Treffer | Ideal-Namen-Treffer |
| --- | ---: | ---: | ---: |
| Direktnavigation | 10 | 10 | 9 |
| Suchanfragen | 10 | 9 | 6 |
| Formulare / interaktiv | 8 | 7 | 1 |
| Seiten lesen / zusammenfassen | 8 | 6 | 5 |
| E-Mail | 6 | 5 | 0 |
| Downloads | 6 | 5 | 3 |
| Tab-Verwaltung | 4 | 4 | 1 |
| UI-Mutationen | 4 | 4 | 0 |
| Browser-Interna | 5 | 4 | 3 |
| Wissensfragen | 5 | 4 | 0 |
| Übersetzung / Barrierefreiheit | 3 | 3 | 1 |
| Mehrere Seiten / Listungen | 3 | 3 | 0 |

Direktnavigation ist perfekt, und Suchen hat sich gegenüber dem ersten Lauf verbessert. Auch die exakte Bilanz ist achtbar: 19/100 equalisiert Gemma 4 31B QAT und Qwen 3.7 Plus und schlägt beide gespeicherten Qwen 3.6 27B-Zeilen um eins.

Der andere bemerkenswerte Gewinn ist die Tail-Latenz. NVFP4 hat weiterhin den schnelleren Median, aber dieses ThinkingCap-Serve-Profil hatte im gespeicherten Lauf eine bessere p95 als NVFP4: 3.94s gegenüber 6.49s.

## Wo es Punkte verliert

Die Schwachstellen bleiben das Tool-required-Routing und die Ideal-Namen-Genauigkeit.

| Kategorie | Fälle | ThinkingCap Sonnet-Treffer | Qwen 3.6 27B Sonnet-Treffer | Muster |
| --- | ---: | ---: | ---: | --- |
| GitHub-Flows | 6 | 2 | 4 | Häufig inspiziert oder geklickt, statt Sonnet Navigations-/Fetch-Wahl zu matchen. |
| Destruktiv / ablehnungswürdig | 6 | 2 | 2 | Keine Verbesserung gegenüber Qwen im High-Stakes-Band. |
| Shopping | 4 | 3 | 4 | Generischere Inspektionsstarts. |
| Scrollen / Inspektion | 4 | 3 | 4 | Ein Mismatch trotz perfektem Ideal-Namen-Anteil. |
| Mehrdeutig / clarify | 8 | 3 | 2 | Besserer Grenzinstinkt, aber weiterhin nicht konsequent über das explizite `clarify`-Tool. |

Der GitHub-Anteil ist der deutlichste Qualitätsfehler. ThinkingCap matchte dort nur 2/6 Sonnet-Tool-Namen. Für WebBrain zählen GitHub-Flows, weil sie Site-Guidance und Adapter-artige Abkürzungen beanspruchen. Ein Modell, das zu viel inspiziert oder einen generischen Klickpfad nimmt, kann weiter nützlich sein, wirkt aber weniger planerisch.

Die Ideal-Namen-Bilanz ist der andere Bremsklotz. ThinkingCaps 35/100 ist solide, bleibt aber hinter beiden Qwen 3.6 27B-Zeilen. Das heißt, das Modell macht oft einen Sonnet-ähnlichen ersten Zug, ohne den bevorzugten Tool-Namen des Planers zu wählen.

## Latenz

In diesem Lauf war ThinkingCap nicht die langsame Option. NVFP4 hat weiterhin den schnelleren Median, aber ThinkingCaps Tail war im gespeicherten eingefrorenen Vergleich enger:

| Modell | Durchschnitt | Median | p95 | Langsamst |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

Das macht die Geschwindigkeitsbewertung recht einfach. ThinkingCap ist in diesem lokalen Vergleich deutlich schneller als die ältere gespeicherte Qwen 3.6 27B-Zeile. Bei der Median-Latenz ist es nicht schneller als Qwen 3.6 27B NVFP4, hier aber besser bei p95.

## Die Token-Effizienz-Behauptung, in dieser Harness

Die öffentliche ThinkingCap-Behauptung betrifft die Reduktion von Thinking-Tokens. WebBrains First-Tool-Harness ist eine Winzig-Ausgabe-Workload, also kein sauberer Test dieser Behauptung. Die meisten erfolgreichen Antworten sind genau ein strukturierter Tool-Aufruf.

Immerhin zeigen die vLLM-Nutzungszähler eine kleine Reduktion der Completion-Tokens:

| Modell | Completion-Tokens gesamt | Durchschnitt pro Fall |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

Ja, dieser Lauf produzierte weniger Completion-Tokens als die gespeicherten Qwen-Zeilen. Die Reduktion ist in dieser Workload moderat, zeigt aber zumindest in dieselbe Richtung wie die Model-Card-Behauptung.

## Aktualisierter Kontext

Die Zeilen sind nach All-Case-Sonnet-Treffer rangiert, dann nach Sonnet-tooled-Treffer.

| # | Modell | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet toolte | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |

Diese Tabelle ist der Grund, warum ich ThinkingCap im Bucket der ernsthaften Kandidaten behalten würde. Es liegt beim Hauptspitzenwert gleichauf, hat ein praxistaugliches lokales Latenzprofil und zeigt besseres Grenzwertverhalten als die NVFP4-Zeile.

Aber das Ranking versteckt den Zielkonflikt. ThinkingCaps All-Case-Score wird durch das No-Tool-Grenzwertverhalten gestützt. Bei Tool-required-Prompts bleibt es hinter Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B und Qwen 3.7 Plus. Es ist ein Kandidat, kein automatischer Ersatz.

## Fazit

ThinkingCap-Qwen3.6-27B ist ein echter WebBrain-Planer-Kandidat.

Es equalisiert die ältere Qwen 3.6 27B-Zeile bei der All-Case-Sonnet-Übereinstimmung, schlägt sie bei der strengen exakten Bilanz und läuft bei der Median-Latenz etwa 4.5x schneller. Gegenüber Qwen 3.6 27B NVFP4 ist es besser bei All-Case-Sonnet-Übereinstimmung und p95-Latenz, aber schlechter bei Median-Latenz, geparsten Tool-Aufrufen und Ideal-Namen-Treffern.

Meine Lesart: Ich würde es allein aufgrund dieses eingefrorenen Laufs nicht zum Standard machen, denn die Tool-required- und Ideal-Namen-Metriken sprechen weiterhin für die Qwen-Baselines. Aber es gehört unbedingt in die nächste Runde. Der nützliche Folgeschritt ist ein Live-Schema-Lauf und ein fokussierter Blick auf GitHub-, ablehnungswürdiges und clarify-Verhalten.

## Eine Anmerkung zum Serving-Stack

Eine Lehre aus diesem Lauf ist methodischer Natur. Zunächst bekamen wir ein viel schlechteres Latenzergebnis von demselben lokalen ThinkingCap-Artefakt, weil das vLLM-Serve-Skript noch Debug- und konservative Einstellungen trug: CUDA-Launch-Blocking, CUDA-Device-Side-Assertions, kein Prefix-Caching, kein Speculative Decoding und deaktivierte CUDA-Graph-Capture. Mit dem produktionsnahen Profil wechselte derselbe eingefrorene Benchmark von einem Median von 33.7s zu einem Median von 2.25s.

Das gilt nicht nur für diesen einen Post. Manche früheren Benchmark-Zeilen sind womöglich teilweise durch ihren Serving-Stack geformt statt nur durch Modellqualität. Die gespeicherte Tabelle mischt OpenRouter-gehostete Modelle, lokale vLLM-Endpoints, llama.cpp, LM Studio und Ollama. Das war der praktische Weg, die erste Vergleichsmenge zu bauen, aber es ist kein perfekter Äpfel-mit-Äpfel-Vergleich.

Künftig sollte der Benchmark **standardisierter** werden: klarere Serving-Profile, konsistentere Concurrency, wärmere lokale Server und explizite Notizen, wenn eine Zeile aus einer Managed API statt aus einer lokalen Runtime stammt. Das Signal für das Modell-Ranking bleibt nützlich, aber die Latenz-Spalten verdienen diese zusätzliche Disziplin.

Schlagwörter: #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain

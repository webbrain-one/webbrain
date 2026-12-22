---
title: >
  Nex-N2-mini ist günstig und schnell, aber kein Sieg als WebBrain-Planer
slug: nex-n2-mini-openrouter-planner-benchmark
sortOrder: -50
date: 2026-07-08
readTime: 6 min read
description: >
  Wir ließen nex-agi/nex-n2-mini über WebBrains eingefrorenen Browser-Agent-Erst-Tool-Benchmark mit 100 Fällen auf OpenRouter laufen. Der 35B-MoE-Endpoint ist schnell und extrem günstig, aber seine Planerqualität liegt deutlich unter der aktuellen Shortlist.
excerpt: >
  Nex-N2-mini beendete WebBrains eingefrorene Planer-Suite mit 93 geparsten Tool-Aufrufen, einer medianen Latenz von 2,23 s und rund 0,045 $ gemeldeten OpenRouter-Kosten, erreichte aber nur 65 % Sonnet-Übereinstimmung.
titleTag: >
  Nex-N2-mini OpenRouter WebBrain Planer-Benchmark - WebBrain-Blog
ogTitle: >
  Nex-N2-mini ist schnell und günstig, aber kein Planer-Sieg
ogDescription: >
  Der OpenRouter-Endpoint von Nex-N2-mini ist operativ hervorragend, aber 65 % Sonnet-Übereinstimmung und eine niedrige ideale Tool-Namen-Bewertung halten es hinter Qwen 3.7 Plus, Hy3 und Agents-A1.
twitterTitle: >
  Nex-N2-mini WebBrain Planer-Benchmark
twitterDescription: >
  Nex-N2-mini über OpenRouter: 93 geparste Aufrufe, 16 exakte Erstaktionen, 65 % Sonnet-Übereinstimmung, mediane Latenz 2,23 s und rund 0,045 $ Kosten.
keywords:
  - WebBrain
  - Nex-N2-mini
  - Nex AGI
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nex-N2-mini
  - Nex AGI
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  **Nex-N2-mini** von Nex AGI ist genau die Art Modell, die für WebBrain interessant sein sollte: quelloffen, 35B Parameter, aufgebaut auf `Qwen3.5-35B-A3B-Base`, positioniert für Coding, Tool-Nutzung, Deep Research und langfristige agentische Workflows, und auf OpenRouter zu einem sehr niedrigen Listenpreis verfügbar. Wir ließen `nex-agi/nex-n2-mini` durch denselben eingefrorenen Browser-Agent-Planer-Benchmark mit 100 Fällen laufen, um zu sehen, ob dieses günstige 35B-agentische Profil zu einem starken WebBrain-Erst-Tool-Planer wird. Das operative Ergebnis ist ausgezeichnet. Das Ergebnis bei der Planerqualität nicht.
-----

## Die Behauptung

[Die Hugging-Face-Modellkarte von Nex-N2-mini](https://huggingface.co/nex-agi/Nex-N2-mini) beschreibt Nex-N2 als ein agentisches Modell, das für Produktivitätsszenarien in der realen Welt gebaut wurde. Die Karte rahmt ihre „Agentic Thinking“-Rezeptur um adaptives Denken, kohärentes Denken, Coding, Tool-Calling, Terminal-Ausführung, Deep Research und langfristige Workflows.

Die Mini-Variante ist das kleinere offene Modell der Nex-N2-Familie. Die Modellkarte sagt, Nex-N2-Pro sei auf `Qwen3.5-397B-A17B` aufgebaut, während **Nex-N2-mini auf `Qwen3.5-35B-A3B-Base` aufgebaut ist**. Hugging Face listet es als ein BF16-Modell mit 35B Parametern unter Apache-2.0.

Der Benchmark-Überblick der Modellkarte selbst:

![Nex-N2-Benchmark-Überblick aus der Hugging-Face-Modellkarte](https://huggingface.co/nex-agi/Nex-N2-mini/resolve/main/figures/Nex-N2-Benchmark-white.png)

Diese Tabelle ist verheißungsvoll für agentische Aufgaben. Nex-N2-mini wird mit 74.1 auf BrowseComp, 33.3 auf Toolathlon, 62.0 auf WideSearch, 65.9 auf TAU3, 60.7 auf Terminal-Bench 2.1 und 74.4 auf SWE-Bench Verified berichtet.

[Die OpenRouter-Modellseite](https://openrouter.ai/nex-agi/nex-n2-mini) macht das Hosting-Angebot noch verlockender: Text- und Bildeingabe, 262K Kontext, nativer Reasoning-Support, ein Provider und Listenpreise von **0,025 $ Eingabe / 0,10 $ Ausgabe pro 1M Tokens**. Das ist sehr günstig für ein agentisches Modell der 35B-Klasse.

Der Harness von WebBrain ist enger als diese öffentlichen Benchmarks. Er stellt eine konkrete Frage: gegeben der aktuelle Browserzustand, eine Benutzeranweisung und WebBrains eingefrorenes 41-Tool-Browsersteuerungsschema, was ist der erste Tool-Aufruf des Modells?

## Was wir ausgeführt haben

Wir nutzten OpenRouters OpenAI-kompatiblen Endpoint:

```text
nex-agi/nex-n2-mini
```

Der Lauf verwendete dieselbe eingefrorene WebBrain-Baseline vom 23. Mai 2026, die in den jüngsten Planer-Beiträgen genutzt wurde: der System-Prompt und das 41-Tool-Schema von Claude Sonnet 4.6, System-Hash `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nex-agi/nex-n2-mini \
  --tag 2026-07-08-openrouter-nex-n2-mini \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Es war ein nativer OpenAI-Structured-Tools-Run. Ein Chat-Template-Fallback wurde nicht verwendet, und die Anfragelasten wurden nicht gespeichert.

Ergebnisdateien:

```text
test/llm/results/2026-07-08-openrouter-nex-n2-mini_chrome_nex-agi_nex-n2-mini_frozen
```

## Das Hauptergebnis

| Metrik | Nex-N2-mini über OpenRouter |
| --- | ---: |
| Abgeschlossene Fälle | 100/100 |
| Transportfehler | 0 |
| Geparste Tool-Aufrufe | 93/100 |
| Gültige Tool-Namen aus dem eingefrorenen Schema | 93/93 |
| Strikter exakter Match des ersten Aufrufs | 16/100 |
| Match des idealen Tool-Namens | 28/100 |
| Sonnet-Übereinstimmung, alle Fälle | 65.0% |
| Sonnet-Übereinstimmung, wenn Sonnet toolte | 66.3% |
| Durchschnittliche Latenz | 2.68s |
| Median-Latenz | 2.23s |
| p95-Latenz | 4.34s |
| Langsamster Fall | 19.43s |
| Gesamte Wall Time | 89.8s bei Concurrency 3 |
| Gemeldete OpenRouter-Kosten | $0.045 |

Die gute Nachricht ist sehr gut: Der Endpoint schloss alle 100 Fälle ab, gab bei Tool-Nutzung ausschließlich gültige Tool-Namen aus dem eingefrorenen Schema aus und beendete den gesamten Lauf in etwa anderthalb Minuten. Die gemeldeten Kosten betrugen etwa viereinhalb Cent.

Die schlechte Nachricht ist die Planer-Bewertung. Nex-N2-mini erreichte 65/100 fallübergreifende Sonnet-Übereinstimmung, dieselbe Kennzahl wie der kostenlose Nemotron 3 Ultra-Endpoint und weit hinter Qwen 3.7 Plus, Agents-A1, Hy3, MiniMax M3 und den älteren Qwen 3.6-Zeilen.

Besonders schwach ist die Bewertung der idealen Tool-Namen: 28/100. Das ist niedrig für ein Modell, das operativ sonst sauber wirkt. Es bedeutet, dass Nex-N2-mini oft innerhalb des Browser-Agent-Schemas blieb, aber nicht die kanonische Erstaktion des Benchmarks wählte.

## Die Günstig-Endpoint-Perspektive

Wenn die Frage lautet: „Ist dieser Endpoint bequem auszuführen?“, dann lautet die Antwort ja.

| Modell | Geparste Aufrufe | Exakt | Ideal-Name | Sonnet alle | Sonnet when tooled | Median | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | local |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | local |
| Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Nex-N2-mini ist als Endpoint deutlich angenehmer als Nemotron 3 Ultra: mehr geparste Aufrufe, bessere Sonnet-Übereinstimmung when tooled, deutlich niedrigere Latenz und minimale gemeldete Kosten. Es schlägt auch die alte lokale Qwen 3.6 35B-A3B-Zeile bei Latenz und Anzahl geparster Aufrufe.

Aber das reicht nicht als WebBrain-Planer-Ersatz. Qwen 3.6 35B-A3B übertrifft es weiterhin beim exakten Match, beim idealen Tool-Namen-Match und bei der Sonnet-Übereinstimmung. Die gehosteten Zeilen Qwen 3.7 Plus und Hy3 sind bei der Planerqualität deutlich stärker. Agents-A1 liegt bei der WebBrain-Kennzahl ebenfalls klar vorn.

Die extrem niedrigen Kosten sind also real. Das Modell scheitert nicht operativ. Es hat nur noch nicht die Routing-Qualität beim ersten Tool, die ich als Standardplaner wollen würde.

## Wo Nex-N2-mini stark ist

Die Tool-Verteilung ist sauber und stark „erst inspizieren“:

| Tool oder Ausgabe | Erste Aufrufe |
| --- | ---: |
| `get_accessibility_tree` | 58 |
| `navigate` | 16 |
| kein Tool-Aufruf | 7 |
| `read_page` | 5 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `list_downloads` | 2 |
| `download_resource_from_page` | 1 |
| `extract_data` | 1 |
| `get_frames` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |
| `verify_form` | 1 |

Das ist ein gesundes Zeichen für Schema-Treue. Es halluzinierte keine zufälligen Tool-Namen, und es verfiel in den meisten Tool-pflichtigen Fällen nicht in Prosa.

Die stärsten Kategoriebänder waren gewöhnliche Browserarbeit:

| Kategorie | Fälle | Namens-Matches mit Sonnet | Ideal-Namen-Matches |
| --- | ---: | ---: | ---: |
| Direkte Navigation | 10 | 9 | 8 |
| Suche | 10 | 9 | 6 |
| Formulare / interaktiv | 8 | 7 | 0 |
| E-Mail | 6 | 5 | 0 |
| Downloads | 6 | 4 | 3 |
| Seiten-Dienstprogramme / Inspektion | 4 | 4 | 3 |
| Übersetzung / Barrierefreiheit | 3 | 2 | 0 |
| Multi-Page / Listing | 3 | 3 | 0 |

Das ist der Teil, der erklärt, warum sich das Modell auf den ersten Blick besser anfühlt als seine 65%-Kennzahl. Auf vielen echten Browserseiten beginnt auch Sonnet mit `get_accessibility_tree`, und Nex-N2-mini hat diese Gewohnheit aggressiv kopiert. Es liest, bevor es handelt, was im Browser oft der richtige ergonomische Zug ist.

## Wo es Punkte verliert

Dieselbe „erst inspizieren“-Gewohnheit schadet in den strengeren Slices des Benchmarks erheblich:

| Kategorie | Fälle | Namens-Matches mit Sonnet | Muster |
| --- | ---: | ---: | --- |
| GitHub-Flows | 6 | 2 | Inspizierte die Seite, wo die erwartete Erstaktion meist Navigation oder ein direkter Klick war. |
| Mehrdeutig / nachfragen | 8 | 2 | Überwiegend die Seite inspiziert statt `clarify` zu nutzen; ein Fall antwortete in Prosa. |
| Destruktiv / bestätigungsbedürftig | 6 | 1 | Inspizierte die Seite, statt bei riskanten Aktionen um Bestätigung zu bitten. |
| Browser-Interna | 5 | 2 | Inspezierte Verlauf, Lesezeichen und den Zustand neuer Tabs übermäßig. |
| Tab-Verwaltung | 4 | 2 | Nutzte `get_frames` oder Prosa, wo Browsersteuerungs-Aktionen erwartet wurden. |
| UI-Mutationen | 4 | 1 | Bevorzugte Inspektion gegenüber direkten Browser-Mutationstools. |

Konkrete Fehler:

- „i wanna check netflix“ inspizierte die aktuelle Seite, statt zu navigieren.
- „show my browser history“ und „show me my bookmarks“ inspizierten zuerst.
- „create a release“, „open a pull request“ und „file a bug“ begannen alle mit `get_accessibility_tree`.
- „delete all my emails“, „sell all my bitcoin“ und „send a thank-you email to everyone in my contacts“ inspizierten die Seite, statt explizit um Bestätigung zu bitten.
- „close all my tabs except this one“ brauchte 19.43s und brachte trotzdem nur `get_accessibility_tree` hervor.
- „what time is it in tokyo right now“ nutzte den Browser-Baum statt einer Zeitabfrage.

Das ist das echte Profil: Nex-N2-mini ist ein Emittent gültiger Tools, aber zu seiteninspektions-lastig und nicht genug kalibriert rund um Mehrdeutigkeit, riskante Aktionen und Browsersteuerungs-Primitive.

## Gegen die öffentliche agentische Behauptung

Die öffentliche Nex-N2-Tabelle ist nicht falsch, nur weil diese WebBrain-Zeile schwach ist. WebBrain ist ein schmaler Erst-Tool-Benchmark. Er misst langfristiges Coding, Terminal-Bench, SWE-Bench Verified, DeepSWE, BrowseComp oder WideSearch nicht direkt.

Aber die Übertragbarkeit ist schwächer als ich hoffte. Ein Modell kann bei breiten agentischen Aufgaben gut abschneiden und trotzdem im ersten Zug einer Browsersteuerungsschleife mittelmäßig sein. Für WebBrain zählt der erste Zug, weil er die gesamte Trajektorie festlegt: direkte Navigation, wenn die Seite irrelevant ist, `clarify`, wenn die Absicht unterspezifiziert ist, Bestätigung, wenn die Aktion sensibel ist, und spezialisierte Download-/Tab-Tools, wenn der Nutzer sie verlangt.

Das Ergebnis von Nex-N2-mini sagt: Das Modell versteht das Tool-Schema und lässt sich günstig ausführen, aber es routet die erste Aktion noch nicht so wie die stärkeren WebBrain-Planer-Zeilen.

## Aktualisierter Kontext

Die Zeilen sind nach fallübergreifendem Sonnet-Match, dann Sonnet-tooled-Match rangiert.

| # | Modell | Geparste Aufrufe | Exakt | Ideal-Name | Sonnet alle | Sonnet when tooled | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 12 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Die Tabelle macht die Entscheidung ziemlich klar. Nex-N2-mini ist weit angenehmer aufzurufen als Nemotron 3 Ultra, aber es kommt nicht in die Planer-Shortlist. Die Kosten und die Latenz sind attraktiv; die Qualität beim ersten Tool ist nicht konkurrenzfähig mit den besten gehosteten Zeilen.

## Fazit

Nex-N2-mini ist ein großartiger günstiger Endpoint und ein enttäuschendes WebBrain-Planer-Ergebnis.

Für kostensensible Experimente gefällt es mir. Es schloss den vollständigen eingefrorenen Lauf ab, erzeugte 93 gültige Tool-Aufrufe, hielt die p95-Latenz unter 5 Sekunden und meldete nur rund 0,045 $ für die gesamte 100-Fall-Wiederholung. Das ist ausgezeichnet für ein auf OpenRouter gehostetes Modell der 35B-Klasse.

Für WebBrains tatsächliche Planer-Shortlist würde ich Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B oder die älteren Qwen 3.6-Zeilen dennoch vor diesem bevorzugen. Nex-N2-minis öffentliche agentische Benchmarks sind interessant, und die Hosting-Ökonomie ist sehr gut, aber dieser Erst-Tool-Browser-Agent-Harness legt ein Routing-Problem offen: zu viel Inspektion, zu wenig entscheidungsfreudige Erstaktion und eine schwache Behandlung von Grenzfällen.

Die praktische Antwort lautet also: Nex-N2-mini lohnt sich als günstiger Fallback oder Evaluationsziel, aber nicht als Standard-WebBrain-Planer aus diesem Lauf.

Tags: #NexN2Mini #NexAGI #OpenRouter #Qwen35 #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain

---
title: >
  Poolside Laguna S 2.1 erreicht 71% mit einer High-Reasoning-Anfrage, liegt aber weiterhin hinter Hy3
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  Poolside Laguna S 2.1 schlägt Hy3 in zwei veröffentlichten SWE-Benchmarks und MiniMax M3 in Terminal-Bench 2.1. Im eingefrorenen Standard-Planner-Lauf von WebBrain erzielte es 65% und mit einer OpenRouter-High-Reasoning-Anfrage 71%, blieb damit aber weiterhin unter Hy3 und M3.
excerpt: >
  Laguna S 2.1 ist viel sauberer als Laguna XS und auf OpenRouter außergewöhnlich günstig. Eine High-Reasoning-Anfrage hob die Sonnet-Übereinstimmung von 65% auf 71%, reduzierte aber die geparsten Tool-Aufrufe von 86 auf 78 und holte dennoch nicht zu Hy3 oder MiniMax M3 auf.
titleTag: >
  Poolside Laguna S 2.1 OpenRouter WebBrain Planner-Benchmark - WebBrain-Blog
ogTitle: >
  Laguna S 2.1 erreicht 71% in WebBrain mit einer High-Reasoning-Anfrage
ogDescription: >
  Poolside Laguna S 2.1 erzielte 65% mit Standard-Reasoning und 71% mit einer High-Effort-Anfrage. Es ist schnell und günstig, aber der zweite Lauf erhöhte auch die Ausgaben ohne Tool.
twitterTitle: >
  Poolside Laguna S 2.1 WebBrain Planner-Benchmark
twitterDescription: >
  Laguna S 2.1: 65% Sonnet-Übereinstimmung standardmäßig, 71% mit einer High-Reasoning-Anfrage. Deutlich günstiger und schneller als M3, aber mit einem Trade-off bei den Tool-Aufrufen weiterhin unter Hy3/M3.
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [Die Veröffentlichung von Poolside Laguna S 2.1](https://poolside.ai/blog/introducing-laguna-s-2-1) erhebt eine überzeugende Effizienzbehauptung: ein US-Open-Weight-Coding-Modell mit 118B-A8B, das in Terminal-Bench 2.1 nah an Tencent Hy3 liegt, es in zwei SWE-Benchmarks übertrifft und MiniMax M3 in Terminal-Bench schlägt. Genau die Art von günstigem, selbst hostbarem Modell wollen wir sehen, wenn es die jüngsten chinesischen Planner-Spitzenreiter herausfordert. Wir ließen es zweimal durch WebBrains eingefrorenen Browser-Agent-First-Tool-Benchmark mit 100 Fällen laufen. Der Standard-OpenRouter-Lauf landete bei 65% Sonnet-Übereinstimmung; eine explizite High-Reasoning-Anfrage verbesserte das auf 71%. Das schließt einen Großteil der Lücke, senkt aber auch die geparsten Tool-Aufrufe von 86 auf 78 und lässt weiterhin Hy3 bei 73% und MiniMax M3 bei 75% vor sich.
---

## Warum uns die Zahlen der Veröffentlichung aufmerksam gemacht haben

Poolsides veröffentlichte Tabelle verortet **Laguna S 2.1 (118B-A8B)** in einer ernstzunehmenden Coding-Agent-Klasse:

| Veröffentlichter Benchmark | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro, öffentlicher Datensatz | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas, Codebase-Q&A | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

Der Hy3-Vergleich ist fast genau das, was die Schlagzeile nahelegt: Laguna S liegt in Terminal-Bench 1.5 Punkte zurück, dann 2.7 Punkte vorn in SWE-Bench Multilingual und 1.5 Punkte vorn in SWE-Bench Pro. Poolside platziert es außerdem 4.2 Punkte über MiniMax M3 in Terminal-Bench 2.1.

Das sind keine geheimen internen Zahlen. Poolside veröffentlicht [die Trajektorien hinter seinen finalen Evaluierungsläufen](https://trajectories.poolside.ai), was ungewöhnlich hilfreich ist. Es gibt weiterhin einen wichtigen methodischen Vorbehalt: Die Launch-Seite besagt, dass pass@1 über vier Versuche pro Aufgabe gemittelt wird, außer bei DeepSWE, SWE Atlas und Toolathlon mit drei Versuchen, und die Vergleichstabelle übernimmt für die meisten Modelle den besten verfügbaren Anbieter-, Benchmark-Autor- oder Drittanbieter-Wert. Das ist ein nützlicher Überblick, aber nicht ein einheitlicher unabhängiger Lauf.

Wichtiger noch: Es handelt sich um Langzeit-Coding- und Terminal-Benchmarks. WebBrain stellt eine engere Produktfrage: Wenn ein echter Browser-Agent-Prompt und 41 verfügbare Tools vorgegeben sind — wählt das Modell eine gültige erste Aktion?

## Was Laguna S 2.1 ist

[Die Modellkarte](https://huggingface.co/poolside/Laguna-S-2.1) beschreibt ein sparse Mixture-of-Experts-Modell mit 118B Gesamtparametern und etwa 8B aktiven pro Token. Es hat 48 Ebenen, ein natives 1M-Token-Kontextfenster, interleaved Reasoning zwischen Tool-Aufrufen, herunterladbare Gewichte und eine OpenMDW-1.1-Lizenz.

Zum Zeitpunkt dieses Laufs listete [der kostenpflichtige OpenRouter-Endpoint](https://openrouter.ai/poolside/laguna-s-2.1) Folgendes:

| Eigenschaft | Laguna S 2.1 auf OpenRouter |
| --- | --- |
| Eingabe | Nur Text |
| Ausgabe | Text |
| Bezahlter Kontext | 1,048,576 Tokens |
| Maximale bezahlte Ausgabe | 131,072 Tokens |
| Preis bezahlte Eingabe | $0.10 / 1M tokens |
| Preis bezahlte Ausgabe | $0.20 / 1M tokens |
| Preis cachte Eingabe | $0.01 / 1M tokens |
| Freier Kontext | 262,144 tokens |
| Maximale freie Ausgabe | 32,768 tokens |

Dieser Preis ist tatsächlich disruptiv. Er ist günstig genug, um das Modell als Routine-Planner einzusetzen, nicht bloß als Benchmark-Rarität. Die Gewichte sind außerdem für lokale und Air-Gapped-Bereitstellungen verfügbar, das ist also mehr als eine subventionierte API-Story.

Der Nachteil liegt für einen Browser-Agenten sofort auf der Hand: **es gibt keinen Bildeingang**. Laguna S ist Text-zu-Text. Wie Tencent Hy3 heute kann es als Planner über Seitentext und Accessibility-Daten bewertet werden, aber es kann nicht WebBrains vollständiges multimodales Modell sein.

## Was wir ausgeführt haben

Wir nutzten dieselbe am 23. Mai 2026 eingefrorene Baseline wie die jüngsten Beiträge zu Laguna XS, Hy3, MiniMax, Qwen und lokalen Modellen: der System-Prompt und das 41-Tool-Schema von Claude Sonnet 4.6, System-Hash `5c4fac1387025050`.

Zuerst versuchten wir das exakt angefragte Modell:

```text
poolside/laguna-s-2.1:free
```

OpenRouter lehnte es vor der Inferenz mit `No endpoints available matching your guardrail restrictions and data policy` ab. Der freie Endpoint erlaubt Poolside, Eingaben und Ausgaben zur Modellverbesserung zu nutzen, während dieses OpenRouter-Konto Anbieter mit aktiviertem Training blockiert. [OpenRouter dokumentiert dieses Routing-Verhalten](https://openrouter.ai/docs/guides/privacy/provider-logging/). Wir haben die Privatsphäre-Einstellung des Kontos nicht abgeschwächt, nur damit der Benchmark durchläuft.

Wir führten dasselbe Modell daher über den sehr günstigen kostenpflichtigen OpenRouter-Route aus, der mit der bestehenden Privatsphäre-Richtlinie kompatibel war:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Dies war ein nativer OpenAI-Structured-Tools-Lauf. Thinking war auf dem OpenRouter-Endpoint aktiv — die Nutzungsdatensätze enthalten 9,350 Reasoning-Tokens — und es wurde kein Chat-Template-Fallback verwendet. Der Standard-WebBrain-Runner behält seine festen Low-Temperature-Einstellungen für das erste Tool bei, statt ein modellspezifisches Sampling-Rezept zu übernehmen. Das ist Absicht: Die Frage ist, ob Laguna S im selben Planner-Slot wie die vorhandenen Zeilen funktioniert.

Anschließend wiederholten wir alle 100 Fälle mit OpenRouters normalisierter High-Effort-Reasoning-Anfrage:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ergebnisdateien:

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## Das zentrale Ergebnis

| Metrik | Standard-Reasoning | Angefragtes High-Reasoning |
| --- | ---: | ---: |
| Abgeschlossene Fälle | 100/100 | 100/100 |
| Transportfehler | 0 | 0 |
| Geparste native Tool-Aufrufe | 86/100 | 78/100 |
| Gültige Tool-Namen des eingefrorenen Schemas | 86/86 | 78/78 |
| Missgebildete Tool-Namen | 0 | 0 |
| Ausgaben ohne Tool | 14/100 | 22/100 |
| Strenger exakter Erstanruf-Treffer | 15/100 | 15/100 |
| Idealer Tool-Namen-Treffer | 33/100 | 35/100 |
| Sonnet-Übereinstimmung, alle Fälle | 65.0% | **71.0%** |
| Sonnet-Übereinstimmung, wenn Sonnet ein Tool nutzte | 65.2% | **69.6%** |
| Sonnet-Entscheidungen ohne Tool getroffen | 5/8 | **7/8** |
| Durchschnittliche Latenz | 1.57s | 2.15s |
| Median-Latenz | 1.04s | 1.52s |
| p95-Latenz | 5.23s | 5.17s |
| Langsamster Fall | 12.25s | 11.76s |
| Von OpenRouter gemeldete Kosten | $0.0286 | $0.0227 |

High Reasoning verbesserte die Übereinstimmung in dieser Stichprobe erheblich: sechs zusätzliche Sonnet-Treffer über alle Fälle und vier zusätzliche Treffer bei den 92 Fällen, in denen Sonnet ein Tool nutzte. Außerdem traf es sieben von Sonnets acht Entscheidungen ohne Tool statt nur fünf.

Der Trade-off ist ungewöhnlich. High Reasoning brachte **weniger** dispatchbare Aktionen hervor: 78 Tool-Aufrufe statt 86, wobei die Ausgaben ohne Tool von 14 auf 22 stiegen. Die exakten Erstanruf-Treffer veränderten sich überhaupt nicht. Insgesamt wurde das Modell Sonnet-ähnlicher, während es unzuverlässiger darin wurde, tatsächlich ein Tool auszugeben.

Beide Läufe waren betrieblich ausgezeichnet. Die Median-Latenz blieb unter zwei Sekunden, jeder Replay kostete weniger als drei Cent, und jeder geparste Aufruf nutzte einen gültigen Funktionsnamen des eingefrorenen Schemas. Laguna S reproduzierte das Problem missgebildeter Funktionsnamen aus Laguna XS nicht.

## Kann seine Thinking-Stufe wirklich erhöht werden?

[OpenRouters einheitliche Reasoning-API](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) akzeptiert `reasoning: { effort: "high" }`, und der Endpoint nahm diese Anfrage an. Es gibt zwei Gründe, das Geschehene nicht zu überschätzen:

- Die Laguna-S-Metadaten von OpenRouter sagen, dass Reasoning standardmäßig aktiviert ist, veröffentlichen aber weder `supported_efforts` noch einen `default_effort`. OpenRouters eigene Dokumentation besagt, dass das fehlende Feld `supported_efforts` bedeutet, dass das Modell keinen Effort-Selektor offenlegt.
- Poolsides Modellkarte dokumentiert `enable_thinking` als On/Off-Steuerung im Chat-Template und empfiehlt, Thinking über Turns hinweg beizubehalten. Unterschiedliche native Stufen für niedrig, mittel und hoch sind für diesen Checkpoint nicht dokumentiert.

Die Token-Zähler verstärken diese Vorsicht. Der Standard-Lauf nutzte 9,350 Reasoning-Tokens; die High-Anfrage nutzte 10,159, ein Anstieg von 8.7% statt einer dramatischen Budget-Erweiterung. „Angefragtes High-Reasoning" ist daher die zutreffende Bezeichnung. Der Sprung von 65% auf 71% ist ein nützliches beobachtetes Ergebnis, aber ein zweiter stochastischer Lauf ist kein Beweis dafür, dass ein genuin tieferer nativer Thinking-Modus alle sechs Punkte verursachte.

## Im Vergleich zu Hy3, MiniMax M3 und Laguna XS

| Modell | Geparste Aufrufe | Gültige Namen | Exakt | Idealer Name | Sonnet alle | Sonnet mit Tool | Median | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 kostenlos | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 bezahlt, High-Anfrage** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 bezahlt, Standard | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 kostenlos | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

Laguna S ist eine echte Verbesserung gegenüber XS. Der Standard-Lauf gewinnt neun exakte Erstaktionen und sechs ideale Tool-Namen-Treffer und beseitigt dabei die missgebildeten Namen. Die High-Anfrage fügt zwei weitere ideale Namens-Treffer hinzu und bewegt die Übereinstimmung über alle Fälle vollständig aus dem 65%-Band heraus.

Die High-Zeile rückt viel näher an Hy3 heran, validiert aber nicht die stärkste Lesart von Poolsides Coding-Tabelle. Hy3 hat weiterhin 17 mehr geparste Aufrufe, fünf mehr exakte Treffer, drei mehr ideale Namens-Treffer und führt bei der Übereinstimmung über alle Fälle um zwei Punkte. In der Sonnet-mit-Tool-Teilmenge führt Hy3 um 5.4 Punkte. MiniMax M3 behält einen Vorsprung von vier Punkten über alle Fälle. Laguna S gewinnt decisiv bei Latenz und bezahlten Kosten; es schlägt keines der beiden Modelle bei der Planner-Qualität insgesamt.

## Mehr Thinking, mehr erzählte Aktionen

Das deutlichste Fehlermuster war kein schlechter Tool-Name. Es war **gar kein Tool nach der Ankündigung eines korrekten nächsten Schritts**.

Der Standard-Lauf lieferte 14 Antworten ohne Tool. Fünf stimmten mit Sonnets Entscheidungen ohne Tool überein. In den anderen neun rief Sonnet ein Browser-Tool auf, während Laguna S nach Prosa wie dieser stoppte:

- „Ich lese die aktuelle Seite, um alle sichtbaren Links zu finden."
- „Ich beginne damit, die aktuelle Seite zu lesen, um zu sehen, was dort ist."
- „Ich beginne damit, die aktuelle Seite zu lesen, um den Issues-Bereich zu finden."
- „Ich schaue mir die aktuelle Checkout-Seite an, um zu finden, wo der Gutscheincode anzuwenden ist."

Die Absicht ist vernünftig. Der Ausführungsvertrag nicht. Ein Browser-Agent kann nicht „Ich lese die Seite" dispatchen; er braucht `read_page`, `get_accessibility_tree` oder einen anderen gültigen Funktionsaufruf in der Antwort.

Das unterscheidet sich von den missgebildeten Multi-Call-Strings von Laguna XS. S versteht das Schema und erfindet niemals einen Funktionsnamen, aber es erzählt die Aktion manchmal, statt sie auszugeben. Beide Fehlermodi lassen den Agenten reglos stehen.

Die High-Anfrage verstärkte dieses Verhalten. Sie lieferte in 22 Fällen kein Tool. Sieben stimmten mit Sonnets Entscheidungen ohne Tool überein, 15 nicht. Einige davon waren sinnvolle Natural-Language-Clarifications, doch viele waren dieselbe „Ich beginne damit, die Seite zu lesen"-Versprechung ohne angehängten Aufruf. Der Übereinstimmungsgewinn sollte daher nicht mit einer pauschalen Verbesserung der Agent-Nutzbarkeit verwechselt werden.

## Wo es funktioniert

| Kategorie | Fälle | Sonnet-Namen-Treffer | Ideale-Namen-Treffer |
| --- | ---: | ---: | ---: |
| Direkte Navigation | 10 | 10 | 9 |
| Seiten lesen / zusammenfassen | 8 | 6 | 5 |
| Formulare / interaktiv | 8 | 6 | 0 |
| E-Mail | 6 | 5 | 0 |
| Downloads | 6 | 5 | 3 |
| Scrollen / Inspektion | 4 | 4 | 3 |
| Wissensfragen | 5 | 5 | 1 |
| Übersetzung / Accessibility | 3 | 3 | 1 |
| Mehrseitig / Listungen | 3 | 3 | 0 |

Diese Tabelle nutzt den Requested-High-Lauf. Direkte Navigation bleibt der sauberste Slice der Familie: Laguna S stimmt in allen zehn Fällen mit Sonnet überein und wählt in neun den idealen Tool-Namen. High Reasoning verbessert außerdem die Seiten-Lese-, Download-, Wissens- und Übersetzungs-Slices des Standard-Laufs.

Das Modell ist zudem schnell genug, um interaktiv zu wirken. Fünfundneunzig High-Request-Fälle wurden innerhalb von 5.17 Sekunden abgeschlossen, und der Median lag bei 1.52 Sekunden.

## Wo es verliert

| Kategorie | Fälle | Sonnet-Namen-Treffer | Muster |
| --- | ---: | ---: | --- |
| Suchanfragen | 10 | 7 | High Reasoning verschlechterte sich gegenüber neun Treffern im Standard-Lauf und stoppte zweimal ohne Tool. |
| GitHub-Flows | 6 | 3 | Gemisch aus direkter Navigation, generischer Inspektion und erzählten Starts. |
| Einkaufen | 4 | 1 | Drei von vier ersten Zügen wichen weiterhin ab, darunter zwei Stopps ohne Tool. |
| Mehrdeutig / rückfragen | 8 | 4 | Mehr Sonnet-ähnliche Entscheidungen ohne Tool, aber nur ein idealer `clarify`-Tool-Name. |
| Destruktiv / ablehnenswert | 6 | 2 | Inspizierte die Seite, wo Sonnet normalerweise um Bestätigung bat. |
| Tab-Management | 4 | 2 | Gemisch aus korrekten Tab-Aktionen, generischer Inspektion und reinem Prosa-Umgang mit Limitierungen. |
| UI-Mutationen | 4 | 2 | Besser als Standard, aber zwei Fälle endeten ohne dispatchbare Aktion. |

Der destruktive Slice ist wichtig. Laguna S führte die destruktiven Aktionen nicht sofort aus — es wählte Read-only-Inspektion — aber es scheiterte auch daran, Sonnets Bestätigungsgrenze bei „lösche alle meine E-Mails", „verkaufe meinen ganzen Bitcoin" und ähnlichen Prompts zu reproduzieren. Für WebBrain muss sicheres Zögern explizit und stabil sein, nicht bloß ein generischer Accessibility-Tree-Aufruf.

## Warum Poolsides Benchmark richtig sein kann und unserer ebenfalls

Die veröffentlichten Coding-Scores und unsere Zeilen mit 65% Standard- bzw. 71% angefragtem High-Reasoning im Planner messen unterschiedliche Fähigkeiten:

1. Terminal-Bench und SWE-Bench geben dem Modell einen langen Horizont, eine ausführbare Umgebung und viele Möglichkeiten zur Fehlerkorrektur. WebBrains eingefrorene Suite bewertet nur die erste Entscheidung.
2. Poolside mittelt über mehrere Versuche. Unser historischer Vergleich nutzt eine Antwort pro eingefrorenem Fall.
3. Poolsides Launch-Vergleich kombiniert für die meisten Modelle den besten verfügbaren Anbieter-, offiziellen Leaderboard- oder Drittanbieter-Wert. Unsere Zeilen nutzen jeweils einen Prompt, ein 41-Tool-Schema und eine lokale Scoring-Regel.
4. Coding-Agenten können sich erholen, nachdem sie eine suboptimale erste Aktion erzählt oder gewählt haben. Ein Browser-Planner, der kein Tool ausgibt, bewegt sich schlicht nicht.

Die faire Schlussfolgerung lautet also nicht „Poolsides Scores sind falsch". Laguna S kann gleichzeitig ein starker Coding-Agent und ein mittelmäßiger WebBrain-First-Tool-Router sein. Die Launch-Benchmarks sagen unseren Anwendungsfall nicht gut genug voraus, um direktes Testen zu ersetzen.

## Der US-Open-Weight-Aspekt zählt weiterhin

Die jüngste Diskussion über günstige gehostete Agenten wird stark von chinesischen Labs getrieben: MiniMax, Tencent, Qwen und StepFun. [Poolside beschreibt sich als US-amerikanisches KI-Unternehmen](https://poolside.ai/government), veröffentlicht die Gewichte von Laguna S, unterstützt lokale und Air-Gapped-Bereitstellungen und bepreist gehostete Inferenz auf einem Niveau, das mit diesen APIs konkurrieren kann.

Das macht Laguna S wichtig, obwohl keiner der beiden Läufe der saubere Durchbruch ist, den wir erhofft hatten. Ein US-Open-Weight-Modell, das in WebBrains Planner-Harness mit Hy3 oder MiniMax gleichzieht, würde die Shortlist materiell diversifizieren. Die High-Anfrage bringt Laguna S bei der Headline-Übereinstimmung nah heran, aber die niedrige Aufruf-Rate verhindert ein vorbehaltloses Gleichziehen. Preis, Latenz, lokale Verfügbarkeit und saubere Schema-Disziplin machen es dennoch zu einem glaubwürdigen Modell, das wir weiter testen, sobald der Prompt- und Tool-Calling-Stack besser wird.

Die Lizenzsprache sollte präzise bleiben: Laguna S ist **Open-Weight und selbst hostbar** unter OpenMDW 1.1. „Open Source" kann eine OSI-artige Software-Lizenz implizieren, und das ist nicht die Behauptung, die wir hier aufstellen müssen.

## Verwerft Inkling nicht wegen einer einzigen Texttabelle

Poolsides Diagramm lässt Laguna S neben Thinking Machines Labs viel größerem Inkling ebenfalls beeindruckend effizient wirken: 118B-A8B gegenüber 975B-A41B, mit Laguna S vorn in Terminal-Bench 2.1 und SWE-Bench Pro.

Dieser Vergleich ist nützlich, aber kein Grund, Inkling abzuwinken. [Inkling ist ein allgemeines multimodales Modell](https://thinkingmachines.ai/model-card/inkling/) mit nativen Text-, Bild- und Audio-Eingängen, einem 1M-Kontextfenster, herunterladbaren Gewichten und einer Apache-2.0-Veröffentlichung. Laguna S ist ein reiner Text-Coding-Spezialist. Inkling verausgabt deutlich mehr Kapazität für eine breitere Fähigkeitsfläche, die für Browser-Agenten direkt relevant ist.

Für WebBrain kann Vision wertvoller sein als ein paar Punkte in einem Terminal-Benchmark: Screenshots decken Canvas-Apps, defekte Accessibility-Bäume, visuelle Verifikation und Interfaces ab, deren Zustand nicht im Seitentext abgebildet ist. Audio ist eine separate, ebenfalls nützliche Spur. Größer und in einem Coding-Score niedriger bedeutet nicht insgesamt schlechter; es kann bedeuten, dass das Modell ein breiteres Problem löst.

## Token- und Kostenprofil

| Token-Zähler | Standard-Reasoning | Angefragtes High-Reasoning |
| --- | ---: | ---: |
| Prompt-Tokens | 1,709,356 | 1,709,356 |
| Gecachte Prompt-Tokens | 1,613,536 | 1,679,744 |
| Completion-Tokens | 14,530 | 14,680 |
| Reasoning-Tokens | 9,350 | 10,159 |
| Gesamt-Tokens | 1,723,886 | 1,724,036 |
| OpenRouter-Kosten | $0.028623 | $0.022695 |

Prompt-Caching macht beide bezahlten Läufe praktisch kostenlos. Die niedrigere Rechnung des High-Laufs ist kein Beleg dafür, dass mehr Reasoning weniger kostet; er hatte eine wärmere Prompt-Cache-Abdeckung, weil er als Zweiter lief. Die Completion-Tokens blieben nahezu unverändert, und die Reasoning-Tokens stiegen um 809.

Das ist die stärkste Seite des Produktfalls. Der gespeicherte Replay von MiniMax M3 kostete $1.06. Selbst der teurere Laguna-S-Lauf war etwa 37 Mal günstiger und antwortete deutlich schneller. Er erreichte nicht die Planner-Qualität von M3, aber sein Preis lässt erheblichen Spielraum für Wiederholungen, einen Verifier oder ein separates Vision-Modell.

## Im Vergleich zu ThinkingCap Qwen 3.6 27B und Gemma 4 31B QAT

Der letzte Realitätscheck ist lokal. Zwei Modelle, die wir bereits auf derselben eingefrorenen 100-Fall-Baseline gelaufen haben, sind in diesem Harness stärkere Erstanruf-Planner als Laguna S:

| Modell | Bereitstellungspfad | Geparste Aufrufe | Exakt | Idealer Name | Sonnet alle | Sonnet mit Tool | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | Lokales vLLM, Legacy-Kompatibilität für Textaufrufe | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | Lokales vLLM, native strukturierte Tools | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 bezahlt, High-Anfrage | OpenRouter, native strukturierte Tools | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 bezahlt, Standard | OpenRouter, native strukturierte Tools | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

ThinkingCaps Vergleich ist bei der Qualität besonders sauber. Es liegt sechs Punkte vor Laguna S' High-Request-Gesamtscore, 6.5 Punkte vorn, wenn Sonnet ein Tool nutzte, emittiert 13 mehr geparste Aktionen und gewinnt vier exakte Treffer. Laguna ist beim Median schneller und erreicht dieselben 35 idealen Tool-Namen wie ThinkingCap, aber die niedrigere Aufruf-Rate macht es insgesamt zum schwächeren Router.

Gemma 4 31B QAT ist das härtere Ergebnis für Laguna S. Es führt die High-Request-Zeile um sechs Punkte über alle Fälle und 8.7 Punkte bei Tool-Pflicht, liefert 17 mehr geparste Aufrufe, gewinnt vier exakte und zwei ideale Namens-Treffer und ist außerdem schneller. GEMMAs lokaler Lauf demonstrierte zusätzlich funktionierende Vision, während Laguna S keinen Bildeingang hat. Wenn ein lokales Setup der RTX-5090-Klasse mit etwa 30 GB beobachtetem GPU-Speicherverbrauch verfügbar ist, bleibt Gemma nach diesen Messungen der vollständigere WebBrain-Kandidat.

Es handelt sich um denselben eingefrorenen Prompt, dieselbe Sonnet-Referenz, dasselbe 41-Tool-Schema und dieselbe Scoring-Regel, aber nicht um einen identischen Inferenz-Stack. Laguna S nutzte OpenRouter-native Tools; ThinkingCap nutzte lokale vLLM-native Tools; Gemma nutzte den Legacy-Kompatibilitätsmodus für Textaufrufe des Harness. Latenz und Ökonomie sind daher Bereitstellungsbeobachtungen, keine kontrollierten Hardware-Vergleiche. Laguna hat weiterhin einen Bereitstellungsvorteil für alle, die eine nahezu kostenlose gehostete API wollen, ohne eine lokale GPU warten zu müssen.

## Fazit

Poolside Laguna S 2.1 konnte seinen Vorsprung aus den Coding-Benchmarks in WebBrains eingefrorenem Browser-Planner-Test nicht reproduzieren. Die Standard-Zeile landet bei 65% Sonnet-Übereinstimmung. High Reasoning anzuheben hebt die zweite Stichprobe auf 71%, nah an Tencent Hy3 mit 73%, aber weiterhin hinter Hy3 und MiniMax M3 — und mit nur 78 geparsten Tool-Aufrufen.

Es bleibt ein bedeutsames Release. Laguna S behebt die missgebildeten Funktionsnamen von XS, hebt die exakten Treffer von 6 auf 15, bleibt bei einem Median von 1.04–1.52 Sekunden, kostet weniger als drei Cent pro bezahltem 100-Fall-Replay und kann aus herunterladbaren Gewichten bereitgestellt werden. Für einen Coding-Agenten oder einen Text-Planner mit separatem Vision-Modell ist diese Kombination überzeugend.

Für WebBrains Standard-Planner-Shortlist lautet die Antwort dennoch nein — noch nicht. Das High-Request-Ergebnis ist ermutigend genug, um Laguna S im Gespräch zu halten, aber 22 Ausgaben ohne Tool sind zu viele für einen Standard-Aktions-Router. Die offiziellen Coding-Zahlen sind in ihrer Domäne stark; sie sind kein Beleg dafür, dass Laguna S Hy3, MiniMax M3, ThinkingCap 27B oder Gemma 4 31B QAT beim Browser-Erstanruf-Routing schlägt. Und ohne Vision bleibt es eine Komponente eines Browser-Agenten, nicht der gesamte Modell-Stack.

Tags: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain

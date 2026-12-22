---
title: >
  Zwei KI-Lücken werden kleiner: amerikanische Open-Weights und chinesische Frontier-Modelle
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  Ein konsensbasiertes, kostenbewusstes WebBrain-Planner-Test von dreizehn OpenRouter-Modellen von OpenAI, Anthropic, Google, xAI, Poolside, MiniMax, Z.ai, DeepSeek, Thinking Machines, Qwen, Moonshot und Tencent.
excerpt: >
  DeepSeek V4 Flash und Tencent HY3 führen unseren referenzfreien Erstaktions-Konsens, während Gemini 3.6 Flash 100-von-100 gültige Aufrufe erreicht und Poolside Laguna XS zu einem bemerkenswert günstigen amerikanischen Open-Weight-Kandidaten wird. Der veröffentlichte Vision-NVFP4-Graft von GLM-5.2 verändert die Modalitätsgeschichte, und Qwen 3.6 27B bleibt unsere praktische RTX-5090-Wahl.
titleTag: >
  Benchmark zu amerikanischen Open-Weights und chinesischen Frontier-Modellen - WebBrain-Blog
ogTitle: >
  Zwei KI-Lücken werden kleiner: unser Dreizehn-Modelle-Planner-Test
ogDescription: >
  Dreizehn OpenRouter-Modelle, 1,300 vergleichbare Aufrufe, kein Referenzmodell als Richter: Konsensqualität, Latenz, Modalität, Architektur, Parameteranzahl und echte Testkosten.
twitterTitle: >
  Planner-Test mit dreizehn Modellen: zwei KI-Lücken werden kleiner
twitterDescription: >
  DeepSeek und HY3 führen den Konsens; Gemini ist betrieblich einwandfrei; Laguna XS stärkt amerikanische Open-Weights; Qwen 27B bleibt die RTX-5090-Wahl.
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **Zwei Lücken werden gleichzeitig kleiner.** Amerikanische Open-Weight-Releases von Thinking Machines und Poolside machen das Gespräch über günstige, selbst hostbare Modelle endlich weniger einseitig. An der Frontier bringen chinesische Labs Modelle wie Kimi K3 und GLM-5.2 deutlich näher an das operative Terrain von Claude, Gemini, Grok und GPT. Wir testeten dreizehn OpenRouter-Routen auf derselben WebBrain-Browser-Planner-Payload mit 100 Fällen und rankten sie anschließend, ohne Sonnet 5 — oder sonst ein einzelnes Modell — als Richter zu behandeln. Das Ergebnis ist ermutigend, kompliziert und deutlich nützlicher als eine Bestenliste mit einer einzigen Zahl: günstige chinesische Text-Planner führen den Erstaktions-Konsens, Gemini 3.6 Flash ist außergewöhnlich sauber, der tiny-active Poolside Laguna XS ist ein echtes amerikanisches Wert-Ergebnis, Kimi K3 erreicht nahezu die Dispatch-Zuverlässigkeit von Sonnet 5, und Qwen 3.6 27B ist weiterhin das Modell, das wir in einen einzelnen RTX-5090-Workstation stecken würden.
---

## Die Kurzfassung

Wir schickten **1,300 vergleichbare Anfragen**—100 pro Modell—durch dieselbe WebBrain-Chrome-Planner-Payload. Alle dreizehn Ergebnisdatensätze wurden ohne finalen API-Fehler abgeschlossen. Statt „Übereinstimmung mit Claude Sonnet 5“ zu messen, verglichen wir die normalisierte Erstaktion jedes Modells mit der der anderen zwölf Modelle in jedem Fall.

Die wichtigsten Befunde:

- **DeepSeek V4 Flash 0731 rangiert auf Platz eins nach Exakt-Aktions-Konsens der Peers**, gefolgt von Tencent HY3. Beide sind auf den von uns getesteten Routen außergewöhnlich günstige Text-Only-Planner, daher ist dies kein vollständiges Browser-Agent-Ranking.
- **Claude Sonnet 5 bleibt der sauberste Dispatcher** nach einfacheren Harness-Maßen: 98 schema-gültige Aktionen und 47 ideale Werkzeugwahl, beides die besten in der Gruppe. Es kostete außerdem $7.22 für diesen Replay, weil keine Prompt-Cache-Lesungen gemeldet wurden.
- **Gemini 3.6 Flash ist die betriebliche Überraschung.** Es sandte 100 schema-gültige Aufrufe aus, rangierte viert im Exakt-Peer-Konsens und hielt eine Medianzeit von 1.96 Sekunden ein, während es Text, Bild, Video, Audio und Dateien annahm.
- **Poolside Laguna XS 2.1 ist die amerikanische Open-Weight-Überraschung.** Das 33B/3B-active Textmodell rangiert siebent, antwortet mit einer Medianzeit von 1.15 Sekunden und kostete $0.073 für den Replay. Der Argumentationspräzision fehlt noch Arbeit, aber dies ist keine Novelty-Zeile mehr.
- **Kimi K3 bleibt der stärkste Beleg dafür, dass die chinesische Frontier-Lücke kleiner wird.** Es erzeugte 97 gültige Aufrufe und 44 ideale Werkzeugwahl, dicht an Sonnets 98 und 47, und stimmte in 86 Fällen mit Sonnets Werkzeugfamilie überein. Es war hier langsam, und der getestete OpenRouter-Listenpreis war nicht günstig.
- **MiniMax M3 bleibt unser best ausbalancierter Claude-ähnlicher Value-Generalist**, auch wenn es nach dieser engen Erstaktionsmessung nicht das Modell ist, das Sonnet am nächsten steht. Es kombiniert einen 1M-Kontext, Bild- und Videoeingabe, ein 23B-active MoE, eine Medianlatenz von 2.85 Sekunden und eine Replay-Kosten von $0.504.
- **GPT-5.6 braucht einen Zwei-Runden-Test, keine Abkanzelung.** Luna und besonders Terra wählten häufig `get_accessibility_tree`, einen vorsichtigen Beobachtungsschritt, den dieses ausschließlich auf die Erstaktion gerichtete Harness bestraft. Unsere empirische Erfahrung mit GPT-5.6 außerhalb dieses Harness war recht stark; das bloße Streichen der Tree-Zeilen würde Auswahlverzerrung einführen.
- **Qwen 3.6 27B bleibt unsere Wahl für einen einzelnen RTX 5090.** Es ist das einzige dichte 27B-Modell in dieser Gruppe, ist realistisch in eine 32GB-Consumer-GPU quantisierbar, unterstützt Vision und Video und vermeidet pro-Token-API-Kosten. Die aktuelle OpenRouter-Zeile wies Schema-Rauheit auf, von der lokale Bereitstellung daher weiterhin von Argumentvalidierung profitiert.

Diese Schlussfolgerungen sind bereitstellungsspezifisch. Ein Text-Only-Planner, ein multimodaler Cloud-Agent und ein privater Agent auf einer GPU sind unterschiedliche Produkte. Ein globales Ranking verbirgt mehr, als es offenbart.

## Was die dreizehn Modelle tatsächlich sind

„Open Source“ wird in Modell-Diskussionen oft locker verwendet. Wir verwenden **Open-Weight** für herunterladbare Checkpoints und halten gehostete geschlossene Modelle getrennt. Die Parameteranzahlen unten stammen, wenn offengelegt, von den Model Cards der Labs; ein Gedankenstrich bedeutet, dass der Entwickler keine verlässliche Zählung für genau dieses Modell veröffentlicht hat.

| Modell | Lab / Zugang | Architektur | Gesamt / aktive Parameter | Eingaben auf der getesteten Route |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, USA, geschlossen | Nicht offengelegt | — / — | Text, Bild, Datei |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax, China, Open-Weight | Sparse-Attention MoE | 428B / ~23B | Text, Bild, Video |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic, USA, geschlossen | Nicht offengelegt | — / — | Text, Bild, Datei |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google, USA, geschlossen | Nicht offengelegt | — / — | Text, Bild, Video, Audio, Datei |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI, USA, geschlossen | Nicht offengelegt | — / — | Text, Bild, Datei |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside, USA, Open-Weight | Mixed-Attention MoE | 33B / 3B | **Nur Text** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai, China, Open-Weight | MoE + MLA + DSA | 744B / 40B | **Nur Text auf der getesteten Route** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek, China, Open-Weight | MoE | 284B / 13B | **Nur Text** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines, USA, gehostete Vorschau; Gewichte ausstehend | MoE | 276B / 12B | Text, Bild, Audio |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | Alibaba Qwen, China, Open-Weight | **Dicht** | 27B / 27B | Text, Bild, Video |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI, China, Open-Weight | MoE | 2.8T / 104B | Text und Bild auf dieser Route; offizieller Checkpoint ist multimodal |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, USA, geschlossen | Nicht offengelegt | — / — | Text, Bild, Datei |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent, China, Open-Weight | MoE | 295B + 3.8B MTP / 21B | **Nur Text** |

Die Parametertabelle erklärt, warum „small“ irreführend sein kann. Laguna XS aktiviert nur 3B Parameter aus einem 33B-Checkpoint. Inkling Small ist ein 276B-gesamtes MoE, obwohl nur 12B Parameter aktiv sind. DeepSeek aktiviert 13B von 284B, HY3 aktiviert 21B von 295B, und MiniMax M3 aktiviert grob 23B von 428B. Kimi K3 liegt mit 2.8 Billionen gesamt und 104B aktiv in einer anderen Infrastrukturklasse. Qwen ist der Ausreißer in die andere Richtung: alle 27B dichten Parameter wirken mit, aber das vollständige Modell ist kompakt genug, um nach der Quantisierung lokale Inferenz auf einer einzigen Box praktikabel zu machen.

Es zeigt auch, warum DeepSeek und HY3 nicht einfach zu den beiden besten Browsermodellen erklärt werden können. Ihre getesteten Routen erhielten textuellen Seitenzustand und Werkzeug-Schemas, können aber keinen Screenshot inspizieren. Laguna XS ist ebenfalls Text-Only. Die getestete OpenRouter-Route von GLM-5.2 ist Text-Only, obwohl ein veröffentlichter Vision-NVFP4-Checkpoint seine breitere Bereitstellungsgeschichte verändert. Gemini, Grok, MiniMax, Sonnet, Inkling, Qwen, Kimi und die GPT-5.6-Routen haben eine breitere Eingabefläche. **Dieser Benchmark sandte keine Bilder, Videos, Audiodateien oder Dateien an ein Modell**, daher ist Multimodalität Produktkontext statt eines bewerteten Vorteils.

## Was wir durchgeführt haben

Dies war die **Full-Tier**-, nicht eingefrorene Planner-Suite, wie sie zum Stand von Commit `7182c21f` existierte: 100 Chrome-Erstaktionsfälle pro Modell, 48 verfügbare Act-Werkzeuge, native strukturierte Werkzeugaufrufe und keine gespeicherten Anfragetexte. Das [Audit des Ling 3.1 Replays vom 6. Oktober](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) korrigierte die frühere Werkzeugzählung von 41; die gepinnte Quelle exportiert 48 Werkzeuge für diese Act-Modus-Fälle.

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

Der Checkout zählt. Wir führten die ursprünglichen zehn Modelle auf Commit `7182c21f` aus, spulten das Repository dann von `origin/main` vorwärts. Beim Hinzufügen von Laguna XS, Grok und Gemini stellten wir fest, dass sich die Chrome-Prompt-/Werkzeugquelle geändert hatte. Daher führten wir diese drei in einem abgetrennten `7182c21f`-Worktree erneut aus und verwenden in dem Dreizehn-Modelle-Vergleich nur diese `-7182` Ergebnisverzeichnisse. Die Rohdateien bewahren die Laufmetadaten; wir mischen keine Post-Pull-Stichproben in das Ranking.

„Nicht eingefroren“ zählt ebenfalls. Frühere WebBrain-Posts nutzten eine eingefrorene Mai-2026-Basislinie und berichteten oft über die Übereinstimmung mit einer gespeicherten Sonnet-Referenz. Dieser Lauf verwendet einen gepinnten Code-Checkout statt jener historischen eingefrorenen Momentaufnahme. Er ist geeignet, um diese dreizehn Läufe mit identischer Payload untereinander zu vergleichen, nicht um ihre Prozentwerte in ältere eingefrorene Tabellen einzufügen.

Schließlich ist dies ein Erstaktionstest. Er fragt, ob ein Modell das richtige Eröffnungswerkzeug und die richtigen Argumente dispatcht. Er erlaubt einem Modell nicht, zwanzig Runden zu browsen, sich von einer vorsichtigen Beobachtung zu erholen, einen Screenshot zu interpretieren, Code auszuführen oder einen Plan nach Sicht eines Werkzeugergebnisses zu überarbeiten. Das sind keine Fußnoten; sie beeinflussen GPT-5.6, multimodale Modelle und Long-Horizon-Agent-Spezialisten wesentlich.

## Ein Konsens-Ranking, kein Sonnet-Ranking

Für jeden Fall verglichen wir ein Modell mit jedem der anderen zwölf Modelle. Die Hauptwertung ist der Anteil jener **1,200 Paarvergleiche**, in denen beide Modelle dieselbe normalisierte vollständige Aktion wählten: Werkzeugname plus normalisierte Argumente. Die sekundäre Bewertung vergleicht nur den Werkzeugnamen.

Dies ist Leave-One-Out-Konsens. Sonnet liefert eine Peer-Stimme, wenn ein anderes Modell bewertet wird, genau wie jedes andere Modell, und kann sich nicht selbst benoten. Kein Modell ist als Referenz bevorzugt.

| Rang | Modell | Exakt-Aktions-Konsens | Werkzeugnamen-Konsens | Schema-gültig / ausgesandt | Ideales Werkzeug | Exakt ideal | Median | p95 | Replay-Kosten |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

Konsens ist nicht Ground Truth. Zwölf Modelle können dieselbe schwache Angewohnheit teilen, und ein tatsächlich besseres Modell kann aus gutem Grund abweichen. Deshalb behält die Tabelle die deterministischen Spalten der Harness für ideales Werkzeug und exakt ideales Werkzeug bei. Dennoch ist Konsens eine viel bessere Antwort auf „was denken die Modelle kollektiv?“ als stillschweigend Sonnet 5 zur Verfassung zu machen.

Das Übereinstimmungssignal ist kein Rauschen. Alle dreizehn Modelle wählten in **30 von 100 Fällen** dieselbe Werkzeugfamilie. In 73 Fällen stimmten mindestens zehn von dreizehn überein. Nur ein Fall hatte eine Spitzen-Werkzeugfamilie, die von fünf oder weniger Modellen getragen wurde, und kein Fall lag gleichauf bei der Mehrheit. Die durchschnittliche Mehrheit betrug 10.89 von dreizehn Modellen.

Einzelne Paar-Übereinstimmungen bei Werkzeugfamilien waren besonders stark:

| Paar | Gleiche Werkzeugfamilie |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

Das ist der Kern-Frontier-Befund. Kimi K3 und Sonnet 5 wählten unabhängig voneinander in 86 von 100 Prompts dasselbe erste Werkzeug. Grok und DeepSeek wählten ebenfalls 86 Mal dieselbe Werkzeugfamilie, obwohl ihre exakten normalisierten Aktionen nur 47 Mal übereinstimmten. Werkzeugfamilien-Konsens und Argumentationspräzision sind unterschiedliche Fähigkeiten.

## DeepSeek und HY3 führen; Gemini verändert das Mittelfeld

DeepSeek V4 Flash ist die sauberste Kosten-Performance-Überraschung. Es führt den Exakt-Aktions-Konsens, sendet 90 gültige Aufrufe aus, erreicht 39 ideale Werkzeugnamen und schließt mit einem Median von 1.56 Sekunden. Der vollständige 100-Aufruf-Replay kostete fünf Cent. Sein Maximum von 39.63 Sekunden war ein einzelner Ausreißer am Ende; p95 blieb bei 5.24 Sekunden.

HY3 ist das stabilere Ergebnis auf Platz zwei. Es liegt 3.5 Konsenspunkte hinter DeepSeek, wählt 41 ideale Werkzeuge und hat keine schema-ungültige Ausgabe. Mit $0.246 für den Replay bleibt es günstig genug, um es hinter Wiederholungen oder einen Verifier zu setzen.

Sonnet steigt auf Platz drei, wenn die drei neuen Peer-Modelle in den Konsenspool eintreten. Es besitzt weiterhin die stärkste einfache Dispatch-Zeile: 98 gültige Aufrufe und 47 ideale Werkzeugwahl. Gemini 3.6 Flash landet knapp dahinter auf Platz vier mit der einzigen 100/100-Aufrufquote in der Gruppe, einem Median von 1.96 Sekunden und einem p95 von 3.71 Sekunden.

GLM-5.2 rückt durch Exakt-Konsens auf Platz fünf, behält aber die beste Exakt-Ideal-Zählung der Gruppe bei 20. Es ist schnell mit einem Median von 1.73 Sekunden und hat ein enges p95 von 4.44 Sekunden. Drei Aufrufe scheiterten an der Schema-Validierung, weil der Accessibility-Filter ein verstreutes Anführungszeichen enthielt—`visible"`—was ein kleiner Generierungsfehler mit großer Produktionsfolge ist, falls der Aufrufer die Argumente nicht validiert.

DeepSeek und HY3 teilen den wichtigen Nachteil: **ihre getesteten Routen sind Text-Only**. Sie können über URLs, Accessibility-Bäume, extrahierten Seiten-Text und früheren Werkzeugzustand planen, aber können nicht als WebBrains einziges Modell dienen, wenn eine Canvas-App, ein Diagramm, ein defekter Accessibility-Baum oder ein Screenshot die entscheidende Information enthält. Gemini kann das. Die getestete Route von GLM kann das nicht, aber sein separater Vision-NVFP4-Checkpoint macht diese Begrenzung weniger strukturell, als sie zunächst erscheint.

## Gemini 3.6 Flash und Grok 4.5

[Googles Modellseite](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) beschreibt Gemini 3.6 Flash als Produktionsmodell mit einem Eingabefenster von 1,048,576 Tokens, Text-/Bild-/Video-/Audio-/PDF-Eingabe, Function Calling, strukturierten Ausgaben, Thinking und Vorschau-Computer-Nutzung. Unsere OpenRouter-Stichprobe validiert die Dispatch-Seite ungewöhnlich sauber: 100 ausgesandte Aufrufe, 100 schema-gültige Aufrufe, 36 ideale Werkzeugwahl, 14 exakte Ideale und keine API-Fehler.

Gemini wählte dennoch in 59 Fällen `get_accessibility_tree` zuerst. Bei seinen 41 Direktaktionsfällen wählte es 36 Mal das ideale Werkzeug—87.8%. Sechsundvierzig seiner 59 Beobachtungsaufrufe entsprachen der Peer-Mehrheit. Dieses Profil wirkt weniger wie ein schwacher Router als wie ein schnelles Modell, dessen Standardrichtlinie das Aktualisieren des Zustands dem Handeln vorzieht. Eine Zwei-Runden-Bewertung kann seine scheinbare Qualität wesentlich verbessern, ebenso wie wir es für GPT-5.6 erwarten.

[Grok 4.5](https://x.ai/news/grok-4-5) ist anders. Es rangiert zehnt im Exakt-Konsens, aber zweit im Werkzeugnamen-Konsens mit 79.7%. Es stimmt üblicherweise darüber überein, **welche Art Aktion** zu ergreifen ist, und unterscheidet sich dann bei den Argumenten. Die Route erzeugte 94 gültige Aufrufe, 36 ideale Werkzeugnamen, 17 exakte Ideale, einen Median von 2.61 Sekunden und Replay-Kosten von $2.274. Fünfundvierzig seiner 49 Accessibility-Tree-Aufrufe entsprachen der Peer-Mehrheit. Es ist ein kohärenter, schneller Frontier-Planner, aber diese Erstaktions-Argumentationsbewertung stützt nicht, es nahe der Spitze zu platzieren.

## Kimi K3 ist das Ergebnis zur Frontier-Lücke

[Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) ist enorm: 2.8T gesamte Parameter, 104B aktiv, 93 Schichten und eine 1M-Kontextarchitektur. Die Route schloss 97 von 100 Fällen mit gültigen Werkzeugaufrufen ab, wählte 44 Mal das ideale Werkzeug und stimmte in 86 Fällen mit Sonnets Werkzeugfamilie überein.

Sonnet führt bei den grundlegenden Dispatch-Metriken weiterhin—98 gültige Aufrufe und 47 ideale Werkzeuge—and war in dieser Stichprobe am Median mehr als drei Sekunden schneller. Kimis Median von 7.54 Sekunden und p95 von 26.15 Sekunden waren die langsamsten in der Gruppe. Aber die Qualitätslücke ist nicht mehr kategorial. Bei dieser Aufgabe wirkt Kimi wie ein multimodaler Frontier-Peer mit schlechterem Serving-Profil, nicht wie eine eigene Modellstufe.

Die Kosten brauchen sorgfältige Formulierung. Kimis **beobachtete Replay-Kosten** betrugen $1.563 gegenüber Sonnets $7.222, aber das bedeutet nicht, dass Kimi den niedrigeren Listenpreis hatte. Zum Testzeitpunkt listete OpenRouter Kimi bei $3/$15 pro Million Eingabe-/Ausgabe-Tokens, während Sonnet 5 einen Einführungspreis von $2/$10 hatte. Kimis Lauf meldete 91% der Prompt-Tokens als Cache-Lesungen; Sonnet meldete keine. Die Arbeitslastrechnung begünstigte Kimi, weil die Route wiederholte Werkzeug-Schema-Eingabe cachte, nicht weil sein Headline-Tokenpreis niedriger war.

Genau diese Unterscheidung ist der Grund, warum wir sowohl Preis als auch beobachtete Kosten ausweisen.

## MiniMax M3: weiterhin der best ausbalancierte Claude-ähnliche Value-Generalist

Unsere subjektive Produktsicht bevorzugt weiterhin MiniMax M3 als den attraktivsten **Claude-ähnlichen Value-Generalisten** in dieser Menge. Das ist nicht dasselbe wie die Behauptung, dass er diese Tabelle gewann.

Die gemessenen Erstaktionsdaten machen M3 nicht zum Modell, das Sonnet 5 am nächsten steht. Sie wählten in 69 Fällen dieselbe Werkzeugfamilie und in 49 dieselbe normalisierte Aktion. Kimi, GLM, HY3 und DeepSeek hatten in diesem Lauf alle eine höhere Werkzeugfamilien-Übereinstimmung mit Sonnet.

M3s Argument ist breiter:

- 428B gesamte Parameter, aber nur etwa 23B aktiv pro Token;
- Text-, Bild- und Videoeingabe auf der getesteten Route;
- rund eine Million Tokens Kontext;
- Medianlatenz von 2.85 Sekunden;
- 89 ausgesandte Aufrufe, 86 schema-gültig;
- beobachtete Replay-Kosten von $0.504.

Drei Schema-Fehler verhindern eine vorbehaltlose Empfehlung: ein ungültiges `extract_data`-Enum, objektwerte `clarify`-Optionen, wo Strings erforderlich waren, und eine ungültige `press_keys`-Taste. Diese sind mit Validierung und erneutem Versuch behebbar. Wichtiger ist, dass M3 eine viel breitere Fähigkeitsfläche liefert als die Text-Only-Führenden, dabei etwa ein Drittel von Kimis beobachtetem Replay kostet und seine Medianantwort 2.6 Mal schneller zurückgibt.

Die belegbasierte Formulierung lautet daher: **M3 ist nicht der Konsens-Sieger und stand bei Erstaktionen Sonnet am wenigsten nahe, bleibt aber unsere beste Gesamtausbalancierung aus Claude-ähnlichem Agentenverhalten, Multimodalität, Latenz, Kontext und gehosteten Kosten.** Längere Trajektorien, Prosaqualität, visuelle Arbeit und Wiederherstellungsverhalten erfordern einen anderen Benchmark.

## GPT-5.6 ist vorsichtig, nicht einfach schwach

Das Rohranking setzt GPT-5.6 Luna und Terra ans Ende. So fühlen sie sich im breiteren Einsatz nicht an. In unserer eigenen empirischen, alltäglichen Arbeit performt GPT-5.6 sehr gut—oft ausgezeichnet—sobald es den Zustand inspizieren, Werkzeugergebnisse erhalten und eine Trajektorie fortsetzen kann. Diese Beobachtung ist anekdotisch statt einer Benchmark-Bewertung, aber sie ist wichtiger Kontext für die Deutung eines Harness, das genau bei der ersten Forderung des Modells nach mehr Zustand stoppt.

| GPT-5.6-Route | `get_accessibility_tree` zuerst | Direktaktionsfälle | Ideales Werkzeug unter Direktaktionen | Exakt ideal unter Direktaktionen |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

Die ideale Erstaktion der Suite ist niemals `get_accessibility_tree`; sie erwartet, dass das Modell aus dem bereits im Prompt vorhandenen Zustand handelt. GPT-5.6 fordert dennoch häufig einen frischen Accessibility-Snapshot an. Andere Modelle stimmen darin oft überein: Lunas Beobachtungsschritt entsprach in 43 seiner 54 Tree-Aufrufe der Peer-Mehrheit. Terras entsprach in 46 von 80. Gemini entsprach in 46 von 59, und Grok in 45 von 49. Baum-zuerst-Vorsicht ist nicht einzigartig für OpenAI; dieses Testdesign belohnt systematisch Modelle, die sofort handeln.

Würden die Zahlen sich verbessern, wenn wir jene Zeilen herausstrichen? Mechanisch, ja: Lunas Rate für ideale Werkzeuge wird 69.6% auf den 46 Fällen, in denen es eine Direktaktion wählte, und Terras wird 60% auf 20. Aber das ist **die Auswahl der Fälle, nachdem man die Antwort des Modells gesehen hat**. Es belohnt geringe Abdeckung und offenbart nicht, was beide Modelle nach Erhalt des Baums tun würden.

Der richtige Folgeschritt ist eine beobachtungstolerante Zwei-Runden-Bewertung:

1. akzeptiere `get_accessibility_tree` als vorläufigen Leseschritt;
2. gib ein deterministisches oder echtes Tree-Ergebnis zurück;
3. bewerte die nächste Aktion, die Gesamtlatenz, die Gesamttokens und ob die zusätzliche Beobachtung die Entscheidung änderte.

Es gibt auch eine API-Abweichung, die der Offenlegung wert ist. [OpenAIs Reasoning-Leitfaden](https://developers.openai.com/api/docs/guides/reasoning) besagt, dass Reasoning-Modelle über die Responses API bessere Intelligenz und Leistung erzielen als über Chat Completions, und empfiehlt, Reasoning-Elemente über Funktionsaufrufe hinweg durchzureichen. Wir testeten OpenRouters Chat-Completions-kompatible Routen `openai/gpt-5.6-luna-pro` und `openai/gpt-5.6-terra-pro`, verwendeten keinen expliziten Reasoning-Effort-Override und stoppten bei der Erstaktion. Das niedrige Ranking ist für **diesen Slot** real; es ist kein Beleg dafür, dass GPT-5.6 in einem vollständigen Agenten oder im direkten OpenAI-Stack schlecht performt. Unsere empirische Erfahrung deutet in die Gegenrichtung.

Luna ist dennoch interessant. OpenAI positioniert die Luna-Stufe für effiziente Hochvolumenarbeit, und ihre OpenRouter-Route kostete nur $0.228 für alle 100 Aufrufe. Wenn der Zwei-Runden-Test diese vorsichtigen Beobachtungen in gute Aktionen umwandelt, könnte Luna einer der sparsamsten gehosteten Planner in der Menge werden.

## Zuverlässigkeit: perfekte API-Auslieferung ist keine perfekte Werkzeug-Auslieferung

Alle dreizehn vergleichbaren Ergebnisdatensätze schlossen jede HTTP-Anfrage ohne finalen API-Fehler ab. Das ist ungewöhnlich sauber. Die Werkzeug-Dispatch war weniger einheitlich.

| Modell | Kein Werkzeug ausgesandt | Schema-ungültige Aufrufe | Hauptfehler |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | Meist zitierte oder fehlerhafte Accessibility-`filter`; eine ungültige Taste |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | Ungültige Enum-/Options-/Key-Werte |
| GLM-5.2 | 11 | 3 | Verstreutes Anführungszeichen im Accessibility-Filter |
| Poolside Laguna XS 2.1 | 11 | 1 | Ungültige `press_keys`-Taste |
| Inkling Small | 16 | 0 | — |

„Kein Werkzeug“ ist kein API-Fehler. Es bedeutet, dass das Modell in Prosa antwortete oder stoppte, ohne eine strukturierte Aktion zu dispatchen. Je nach Prompt kann das ein sinnvolles Grenzverhalten sein. Eine schema-ungültige Aktion ist anders: die Absicht mag für einen Menschen offensichtlich sein, aber ein strenger Agent kann sie nicht sicher ausführen.

Qwens neun Validierungsfehler sind die größte betriebliche Warnung in der Suite. Die meisten sind Varianten eines zitierten `visible`-Accessibility-Filters, was darauf hindeutet, dass eine kompakte Reparatur auf Adapterseite einen Großteil der Zeile zurückgewinnen könnte. Bis diese Reparatur existiert, sollte der Agent validieren, nur eindeutige Werte normalisieren und erneut versuchen, statt fehlerhafte Argumente an den Browser durchzureichen.

## Kosten: Listenpreis und Arbeitslast-Preis erzählen verschiedene Geschichten

Dies waren die zum Testzeitpunkt sichtbaren OpenRouter-Listenpreise, gefolgt von der tatsächlichen Summe von `usage.cost` in den gespeicherten Antworten. Preise können sich ändern, und Provider-Routing oder Cache-Richtlinie können sich ändern, selbst wenn ein Modell-Slug es nicht tut.

| Modell | Eingabe / Ausgabe pro 1M Tokens | Prompt-Tokens als gecacht gemeldet | Tatsächliche Kosten von 100 Aufrufen |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 Einführungspreis | **0%** | **$7.222** |

Die dreizehn vergleichbaren Replays kosteten **insgesamt $17.065**. Sonnet allein machte 42.3% dieser Rechnung aus. DeepSeek lieferte die höchste Exakt-Konsens-Bewertung für 0.7% von Sonnets beobachteten Kosten, aber dieses Verhältnis hängt stark von DeepSeeks 96.8%-Anteil an Cache-Lesungen und Sonnets Null ab.

Die praktischen Kostenlektionen sind enger gefasst:

- DeepSeek ist erstaunlich günstig für wiederholtes Schema-Text-Planning auf dieser Route.
- Laguna XS ist fast ebenso auffällig: der zweitgünstigste Replay, ein Median von 1.15 Sekunden und eine wahrhaft wettbewerbsfähige Konsenszeile.
- HY3s niedriger Listenpreis funktioniert selbst ohne einen riesigen gemeldeten Cache-Vorteil.
- Luna ist eine glaubwürdige Budget-Route, wenn ein Zwei-Runden-Beobachtungsablauf sein Verhalten validiert.
- Gemini kombiniert das einzige 100/100-gültige-Aufruf-Ergebnis mit vollständiger Eingabe-Multimodalität zu Arbeitslast-Kosten in der Tabellenmitte.
- M3 besetzt eine nützliche Mitte: günstig, multimodal und schneller als Kimi.
- Grok ist schnell und kohärent auf Werkzeugfamilienebene, aber sein Replay von $2.274 kaufte hier keinen Spitzen-Exakt-Aktions-Konsens.
- Kimis beobachtete Rechnung war viel niedriger als Sonnets, aber sein Listenpreis war unter Sonnets zeitweiligem Einführungspreis höher.
- Lokales Qwen hat Hardware- und Stromkosten, aber keine abgerechnete API-Token-Rechnung und keinen Anbieter-seitigen Datenpfad.

## GLM-5.2 Vision ist ein echter Ökosystem-Sieg

Die OpenRouter-Route `z-ai/glm-5.2` in diesem Test ist Text-Only. Aber [Basetens GLM-5.2-Vision-NVFP4-Checkpoint](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) ist wichtiger als eine spekulative „Vision könnte kommen“-Fußnote. Es ist ein veröffentlichtes, abfragbares Vision-Language-Artefakt, das Kimi-K2.6s MoonViT-3d-Turm über einen neu trainierten PatchMerger-Projektor mit 49.5M Parametern auf den eingefrorenen GLM-5.2-Text-Backbone aufsetzt. Die Card besagt, dass weder der 744B-gesamte/40B-aktive GLM-Backbone noch der Vision-Turm verändert wurden.

Das ist ein bedeutender Sieg für GLMs Ökosystem. Der Checkpoint hat ein Standard-OpenAI-Beispiel für multimodale Nachrichten, einen maximalen Kontext von 1M, MIT-Lizenzierung und fertige SGLang/Baseten-Bereitstellungsdateien. Er demonstriert, dass ein starker Text-Only-Reasoning-Backbone Sehkraft gewinnen kann, ohne das gesamte Modell neu zu trainieren.

Die Bereitstellung ist weiterhin infrastruktur-scale: grob **466GB**, nur Blackwell, mit 8×B200 für 1M Kontext oder 4×B200 für 256K. Es ist nicht die OpenRouter-Route, die wir bewerteten, kein Einzel-RTX-5090-Modell, und wir haben seinen Vision-Benchmark nicht ausgeführt. Daher erhält es in der Tabelle keine numerische Anerkennung.

DeepSeek V4 Flash und HY3 verlieren in dieser Hinsicht Produktbreite gegenüber GLM: ihre getesteten Routen sind Text-Only, und wir haben keinen gleichwertigen veröffentlichten Vision-Checkpoint, auf den wir verweisen können. Die GLM-Methode legt nahe, dass ein ähnlicher Vision-Graft auf eingefrorenem Backbone für sie technisch möglich sein könnte. Das ist eine Ableitung, keine ausgelieferte Fähigkeit. Bis ein Checkpoint und eine Auswertung existieren, gehört GLM dieser Ökosystemvorteil.

## Amerikanische Open-Weights sind zurück im Gespräch

Laguna XS 2.1 macht die amerikanische Open-Weight-Aussage viel konkreter. [Poolsides Model Card](https://huggingface.co/poolside/Laguna-XS-2.1) beschreibt ein 33B-gesamtes, 3B-aktives MoE mit 40 Schichten, 256 Experten plus einem geteilten Experten, 262K Kontext, herunterladbaren Quantisierungen und lokalem Betrieb auf einem Mac mit 36GB RAM. In unserem Lauf mit identischer Payload rangiert es siebent im Exakt-Konsens, erzeugt 88 schema-gültige Aufrufe, antwortet mit einem Median von 1.15 Sekunden und kostet $0.073.

Das ist eine bemerkenswert effiziente Zeile. Es ist nur ein Text-zu-Text-Coding-Spezialist, wählt 31 Mal das ideale Werkzeug und erreicht nur fünf exakte ideale Aktionen. Ein `press_keys`-Argument ist schema-ungültig. Laguna XS ist also kein universelles Browsermodell und kein Argumentationspräzisions-Champion. Es ist jedoch das erste kompakte amerikanische Open-Weight-Modell in dieser Kohorte, das gleichzeitig wettbewerbsfähig, schnell, lokal glaubwürdig und nahezu kostenlos zu hosten ist.

Inkling Small rangiert elft im Exakt-Konsens, sendet 84 Werkzeugaufrufe aus und ist kein Score-Champion. Seine Bedeutung ist eine andere Fähigkeitsfläche: eine 276B-gesamte/12B-aktive Open-Weight-Vorschau mit Text-, Bild- und Audioeingabe, eine Medianlatenz von 1.05 Sekunden auf der getesteten gehosteten Route und Replay-Kosten von $0.243. Thinking Machines sagt, dass es die vollständigen Gewichte nach Abschluss der Tests veröffentlichen wird.

Es steht auch nicht allein. Unser früherer [Full-Size-Inkling-Test](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) bestätigte Bild- und Audioeingabe und fand ein sehr parsebares, breites Modell. Poolsides [Laguna-S-2.1-Test](/blog/poolside-laguna-s-openrouter-planner-benchmark/) zeigte ein außergewöhnlich günstiges 118B-A8B amerikanisches Codingmodell, während [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) einen Großteil von Ss No-Tool-Problem auf 225B-A23B behob.

Die älteren Laguna-S- und M.1-Zeilen stammten aus der eingefrorenen Suite und dürfen nicht numerisch in diese Konsenstabelle eingefügt werden. Laguna XS ist anders: wir führten es auf exakt der `7182c21f`-Payload erneut aus, die hier verwendet wird, daher ist sein siebter Platz direkt vergleichbar. Vor sechs Monaten wurde das Gespräch über günstige Open-Weight-Agenten von Qwen, MiniMax, Tencent, DeepSeek, StepFun und Z.ai dominiert. Thinking Machines und Poolside geben US-Entwicklern nun glaubwürdige herunterladbare Optionen in mehreren Maßstäben und mit unterschiedlichen Modalitätsabwägungen.

Die Lücke wird kleiner. Sie ist **nicht geschlossen**. Chinesische Open-Weight-Modelle halten die ersten beiden Positionen und sechs der Top neun, während Kimi die stärkste Open-Weight-multimodale Frontier-Zeile liefert. Aber Poolside hat nun ein $0.073 amerikanisches Modell, das im Exakt-Peer-Konsens zwischen MiniMax M3 und Kimi K3 sitzt. Das wäre auf dem Markt für günstige Agenten vor nur wenigen Modellgenerationen schwer vorstellbar gewesen.

## Chinesische Frontier-Modelle schließen eine andere Lücke

Die zweite Lücke klafft zwischen chinesischen Labs und den führenden geschlossenen US-Frontier-APIs. Dieser Test liefert drei verschiedene Arten von Belegen:

1. **Kimi K3 erreicht nahezu Sonnets Dispatch-Zuverlässigkeit** und stimmt in 86% der Fälle mit dessen erstem Werkzeug überein, während es Open-Weight und multimodal bleibt.
2. **GLM-5.2 führt jedes Modell bei der Exakt-Ideal-Zählung**, rangiert fünft im Peer-Konsens und hat nun einen glaubwürdigen veröffentlichten Pfad zu Vision—auch wenn die hier getestete OpenRouter-Route Text-Only ist und drei Schema-Fehler aufweist.
3. **DeepSeek V4 Flash und HY3 verwandeln starke Planer-Übereinstimmung in rohstoffpreis-günstige Inferenz**, wiederum mit der Text-Only-Begrenzung.

Das ist Konvergenz, nicht Äquivalenz. Sonnet hat weiterhin die beste Zählung idealer Werkzeugnamen. Gemini ist das einzige Modell mit 100 gültigen Aufrufen und rangiert viert; Grok ist schnell und hat 79.7% Werkzeugfamilien-Konsens. GPT-5.6 wird durch dieses Ein-Runden-Design untergemessen und performt in unserem empirischen Mehrschritt-Einsatz viel besser. Vision, Audio, Computer-Nutzungs-Trajektorien, Coding-Wiederherstellung, Sicherheitsgrenzen, mehrsprachige Prosa und Provider-Zuverlässigkeit können alle eine Bereitstellungswahl umkehren.

Dennoch ist „chinesische Modelle sind günstiger, aber eindeutig eine Stufe zurück“ kein nützlicher Standard mehr. Beim Erstaktions-Planning sind die führenden chinesischen Open-Weight-Routen Peers mit unterschiedlichen Modalitäts- und Serving-Abwägungen. Kimi K3 und GLM-5.2 machen die Frontier-Lücke sichtbar kleiner; DeepSeek und HY3 machen die Ökonomie für jeden gehosteten Wettbewerber schwieriger.

## Was wir für jeden Job einsetzen würden

| Bereitstellungbedarf | Unsere Wahl aus dieser Gruppe | Warum |
| --- | --- | --- |
| Günstigster gehosteter Textzustands-Planner | **DeepSeek V4 Flash** | Höchster Exakt-Konsens, 1.56s Median, $0.050 Replay |
| Vorsichtige Text-Only-Alternative | **Tencent HY3** | Zweiter Konsensrang, 41 ideale Werkzeuge, sauberes Schema, niedriger Listenpreis |
| Geschlossene multimodale Dispatch-Zuverlässigkeit | **Claude Sonnet 5** | 98 gültige Aufrufe und 47 ideale Werkzeugwahl |
| Schnelle geschlossene multimodale Schleife | **Gemini 3.6 Flash** | 100 gültige Aufrufe, vierter Konsensrang, 1.96s Median, breite Eingabemodalitäten |
| Open-Weight-multimodale Frontier | **Kimi K3** | 97 gültige Aufrufe, 44 ideale Werkzeuge, 86% Werkzeugübereinstimmung mit Sonnet |
| Best ausbalancierter Claude-ähnlicher Value-Generalist | **MiniMax M3** | Bild/Video, 1M Kontext, 23B aktiv, gute Latenz und beobachtete Kosten |
| Kompakter US-Open-Weight-Text/Coding-Planner | **Poolside Laguna XS 2.1** | 33B/3B aktiv, 1.15s Median, $0.073 Replay, lokale Quantisierungen |
| Open-Weight-Vision in Infrastrukturgröße | **GLM-5.2 Vision NVFP4** | Echter veröffentlichter Vision-Graft, erfordert aber 4–8 B200-GPUs und wurde hier nicht bewertet |
| Audiofähige Vorschau-Route | **Inkling Small** | Text, Bild und Audio mit einem 276B-gesamten/12B-aktiven MoE-Fußabdruck; Gewichte ausstehend |
| Hochvolumen-Route für Zwei-Runden-Nachtest | **GPT-5.6 Luna** | Sehr niedriger Listenpreis; Direktaktionen waren oft sinnvoll, nachdem vorsichtige Beobachtung ausgenommen wurde |
| Ein RTX 5090, privat und offline | **Qwen 3.6 27B quantisiert** | Dichtes 27B, multimodal, praktikable lokale Bereitstellung der 32GB-Klasse |

Die letzte Zeile verdient Hervorhebung. **Qwen 3.6 27B ist weiterhin das beste Modell in dieser Menge, um auf einer Consumer-RTX-5090-Box zu laufen.** Dieses neue Qwen-Ergebnis nutzte OpenRouter, nicht unsere lokale GPU, daher ist seine Latenz kein Hardwarevergleich. Die Hardware-Empfehlung stützt sich auch auf unseren früheren [lokalen Qwen-3.6-27B-NVFP4-Planner-Lauf](/blog/qwen36-27b-nvfp4-planner-benchmark/), bei dem das Modell mit nativen strukturierten Werkzeugen einen Median von 1.76 Sekunden erreichte.

Das Modell ist nicht perfekt. Die gehostete Full-Suite-Zeile hat neun schema-ungültige Aufrufe, und ein dichtes 27B-Modell braucht eine Quantisierung der 4-Bit-Klasse statt BF16, um auf einer 32GB-GPU nützlichen Raum für KV-Cache und Parallelität zu lassen. Aber keines der 284B–2.8T MoE in dieser Tabelle ist eine realistische Einzelkarten-Alternative. Qwen gibt etwas gehostete Frontier-Qualität auf im Austausch für Privatsphäre, Offline-Verfügbarkeit, vorhersagbare Grenzkosten, Multimodalität und eine Bereitstellung, die ein Einzelner tatsächlich besitzen kann.

## Fazit

Dieser Benchmark hervorbringt keinen universellen Sieger. Er hervorbringt eine viel interessantere Landkarte.

DeepSeek V4 Flash und Tencent HY3 führen den referenzfreien Erstaktions-Konsens, aber ihre getesteten Routen sind Text-Only. Claude Sonnet 5 bleibt der ideale Werkzeug-Leader zu den höchsten beobachteten Replay-Kosten. Gemini 3.6 Flash ist viert mit einer perfekten 100-Aufruf-Gültigkeitszeile und breiter Multimodalität. GLM-5.2 ist fünft, führt bei exakt idealen Aktionen und gewinnt durch Basetens veröffentlichten Vision-NVFP4-Graft einen großen Ökosystemvorteil. Kimi K3 steht Sonnet beim Dispatch-Verhalten nahe genug, um chinesische Frontier-Konvergenz konkret zu machen, obwohl es langsamer und zum Listenpreis nicht günstig ist. MiniMax M3 bleibt unser best ausbalancierter Claude-ähnlicher multimodaler Value-Generalist.

GPT-5.6s vorsichtiges Baum-zuerst-Verhalten verlangt einen fairen Zwei-Runden-Test, bevor jemand eine breite Fähigkeits-Schlussfolgerung zieht. Das ist keine diplomatische Füllerei: GPT-5.6 performt in unserem empirischen Mehrschritt-Einsatz sehr gut, und OpenAI empfiehlt ausdrücklich die Responses API über Chat Completions für verbesserte Intelligenz und Leistung von Reasoning-Modellen. Das Erstaktionsergebnis identifiziert eine Harness-Richtlinien-Abweichung, die es zu testen lohnt, kein Urteil über die Modellfamilie.

Die geopolitische Schlussfolgerung sollte equally präzise sein. **Amerikanische und chinesische Open-Weight-Ökosysteme rücken näher zusammen**, weil Laguna XS nun siebent rangiert als ein 33B/3B-aktiver, $0.073 Text-Planner und Inkling multimodale Breite liefert. Das chinesische Ökosystem führt diese particular Planner-Tabelle weiterhin und hat die stärkere Open-Weight-multimodale Frontier. Zugleich **schließen chinesische Labs die Frontier-Modell-Lücke**: Kimi K3 nähert sich Sonnets Aktionszuverlässigkeit, während GLM, DeepSeek und Tencent starkes Planning dramatisch günstiger machen. Geminis ausgezeichnete Zeile auf Platz vier und Groks hoher Werkzeugfamilien-Konsens zeigen, dass das geschlossene US-Feld nicht stillsteht.

Wähle für ein gehostetes System nach Modalität, Latenz, Cache-Verhalten und Werkzeugzuverlässigkeit—nicht nach Nationalität oder einer einzelnen Benchmark-Zahl. Für eine Consumer-Workstation ist die Antwort einfacher: **Qwen 3.6 27B bleibt das überzeugendste Modell hier für einen einzelnen RTX 5090.** Es ist nicht die größte oder höchstplatzierte Route. Es ist das Modell, dessen Fähigkeit, Modalität, Besitz und Hardwareanforderungen in einer Maschine zusammenkommen, die Menschen tatsächlich unter einen Schreibtisch stellen können.

## Rohdaten

Die eingecheckten Ergebnisverzeichnisse sind:

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

Das abgeleitete referenzfreie Ranking, die Token-Gesamtsummen, die Latenz-Perzentile und die Kosten-Summen sind gespeichert in:

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

In diesen Dateien sind keine Anfragetexte oder API-Schlüssel gespeichert.

Schlagwörter: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain

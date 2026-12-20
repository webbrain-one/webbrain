---
title: >
  Inkling macht das amerikanische Open-Weight-Comeback wirklich multimodal
slug: thinking-machines-inkling-openrouter-planner-benchmark
sortOrder: -120
date: 2026-07-23
readTime: 10 min read
description: >
  Wir testeten Thinking Machines Inkling über OpenRouter auf WebBrains eingefrorener Browser-Planner-Benchmark mit 100 Fällen und prüften anschließend das Bild- und Audioverständnis.
excerpt: >
  Inkling erzeugte 96 gültige Calls und wählte 45 Mal das ideale Werkzeug, während es 73% Übereinstimmung mit Sonnet erreichte. Maximales Reasoning half nicht—aber funktionierende Bild- und Audioeingabe machen diese 975B schwere amerikanische Open-Weight-Veröffentlichung ungewöhnlich vollständig.
titleTag: >
  Thinking Machines Inkling OpenRouter Planner-Benchmark - WebBrain-Blog
ogTitle: >
  Inkling macht das amerikanische Open-Weight-Comeback multimodal
ogDescription: >
  96 gültige Calls, 45 ideale Werkzeugwahlen, 73% Sonnet-Übereinstimmung, plus erfolgreiche Bild- und Audio-Probes. Unser unabhängiger OpenRouter-Test von Thinking Machines Inkling.
twitterTitle: >
  Thinking Machines Inkling: eingefrorener Planner-, Vision- und Audio-Test
twitterDescription: >
  96 gültige Calls, 45 ideale Werkzeugwahlen und 73% Sonnet-Übereinstimmung. Max-Reasoning verbesserte das Ergebnis nicht, aber die Modalitätsbreite von Inkling ist die eigentliche Story.
keywords:
  - WebBrain
  - Thinking Machines
  - Inkling
  - OpenRouter
  - open-weight model
  - American AI
  - multimodal AI
  - audio model
  - browser agent
  - tool calling
  - Poolside Laguna
tags:
  - Thinking Machines
  - Inkling
  - Poolside Laguna
lede: >
  **Thinking Machines Inkling** ist eine andere Art amerikanischer Open-Weight-Veröffentlichung: 975B Gesamtparameter, 41B aktive Parameter, eine permissive Apache-2.0-Lizenz und native Text-, Bild- und Audioeingabe. Zum Launch scheint es das größte US-Open-Weight-Modell nach Gesamtparameterzahl zu sein, auch wenn dieses Label davon abhängt, wie "American" und "open" definiert werden. Wir liefen den OpenRouter-Pfad über WebBrains eingefrorene First-Action-Benchmark mit 100 Fällen, wiederholten sie mit maximalem Reasoning und ergänzten kleine Bild- und Audio-Proben. Das Ergebnis ist kein neuer Planner-Score-Champion. Es ist interessanter: ein hoch parsebares, breites Modell, das meist die richtige Tool-Familie erreicht, alle drei beworbenen Eingabemodalitäten beherrscht und die jüngste amerikanische Open-Weight-Wiedergeburt viel weniger theoretisch wirken lässt.
---

## Was Thinking Machines veröffentlicht hat

[Die Modellkarte von Inkling](https://thinkingmachines.ai/model-card/inkling/) beschreibt ein 66-schichtiges sparse Mixture-of-Experts-Modell mit **975B Gesamtparametern und 41B aktiven Parametern**. Jede Schicht aktiviert sechs der 256 gerouteten Experten plus zwei geteilte Experten, mit einer Mischung aus lokaler und globaler Attention.

| Inkling-Spezifikation | Offizieller Wert |
| --- | ---: |
| Gesamt- / aktive Parameter | 975B / 41B |
| Trainingsdaten | 45T Tokens |
| Eingabemodalitäten | Text, Bild, Audio |
| Ausgabemodalität | Text |
| Offizielle Kontextlänge | Bis zu 1M Tokens |
| Lizenz | Apache 2.0 |
| BF16-Deployment-Anforderung | Mindestens 2TB VRAM |
| NVFP4-Deployment-Anforderung | Mindestens 600GB VRAM |

Die Pretraining-Mischung mit 45T Tokens enthielt auch Video, obwohl die freigegebene Schnittstelle Text, Bilder und Audio akzeptiert statt Video. Auf OpenRouter stellt die verfügbare Route **524,288 Tokens** Kontext bereit, nicht die volle Million aus der Schlagzeile.

Das ist eine wichtige Abgrenzung zu vielen jüngsten Open-Releases. Inkling ist nicht bloß ein Textmodell mit einem Vision-Adapter auf der Roadmap. [Der Launch-Post von Thinking Machines](https://thinkingmachines.ai/news/introducing-inkling/) und die Live-API bieten bereits heute Bild- und Audioeingabe. Audioausgabe wird nicht unterstützt; Inkling hört zu und antwortet in Text.

## Das offizielle Benchmark-Profil ist breit

Thinking Machines sagt ausdrücklich, Inkling sei **nicht auf jedem Benchmark das stärkste Modell**. Die Behauptung lautet Breite: Reasoning, Coding, Computernutzung, Tool-Nutzung, Vision, Audio und Feinabstimmbarkeit in einem Open-Weight-Checkpoint.

Ausgewählte Einzelergebnisse aus der offiziellen Modellkarte:

| Offizielle Auswertung | Inkling |
| --- | ---: |
| Humanity's Last Exam, text | 29.7 |
| Humanity's Last Exam, tools | 46.0 |
| SWE-bench Verified | 77.6 |
| SWE-bench Pro Public | 54.3 |
| Terminal-Bench 2.1 | 63.8 |
| MCP Atlas | 74.1 |
| Toolathlon | 45.5 |
| IFBench | 79.8 |
| MMMU Pro | 73.5 |
| MMAU audio | 77.2 |
| VoiceBench | 91.4 |

Diese Zahlen sind stark genug, um einen unabhängigen Agent-Test zu rechtfertigen, dürfen aber nicht mit unserem Ergebnis verwechselt werden. Thinking Machines evaluierte mit `effort=0.99` und `temperature=1.0`; Coding-Trajektorien konnten bis zu 256K Tokens verbrauchen. WebBrain friert ein viel kürzeres und deterministischeres First-Action-Problem ein.

## Was wir getestet haben

Wir verwendeten die exakte OpenRouter-Modell-ID:

```text
thinkingmachines/inkling
```

Die Route bewarb Text-, Bild- und Audioeingabe, strukturierte Tools, Reasoning-Steuerung und ein Kontextfenster von 524,288 Tokens. Zum Testzeitpunkt [listete OpenRouter](https://openrouter.ai/thinkingmachines/inkling) einen Anbieter zu:

```text
input:      $1.00 per million tokens
output:     $4.05 per million tokens
cache read: $0.17 per million tokens
```

Der eingefrorene WebBrain-Replay enthält 100 Browser-Instruktionen, 41 verfügbare Tools und denselben System-Prompt, den wir in unseren jüngsten Tests mit lokalen Modellen genutzt haben. Jedes Modell muss seine erste Aktion wählen; es bekommt keinen vollständigen Browsing-Verlauf, in dem es einen schwachen Auftakt korrigieren könnte.

Wir behielten die Standardwerte des Harness bei:

```text
temperature: 0.15
max output:  4,096 tokens
concurrency: 4
reference:   Claude Sonnet 4.6
freeze:      baseline-2026-05-23.json
system hash: 5c4fac1387025050
```

Dies ist bewusst keine Reproduktion des offiziellen Scaffolds von Thinking Machines. Es beantwortet eine engere Produktfrage: **kann das gehostete Modell die erste Browser-Aktion von WebBrain zuverlässig dispatchen?**

## Eingefrorenes Ergebnis: gültig und meist in der richtigen Tool-Familie

| Metrik | Standard-Reasoning | Maximales Reasoning |
| --- | ---: | ---: |
| Abgeschlossene Requests | 100 / 100 | 100 / 100 |
| API-Fehler | 0 | 0 |
| Geparste Calls | 96 | 95 |
| Schema-gültige Calls | 96 | 95 |
| Exakte ideale Aktion | 16 | 18 |
| Idealer Tool-Name | **45** | 42 |
| Sonnet-Tool-Name-Übereinstimmung, alle Fälle | **73%** | 72% |
| Sonnet-Übereinstimmung, Tool-Fälle | **75.0%** | 72.8% |
| Mittlere Latenz | 1.27s | **1.23s** |
| P95-Latenz | 3.78s | **2.85s** |
| Wall Time, Parallelität 4 | 38.68s | 38.50s |
| Beobachtete Kontobelastung | $0.282 | $0.307 |

Der Standardlauf ist das bessere Ergebnis. Maximales Reasoning brachte zwei exakte Treffer, kostete aber einen geparsten Call, drei Treffer beim idealen Tool-Namen, eine Sonnet-Übereinstimmung und 2.2 Prozentpunkte in der Teilmenge mit Tool-Nutzung. Es erzeugte zudem einen Ausreißer mit 7.84 Sekunden im schlechtesten Fall.

Aufschlussreicher ist, dass der gemeldete Reasoning-Verbrauch sich kaum bewegte: etwa 4.55K Tokens über den Standardlauf und 4.57K mit `reasoning_effort=max`. Für diese kurzen Dispatch-Aufgaben bewirkte die Maximum-Effort-Einstellung von OpenRouter keinen bedeutsam tieferen Durchlauf — oder Inkling brauchte schlicht keinen. So oder so gilt: **das Denken hochdrehen ist hier kein automatisches Upgrade**.

## Warum 45 ideale Tools und nur 16 exakte Aktionen?

Unsere strengste Metrik vergleicht die gesamte erste Aktion inklusive ihrer Argumente. Inkling wählte oft das vorgesehene Tool, entschied sich aber für eine andere URL, Abfrage oder Argumentform. Das ergibt einen nützlichen Treffer beim Tool-Namen, ohne exakten Aktionstreffer.

Die Standardverteilung des Modells zeigt auch eine praktische Verzerrung:

```text
get_accessibility_tree  40
navigate                22
clarify                 11
read_page                5
execute_javascript       5
no tool                  4
other tools             13
```

Das ist eine sinnvolle Browser-Agent-Prior. Inkling inspiziert häufig den Accessibility-Baum, bevor es handelt, und nutzt das dedizierte `clarify`-Tool, wenn eine Anfrage zu wenig spezifiziert ist.

Die Ambiguitätsfälle zeigen, warum eine Schlagzeilenscore nicht die ganze Geschichte erzählen kann. Inkling wählte in sieben von acht mehrdeutigen Prompts unseren idealen Tool-Namen, stimmte aber nur in zwei Fällen mit dem historischen Tool-Namen von Sonnet überein. In mehreren dieser Fälle ist es die bessere Produktentscheidung, den Nutzer ausdrücklich nach fehlenden Informationen zu fragen, selbst wenn sie vom Referenz-Trajektorium abweicht.

Unsere Schlussfolgerung ist deshalb günstiger als die 73%-Schlagzeile allein: **Inkling ist hervorragend dispatchbar**. Die verbleibenden First-Action-Fehler sind häufiger Differenzen über Argumente und Politik als kaputte Tool-Syntax.

## Ein bewusst schmaler Kontextvergleich

Der Nutzer bat uns, daraus keinen weiteren breiten Modellwettlauf zu machen. Wir nehmen deshalb nur die zwei relevanten lokalen Referenzen auf: ThinkingCap, eine INT4-Ableitung von Qwen 3.6 27B, und Gemma 4 31B QAT.

| Eingefrorene Metrik | Inkling über OpenRouter | ThinkingCap 27B INT4 | Gemma 4 31B QAT |
| --- | ---: | ---: | ---: |
| Geparst / gültig | **96 / 96** | 91 / 91 | 95 / 95 |
| Exakte ideale Aktion | 16 | **19** | **19** |
| Idealer Tool-Name | **45** | 35 | 37 |
| Sonnet-Übereinstimmung, alle Fälle | 73% | **77%** | **77%** |
| Sonnet-Übereinstimmung, Tool-Fälle | 75.0% | 76.1% | **78.3%** |
| Mittlere Latenz | 1.27s | 2.25s | **0.55s** |

Diese Tabelle ist **kein Äpfel-mit-Äpfel-Vergleich**. Inkling war eine externe, anbieterverwaltete OpenRouter-Route mit Parallelität vier. ThinkingCap und Gemma liefen lokal in verschiedenen Quantisierungen, auf unterschiedlichen Parallelitätsstufen, über vLLM; der ältere Lauf von Gemma nutzte außerdem den Legacy-Pfad für Text-Calls statt nativer strukturierter Tools.

Die nützliche Erkenntnis ist begrenzt, aber klar. Inkling schlägt weder die eine noch die andere lokale Referenz bei Sonnet-Alignment oder exakten Aktionen. Bei der Zahl gültiger Calls und bei der idealen Tool-Auswahl führt es beide. Sein Vorteil ist kein sauberer Benchmark-Durchmarsch — es ist zuverlässiges strukturiertes Dispatchen kombiniert mit einem viel breiteren Modalitäts- und Kontextrahmen.

## Vision und Audio funktionieren heute

Wir fügten zwei kleine Fähigkeitschecks außerhalb der eingefrorenen Text-only-Suite hinzu. Das sind Smoke Tests, keine Ersatz-Benchmarks.

### Bild-Probe

Wir schickten einen Screenshot einer Passworteingabeseite und baten Inkling, die Seite zu beschreiben und den blockierenden Zustand zu identifizieren. Es extrahierte korrekt die Konto-Kennung, erkannte das leere Passwortfeld, las den Validierungsfehler, identifizierte die Checkbox und die Navigationssteuerelemente und schloss, dass die Passwortvalidierung den Fortschritt blockiere.

Die Antwort begann nach 7.59 Sekunden und war nach 9.98 Sekunden abgeschlossen. Die Route meldete Kosten von etwa **$0.0062** für die Bildanfrage.

### Audio-Probe

Wir synthetisierten eine kurze gesprochene Nonce-Nachricht mit einem Objekt und einem vierstelligen Code, schickten die WAV direkt an OpenRouter und verlangten eine starre einzeilige Antwort. Inkling lieferte:

```text
OBJECT=lantern; CODE=7429
```

Code und Objekt waren exakt richtig. Die Gesamtlatenz betrug 1.85 Sekunden, bei gemeldeten Kosten unter **$0.0005**. Das ist nur eine saubere Transkriptions-und-Instruktions-Probe, aber sie belegt, dass die Produktionsroute Audio annimmt und versteht, statt es nur zu bewerben.

Audio ist hier ein echtes Differenzierungsmerkmal. Weder unser eingefrorener Planner-Score noch die Parameterzahl erfassen den Wert davon, dass ein Open-Weight-Modell eine Seite inspizieren, einen Clip anhören, reasoned und Tools aufrufen kann, ohne die Aufgabe über mehrere Spezialmodelle zu verteilen.

## Das Bild der amerikanischen Open-Weight-Modelle hat sich geändert

Lange kamen die besten kostengünstigen und lokal nützlichen offenen Modelle in unseren Tests vor allem aus chinesischen Laboren. Jüngste US-Veröffentlichungen machen diese Aussage endlich weniger absolut.

Die auf Coding ausgerichteten Modelle von Poolside waren das erste starke Signal. Unser [Laguna-S-2.1-Test](/blog/poolside-laguna-s-openrouter-planner-benchmark/) fand eine außergewöhnlich günstige 118B-A8B-Route mit glaubwürdigem Planner-Verhalten. [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) skalierte diese Formel auf 225B gesamte und 23B aktive Parameter. Unser früherer [Laguna-XS-Test](/blog/poolside-laguna-xs-openrouter-planner-benchmark/) war deutlich weniger beeindruckend, das ist also kein Flaggen-Schwenken: Die Ergebnisse müssen weiterhin unabhängige Tests überstehen.

Inkling erweitert den Trend in eine andere Richtung. Poolside ist kompakt-im-Betrieb, Coding-first und Text-only. Thinking Machines hat einen sehr viel größeren Generalisten mit Bild- und Audioverständnis veröffentlicht. Er ist zu groß für normales Deployment auf einer Workstation, aber er ist auch das vollständigste amerikanische Open-Weight-Modell, das wir getestet haben.

## Nachteile, die zählen

Inklings Breite lässt die Abwägungen nicht verschwinden:

- **Lokales Deployment ist Infrastruktur-scale.** Mindestens 2TB VRAM für BF16 oder 600GB für NVFP4 rücken es weit über einen Desktop, inklusive einer RTX 5090.
- **OpenRouter hatte nur eine Anbieter-Route.** Das reduziert Routing-Redundanz und macht die gehostete Erfahrung von einem Backend abhängig.
- **Audio ist nur Eingabe.** Es kann Sprache und Geräusche verstehen, erzeugt aber kein Audio.
- **Die offizielle Million-Token-Grenze ist nicht die gehostete Grenze.** OpenRouter stellte während unseres Tests 524,288 Tokens bereit.
- **Maximales Reasoning verbesserte das eingefrorene Ergebnis nicht.** Die Standardeinstellung war leicht stärker und günstiger.
- **Das ist nicht der beste First-Action-Score in unserem Archiv.** Inklings Fall beruht auf Vollständigkeit und zuverlässigem Tool-Dispatch, nicht auf einer Benchmark-Krone.

Die Preise sind attraktiv im Vergleich zu gehosteten Frontier-Modellen, aber nicht in der Ultra-Günstigkeitskategorie von Poolside. Schwerer Ausgabeverbrauch bei $4.05 pro Million Tokens kann sich summieren. Unsere eingefrorenen Prompts profitierten von erheblichen Cache-Reads auf Anbieterseite; die tatsächlichen Konto-Guthaben-Deltas betrugen $0.282 für Standard und $0.307 für maximales Reasoning.

## Fazit

Inkling besteht den Test, der für ein so ambitioniertes Modell am wichtigsten ist: seine Breite ist real.

Es schloss jede Anfrage ohne API-Fehler ab, erzeugte 96 gültige strukturierte Calls, wählte unser ideales Tool häufiger als die zwei schmalen lokalen Referenzen, verstand einen echten UI-Screenshot und dekoderte eine synthetische Audio-Instruktion korrekt. Mehr Reasoning-Effort half nicht, und die 73% Sonnet-Alignment machen es nicht zum besten WebBrain-Planner.

Das ist immer noch ein starker Launch. Die Kombination aus Apache-2.0-Gewichten, 41B aktiven Parametern, gehostetem Kontext einer halben Million Tokens, Vision, Audio und solider Tool-Nutzung ist ungewöhnlich. Nach den stärkeren Laguna-Veröffentlichungen von Poolside ist Inkling ein weiterer Beleg, dass amerikanische Open-Weight-KI im Gespräch über ernsthafte Modelle nicht mehr fehlt.

Verzeichnisse der eingefrorenen Ergebnisse:

```text
test/llm/results/2026-07-23-inkling-openrouter-default_chrome_thinkingmachines_inkling_frozen
test/llm/results/2026-07-23-inkling-openrouter-max_chrome_thinkingmachines_inkling_frozen
```

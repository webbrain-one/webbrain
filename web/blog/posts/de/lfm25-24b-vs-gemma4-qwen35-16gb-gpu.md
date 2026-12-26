---
title: >
  Nur 2.45B aktiv: LFM 2.5 24B gegen Gemma 4, Qwen 3.5 und Ternary Bonsai 2 für eine 16-GB-GPU
slug: lfm25-24b-vs-gemma4-qwen35-16gb-gpu
sortOrder: -470
date: 2026-11-15
readTime: 9 min read
description: >
  Wir testen LFM 2.5 24B, Gemma 4 26B, Qwen 3.5 9B und Ternary Bonsai 2 27B auf 100 eingefrorenen Browser-Planner-Fällen und vergleichen Tool-Auswahl, Thinking und Vision.
excerpt: >
  Liquids kleiner aktiver Pfad kommt den etablierten Plannern nahe, aber Ternary Bonsai 2 ändert unsere Empfehlung: 77 % Sonnet-Übereinstimmung und 17 exakte Aktionen von einem Sprachmodell mit etwa 6 GB.
cardTitle: >
  16-GB-GPU: LFM 2.5, Gemma, Qwen und Bonsai 2
titleTag: >
  LFM 2.5 gegen Gemma, Qwen und Bonsai 2: 16-GB-GPU-Benchmark - WebBrain-Blog
ogTitle: >
  LFM 2.5 24B gegen Gemma, Qwen und Ternary Bonsai 2 für eine 16-GB-GPU
ogDescription: >
  Identische eingefrorene Anfragen, 100 Fälle pro Modell. Bonsai führt bei Sonnet-Übereinstimmung und exakten Aktionen; Qwen 3.5 führt bei der erwarteten Tool-Auswahl um einen Fall. Thinking, Vision und Speicher werden separat betrachtet.
twitterTitle: >
  LFM 2.5 gegen Gemma, Qwen und Ternary Bonsai 2 für eine 16-GB-GPU
twitterDescription: >
  Wir spielen 100 eingefrorene Anfragen pro Modell erneut ab. Ternary Bonsai 2 erreicht 77 % Sonnet-Übereinstimmung und 17 exakte Aktionen und ändert damit unsere Empfehlung für eine 16-GB-GPU.
keywords:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
  - Ternary Bonsai 2 27B
  - Qwen 3.8 27B
  - Prism ML
  - OpenBonsai
  - ternary quantization
  - 16 GB GPU
  - RTX 4060 Ti 16 GB
  - RTX 5060 Ti 16 GB
  - local LLM
  - browser agent benchmark
  - tool calling
  - thinking mode
  - WebBrain
tags:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Liquid AI gibt uns weiterhin interessante Gründe, lokale Modelle neu zu bewerten. Seine kleinen LFM 3-Modelle haben für ihre Größe beeindruckende Fähigkeiten gezeigt: in unserem [Vergleich am Veröffentlichungstag](/blog/lfm3-vl-2b-vs-webbrain-compass-vld) gewann LFM3-VL-2B sechs von neun allgemeinen Vision- und Text-Suiten gegen unser auf MiniCPM basierendes Compass-Modell.

Aber was ist mit Liquids größtem Modell, das etwas früher veröffentlicht wurde?

**LFM 2.5 24B-A2B speichert 24 Milliarden Parameter, während es pro Token etwa 2.45 Milliarden aktiviert.** Das macht es zu einem interessanten Herausforderer für Consumer-Hardware. Wir testeten es gegen zwei etablierte WebBrain-Kandidaten—**Gemma 4 26B-A4B und Qwen 3.5 9B**—mit unserem ursprünglichen eingefrorenen Browser-Planner-Benchmark.

Verdient das neueste Modell für jemanden mit einer 16-GB-GPU, diese älteren Favoriten zu ersetzen? Schauen wir, wie sie abschneiden.

Wir haben auch einen vierten Kandidaten hinzugefügt: **Prism ML's Ternary Bonsai 2 27B**, eine stark quantisierte Version von **Qwen3.8-27B**, einem der stärksten Open-Weight-Modelle, die wir für Browser-Arbeit bewertet haben. Qwen3.8 hatte bereits eine starke [lokale Browser-Vision-Referenz](/blog/tiny-vision-models-qwen38-reference) etabliert; Bonsai fragt, wie viel von der Nützlichkeit dieses Modells eine weitaus aggressivere Gewichtskompression übersteht.

Ternary-Kompression ist auch Gegenstand unserer [OpenBonsai-Arbeit](/blog/openbonsai-open-source-ternary-quantization), die eine offene Pipeline zum Komprimieren von Modellen und spezialisierten Fine-Tunes entwickelt. Das hier getestete Checkpoint ist das veröffentlichte Bonsai 2-Modell von Prism ML.

## Welche 16-GB-GPU?

Dazu gehören die **RTX 4060 Ti 16 GB** und **RTX 5060 Ti 16 GB** neben der **RTX 4070 Ti SUPER, RTX 4080, RTX 4080 SUPER, RTX 5070 Ti und RTX 5080**.

Prüfen Sie die genaue Konfiguration: die regulären RTX 4060 und RTX 5060 haben 8 GB, und beide Ti-Modelle haben ebenfalls 8-GB-Versionen. [NVIDIA-Spezifikationen](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)

Unser Vergleich betrifft die Modellauswahl für dieses Speicherbudget. Wir haben diese Modelle nicht über all diese Karten gemessen.

## Vier Modelle, zwei Wege zu einem kleineren Deployment

| Modell | Architektur | Aktive Parameter pro Token | Screenshot-Eingabe |
| --- | --- | ---: | --- |
| Qwen 3.5 9B | **Dicht (Dense)** | Ungefähr 9B | Ja |
| Gemma 4 26B-A4B | MoE | Ungefähr 3.8B | Ja |
| LFM 2.5 24B-A2B | MoE | Ungefähr 2.45B | **Nein—nur Text** |
| Ternary Bonsai 2 27B | **Dicht, Ternary-Gewichte** | Ungefähr 27B | Ja, mit dem Vision-Projektor |

Qwen 3.5 9B und Bonsai 2 27B sind **dichte Modelle**. Gemma und Liquid aktivieren pro Token eine Teilmenge ihrer gespeicherten Parameter. Ihre kleineren aktiven Anzahlen reduzieren die Berechnung, während der vollständige Gewichts-Footprint für das Deployment weiterhin zählt. Siehe die offiziellen Modellkarten von [Qwen](https://huggingface.co/Qwen/Qwen3.5-9B), [Gemma](https://huggingface.co/google/gemma-4-26B-A4B-it), [Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B) und [Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf).

Die beiden kleineren aktiven Pfade und Bonsais aggressive Kompression adressieren unterschiedliche Kosten. Bonsai rechnet weiterhin über ein dichtes Sprachmodell der 27B-Klasse; Ternary-Gewichte verkleinern seinen gespeicherten Footprint. Seine **PTQ1_0-Sprachmodelldatei ist etwa 5.95 GB**, mit einem optionalen **0.63 GB Q8-Vision-Projektor**. Das sind Komponentengrößen, keine gesamten VRAM-Messungen. [Bonsai-Modell- und Packing-Details](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)

Qwen 3.5 und Gemma sind hier die älteren Referenzpunkte. Liquid und Bonsai sind die neueren Herausforderer, aber das Veröffentlichungsdatum allein sagt wenig über die Zuverlässigkeit von Browser-Tools.

## Derselbe eingefrorene Test

Wir nutzten die archivierten Ergebnisse von Qwen und Gemma vom 23. Mai erneut und ließen Liquid und Bonsai durch **exakt dieselben 100 gespeicherten Anfragen** laufen:

- Dieselbe System-Prompt und **41 Tool-Definitionen**.
- Dieselben Fall-für-Fall-Benutzernachrichten und der Seitenkontext.
- Temperatur **0.15** und ein Ausgabe-Budget von **4,096 Token**.
- Nur das angeforderte Modell änderte sich.

Wir überprüften alle 200 historischen Qwen/Gemma-Anfragebodies gegen die archivierte Referenz, bevor wir die neuen Kandidaten ausführten. Die erneute Wiedergabe dieser gespeicherten Anfragen vermeidet auch Änderungen, die der heutige Message Builder einführt.

Liquid lief lokal über llama.cpp mit **UD-Q4_K_XL**, mit aktiviertem Thinking. Alle 100 Anfragen gelangen. Jede Antwort enthielt Hinweise auf Reasoning, und keine erreichte das Output-Limit.

Bonsai lief lokal mit **PTQ1_0**, mit **32,768 Kontext pro Slot** und seinem normalen Thinking-Modus. Wir behielten die ersten 22 erfolgreichen Fälle bei, als wir auf **vier gleichzeitige Anfragen** für die verbleibenden 78 umstellten. Zwei fehlgeschlagene Transportversuche—einer durch einen Server-Neustart unterbrochen, einer, der das HTTP-Wartelimit erreichte—wurden archiviert und mit identischen Anfragen wiederholt. Der final bewertete Satz enthält **100 erfolgreiche Antworten**, alle mit Hinweisen auf Reasoning und keine durch das Ausgabe-Budget beschnitten. Die Wiederholungen änderten keine Prompt, Tool-Definition, Temperatur oder Token-Grenze.

Die historischen Modelle behalten ihre ursprünglichen Serving-Bedingungen. Backends, Quantisierungen, Templates und Hardware unterscheiden sich, und ihre Thinking-Einstellungen wurden nicht vollständig erfasst. Daher lassen wir Antwortzeiten in diesem Vergleich außen vor.

## Die Ergebnisse

Alle folgenden Anzahlen sind von 100.

| Modell | Ausgegebene Tool-Calls | Übereinstimmung mit Sonnet | Erwartetes Tool ausgewählt | Exaktes Tool + Argumente |
| --- | ---: | ---: | ---: | ---: |
| **Qwen 3.5 9B** | 90 | 70 | **35** | 15 |
| **Gemma 4 26B-A4B** | 87 | 71 | 30 | 13 |
| **LFM 2.5 24B-A2B** | 95 | 69 | 28 | 6 |
| **Ternary Bonsai 2 27B** | **96** | **77** | 34 | **17** |

Bonsai gibt die meisten ersten Calls aus: **96 native Calls, alle 96 schema-gültig**. Liquid gibt **95 native erste Calls** aus, von denen **94 die beworbenen Schemas erfüllen**. Keines der neuen Modelle benötigte einen Content-Parsing-Fallback.

Liquids gesamte Übereinstimmung mit Sonnet bleibt nah an den etablierten Modellen: **69 gegenüber 70 für Qwen und 71 für Gemma**. Bonsai erreicht **77**, den höchsten Wert in diesem Vier-Modell-Lauf. Dies sind Einzelläufe, daher sollten kleine Abstände nicht als verlässliche allgemeine Rangfolge behandelt werden.

Hinter diesen Scores steckt ein besonders nützliches Detail. Bei den **92 Fällen, in denen Sonnet tatsächlich ein Tool aufrief**, stimmt Bonsais Tool-Wahl **73 Mal** überein, verglichen mit **65** für sowohl Liquid als auch Gemma und **64** für Qwen. Bonsais Vorsprung zeigt sich also auch, wenn gemeinsame No-Tool-Antworten ausgeschlossen werden. Gemmas Zwei-Punkte-Gesamtvorsprung gegenüber Liquid kommt von zusätzlichen gemeinsamen No-Tool-Antworten.

**Liquid ist bei der breiten Tool-Auswahl konkurrenzfähig mit den älteren Referenzen.** Gegen die separat ausgearbeiteten idealen Aktionen **führt Qwen bei der erwarteten Tool-Auswahl, 35 gegenüber Bonsais 34**, während **Bonsai bei exakten Tool-und-Argument-Übereinstimmungen führt, 17 gegenüber Qwens 15**. Kein Modell gewinnt jede Spalte.

Dies sind Messungen der Eröffnungsaktion. Es wurden keine Browser-Tools ausgeführt, daher misst die Tabelle keine abgeschlossenen Aufgaben.

## Warum sechs exakte Übereinstimmungen Kontext brauchen

**Liquids Exakte-Aktion-Score von 6/100** ist sein schwächstes Ergebnis, aber exaktes Matching ist bewusst wörtlich.

Zum Beispiel lieferte Liquid beim YouTube-Navigationsfall zurück:

```text
https://www.youtube.com
```

Die Referenz erwartete:

```text
https://www.youtube.com/
```

Das zählt als strenge Nichtübereinstimmung, obwohl beide Adressen normalerweise dieselbe Seite erreichen würden.

Andere Unterschiede sind substanziell. Beim Firefox-Erweiterungsverwaltungsfall generierte Liquid **`https://about:addons`** statt **`about:addons`**. Sein einziger Schema-Verstoß war `press_keys({key: "m"})`, außerhalb der beworbenen Key-Enum.

Der Exakt-Score kombiniert daher harmlose Rechtschreibunterschiede mit echten Argumentmängeln. Wir behalten beide in den Ergebnissen, statt jede Nichtübereinstimmung als gleich gravierend zu behandeln.

Liquid wählte auch **51 Mal** `get_accessibility_tree`, exakt übereinstimmend mit Gemmas Anzahl; Bonsai wählte es **47 Mal** und Qwen **39 Mal**. Diese Inspektion-zuerst-Präferenz erklärt zum Teil, warum das Ausgeben mehrerer Tool-Calls nicht automatisch mehr ideale-Aktion-Übereinstimmungen hervorbringt.

## Bonsai ändert die Empfehlung

Das Ternary-Checkpoint führt gleichzeitig zwei nützliche Messgrößen: **77/100 Sonnet-Übereinstimmung und 17/100 exakte Aktionen**. Seine **34 erwarteten Tool-Übereinstimmungen** liegen auch nur einen unter Qwen 3.5 9B. Diese Ergebnisse machen es zum stärksten gesamten Planner-Kandidaten in diesem Vier-Modell-Lauf, während der knappe Abstand bei exakten Aktionen weiterhin Sorgfalt verdient.

Einige seiner Siege sind konkret. Beim Firefox-Erweiterungsverwaltungsfall wählt Bonsai das erwartete **`about:addons`**. Beim Café-Suchfall konstruiert es die erwartete Google-Such-URL mit bereits enthaltener Abfrage; Qwen und Gemma navigieren zuerst zur Google-Startseite.

Das ist ein ermutigendes Ergebnis für ein stark quantisiertes dichtes 27B-Modell. Die Messung des Kompressionsverlusts selbst würde eine separate, unkomprimierte Qwen3.8-27B-Baseline mit demselben Protokoll erfordern. Wir übten hier Text-Planung; die erhaltene Screenshot-Qualität bräuchte ebenfalls eine eigene Bewertung.

Laufzeitkompatibilität zählt. Unser **PTQ1_0**-Lauf nutzt den passenden ternary-fähigen llama.cpp-Build. Befolgen Sie Prism ML's [Packing- und Runtime-Anweisungen](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf), wenn Sie eine Datei und einen Server wählen.

## Thinking ist verpflichtend—und WebBrain empfiehlt es trotzdem

LFM 2.5 24B-A2B ist ein **nur-reasoning-Modell**. Sein Template beginnt die Generierung mit `<think>`; Thinking ist Teil seines normalen Betriebs. [Liquid-Modellkarte](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)

Eine kleine Anzahl aktiver Parameter entfernt nicht die Arbeit, Reasoning-Token zu erzeugen. MoE reduziert die Berechnung pro Token, während Thinking Tokens vor der finalen Aktion hinzufügt.

WebBrain empfiehlt Thinking-Modus für Browser-Automatisierung dennoch, daher passt Liquids Verhalten zu unserer empfohlenen Nutzung. Der Unterschied ist, dass Thinking für dieses Checkpoint verpflichtend ist.

In diesem Lauf bot das Budget von 4,096 Token Raum für sein Reasoning und seine Antworten ohne Beschneiden.

Bonsai denkt ebenfalls standardmäßig, und alle 100 seiner bewerteten Antworten enthalten Hinweise auf Reasoning. Seine Antworten passten nach den beiden Transportfehlern samt Wiederholung in dasselbe Ausgabe-Token-Budget.

## Der größte Nachteil: Liquid kann nicht sehen

**LFM 2.5 24B-A2B ist nur Text.**

Es kann Seitentext, Accessibility-Bäume und Browser-Tool-Ergebnisse nutzen. Das deckt einen erheblichen Teil der Browser-Automatisierung ab. Aber es kann keinen Screenshot direkt untersuchen, wenn der nützliche Beleg ein unbeschriftetes Icon, ein Canvas, ein Diagramm oder ein visueller Zustand ist, der im Accessibility-Baum fehlt.

Qwen und Gemma behalten diese Fähigkeit. Bonsai unterstützt ebenfalls Bildeingabe über seinen optionalen Vision-Projektor, obwohl dieser eingefrorene Planner-Lauf keine Screenshots enthält.

Sie können Liquid mit einem separaten Vision-Modell koppeln, aber das fügt eine weitere Komponente und eine weitere Speicheranforderung hinzu. Für jemanden, der mit einem lokalen Modell sowohl Planung als auch Screenshots abdecken möchte, ist das ein erheblicher Nachteil.

## Was wir auf einer 16-GB-Karte ausführen würden

**Ternary Bonsai 2 27B ist jetzt unser erster Planner-Kandidat, wenn eine kompatible Ternary-Runtime verfügbar ist.** Es führt in diesem Vergleich bei Sonnet-Übereinstimmung und exakten Aktionen, mit einer Sprachmodelldatei von etwa 5.95 GB. Seine optionale Vision-Komponente hält zudem ein Ein-Modell-Setup möglich, vorbehaltlich der Bewertung dieses Pfads auf dem gewählten Backend.

**Qwen 3.5 9B bleibt eine nützliche konventionelle Baseline.** Es führt bei der erwarteten Tool-Auswahl um einen Fall, unterstützt Screenshots und kommt Bonsai bei exakten Aktionen nahe. Es ist weiterhin ein sinnvoller Ausgangspunkt, falls der spezialisierte Ternary-Serving-Pfad unerwünschten Setup-Aufwand hinzufügt.

**Gemma 4 26B-A4B bleibt eine nahe Alternative**, besonders wenn es bereits gut mit Ihrer gewählten Quantisierung und Ihrem Kontext funktioniert. Prüfen Sie die vollständige Speicheranforderung: manche 4-Bit-Pakete plus der Vision-Projektor überschreiten das verfügbare Budget vor den Kontext-Zuweisungen. [Gemma-Quantisierungsdateien](https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/tree/main)

**LFM 2.5 24B-A2B verdient Berücksichtigung für textbasierte Browser-Workflows.** Es entspricht Gemmas Tool-Namens-Übereinstimmung bei Sonnets Tool-Fällen und erzeugt konsistent native Calls. Sein extrem kleiner aktiver Pfad ist interessant, aber schwächere Exakte-Aktion-Ergebnisse und fehlende Vision hindern es daran, unser Standardersatz zu werden.

Liquids größtes LFM 2.5 kommt bei der breiten Tool-Auswahl den etablierten Spielern nahe. Der Zusatz, der unsere Shortlist am stärksten verändert, ist Bonsai: eine stark quantisierte Version eines starken Open-Weight-Modells, mit dem besten gesamten Planner-Ergebnis hier und einem Gewichts-Footprint, der für weitere Tests auf einer 16-GB-GPU geeignet ist.

Laden Sie die [Vier-Modell-Vergleichsdaten](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu/comparison.json) herunter. Das [Benchmark-Evidence-Verzeichnis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-11-15-16gb-frozen-comparison-bonsai2) enthält den Bericht, Anfrage-Hashes, archivierte Rubrik-Referenzen und Reproduktionsbefehle.

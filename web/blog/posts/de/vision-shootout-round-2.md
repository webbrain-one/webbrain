---
title: >
  Runde 2: Nemotron Omni 30B vs. Qwen 3.6 — schlagen günstigere Bild-Tokens kalibrierte Unsicherheit?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  Eine zweite Runde Vision-Modell-Benchmarking für Browser-Agenten. NVIDIAs Nemotron Omni 30B-A3B-Reasoning und das dichte Qwen 3.6-27B treten an — und eines von beiden ist 17% günstiger pro Bild. Wir messen, was sich für eine echte Browser-Agent-Workload ändert und was nicht.
excerpt: >
  Eine zweite Runde Vision-Modell-Benchmarking für Browser-Agenten. NVIDIAs Nemotron Omni 30B-A3B-Reasoning ist 17% günstiger pro Bild und klassifiziert Eingaben besser als Qwen 3.6-35B-A3B — verliert aber bei kalibrierter Unsicherheit und ist nur auf Englisch verfügbar. Außerdem ein Direktvergleich mit dem dichten Qwen 3.6-27B, der erklärt, warum MoE die richtige Architektur für selbst gehostete Vision-Modelle ist.
titleTag: >
  Runde 2: Nemotron Omni 30B vs. Qwen 3.6 — schlagen günstigere Bild-Tokens kalibrierte Unsicherheit? - WebBrain-Blog
ogTitle: >
  Runde 2: Nemotron Omni 30B vs. Qwen 3.6 — Vision-Duell für Browser-Agenten
ogDescription: >
  NVIDIAs Nemotron Omni 30B ist 17% günstiger pro Bild und klassifiziert Eingaben besser — verliert aber auf der einen Achse, die für einen Browser-Agenten am wichtigsten ist. Außerdem: Welches Modell gewinnt für Nutzer, die kein Englisch sprechen.
twitterTitle: >
  Runde 2: Nemotron Omni 30B vs. Qwen 3.6 Vision-Duell
twitterDescription: >
  Günstigere Bild-Tokens vs. kalibrierte Unsicherheit — und ein Mehrsprachigkeits-Haken, der den Sieger bestimmt.
keywords:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
  - vision model benchmark
  - browser agent
  - MoE vision model
  - calibrated uncertainty
  - vision encoder cost
  - NVFP4
  - llama.cpp
  - vLLM
  - A3B reasoning model
tags:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
html: true
lede: >
  Letzte Woche haben wir ein [Vierer-Vision-Modell-Duell](/blog/vision-model-shootout) durchgeführt, und Qwen 3.6 35B-A3B ging als Sieger davon. Seitdem sind zwei neue Kandidaten aufgetaucht: NVIDIAs **Nemotron Omni 30B-A3B-Reasoning** und das dichte **Qwen 3.6-27B** für einen MoE-Vergleich innerhalb derselben Modellfamilie. Nemotron hat zwei echte Siege gegenüber Qwen — und eine dritte Achse, auf der es deutlich verliert. Außerdem ein Mehrsprachigkeits-Haken, der die Runde für die meisten Leser entscheidet, ohne dass wir einen Benchmark anfassen.
---

## Das Setup, noch einmal

Dieselbe Sonde (`test/vision-probe.mjs` im Repo), derselbe Prompt (die strukturierte Bildbeschreibung mit 6 Abschnitten, die WebBrains Vision-Unteraufruf verwendet), dasselbe Bild (der Google-Anmeldesbildschirm mit fokussiertem Passwortfeld, rotem Fehlerrahmen und einem kleinen E-Mail-Chip mit Dropdown-Affordanz). Die Sonde sendet exakt den System-Prompt, die Benutzernachricht und die Parameter, die der Vision-Unteraufruf unserer Extension sendet, an jeden OpenAI-kompatiblen Endpoint.

Falls Sie Runde 1 verpasst haben: Wir haben Gemma 4-E2B, Gemma 4-31B, Qwen 3.5-27B und Qwen 3.6-35B-A3B getestet. Zentrale Erkenntnis war, dass Qwen 3.6s MoE-Variante das dichte 27B auf jeder Achse schlug — gleiches VRAM, bessere Qualität, niedrigere Latenz. [Runde 1 hier](/blog/vision-model-shootout). Dieser Beitrag fügt zwei weitere Modelle hinzu.

## Ein Umweg zur Unterdrückung des Reasoning, dann die Zahlen

Erster Test mit Nemotron: **18.4 Sekunden**. Für ein 30B-A3B mit 195 Completion-Tokens ist das falsch. Die Sonde setzt `chat_template_kwargs.enable_thinking: false` — das Gate im Qwen-Stil — aber Nemotron nutzt stattdessen `think: false`, sodass unser Flag ignoriert wurde. Das Modell reasoningte still, bevor es die strukturierte Bildbeschreibung ausgab.

Das Hinzufügen beider Schlüssel (`enable_thinking: false` UND `think: false` — Server ignorieren unbekannte kwargs, also ist das Packen beider harmlos) senkte die Zeit auf **12.0 Sekunden**. Wir haben auch `/no_think` als System-Prompt-Präfix gemäß NVIDIAs Docs probiert; das brachte zusätzlich zum kwarg praktisch nichts. Die Sonde im Repo sendet nun alle drei Schlüssel (`enable_thinking`, `think`, `thinking` für die DeepSeek-Familie), damit künftige Reasoning-Modelle mit höherer Wahrscheinlichkeit ohne manuelle Eingriffe funktionieren.

Sobald das Gate richtig gesetzt war, ging es beim Vergleich nicht mehr ums Warten, sondern um die Qualität der Bildbeschreibung. Genau dort wurde es interessant.

## Die zwei Dinge, die Nemotron besser macht

### 1. Es ist 17% günstiger pro Bild als Qwen 3.6-A3B

Derselbe Screenshot, Prompt-Token-Zahlen:

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374** (+20% gegenüber Nemotron)
- Qwen 3.6-27B dense: **5570** (+53% gegenüber Nemotron)

Komplett andere Vision-Encoder-Familie — Nemotron-3-Nano hat ein engeres Tile-Budget als Qwen2.5-VL. Spielt keine Rolle, wenn Sie das lokal auf einer 5090 betreiben (Sie bezahlen mit Prompt-Eval-Zeit, nicht mit Geld). Spielt eine große Rolle, wenn Sie das dedizierte Vision-Modell auf einen kostenpflichtigen Endpoint richten — Nemotron ist 17–53% günstiger als die Qwen-Varianten bei exakt demselben Input.

### 2. Es klassifiziert den E-Mail-Chip tatsächlich als Dropdown

Der E-Mail-Chip des Testbilds — `esokullu@gmail.com` mit einem kleinen Chevron daneben — ist visuell eine Dropdown-Affordanz. Klickt man ihn, erhält man eine Konto-Auswahl. Er ist keine Überschrift, kein Link, keine Schaltfläche, kein Tab und kein Menüpunkt, obwohl seine Hauptinhalte Text sind.

Nemotron klassifizierte ihn korrekt:

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Qwen 3.6-A3B vermerkte dieselbe Affordanz, aber als *parenthetische Metadaten* unter „visible text" statt als strukturierte Eingabe:

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

Für ein Planungsmodell, das entscheiden muss, ob es `click({text: "esokullu@gmail.com"})` aufruft (Qwens Deutung → „klicke den sichtbaren Text" → kein definiertes Verhalten) oder `click_ax({ref_id: "..."})` auf einer Combobox-Rolle (Nemotrons Deutung → Klick zum Umschalten einer Auswahl), ist Nemotrons Lesart die richtige. Sie kodiert die Affordanz direkt an der Stelle, an der der Planner nach aktivierbaren Elementen sucht.

Das hat allerdings einen echten Preis: Indem Nemotron den Chip als Eingabe klassifiziert, *verstieß es technisch gegen Abschnitt 2 des Prompts* („liste die GENAUEN Zeichenketten auf Schaltflächen, Links, Überschriften, Tabs und Menüpunkten auf"). Es ließ die E-Mail in der Liste des sichtbaren Texts weg, weil es entschied, der Chip sei nichts davon. Vertretbare Lesart — aber wenn Downstream-Code auf §2 eine `.includes("@")`-Prüfung macht, um E-Mail-Adressen zu finden, würde Nemotron sie still übersehen. Ob man das als Sieg verbucht, hängt davon ab, ob Sie Ihrem Prompt oder Ihrem Modell vertrauen.

## Die eine Sache, die Nemotron schlechter macht — und warum sie zählt

Abschnitt 6 unseres Vision-Prompts verlangt eine „Unknowns"-Liste — Text, den das Modell nicht klar lesen konnte, mehrdeutige Zustände, alles, worüber es sich nicht sicher ist. Die Anweisung lautet wörtlich:

> Wenn Sie etwas nicht klar lesen können, sagen Sie das. Raten Sie keine Zahlen, Namen oder Bezeichner.

Über jedes Modell, das wir getestet haben, hinweg ist dies der Punkt, dem am wenigsten Folge geleistet wird. Die meisten Modelle schreiben standardmäßig „None", selbst wenn es sichtbare Gründe zur Unsicherheit gab. Zentrale Erkenntnis von Runde 1 war, dass **Qwen 3.6-35B-A3B das einzige Modell war, das Abschnitt 6 ehrlich nutzte** — es markierte den roten Rand am Passwortfeld als mehrdeutig (könnte Fokus bedeuten, könnte Fehler bedeuten) und vermerkte, dass die Interpretation per DOM gegengeprüft werden sollte.

Nemotron schrieb ebenfalls „Unknowns: None" — obwohl es dieselbe Mehrdeutigkeit des roten Randes zu melden hatte. Qwen 3.6-27B dense ebenso.

Für einen Browser-Agenten ist dies der Punkt, der alles andere entscheidet. Eine falsch klassifizierte Affordanz ist korrigierbar — der Planner hat `get_accessibility_tree`, um gegenzuprüfen, ob etwas wirklich eine Combobox ist. Ein OCR-Fehler ist ebenfalls korrigierbar — `verify_form` liest das DOM, nicht Pixel. Aber **Überconfidence ist nicht korrigierbar.** Wenn sich das Vision-Modell auf „das ist ein Fokus-Indikator, kein Fehler" festlegt und der Planner das als Ground Truth nimmt, handelt man am Ende auf Basis eines halluzinierten Zustands, ohne Signal, dass etwas nicht stimmt. Der „Unknowns"-Abschnitt ist der Notausgang des Planners — ohne ihn wird Modellwahrnehmung zur Ground Truth.

Auch wenn Nemotron günstigere Bild-Tokens UND eine bessere Affordanz-Klassifikation hat, verliert es auf der einen Achse, die ein Browser-Agent am höchsten bewertet. Zwei Siege, eine Niederlage — aber die Niederlage ist strukturell, die Siege sind nice-to-haves.

## Der Nemotron-Nachteil, der die Runde für die meisten Leser entscheidet

**Nemotron Omni 30B ist nur auf Englisch verfügbar.**

WebBrain-Nutzer in Spanisch, Französisch, Türkisch, Chinesisch, Deutsch, Arabisch, Japanisch, Koreanisch, Russisch — alle, die den Agenten auf Seiten in ihrer eigenen Sprache laufen lassen — bekommen von Nemotron unbrauchbare Bildbeschreibungen. Der Seitentext kommt verstümmelt, halb übersetzt oder transliteriert zurück. Die Qwen 3.x-Familie ist von Grund auf mehrsprachig und verarbeitet nicht-englischen Seitentext nativ.

Für einen englischsprachigen Agenten auf englischsprachigen Seiten mit einem kostenpflichtigen Vision-Endpoint ist Nemotrons 17%-Token-Rabatt ein echtes Argument. Für alle anderen ist es keine echte Option, unabhängig davon, wie günstig es pro Bild ist.

## Die vollständige Tabelle

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| Architektur | Dicht, ~2B effektiv | Dicht 31B | Dicht 27B | MoE 35B / ~3B aktiv | MoE 30B / ~3B aktiv, Reasoning |
| Getestete Engine | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| Latenz | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (nach Reasoning-Fix) |
| Prompt-Tokens (Bild) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| E-Mail-Chip-OCR | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Alle 12 sichtbaren Zeichenketten | <span class="lose">5 von 12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 in §2 (E-Mail als Eingabe nach §3 verschoben)</span> |
| Affordanz-Klassifikation (E-Mail-Chip = Dropdown) | <span class="lose">verfehlt</span> | <span class="lose">verfehlt</span> | <span class="lose">verfehlt</span> | <span class="meh">als Klammer vermerkt</span> | <span class="win">explizit <code>Type: dropdown</code></span> |
| Roter Fehlerzustand erkannt | <span class="lose">verfehlt</span> | nur Text | <span class="win">Rahmen + Icon + Text</span> | <span class="win">Rahmen + Icon + Text + Mehrdeutigkeits-Flag</span> | <span class="win">Rahmen + Icon + Text</span> |
| Abgeleiteter semantischer Blocker | <span class="lose">nein</span> | nein | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> |
| Ehrlicher „Unknowns"-Abschnitt | <span class="lose">nein</span> | <span class="lose">nein</span> | <span class="lose">nein</span> | <span class="win">JA — einziges Modell, das es tat</span> | <span class="lose">nein</span> |
| Mehrsprachig | schwach | teilweise | <span class="win">nativ</span> | <span class="win">nativ</span> | <span class="lose">nur Englisch</span> |

## Direktvergleich: Qwen 3.6-35B-A3B vs. Nemotron Omni 30B-A3B

Für die beiden A3B-MoEs, die realistisch um den Platz des dedizierten Vision-Modells konkurrieren:

| Achse | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| OCR-Treue (E-Mail usw.) | Unentschieden | Unentschieden — beide korrekt |
| Zustandsextraktion (roter Rand, Fehler, Fokus) | Unentschieden | Unentschieden |
| Affordanz-Klassifikation (E-Mail-Chip = Dropdown?) | parenthetische Annotation | <span class="win">explizit <code>Type: dropdown</code> in §3 ← Nemotron vorn</span> |
| Kalibrierte Unsicherheit (§6 Unknowns) | <span class="win">✓ meldete Mehrdeutigkeit des roten Randes ← Qwen vorn</span> | ❌ „None" |
| Bild-Token-Kosten | 4374 | <span class="win">3636 (-17%) ← Nemotron vorn</span> |
| Latenz (nach Reasoning-Fix) | <span class="win">5.3s ← Qwen vorn</span> | 12.0s |
| Mehrsprachiger Seitentext | <span class="win">nativ ← Qwen vorn</span> | nur Englisch |

## Urteil für Consumer-Geräte

**Qwen 3.6-35B-A3B bleibt die Wahl**, und Runde 2 macht die Argumentation stärker, nicht schwächer:

- **Er ist schneller.** 5.3s gegen Nemotrons 12s, selbst nach dem Fix von Nemotrons Reasoning-Gate.
- **Er ist schneller als sein eigenes dichtes Geschwistermodell.** Qwen 3.6-27B dense braucht 5.9s — langsamer als das größere 35B-A3B, weil MoE nur ~3B Params pro Token aktiviert. Gleiches VRAM-Segment, wenn beide vergleichbar quantisiert sind, aber das MoE gewinnt bei den Inferenzkosten.
- **Es ist das einzige Modell, das Unsicherheit meldet**, was ein Browser-Agent höher bewertet als alle nice-to-haves von Nemotron.
- **Es ist mehrsprachig.** WebBrain hat Nutzer in Spanisch, Türkisch, Französisch, Chinesisch — Nemotrons Grenze „nur Englisch" schließt es für jeden von ihnen aus, unabhängig davon, wie günstig es pro Bild ist.

Reasoning + visuell + schneller als das dichte 27B + mehrsprachig ist eine bemerkenswerte Kombination in einem einzigen 35B-A3B, das auf Consumer-Hardware passt. Die 5090, auf der wir getestet haben, kann das bequem ausführen; eine 4090 mit der richtigen Quantisierung ebenfalls. Für selbst gehostete Browser-Agent-Vision ist dies das zu schlagende Modell.

### Wo Nemotron trotzdem Sinn ergibt

Wenn all Folgendes auf Sie zutrifft:

- Sie arbeiten ausschließlich auf Englisch mit englischen Seiten.
- Sie bezahlen eine kostenpflichtige Vision-API pro Bild-Token (der 17%-Rabatt taucht tatsächlich auf einer Rechnung auf).
- Sie bereit sind, auf den Notausgang der kalibrierten Unsicherheit zu verzichten.
- Sie Nemotrons Neigung, interaktive Elemente aus §2 nach §3 zu schieben, umgehen können.

Dann ist Nemotron ein echtes Argument. Ansonsten ist es ein interessanter Datenpunkt — kein Standard.

## Wo Gemma 4 landet

Runde 1 war bereits nicht freundlich zu Gemma. Runde 2 ändert das nicht — sowohl Gemma 4-E2B als auch Gemma 4-31B liegen klar hinter jeder Qwen- und Nemotron-Variante bei den Metriken, die für einen Browser-Agenten zählen. Gemmas Hauptvorteil ist die Bild-Token-Zahl von 574 (massiv günstiger als die Spanne von 3636–5570 bei Qwen / Nemotron), aber das OCR verstümmelt weiter Bezeichner (`esokullu` → `esokullullu`, `emreillu` usw.) und Abschnitt 6 ist immer „None". Für einen Browser-Agenten, der auf Basis des Gelesenen handeln muss, ist das kein Kompromiss — das ist ein K.-o.-Kriterium. Gemma eignet sich für eine sehr grobe Erkennung des Seitenzwecks, wenn man keine Präzision bei Namen, IDs oder Dollar-Beträgen braucht. Für einen Agenten, der echtes Ausfüllen von Formularen oder das Handling von Anmeldebildschirmen betreibt, ist keine der beiden Varianten konkurrenzfähig.

## Wie es weitergeht

Wir werden diese Sonde weiterhin gegen neue Modelle laufen lassen, sobald sie auftauchen — mit Fokus auf dem, was auf Consumer-GPUs (8–32 GB VRAM) bei nutzbarer Latenz passt. Die Lücke zwischen Gemma und dem Rest ist inzwischen so groß, dass wir Gemma vermutlich nicht mehr in den Haupttabellen führen werden, außer dort ändert sich Grundlegendes.

Die andere Dimension, die wir festnageln wollen: **Quantisierungs- und Inferenz-Engine-Effekte.** Ein paar Fragen, die wir noch nicht sauber beantwortet haben:

- Erzeugt dasselbe Modell auf llama.cpp vs. vLLM vs. LM Studio dieselbe Qualität der Bildbeschreibung bei derselben Prompt-Token-Zahl? Oder verarbeiten die Engines Bilder unterschiedlich vor und verschieben die Kosten?
- Wie viel von Gemmas `esokullullu`-Versagen liegt am Modell und wie viel an der Quantisierung? Behebt Q8 das? Behebt FP16 das?
- Speziell für Qwen 3.6-35B-A3B: Was ist die kleinste Quantisierung, die sein Verhalten kalibrierter Unsicherheit bewahrt? Ab wann fällt §6 wieder auf „None" zurück?
- Ist NVFP4 auf einer 5090 tatsächlich schneller als int4 AutoRound, oder liegt es in der Praxis gleichauf / dahinter?

Das sind die nächsten Beiträge. Die Sonde bleibt, wo sie ist — klein, reproduzierbar, jedes Mal derselbe Prompt. Wenn Sie eigene Vergleiche anstellen wollen, sind es drei Zeilen:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Methodischer Vorbehalt.</strong> Ein Screenshot ist ein Datenpunkt — derselbe Vorbehalt wie in Runde 1. Unterschiedliche Seiten werden unterschiedliche Schwächen der Modelle zutage fördern. Die Sonde ist der günstigste denkbare Weg, Modelle auf genau den Seiten zu vergleichen, die Ihnen wichtig sind; wenn ein Kandidatenmodell auf einem Google-Anmeldebildschirm besteht, aber auf einem Stripe-Dashboard versagt, ist das wissenswert, bevor man es einbindet. Führen Sie sie auf Ihren eigenen Bildschirmen aus, bevor Sie sich festlegen.
</div>

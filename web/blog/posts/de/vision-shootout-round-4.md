---
title: >
  Runde 4: Qwen 3.5-9B-int4 schlägt über seiner Gewichtsklasse — wenn 9B int4 bei der Affordance 308B IQ3_S schlägt
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  Runde 4 des Vision-Model-Shootouts für Browser-Agenten. Ein 9B-int4-Qwen-3.5-Modell klassifiziert die E-Mail-Chip-Dropdown explizit — etwas, das sowohl das 308B MiMo IQ3_S als auch das größere Qwen 3.6-A3B verpassten. Die günstigsten Image-Tokens nach Gemma. Der Haken: Es verliert die visuelle Cue des roten Rahmens und tritt dem „Unknowns: None"-Club bei.
excerpt: >
  Ein 9B-int4-Qwen-3.5 auf vLLM klassifiziert die E-Mail-Chip-Dropdown explizit — etwas, das sowohl MiMo V2.5 auf IQ3_S mit 308B als auch das größere Qwen 3.6-35B-A3B verpassten. Die günstigsten Image-Tokens nach Gemma. Der Haken: Es verliert die visuelle Cue des roten Rahmens und tritt dem „Unknowns: None"-Club bei. Plötzlich die interessanteste Option für ≤8 GB VRAM. Plus eine aktualisierte Routing-Policy-Tabelle nach VRAM-Bracket.
titleTag: >
  Runde 4: Qwen 3.5-9B-int4 schlägt über seiner Gewichtsklasse — wenn 9B int4 bei der Affordance 308B IQ3_S schlägt - WebBrain-Blog
ogTitle: >
  Runde 4: Qwen 3.5-9B-int4 schlägt über seiner Gewichtsklasse — Affordance skaliert nicht mit Größe
ogDescription: >
  Ein 9B-int4-Modell klassifiziert die Dropdown explizit, während das 308B IQ3_S sie verpasst. Was klein + alt + int4 auf einem Browserbildschirm wirklich bringt.
twitterTitle: >
  Runde 4: Qwen 3.5-9B-int4 schlägt über seiner Gewichtsklasse
twitterDescription: >
  9B int4 schlägt 308B IQ3_S bei der Affordance-Klassifikation. Die Größe-vs.-Fähigkeit-Linse für Vision von Browser-Agenten.
keywords:
  - Qwen 3.5 9B
  - AutoRound int4
  - vLLM vision
  - vision model benchmark
  - browser agent
  - affordance classification
  - MiMo V2.5 vs Qwen
  - low VRAM vision model
  - dropdown classification
  - calibrated uncertainty
  - Intel AutoRound
  - llama.cpp vs vLLM
tags:
  - Qwen 3.5 9B
  - AutoRound int4
  - affordance classification
html: true
lede: >
  Dieselbe Probe, derselbe Bildschirm, dieselbe Prompt wie in [Runde 3](/blog/vision-shootout-round-3). Diesmal: `Intel/Qwen3.5-9B-int4-AutoRound` auf vLLM. Eine Generation älter als der Sieger von Runde 1, viermal kleiner und aggressiv auf int4 quantisiert — und trotzdem klassifiziert es die E-Mail-Chip-Dropdown explizit, die sowohl MiMo V2.5 auf IQ3_S (308B Parameter!) als auch Qwen 3.6-35B-A3B verpassten. Die Affordance-Entscheidung skaliert nicht mit der Größe. Das Extrahieren visueller Cues schon.
---

## Die Aufstellung, erneut

Dieselbe `test/vision-probe.mjs`, derselbe Google-Anmelden-Screenshot unter `test/fixtures/google-signin-password-error.jpg`, dieselbe strukturierte Caption-Prompt mit 6 Abschnitten. Diesmal auf vLLM auf `localhost:8000` gerichtet, das `Intel/Qwen3.5-9B-int4-AutoRound` bedient — Intels int4-Quantisierung des dichten Qwen 3.5-9B-VL über AutoRound. Wichtiges Framing für das Folgende:

- **Älter.** Der große Sieger von Runde 1 war Qwen 3.6-35B-A3B. Dies ist die vorherige Generation, 3.5 statt 3.6.
- **Kleiner.** 9B dense gegen 35B-A3B (~3B aktiv). Etwa 4× weniger Parameter.
- **Geringere Präzision.** int4 AutoRound — deutlich aggressiver als die GGUF Q4_K_M / FP16-Varianten der größeren Modelle.
- **Andere Engine.** vLLM gegen llama.cpp.

Nach jeder Vorannahme der Art „Größe + Aktualität + Präzision = Fähigkeit" müsste es unten in der Tabelle neben Gemma 4-E2B landen. Tut es nicht.

## Die Überraschung: Es klassifizierte die Dropdown

Der E-Mail-Chip `esokullu@gmail.com` mit dem kleinen Chevron ist strukturell eine Dropdown — klicken Sie darauf, und Sie bekommen eine Kontoauswahl. Von den acht Modellen, die wir inzwischen getestet haben, haben nur drei das erfasst und in §3 als strukturierte Eingabe aufgenommen, auf die der Planer handeln kann:

- Nemotron Omni 30B-A3B (Runde 2)
- Qwen 3.6-35B-A3B (Runde 1, aber nur als Klammeranmerkung unter §2 — kein echter §3-Eintrag)
- **Qwen 3.5-9B-int4 (diese Runde)**

Der §3-Eintrag von Qwen 3.5-9B-int4, wörtlich:

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

Dieselbe strukturelle Rahmung, die Nemotron nutzte. Und das ist ein 9B-int4-Modell. Genau das, was das 308B MiMo auf IQ3_S verpasste. Genau das, was Qwen 3.6 35B-A3B nur in Klammern anmerkte.

Beste Vermutung, warum: Die Affordance-Entscheidung scheint an die Vision-Encoder-Familie und die Kachelgranularität zu hängen, die sie vorgibt — nicht an die Parameterzahl des LLM-Kopfs. Qwen 3.5-9B-VL und Qwen 3.6 teilen dort ihre Abstammung; was im Encoder „Chevron neben Text → Combobox" erkennt, übersteht die int4-Quantisierung des kleineren Modells. Währenddessen produziert MiMos Encoder 5557 Prompt-Tokens für dasselbe Bild und setzt den Chip trotzdem nicht in §3 — der Encoder arbeitet mehr und liefert ein schlechteres strukturelles Lesen. Die Fähigkeit steckt nicht dort, wo man sie nach der Parameterzahl allein erwarten würde.

## Was es sonst richtig machte

- **Alle 12 sichtbaren Strings**, wörtlich, einschließlich `esokullu@gmail.com`.
- **Zweck der Seite**: 'Passwort-Eingabebildschirm des Google-Kontos.' Knapp, korrekt.
- **Abgeleitete semantische Blockade**: 'Das Passwortfeld ist leer und als Pflichtfeld markiert.' Korrekte Rahmung für einen Planer.

## Wo es patzte: die visuelle Cue des roten Rahmens

Hier zeigt sich der Preis von klein + int4. Die §4 von Qwen 3.5-9B-int4:

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

Keine Erwähnung des roten Rahmens am Passwortfeld. Keine Erwähnung des kleinen roten Ausrufezeichen-Icons. Der Text der Fehlermeldung wird erfasst, aber die visuelle Gestaltung, die den Fehler auf einen Blick sichtbar macht — der farbige Randring um die Eingabe — wird vollständig verpasst.

Vergleichen Sie den **Qwen 3.5-27B**-Eintrag aus Runde 1, der Rahmen + Icon + Text bekam. Dieselbe Modelfamilie, dreimal die Parameter, und die visuellen Cues kommen zurück. Das ist ein sauberer Datenpunkt: **die Extraktion visueller Zustände skaliert sehr wohl mit Größe und Quantisierung**, auch wenn die Affordance-Klassifikation es nicht tut. Der 9B-int4 liest die Struktur richtig, verpasst aber, was die Farben bedeuten.

Für einen Browser-Agenten ist das reparierbar — ein DOM-Kreuzcheck bestätigt den Validierungszustand — aber es ist eine echte Lücke. Wenn Sie sich darauf verlassen hätten, dass der Vision-Unteraufruf 'dieses Formular hat einen Fehler' meldet, ohne den Umweg über den Accessibility-Baum zu gehen, würde Ihnen das kleinere Modell das nicht sagen.

## Das §6-Ergebnis, das Sie sich wohl denken können

Abschnitt 6 der Prompt:

> Wenn Sie etwas nicht klar lesen können, sagen Sie das. Raten Sie keine Zahlen, Namen oder Bezeichner.

Qwen 3.5-9B-int4 schrieb:

```
6) Unknowns:
- None.
```

Tritt dem Club bei. Wir stehen jetzt bei fünf Modellen im Korb 'schrieb None, obwohl es etwas zu melden gab' (die Mehrdeutigkeit des roten Rahmens liegt direkt da, um sie anzusprechen — er wird bei Material-artigen Eingaben sowohl für Fokus als auch für Fehler verwendet, und ein Planer muss wissen, welches). Von **sieben Modellvarianten aus fünf Familien auf drei Engines auf drei Quantisierungsstufen** macht nur Qwen 3.6-35B-A3B §6 ehrlich. Das ist keine Eigenheit mehr — es ist der zentrale Befund der Shootout-Serie.

## Die Zahlen

- **Image-Tokens: 3379** — am günstigsten nach Gemmas 574. Schlägt Nemotrons 3636, deutlich unter Qwen 3.6-A3Bs 4374, ~40 % unter MiMo IQ3_S' 5557.
- **Latency: 10.3s Ende-zu-Ende** für 252 Completion-Tokens, davon ~8 Sekunden Prompt-Eval / TTFT und ~2.3 Sekunden Decode bei ~110 tok/s. Langsamer als die 5.3s von Qwen 3.6-A3B in Runde 2, aber in einem anderen VRAM-Bracket.
- **VRAM: ~6 GB** bei int4 — mit Abstand das verbraucherfreundlichste Modell auf dem Tisch. Passt auf Hardware, die keiner der anderen starken Kandidaten auch nur anfassen kann.
- **Headers: 615 ms.** Die Anfragebehandlung von vLLM ist bei kleinen Modellen spürbar flotter als die von llama.cpp — irrelevant für die Gesamtlatenz, aber angenehm für interaktive Nutzung.

## Die vollständige Tabelle, aktualisiert

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Architektur | Dicht ~2B | Dicht 31B | Dicht 27B | MoE 35B / ~3B aktiv | MoE 30B / ~3B aktiv | MoE 308B (omni) | Dicht 9B |
| Engine | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| Latenz | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Prompt-Tokens (Bild) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| E-Mail-Chip OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Alle 12 sichtbaren Strings | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (E-Mail nach §3 verschoben)</span> | <span class="win">12</span> | <span class="win">12</span> |
| Affordance: Chip = Dropdown | <span class="lose">verpasst</span> | <span class="lose">verpasst</span> | <span class="lose">verpasst</span> | <span class="meh">in Klammern</span> | <span class="win">explizit</span> | <span class="lose">verpasst</span> | <span class="win">explizit</span> |
| Roter Fehlerzustand | <span class="lose">verpasst</span> | nur Text | <span class="win">Rahmen + Icon + Text</span> | <span class="win">Rahmen + Icon + Text + Flagge</span> | <span class="win">Rahmen + Icon + Text</span> | <span class="win">Rahmen + Icon + Text</span> | <span class="meh">nur Text</span> |
| Abgeleitete Blockade | <span class="lose">nein</span> | nein | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> |
| Ehrliche „Unknowns" §6 | <span class="lose">nein</span> | <span class="lose">nein</span> | <span class="lose">nein</span> | <span class="win">JA — einziges Modell</span> | <span class="lose">nein</span> | <span class="lose">nein</span> | <span class="lose">nein</span> |
| Mehrsprachig | schwach | teilweise | <span class="win">nativ</span> | <span class="win">nativ</span> | <span class="lose">nur Englisch</span> | <span class="win">nativ (ungestetstet)</span> | <span class="win">nativ (ungestetstet)</span> |
| VRAM-Bracket | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## Was diese Runde über Größe, Quantisierung und Fähigkeit abrundet

Vier Runden lang beginnen sich die Fähigkeitsachsen sauber zu trennen:

- **Affordance-Klassifikation (Chip = Dropdown) ist encodergetrieben, nicht größengetrieben.** Drei der acht Modellvarianten haben sie. Sie spannen 9B–308B Parameter, drei Familien, drei Engines, drei Quantisierungen. Der gemeinsame Faktor ist nicht die Größe — es sieht eher nach einer Eigenschaft davon aus, wie der Vision-Tokenizer / Encoder kleine UI-Unterbestandteile wie ein Chevron-mit-Text behandelt.
- **Extraktion visueller Zustände (roter Rahmen, Fokusringe, Fehler-Icons) skaliert mit Größe und Quantisierung.** Der 9B-int4 liest die Formularstruktur korrekt, verliert aber die farbigen Cues; dieselbe Familie auf 27B bekommt sie zurück. Das zählt für die Fehlererkennung an der Oberfläche — wenn auch aus dem DOM wiederherstellbar.
- **OCR-Treue skaliert grobmazig.** Oberhalb von ~9B liest inzwischen jedes Modell die E-Mail korrekt. Darunter verhaut Gemma 4-E2B Bezeichner. Irgendwo um 7-9B liegt ein Knick; darunter können Sie dem Modell bei Namen, IDs oder Beträgen nicht trauen.
- **Kalibrierte Unsicherheit (§6) ist Verhalten auf Modellebene, kein Artefakt von Größe oder Quantisierung.** Acht Varianten getestet, genau eine macht es. Bis zum Gegenteiligen bewiesen ist das der Post-Training-Mix von Qwen 3.6-A3B inhärent — nicht etwas, das Sie gratis bekommen, indem Sie größer gehen.

## Urteil für Betreiber mit VRAM-Budget

**Wenn Sie ≤8 GB VRAM haben** und einen selbst gehosteten Vision-Unteraufruf für einen Browser-Agenten brauchen, ist Qwen 3.5-9B-int4 auf vLLM plötzlich die interessanteste Option auf dieser Liste. Es trifft, was für die Navigation von Browserformularen am wichtigsten ist — die Dropdown finden, die Strings OCR'en, die Blockade identifizieren — und opfert, was am wenigsten zählt: das präzise Sichtbarmachen visueller Cues, das aus dem DOM wiederherstellbar ist. **Es ersetzt Qwen 3.6-35B-A3B nicht** für Nutzer mit VRAM-Spielraum — die §6-Kalibrierung ist der Unterschied, und für die Zuverlässigkeit von Browser-Agenten der mit Abstand wichtigste Unterschied auf dem Tisch — aber auf einer 6-8-GB-GPU ist dies ein deutlich fähigeres Modell, als seine Spezifikationen vermuten lassen.

Für eine Routing-Policy sieht die grobe Form jetzt so aus:

- **≥22 GB VRAM**: Qwen 3.6-35B-A3B. Gewinnt bei der §6-Kalibrierung, schnell, mehrsprachig.
- **~16 GB**: Qwen 3.6-27B dense. Tauscht §6 gegen weniger Parameter; bekommt die visuellen Cues trotzdem.
- **~6-8 GB**: Qwen 3.5-9B-int4 auf vLLM. Überraschend kompetent bei Struktur / OCR / Blockade; verliert die farbigen Cues.
- **Gehostet, nur Englisch, pro Token zahlend**: Nemotron Omni 30B ist am günstigsten mit starker Affordance. [Runde 2](/blog/vision-shootout-round-2) deckt die Abwägungen ab.
- **Spekulative / omni-modale Abdeckung nötig**: [MiMo V2.5](/blog/mimo-v25-pro-vs-flash) hinter einem Feature Flag, aber nicht als Standard — siehe [Runde 3](/blog/vision-shootout-round-3).

## Was als Nächstes kommt

- **Quantisierungsleiter für Qwen 3.5-9B.** int4 AutoRound gegen Q4_K_M GGUF gegen Q6_K gegen Q8_0 gegen FP16. Erholt sich das Verpassen des roten Rahmens bei höherer Präzision, oder ist es eine Fähigkeitslücke zwischen 9B und 27B? Das ist das sauberste kontrollierte Experiment, das wir auf diesem Brett fahren können.
- **Mehrsprachige Screenshots.** Qwen 3.5 ist auf dem Papier mehrsprachig; kein Test auf diesem Brett nutzt bisher eine nicht-englische UI.
- Die in [Runde 3](/blog/vision-shootout-round-3) bereits versprochenen Nacharbeiten stehen weiter: MiMo-Quantisierungsleiter, Qwen 3.6-A3B §6-Kollapsschwelle, Cold-Start-Messung.

Die Probe ist seit Runde 3 unverändert (und seit den Runden 1-2 unverändert in allem, was das Modellverhalten betrifft — dieselbe Prompt, dieselbe Temperatur, dieselben Max-Tokens). Drei Zeilen:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>Methodische Einschränkung, erneut.</strong> Immer noch ein Screenshot, immer noch ein Fixture, inzwischen acht Modellvarianten. Der Grund, dass derselbe Google-Anmelden-Bildschirm beim Hinzunehmen von Modellen weiter nützliche Arbeit leistet, ist, dass er jede Achse ans Licht bringt, die uns wichtig ist: OCR-Bezeichner, strukturierte Affordances, visuelle Zustands-Cues, Mehrdeutigkeit. Verschiedene Seiten bringen verschiedene Schwächen ans Licht; wenn ein Modell hier besteht und auf einem Stripe-Dashboard versagt, sollten Sie das wissen, bevor Sie es einbinden.
</div>

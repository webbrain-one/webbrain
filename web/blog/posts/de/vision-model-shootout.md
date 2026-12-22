---
title: >
  Vier Vision-Modelle, ein Screenshot: Welches lohnt sich lokal für einen Browser-Agenten wirklich?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  Wir haben Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B und Qwen3.6-35B-A3B mit dem exakten Vision-Sub-Call-Prompt von WebBrain auf demselben Browser-Screenshot verglichen. So sehen die Zahlen aus — und warum ein Modell unsere Standardempfehlung geändert hat.
excerpt: >
  Wir schickten dieselbe Google-Anmeldeseite durch Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B und Qwen3.6-35B-A3B, mit exakt dem Systemprompt, den WebBrains Vision-Sub-Call mitliefert. Die Spanne bei OCR-Genauigkeit, Latenz und Token-Kosten ist größer als man erwartet — und ein Modell hat leise unsere Meinung darüber geändert, welche Architektur man wählen sollte.
titleTag: >
  Vier Vision-Modelle, ein Screenshot: Welches lohnt sich lokal für einen Browser-Agenten wirklich? - WebBrain-Blog
ogTitle: >
  Vier Vision-Modelle, ein Screenshot — WebBrain-Benchmark
ogDescription: >
  Gemma 4-E2B vs Gemma 4-31B vs Qwen3.5-27B vs Qwen3.6-35B-A3B auf demselben Browser-Screenshot, derselbe Prompt. OCR, Latenz und Token-Kosten — worauf es für einen Browser-Agenten wirklich ankommt.
twitterTitle: >
  Vier Vision-Modelle, ein Screenshot — WebBrain-Benchmark
twitterDescription: >
  Gemma 4 vs Qwen3.5 vs Qwen3.6-A3B beim Vision-Prompt eines Browser-Agenten.
keywords:
  - vision model benchmark
  - open source browser agent
  - Qwen3.6
  - Gemma 4
  - llama.cpp vision
  - local vision model
  - Qwen3.5 27B
  - browser automation OCR
tags:
  - Qwen 3.6
  - Gemma 4
  - Qwen 3.5 27B
html: true
lede: >
  Wir schickten dieselbe Google-Anmeldeseite durch vier Open-Weight-Vision-Modelle, mit exakt dem Systemprompt, den WebBrains Vision-Sub-Call mitliefert. Die Spanne bei OCR-Genauigkeit, Latenz und Token-Kosten ist größer als man erwartet — und ein Modell hat leise unsere Meinung darüber geändert, welche Architektur man wählen sollte.
---

## Warum das zählt (und was wir tatsächlich messen)

WebBrain läuft vollständig in deinem Browser und unterstützt eine *Split-Provider*-Vision-Konfiguration: dein schneller Planner (GPT-4o-mini, Sonnet, ein lokaler Qwen, was auch immer) erledigt Tool-Calls, und ein separates Vision-Modell liest Screenshots in knappen strukturierten Text ein, der zurück in den Kontext des Planners geführt wird. Das ist günstiger, latenzärmer und — wichtig — erlaubt es dir, Vision lokal auf eigener Hardware zu betreiben, während der Planner auf einem intelligenteren Cloud-Modell bleibt.

Aber es funktioniert nur, wenn das Vision-Modell die Seite tatsächlich *sehen* kann. Für einen Browser-Agenten bedeutet das drei Dinge, nach Wichtigkeit:

1. **Wörtliches OCR** — kann es Button- und Link-Text exakt zitieren? Denn `click({text: "Next"})` feuert nur, wenn das Caption „Next" gesagt hat, nicht „next step" oder „continue button".
2. **Zustandssignale** — erkennt es rote Rahmen, deaktivierte Buttons, Fehlertexte, Modals und CAPTCHAs?
3. **Kalibrierte Unsicherheit** — wenn es etwas nicht klar lesen kann, sagt es das, oder halluziniert es?

Der Systemprompt unseres Vision-Sub-Calls verlangt ein strukturiertes Caption mit 6 Sektionen, das genau diese Punkte abdeckt. Wir haben einen kleinen CLI-Probe gebaut (`test/vision-probe.mjs` im Repo), der denselben Prompt + dasselbe Bild + dieselben Parameter sendet, die die Erweiterung nutzt, damit du Modelle wirklich vergleichbar auf eigenen Screenshots gegeneinander antreten lassen kannst.

<div class="callout">
<strong>Das Testbild.</strong> Googles Passworteingabe-Bildschirm für ein echtes Gmail-Konto, mit leer gelassenem Passwortfeld — deshalb zeigt die Seite den roten Fehlerrahmen, ein Icon, die Meldung <em>"Enter a password"</em> und den Link „Try another way". Ein realistischer, informationsdichter Bildschirm: 12 verschiedene sichtbare Strings, ein fokussiertes Eingabefeld, eine Checkbox, ein Fehlerzustand und ein kleiner E-Mail-Chip mit Dropdown-Andeutung. Leicht ein Caption dazu zu erzeugen, schwer eines, das nichts auslässt oder halluziniert.
</div>

## Die vier Kandidaten

- **Gemma 4-E2B-It** — Googles Modell mit 2B effektiven Parametern, die kleinste sinnvolle Vision-Option.
- **Gemma 4-31B-It** — dieselbe Familie, dichte 31B Parameter, Quantisierung mit hohem Durchsatz.
- **Qwen3.5-27B** — Alibabas dichtes multimodales 27B.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts: 35B gesamt, ~3B aktiviert pro Token.

Alle vier lokal über llama.cpp bereitgestellt, gleiches Endpoint, gleiche Quantisierungsfamilie. Exakt derselbe Prompt, gleiche temperature (0), gleiche max_tokens (800), gleiches `chat_template_kwargs.enable_thinking: false`.

## Ergebnisse

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| Latenz | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| Completion-Tokens | 187 | 183 | 262 | 311 |
| Prompt-Tokens (Bild) | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| OCR des E-Mail-Chips | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">korrekt</span> | <span class="win">korrekt</span> |
| Alle 12 sichtbaren Strings | <span class="lose">5 von 12</span> | <span class="win">12 von 12</span> | <span class="win">12 von 12</span> | <span class="win">12 von 12</span> |
| Roter Fehlerzustand sichtbar | <span class="lose">nein</span> | nur Text | Text + Icon | <span class="win">Rahmen + Icon + Text</span> |
| Semantische Blockade abgeleitet | nein | nein | ja (1) | <span class="win">ja (2)</span> |
| Ehrliche Unknowns-Sektion | nein | nein | nein | <span class="win">ja</span> |

## Was die Zahlen bedeuten

### Gemma 4-E2B ist kein Vision-Modell für diese Aufgabe

Es ist schnell — 1.5 Sekunden — und billig — 574 Prompt-Tokens pro Bild — aber es halluziniert die E-Mail-Adresse (`emreillu@gmail.com` statt `esokullu@gmail.com`), erfindet einen nicht existierenden „I agree"-Button, verfehlt den Großteil des sichtbaren Textes und nennt den Login im Vollbild ein „modal dialog". Das sind keine OCR-Defizite; das sind Planer-vergiftende Fehler. Ein Browser-Agent mit diesem Caption würde über einen Bildschirm argumentieren, den es nicht gibt.

### Gemma 4-31B ist nutzbar, hat aber eine schmale Schwäche

Alle 12 Strings aufgezählt, Feld und Fehler korrekt erkannt, keine erfundenen Labels. Aber es liest den E-Mail-Chip immer wieder falsch — einmal als `ecookullu@gmail.com`, einmal als `esokullullu@gmail.com`. Unterschiedliche Fehler, dieselbe strukturelle Ursache: die kleine Schrift des Chips plus die benachbarte Avatar-Blase plus der Dropdown-Pfeil verwirren offenbar den OCR-Durchlauf, und das Modell markiert die Unsicherheit in Sektion 6 nicht. Für die meisten Action-Aufgaben (Buttons klicken, in Felder tippen) ist das in Ordnung, weil der DOM-basierte `verify_form` ohnehin die Ground Truth ist. Aber wenn der Planner dieses Caption je zurückliest (*"I've signed you in as ecookullu@gmail.com"*) oder damit ein gerade getipptes Feld gegenprüft, hast du ein stilles Korruptionsproblem. Einstiegspreis: nur 574 Bild-Tokens und unter 5 Sekunden.

### Qwen3.5-27B ist solide, wird aber vom eigenen Nachfolger dominiert

Korrekte E-Mail-Adresse, 12 von 12 Strings, korrekte Fehleranalyse, und es leitete sogar ab, dass der *Next*-Button die Übermittlung wahrscheinlich scheitern ließe. Der Kompromiss: 4374 Bild-Tokens (7.6× der Rate von Gemma wegen der Kachelauflösung des Qwen-Vision-Encoders) und 7.9 Sekunden Latenz. Gute Qualität, aber gleich sehen wir, warum du wahrscheinlich die A3B willst.

### Qwen3.6-35B-A3B ist der stille Sieger

Dies ist das Modell, das unsere Meinung geändert hat. Die MoE-Architektur (35B Parameter gesamt, ~3B aktiviert pro Token) liefert:

- **Schneller als das dichte 27B** — 5.3s vs 7.9s — weil der Forward-Pass nur aktive Experts berührt.
- **Bessere Caption-Qualität als das dichte 27B**, nicht schlechter. Es ist das *einzige* Modell in diesem Shootout, das: die Dropdown-Pfeil-Andeutung auf dem E-Mail-Chip bemerkte, die Mehrdeutigkeit des roten Rahmens zwischen „Feld ist fokussiert" und „Feld ist im Fehlerzustand" beschrieb, statt sich auf eine Lesart festzulegen, und Sektion 6 (*Unknowns*) tatsächlich so nutzte, wie unser Prompt es verlangt — um Dinge zu markieren, die es aus Pixels allein nicht verifizieren kann — statt zu konfabulieren und „None" zu behaupten.
- **Dieselben Prompt-Token-Kosten wie das dichte 27B** (4374 Bild-Tokens), weil die Vision-Kodierung vor dem Language-Stack passiert.

Der dritte Punkt ist wichtiger, als er klingt. „Ehrliche Unsicherheit" ist der Punkt in unserem Vision-Prompt, der über alle Modelle, die wir getestet haben, am wenigsten beachtet wurde. Ein Caption zu bekommen, das sagt *„Ob das Passwortfeld gerade fokussiert ist (visuell durch roten Rahmen angezeigt, aber nicht per DOM bestätigt)"* ist genau das, was der Planner will — er kann jetzt entscheiden, das DOM neu zu lesen, statt auf einer Fehlwahrnehmung zu handeln. Jedes andere Modell ignorierte Sektion 6 oder schrieb „None", selbst wenn es sichtbare Gründe zur Unsicherheit gab.

## Die MoE-Lektion für lokale Vision

Wenn du Vision-Modelle nach dichter Parameterzahl ausgesucht hast — „27B ist kleiner als 35B, also billiger zu betreiben" — dann ist dieses Shootout eine Erinnerung, dass MoE diese Faustregel umstürzt. Für ungefähr dasselbe VRAM (4-Bit-Quantisierungen derselben Familie landen für beide bei 18–22 GB) übertrifft die A3B-Variante das dichte 27B auf *jedem* Feld: Latenz, Caption-Qualität und kalibrierte Unsicherheit. Du zahlst 35B Parameter zur Ladezeit und bekommst ~3B-werte Latenz pro Token beim Inferieren.

Browser-Agent-Screenshots schießen häufig — einmal nach jedem Tool-Call, der den Zustand ändert, im `state_change`-Modus von WebBrain — deshalb kumuliert sich die Latenz pro Bild schnell. Fünf Sekunden pro Auto-Screenshot versus acht sind ein bedeutsamer UX-Unterschied über eine Aufgabe mit 10 Schritten.

## Was das in WebBrain ändert

Am Code nichts, aber an der empfohlenen Konfiguration etwas. Wenn du das dedizierte Vision-Modell unter **Settings → Models → Vision** einrichtest:

- **Wenn du das VRAM hast (~20 GB für eine brauchbare Quantisierung):** Qwen3.6-35B-A3B ist die neue Standardempfehlung.
- **Wenn du VRAM-begrenzt oder latenzsensibel bist:** Gemma 4-31B mit 574 Prompt-Tokens pro Bild ist attraktiv, aber du wirst den Wortlaut von Sektion 6 im Prompt wahrscheinlich verschärfen wollen — hochgestuft von *„say so"* zu einem expliziten „wenn ein Text ein Benutzername, eine E-Mail-Adresse, ein Dollarbetrag, ein Datum oder eine ID ist und du bei auch nur einem Zeichen auch nur leicht unsicher bist, liste ihn wörtlich in Unknowns auf und lass ihn aus Sektion 2 heraus" — damit sein Fehlermodus bei Identifier-OCR sich selbst meldet statt zu konfabulieren.
- **Nutze Qwen3.5-27B nicht, außer du kannst die A3B nicht betreiben.** Gleiche Kosten, schlechtere Qualität, langsamer.
- **Gemma 4-E2B ist keine ernsthafte Option** für diese Aufgabe. Nutze es für speculative decoding, nicht für Seitenverständnis.

## Das reproduzieren

Der Probe ist `test/vision-probe.mjs` im Repo. Er sendet denselben Systemprompt, Nutzertext und dieselben Parameter, die die Erweiterung nutzt, an jedes OpenAI-kompatible Endpoint:

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Richte ihn auf deine eigenen Screenshots. Wenn das Caption Button-Text umschreibt, Labels erfindet oder „Unknowns: None" für ein Bild voller kleiner Typografie schreibt, hast du genau das reproduziert, womit der Planner arbeiten würde. Das ist der Test.

<div class="callout">
<strong>Vorbehalt.</strong> Ein Screenshot ist ein Datenpunkt. Die OCR-Schwäche bei E-Mail-Adressen in Gemma könnte glyphenspezifisch sein (der Chip hat kleine kursiv-artige Schrift und eine Avatar-Blase drängt sich daneben). Andere Schwächen tauchen auf anderen Bildschirmen auf. Was übertragbar ist, ist die Methodik — gleicher Prompt, gleiche Params, gleiches Bild. Lass ihn gegen die Seiten laufen, die <em>du</em> tatsächlich vom Agenten bearbeitet haben willst, bevor du dich auf ein Modell festlegst.
</div>

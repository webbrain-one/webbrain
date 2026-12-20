---
title: >
  Runde 3: Xiaomi MiMo V2.5 betritt das Vision-Shootout – und steigt in den „Unknowns: None"-Club auf
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  Eine dritte Runde Vision-Modell-Benchmarking für Browser-Agenten. Xiaomis MiMo-V2.5 – das Modell „looks promising" aus unseren Forschungsnotizen – setzt sich an denselben Probeaufbau mit demselben Google-Anmeldeschirm. Starke OCR, teure Image-Tokens, keine kalibrierte Unsicherheit.
excerpt: >
  Die empirische Fortsetzung der MiMo-Spekulationspost von letzter Woche. Derselbe Probeaufbau, derselbe Google-Anmeldeschirm, derselbe Prompt. MiMo mit IQ3_S liefert OCR und Zustandsextraktion auf Qwen-3.6-Niveau – schreibt aber wie Nemotron und Gemma „Unknowns: None", statt die Mehrdeutigkeit des roten Randes zu markieren. Token-Aufwand gleichauf mit der teuersten Bucket; Latenz in einer anderen Klasse. Plus ein Probe-Upgrade, damit große Reasoning-Modelle nicht mehr über den Headers-Timeout des Standard-fetch stolpern.
titleTag: >
  Runde 3: Xiaomi MiMo V2.5 betritt das Vision-Shootout – und steigt in den „Unknowns: None"-Club auf – WebBrain-Blog
ogTitle: >
  Runde 3: Xiaomi MiMo V2.5 vs. das Vision-Shootout – stürzt das Omni-modal-Flaggschiff Qwen 3.6 vom Thron?
ogDescription: >
  MiMo-V2.5 mit IQ3_S liefert starke OCR und Zustandsextraktion, steigt aber wie Nemotron und Gemma in den 'Unknowns: None'-Club auf. Token-Aufwand gleichauf mit Qwen 27B-dense – der teuersten Bucket. Die Spekulationspost trifft die empirischen Zahlen.
twitterTitle: >
  Runde 3: Xiaomi MiMo V2.5 betritt das Vision-Shootout
twitterDescription: >
  Starke OCR, schwach bei Unsicherheit, teuer bei Tokens. Die empirische Fortsetzung unserer MiMo-Spekulationspost.
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  Vor einer Woche schrieben wir eine [Forschungsnotiz über Xiaomis MiMo V2.5](/blog/mimo-v25-pro-vs-flash), die es als vielversprechenden Kandidaten für WebBrain bezeichnete: multimodal by design, langer Kontext, starke Anbieter-Benchmarks. Dieser Post ist die empirische Fortsetzung: derselbe Probeaufbau wie in [Runde 2](/blog/vision-shootout-round-2), derselbe Google-Anmeldeschirm, derselbe Prompt. Die Spekulation hielt auf den meisten Achsen. Auf der einen Achse, die ein Browser-Agent am höchsten schätzt, stieg MiMo in den falschen Club auf.
---

## Das Setup, noch einmal

Dasselbe `test/vision-probe.mjs` aus dem Repo, derselbe strukturierte Bildunterschriften-Prompt mit 6 Sektionen, den WebBlains Vision-Sub-Call mitbringt, dasselbe Bild (Google-Anmeldung mit fokussiertem Passwortfeld, rotem Fehlerrand und der E-Mail-Chip mit Dropdown-Winkel). MiMo-V2.5 wurde mit **IQ3_S** in `llama.cpp` geladen (`localhost:8080`), 308B Gesamtparameter bei ~3.0 bpw – die kleinste sinnvolle Quantisierung, die auf der getesteten Kiste Platz findet. Ausgeführt mit `chat_template_kwargs.enable_thinking: false` UND `think: false` UND `thinking: false`; MiMo befolgte eines davon und emittierte während des Vision-Aufrufs keine Reasoning-Tokens.

## Umweg: ein Probe-Upgrade

Erster Versuch: `UND_ERR_HEADERS_TIMEOUT`. Nodes `fetch` (undici) wartet höchstens fünf Minuten auf Response-Header und gibt dann auf. Bei einem 308B-IQ3_S-Modell mit multimodalem Prefill kann allein die Prompt-Evaluation darüber hinausschießen – der Server sendet keine Header bis zum ersten generierten Token, und das erste generierte Token kommt erst nach Image-Einbettung plus einiger tausend Prefill-Tokens auf einer Quantisierung, die am Speicherbandbreite-Flaschenhals hängt.

Zwei-Zeilen-Fix: `fetch` zugunsten von direktem `node:http` streichen, das keinen Standard-Headers-Timeout hat. Während wir schon dabei waren, bekam der Probeaufbau außerdem Streaming-Ausgabe (damit man Tokens eintreffen sieht, statt einen festgefahrenen Prozess anzustarren), separate `reasoning_content`-Erfassung (MiMo und die DeepSeek-R1-Familie senden Reasoning-Deltas auf einem eigenen Kanal, getrennt von der sichtbaren Ausgabe) und eine `timings`-Anzeige mit Tokens pro Sekunde für Prompt-Evaluation und Vorhersage, wenn der Server sie liefert. Der Probe im Repo handhabt all das inzwischen automatisch – keine Flags, keine Operation am offenen Herzen.

Genau so etwas hatte der Runde-2-Post als zukünftige Arbeit markiert: *„Wie viel von Verhalten X kommt vom Modell und wie viel von Engine / Quantisierung?"* Der Probe muss über beide ehrlich sein. Ist er, jetzt.

## Was MiMo richtig machte

OCR und Zustandsextraktion landeten im Qwen-3.6-Niveau, und das ist das richtige Niveau zum Landen:

- **Alle 12 sichtbaren Strings**, wörtlich, einschließlich `esokullu@gmail.com` ohne Zeichenabweichung. Dieselbe Treue wie Qwen 3.5/3.6 – messbar besser als Gemmas OCR-Fehler der `esokullullu`-Klasse.
- **Roter Fehlerzustand**: brachte Rand, Ausrufezeichen-Icon und die Meldung "Enter a password" gemeinsam hervor – das komplette visuelle Dreierpaket, nicht nur eines davon.
- **Abgeleitete semantische Blockade**: "password field is empty and showing an error state... requires a password to proceed." Korrekte Rahmung für einen Planer.
- **Seckenzweck**: "Google account password verification page." Eine Zeile, korrekt. Kein blumiger Prosa.

## Wo MiMo in der Tabelle landete

### Image-Token-Aufwand: gleichauf mit der teuersten Bucket

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** – praktisch gleichauf mit Qwen 27B-dense

MiMos Vision-Encoder (ein Patch-Tokenizer abgeleitet von Qwen2.5-VL bei dieser Auflösung) landet in derselben teuren Klammer wie Qwen 27B-dense. ~9.7× Gemmas 574, ~53 % über Nemotron. Wer bei einem Hosted Endpoint pro Image-Token zahlt, für den sind MiMo und die Qwen-dense-Familie die teuersten Optionen auf diesem Brett.

### Latenz: am Quantisierung-Flaschenhals

Mit vollständig kaltem KV-Cache betrug text-only TTFB 93 Sekunden für einen 27-Token-Prompt – das ist die Untergrenze auf dieser Hardware mit 308B bei IQ3_S, und hier spricht das Modell/die Quantisierung, nicht die Engine. Sobald der Prompt gecacht war (`cached_tokens: 5553` von 5557 im Warm-Lauf), lieferte der Vision-Aufruf 209 Completion-Tokens in 61 Sekunden. Kalter-Cache-Vision wurde nicht sauber gemessen, weil der erste Versuch in den Timeout lief; aus Prompt-Evaluation-Rate und Prompt-Größe hochgerechnet, sollte man für kaltes Multimodal irgendwo jenseits von zwei Minuten erwarten – locker lang genug, um den Standard-`fetch`-Headers-Timeout auszulösen, und genau das geschah.

Zum Vergleich: Qwen 3.6-35B-A3B brauchte in Runde 2 auf derselben Hardware 5,3 s end-to-end. MiMo bei IQ3_S spielt in einer anderen Latenzklasse.

### Affordance-Klassifikation: das Dropdown verpasst

Die E-Mail-Chip – `esokullu@gmail.com` mit kleinem Winkel – ist strukturell ein Dropdown. MiMo erfasste den Text in §2 korrekt, klassifizierte die Chip in §3 aber nicht als Eingabe:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Dasselbe Versäumnis wie bei Gemma, Qwen 27B-dense und Qwen 3.6-A3B (das den Winkel nur in Klammern vermerkte). Schlechter als Nemotron, das als bisher einziges Modell explizit `Type: dropdown` in §3 setzte. Für einen Planer, der §3 absucht, um klickbare Eingaben zu finden, ist das der Unterschied zwischen „hier kann ich ein anderes Konto wählen" und „die E-Mail ist nur eine Überschrift" – Nemotrons Rahmung ist die richtige für Browser-Agenten.

### Der „Unknowns: None"-Fehler

Sektion 6 des Prompts lautet wörtlich:

> If you cannot read something clearly, say so. Do not guess numbers, names, or identifiers.

Der rote Rand am Passwortfeld ist echt mehrdeutig: Dieselbe Farbgebung wird bei Material-artigen Komponenten sowohl für Fokus-Ringe als auch für Validierungsfehler verwendet, und der Planer muss wissen, welches von beiden er vor sich hat, bevor er handelt. Die Schlagzeilen-Erkenntnis von Runde 2 war, dass **Qwen 3.6-35B-A3B das einzige Modell war, das diese Mehrdeutigkeit markierte** – es sagte explizit „Rand kann Fokus bedeuten, kann Fehler bedeuten; gegen das DOM kreuzvalidieren".

MiMo schrieb:

```
6) Unknowns: None.
```

Damit steigt MiMo zu Nemotron, Qwen 27B-dense, Gemma 4-E2B und Gemma 4-31B in den Club „schrieb None, obwohl es etwas zu markieren gab" auf. Runde 2 argumentierte, dass dies die Kugel ist, die für einen Browser-Agenten alles andere entscheidet – Affordance-Fehler sind über den Accessibility-Baum reparierbar, OCR-Fehler sind über DOM-Kreuzvalidierung reparierbar, aber Überconfidence ist strukturell unreparierbar. Ohne §6 wird Modellwahrnehmung zur Ground Truth, und Ground Truth enthält, was immer das Modell halluzinierte.

## Die Spekulation, überdacht

Der [Pro-vs-Flash-Post](/blog/mimo-v25-pro-vs-flash) war eine Forschungsnotiz: Anbieter-Benchmarks sahen stark aus, die Omni-modal-Positionierung passte zu WebBlains screenshot-lastiger Schleife, und die Empfehlung lautete, MiMo hinter einer Opt-in-Routing-Flag hinzuzunehmen und die Eval-Harness entscheiden zu lassen. Empirisch:

- **Multimodal by design hielt stand.** OCR und Zustandsextraktion sind real, nicht theoretisch.
- **Long-Context-Behauptungen wurden von diesem Probeaufbau nicht getestet** – es ist ein Einzel-Screenshot-Benchmark, kein Agent-Trace-Replay. Dazu kommen wir noch.
- **Die starke-Benchmark-Position übersetzte sich nicht in kalibrierte Unsicherheit.** MiMo liefert die Sektionen sichtbarer Text und Zustandsextraktion, die mit traditionellen VLM-Benchmarks überlappen. Der ehrliche Unsicherheits-Punkt §6 steht auf keinem Standard-Benchmark, und das sieht man.

Nichts davon schließt MiMo aus – aber die Antwort auf „sollten wir standardmäßig für Browser-Agent-Vision zu ihm routen?" lautet nein, nicht bei IQ3_S, nicht auf der Achse kalibrierter Unsicherheit. Qwen 3.6-35B-A3B schlägt es im gleichen VRAM-Rahmen bei der Metrik, die am meisten zählt.

## Der Quantisierungs-Vorbehalt – derselbe wie in Runde 2, jetzt mit einem Datenpunkt

Runde 2 endete mit einer Frage: *„Speziell für Qwen 3.6-35B-A3B: Was ist die kleinste Quantisierung, die sein Verhalten kalibrierter Unsicherheit bewahrt? Ab welchem Punkt kollabiert §6 zurück auf 'None'?"*

MiMo bei IQ3_S liefert uns einen Schwestern-Datenpunkt: **bei 3.0 bpw auf einem 308B-Modell kollabiert §6.** Wir wissen noch nicht, ob sich Q4_K_M, Q6_K, Q8_0 oder BF16 von MiMo anders verhalten würden. Wir kennen auch die zugehörige Quantisierung-vs-§6-Kurve für kein anderes Modell auf dieser Liste. Der Probeaufbau macht es billig, diese Kurve zu kartieren, sobald wir den Speicher und die Geduld haben, sie zu fahren. Offene Frage, echte Nachfassarbeit.

## Die vollständige Tabelle, aktualisiert

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| Architektur | Dense, ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B aktiv | MoE 30B / ~3B aktiv | MoE 308B (omni) |
| Engine | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| Latenz (warm) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| Kalter TTFB (text-only) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| Prompt-Tokens (Image) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| E-Mail-Chip OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Alle 12 sichtbaren Strings | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (E-Mail nach §3 verschoben)</span> | <span class="win">12</span> |
| Affordance: Chip = Dropdown | <span class="lose">verpasst</span> | <span class="lose">verpasst</span> | <span class="lose">verpasst</span> | <span class="meh">in Klammern</span> | <span class="win">explizit <code>Type: dropdown</code></span> | <span class="lose">verpasst</span> |
| Roter Fehlerzustand | <span class="lose">verpasst</span> | nur Text | <span class="win">Rand + Icon + Text</span> | <span class="win">Rand + Icon + Text + Flag</span> | <span class="win">Rand + Icon + Text</span> | <span class="win">Rand + Icon + Text</span> |
| Abgeleitete Blockade | <span class="lose">nein</span> | nein | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> |
| Ehrliche „Unknowns" §6 | <span class="lose">nein</span> | <span class="lose">nein</span> | <span class="lose">nein</span> | <span class="win">JA – einziges Modell</span> | <span class="lose">nein</span> | <span class="lose">nein</span> |
| Mehrsprachigkeit | schwach | teilweise | <span class="win">nativ</span> | <span class="win">nativ</span> | <span class="lose">nur-Englisch</span> | <span class="win">nativ (hier ungetestet)</span> |

## Urteil

**Qwen 3.6-35B-A3B bleibt die Wahl** für selbst gehostete Browser-Agent-Vision. Die Argumentation aus Runde 2 – am schnellsten, einziges Modell mit kalibrierter Unsicherheit, mehrsprachig, passt auf Consumer-Hardware – übersteht Runde 3 unverändert. MiMo V2.5 bei IQ3_S ist Mittelklasse: grob vergleichbar mit Qwen 27B-dense bei Token-Kosten UND Ausgabequalität, aber in einer viel schwereren Latenzklasse und ohne die Kalibrierung, die die A3B-Variante besonders macht. Es ist ein echtes Modell auf einem Probeaufbau, der härter ist, als seine Trainingsverteilung wahrscheinlich erwartete.

### Wo MiMo trotzdem Sinn ergibt

- Man braucht die Omni-modal-Abdeckung, die MiMo behauptet (Audio + Video + Bild), nicht nur statische Screenshots.
- Man braucht MiMos Long-Context-Reasoning-Verhalten auf Multi-Step-Agent-Traces – dieser Probe ist Single-Shot und kann dazu nichts sagen.
- Man bereit ist, eine höhere Quantisierung (Q4_K_M oder darüber) zu fahren, um herauszufinden, ob die §6-Kalibrierung bei höherer Präzision zurückkehrt. Das wissen wir noch nicht. Der Probe macht das Herausfinden billig.

Für den dedizierten Einzel-Screenshot-Vision-Sub-Call innerhalb einer Browser-Agent-Schleife lautet die Antwort bei IQ3_S: noch nicht. Für die spekulative Routing-Schicht aus dem Pro-vs-Flash-Post – halt sie opt-in, eskaliere bei Unsicherheit zu ihr, aber mach sie nicht zum Standard.

## Was als Nächstes kommt

- **Quantisierungs-Leiter für MiMo.** IQ3_S → Q4_K_M → Q6_K → Q8_0. Kehrt die §6-Kalibrierung an irgendeinem Punkt zurück, oder ist das Modell-Level-Verhalten statt eines Quantisierungs-Artefakts?
- **Dieselbe Leiter für Qwen 3.6-35B-A3B.** Runde 2s offene Frage – bei welchem bpw kollabiert das Verhalten kalibrierter Unsicherheit zurück auf "None"? Die Untergrenze zu kennen, nützt jedem, der das Modell in engere VRAM-Budgets quetschen will.
- **Mehrsprachige Screenshots.** MiMo ist auf dem Papier mehrsprachig; wir haben es nicht auf türkischen, spanischen oder chinesischen Seiten getestet. Runde 2 schloss Nemotron auf dieser Achse aus, ohne dass WebBrain-Nutzer je einen Benchmark sahen; MiMo könnte hier Boden gutmachen.
- **Kaltstart mit sauberer Messung.** Die kalte multimodale Latenz auf dieser Hardware ist eine echte Zahl, die wir veröffentlichen sollten, nicht hochrechnen.

Der Probe bleibt, wo er ist – drei Zeilen, spiegelgleich mit dem echten Sub-Call der Extension:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Methoden-Vorbehalt, noch einmal.</strong> Ein Screenshot, eine Quantisierung, eine Engine. Der Probe ist die billigste mögliche Art, Modelle auf genau den Seiten und Quantisierungen zu vergleichen, die einem wirklich wichtig sind – aber ein einzelner Google-Anmeldeschirm generalisiert nicht auf jeden Browser-Agent-Workflow. Wenn ein Modell hier besteht und auf einem Stripe-Dashboard versagt, ist das wissenswert, bevor man es in die Routing-Richtlinie verdrahtet.
</div>

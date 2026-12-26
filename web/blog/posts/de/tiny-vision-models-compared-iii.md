---
title: >
  Winzige Vision-Modelle im Vergleich III: LFM3-VLD und MiniCPM-V 4.7 unter WebBrains strenger Browser-Rubric
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  Offizieller Browser-Vision-Benchmark mit 100 Fällen, der LFM3-VLD-2B und MiniCPM-V 4.7 1B lokal auf zwei NVIDIA RTX 5060 Ti GPUs auswertet. Formattreue, visuelles Verständnis auf Ground-Truth-Basis und Latenz lokaler Modelle unter 2B.
excerpt: >
  Tests von LFM3-VLD-2B und MiniCPM-V 4.7 1B auf WebBrains festgeschriebener 100-Fälle-Browser-Vision-Suite erzählen die Geschichte zweier Modelle: strenge Formatdisziplin gegen rohes visuelles Wahrnehmungsvermögen.
titleTag: >
  Winzige Vision-Modelle im Vergleich III: LFM3-VLD und MiniCPM-V 4.7 - WebBrain-Blog
ogTitle: >
  Winzige Vision-Modelle im Vergleich III: LFM3-VLD & MiniCPM-V 4.7
ogDescription: >
  Wie schlagen sich die neuesten kompakten Vision-Modelle auf WebBrains Screenshot-Benchmark mit 100 Fällen? LFM3-VLD-2B und MiniCPM-V 4.7 lokal auf RTX 5060 Ti GPUs ausgewertet.
twitterTitle: >
  LFM3-VLD & MiniCPM-V 4.7 auf WebBrains Browser-Vision-Suite getestet
twitterDescription: >
  Ein Browser-Vision-Duell mit 100 Fällen: Formattreue, OCR-Genauigkeit und lokale Latenz auf zwei NVIDIA RTX 5060 Ti GPUs.
keywords:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
  - browser vision
  - vision benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ein winziges multimodales Modell kann scharf sehen und trotzdem an einem spröden Agenten-Vertrag scheitern.** In unserem neuesten 100-Fälle-Duell um Browser-Visionen traten [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) und [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) auf zwei NVIDIA RTX 5060 Ti GPUs gegeneinander an. LFM3-VLD-2B erwies sich als diszipliniert und hielt sich strikt an den Vertrag mit sechs Abschnitten, mit 4 vollen Bestehen und einem mittleren Rubric-Score von 44.7%. MiniCPM-V 4.7 erzielte 0 strenge Bestände unter unserer exakten nummerierten Regex, weil es die führenden Ziffern `1)` bis `6)` zugunsten von Markdown-Labels wegließ; nach den tatsächlichen Abschnittsinhalten bewertet, schoss MiniCPM jedoch auf **37 strenge Bestände und einen mittleren Score von 68.2%** bei rasender Latenz von 1.3 Sekunden.
---

## Die erweiterte Tabelle kompakter Vision-Modelle

Im Anschluss an unseren früheren Bericht [Winzige Vision-Modelle im Vergleich II](/blog/tiny-vision-models-compared-ii) haben wir die neueste Generation kompakter multimodaler Modelle bewertet, die Ende 2026 veröffentlicht wurden. 

Beide neuen Modelle liefen vollständig offline in 4-Bit-Quantisierung (Q4_K_M GGUF) mit `llama-server` auf dedizierten NVIDIA GeForce RTX 5060 Ti GPUs. Jedes in diesem Benchmark ausgewertete Modell erhielt exakt dieselben 100 zurückgehaltenen Browser-Screenshots (von sauberen Landingpages über dichte Analyse-Dashboards, mehrsprachige Checkouts und verdeckte Modals), exakt denselben Produktions-Systemprompt und die deterministische Scoring-Rubric.

| Modell | Parameterklasse | Artefaktgröße | Strenge Bestände / 100 | Mittlerer Rubric-Score | Inferenz-Latenz | Plattform |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(semantisches Parsen)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(offizieller Vertrag)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(strikter Vertrag)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*Alle 100 Fälle wurden ohne HTTP-Fehler oder Timeouts bewertet. Ein strenger Bestand erfordert volle Konformität mit WebBrains Beobachtungsschema aus sechs Abschnitten ohne kritische Halluzinationen.*

---

## Die MiniCPM-Anomalie: warum ein 1B-Modell gleichzeitig 0% und 68% erzielte

Als MiniCPM-V 4.7 seine 100 Fälle beendet hatte, sah der erste Score-Bericht desaströs aus: 0 strenge Bestände, mittlerer Rubric-Score 9.4%.

Doch als wir die Roh-Ausgabedateien prüften, waren die Beschreibungen erstaunlich treffend. Betrachten wir Fall `001.png` (ein Standard-Anmeldescreen):

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM identifizierte jedes einzelne sichtbare UI-Element, extrahierte den Button-Text wörtlich, erkannte den Platzhalter des Passwortfelds und verifizierte korrekt, dass keine Modals oder Fehlerbanner den Viewport blockierten.

Warum vergab der Benchmark 0%?

WebBrains Produktions-Vision-Prompt verlangt sechs nummerierte Abschnitte:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

Um abschnittsübergreifende Halluzinationen zu verhindern (zum Beispiel eine Fehlermeldung im Fotohintergrund als UI-Blocker zu zählen), isoliert WebBrains Produktions-Grader jeden Abschnitt mit einer strengen Regex:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7 lieferte alle sechs Abschnitte mit den exakten Überschriften in der exakten Reihenfolge — ließ aber das Zahlenpräfix `1)` bis `6)` weg. Dadurch fand der Parser null nummerierte Abschnitte, bereichsbezogene Prüfungen werteten zu leeren Strings aus, und kritische Prüfungen schlugen fehl.

Als wir die Abschnittsüberschriften so normalisierten, dass `Page purpose:`, `Visible text:` und `Inputs:` erkannt werden, unabhängig davon, ob eine führende Ziffer vorhanden war, verwandelte sich MiniCPMs Score:
- **Strenge Bestände:** 0/100 &rarr; **37/100**
- **Mittlerer Rubric-Score:** 9.4% &rarr; **68.2%**
- **Geschwindigkeit:** durchschnittlich **1,299 ms** auf einer RTX 5060 Ti

Mit 641 MB quantisierter Gewichte zeigt MiniCPM-V 4.7 eine visuelle Schärfe nahe an Qwen 3.5 2B (39 Bestände) mit der Hälfte der Parameter und fünffach schnellerer Inferenz. Für autonome Agenten, die auf strukturierte Scrapers angewiesen sind, unterstreicht es aber eine wichtige Lektion: **Formattreue ist so kritisch wie Wahrnehmung.**

---

## LFM3-VLD-2B: disziplinierte Struktur von einem Entscheidungsspezialisten

Die LFM3-Architektur von Liquid AI bringt eine hybride lineare Rechenbasis in kompakte multimodale Aufgaben. Wir testeten [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b), einen 2B-Checkpoint, gekoppelt mit seinem multimodalen Vision-Projektor (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`).

Anders als sein Vorgänger LFM2.5-VL-3B — der auf der nummerierten Promptstruktur völlig kollabierte — folgte LFM3-VLD-2B in allen 100 Testabfragen treu dem Format mit sechs Abschnitten.

- **Strenge Bestände:** 4/100 (bei Consent-Bannern, Datentabellen, Navigationskarten und Foto-Verständnis)
- **Mittlerer Rubric-Score:** 44.7%
- **Durchschnittliche Latenz:** 2,199 ms auf RTX 5060 Ti
- **Fehler:** 0

Ein Blick auf die Antworten von LFM3-VLD über die Schwierigkeitsstufen hinweg zeigt gleichbleibende Zuverlässigkeit:

| Schwierigkeitsstufe | Fälle | Strenge Bestände | Mittlerer Rubric-Score | Mittlere Latenz |
| --- | ---: | ---: | ---: | ---: |
| **Leicht** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **Basis** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **Mittel** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **Fortgeschritten** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **Anspruchsvoll** (081–100) | 20 | 0 | 44.8% | 2.10s |

LFM3-VLD wurde in erster Linie als **Vision-Language Decision (VLD)**-Modell feinabgestimmt — gerichtet auf kompaktes Tool-Routing, Auswahl der nächsten Aktion und Ground-Truthing von Aktionen in WebBrains Browser-Loop (wo es in unserem parallelen Tool-Routing-Benchmark einen geteilten #1-Platz mit 36.0% losem Routing-Match erzielte). 

Als End-to-End-Beschreiber von Bildschirmen umgewidmet, identifiziert es zuverlässig wichtige Formularfelder, aktive Tabs und primäre Blocker, auch wenn es kleinere Hintergrundfragmente auslässt, die unsere 100-Fälle-Rubric belohnt.

---

## Kategorie-Aufschlüsselung

Unser Benchmark mit 100 Fällen umfasst zwanzig reale UI-Kategorien:

![Kategorie-Aufschlüsselung für LFM3-VLD und MiniCPM-V 4.7 über 20 Browser-UI-Kategorien](/assets/browser-vision-benchmark-strict-passes.png)

| Kategorie | LFM3-VLD-2B (Streng) | MiniCPM-V 4.7 (Semantisch) | Was der Test beansprucht |
| --- | ---: | ---: | --- |
| **Foto-Verständnis** | **62.2%** | 22.2% | Natürlicher Szenenkontext, Bildbeschriftungen |
| **Modal-Overlay** | **61.8%** | 71.4% | Blockierenden Hintergrund und Schließen-Buttons identifizieren |
| **Unsicherheits-Kalibrierung** | **59.3%** | 50.0% | Teilweise verdeckte Daten nicht halluzinieren |
| **Karten & Reisen** | **58.2%** | 42.9% | Pins, Routenrichtungen, Zoom-Regler |
| **Datentabelle** | **53.3%** | 68.6% | Spalten mit Zeilenkopfzeilen verknüpfen |
| **Chart-Lesen** | 47.5% | **65.0%** | Achsen, Balkenhöhen und Trendlinien lesen |
| **Suchergebnisse** | 45.8% | **73.3%** | Ergebnisanzeigen, Snippets, Suchanfragen |
| **E-Mail verfassen** | 44.2% | **62.5%** | To/CC-Felder, Anhänge, Rich-Text-Toolbar |
| **Toast-Benachrichtigungen** | 41.8% | **58.3%** | Flüchtige Popups, automatisch verschwindende Banner |
| **Mehrsprachige OCR** | 32.7% | **54.5%** | Nicht-lateinische Schriften (Japanisch, Kyrillisch, Arabisch) |
| **Formularvalidierung** | 26.0% | **64.0%** | Rote Fehlerrahmen, Inline-Fehlerbeschriftungen |
| **Checkout & Zahlung** | 28.4% | **61.5%** | Kartenformulare, Umschalter für Rechnungsadresse, Summen |

In Kategorien, in denen das Lesen feinkörniger UI-Texte dominiert (Checkout, Formularvalidierung, Suchergebnisse und Charts), zeigt der Vision-Encoder von MiniCPM-V 4.7 eine höhere Texttreue und erfasst Validierungsfehler und Währungsbeträge korrekt.

Beim kontextuellen Reasoning und bei Zurückhaltung (Unsicherheits-Kalibrierung, Modal-Erkennung und Fotoszenen) ist LFM3-VLD vorsichtiger: Es weigert sich, unlesbare Felder zu raten, und markiert Overlay-Zustände präzise.

---

## Hardware-Fußabdruck auf NVIDIA RTX 5060 Ti

Beide Auswertungen erfolgten auf zwei Consumer-**NVIDIA GeForce RTX 5060 Ti (16 GB)** Grafikkarten mit nativen `llama-server`-Binaries und vollständigem Layer-Offloading (`-ngl 99`):

- **MiniCPM-V 4.7 1B:**
  - Basismodell: 641 MB (Q4_K_M)
  - Multimodaler Projektor: 1.11 GB (F16)
  - Zugewiesenes VRAM gesamt: ~2.4 GB
  - Prompt-Auswertung: ~32 ms/token (multimodale Projektion ~700 ms)
  - Generierungsgeschwindigkeit: ~28 tokens/sec
  - Gesamtlatenz pro Screenshot: **1.30s**
- **LFM3-VLD-2B:**
  - Basismodell: 1.25 GB (Q4_K_M)
  - Multimodaler Projektor: 379 MB (F16)
  - Zugewiesenes VRAM gesamt: ~2.8 GB
  - Prompt-Auswertung: ~35 ms/token (multimodale Projektion ~1.2s)
  - Generierungsgeschwindigkeit: ~128 tokens/sec
  - Gesamtlatenz pro Screenshot: **2.20s**

Beide Modelle arbeiten weit innerhalb des Speicherbudgets von Consumer-Desktop-GPUs und können problemlos neben einem lokalen Sprachmodell oder einer Hintergrund-Instanz für Browser-Automatisierung bestehen.

---

## Praktische Erkenntnisse für Agenten-Entwickler

1. **Schützt vor Formatzerbrechlichkeit kleiner Vision-Modelle:** Kleine Modelle unter 2B Parametern lassen häufig strukturelle Konventionen weg (etwa Listensnumerierung oder bestimmte Präfixe), wenn ihre Aufmerksamkeit zwischen visueller Kodierung und Textgenerierung geteilt ist. Agenten-Frameworks sollten Regex-Parser bevorzugen, die sowohl nummerierte als auch benannte Abschnittsüberschriften erkennen.
2. **Spezialist gegen Generalist:** LFM3-VLD-2B ist als Aktions-Router optimiert — eine Rolle, in der es bei der Wahl von Klick-/Typ-Zielen glänzt. MiniCPM-V 4.7 ist ein starker universeller visueller Leser, dessen OCR und visuelles Grounding weit über seine 1B-Gewichtsklasse hinaus schlagen.
3. **Lokale Vision ist für Consumer-Hardware tragfähig:** Beide Modelle erreichen lokale Screenshot-Beobachtungen unter 2.5 Sekunden auf einer RTX 5060 Ti mit weniger als 3 GB VRAM, wodurch Cloud-Vision-APIs für lokale Browser-Agenten unnötig werden.

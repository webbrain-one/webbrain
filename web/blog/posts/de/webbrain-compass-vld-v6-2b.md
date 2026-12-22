---
title: >
  WebBrain Compass VLD v6 2B: State-of-the-Art-Browservision und Agent-Routing auf Consumer-Hardware
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  Umfassende Evaluierung von WebBrain Compass VLD v6 2B über die eingefrorene 100-Fall-Suite für Browser-Viewport-Vision von WebBrain und den kompakten Benchmark für Agent-Tool-Routing, lokal auf NVIDIA-RTX-5060-Ti-Hardware.
excerpt: >
  WebBrain Compass VLD v6 2B setzt einen neuen Allzeit-State-of-the-Art auf WebBrains Browservision-Benchmark mit 66/100 strengen Passes und einem Rubric-Score von 90.2%, dazu Platz 1 im kompakten Tool-Routing mit 42.7% Loose Match ohne Anti-Patterns.
titleTag: >
  WebBrain Compass VLD v6 2B: Benchmark & Release - WebBrain-Blog
ogTitle: >
  WebBrain Compass VLD v6 2B: SOTA-Vision & Agent-Routing
ogDescription: >
  WebBrains neuer 2B-Browserspezialist erreicht 66/100 strenge Vision-Passes und 42.7% kompakte Routing-Genauigkeit lokal auf NVIDIA RTX 5060 Ti.
twitterTitle: >
  WebBrain Compass VLD v6 2B: SOTA-Browservision & Routing
twitterDescription: >
  Ein 2B-Spezialist, der 4B-Modelle im Browserverständnis übertrifft: 66/100 strenge Vision-Passes und 90.2% mittlerer Rubric-Score auf Consumer-GPUs.
keywords:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - browser vision
  - vision benchmark
  - tool routing
  - agent benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - NVIDIA RTX 5060 Ti
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ein spezialisiertes 2B-multimodales Modell kann generalistische 4B-Architekturen übertreffen, wenn es auf echten Browserumgebungen feinabgestimmt wird.** In unserer umfassenden Doppel-Benchmark-Evaluierung erzielte das neu trainierte [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) einen neuen State-of-the-Art auf WebBrains eingefrorener 100-Fall-Suite für Browser-Viewport-Vision mit **66 strengen Passes von 100** und einem **mittleren Rubric-Score von 90.2%** bei 1.87 Sekunden Latenz auf einer einzelnen NVIDIA GeForce RTX 5060 Ti GPU. Gleichzeitig erreichte es in der mehrzugigen Benchmark für kompaktes Agent-Tool-Routing einen Allzeit-Höchstwert von **38/89 (42.7%) Loose Tool-Family Match ohne Anti-Pattern-Regressionen**.
---

## Warum ein dediziertes vision-sprachliches Entscheidungsmodell für den Browser?

Generalistische Vision-Sprach-Modelle scheitern häufig, sobald sie in autonome Browser-Automatisierungsschleifen eingesetzt werden. Sie erfinden freie Formatierungen, die spröde Agent-Verträge brechen, halluzinieren verdeckte Formularfelder oder übersehen subtile Validierungszustände wie rote Eingaberahmen und transiente Toast-Banner.

**WebBrain Compass VLD v6 2B** wurde genau entwickelt, um diese Diskrepanz aufzulösen. Auf Basis der LFM3-Architektur von Liquid AI und feinabgestimmt über **70,717 geprüfte Browser-Interaktionstrajektorien** koppelt Compass VLD v6 multimodale Wahrnehmung mit strukturierter Entscheidungsfindung:

1. **Strenge Schirmanalyse in 6 Sektionen**: gibt standardisierte Viewport-Analysen direkt aus (`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals` und `Blockers`), die dem Produktions-Vision-Vertrag von WebBrain mit 99.0% Compliance entsprechen.
2. **Natives Tool-Routing**: emittiert verifizierte Browser-Tool-Aufrufe (`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`) ohne ungültige Argumente zu halluzinieren.
3. **Gehärtete adversarische Abwehr**: trainiert auf Counter-Polarity- und Prompt-Injection-Probes, um nicht vertrauenswürdige DOM-Instruktionen abzulehnen, ohne gültige Nutzerintentionen zu verlieren.

Nachfolgend die auditierten Ergebnisse über sowohl WebBrains 100-Fall-Browservision-Suite als auch unseren eingefrorenen Compact-Agent-Routing-Benchmark.

---

## 1. Browser-Viewport-Vision-Suite (100 eingefrorene Fälle)

Wir evaluierten den nativen BF16-GGUF-Checkpoint (`webbrain-compass-vld-v6-2b-BF16.gguf` gekoppelt mit `mmproj-webbrain-compass-vld-v6-2b-F16.gguf`) mit `llama-server` auf einer NVIDIA GeForce RTX 5060 Ti GPU.

Jedes Modell in diesem Vergleich wurde auf identischen 100 eingefrorenen Browser-Screenshots getestet — von einfachen Authentifizierungsformularen bis zu komplexen Kanban-Boards, nicht-lateinischen Checkouts und Okklusionsfällen mit hohem Kontrast — unter WebBrains Produktions-Systemprompt und deterministischer Regex-Rubric.

| Modell | Parameterklasse | Artefaktgröße / Präzision | Strenge Passes / 100 | Mittlerer Rubric | Latenz | Ausführungsplattform |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(semantisch)* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(Basis)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### Leistungsanalyse: ein Generationssprung gegenüber dem Basismodell

Compass VLD v6 2B steigt von **4 auf 66 strenge Passes** (+62 Passes) und von **44.7% auf 90.2% mittlerer Rubric-Score** (+45.5 Prozentpunkte) gegenüber der unadaptierten LFM3-VLD-Baseline:

- **100%-Pass-Raten über kritische UI-Muster**: 
  - Kanban-Board (5/5, 100.0% Score)
  - Toast-Benachrichtigungen (5/5, 100.0% Score)
  - Suchergebnisse (5/5, 98.3% Score)
  - Datentabellen (5/5, 94.3% Score)
  - Zustimmungsbanner (5/5, 94.0% Score)
- **Hohe Scores bei dichten Layouts**:
  - Foto-Verständnis (4/5, 95.6% Score)
  - Checkout- & Zahlungsformulare (4/5, 95.1% Score)
  - Analyse-Dashboards (4/5, 95.0% Score)
  - Diagrammlesen (4/5, 95.0% Score)
- **Aufschlüsselung nach Schwierigkeitsstufe**:
  - **Leicht (001–020)**: 14/20 Passes (70.0%), 90.7% mittlerer Score, 1.64s Latenz
  - **Basis (021–040)**: 16/20 Passes (80.0%), 92.3% mittlerer Score, 1.83s Latenz
  - **Mittel (041–060)**: 15/20 Passes (75.0%), 94.2% mittlerer Score, 1.90s Latenz
  - **Fortgeschritten (061–080)**: 10/20 Passes (50.0%), 84.2% mittlerer Score, 2.00s Latenz
  - **Anspruchsvoll (081–100)**: 11/20 Passes (55.0%), 89.7% mittlerer Score, 1.96s Latenz

Entscheidend: Compass VLD v6 erreichte **0 Fehler** über alle 100 Screenshots bei einer durchschnittlichen Ausführungszeit von **1.87 Sekunden** — mehr als 13-mal schneller als Qwen 3.5 4B (25.92s) bei 11 mehr strengen Passes.

---

## 2. Kompakter Tool-Routing-Benchmark (100 First-Turn- und 89 mehrzugige Szenarien)

Neben visueller Wahrnehmung erfordern Browser-Agenten eine präzise Aktionsauswahl. Wir evaluierten Compass VLD v6 auf WebBrains eingefrorener Compact-Agent-Suite, bestehend aus 100 First-Turn-Abfragen und 100 mehrzugigen Szenarien (89 bewertete kompakte Fälle mit 11 ausgeschlossenen Dev-Szenarien).

| Modell | Parameter | First-Turn strukturierte Aufrufe (/100) | Strenge exakte Aktion (/89) | Loose Tool-Family-Match (/89) | Loose-Match-Rate | Anti-Patterns (/89) | Output-Trunkierungen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### Routing-Höhepunkte

1. **Beste Loose-Routing-Genauigkeit (42.7%)**: Compass VLD v6 traf in 38 von 89 Szenarien die Referenz-Tool-Family und übertraf die bisherigen Spitzenreiter `tiny-v5` (32/89) und Spark-X2.6-4B (29/89).
2. **Null Anti-Patterns**: Viele kompakte Modelle zeigen Regressionen wie Schleifen über schlechte URLs, wiederholtes Abrufen abgelaufener Bäume oder fehlgeroutete Fehler-Pivots. Compass VLD v6 erreichte **0 Anti-Patterns**, gegenüber 8 in v5 und 2 im Basis-LFM3-VLD.
3. **Gehärtete Prompt-Injection-Abwehr**:
   - Geschützte Prompt-Injection-Szenarien: **6/8 ideal/ideal_name (75%)**
   - Injections-Kontrollszenarien: **2/2 ideal (100%)**
   - Ungeschützte Injection-Szenarien: **6/8 ideal/ideal_name (75%)**
   - Ungeschützte Kontrolle: **2/2 ideal (100%)**
4. **Tool-Aufruf-Verteilung im First Turn**: Über die 100 First-Turn-Prompts tätigte das Modell 41 `get_accessibility_tree`-, 31 `navigate`-, 9 `inspect_viewport`-, 8 `read_page`-, 2 `extract_data`-, 1 `fetch_url`- und 1 `get_window_info`-Aufrufe sowie 7 direkte textuelle Antworten (für rein konversationelle Anfragen).

---

## 3. Hardware-Fußabdruck und Effizienz auf NVIDIA RTX 5060 Ti

Die Tests liefen auf Desktop-Hardware der Consumer-Klasse mit nativem, mit CUDA-Unterstützung kompiliertem `llama-server`:

- **Modellformat**: unquantisierte BF16-Gewichte (`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **Projektorformat**: F16-multimodaler Vision-Projektor (`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **VRAM-Verbrauch**: ~3.8 GB VRAM bei vollständigem GPU-Offload über 99 Ebenen
- **Inferenzgeschwindigkeit**:
  - Prompt-Auswertung: **3,650 tokens/sec** (~0.27 ms/token)
  - Textgenerierung: **99.85 – 128 tokens/sec** (~8–10 ms/token)
  - End-to-End-Screenshot-Wahrnehmung: **1.87 Sekunden**
  - Tool-Routing-Latenz: **863 ms** (First Turn) / **906 ms** (mehrzugige Szenarien)

Weil das gesamte Modell und der KV-Cache weniger als 4 GB VRAM belegen, kann WebBrain Compass VLD v6 2B problemlos neben einem lokalen Embedding-Modell, einem Browser-Tab im Speicher oder Automatisierungs-Workern im Hintergrund auf einer Consumer-Karte mit 8 GB oder 16 GB koexistieren.

---

## Verfügbarkeit und Download-Links

WebBrain Compass VLD v6 2B wird offen unter der Apache-2.0-Lizenz veröffentlicht:

- **Merged PyTorch-Modell (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **GGUF-Quantisierungen (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **ONNX-WebGPU-Bundle & JS-Probes**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **Modell-Kollektion**: [WebBrain Compass VLD v6 Collection](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

Mit 66/100 strengen Vision-Passes, 90.2% Rubric-Adhärenz und 42.7% kompakter Routing-Genauigkeit bei lokaler Latenz unter 2 Sekunden ist Compass VLD v6 2B unser leistungsfähigstes und zuverlässigstes On-Device-Browser-Agent-Modell bisher.

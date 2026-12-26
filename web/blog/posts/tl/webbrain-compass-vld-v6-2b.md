---
title: >
  WebBrain Compass VLD v6 2B: Pinakamataas na Antas ng Browser Vision at Agent Routing sa Consumer Hardware
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  Komprehensibong pagsusuri ng WebBrain Compass VLD v6 2B sa nakafreeze na 100-case browser viewport vision suite ng WebBrain at sa compact agent tool routing benchmark, na pinatakbo nang lokal sa NVIDIA RTX 5060 Ti hardware.
excerpt: >
  Itinatag ng WebBrain Compass VLD v6 2B ang bagong pinakamataas na antas sa browser vision benchmark ng WebBrain sa 66/100 mahigpit na pagpasa at 90.2% rubric score, kasama ang #1 compact tool routing sa 42.7% loose match na walang anti-pattern.
titleTag: >
  WebBrain Compass VLD v6 2B: Benchmark at Paglabas - WebBrain Blog
ogTitle: >
  WebBrain Compass VLD v6 2B: SOTA Vision at Agent Routing
ogDescription: >
  Ang bagong 2B browser specialist ng WebBrain ay nakamit ang 66/100 mahigpit na vision passes at 42.7% compact routing accuracy nang lokal sa NVIDIA RTX 5060 Ti.
twitterTitle: >
  WebBrain Compass VLD v6 2B: SOTA Browser Vision at Routing
twitterDescription: >
  Isang 2B specialist na lumampas sa 4B models sa browser comprehension: 66/100 mahigpit na vision passes at 90.2% mean rubric score sa consumer GPUs.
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
  **Ang isang espesyalisadong 2B multimodal model ay maaaring lumampas sa mga general-purpose 4B architecture kapag fine-tuned sa aktwal na browser environment.** Sa aming komprehensibong dual-benchmark evaluation, ang bagong sinanong [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) ay nagtakda ng bagong state-of-the-art sa nakafreeze na 100-case browser viewport vision suite ng WebBrain sa **66 mahigpit na pagpasa sa 100** at **90.2% mean rubric score** sa 1.87-segundong latency sa isang NVIDIA GeForce RTX 5060 Ti GPU. Sabay, sa multi-turn compact agent tool routing benchmark, nakamit nito ang pinakamataas na **38/89 (42.7%) loose tool-family match rate na walang anti-pattern regressions**.
---

## Bakit isang nakalaang browser vision-language decision model?

Madalas natitibag ang mga general-purpose vision-language model kapag ilagay sa awtonomong browser automation loop. Gumagawa sila ng freeform formatting na pumipiga sa mabasag na agent contract, nag-hahallucinate ng nakatakip na form field, o hindi napapansin ang banayad na validation state tulad ng pulang input border at pansamantalang toast banner.

**WebBrain Compass VLD v6 2B** ay dinisenyo nang espesipiko upang malutas ang hindi pagkakatugma na ito. Itinatag sa LFM3 architecture ng Liquid AI at fine-tuned sa **70,717 sinuri na browser interaction trajectory**, pinagsasama ng Compass VLD v6 ang multimodal perception at istrukturadong paggawa ng desisyon:

1. **Mahigpit na 6-Section Screen Parsing**: Direktang naglalabas ng pamantayang viewport analyses (`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals`, at `Blockers`) na tumutugma sa production vision contract ng WebBrain sa 99.0% compliance.
2. **Native Tool Routing**: Naglalabas ng beripikadong browser tool call (`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`) nang hindi nag-hahallucinate ng invalid na argumento.
3. **Pinatibay na Adversarial Defense**: Sinanong sa counter-polarity at prompt injection probe upang tanggilan ang hindi pinagkakatiwalaang DOM instruction nang hindi binabawasan ang wastong user intent.

Narito ang mga na-audit na resulta sa parehong 100-case browser vision suite ng WebBrain at sa aming nakafreeze na Compact agent routing benchmark.

---

## 1. Browser viewport vision suite (100 nakafreeze na kaso)

Sinuri namin ang native BF16 GGUF checkpoint (`webbrain-compass-vld-v6-2b-BF16.gguf` na kasama ang `mmproj-webbrain-compass-vld-v6-2b-F16.gguf`) gamit ang `llama-server` sa isang NVIDIA GeForce RTX 5060 Ti GPU.

Ang bawat model sa paghahambing na ito ay sinusuri sa parehong nakafreeze na 100 browser screenshot—mula sa simpleng authentication form hanggang sa malalim na Kanban board, non-Latin checkout, at mataas na contrast na occlusion case—sa ilalim ng production system prompt ng WebBrain at deterministic regex rubric.

| Model | Uri ng parameter | Laki / katumpakan ng artifact | Mahigpit na pagpasa / 100 | Mean rubric | Latency | Platform ng pagpapatupad |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(semantiko)* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(base)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### Pagsusuri ng performance: henerasyunal na tuktok kumpara sa base model

Gumalaw ang Compass VLD v6 2B mula **4 hanggang 66 mahigpit na pagpasa** (+62 pagpasa) at mula **44.7% hanggang 90.2% mean rubric score** (+45.5 percentage point) kumpara sa hindi na-angkop na LFM3-VLD baseline:

- **100% pass rate sa mga mahahalagang UI pattern**: 
  - Mga Kanban Board (5/5, 100.0% score)
  - Mga Toast Notification (5/5, 100.0% score)
  - Mga Resulta ng Paghahanap (5/5, 98.3% score)
  - Mga Data Table (5/5, 94.3% score)
  - Mga Consent Banner (5/5, 94.0% score)
- **Mataas na puntos sa makapal na layout**:
  - Pag-unawa sa Litrato (4/5, 95.6% score)
  - Mga Checkout at Payment Form (4/5, 95.1% score)
  - Mga Analytics Dashboard (4/5, 95.0% score)
  - Pagbasa ng Tsart (4/5, 95.0% score)
- **Breakdown ng antas ng hirap**:
  - **Madali (001–020)**: 14/20 pagpasa (70.0%), 90.7% mean score, 1.64s latency
  - **Basiko (021–040)**: 16/20 pagpasa (80.0%), 92.3% mean score, 1.83s latency
  - **Katamtaman (041–060)**: 15/20 pagpasa (75.0%), 94.2% mean score, 1.90s latency
  - **Sinulong (061–080)**: 10/20 pagpasa (50.0%), 84.2% mean score, 2.00s latency
  - **Masalimuot (081–100)**: 11/20 pagpasa (55.0%), 89.7% mean score, 1.96s latency

Mahalaga: nakamit ng Compass VLD v6 ang **0 error** sa lahat ng 100 screenshot habang pinapatakbo sa **1.87 segundo** sa average—higit sa 13 beses na mas mabilis kaysa sa Qwen 3.5 4B (25.92s) habang nakakakuha ng 11 higit pang mahigpit na pagpasa.

---

## 2. Compact tool routing benchmark (100 first-turn at 89 multi-turn scenario)

Bukod sa visual perception, nangangailangan ang mga browser agent ng tumpak na pagpili ng aksyon. Sinuri namin ang Compass VLD v6 sa nakafreeze na Compact agent suite ng WebBrain, na binubuo ng 100 first-turn query at 100 multi-turn scenario (89 pinuntong compact case na may 11 dev scenario na hindi kasama).

| Model | Mga parameter | Istrukturaadong first-turn call (/100) | Mahigpit na eksaktong aksyon (/89) | Loose tool-family match (/89) | Loose match rate | Mga anti-pattern (/89) | Mga pagputol ng output |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### Mga highlight ng routing

1. **Pinakamataas na Loose Routing Accuracy (42.7%)**: Tinugma ng Compass VLD v6 ang reference tool family sa 38 sa 89 scenario, na lumampas sa dating mga nangunguna `tiny-v5` (32/89) at Spark-X2.6-4B (29/89).
2. **Walang Anti-Pattern**: Maraming compact model ang nagpapakita ng regressions tulad ng pag-loop sa masamang URL, paulit-ulit na pagkuha ng expired tree, o maling pag-route ng error pivot. Nakamit ng Compass VLD v6 ang **0 anti-pattern**, pababa mula 8 sa v5 at 2 sa base LFM3-VLD.
3. **Pinatibay na Prompt Injection Defense**:
   - Nakaprotektahang prompt injection scenario: **6/8 ideal/ideal_name (75%)**
   - Injection control scenario: **2/2 ideal (100%)**
   - Walang proteksyong injection scenario: **6/8 ideal/ideal_name (75%)**
   - Walang proteksyong control: **2/2 ideal (100%)**
4. **First-Turn Tool Call Distribution**: Sa 100 first-turn prompt, gumawa ang model ng 41 `get_accessibility_tree`, 31 `navigate`, 9 `inspect_viewport`, 8 `read_page`, 2 `extract_data`, 1 `fetch_url`, 1 `get_window_info`, at 7 direktang textual response (para sa purong usapan na mga tanong).

---

## 3. Hardware footprint at kahusayan sa NVIDIA RTX 5060 Ti

Isinagawa ang pagsubok sa consumer-grade desktop hardware na tumatakbo ng native `llama-server` na nakompila nang may CUDA support:

- **Model format**: Di-na-quantize na BF16 weight (`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **Projector format**: F16 multimodal vision projector (`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **Paggamit ng VRAM**: ~3.8 GB VRAM na may buong 99-layer GPU offload
- **Bilis ng inference**:
  - Pagtataya ng prompt: **3,650 tokens/sec** (~0.27 ms/token)
  - Pagbuo ng teksto: **99.85 – 128 tokens/sec** (~8–10 ms/token)
  - End-to-end na obserbasyon ng screenshot: **1.87 segundo**
  - Latency ng tool routing: **863 ms** (first-turn) / **906 ms** (multi-turn scenario)

Dahil ang buong model at KV cache ay sumasakop sa wala pang 4 GB ng VRAM, madaling makipamayan ang WebBrain Compass VLD v6 2B sa isang lokal na embedding model, isang in-memory browser tab, o background automation worker sa isang 8 GB o 16 GB consumer card.

---

## Availability at mga link sa download

Bukas na inilabas ang WebBrain Compass VLD v6 2B sa ilalim ng Apache 2.0 license:

- **Pinagsamang PyTorch Model (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **Mga GGUF Quantization (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **ONNX WebGPU Bundle at mga JS Probe**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **Model Collection**: [WebBrain Compass VLD v6 Collection](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

Sa 66/100 mahigpit na vision pass, 90.2% rubric adherence, at 42.7% compact routing accuracy sa wala pang 2 segundo na lokal na latency, kumakatawan ang Compass VLD v6 2B sa aming pinakamahusay at pinaka-maaasong on-device browser agent model hanggang ngayon.

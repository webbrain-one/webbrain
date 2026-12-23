---
title: >
  Paghahambing ng Maliliit na Vision Model III: LFM3-VLD at MiniCPM-V 4.7 Sa Ilalim ng Mahigpit na Rubric ng Browser ng WebBrain
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  Opisyal na 100-case na benchmark ng browser-vision na sinusubok ang LFM3-VLD-2B at MiniCPM-V 4.7 1B nang lokal sa dual NVIDIA RTX 5060 Ti GPU. Pagsunod sa format, pag-unawa sa visual na batay sa ground truth, at lokal na latency para sa mga model na wala pang 2B.
excerpt: >
  Ang pagsubok sa LFM3-VLD-2B at MiniCPM-V 4.7 1B sa frozen na 100-case na browser viewport vision suite ng WebBrain ay nagbubunyag ng kuwento ng dalawang model: mahigpit na disiplina sa format kumpara sa hilaw na pananaw ng visual.
titleTag: >
  Paghahambing ng Maliliit na Vision Model III: LFM3-VLD at MiniCPM-V 4.7 - WebBrain Blog
ogTitle: >
  Paghahambing ng Maliliit na Vision Model III: LFM3-VLD & MiniCPM-V 4.7
ogDescription: >
  Paano ginagana ng pinakabagong compact na vision model sa ilalim ng 100-case screenshot benchmark ng WebBrain? Sinuri ang LFM3-VLD-2B at MiniCPM-V 4.7 nang lokal sa RTX 5060 Ti GPU.
twitterTitle: >
  Sinubok ang LFM3-VLD & MiniCPM-V 4.7 sa browser vision suite ng WebBrain
twitterDescription: >
  Isang 100-case na browser vision showdown: pagsunod sa format, katumpakan ng OCR, at lokal na latency sa dual NVIDIA RTX 5060 Ti GPU.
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
  **Maaaring magkaroon ng matalas na pananaw sa visual ang isang maliit na multimodal model ngunit pumalya pa rin sa madaling masirang kontrata ng ahente.** Sa aming pinakabagong 100-case na browser viewport showdown, magkaharap ang [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) at [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) sa dual NVIDIA RTX 5060 Ti GPU. Pinatunayan ng LFM3-VLD-2B ang disiplina, mahigpit na sumunod sa anim na bahagi ng kontrata na may 4 buong pass at 44.7% na mean rubric score. Nakakuha ang MiniCPM-V 4.7 ng 0 strict pass sa ilalim ng aming eksaktong numbered regex dahil nawala ang mga huwed na numero mula `1)` hanggang `6)` sa halip na markdown labels; ngunit kapag sinuri batay sa aktwal na nilalaman ng seksyon, pataas ang MiniCPM sa **37 strict pass at 68.2% na mean score** sa mabilis na 1.3-segundo na latency.
---

## Ang pinalawang compact vision table

Sumunod sa aming naunang ulat na [Paghahambing ng Maliliit na Vision Model II](/blog/tiny-vision-models-compared-ii), sinuri namin ang pinakabagong henerasyon ng compact na multimodal model na inilabas noong huling bahagi ng 2026.

Ganap na na-patakbong offline ang dalawang bagong model sa 4-bit quantization (Q4_K_M GGUF) gamit ang `llama-server` sa nakalaan na NVIDIA GeForce RTX 5060 Ti GPU. Ang bawat model na sinusuri sa benchmark na ito ay nakakaharap ng parehong 100 held-out na browser screenshot (mula sa malinis na landing page hanggang sa makapal na analytics dashboard, multilingual checkout, at nakabarang modal), ang eksaktong production system prompt, at ang deterministic na scoring rubric.

| Model | Uri ng parameter | Laki ng artifact | Strict pass / 100 | Mean rubric | Inference latency | Platform |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(semantik na pag-parse)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(opisyal na kontrata)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(mahigpit na kontrata)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*Lahat ng 100 case ay sinuri nang walang HTTP error o timeout. Ang strict pass ay nangangailangan ng buong pagsunod sa anim na bahagi ng observation schema ng WebBrain nang walang seryosong hallucination.*

---

## Ang kakaibahan ng MiniCPM: bakit nakakuha ng 0% at 68% ang isang 1B model sa parehong oras

Nang tapusin ng MiniCPM-V 4.7 ang 100 case nito, ang inisyal na score report ay mukhang disastrosa: 0 strict pass, 9.4% na mean rubric score.

Ngunit nang imbestigahan namin ang mga raw output file, kamangha-manghangang buhay ang mga paglalarawan. Tingnan ang case `001.png` (isang standard na account sign-in screen):

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

Natukoy ng MiniCPM ang bawat nakikitang elemento ng UI, kinuha ang eksaktong teksto ng pindutan, nakilala ang password placeholder, at tama na beripika na walang modal o error banner na humaharang sa viewport.

Bakit binigyan ito ng 0% ng benchmark?

Hinihiling ng production vision prompt ng WebBrain ang anim na numbered na seksyon:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

Upang maiwasan ang cross-section hallucination (hal. ang pagbilang ng error message na matagpuan sa background ng larawan bilang UI blocker), pinaghihiwalay ng production grader ng WebBrain ang bawat seksyon gamit ang mahigpit na regex:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

Ibinigay ng MiniCPM-V 4.7 ang lahat ng anim na seksyon, na may eksaktong pangalan ng heading, sa eksaktong pagkakasunod-sunod—ngunit tinanggal ang numeral prefix mula `1)` hanggang `6)`. Bilang resulta, walang nakitang numbered na seksyon ang parser, nag-empty string ang mga scoped check, at pumalya ang mga critical check.

Nang i-normalize namin ang mga section header upang makilala ang `Page purpose:`, `Visible text:`, at `Inputs:` anuman ang may huwed na numero o hindi, nagbago ang score ng MiniCPM:
- **Strict pass:** 0/100 &rarr; **37/100**
- **Mean rubric:** 9.4% &rarr; **68.2%**
- **Bilis:** **1,299 ms** na average sa RTX 5060 Ti

Sa 641 MB para sa mga quantized weight, ipinapakita ng MiniCPM-V 4.7 ang talas ng paningin na malapit sa Qwen 3.5 2B (39 pass) na may kalahating parameter at limang beses na mas mabilis na inference. Ngunit para sa mga awtonomong ahenteng umaasa sa structured scraper, itinatampok nito ang isang mahalagang aral: **ang pagsunod sa format kasing-kritikal din ng pananaw.**

---

## LFM3-VLD-2B: disiplina sa istruktura mula sa isang espesyalista sa desisyon

Dinadala ng arkitektura ng LFM3 ng Liquid AI ang hybrid linear computational foundation sa mga compact na multimodal task. Sinubok namin ang [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b), isang 2B checkpoint na kasama ang multimodal vision projector nito (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`).

Kakaiba sa nauna nito na LFM2.5-VL-3B—na ganap na bumagsak sa numbered na istruktura ng prompt—ang LFM3-VLD-2B ay tapat na sumunod sa anim na bahagi ng format sa lahat ng 100 test query.

- **Strict pass:** 4/100 (sa mga consent banner, data table, navigation map, at pag-unawa sa larawan)
- **Mean rubric score:** 44.7%
- **Average latency:** 2,199 ms sa RTX 5060 Ti
- **Mga error:** 0

Ang pagsusuri sa mga tugon ng LFM3-VLD sa iba't ibang antas ng hirap ay nagpapakita ng matatag na reliability:

| Antas ng hirap | Mga case | Strict pass | Mean rubric | Mean latency |
| --- | ---: | ---: | ---: | ---: |
| **Madali** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **Basic** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **Intermediate** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **Advanced** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **Masalimuot** (081–100) | 20 | 0 | 44.8% | 2.10s |

Ang LFM3-VLD ay fine-tuned pangunahin bilang isang **Vision-Language Decision (VLD)** model—naglalayong compact tool routing, pagpili ng susunod na aksyon, at action ground-truthing sa browser loop ng WebBrain (kung saan nakakuha ito ng iisang #1 na 36.0% loose routing match sa aming parallel tool-routing benchmark).

Kapag ginamit bilang end-to-end screen describer, matitiyak nitong natutukoy ang mga pangunahing form input, aktibong tab, at pangunahing blocker, kahit iniwan nito ang maliliit na background snippet na ginagantimpalaan ng aming 100-case rubric.

---

## Pagkakahati-hati ng kategorya

Sakop ng aming 100-case benchmark ang dalawang pung real-world na kategorya ng UI:

![Pagkakahati-hati ng kategorya para sa LFM3-VLD at MiniCPM-V 4.7 sa 20 kategorya ng browser UI](/assets/browser-vision-benchmark-strict-passes.png)

| Kategorya | LFM3-VLD-2B (Strict) | MiniCPM-V 4.7 (Semantic) | Ang sinusubok ng test |
| --- | ---: | ---: | --- |
| **Pag-unawa sa larawan** | **62.2%** | 22.2% | Natural na konteksto ng eksena, label ng imahe |
| **Modal overlay** | **61.8%** | 71.4% | Pagtukoy sa humaharang na backdrop at pindutan ng pagsara |
| **Kalibrasyon ng uncertainty** | **59.3%** | 50.0% | Pagtanggi na mag-hallucinate ng bahagyang nakabarang data |
| **Map at travel** | **58.2%** | 42.9% | Pin, direksyon ng ruta, kontrol ng zoom |
| **Data table** | **53.3%** | 68.6% | Pag-uugnay ng kolum sa row header |
| **Pagbasa ng chart** | 47.5% | **65.0%** | Pagbasa ng axis, taas ng bar, trendline |
| **Resulta ng paghahanap** | 45.8% | **73.3%** | Bilang ng resulta, snippet, query ng paghahanap |
| **Pagsulat ng email** | 44.2% | **62.5%** | To/CC field, attachment, rich-text toolbar |
| **Toast notification** | 41.8% | **58.3%** | Panandaling popup, auto-dismiss banner |
| **Multilingual OCR** | 32.7% | **54.5%** | Di-Latin na script (Hapones, Cyrillic, Arabiko) |
| **Form validation** | 26.0% | **64.0%** | Pula na error border, inline error caption |
| **Checkout at pagbabayad** | 28.4% | **61.5%** | Card form, billing address toggle, kabuuan |

Sa mga kategoryang domindado ng pinong pagbasa ng teksto ng UI (Checkout, Form validation, Resulta ng paghahanap, at Chart), mas mataas ang text fidelity ng vision encoder ng MiniCPM-V 4.7, tamang nakukuha ang mga validation error at halagang pera.

Sa kontekstwal na pangangatwaran at pagpipigil (Kalibrasyon ng uncertainty, Pagtukoy ng modal, at Eksena ng larawan), mas maingat ang LFM3-VLD, tumatangging hulaan ang mga hindi mababasang field at tumpak na tumutukoy ng mga overlay state.

---

## Sukat ng hardware sa NVIDIA RTX 5060 Ti

Isinagawa ang parehong pagtataya sa dual consumer **NVIDIA GeForce RTX 5060 Ti (16 GB)** graphics card na gumaganap ng native `llama-server` binary na may buong layer offloading (`-ngl 99`):

- **MiniCPM-V 4.7 1B:**
  - Base model: 641 MB (Q4_K_M)
  - Multimodal projector: 1.11 GB (F16)
  - Kabuuang VRAM na nakalaan: ~2.4 GB
  - Prompt evaluation: ~32 ms/token (multimodal projection ~700 ms)
  - Bilis ng generation: ~28 token/segundo
  - Kabuuang latency bawat screenshot: **1.30s**
- **LFM3-VLD-2B:**
  - Base model: 1.25 GB (Q4_K_M)
  - Multimodal projector: 379 MB (F16)
  - Kabuuang VRAM na nakalaan: ~2.8 GB
  - Prompt evaluation: ~35 ms/token (multimodal projection ~1.2s)
  - Bilis ng generation: ~128 token/segundo
  - Kabuuang latency bawat screenshot: **2.20s**

Ganap na gumaganap ang dalawang model sa loob ng memory headroom ng consumer desktop GPU at payapa nitong mapagsamahan ang isang lokal na language model o background browser automation instance.

---

## Praktikal na aral para sa mga tagapagtayo ng ahente

1. **Bantayan ang format fragility sa maliliit na vision model:** Ang maliliit na model na wala pang 2B parameter ay madalas tinatanggal ang mga istruktural na konbensyon (tulad ng numbering ng listahan o partikular na prefix) kapag nahahati ang attention nila sa visual encoding at textual generation. Dapat pigolihin ng mga agent framework ang regex parser na tumutugma sa parehong numbered at named na section header.
2. **Espesyalista kumpara sa generalist na trade-off:** Ang LFM3-VLD-2B ay optimized bilang action router—isang papel kung saan mahusay ito sa pagpapasya ng click/type target. Ang MiniCPM-V 4.7 ay isang malakas na general-purpose visual reader na ang OCR at visual grounding ay lampas sa 1B weight class nito.
3. **Bisa ang lokal na vision para sa consumer hardware:** Parehong nagagawa ng dalawang model ang sub-2.5 segundo na screenshot observation nang lokal sa RTX 5060 Ti na may wala pang 3 GB na VRAM, kaya hindi na kinakailangan ang cloud vision API para sa lokal na browser agent.

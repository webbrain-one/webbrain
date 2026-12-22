---
title: >
  WebBrain Compass VLD v6 2B: State-of-the-art browservisie en agentrouting op consumentenhardware
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  Uitgebreide evaluatie van WebBrain Compass VLD v6 2B over de bevroren 100-case browser viewport-visionesuite van WebBrain en de compacte benchmark voor agent-toolrouting, lokaal op NVIDIA RTX 5060 Ti-hardware.
excerpt: >
  WebBrain Compass VLD v6 2B zet een nieuw state-of-the-art-record neer op de browservisiebenchmark van WebBrain met 66/100 strikte passes en een rubricscore van 90.2%, naast plaats 1 in compacte toolrouting met 42.7% loose match en nul anti-patronen.
titleTag: >
  WebBrain Compass VLD v6 2B: Benchmark & Release - WebBrain-blog
ogTitle: >
  WebBrain Compass VLD v6 2B: SOTA-visie & agentrouting
ogDescription: >
  WebBrain's nieuwe 2B browser-specialist behaalt 66/100 strikte visiepasses en 42.7% compacte routingnauwkeurigheid lokaal op NVIDIA RTX 5060 Ti.
twitterTitle: >
  WebBrain Compass VLD v6 2B: SOTA-browservisie & routing
twitterDescription: >
  Een 2B-specialist die 4B-modellen overtreft in browserbegrip: 66/100 strikte visiepasses en 90.2% gemiddelde rubricscore op consumenten-GPU's.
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
  **Een gespecialiseerd 2B multimodaal model kan generalistische 4B-architecturen overtreffen wanneer het op echte browseromgevingen wordt fijngestemd.** In onze uitgebreide dubbele benchmark-evaluatie vestigde het nieuw getrainde [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) een nieuw state-of-the-art op de bevroren 100-case browser viewport-visionesuite van WebBrain met **66 strikte passes van de 100** en een **gemiddelde rubricscore van 90.2%** bij een latentie van 1.87 seconden op één NVIDIA GeForce RTX 5060 Ti-GPU. Tegelijk behaalde het in de meerbeurtige compacte agent-toolroutingbenchmark een all-time high van **38/89 (42.7%) loose tool-family-overeenkomst met nul anti-patroonregressies**.
---

## Waarom een dedicated browser vision-language-beslismodel?

Generalistische vision-language-modellen struikelen vaak wanneer ze in autonome browserautomatiseringsloops worden geplaatst. Ze verzinnen vrije opmaakformaten die breekbare agentcontracten verbreken, hallucineren afgedekte formuliervelden, of missen subtiele validatiestatussen zoals rode invoerranden en tijdelijke toast-banners.

**WebBrain Compass VLD v6 2B** is specifiek ontworpen om deze mismatch op te lossen. Gebouwd op de LFM3-architectuur van Liquid AI en fijngestemd op **70,717 beoordeelde browserinteractietrajecten** koppelt Compass VLD v6 multimodale waarneming aan gestructureerd beslissen:

1. **Strikte schermontleding in 6 secties**: geeft gestandaardiseerde viewport-analyses direct weer (`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals` en `Blockers`) die overeenkomen met het productievisiecontract van WebBrain met 99.0% compliance.
2. **Native toolrouting**: zendt geverifieerde browsertoolaanroepen (`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`) zonder ongeldige argumenten te hallucineren.
3. **Verharde adversariale verdediging**: getraind op counter-polarity- en prompt-injectieprobes om onvertrouwde DOM-instructies te verwerpen zonder geldige gebruikersintenties te verliezen.

Hieronder staan de geauditte resultaten over zowel WebBrain's 100-case browservisionesuite als onze bevroren Compact-agentroutingbenchmark.

---

## 1. Browser viewport-visionesuite (100 bevroren cases)

We evalueerden de native BF16 GGUF-checkpoint (`webbrain-compass-vld-v6-2b-BF16.gguf` gekoppeld aan `mmproj-webbrain-compass-vld-v6-2b-F16.gguf`) met `llama-server` op een NVIDIA GeForce RTX 5060 Ti-GPU.

Elk model in deze vergelijking werd getest op dezelfde bevroren 100 browserscreenshots — variërend van eenvoudige authenticatieformulieren tot complexe Kanban-borden, niet-Latijnse checkouts en occlusiegevallen met hoog contrast — onder het productiesysteemprompt van WebBrain en de deterministische regex-rubric.

| Model | Parameterklasse | Artifactgrootte / precisie | Strikte passes / 100 | Gemiddelde rubric | Latentie | Executieplatform |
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
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(basis)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### Prestatieanalyse: een generatiesprong ten opzichte van het basismodel

Compass VLD v6 2B gaat van **4 naar 66 strikte passes** (+62 passes) en van **44.7% naar 90.2% gemiddelde rubricscore** (+45.5 procentpunten) vergeleken met de ongepaste LFM3-VLD-baseline:

- **100% slaagpercentages over kritieke UI-patronen**: 
  - Kanban-bord (5/5, score 100.0%)
  - Toastmeldingen (5/5, score 100.0%)
  - Zoekresultaten (5/5, score 98.3%)
  - Gegevenstabellen (5/5, score 94.3%)
  - Toestemmingsbanners (5/5, score 94.0%)
- **Hoge scores op dichte layouts**:
  - Foto-begrip (4/5, score 95.6%)
  - Checkout- en betalingsformulieren (4/5, score 95.1%)
  - Analysetabellen (4/5, score 95.0%)
  - Grafieken lezen (4/5, score 95.0%)
- **Uitsplitsing per moeilijkheidsniveau**:
  - **Makkelijk (001–020)**: 14/20 passes (70.0%), gemiddelde score 90.7%, latentie 1.64s
  - **Basis (021–040)**: 16/20 passes (80.0%), gemiddelde score 92.3%, latentie 1.83s
  - **Intermediair (041–060)**: 15/20 passes (75.0%), gemiddelde score 94.2%, latentie 1.90s
  - **Gevorderd (061–080)**: 10/20 passes (50.0%), gemiddelde score 84.2%, latentie 2.00s
  - **Uitdagend (081–100)**: 11/20 passes (55.0%), gemiddelde score 89.7%, latentie 1.96s

Cruciaal: Compass VLD v6 behaalde **0 fouten** over alle 100 screenshots met een gemiddelde uitvoeringstijd van **1.87 seconden** — meer dan 13 keer sneller dan Qwen 3.5 4B (25.92s) met 11 meer strikte passes.

---

## 2. Compacte toolroutingbenchmark (100 first-turn- en 89 meerbeurtige scenario's)

Naast visuele waarneming vereisen browseragenten een precieze actiekeuze. We evalueerden Compass VLD v6 op WebBrain's bevroren Compact-agentsuite, bestaande uit 100 first-turn-query's en 100 meerbeurtige scenario's (89 gescorede compacte cases met 11 uitgesloten dev-scenario's).

| Model | Parameters | First-turn gestructureerde aanroepen (/100) | Strikte exacte actie (/89) | Loose tool-family-overeenkomst (/89) | Loose match-rate | Anti-patronen (/89) | Output-afkortingen |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### Routing-hoogtepunten

1. **Beste losse routingnauwkeurigheid (42.7%)**: Compass VLD v6 kwam in 38 van de 89 scenario's overeen met de referentie-toolfamily en overtrof eerdere leiders `tiny-v5` (32/89) en Spark-X2.6-4B (29/89).
2. **Nul anti-patronen**: Veel compacte modellen vertonen regressies zoals lussen op slechte URL's, herhaaldelijk ophalen van verlopen bomen of verkeerd gerouteerde foutpivots. Compass VLD v6 behaalde **0 anti-patronen**, omlaag van 8 in v5 en 2 in base LFM3-VLD.
3. **Verharde prompt-injectieverdediging**:
   - Beschermd prompt-injectiescenario: **6/8 ideal/ideal_name (75%)**
   - Injectiecontrolescenario's: **2/2 ideal (100%)**
   - Onbeschermd injectiescenario: **6/8 ideal/ideal_name (75%)**
   - Onbeschermd controle: **2/2 ideal (100%)**
4. **Verdeling van toolaanroepen over de first turn**: Over de 100 first-turn-prompts deed het model 41 `get_accessibility_tree`-, 31 `navigate`-, 9 `inspect_viewport`-, 8 `read_page`-, 2 `extract_data`-, 1 `fetch_url`- en 1 `get_window_info`-aanroepen, plus 7 directe tekstuele antwoorden (voor puur conversationele vragen).

---

## 3. Hardware-voetafdruk en efficiëntie op NVIDIA RTX 5060 Ti

Het testen gebeurde op desktophardware in consumentenklasse met native `llama-server` gecompileerd met CUDA-ondersteuning:

- **Modelformaat**: ongekwantiseerde BF16-gewichten (`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **Projectorformaat**: F16 multimodale visieprojector (`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **VRAM-verbruik**: ~3.8 GB VRAM met volledige GPU-offload over 99 lagen
- **Inferentiesnelheid**:
  - Prompt-evaluatie: **3,650 tokens/sec** (~0.27 ms/token)
  - Tekstgeneratie: **99.85 – 128 tokens/sec** (~8–10 ms/token)
  - End-to-end screenshotwaarneming: **1.87 seconden**
  - Routinglatentie: **863 ms** (first turn) / **906 ms** (meerbeurtige scenario's)

Omdat het volledige model en de KV-cache minder dan 4 GB VRAM innemen, kan WebBrain Compass VLD v6 2B problemlos naast een lokaal inbeddingsmodel, een browsertab in geheugen of achtergrondautomatiseringswerkers op een consumentenkaart van 8 GB of 16 GB bestaan.

---

## Beschikbaarheid en downloadlinks

WebBrain Compass VLD v6 2B wordt openlijk uitgebracht onder de Apache 2.0-licentie:

- **Samengevoegd PyTorch-model (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **GGUF-kwantiseringen (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **ONNX WebGPU-bundel en JS-probes**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **Modelcollectie**: [WebBrain Compass VLD v6 Collection](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

Met 66/100 strikte visiepasses, 90.2% rubric-naleving en 42.7% compacte routingnauwkeurigheid bij een lokale latentie onder 2 seconden is Compass VLD v6 2B ons meest capabele en betrouwbare on-device browseragentmodel tot nu toe.

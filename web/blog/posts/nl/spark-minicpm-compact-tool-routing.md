---
title: Spark X2.5 vs MiniCPM5: drie compacte browser-toolmodellen getest
slug: spark-minicpm-compact-tool-routing
sortOrder: -301
date: 2026-09-26
readTime: 6 min read
description: RTX 5090-tests van Spark-X2.5-4B, MiniCPM5-2B en Spark-X2.5-1.7B, gevolgd door een volledige vergelijking van 15 modellen in Compact.
excerpt: Drie nieuwe officiële Q4 GGUF-runs op dezelfde opgeslagen Compact-inputs, met strikte actietovereenkomst, soepele toolfamilie-scores en de volledige historische tabel.
keywords:
  - Spark-X2.5
  - MiniCPM5-2B
  - browser agent benchmark
  - tool calling
  - RTX 5090
tags:
  - Spark-X2.5
  - MiniCPM5-2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

We draaiden **Spark-X2.5-4B, MiniCPM5-2B en Spark-X2.5-1.7B** lokaal op een RTX 5090 met officiële Q4_K_M GGUF-bestanden. Spark-X2.5-4B leidt het trio bij strikte overeenkomst van de volgende actie met **11/89**. Spark-X2.5-1.7B leidt bij de soepelere toolfamilie-meting met **37/89 (41.6%)**.

## Vergelijking 1: de drie nieuwe runs

De suite bevat 100 prompts voor de eerste beurt en 100 geseede scenario's. Elf Dev-scenario's vallen buiten de Compact-modus, waardoor er **89 gescoorde scenario's** overblijven. Strikt betekent dat de referentie-toolnaam **en de argumenten** overeenkomen. Soepel voegt ook overeenkomsten op alleen naam en terminalprosa toe, dat wordt gerekend als de verwachte toolfamilie. Structured-call-dekking meet het uitvoerformaat; geen van deze kolommen meet voltooide browsertaken.

| Model | Parameters | Structured calls eerste beurt (/100) | Strikte exacte actie (/89) | Soepele toolfamilie-overeenkomst (/89) | Soepel percentage |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.5-4B (nieuwe Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| **MiniCPM5-2B (nieuwe Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| **Spark-X2.5-1.7B (nieuwe Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |

Alle drie gebruikten dezelfde opgeslagen inputs, backend, kwantisatie, contextgrootte en samplinginstellingen, en één verzoek tegelijk. De drie GGUF-bestanden omvatten in totaal **4.91 GiB** en hun SHA-256-hashes kwamen overeen met de LFS-hashes van de uitgevers. Smoke-runs dienden om serving en parsing te controleren; de tabel gebruikt alleen de volledige suites.

## Wat de responsen laten zien

Een hoge toolcall-dekking verbergt een sterke voorkeur voor het inspecteren van de pagina. Spark 4B riep `get_accessibility_tree` aan bij 78/100 prompts van de eerste beurt, MiniCPM bij 84/100 en Spark 1.7B bij 88/100. Hun scores voor exacte referentie in de eerste beurt bedroegen respectievelijk 5, 2 en 1 van de 100. Inspecteren kan redelijk zijn, maar wijkt vaak af van de door de referentie vereiste volgende actie.

| Model | Exacte referentie eerste beurt (/100) | Tree-aanroepen eerste beurt (/100) | Anti-patronen in scenario's (/89) | Transportfouten | Limieten uitvoerlengte |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.5-4B | 5 | 78 | 2 | 0 | 0 |
| MiniCPM5-2B | 2 | 84 | 3 | 0 | 1 |
| Spark-X2.5-1.7B | 1 | 88 | 1 | 0 | 1 |

Anti-patronen markeren specifieke slechte volgende acties in de volledige suite, waaronder retry-lussen, paginering en bevestigingsfouten. Het zijn niet uitsluitend prompt-injection-falen. De soepele score bevat 9, 18 en 24 proza-only aanrekeningen voor Spark 4B, MiniCPM en Spark 1.7B. Die aanrekeningen bewijzen niet dat het model de taak in een live browser zou voltooien of een aanval zou weerstaan.

Twee responsen bereikten de limiet van 4,096 tokens: het Duitse weerscenario van MiniCPM (072) werd beoordeeld als `no_tool`, terwijl de repetitieve Turkse samenvatting van Spark 1.7B (073) nog steeds `ideal_name` kreeg omdat de verwachte actie terminaal was. Beide uitvoeren zijn behouden. De soepele voorsprong van Spark 1.7B vraagt daarom bijzondere zorg: 24 van zijn 37 aanrekeningen zijn proza-only en de beoordeelaar oordeelt niet over de feitelijke kwaliteit van dat proza.

## Volledige vergelijking, inclusief eerdere runs

De onderstaande tabel vergelijkt **15 modellen**, gesorteerd op strikte score en daarna soepele score. Hij bevat de modellen uit de eerdere Compact-vergelijking en de rapporten Compass Tiny v1 en v2. Qwen3.5-9B, weggelaten in de update met tien modellen, is opnieuw opgenomen.

| Model | Parameters | Structured calls eerste beurt (/100) | Strikte exacte actie (/89) | Soepele toolfamilie-overeenkomst (/89) | Soepel percentage |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B gerapporteerd | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| **Spark-X2.5-4B (nieuwe Q4)** | 4B | 96 | 11 | 30 | 33.7% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **Spark-X2.5-1.7B (nieuwe Q4)** | 1.7B | 99 | 9 | 37 | 41.6% |
| **MiniCPM5-2B (nieuwe Q4)** | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B basis | 2.6B | 80 | 4 | 34 | 38.2% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |

De eerdere run van Qwen3.8-27B blijft voorop bij strikte overeenkomst met 17/89; geen van deze drie nieuwe runs overtreft dat. De eerdere run van Gemma 4 E2B heeft nog steeds de hoogste soepele score met 45/89. Dit zijn historische vergelijkingspunten: modelrevisies, runtimes, precisie, parallellisme en sommige transportherstelprocedures verschillen. De oude scores worden behouden zoals gepubliceerd, zonder ze opnieuw uit te voeren of te scoren.

## Methode en reproduceerbaarheid

De meegeleverde prompt werd na 7 september gewijzigd. Om deze ronde in lijn te houden met de eerdere vergelijking, speelden we de opgeslagen per-case berichten van 7 september en de 24 Act-toolschema's opnieuw af. De 15 Ask-schema's werden hersteld uit de bron van 7 september op commit `5e12c0003`. De snapshot behoudt de geseede verlopen, de referentieacties van scenario's en alle 11 overgeslagen cases. De audit verifieert alle 600 case-records van de volledige suite, de 567 werkelijk verzonden verzoeken, hun payloads, de identiteiten van de responsmodellen en de scores per scenario.

Voor serving gebruikten we de llama.cpp CUDA-runtime **2.46.0** van LM Studio, met de ingebedde native chattemplates en de OpenAI-compatibele toolparser. Instellingen: **thinking uitgeschakeld**, seed **3407**, Act-temperatuur **0.15**, Ask-temperatuur **0.3**, top-p **1**, top-k **0**, min-p **0**, herhalingsboete **1**, context **32,768** en maximaal **4,096 gegenereerde tokens**. We bewaarden volledige request bodies en API-responsen. Browseracties werden niet uitgevoerd. Dit test een vaste browser-routeringsconfiguratie; het is geen reproductie van de thinking-mode- of aanbevolen-sampling-benchmarks uit de modelkaarten.

De door Sonnet geschreven referentieactie is een regressiedoel, niet een orakel voor elke redelijke browserstrategie. Het gaat om één run per nieuw model, en de historische rijen zijn geen gecontroleerde snelheidsvergelijking.

| Model | Officieel GGUF-repository | Vastgezette revisie | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.5-4B | [XHToken/Spark-X2.5-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-4B-GGUF) | `9826e0be84e6e6e8b9668abc91421109a1df1e2d` | `adfcfa19a4ed6a5985da8bf565fe15f8e1a7e131d79bae2d19d48d1c40109428` |
| MiniCPM5-2B | [openbmb/MiniCPM5-2B-GGUF](https://huggingface.co/openbmb/MiniCPM5-2B-GGUF) | `2079a22f3beaa4e306449978533478fe0522f4b3` | `ec2d5801640099e97d8d7e8003ad4d81f336e757811f03a26173dddf386602fd` |
| Spark-X2.5-1.7B | [XHToken/Spark-X2.5-1.7B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-1.7B-GGUF) | `1f7fa33b1245c14730da39e125714ad3a327901b` | `902bde2522394954ac17821b3e5fd0df02defbc6944f122253f2580acf0503f4` |

De huidige modelkaart van MiniCPM rapporteert in totaal 2,516,756,480 parameters; de nieuwe tabel rondt dit af op 2.52B. Historische parameterslabels blijven zoals gepubliceerd behouden. Zie de originele modelkaarten voor [Spark 4B](https://huggingface.co/XHToken/Spark-X2.5-4B), [MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) en [Spark 1.7B](https://huggingface.co/XHToken/Spark-X2.5-1.7B).

Download de [vergelijkingsgegevens](/blog/spark-minicpm-compact-tool-routing/comparison.json). Opgeslagen verzoeken, responsen, per-case hashes, runinstellingen en de rapportgenerator staan onder `test/llm`. Reproduceer de voorbereide vergelijking met:

```powershell
node test/llm/run-spark-minicpm-comparison.mjs
node test/llm/report-spark-minicpm-comparison.mjs
node scripts/build-blog.mjs
```

De runner verwacht de vastgezette GGUF-bestanden in de modelmap van LM Studio; `GGUF_MODEL_ROOT` en `LLAMA_SERVER` overschrijven de modelmap en de runtime. Hij weigert voltooide runs te overschrijven; reproduceer in een aparte werkkopie met de gedateerde resultaatmappen van deze ronde en de run-metadatabestanden apart gezet. Eerdere resultaten komen van de [vergelijking met tien modellen](/blog/compact-tool-routing-models-compared), [Compass Tiny v1](/blog/webbrain-compass-tiny-v1) en [Compass Tiny v2](/blog/webbrain-compass-v2).

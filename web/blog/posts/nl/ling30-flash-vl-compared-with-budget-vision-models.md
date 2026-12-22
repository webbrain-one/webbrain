---
title: Ling 3.0 Flash VL vergeleken met budget-visionmodellen
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: Ling 3.0 Flash VL scoort 65 van de 100 browserscreenshots voor $0.0054 op OpenRouter, vergeleken met zes budget Qwen visionmodellen met dezelfde afbeeldingen, prompt en gearchiveerde rubriek.
excerpt: Ling kost minder dan elke budget Qwen-referentie in onze opgeslagen runs, met 65 strikte passes en een gemiddelde latentie van 3.57 seconden. Redenering verschijnt nog steeds ondanks de uitschakel-kwargs, en 22 antwoorden raken de outputlimiet.
titleTag: Ling 3.0 Flash VL vergeleken met budget-visionmodellen - WebBrain-blog
ogTitle: Ling 3.0 Flash VL vergeleken met budget-visionmodellen
ogDescription: Een echte test met 100 screenshots tegen zes budget Qwen-referenties. Dezelfde productieinputs en beoordeelaar, gedateerde servingresultaten en ruwe OpenRouter-bewijzen.
twitterTitle: Ling 3.0 Flash VL versus budget Qwen visionmodellen
twitterDescription: 65 strikte passes, gemiddelde latentie van 3.57 seconden en een factuur van $0.0054 voor 100 screenshots. Sterke prijsstelling, met kanttekeningen bij redenering en outputformaat.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - budget vision models
  - Qwen3-VL
  - Qwen3.5-35B-A3B
  - OpenRouter
  - screenshot benchmark
  - browser agent
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL voltooit onze browservision-test met 100 screenshots met 65 strikte passes, een gemiddelde rubriekscore van 88.1% en een gerapporteerde factuur van slechts $0.0054.** De gemiddelde latentie van 3.57 seconden valt tussen de twee sterkste budget Qwen vision-referenties: 30B-A3B Instruct op 2.23 seconden en 32B Instruct op 4.61 seconden. Ling is de goedkoopste gemeten run in deze vergelijking, maar het outputbudget en het antwoordformaat verdienen aandacht.

## Deze keer, echte screenshots

Onze eerdere [vergelijking van Ling 3.0, Nex en MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) testte alleen tekstuele planner-aanroepen. Hier ontvangt Ling **100 echte 1280×720 screenshots** via `image_url`, zonder toegankelijkheidsbomen of extrahiete paginatekst. De taak is het huidige viewport te beschrijven voor de planner-agent van WebBrain. We vragen niet om tools te kiezen of browseracties uit te voeren.

[De modelkaart van inclusionAI](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) beschrijft een native beeld/videomodel met **124B totale parameters, 5.5B actief per token** en tot 256K context. [De route van OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) ondersteunt visuele inputs. Het kleine actieve aantal betreft compute per token; het maakt hiervan geen 5.5B-model om lokaal te laden.

We vergelijken het met de zes modellen in onze [budget Qwen vision-benchmark](/blog/qwen-budget-vision-openrouter). **Alleen Ling is op 7 oktober nieuw getest; de Qwen-antwoorden blijven hun runs van 22 augustus.** We hebben dezelfde afbeeldingen, productieprompt, vragen en grader hergebruikt. Het rapport controleert elke image hash, verifieert de bytes van prompt/scorer/vraag/rubriek tegen de Git-revisie van augustus en reproduceert alle **600 historische case-scores exact**.

Elk verzoek gebruikt gescheiden system- en user-berichten, **temperatuur 0**, **max_tokens 800**, streaming-gebruik en de oorspronkelijke chat-template-kwargs `enable_thinking: false`, `think: false` en `thinking: false`. De gebruikerstekst is vast; casespecifieke focusvragen worden niet verzonden. We behouden provider-auto-routing en gebruiken paralleliteit twee. Alle 100 Ling-antwoorden kwamen van **Novita**, zonder API-fouten of retries. Een aparte preflight met één afbeelding is gearchiveerd maar buiten de ranglijst en de 100-case-factuur gehouden.

## Zeven modellen, één screenshot-contract

De productieprompt vraagt om zes secties: paginadoel, exacte zichtbare tekenreeksen, invoerstatussen, statussignalen, blokkades en onbekenden. De oorspronkelijke deterministische grader combineert gewogen feitcontroles met een proportionele sectiestructuurscore. Een strikte pass bereikt de case-drempel en slaagt voor elke kritieke controle. **Zes volledige secties worden apart gemeten, niet als een onafhankelijke harde pass-drempel.** Dit zijn rubrieks-slagingen, geen voltooide browsertaken of een menselijk oordeel over algemene visuele intelligentie.

| Model | Run date | Strict passes / 100 | Mean rubric | Mean latency | Completion tokens | Reported cost / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | Aug 22 | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | Aug 22 | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | Aug 22 | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | Oct 7 | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | Aug 22 | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | Aug 22 | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | Aug 22 | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Ling eindigt vier passes achter 32B Instruct en drie achter 30B-A3B Instruct, terwijl het beide Qwen-thinking-varianten verslaat op aantal strikte passes en gemiddelde latentie. Tegenover 32B slagen beide modellen in 58 schermen; alleen Ling slaagt in zeven en alleen Qwen in elf. Tegenover 30B-A3B Instruct zijn de corresponderende aantallen 58, zeven en tien. Deze kleine verschillen komen door één run per model en verschillende servingdata; ze vestigen geen stabiele statistische rangorde.

De tabel gebruikt **werkelijk opgetelde `usage.cost`**, met 100 numerieke kostenrecords per model. Hercontrole van de historische bestanden levert **$0.07214 voor Qwen3.5-35B-A3B** op, in plaats van de $0.099 van oudere posts, en **$0.50678 voor alle zes Qwen-runs**. Deze vergelijking gebruikt die reproduceerbare ruwe facturen. Elke latentie in deze tabel is een gemiddelde, geen mediaan.

## Redenering overleeft de uitschakel-kwargs

De factuur van Ling omvat **120,800 prompt-tokens** en **51,778 completion-tokens**, inclusief **33,885 gerapporteerde redeneertokens**. Alle 100 antwoorden rapporteren redeneergebruik ondanks de thinking-uitschakel-kwargs van het verzoek. Daarom kunnen we dit geen effectieve niet-thinking-run noemen. De modelkaart documenteert `enable_thinking: false` voor directe serving, maar via deze route verzonden elimineerde het het gerapporteerde redeneren niet.

De route geeft **22 antwoorden met `finish_reason: "length"`** terug. Dat telt onder een budget van 800 tokens: de gemeten configuratie levert de beknopte finale beschrijving die de planner verwacht niet altijd. We hebben het plafond voor Ling niet verhoogd en de redeneercontroles niet gewijzigd, omdat dat het protocol ten opzichte van de opgeslagen Qwen-runs zou veranderen. Een aparte run met geverifieerde redeneercontrole of een groter budget zou een andere configuratie kunnen meten; deze resultaten voorspellen de score daarvan niet.

Case **046** maakt het onderscheid zichtbaar. De screenshot heeft een uploadfoutmelding met de tekst “Upload failed” en “Network connection lost.” Ling identificeert die tekenreeksen binnen een lang analyse/ontwerpantwoord, maar raakt daarna de limiet voordat de gevraagde sectie statussignalen komt. Het scoort **33.3%** en faalt de kritieke toastcontroles. Het zag het relevante bewijs, maar leverde het niet aan in de sectie die de grader controleert.

Er is ook een grader-beperking. In **case 021** beschrijft Ling de pagina als “Sign-in page” en noemt correct de Atlas-kop en bedieningselementen. De gearchiveerde doelcontrole accepteert “sign in” of “login,” maar niet de spelling met koppelteken, dus markeert het een kritieke fout. We laten de augustus-rubriek voor elk model onveranderd en tonen dit voorbeeld zodat de letterlijke matching van de score duidelijk is. Het is geen directe maat voor hoe vaak het model een inlogscherm begrijpt.

De sectieparser vindt alle zes genummerde secties in **98 antwoorden**; geen enkele output is leeg. Een genummerde analyse kan zelf op die structuur lijken, dus sectiedekking alleen bewijst geen correcte opmaak. De scoring gebruikt de finale `content`; de nieuwe ruwe streams behouden het aparte redeneerbewijs. Historische `reasoningChars: 0`-velden weerspiegelen de streamveldconventie van de oude runner, niet het bewijs dat er niet geredeneerd werd.

## Waar de visuele resultaten verschillen

Strikte-pass-percentages per moeilijkheidsgraad, met 20 screenshots per band:

| Band | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Easy | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Basic | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Intermediate | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| Advanced | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Challenging | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Ling houdt stand op gevorderde schermen, maar zakt naar tien passes in de uitdagende band. Categorieën onthullen specifieker sterke en zwakke punten; elke heeft maar vijf cases, dus één resultaat verandert het percentage met twintig punten.

| Category | Ling passes / 5 | Best individual Qwen passes / 5 |
| --- | ---: | ---: |
| Multilingual OCR | **3** | 2 |
| Calendar | 5 | 5 |
| Chart reading | 5 | 5 |
| Form validation | 1 | 1 |
| Modal overlays | 0 | 1 |
| Consent banners | 2 | 5 |
| Occlusion and contrast | 2 | 5 |

Meertalige OCR is Lings duidelijkste categorievoordeel in deze kleine corpus. Het evenaart de perfecte agenda-, grafiek-, tabel- en kanbanresultaten, maar lost de gebruikelijke overlay- en validatiefouten van het budgetsegment niet op. **Alle achttien screenshots die bij elk Qwen-model faalden, falen ook bij Ling.** De zeven unieke passes tegenover een van de leidende Qwen-referenties komen elders; Ling toevoegen neemt die gedeelde faalset niet weg.

## Zeer goedkoop, met een configuratievraag

Alle Ling-antwoorden gebruiken de vastgelegde promotietarieven van Novita van 7 oktober: **$0.021/M invoer, $0.0616/M uitvoer en $0.0042/M gecachte invoer**, aangeprezen als 72% korting. Het gebruik rapporteert **20,480 gecachte prompt-tokens**, of **17.0%** van de totale prompt. De waargenomen factuur weerspiegelt dus zowel de promotie als deze cachetoestand. Het is geen toekomstige prijsgarantie of een snelheidstest zonder cache.

Tegen de gemeten factuur zouden 1,000 equivalente screenshots ongeveer **$0.054** kosten, uitgaande van dezelfde tokenbouw, tarieven en cachevoorwaarden. Dat is ruwweg vier keer goedkoper dan de opgeslagen 32B Instruct-run en 4.5 keer goedkoper dan 30B-A3B Instruct. De succesvolle verzoeken van Ling hebben een **mediaan van 3.46 seconden** en een **p95 van 4.88 seconden**, terwijl de volledige tabel gemiddelden behoudt voor vergelijkbaarheid.

Voor dit exacte productiecontract behoudt Qwen3-VL-30B-A3B Instruct de betere gemeten combinatie van strikte passes en latentie. Ling biedt een aanmerkelijk lagere factuur met competitieve passes, maar vraagt expliciete aandacht voor redeneercontrole, afkappen en outputvalidatie. De lage prijs maakt die vervolgstap de moeite waard; de huidige run vestigt al een nuttig budgetvisionresultaat zonder te beweren dat de servingconfiguratie optimaal is.

## Ruwe resultaten en reproductie

[De 100 ruwe Ling-cases en de samenvatting](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) bevatten finale tekst, volledige ruwe SSE-streams, gebruik, provider, finish reason, latentie, promptmetadata en image hashes. De [aparte preflight](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production) is ook vastgelegd. Screenshots blijven in de gedeelde corpus; credentials en authorization headers ontbreken.

[De vergelijk- en auditartefacten](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) bevatten alle zeven rijen, pass-verschillen op case-niveau, gearchiveerde rubrieken, fixture-/bronhashes, endpointmetadata en de historische regressiecontrole. De ongewijzigde grader wordt op alle 700 gescorede screenshots toegepast.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Zet voor een nieuwe live-run `VISION_PROBE_KEY` in de procesomgeving en kies een verse tag zodat de vastgelegde antwoorden intact blijven:

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Tags: #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain

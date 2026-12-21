---
title: Ling 3.0 Flash VL vergeleken met budget-visionmodellen
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: Ling 3.0 Flash VL scoort 65 van 100 browserscreenshots voor $0.0054 op OpenRouter, vergeleken met zes budget Qwen-visionmodellen met dezelfde afbeeldingen, dezelfde prompt en de gearchiveerde rubriek.
excerpt: Ling kost minder dan elke budget Qwen-referentie in onze opgeslagen runs, met 65 strict passes en een gemiddelde latentie van 3.57 seconde. Redenering verschijnt nog ondanks de uitschakel-kwargs, en 22 antwoorden raken de outputlimiet.
titleTag: Ling 3.0 Flash VL vergeleken met budget-visionmodellen - WebBrain-blog
ogTitle: Ling 3.0 Flash VL vergeleken met budget-visionmodellen
ogDescription: Een echte test met 100 screenshots tegen zes budget Qwen-referenties. Dezelfde productie-invoeren en dezelfde beoordeelaar, gedateerde servingresultaten en ruwe OpenRouter-bewijzen.
twitterTitle: Ling 3.0 Flash VL versus budget Qwen-visionmodellen
twitterDescription: 65 strict passes, een gemiddelde latentie van 3.57 seconde en een factuur van $0.0054 voor 100 screenshots. Sterke prijsstelling, met kanttekeningen bij redenering en uitvoerformaat.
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

**Ling 3.0 Flash VL voltooit onze browservisietest met 100 screenshots met 65 strict passes, een gemiddelde rubriekscore van 88.1% en een gerapporteerde factuur van slechts $0.0054.** De gemiddelde latentie van 3.57 seconde valt tussen de twee sterkste budget Qwen-visionreferenties: 30B-A3B Instruct op 2.23 seconde en 32B Instruct op 4.61 seconde. Ling is de goedkoopste gemeten run in deze vergelijking, maar zijn uitvoerbudget en antwoordformaat vragen aandacht.

## Deze keer, echte screenshots

Onze eerdere [vergelijking van Ling 3.0, Nex en MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) testte alleen planneroproepen met tekst. Hier ontvangt Ling **100 echte 1280×720-screenshots** via `image_url`, zonder toegankelijkheidsbomen of gedestilleerde paginatekst. De opdracht is het huidige viewport te beschrijven voor de planneragent van WebBrain. We vragen niet om tools te kiezen of browseracties uit te voeren.

[De modelkaart van inclusionAI](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) beschrijft een native beeld/videomodel met **124B totale parameters, 5.5B actief per token** en tot 256K context. [De route van OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) ondersteunt visuele invoeren. Het kleine actieve aantal betreft berekening per token; het maakt hiervan geen 5.5B-model dat je lokaal laadt.

We vergelijken het met de zes modellen in onze [budget Qwen-visionbenchmark](/blog/qwen-budget-vision-openrouter). **Alleen Ling is op 7 oktober nieuw getest; de Qwen-antwoorden blijven hun runs van 22 augustus.** We hergebruikten dezelfde afbeeldingen, de productieprompt, de vragen en de beoordeelaar. Het rapport controleert elke image-hash, verifieert de bytes van prompt/scorer/vraag/rubriek tegen de Git-revisie van augustus, en reproduceert **alle 600 historische casescores exact**.

Elk verzoek gebruikt gescheiden system- en userberichten, **temperature 0**, **max_tokens 800**, streaminggebruik en de oorspronkelijke chat-template-kwargs `enable_thinking: false`, `think: false` en `thinking: false`. De usertekst is vast; casespecifieke focusvragen worden niet verzonden. We behouden auto-routing van de provider en gebruiken concurrentie twee. Alle 100 Ling-antwoorden kwamen van **Novita**, zonder API-fouten of retries. Een aparte preflight met één afbeelding is gearchiveerd maar valt buiten de ranglijst en de factuur over 100 cases.

## Zeven modellen, één screenshotcontract

De productieprompt vraagt om zes secties: paginadoel, exacte zichtbare tekenreeksen, invoerstatussen, statussignalen, blokkades en onbekende punten. De oorspronkelijke deterministische beoordeelaar combineert gewogen feitcontroles met een proportionele structuurscore per sectie. Een strict pass bereikt de drempel van de case en slaagt voor elke kritieke controle. **Zes volledige secties worden apart gemeten en zijn geen onafhankelijke harde slagboom.** Het zijn rubriekslagingen, geen voltooide browsertaken of een menselijk oordeel over algemene visuele intelligentie.

| Model | Datum run | Strict passes / 100 | Gemiddelde rubriek | Gemiddelde latentie | Completion-tokens | Gerapporteerde kosten / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | 22 aug | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | 22 aug | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | 22 aug | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | 7 okt | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | 22 aug | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | 22 aug | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | 22 aug | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Ling eindigt vier passes achter 32B Instruct en drie achter 30B-A3B Instruct, terwijl het beide Qwen-thinkingvarianten verslaat op aantal strict passes en gemiddelde latentie. Tegenover 32B slagen beide modellen voor 58 schermen; alleen Ling slaagt voor zeven en alleen Qwen voor elf. Tegenover 30B-A3B Instruct zijn de corresponderende aantallen 58, zeven en tien. Deze kleine verschillen komen door één run per model en verschillende servingdata; ze vestigen geen stabiele statistische rangorde.

De tabel gebruikt **werkelijk opgetelde `usage.cost`**, met 100 numerieke kostenrecords per model. Herschouwing van de historische bestanden geeft **$0.07214 voor Qwen3.5-35B-A3B**, in plaats van de $0.099 in de oudere post, en **$0.50678 voor alle zes Qwen-runs**. Deze vergelijking gebruikt die reproduceerbare ruwe facturen. Elke latentie in deze tabel is een gemiddelde, geen mediaan.

## Redenering overleeft de uitschakel-kwargs

De factuur van Ling dekt **120,800 prompttokens** en **51,778 completion-tokens**, inclusief **33,885 gerapporteerde redeneertokens**. Alle 100 antwoorden rapporteren redeneringsgebruik ondanks de thinking-uitschakel-kwargs van het verzoek. Daarom kunnen we dit geen effectieve niet-thinking-run noemen. De modelkaart documenteert `enable_thinking: false` voor directe serving, maar via deze route verzenden elimineerde het gerapporteerde redeneren niet.

De route geeft **22 antwoorden met `finish_reason: "length"`** terug. Dat telt onder een budget van 800 tokens: de gemeten configuratie levert de beknoppe finale beschrijving die de planner verwacht soms niet. We hebben het plafond voor Ling niet verhoogd en de redeneringscontroles niet gewijzigd, omdat dat het protocol ten opzichte van de opgeslagen Qwen-runs zou veranderen. Een aparte run met geverifieerde redeneringscontrole of een groter budget kan een andere configuratie meten; deze resultaten voorspellen diens score niet.

Case **046** maakt het onderscheid zichtbaar. De screenshot toont een uploadfoutmelding met “Upload failed” en “Network connection lost.” Ling herkent die tekenreeksen binnen een lang analyse-/conceptantwoord en raakt vervolgens de limiet voordat hij de gevraagde sectie statussignalen produceert. Hij scoort **33.3%** en zakt voor de kritieke toastcontroles. Hij zag het relevante bewijs, maar leverde het niet in de sectie die de beoordeelaar controleerde.

Er is ook een beperking van de beoordeelaar. In **case 021** beschrijft Ling de pagina als “Sign-in page” en noemt de Atlas-kop en bedieningselementen correct. De gearchiveerde doelcontrole accepteert “sign in” of “login”, maar niet de spelling met koppelteken, dus markeert hij een kritieke mislukking. We laten de augustusrubriek voor elk model ongewijzigd en tonen dit voorbeeld zodat de letterlijke matching van de score duidelijk is. Het is geen directe maat voor hoe vaak het model een inlogscherm begrijpt.

De sectieparser vindt alle zes genummerde secties in **98 antwoorden**; geen uitvoer is leeg. Een genummerde analyse kan zelf op die structuur lijken, dus sectiedekking alleen bewijst geen correcte opmaak. Scorering gebruikt de finale `content`; de nieuwe ruwe streams bewaren het aparte redeneringsbewijs. Historische velden `reasoningChars: 0` weerspiegelen de streamveldconventie van de oude runner, niet het bewijs dat er niet geredeneerd werd.

## Waar de visuele resultaten verschillen

Strict-passpercentages per moeilijkheid, met 20 screenshots in elke band:

| Band | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Makkelijk | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Basis | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Midden | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| Gevorderd | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Moeilijk | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Ling houdt stand op gevorderde schermen en daalt dan naar tien slagingen in de moeilijke band. Categorieën onthullen specifiekere sterke en zwakke punten; elke heeft slechts vijf cases, dus één resultaat verandert het percentage met twintig punten.

| Categorie | Ling slagingen / 5 | Beste individuele Qwen slagingen / 5 |
| --- | ---: | ---: |
| Meertalige OCR | **3** | 2 |
| Agenda | 5 | 5 |
| Grafieken lezen | 5 | 5 |
| Formuliervalidatie | 1 | 1 |
| Modal-overlays | 0 | 1 |
| Toestembanners | 2 | 5 |
| Occlusie en contrast | 2 | 5 |

Meertalige OCR is Lings duidelijkste categorievoordeel in dit kleine corpus. Het evenaart de perfecte resultaten voor agenda, grafiek, tabel en kanban, maar lost de gebruikelijke overlay- en validatiefouten van het budgetsegment niet op. **Alle achttien screenshots die voor elk Qwen-model faalden, falen ook voor Ling.** Zijn zeven unieke slagingen tegenover een van de toonaangevende Qwen-referenties komen elders voor; Ling toevoegen neemt die gedeelde faalset niet weg.

## Zeer goedkoop, met een configuratievraag

Alle Ling-antwoorden gebruiken de vastgelegde promotietarieven van Novita van 7 oktober: **$0.021/M invoer, $0.0616/M uitvoer en $0.0042/M gecachete invoer**, aangeprezen als 72% korting. Gebruik rapporteert **20,480 cached prompttokens**, of **17.0%** van het prompttotaal. De waargenomen factuur weerspiegelt dus zowel de promotie als deze cachetoestand. Het is geen toekomstige prijsgarantie of een speedtest zonder cache.

Tegen de gemeten factuur zouden 1,000 equivalente screenshots ongeveer **$0.054** kosten, uitgaande van hetzelfde tokengebruik, dezelfde tarieven en cacheomstandigheden. Dat is ruwweg vier keer goedkoper dan de opgeslagen 32B Instruct-run en 4.5 keer goedkoper dan 30B-A3B Instruct. Lings succesvolle verzoeken hebben een **mediaan van 3.46 seconde** en een **p95 van 4.88 seconde**, terwijl de volledige tabel gemiddelden behoudt voor vergelijkbaarheid.

Voor precies dit productiecontract behoudt Qwen3-VL-30B-A3B Instruct de beter gemeten combinatie van strict passes en latentie. Ling biedt een aanmerkelijk lagere factuur met competitieve slagingen, maar vraagt expliciete aandacht voor redeneringscontrole, afkappen en uitvoervalidatie. De lage prijs maakt die vervolgstap de moeite waard; de huidige run vestigt al een nuttig budgetvisionresultaat zonder te beweren dat de servingconfiguratie optimaal is.

## Ruwe resultaten en reproductie

De [100 ruwe Ling-cases en samenvatting](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) bevatten finale tekst, volledige ruwe SSE-streams, gebruik, provider, finishreden, latentie, promptmetadata en image-hashes. De [aparte preflight](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production) is ook vastgelegd. Screenshots blijven in het gedeelde corpus; credentials en authorization-headers ontbreken.

De [vergelijkings- en auditartefacten](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) bevatten alle zeven rijen, passverschillen op case-niveau, gearchiveerde rubrieken, fixture- en bronhashes, endpointmetadata en de historische regressiecontrole. De ongewijzigde beoordeelaar wordt op alle 700 gescoorde screenshots toegepast.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Voor een nieuwe live-run stelt u `VISION_PROBE_KEY` in de procesomgeving en kiest u een nieuw tag zodat de vastgelegde antwoorden intact blijven:

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Labels: #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain

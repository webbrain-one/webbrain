---
title: >
  Qwen3.8 Flash vs GLM-5.3 Flash: het budget-multimodale niveau is opnieuw ingesteld
slug: qwen38-flash-vs-glm53-flash
sortOrder: -270
date: 2026-08-27
readTime: 9 min read
description: >
  We hebben Qwen3.8 Flash en GLM-5.3 Flash getest op 400 WebBrain-browseragent-cases. Beide zijn enorme multimodale MoE's met kleine actieve paden, context van een miljoen tokens en vrijwel identieke nominale prijzen. Qwen wint op vision; GLM wint op kosten onder een tijdelijke lanceerkorting.
excerpt: >
  Qwen3.8 Flash bereikt 79 strikte vision-passes en een mediane planner-tijd van 2.55 seconde. GLM-5.3 Flash komt op 76 vision-passes, volgt vaker de canonieke eerste route en kost de helft zolang de promotie van 50% voor de lancering loopt.
titleTag: >
  Qwen3.8 Flash vs GLM-5.3 Flash browserbenchmark - WebBrain-blog
ogTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: 400 tests met browseragenten
ogDescription: >
  Twee nieuwe multimodale MoE's, 400 WebBrain-cases, nul fouten in de definitieve resultaten. Qwen wint op visionkwaliteit en testsnelheid; GLM wint op promotiekosten en vision-latentie.
twitterTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: het budgetniveau is opnieuw ingesteld
twitterDescription: >
  Qwen: 79/100 vision en een mediane planner-tijd van 2.55s. GLM: 76/100 vision en een tijdelijk prijsvoordeel van 50%. Architectuur, prijzen en alle WebBrain-resultaten.
keywords:
  - Qwen3.8 Flash
  - GLM-5.3 Flash
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - cheap AI API
  - WebBrain
tags:
  - Qwen 3.8 Flash
  - GLM-5.3 Flash
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Twee releases die binnen enkele uren verschenen, maakten de oude shortlist van budget-multimodale modellen ouderwets.** Qwen3.8 Flash en GLM-5.3 Flash zijn geen kleine modellen. Het zijn enorme sparse systemen die per token slechts een klein deel van hun weights uitvoeren, tekst, afbeeldingen en video accepteren en contextvensters van ruwweg een miljoen tokens bieden. Op OpenRouter zijn hun normale tokenprijzen vrijwel identiek. We hebben beide door de tekstplannersuite met 100 cases en de production visionsuite met 100 cases van WebBrain gestuurd: **400 definitieve case-resultaten, nul fouten**. Qwen won op visionkwaliteit en testsnelheid. GLM volgde onze canonieke first-action-hint vaker, antwoordde sneller op screenshots en was alleen goedkoper omdat de lanceerprijs tijdelijk met de helft is verlaagd.
---

## Het korte oordeel

Dit zijn allebei geloofwaardige backends met één model voor een browseragent. Geen van beide gedraagt zich als een checkpoint van de koopjesbak.

| Model | Tekstplanner | Browser-vision | Beste reden om ervoor te kiezen |
| --- | --- | --- | --- |
| **Qwen3.8 Flash** | 97 tool calls + 3 afsluitende prozantwoorden; mediaan 2.55s | **79 strikte passes**, rubric-gemiddelde **94.8%** | Betere vision overall en veel snellere tekstplanning |
| **GLM-5.3 Flash** | **100 tool calls**; meer canonieke eerste routes | 76 strikte passes, rubric-gemiddelde 93.8%; **mediaan 5.49s** | Snellere screenshots en uitzonderlijke promotieprijzen |

Het belangrijke woord bij deze prijzen is **promotie**. Op 27 augustus 2026 listte [OpenRouter GLM-5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) voor **$0.075 per miljoen inputtokens en $0.25 per miljoen outputtokens**. Dat is een tijdelijke korting van 50% die loopt tot 9 september 2026. De beoogde nominale prijs is $0.15/$0.50, vrijwel hetzelfde als [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash) met $0.16/$0.47.

GLM is dus niet fundamenteel een model voor de halve prijs naast Qwen. Het is een even duur model dat nu een lanceersticker met halve prijs draagt.

## Twee verschillende manieren om een reusachtig model goedkoop te maken

"Flash" stond vroeger voor een klein dense checkpoint of een agressief gedestilleerde variant. Deze twee releases kiezen een interessantere route: houd een grote pool aan capaciteit en maak de actieve berekening per token veel kleiner.

| Model | Gepubliceerde taalarchitectuur | Actief per token | Lagen | Ontwerp voor lange context | Context bij OpenRouter |
| --- | ---: | ---: | ---: | --- | ---: |
| Qwen3.8 Flash | 125B hoofdmodel, plus 51B n-gram embeddings en een 4B multi-token-prediction-head | **6B** | 48 | Gated DeltaNet + Qwen Sparse Attention | 1,000,000 |
| GLM-5.3 Flash | 320B sparse MoE | **18B** | 45 | lineaire attention + sparse attention + IndexPool | 1,310,720 geadverteerd; de route van de provider stopt rond 1M |

Die totalen vragen om context. “6B actief” betekent niet dat Qwen een download van 6B is, en “18B actief” maakt van GLM geen checkpoint van consumentengrootte met 18B. De weights zijn nog steeds groot. Wat klein wordt, is de **hot path**: de parameters en attention-berekeningen die bij het genereren van elk token worden aangeraakt. Dat maakt hosted inference goedkoop en maakt onconventionele lokale inzet—cold capaciteit uitbesteden terwijl het actieve pad snel blijft—interessant.

### Qwen: 6B actief, met geheugen buiten het hete pad

De productieroute `qwen/qwen3.8-flash` is gebaseerd op de open [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next)-release, met productiefuncties zoals een standaardcontext van 1M en ingebouwde tools. Qwen noemt Flash-Next een vroege voorproef van de architectuur achter Qwen4.

De 48 lagen herhalen een 3:1-patroon: drie Gated DeltaNet-lagen gevolgd door één Qwen Sparse Attention-laag, met na beide MoE-blokken. DeltaNet comprimeert de lopende geschiedenis tot een state met vaste omvang; sparse attention haalt periodiek precieze informatie op uit de bredere context. Per token worden slechts 6B van de 125B parameters van het hoofdmodel actief.

Het vreemdere idee is de extra **n-gram embedding table met 51B parameters**. Qwen bewaart nuttige patronen van korte zinsdelen in een grote lookup-structuur die goedkoop te indexeren is en makkelijker uit te besteden dan normale transformer-berekeningen. De capaciteit groeit zonder bij elk token elke parameter door de accelerator te jagen. Dit is geen klein model. Het is een groot model dat zo is ontworpen dat het grootste deel van zijn omvang computationeel stil is.

### GLM: een groter actief pad, maar de helft van het aantal lagen van zijn voorganger

[GLM-5.3 Flash](https://huggingface.co/zai-org/GLM-5.3-Flash) is het eerste native multimodale model in de GLM-5-familie. Het heeft 320B parameters in totaal, 18B actief per token en 45 lagen. Z.ai vergelijkt dat met de 355B totaal, 32B actief en 92 lagen van GLM-4.5: vergelijkbare opgeslagen capaciteit, bijna de helft van de actieve parameters en ruwweg de helft van de diepte.

GLM mixt ook lineaire en sparse attention. Lineaire attention onderhoudt lokale state goedkoop; sparse attention reikt terug naar de globale context. IndexPool vermindert het geheugengebruik en de latentie van de sparse indexer zelf door zijn keys te poolen, terwijl Manifold-Constrained Hyper-Connections het residual path verbreden zonder de gebruikelijke scalingboete te betalen. [Z.ai meldt](https://z.ai/blog/glm-5.3-flash) 3× minder attention-compute en een 4.4× kleinere gemiddelde KV-cache dan volledige GLM-5.3.

Beide architecturen komen uit bij hetzelfde productvoorstel: houd genoeg totale capaciteit voor modern code-, agent- en visueel werk, maar stop met het betalen van prijzen van dense modellen om die te gebruiken.

## Prijzen op OpenRouter: na de actie vrijwel gelijk

Prijzen van OpenRouter per miljoen tokens op 27 augustus:

| Model | Input nu | Output nu | Cache-read nu | Normale input / nominale input | Normale output / nominale output |
| --- | ---: | ---: | ---: | ---: | ---: |
| `z-ai/glm-5.3-flash` | **$0.075** | **$0.25** | $0.015 | $0.15 | $0.50 |
| `qwen/qwen3.8-flash` | $0.16 | $0.47 | $0.016 | $0.16 | $0.47 |

Tegen nominale prijzen is de input van GLM zes procent goedkoper en de output zes procent duurder. Voor de meeste echte workloads valt dat in dezelfde prijsklasse. Het huidige verschil van twee-op-een is een lanceerpromotie, geen architectuurwet; budgetbeslissingen op basis van de kolom met de korting moeten een vervaldatum bevatten.

Onze runs laten ook zien waarom nominale tarieven niet de hele rekening bepalen. Beide tekst-runs meldden meer dan 2.4M gecachte prompttokens, omdat de WebBrain-systeemprompt en de toolschemas zich herhalen. Qwen produceerde minder completiontokens bij de tekstplanner, terwijl de twee vision-runs vrijwel exact even veel produceerden. De exacte mix van de workload bepaalt welke van de bijna identieke nominale prijzen goedkoper uitvalt.

## Wat we hebben uitgevoerd

Beide model-ID's zijn op 27 augustus 2026 via hetzelfde OpenRouter-account bediend.

De **reguliere LLM-run** gebruikte het corpus met 100 Chrome-first-action-cases van WebBrain op Full-tier: de huidige Act/Ask-prompts, native OpenAI-compatibele toolschemas, temperatuur 0.15 en geen override van de reasoning-inspanning. Er wordt één response vastgelegd en de tool niet uitgevoerd. De canonieke `idealFirstToolCall` is een deterministische routinghint, geen volledige end-to-end-scores voor succes; een model dat veilig de accessibility tree leest voordat het klikt, kan de hint missen en toch de live-taak correct afronden.

De **vision-run** gebruikte de 100 browserscreenshots van WebBrain en exact het production vision-contract: de meegeleverde prompt met zes secties, temperatuur 0, maximum 800 tokens, gewogen fact checks en gating op kritieke feiten. Een strikte pass vereist zowel genoeg gewogen bewijs als elk kritiek feit.

Twee tekstverzoeken en twee visionverzoeken aan Qwen botsten met tijdelijke upstream 429 rate limits. Alle vier slaagden bij een nieuwe poging. Elk definitief case-bestand is compleet en er is geen API-sleutel in de resultaten opgeslagen.

De aparte multi-turn-herstelsuite met 100 cases hebben we bij deze run niet meegenomen.

## Vision: Qwen wint met drie, GLM wint de klok

| Model | Strikte passes | Rubric-gemiddelde | Mediaan | p95 | Outputtokens | Gemeten kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.041 |
| **GLM-5.3 Flash** | 76 / 100 | 93.8% | **5.49s** | **8.92s** | 45.1K | **$0.021 promotie** / ~$0.042 nominaal |

De voorsprong van Qwen op kwaliteit is echt maar klein: drie strikte passes en net onder één rubric-punt. De latentievoorsprong van GLM is groter. Op de mediaan antwoordde het op een screenshot ruwweg drie seconden eerder en zijn p95 bleef onder de mediaan van Qwen plus een halve seconde.

De moeilijkheidscurve laat zien waar het verschil van drie passes vandaan komt:

| Moeilijkheidsniveau | Qwen3.8 Flash | GLM-5.3 Flash |
| --- | ---: | ---: |
| Makkelijk | 70% | **80%** |
| Basis | **85%** | 70% |
| Gevorderd | 85% | 85% |
| Expert | 80% | 80% |
| Uitdagend | **75%** | 65% |

Qwen is sterker aan de moeilijke kant en drastisch beter op authenticatieschermen: 5/5 strikte passes tegenover 2/5 voor GLM. GLM wint foto-begrip met 5/5 tegen 4/5, meertalige OCR met 3/5 tegen 2/5 en zoekresultaten met 5/5 tegen 4/5.

De overlap is onthullend. Beide slagen voor 72 cases. Qwen slaagt alleen voor zeven; GLM alleen voor vier; beide falen op 17. De gedeelde blinde vlekken zijn dezelfde die al verschillende modelgeneraties overleven: **beide scoren 0/5 op modal overlays en 1/5 op formuliervalidatie**. Meer parameters en nieuwere attention lossen niet automatisch een kleine inlinefout op die aan het verkeerde veld gekoppeld is, of een dialoog waarvan de blokkade precies beschreven moet worden.

## Tekstplanning: Qwen is sneller, GLM volgt vaker de hint

| Model | Tool calls | Ideale naam of afsluitend antwoord | Exact ideaal | Eerst de boom | Mediaan | p95 | Gemeten kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **GLM-5.3 Flash** | **100** | **41** | **13** | 48 | 7.24s | 16.49s | **$0.045 promotie** / ~$0.089 nominaal |
| **Qwen3.8 Flash** | 97 + 3 afsluitend proza | 36 | 12 | 54 | **2.55s** | **11.54s** | $0.057 |

De drie prozantwoorden van Qwen waren kennisvragen waarbij de verwachte afsluitende actie `done` was; als je die als aanvaardbare afsluitende antwoorden telt, komt Qwen op 36 ideale namen of afsluitende uitkomsten. GLM zendt bij elke case een gestructureerde tool en komt zo op 41 canonieke toolnamen.

De lage exacte totalen vragen dezelfde voorzichtigheid als bij elke first-action-article die we publiceren. Veel misses zijn onschuldige argumentverschillen, zoals een slash aan het einde, een expliciete read-limiet of equivalente URL-encoding. Belangrijker is dat beide modellen vaak `get_accessibility_tree` kiezen waar de deterministische hint een directe klik verwacht. GLM doet dat 48 keer en Qwen 54 keer. In een live browserloop is lezen vóór handelen vaak verstandig; deze harness meet de conformiteit van de dispatch, niet de definitieve voltooiing van de taak.

Het helderdere operationele onderscheid is snelheid. De mediaan van 2.55 seconden van Qwen is uitstekend voor een multimodaal model met 6B actief dat de volledige WebBrain-prompt en set tools draagt. GLM is meer dan twee keer zo traag op tekst, ook al is het aanzienlijk sneller op de screenshot-route die we hebben getest. Planning door de provider, vision-voorverwerking, cachegedrag en modelarchitectuur dragen allemaal bij; “Flash” is niet één universele latentieklasse.

## De oude budget-shortlist van Qwen is verouderd

Vijf dagen geleden eindigde onze [budgetvergelijking van zes Qwen-modellen](/blog/qwen-budget-vision-openrouter) met Qwen3-VL-32B Instruct op 69 strikte passes en Qwen3-VL-30B-A3B Instruct op 68. Dat waren goede resultaten. Ze zijn inmiddels voorbijgestreefd door twee general-purpose modellen die ook serieus tekstplannen, context van een miljoen tokens, image input en video input aankunnen.

| Model | Vision-passes | Rubric-gemiddelde | Gemiddelde latentie | Kosten / 100 vision-cases |
| --- | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79** | **94.8%** | 8.8s | $0.041 |
| **GLM-5.3 Flash** | 76 | 93.8% | 5.9s | **$0.021 promotie** / ~$0.042 nominaal |
| Muse Glimmer 30B | 73 | 93.3% | 16.1s | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | $0.022 |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | $0.024 |

Tegen de huidige promotieprijs van GLM is het nieuwere 320B-A18B-model **per token goedkoper dan elke Qwen-route in die oude budgettabel**, terwijl het de beste score voor strikte passes met zeven overtreft. Qwen3.8 Flash kost ongeveer twee cent meer per 100 screenshots dan de oude instruct-specialisten, maar koopt tien extra passes ten opzichte van de 32B-leider en vervangt een aankoopbeslissing die alleen over vision ging door een moderne multimodale generalist.

Er is niet langer een goede reden om op OpenRouter als eerste naar de archaïsche budgetroutes van Qwen3-VL te grijpen. De uitzonderingen zijn beperkt en meetbaar: Qwen3-VL-30B-A3B blijft de winnaar op latentie met 2.2 seconden, en Qwen3-VL-32B blijft de absolute optie van twee cent. Als die laatste milliseconden of centen de bindende beperking zijn, houd ze dan. Voor een nieuwe, algemene browseragent-inzet geeft de huidige Flash-generatie je een groter capability-surface en aanmerkelijk betere vision zonder het budgetniveau te verlaten.

## Welke moet je aanroepen?

- **Beste enkele hosted standaard:** Qwen3.8 Flash. Het wint op strikte visionkwaliteit, heeft de sterkere ondergrens bij uitdagende cases en de mediaan van zijn tekstplanner is minder dan de helft van die van GLM.
- **Beste prijs-kwaliteit tijdens de lanceerpromotie:** GLM-5.3 Flash. Het ligt iets achter op visionkwaliteit maar is sneller op screenshots, zendt bij elke planner-case een tool en kost nu de helft van het beoogde nominale tarief.
- **Beste keuze na de promotie:** beschouw ze als vrijwel gelijk op tokenprijs. Kies Qwen voor de hitscore op vision en de tekstlatentie; kies GLM voor screenshotlatentie en iets betere conformiteit aan de canonieke eerste route.
- **Beste gesplitste WebBrain-setup vandaag:** Qwen is de snellere tekstplanner; GLM is de snellere vision-sub-call. WebBrain kan die rollen apart configureren als latentie belangrijker is dan overal één model-ID gebruiken.

De grotere les is architectureel. De bruikbare metriek voor kleine modellen is niet langer het getal in de modelnaam. Qwen bevat ver meer dan honderd miljard parameters in het hoofdmodel en activeert er zes miljard. GLM bewaart 320 miljard en activeert er achttien. Beide kunnen veel capabeler zijn dan de 8B en 30B budgetcheckpoints van gisteren, zonder dat elk gegenereerd token door het hele model hoeft te lopen.

Het budgetniveau is niet alleen een beetje beter geworden. Het is veel groter, veel moderner en—in het tijdelijke geval van GLM—nog goedkoper geworden.

## Ruwe resultaten

```text
test/llm/results/2026-08-27-openrouter-full_chrome_qwen_qwen3.8-flash
test/llm/results/2026-08-27-openrouter-full_chrome_z-ai_glm-5.3-flash
test/vision/results/2026-08-27-openrouter-full_qwen_qwen3.8-flash_production
test/vision/results/2026-08-27-openrouter-full_z-ai_glm-5.3-flash_production
```

De benchmarkharness, screenshots, rubrics en resultaatbestanden staan in [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) en [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Tags: #Qwen38Flash #GLM53Flash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain

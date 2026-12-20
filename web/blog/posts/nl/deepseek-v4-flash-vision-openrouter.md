---
title: >
  DeepSeek V4 Flash Vision Exp getest: een uitstekende planner met experimentele ogen
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  We testten DeepSeek V4 Flash Vision Exp in 200 browseragentgevallen van WebBrain. De tekstplanning verslaat Qwen3.8 Flash en GLM-5.3 Flash, maar de experimentele vision-route blijft achter bij beide.
excerpt: >
  DeepSeek V4 Flash Vision Exp levert van onze drie nieuwe Flash-modellen de beste routering van de eerste actie en een planner-mediaan van 2.60 seconden. De visionkant is snel, maar slechts 68 van 100 screenshots halen de strenge rubriek.
titleTag: >
  DeepSeek V4 Flash Vision Exp benchmark op OpenRouter - WebBrain-blog
ogTitle: >
  DeepSeek V4 Flash Vision Exp: 200 tests met browseragenten
ogDescription: >
  Een MoE met 284B totale en 13B actieve parameters wint onze vergelijking in tekstplanning, maar blijft voor browser vision achter op Qwen en GLM. Architectuur, dynamische prijzen, latentie, kosten en ruwe resultaten.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp: snelle planner, experimentele ogen
twitterDescription: >
  45 canonieke-of-terminale planneruitkomsten, 16 exacte routes en een mediaan van 2.60s. Vision is snel met een mediaan van 5.13s, maar haalt slechts 68/100 strenge slagen.
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **De experimentele multimodale route van DeepSeek is een betere browserplanner dan de naam doet vermoeden—and een zwakker visionmodel dan de naam zou suggereren.** We stuurden `deepseek/deepseek-v4-flash-vision-exp` door de corpus met 100 Chrome-planninggevallen en 100 screenshots met production-prompt van WebBrain op OpenRouter. Alle 200 aanvragen werden voltooid. DeepSeek produceerde meer canonieke eerste acties dan Qwen3.8 Flash of GLM-5.3 Flash, evenaarde de uitstekende planner-latentie van Qwen en leverde de beste p95. Op screenshots was het de snelste van de drie, maar de strenge kwaliteit daalde naar **68/100**, elf slagen achter Qwen. Dit is een sterk agentisch tekstmodel met bruikbare experimentele ogen—nog niet de beste multimodale alleskunner als standaard.
---

## Het korte oordeel

DeepSeek V4 Flash Vision Exp splitst zich helder in twee persoonlijkheden:

| Rol | Resultaat DeepSeek | Positie onder de drie Flash-modellen |
| --- | ---: | --- |
| Tekstplanning | **45** ideale-naam-of-terminale uitkomsten; **16** exacte ideaalbeelden | **Beste routeringstrouw** |
| Planner-latentie | mediaan 2.60s; **p95 van 8.55s** | Op de mediaan vrijwel gelijk aan Qwen; beste latentie in de staart |
| Browser vision | 68 strenge slagen; gemiddelde rubriek 89.5% | Derde, achter de 79 van Qwen en de 76 van GLM |
| Vision-latentie | **mediaan 5.13s; p95 7.60s** | **Snelste** |
| Waargenomen kosten | $0.0942 voor alle 200 aanroepen | In onze run iets lager dan Qwen; hoger dan GLM in promotie |

De route is logisch wanneer tekst, coding, redeneren of toolgebruik domineert en screenshots incidenteel zijn. Als browser vision een volwaardige workload is, blijft Qwen3.8 Flash de sterkere standaard in één model. Als rollen opgesplitst kunnen worden, is DeepSeek een aantrekkelijke planner in combinatie met een betere vision-specialist.

## Wat zit er echt achter de vision-route?

[OpenRouter beschrijft DeepSeek V4 Flash Vision Exp](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp) als een experimentele versie van [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731) met beeldondersteuning. Het accepteert tekst en afbeeldingen, geeft tekst terug, biedt een contextvenster van 1,048,576 tokens en ondersteunt toolaanroepen plus `low`, `high` en `max` redeneer-inspanning.

Het goed gedocumenteerde deel is de tekstbackbone. De exacte vision-aanhechting is publiek nog niet gedocumenteerd. OpenRouter zegt dat de route beeldbegrip toevoegt terwijl de tekstcapaciteiten van het basismodel behouden blijven, maar noch de vermelding daar noch het publieke 0731-modelkaart van DeepSeek specificeert de visuele encoder, de projector, het image-tokenbudget of de multimodale trainingsopzet. Die details moet je niet uit marketingtekst terugrekenen, dus dit artikel behandelt de vision-stack als een gemeten black box.

### Een model van 284B met een heet pad van 13B

De onderliggende [DeepSeek V4-architectuur](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) is een ijle mixture of experts met **284 miljard kernparameters en 13 miljard geactiveerd per token**. Het is enorm in opgeslagen capaciteit maar Flash-groot in live berekening. De instruct-checkpoint bewaart MoE-expertgewichten in FP4 terwijl de meeste attention-, normalisatie- en routerparameters FP8 blijven.

DeepSeek combineert twee mechanismen voor lange context:

- **Compressed Sparse Attention (CSA)** haalt een kleine set relevante posities op in plaats van dicht over de hele sequentie te attenden.
- **Heavily Compressed Attention (HCA)** onderhoudt een veel kleinere representatie van bredere geschiedenis.

Het officiële rapport zegt dat de V4-familie een context van een miljoen tokens bereikt, terwijl het Pro-model op die lengte 27% van de single-token inferentie-FLOPs van DeepSeek V3.2 en 10% van diens KV-cache gebruikt. Manifold-Constrained Hyper-Connections versterken de signaalstroom door lagen heen, en de trainingsstack is overgegaan naar de Muon-optimizer. DeepSeek pre-trainde V4 op meer dan 32 biljoen tokens, kweekte domeinspecifieke experts met supervised fine-tuning en GRPO, en consolideerde ze vervolgens via on-policy distillatie.

De 0731-revisie voegt **DSpark speculative decoding** toe aan de checkpoint. Het modelkaart van DeepSeek zegt dat doel- en draftcomponenten samen worden meegeleverd en in vLLM per stap zeven speculatieve tokens kunnen voorstellen. Dit verklaart ook een anders verwarrend paar cijfers: OpenRouter beschrijft de kern als 284B/13B, terwijl de Hugging Face-metadata voor de 0731-repository na de aangehechte speculatieve module ongeveer 304B opgeslagen parameters rapporteert. Die uitleg is een afleiding uit de gepubliceerde checkpointstructuur, niet een aparte parameterclaim van DeepSeek.

Dit is het belangrijke architectonische punt: DeepSeek V4 Flash is geen klein model. Het is een zeer groot ijel model, ontworpen om slechts een klein deel van zijn capaciteit heet te houden, lange-contextgeheugen agressief te comprimeren en tijdens decoding vooruit te speculeren.

## De prijzen van OpenRouter hebben een klok eraan vast

Op 27 augustus 2026 noemde de models-API van OpenRouter deze standaardtarieven:

| Model | Invoer / 1M | Uitvoer / 1M | Cachelezen / 1M | Context |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 promotie** | **$0.25 promotie** | $0.015 | 1,310,720 |

DeepSeek is niet de goedkoopste route in deze groep. Tegen standaardtarieven kost de uncached invoer 47% meer dan bij Qwen en de uitvoer 40% meer. De tijdelijke lanceerpromotie van GLM maakt het verschil veel groter.

Er is ook een ongebruikelijke overschrijving per dagdeel. Het live modelrecord van OpenRouter verdubbelt DeepSeek Vision Exp naar **$0.44 invoer, $1.32 uitvoer en $0.014 cachelezen per miljoen tokens** op werkdagen van **01:00–04:00 UTC** en **06:00–10:00 UTC**. In het weekend en in de overige uren op werkdagen geldt het standaardtarief. Een kostenmodel voor productie moet daarom UTC-planning meenemen, niet alleen de prijs uit de kop.

Onze tests draaiden buiten die piekvensters. OpenRouter rapporteerde:

| Workload | Prompt-tokens | Completion-tokens | Waargenomen kosten |
| --- | ---: | ---: | ---: |
| 100 aanroepen tekstplanner | 2.587M | 25.2K | $0.0495 |
| 100 vision-aanroepen in productie | 75.1K | 50.7K | $0.0447 |
| **Totaal** | **2.662M** | **76.0K** | **$0.0942** |

Dat totaal was ongeveer vier procent lager dan onze Qwen-run, ondanks de hogere listtarieven van DeepSeek, vooral omdat providers afbeeldingen anders tokeniseren en afrekenen. Het lag 43% boven de promotiefactuur van GLM. Beschouw die waargenomen totalen als metingen van route en workload, niet als vervanging van tokenprijzen.

## Wat we draaiden

De **gewone LLM-benchmark** gebruikte de corpus met 100 Chrome-eerste-actiegevallen van WebBrain op Full-tier. Elke case bevat de actuele systeemprompt, de pagecontext en de OpenAI-compatibele toolschema's uit productie. De runner vangt één respons af en voert de actie niet uit. We gebruikden dezelfde temperatuur en geen overschrijving van de redeneer-inspanning als bij de vergelijking van Qwen3.8 Flash en GLM-5.3 Flash.

De canonieke `idealFirstToolCall` is bewust een routeringshint, geen volledige taakscore. Een voorzichtig model kan de toegankelijkheidsboom inspecteren waar de fixture onmiddellijk klikken verwacht en toch goed presteren in een live loop. Exacte overeenkomsten zijn nuttig voor regression testing, maar niet gelijk aan end-to-end browsersucces.

De **vision-benchmark** stuurde 100 browserscreenshots door de exacte production-vision-contract van WebBrain: een vaste systeemprompt met zes secties, temperatuur 0, een maximum van 800 tokens, gewogen feitchecks en gating op kritieke feiten. Een strenge slag vereist zowel de scoredrempel als elk kritiek feit.

DeepSeek adviseert temperatuur 1.0 en grotere redeneerbudgetten voor zijn moeilijkste agentische taken. Die instellingen hebben we bewust niet overgenomen: deze run meet het model onder de normale snelle planner- en screenshotpaden van WebBrain, appels-per-appel met de andere twee modellen—niet het plafond van de maximale redeneer-inspanning van DeepSeek.

Alle 200 aanvragen kwamen succesvol terug. In de opgeslagen resultaten komt geen API-sleutel of authorization-header voor.

## Tekstplanning: DeepSeek neemt de leiding

| Model | Toolaanroepen | Ideale naam of terminaal antwoord | Exact ideaal | Eerst de boom | Mediaan | p95 | Waargenomen kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 7 responsen in proza | **45** | **16** | **43** | 2.60s | **8.55s** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24s | 16.49s | **$0.0446 promotie** |
| Qwen3.8 Flash | 97 + 3 responsen in proza | 36 | 12 | 54 | **2.55s** | 11.54s | $0.0572 |

DeepSeek wint beide trouw-kolommen. Het koos in 39 gevallen de verwachte toolnaam en gaf in zes `done`-gevallen een correct terminaal proza-antwoord, wat 45 ideale-naam-of-terminale uitkomsten opleverde. Zestien aanroepen kwamen ook exact overeen met de canonieke argumenten. Het lagere totaal aan gestructureerde aanroepen is minder zorgwekkend dan het op het eerste gezicht lijkt: zes van de zeven proza-responsen waren het juiste terminale antwoord, terwijl de zevende in gewone tekst om de verwachte verduidelijking vroeg in plaats van de tool `clarify` aan te roepen.

Het leest de toegankelijkheidsboom ook minder reflexmatig. DeepSeek koos 43 keer eerst voor `get_accessibility_tree`, tegen 48 voor GLM en 54 voor Qwen. Dat helpt de canonieke trouw wanneer directe navigatie of een gespecialiseerde tool al gerechtvaardigd is, hoewel eerst lezen in een echte browsersessie nog steeds verstandig kan zijn.

Latentie is de decisievere winst. Qwen blijft op de mediaan 43 milliseconden sneller—functioneel een gelijkspel—maar DeepSeek verkort de p95 van Qwen met drie seconden en die van GLM met bijna acht. Over de hele set nam DeepSeek gemiddeld 3.46 seconden per respons.

Het resultaat past bij de positionering van de 0731-release. DeepSeek heeft Flash specifiek opnieuw post-getraind voor agentisch werk en levert native toolschema's plus een module voor speculatieve decoding. In onze harness tonen die verbeteringen zich als zowel betere discipline in de eerste route als een strakkere latentiestaart.

## Vision: snelste, maar elf slagen achter Qwen

| Model | Strenge slagen | Gemiddelde rubriek | Mediaan | p95 | Uitvoertokens | Waargenomen kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13s** | **7.60s** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49s | 8.92s | 45.1K | **$0.0211 promotie** / ~$0.042 lijst |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.0411 |

DeepSeek is onbetwistbaar snel. Het is iets sneller dan GLM op zowel de mediaan als de p95 en aanmerkelijk sneller dan Qwen. Maar het kwaliteitsverschil is te groot om weg te wuiven als drempelruis: DeepSeek verliest acht strenge slagen op GLM en elf op Qwen, terwijl de gemiddelde rubriek meer dan vier punten onder die van Qwen duikt.

De moeilijkheidscurve maakt het patroon zichtbaar:

| Moeilijkheid | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Makkelijk | 70% | **80%** | 70% |
| Basis | 75% | 70% | **85%** |
| Middel | 75% | **85%** | **85%** |
| Gevorderd | 65% | **80%** | **80%** |
| Veeleisend | 55% | 65% | **75%** |

De experimentele route houdt stand bij gewone formulieren, tabellen en dashboards, maar degradeert sneller naarmate screenshots dicht, meertalig, afgeschermd of kalibratie-intensief worden. Bij toastmeldingen, consent-banners, grafieken lezen, databellen en kanbanborden slaagde het in alle vijf gevallen. Voor authenticatie, agenda en meertalige OCR haalde het slechts 2/5, voor formuliervalidatie 1/5 en voor modale overlays 0/5.

Sommige van die mislukkingen zijn gedeeld. Qwen en GLM scoorden in dezelfde run ook 0/5 op modale overlays en 1/5 op formuliervalidatie. De vision-route is daar niet uniek kapot. De scherpere zorg is de veeleisende band, waar Qwen 15 slagen behoudt, GLM 13 en DeepSeek 11.

Met 68 strenge slagen landt DeepSeek precies naast het oudere resultaat van Qwen3-VL-30B-A3B en één achter Qwen3-VL-32B uit onze [vision-vergelijking voor lage budgetten](/blog/qwen-budget-vision-openrouter). Dat is respectabel voor een pas aangehechte experimentele capaciteit, maar het zet de budgettier voor vision niet opnieuw op, zoals Qwen3.8 Flash en GLM-5.3 Flash dat deden.

## De juiste manier om het in te zetten

- **Beste reden om voor DeepSeek te kiezen:** browseragenten met veel tekst. Het leidt de canonieke routering, evenaart de mediaan van Qwen bijna en heeft de beste p95.
- **Beste multimodale standaard in één model:** Qwen3.8 Flash. Diens planner is op de mediaan net zo responsief en diens visionkwaliteit is aanmerkelijk sterker.
- **Beste huidige prijs voor frequente screenshots:** GLM-5.3 Flash zolang de lanceerkorting loopt. Het behoudt het meeste van de kwaliteit van Qwen, nadert de vision-snelheid van DeepSeek en kost vandaag veel minder.
- **Beste opgesplitste configuratie:** DeepSeek als hoofdplanner, met Qwen of GLM voor de beschrijving van screenshots. WebBrain kan de twee rollen apart configureren.

DeepSeek V4 Flash Vision Exp is nog steeds bruikbaar als endpoint met één model wanneer afbeeldingen incidenteel zijn en wisselen van provider ongewenst is. Het accepteert de afbeelding, produceert snel een gestructureerde beschrijving en houdt de uitstekende agentische backbone van V4 Flash beschikbaar voor de rest van de loop. Het `exp`-achtervoegsel van de model-ID moet je serieus nemen: de vision-stack is meetbaar en functioneel, maar nog niet zo volwassen als de tekstkant.

## Ruwe resultaten

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

De benchmarkharness, screenshots, rubrieken en volledige resultaatbestanden staan in [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) en [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision). De direct vergelijkbare analyse van Qwen3.8 Flash en GLM-5.3 Flash staat in [onze eerdere post](/blog/qwen38-flash-vs-glm53-flash).

Tags: #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain

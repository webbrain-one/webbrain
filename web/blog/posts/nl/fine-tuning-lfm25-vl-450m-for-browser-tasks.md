---
title: >
  Van 16K naar 50K browser-screenshots: LFM2.5-VL-450M finetunen
slug: fine-tuning-lfm25-vl-450m-for-browser-tasks
sortOrder: -230
date: 2026-08-22
readTime: 10 min read
description: >
  Hoe WebBrain het vision-language-model van 450M van Liquid AI veranderde in een browserspecialist met een beoordeeld eerste dataset van 16,646 voorbeelden, een gerichte tweede dataset van 50,000 voorbeelden, LoRA en een achtergehouden test van 100 gevallen.
excerpt: >
  Het ruwe 450M-model begon bijna op nul tegen de strikte browserovereenkomst van WebBrain. Twee datarondes brachten het naar 44/100 in het uitgebrachte WebGPU-pakket—boven een 3B LFM-run en in dezelfde band als veel grotere Qwen- en Gemma-modellen.
titleTag: >
  LFM2.5-VL-450M finetunen voor browsertaken - WebBrain-blog
ogTitle: >
  Van 16K naar 50K screenshots: WebBrain VL 2 450M bouwen
ogDescription: >
  Een reproduceerbaar verslag van de data, de LoRA-training, de validatie, de ONNX-export en de browserbenchmark achter het 450M WebGPU-visionmodel van WebBrain.
twitterTitle: >
  Het finetuning-verhaal achter WebBrain VL 2 450M
twitterDescription: >
  Basismodel: bijna nul strikte passes. Eerste dataset: 30/100. Dataset van 50K: 36/100 in PyTorch en 44/100 in het uitgebrachte WebGPU-pakket.
keywords:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - fine-tuning
  - LoRA
  - browser screenshots
  - GUI dataset
  - WebGPU
  - ONNX
  - teacher distillation
tags:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - LoRA
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Het eerste benchmarkresultaat was slecht genoeg om nuttig te zijn.** Het kant-en-klare LFM2.5-VL-450M kon fragmenten van de browserstatus terugvinden, maar voldeed bijna nooit aan de exacte zessecties-screenshotovereenkomst van WebBrain. Wij hielden het model klein en veranderden in plaats daarvan de data. Een eerste trainingsronde rond een doel van 20K produceerde 16,646 geaccepteerde voorbeelden. Een tweede ronde breidde het corpus uit naar precies 50,000 screenshots en richtte zich op de resterende fouten. Het uitgebrachte resultaat doorstaat nu 44 van dezelfde 100 achtergehouden gevallen—en draait in de browser via WebGPU.
---

## Waarom beginnen met LFM2.5-VL-450M?

De voor de hand liggende manier om de visuele kwaliteit te verbeteren is een groter model. Voor de lokale fallback van WebBrain is dat antwoord onvolledig. Het model moet in een extensie worden gedownload, naast de hoofdwerklast van de browser passen, screenshots op het apparaat houden en draaien op consumenten-WebGPU-implementaties.

[LFM2.5-VL-450M van Liquid AI](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) gaf ons een nuttige uitgangsstructuur: een echt klein multimodaal checkpoint, een architectuur die geëxporteerd kon worden voor browserinference, en een modelfamilie die is ontworpen om aangepast te worden. Het ruwe checkpoint was niet al goed in ons specifieke responsecontract. Dat was het experiment.

Het doel was bewust smal. Gegeven een browser-viewport van 1280×720, produceer zes secties voor een browser-automatiseringsagent:

1. doel van de pagina en de huidige taak;
2. exact zichtbare tekst;
3. bruikbare bedieningselementen en invoervelden;
4. status-, selectie-, laad- of validatiesignalen;
5. blokkades zoals modals, consentlagen en beveiligingsuitdagingen;
6. onbekende zaken, onleesbare tekst en onzekerheid.

Het doel was niet om een 450M-model de gehele computer vision te leren. Het was om het veel beter te maken in precies deze ene productieaanroep.

## De onveranderde evaluatiepoort

We bevroren een suite van 100 gevallen voordat we het definitieve checkpoint kozen. Ze bestrijkt authenticatieschermen, zoekresultaten, afrekenen, validatie, modals, toastmeldingen, laadstatussen, consentbanners, dashboards, grafieken, tabellen, e-mail, kanban, agenda's, kaarten, foto's, meertalige OCR, occlusie, beveiligingsuitdagingen en de kalibratie van onzekerheid.

[De suite is openbaar op GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Trainings- en validatieafbeeldingen werden gecontroleerd op exacte en perceptuele overlap met die 100 gevallen. De benchmark werd pas na de checkpointselectie uitgevoerd; ze werd niet gebruikt als trainingsverlies of als early-stopping-orakel.

Die scheiding doet ertoe. Zonder die zou “44/100” eenvoudig kunnen betekenen dat het model onze releasetest heeft onthouden.

## Ronde één: een doel van 20K, 16,646 geaccepteerde voorbeelden

Het eerste corpus was gepland als een browser-GUI-dataset van ongeveer 20K. Licentiecontroles, ontdubbelen, structurele validatie en labelbeoordeling lieten **16,646 geaccepteerde rijen** over:

| Bron | Geaccepteerde rijen | Rol |
| --- | ---: | --- |
| HuggingFaceM4/WebSight | 9,561 | Brede webpagina-indelingen en tekst |
| Farama Foundation MiniWoB++ | 4,592 | Compacte browsertaken en bedieningselementen |
| docling-project/ScreenParse | 2,493 | Schermparsing en GUI-structuur |
| **Totaal** | **16,646** | Eerste bevroren trainingscorpus |

Elke screenshot werd gekoppeld aan de productiesysteemprompt van WebBrain en een leraarrespons met zes secties. De respons was net zo belangrijk als het beeld: een model kan een inlogscherm herkennen en toch bij WebBrain falen als het labels verzint, blokkades weglaat of de verplichte secties negeert.

Deze eerste LoRA-finetune bracht het resultaat in de release-lijn van **0/100 strikte passes en 4.17% gemiddelde rubric** naar **30/100 en 70.06%** onder hetzelfde PyTorch/Transformers-evaluatiepad. Dat was niet productieklar, maar het bewees dat het kleine basismodel aanzienlijke taakspecifieke capaciteit heeft.

## Ronde twee: behoud de nuttige rijen, richt je op de fouten

Het 50K-corpus gooide ronde één niet weg. Het behield de 16,646 beoordeelde voorbeelden en voegde **33,354 gerichte browser-GUI-screenshots** toe, wat precies 50,000 unieke rijen opleverde:

| Component | Rijen |
| --- | ---: |
| Beoordeeld corpus van ronde één | 16,646 |
| Gerichte synthetische browser-GUI-corpus | 33,354 |
| **Totaal** | **50,000** |

“Synthetisch” betekent hier niet dat een beeldgenerator benaderende websites schilderde. We genereerden gecontroleerde HTML/CSS-browserinterfaces en renderden ze als screenshots in een echte browser. Dat gaf ons exacte kennis van de labels, statussen, blokkades, uitgeschakelde bedieningselementen, overlays, het contrast en de meertalige tekenreeksen in elke scène.

De gerichte mix concentreerde zich op de faalwijzen die ronde één blootlegde: 8,000 voorbeelden meertalige OCR, 4,500 formulieren, 3,500 modal- en consentstatussen, 3,500 tabellen, 2,500 authenticatiescènes, 2,500 laadstatussen, 2,500 dashboards, 2,500 agenda's, 1,500 voorbeelden van occlusie en contrast, plus algemene browserwaarnemingen.

Leraarlabels werden vooral gegenereerd door `qwen/qwen3.6-35b-a3b`, met 366 geaccepteerde labels van een lokale Q4-variant. Structurele filters en grounding-filters verwierpen misvormde uitvoeren, maar leraarlabels kunnen nog steeds OCR-fouten of hallucinaties bevatten; het datasetcard zegt dat expliciet.

De definitieve opsplitsing bevat **46,879 trainingsrijen en 3,121 validatierijen**, gegroepeerd op taak/site en ontdubbeld op beeldidentiteit.

[De dataset van 50K is gepubliceerd op Hugging Face](https://huggingface.co/datasets/webbrain-one/webbrain-vl-2-450M-dataset), met provenance op rijniveau, opsplitsingsmetadata, identificaties van de leraar en in het datasetcard gedocumenteerde leakage-controles.

## Minder dan één procent van het model trainen

Ronde twee gebruikte supervised LoRA-finetuning op één RTX 4090 met 24 GB VRAM:

| Instelling | Waarde |
| --- | --- |
| Basismodelcheckpoint | LiquidAI/LFM2.5-VL-450M |
| Totale parameters | 452,847,616 |
| Trainbare LoRA-parameters | 4,128,768, ongeveer 0.91% |
| LoRA-configuratie | rank 16, alpha 32, dropout 0.05 |
| Effectieve batchgrootte | 16 |
| Precisie | BF16 |
| Trainingsduur | één epoch, 2,929 stappen |
| Piek-VRAM | 23,272 MiB |

De validatiekil bleef tot het einde verbeteren. De deterministische post-training-evaluator mat 0.326301 op stap 2,500 en 0.324976 op stap 2,929, dus kozen we het definitieve checkpoint in plaats van vroeg te stoppen.

Alleen de adapter is klein. Eenmaal samengevoegd blijft het uitgebrachte model dezelfde klasse van 453M parameters als zijn basismodel; meer trainingsvoorbeelden veranderen de gewichten, niet het aantal parameters.

## Wat er in de twee ronden veranderde

De schoonste vergelijking van de release-lijn gebruikt dezelfde PyTorch/Transformers-evaluator:

| Checkpoint | Trainingsvoorbeelden | Strikte passes | Gemiddelde rubric | Fouten |
| --- | ---: | ---: | ---: | ---: |
| LFM2.5-VL-450M van de plank | 0 | 0/100 | 4.17% | 0 |
| WebBrain V1 | 16,646 | 30/100 | 70.06% | 0 |
| **WebBrain V2** | **50,000** | **36/100** | **74.99%** | **0** |

De eerste dataronde leverde de dramatische winst op. De tweede leverde een kleinere maar echte verbetering op in dezelfde achtergehouden suite: zes volledige passes extra en 4.93 punten gemiddelde rubric-score. Dat is een bekende finetuning-curve. Zodra een klein model de brede taak en de uitvoergrammatica heeft geleerd, verbetert meer data vooral moeilijke randgevallen in plaats van de eerste sprong te reconstrueren.

De eerdere [benchmark voor kleine modellen](/blog/tiny-vision-models-qwen38-reference/) rapporteerde het ruwe 450M-checkpoint op 1/100 en 21.6% via MLX. Dat is een andere inference- en decodingstack dan de PyTorch-rij hierboven uit de release-lijn, dus we trekken het ene getal niet van het andere af. Beide metingen vertellen hetzelfde praktische verhaal: het niet-fijngestelde model bleef ver onder de browserspecifieke checkpoints.

## Het uitgebrachte WebGPU-resultaat

Trainingssucces is niet genoeg als de browserexport instort. We voegden de adapter samen, exporteerden het model naar ONNX, hielden de embeddings en de vision-encoder in FP16 om detail in kleine tekst en GUI te behouden, en kwantiseerden de samengevoegde decoder tot symmetrische Q4.

Het uitgebrachte pakket slaagde voor een echte Transformers.js/WebGPU-smoketest en leverde dit release-poortresultaat op:

| Uitrol | Strikte passes | Gemiddelde rubric | Zes-secties-voltooiding | Fouten |
| --- | ---: | ---: | ---: | ---: |
| WebBrain V2, PyTorch | 36/100 | 74.99% | — | 0 |
| **WebBrain V2, ONNX Q4/FP16** | **44/100** | **76.24%** | **87/100** | **0** |

![Strikte-passresultaten voor webbrain-vl-2, drie maten van Qwen 3.5, gemma4-e4b en lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*De uitgebrachte WebGPU-rij wordt getoond tegen dezelfde compacte-model-benchmarkresultaten die in onze uitgebreide vergelijking worden gebruikt.*

Kwantisering belooft normaliter geen hogere kwaliteit. Autoregressieve generatie kan verschuiven door het numerieke formaat, de runtime-kernels en het decodinggedrag, en in deze suite overschreden die verschuivingen toevallig meer strikte drempels. We publiceren beide rijen in plaats van te doen alsof één runtime een universele eigenschap van het checkpoint is.

[Het samengevoegde model](https://huggingface.co/webbrain-one/webbrain-vl-2-450M) en [het WebGPU-klare ONNX-pakket](https://huggingface.co/webbrain-one/webbrain-vl-2-450M-onnx) zijn beide beschikbaar op Hugging Face.

## Een 450M-specialist tegenover veel grotere modellen

Het fijngestelde 450M-model deed iets wat de ruwe omvang niet zou voorspellen. Het uitgebrachte resultaat van 44/100 valt in dezelfde band voor strikte passes als Qwen 3.5 2B met 39/100 en Gemma 4 E4B met 41/100. Qwen en Gemma behouden hogere gemiddelde rubric-scores, dus de juiste bewering is taakspecifieke parity, niet universele superioriteit.

![Spreidingsdiagram van prestatie tegen aantal parameters voor webbrain-vl-2, Qwen 3.5, gemma4-e4b en lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Met parameters op de X-as en strikte passes op de Y-as staat het browserspecifieke 450M-model apart linksboven. Gemma E4B wordt getoond in zijn effectieve 4B-klasse.*

Het resultaat tegenover LFM2.5-VL-3B is dramatischer. De 3B MLX-run scoorde 0/100 strikte passes en een gemiddelde van 7.76% omdat hij herhaaldelijk de verplichte genummerde zessecties-overeenkomst negeerde. WebBrain V2 volgde die overeenkomst veel betrouwbaarder en scoorde 44/100 ondanks ongeveer een zevende zo veel parameters.

Dat bewijst **niet** dat 450M over het algemeen een sterker visionmodel is dan LFM 3B. Het bewijst iets wat voor productengineering nuttiger is: onder de exacte browserobservatieprompt en grader van WebBrain is de kleinere specialist veel effectiever dan het grotere van-de-plank-checkpoint.

Lof voor Liquid AI. Een finetune kan alleen capaciteit en aanpasbaarheid blootleggen die in het basismodel bestaan. LFM2.5-VL-450M gaf ons van beide genoeg om een nuttige browserspecialist te bouwen zonder de extensie in een inference-apparaat van meerdere gigabytes te veranderen.

## Een veel goedkopere WebBrain-stack

WebBrain kan planning en vision opsplitsen in plaats van voor elke beurt een multimodale API te betalen:

1. Laat de hoofdloop met tekst en tools draaien via een goedkope gehoste planner zoals [Poolside Laguna S 2.1 op OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark/).
2. Routeer de minderheid van de aanroepen die echt pixels nodig hebben lokaal via WebGPU naar WebBrain VL 2 450M.
3. Onderbouw impactrijke observaties verder met DOM, accessibility en de browser-eigen status.

De economie is aantrekkelijk. Onze opgeslagen replay van 100 gevallen met de Laguna S-planner met hoog redeneren rapporteerde **$0.0227**, terwijl een aparte replay van 100 gevallen met de GPT-5.6 Luna Pro-planner **$0.228** rapporteerde—ongeveer tien keer zoveel. Die runs gebruikten verschillende benchmarkrevisies en moeten niet als een gecontroleerde factureringvergelijking worden beschouwd, maar ze tonen de omvang van het beschikbare budgetniveau. De prijzen en het cachegedrag van OpenRouter kunnen ook veranderen.

De lokale visionkant voegt na de download van het model geen verre image-tokenfactuur toe. Dat maakt het aannemelijk om WebBrain te draaien met een goedkope tekst-only API en een privé lokale screenshot-fallback, tegen ruwweg een ordegrootte lagere waargenomen plannerkosten dan een al economische gehoste route zoals Luna, zonder visuele reconstructie helemaal op te geven.

Als je een sterk lokaal multimodaal model kunt draaien of de voorkeur geeft aan een frontier-vision-API, blijven dat uitstekende opties. Het punt is dat ze niet langer de enige samenhangende manier zijn om een browseragent ogen te geven.

## Wat het experiment ons leerde

Meer parameters zijn een krachtige general-purpose prior. Betere data zijn een krachtige productspecifieke prior.

Het van-de-plank 450M-model was niet goed genoeg voor de screenshotovereenkomst van WebBrain. De eerste 16,646 geaccepteerde voorbeelden leerden het de taak. Het 50K-corpus verbreedde moeilijke browserstatussen en verbeterde het achtergehouden resultaat opnieuw. De ONNX-export behield—en verbeterde in deze releaserun zelfs licht—het gedrag in de runtime die gebruikers echt zullen uitvoeren.

Dat is de kracht van finetuning: niet dat 450M universeel gelijk wordt aan 4B, maar dat 450M uitzonderlijk goed wordt in precies het werk dat jouw systeem nodig heeft.

Tags: #WebBrain #LFM25VL #LiquidAI #FineTuning #LoRA #WebGPU #ONNX #BrowserVision #LocalAI #TeacherDistillation

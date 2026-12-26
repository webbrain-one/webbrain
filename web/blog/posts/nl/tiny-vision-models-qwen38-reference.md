---
title: >
  Kleine vision-modellen vergeleken: LFM 2.5 VL vs Qwen 3.5 0.8B
slug: tiny-vision-models-qwen38-reference
sortOrder: -220
date: 2026-08-21
readTime: 7 min read
description: >
  Qwen 3.8 27B zette een sterke referentiewaarde van 74/100 neer in de browser-vision-benchmark met 100 cases van WebBrain. We vergelijken hem met Qwen 3.5 0.8B en de lokale VLM's van 450M en 1.6B van Liquid AI — en leggen uit waarom een zwakke benchmarkscore toch een nuttige fallback kan beschrijven.
excerpt: >
  Qwen 3.8 27B is duidelijk beter. De verrassing is dat Qwen 3.5 0.8B en de kleine LFM2.5-VL-modellen nog steeds bruikbare browserstate kunnen reconstrueren, vooral als vision een lokale fallback is in plaats van de hele agent.
titleTag: >
  Kleine vision-modellen vergeleken: LFM 2.5 VL vs Qwen 3.5 0.8B - WebBrain-blog
ogTitle: >
  Kleine vision-modellen vergeleken: LFM 2.5 VL vs Qwen 3.5 0.8B
ogDescription: >
  Een strenge WebBrain vision-benchmark met 100 cases zet Qwen 3.8 27B ver voorop en laat zien waar lokale modellen onder 2B in een browseragent nog steeds een plek kunnen verdienen.
twitterTitle: >
  Kleine vision-modellen vergeleken: LFM 2.5 VL vs Qwen 3.5 0.8B
twitterDescription: >
  Qwen 3.8 27B scoorde 74/100. Qwen 3.5 0.8B scoorde 20. De kleine LFM2.5-VL-modellen scoorden lager — maar fallback-vision is een ander productprobleem.
keywords:
  - WebBrain
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
  - local vision model
  - WebGPU
  - browser agent
  - Apocalypse Mode
  - vision benchmark
tags:
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Kleine vision-modellen zijn geen vervangers voor een frontier-API of een sterk lokaal model zoals Qwen 3.8 27B.** Onze nieuwe benchmark met 100 cases maakt dat duidelijk. Hij laat ook iets bruikbaars zien: een klein model kan goed genoeg zijn als vision een incidentele lokale fallback is, niet de controller die de hele browsersessie aanstuurt.
---

## Het resultaat in één oogopslag

We hebben een nieuwe suite van 100 cases gebouwd rond precies de screenshotbeschrijvingscall die WebBrain gebruikt voor `inspect_viewport`, screenshottools en automatische screenshot-routing. De [volledige benchmark — afbeeldingen, rubrieken, validatie en runner — is beschikbaar op GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). De cases lopen op van grote, voor de hand liggende bedieningselementen naar dichte tabellen, grafieken, meertalige OCR, overlays, tegenstrijdige signalen, occlusie en bewust onleesbare tekst.

[Qwen 3.8 27B NVFP4](https://huggingface.co/unsloth/Qwen3.8-27B-NVFP4) is de hoofdreferentie. Het is het resultaat waartegen we de kleine modellen vergelijken, niet de claim dat elke 27B-deployment of elke API hetzelfde cijfer zal opleveren.

| Model | Parameters | Geslaagd | Gemiddelde rubriekscore | Duiding |
| --- | ---: | ---: | ---: | --- |
| **Qwen 3.8 27B NVFP4** | 27B | **74/100** | **93.2%** | Sterke lokale referentie |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | **20/100** | 41.6% | Onverwacht capable klein model |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | **12/100** | **44.4%** | Betere partiële dekking, lagere strenge slaagratio |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | **1/100** | 21.6% | Zeer kleine fallback, geen algemene VLM-vervanging |

We vergelijken hier bewust niet op latentie. Qwen 3.8 27B draaide als NVFP4 via vLLM op een remote GPU; Qwen 3.5 0.8B draaide via LM Studio; de LFM-rijen gebruikten MLX. Dat zijn verschillende machines, kwantisaties en inference-stacks. De kwaliteitsvergelijking is nog steeds nuttig, omdat elke rij dezelfde 100 afbeeldingen, dezelfde production-prompt en dezelfde deterministische grader kreeg. De snelheidscijfers zouden geen gecontroleerde modellenvergelijking zijn.

## Wat "geslaagd" betekent

Dit is geen algemeen image-captioning-leaderboard. Het test één smal maar belangrijk contract voor een browseragent.

Voor elke viewport van 1280×720 moet het model zes gestructureerde secties teruggeven: paginadoel, exact zichtbare tekst, inputs, statesignalen, blokkeringen en onbekenden. De grader controleert gewogen feiten en markeert kritieke fouten. Een vloeiend antwoord slaagt niet als het de blokkerende modal mist, een exact knoplabel wijzigt, een status aan de verkeerde tabelrij koppelt of zelfverzekerd tekst raadt die opzettelijk onleesbaar is.

Die strengheid verklaart waarom de gemiddelde rubriekscore ernaast ertoe doet, naast de binaire slaagratio. LFM2.5-VL-450M slaagde in slechts één case, maar de gemiddelde score van 21.6% laat zien dat het nog steeds bruikbare stukken bewijs extraheerde. LFM2.5-VL-1.6B had een iets hogere gemiddelde score dan Qwen 3.5 0.8B, maar Qwen overschreed vaker de volledige succesdrempel. De bruikbare feiten van Qwen waren geconcentreerder in complete antwoorden; de 1.6B-LFM spreidde meer partiële credits over de suite.

## Qwen 3.8 27B is de duidelijke referentie

Qwen 3.8 27B slaagde in 74 cases en handhaafde een gemiddelde rubriekscore van 93.2%. Belangrijker: het bleek bruikbaar naarmate de suite moeilijker werd: 85% op makkelijke cases, 80% op zowel basis- als intermediaire cases, 70% op gevorderde cases en 55% op het uitdagende laatste vijfde.

Het ruimde verschillende browserrelevante categorieën op: dashboards, grafieken, datatabellen, kanbanborden, toastmeldingen, consent-banners, gewone foto's en content met laag contrast of occlusie. Die breedte is hoe een primair lokaal vision-model eruit zou moeten zien. Het leest niet alleen grote tekst; het behoudt relaties en state over verschillende interface-types heen.

Als je Qwen 3.8 27B lokaal kunt draaien, is het de voor de hand liggende keuze van deze vier. Een sterke frontier-vision-API is ook een redelijke keuze als lokale hardware, setup-tijd of modelopslag belangrijker zijn dan screenshots op het apparaat houden.

## Qwen 3.5 0.8B is de verrassing

Het interessante kleinmodelresultaat is Qwen 3.5 0.8B. Twintig successen uit 100 is lang niet zo goed als de 27B-referentie, maar het is opmerkelijk voor een model onder de miljard parameters.

Zijn kunnen was niet gelijkmatig verdeeld. Het slaagde in alle vijf datatable-cases, vier van de vijf foto-begrip-cases en drie van de vijf kaart-en-reis-cases. Het was veel minder betrouwbaar op authenticatie, checkout, modals, consent, e-mail, kanban, meertalige OCR en onzekerheidskalibratie.

Dat profiel maakt het een kandidaat voor gerichte routing, niet voor een universele vision-backend. Als WebBrain al weet dat de huidige taak rij-extractie, een eenvoudige foto of een kaart is, kan het 0.8B-model verrassend goed bewijs leveren. Als de taak afhangt van een vluchtige fout, een blokkering of exacte kleine UI-tekst, zegt de benchmark dat je er niet alleen op moet vertrouwen.

We hebben Qwen 3.5 0.8B nog niet in het WebGPU-pad van WebBrain opgenomen. Serveren via LM Studio of vLLM is eenvoudig, maar de volledige multimodale stack integreren in de browser-runtime is een ander engineeringprobleem. Het resultaat is sterk genoeg dat we vinden dat verkennen de moeite waard is.

## De LFM-resultaten zijn een nulmeting, geen plafond

De ruwe LFM2.5-VL-cijfers zijn bescheiden. Het 1.6B-model slaagde in 12 cases; het 450M-model in één. De grotere LFM was het bruikbaarst op foto's, tabellen, kanbanborden en kaarten. De 450M-checkpoint herstelde vaak wat zichtbare tekst of brede paginastate, maar faalde op het volledige contract, vooral op exacte labels, blokkeringen en onzekerheid.

We moeten daar eerlijk over zijn. LFM2.5-VL-450M komt niet in de buurt van Qwen 3.8 27B, en deze run rechtvaardigt niet om het als een algemene vervanging voor een frontier-VLM te behandelen.

Het is ook niet het einde van het LFM-verhaal. Liquid AI beveelt expliciet use-case fine-tuning aan voor zowel de 450M- als de 1.6B-checkpoints en publiceert supervised fine-tuning-paden. We testten de kant-en-klare modellen. We hebben ze nog niet fijngestemd op het screenshotformaat van WebBrain, controlestaten, exacte-label-discipline, blokkeringsdetectie of "niet gokken"-gedrag.

Dat maakt deze resultaten een bruikbare vooraf-schets. Een WebBrain-specifieke trainingsset kan direct de fouten richten die deze benchmark blootlegt. Fine-tuning is geen garantie, en elke verbetering zou dezelfde achtergehouden suite moeten doorstaan, maar de LFM-familie is ongebruikelijk praktisch voor dit experiment, omdat de checkpoints klein zijn en expliciet bedoeld voor adaptatie.

## Waarom WebBrain de 450M-fallback nog steeds meelevert

WebBrain vraagt het vision-model niet om de hele agent aan te sturen. De hoofdplanner kiest nog steeds de tools, redeneert over de geschiedenis en beslist wat er als volgende gebeurt. Veel browserstate kan vaak worden gereconstrueerd uit de URL, paginetekst, DOM, accessibility tree en toolresultaten. Vision komt eraan te pas als die bronnen onvolledig zijn: canvassen, grafieken, geselecteerde staten, visuele blokkeringen, kapotte semantiek of een screenshot na een belangrijke state-wijziging.

Dat betekent dat het lokale vision-model relatief zelden wordt gebruikt. Zijn taak is visueel bewijs toe te voegen als het gewone browser-leespad niet genoeg is.

Voor die rol heeft LFM2.5-VL-450M drie productvoordelen, zelfs als de strenge benchmarkscore zwak is:

- **Het is klein genoeg voor een fallback in de browser.** Het ONNX-pakket van WebBrain is ongeveer 770 MB en draait via WebGPU op ondersteunde Chromium-systemen.
- **Screenshots kunnen op het apparaat blijven.** De visuele observatie wordt tekstcontext voor de gekozen planner in plaats van een remote image-upload te vereisen.
- **Het deelt een familie met de offline tekststack van WebBrain.** [Apocalypse Mode](/blog/why-we-built-apocalypse-mode) gebruikt LFM2.5 2.6B voor lokale tekstgeneratie en kan die aanvullen met offline retrieval uit geïnstalleerde Wikipedia- en documentindexen. De vision-sidecar van 450M geeft die veerkrachtige lokale stack een compact stel ogen.

In een offline- of verslechterde-netwerkscenario is de vergelijking niet altijd "450M versus de beste API". Het kan "450M versus helemaal geen vision-model" zijn. De benchmark zegt ons om de claims smal en de outputs onderbouwd te houden; hij zegt niet dat de fallback geen waarde heeft.

## Een praktische gesplitste stack

Onze voorkeursarchitectuur blijft modulair:

1. Gebruik **Qwen 3.8 27B lokaal** als je de hardware hebt en een sterke private multimodale referentie wilt.
2. Gebruik een **frontier-vision-API** als je beheerde kwaliteit verkiest en het image-data-pad van de provider accepteert.
3. Of koppel een goedkope text-only planner — zoals [Laguna S 2.1 via OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark) — aan de lokale LFM2.5-VL-450M-fallback van WebBrain.

De derde optie is makkelijk te onderschatten. Een browseragent hoeft niet voor elke planningbeurt een image-capable call te kopen wanneer slechts een minderheid van de staten pixelinspectie vereist. Een goedkoop tekstmodel kan de main loop draaien; de lokale sidecar kan het visuele gat alleen vullen als dat nodig is.

WebBrain werkt ook aan grotere model-specifieke vision-paden. Experimentele checkpoints voor [Laguna XS 2.1 Vision](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) en [DeepSeek V4 Flash Vision](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4) zijn beschikbaar op onze Hugging Face-pagina. Die projecten zijn erop gericht sterke text-first-modellen native bruikbaar te maken op screenshots, in plaats van voor altijd te leunen op een aparte kleine captioner.

De huidige Bonsai 27B-optie staat los van deze vergelijking. Het is een bèta, text-only pad voor de lokale stack van WebBrain, dus het vervangt de vision-fallback niet en hoort het niet in deze vision-tabel thuis.

## Eindoordeel

Kleine modellen vervangen geen frontier-API's of een nieuw lokaal model zoals Qwen 3.8 27B. Dat is ook niet de bedoeling.

Qwen 3.8 27B is in deze run de duidelijke kwaliteitkeuze. Qwen 3.5 0.8B is het meest verrassende kleine model en verdient meer werk, vooral als we de browser-/WebGPU-integratie ervan praktisch kunnen maken. LFM2.5-VL-1.6B is een bruikbaar adaptatiedoel. LFM2.5-VL-450M heeft vandaag een slechte strenge slaagratio, maar blijft klein, privé, offline beschikbaar en in staat partiële visuele bewijzen te reconstrueren als de normale paginazeertools van WebBrain niet genoeg zijn.

Dat is wat "het werkt" hier betekent. Niet dat een 450M-model een 27B-model wordt, en niet dat één gelukkige caption het betrouwbaar maakt. Het betekent dat het systeem dure of zware vision kan reserveren voor de cases die het nodig hebben, een compacte fallback op het apparaat kan houden, de observaties ervan met browser-native bewijs kan onderbouwen en het kleine checkpoint door taakspecifieke fine-tuning na verloop van tijd kan verbeteren.

Tags: #WebBrain #Qwen38 #Qwen35 #LFM25VL #WebGPU #LocalAI #VisionLanguageModel #BrowserAgent #ApocalypseMode

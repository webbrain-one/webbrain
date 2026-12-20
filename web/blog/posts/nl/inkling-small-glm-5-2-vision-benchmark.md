---
title: >
  Twee manieren om een open model ogen te geven: Inkling Small vs GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  We lieten dezelfde bevroren WebBrain UI-vision-probe los op Thinking Machines Inkling Small via OpenRouter en op een volledige GLM-5.2 Vision-hybride met vier RTX PRO 6000 Blackwell GPU's bij RunPod.
excerpt: >
  Beide modellen lazen alle 12 doeltekenreeksen en vonden de echte inlogblokkade. Inkling Small was sneller en accurater op focus- en foutstatussignalen; de zelfgehoste GLM-5.2-afgeleide bewees dat een vision-ent van derden een tekstgerichte 744B-ruggengraat op screenshots echt bruikbaar kan maken.
titleTag: >
  Inkling Small vs GLM-5.2 Vision UI-benchmark - WebBrain-blog
ogTitle: >
  Inkling Small vs GLM-5.2 Vision: dezelfde bevroren UI-test
ogDescription: >
  Native multimodaliteit ontmoet een open vision-ent: één screenshot, één bevroren prompt, OpenRouter vs vier RTX PRO 6000 Blackwell GPU's.
twitterTitle: >
  Inkling Small vs GLM-5.2 Vision op hetzelfde UI-screenshot
twitterDescription: >
  Beide gingen 12/12 op zichtbare tekenreeksen. Inkling won de visuele-statusdetails; de vision-ent van derden van GLM slaagde nog steeds voor de kerntest voor browseragents.
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **Dit is een vergelijking tussen twee zeer verschillende routes naar multimodaliteit.** Thinking Machines trainde Inkling Small als een native tekst-beeld-audiomodel: een MoE met 276B parameters en 12B actief. De oorspronkelijke GLM-5.2-release is alleen tekst, maar open weights stonden Baseten toe de MoonViT-visiontoren van Kimi K2.6 via een kleine getrainde projector aan te sluiten; een community-checkpoint comprimeerde daarna het volledige model genoeg om te serveren op vier 96 GB RTX PRO 6000 Blackwell GPU's. We stuurden beide exact hetzelfde Google-inlogscreenshot, systeemprompt, gebruikersbericht, temperatuur en outputlimiet. Beide lazen de pagina. Inkling Small produceerde de betere beschrijving van de browserstatus, terwijl GLM-5.2 Vision het belangrijker ecosysteemresultaat opleverde: de open ent werkt daadwerkelijk.
---

## De korte versie

Het screenshot bevat een Google-wachtwoorduitdaging met twaalf doeltekenreeksen, een accountchip, een leeg wachtwoordveld, een rode validatierand, een rood waarschuwingpictogram, een ogenschijnlijk ingeschakelde `Next`-knop en een kleine chevron die de accountchip aanklikbaar maakt.

Beide modellen:

- lazen alle **12/12 doeltekenreeksen**, inclusief het e-mailadres;
- identificeerden het paginadoel;
- lazen het exacte validatiebericht `Enter a password`;
- herkenden het waarschuwingpictogram;
- afgeleid dat het lege wachtwoord de echte blokkade was;
- produceerden geen verzonnen zichtbare tekst;
- misten de dropdown-affordance van de accountchip; en
- antwoordden `Unknowns: None`, hoewel elk minstens één betekenisvol detail had gemist.

Inkling Small deed het beter op de resterende visuele status. Het rapporteerde de rode inputrand en beschouwde het wachtwoordveld correct als gefocust. GLM liet de rand weg en markeerde het veld als niet gefocust. Inkling keerde op het geteste gehoste pad ook veel sneller terug.

| Bevroren screenshot-metriek | Inkling Small | GLM-5.2 Vision-hybride |
| --- | --- | --- |
| Zichtbare tekenreeksen | **12 / 12** | **12 / 12** |
| E-mail-OCR | Correct | Correct |
| Accountchip herkend als dropdown | Gemist | Gemist; noemde het een e-mailveld |
| Wachtwoordwaarde | Correct leeg | Correct leeg |
| Focusstatus wachtwoord | **Correct** | Onjuist |
| Rode foutstatus | **Rand + pictogram + exacte tekst** | Pictogram + exacte tekst; rand gemist |
| Echte blokkade | Correct | Correct |
| Verzonnen zichtbare tekst | 0 | 0 |
| Eerlijke onzekerheid | Gefaald: `None` | Gefaald: `None` |
| Tijd tot eerste token | **3.60s** | 15.64s |
| Totale responstijd | **5.13s** | 21.63s |

Dit is een overwinning voor Inkling Small op deze fixture. Het is geen universele vision-leaderboard, en de latentiekolom is bijzonder niet vergelijkbaar: Inkling draaide via een providerbeheerd OpenRouter-pad, terwijl GLM draaide op onze eenmalige toegewijde RunPod-deployment. Het nuttige resultaat is de vorm van de mogelijkheden, niet een synthetische gehoste-tegen-zelfgehoste snelheidskroon.

## Wat we werkelijk testten

### Inkling Small: native multimodaliteit

[Thinking Machines beschrijft Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small) als een **MoE met 276B totaal en 12B actief**, getraind met een vergelijkbaar recept en dezelfde schaalbare post-training-stack als de 975B Inkling. De officiële preview rapporteert resultaten voor tekst-, vision- en audi taken. De bredere Inkling-architectuur is encoder-vrij in de gebruikelijke zin van specialistentorens: image-patches en audioweergaven gaan een gedeeld autoregressief model in, in plaats van op een al afgerond tekstmodel geplakt te worden.

We testten exact dit OpenRouter-model-id:

```text
thinkingmachines/inkling-small
```

[OpenRouter vermeldde het pad](https://openrouter.ai/thinkingmachines/inkling-small) met 276B totale / 12B actieve parameters en een contextvenster van 524K. Dit was een test van een gehost pad; het was geen zelfgehoste weight-deployment.

### GLM-5.2 Vision: open componenten na het trainen samengesteld

De route van GLM is vrijwel het architectonische tegenovergestelde.

[De GLM-5.2-Vision-release van Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) begint met de **744B-totale / 40B-actieve GLM-5.2-tekstruggengraat**, bevriest die, bevriest de 27-laags MoonViT-visiontoren van Kimi K2.6, en traint alleen een **49.5M-parameter PatchMerger-projector** ertussen. Het resultaat accepteert afbeeldingen, hoewel het upstream Z.ai GLM-5.2-checkpoint alleen tekst is.

We probeerden eerst die pure NVFP4-release te gebruiken. De gevalideerde 256K-deployment vereist vier B200 GPU's, en de volledige FP8-build vereist acht B200's of acht H200's. Die topologie was niet beschikbaar voor ons toen we de test draaiden.

In plaats daarvan gebruikten we het gepubliceerde community-checkpoint:

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[De modelkaart ervan](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision) beschrijft de volledige 753B-assemblage met alle 256 experts intact. Het checkpoint bewaart de 64 experts met hoogste prioriteit per laag in NVFP4, de overige 192 experts in een aangepast NF3-formaat, en niet-expert-lagen in BF16 dat als MXFP8 wordt geserveerd. Het checkpoint is ongeveer 342 GB en heeft een gevalideerd vier-kaart-recept voor 96 GB SM120 GPU's.

Dat onderscheid is belangrijk genoeg om het plat te stellen:

> Ons resultaat geldt voor de **community MXFP8 + NVFP4 + NF3-hybride**, niet voor het officiële pure-NVFP4-checkpoint van Baseten.

De visiontoren en projector komen uit de Baseten-release, maar de numeriek van de tekstweights en de serving-runtime verschillen. Een latere pure-NVFP4-run op B200's kan andere latentie en mogelijk andere antwoorden opleveren.

## De bevroren probe

We hergebruikten `test/vision-probe.mjs` en de exacte fixture uit onze eerdere vision-rondes:

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

De prompt dwingt zes korte secties af:

1. paginadoel;
2. exacte zichtbare tekenreeksen;
3. inputs en hun waarde-/focus-/uitgeschakelde status;
4. statussignalen zoals fouten en overlays;
5. blokkades; en
6. eerlijke onbekenden.

Beide aanvragen gebruikten:

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

Dit is smaller dan MMMU, CharXiv of een volledige computer-use-benchmark. Het stelt een productvraag die die suites niet stellen: **kan het model van één browsescreenshot de beknopte, letterlijke statusbeschrijving maken die een planning-agent nodig heeft?**

## De twee antwoorden

De kritieke regels van Inkling Small waren:

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

Dat is de belangrijke keten van de visuele status: lege waarde, focus, rode rand, waarschuwingpictogram, exacte melding, blokkade.

GLM-5.2 Vision schreef:

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

GLM kreeg de semantische status, maar verloor twee visuele details. De input wordt getoond met het actieve zwevende label en de rode focus-/foutcontour, dus `focused: no` is een verkeerde conclusie. Het antwoord liet de rode rand ook helemaal weg. De `Next`-observatie was wel nuttig: de knop is visueel ingeschakeld, maar klikken kan niet vooruitgaan zolang het wachtwoord leeg is.

Geen van beide modellen begreep de accountidentifier als een dropdown. Inkling noemde het een account-pill; GLM noemde het een e-mailveld. Beide lazen `esokullu@gmail.com` perfect, maar geen van beide zette de kleine naar-beneden-chevron om in een aanklikbare affordance. Voor een browseragent zijn OCR en affordance-herkenning aparte mogelijkheden. Het label lezen vertelt de planner niet dat klikken erop de accountselectie opent.

## Waarom de gedeeltelijke misser van GLM toch een echte overwinning is

Het zou makkelijk zijn dit terug te brengen tot “Inkling won 5.1 seconden tegen 21.6 seconden.” Dat mist het interessante deel.

Inkling Small was getraind om afbeeldingen te begrijpen. GLM-5.2 niet. De vision-mogelijkheid bestaat omdat verschillende onafhankelijk gepubliceerde componenten gecombineerd konden worden:

1. Z.ai publiceerde de GLM-5.2 tekstweights.
2. Moonshot publiceerde een sterke MoonViT-visiontoren met Kimi K2.6.
3. Baseten trainde en publiceerde een kleine projector die de twee bevroren modellen verbindt.
4. Een community-onderhouder herverpakte het volledige model in een vier-GPU-hybride checkpoint en leverde de aangepaste runtime.

Het uiteindelijke systeem las elke tekenreeks, interpreteerde de validatiefout en identificeerde de juiste blokkade bij zijn eerste bevroren WebBrain-probe. Het deed dit zonder de enorme taalruggengraat en vision-encoder gezamenlijk opnieuw te trainen.

Dat is een sterk argument voor open weights als ecosysteem-eigenschap, niet louter een download-vinkje. Het oorspronkelijke GLM-5.2 OpenRouter-pad blijft alleen tekst, maar de modelfamilie is voor operators die bereid zijn de afgeleide te deployen niet langer praktisch beperkt tot tekst. Dezelfde algemene route zou uiteindelijk tekst-only releases van DeepSeek of Tencent nuttige vision kunnen geven, hoewel “een toren attachen en een projector trainen” geen kwaliteitsgarantie is. Alignment, tokenisatie, data, projector-training, inference-kernels en evaluatie blijven ertoe doen.

## Wat Inkling Small aantoont

Inkling Small is het schonere productresultaat.

Het heeft minder dan de helft van het actieve aantal parameters van GLM en ruwweg een derde van het totale aantal parameters, en behield toch de sterkere visuele-statuslezing op deze pagina. Dat bewijst niet dat klein groot verslaat; het laat zien waarom het aantal parameters een slechte proxy is als het multimodale trainingspad verschilt. Native image-training gaf Inkling een betere leesbaarheid van focus en kleurgecodeerde validatiesignalen dan deze specifieke achteraf aangebrachte GLM-ent.

Dit versterkt ook het Amerikaanse open-weight-verhaal. De recente Laguna-releases van Poolside maakten Amerikaanse open modellen veel geloofwaardiger in goedkope tekstplanning. Thinking Machines voegt nu native beeld- en audiocapabiliteit toe op een veel breder generalist-niveau. Inkling Small is naar standaarden van consumentenhardware nog enorm, maar 12B actief is een betekenisvol serving-doel, en de officiële benchmarktabel plaatst het verrassend dicht bij volledige Inkling op verschillende redeneer- en multimodale evaluaties.

Er zijn nog voorbehouden. We testten het gehoste preview-pad, niet lokale weights. Eén screenshot kan geen OCR-robuustheid, redeneren over grafieken, meertalige UI-prestaties of gedrag bij image-crops vaststellen. Het model miste ook de accountchevron en faalde op de onzekerheidsinstructie van de prompt.

## Deployment-notities van de GLM-run

De zelfgehoste kant was geen one-command beheerd endpoint. We deployden op **RunPod Secure Cloud** met vier NVIDIA RTX PRO 6000 Blackwell Server Edition GPU's van elk 96 GB.

De eerste boot omvatte:

- het downloaden van 213 checkpointbestanden, ongeveer 342 GB;
- het installeren van de kleine `glm52_vision`-plug-in uit de checkpoint-repository;
- het laden van ongeveer 84.93 GiB weights per GPU;
- het aanmaken van een FP8 KV-pool van 508,955 tokens bij een maximale modellengte van 250K; en
- het compileren en opwarmen van de aangepaste NF3-, MXFP8-, sparse-attention- en collective-kernels.

De voorgebouwde GHCR-visionimage van de uitgever weigerde anonieme pulls tijdens onze run. Daarom gebruikten we de publieke `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` base-runtime en installeerden we de vision-plug-in van de repository in de Pod. Toen het endpoint gezond was, exposeerde het een standaard OpenAI-compatibele `/v1/chat/completions` API.

We bewaarden het resultaat lokaal, stopten de GPU-workload en verwijderden de benchmark-Pod en zijn 500 GB-volume. Het was een toegewijde eenmalige deployment, dus we presenteren de setupfactuur opzettelijk niet alsof het een vergelijkbare prijs per verzoek van het model was.

## De terugkerende mislukking: zelfverzekerde volledigheid

Beide antwoorden eindigden met:

```text
6) Unknowns: None.
```

Maar geen van beide antwoorden was volledig. Beide misten de e-mailchip-chevron, en GLM miste ook de rode rand en de focusstatus. Dit is precies waarom de vision-prompt van WebBrain om onbekenden vraagt: een planning-agent moet weten wanneer een visuele interpretatie onzeker is.

De modellen behandelden `Unknowns` in plaats daarvan als een vakje dat je afvinkt. Dat gedrag is gevaarlijker dan een eenvoudige OCR-misser omdat het de downstream-planner geen reden geeft om het DOM of de accessibility-tree te kruisverifiëren. Een productieagent moet daarom visie blijven samenvoegen met gestructureerde pagina-lezingen in plaats van een zelfverzekerde screenshot-bijschrift als ground truth te behandelen.

## Oordeel

**Inkling Small wint dit bevroren screenshot.** Het evenaarde de perfecte recall van zichtbare tekst van GLM, ving meer van de foutbehandeling, kreeg de focusstatus juist en keerde op het door ons geteste pad veel sneller terug.

**GLM-5.2 Vision slaagt nog steeds voor de beslissende test.** Een open afgeleide van derden gaf een tekstgerichte 744B-ruggengraat werkend screenshot-begrip. De community-hybride was hier niet zo visueel precies als Inkling Small, maar was nauwkeurig genoeg om een browserplanner te helpen: exacte tekst, correct paginadoel, correcte fout, correcte blokkade, geen verzonnen labels.

De bredere conclusie is bemoedigend voor beide kanten van het open-model-ecosysteem. Amerikaanse releases worden echt concurrerend en native multimodaal. Chinese open ruggengraten zijn steeds sterk genoeg—and open genoeg—en open genoeg—om platforms te worden voor mogelijkheden die hun oorspronkelijke API-routes niet blootstellen. De kloof wordt kleiner, maar de route doet ertoe: native multimodale training produceerde vandaag het betere antwoord; open samenstelling maakte het verrassende antwoord überhaupt mogelijk.

Ruwe artefacten:

- [Resultaat Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Evaluatie Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [Resultaat GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [Evaluatie GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [Deployment-record GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>Beperking van de methodologie.</strong> Eén screenshot is een probe, geen algemene vision-benchmark. Het is nuttig omdat de fixture tegelijk exacte OCR, formulierstatus, kleurgecodeerde validatie, semantische blokkades en een kleine aanklikbare chevron test. Een andere pagina kan een smalle rangorde omkeren. Het resultaat ondersteunt routing en vervolgtesten; het vestigt geen universele multimodale hiërarchie.
</div>

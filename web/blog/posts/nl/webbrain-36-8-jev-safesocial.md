---
title: >
  Jev en SafeSocial arriveren in WebBrain 36.8.0
slug: webbrain-36-8-jev-safesocial
sortOrder: -300
date: 2026-09-20
readTime: 8 min read
description: >
  WebBrain 36.8.0 voegt Jev toe voor optionele snelle browserbeslissingen en SafeSocial, onze eigen lokale Instagram-imageclassifier van 13.6 MB. Onze resultaten zijn bewust gemengd: Jev maakte onze workloads niet sneller, terwijl het veel kleinere SafeSocial-model goed werkt voor zijn smalle taak.
excerpt: >
  WebBrain 36.8.0 voegt twee zeer verschillende features op basis van kleine modellen toe. Jev is een browser-sidecar met classifier plus LLM die in onze tests geen betekenisvolle versnelling opleverde. SafeSocial is onze eigen, publieke lokale classifier van 13.6 MB die verrassend goed presteert bij moment-tot-moment filtering op Instagram.
titleTag: >
  Jev en SafeSocial in WebBrain 36.8.0 - WebBrain-blog
ogTitle: >
  Jev en SafeSocial arriveren in WebBrain 36.8.0
ogDescription: >
  Twee toevoegingen met kleine modellen, twee zeer verschillende uitkomsten: Jev versnelde onze browser-agent-workloads niet, terwijl SafeSocial een compacte lokale Instagram-filter praktisch maakt.
twitterTitle: >
  Jev en SafeSocial in WebBrain 36.8.0
twitterDescription: >
  Jev is een sidecar met classifier plus LLM. SafeSocial is een lokale Instagram-imageclassifier van 13.6 MB. We hebben beide uitgebracht, en het prestatieverhaal is niet hetzelfde.
keywords:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - open model
  - Hugging Face
  - TypeSafe
  - browser agent
  - browser automation
  - image classifier
  - Instagram
  - local AI
  - EfficientNet-Lite0
tags:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - Hugging Face
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  WebBrain 36.8.0 bevat twee optionele features die allebei een klein model gebruiken om een groter systeem gefocust te houden: **Jev** helpt bij het kiezen van een browserbewerking, terwijl **SafeSocial** Instagram-afbeeldingen op je apparaat classificeert. Ze klinken als variaties op hetzelfde idee. In de praktijk leerden ze ons een nuttige les: een klein model kan uitstekend zijn als de vraag smal is, maar er een toevoegen aan een algemene browserloop maakt die loop niet automatisch sneller.
---

## Twee kleine modellen, twee zeer verschillende taken

De kop van 36.8.0 is makkelijk samen te vatten: **Jev en SafeSocial zijn nu beschikbaar in WebBrain.** Het interessantere verhaal is dat ze vrijwel tegenovergestelde problemen oplossen.

Jev zit naast de hoofd-browseragent. Het kijkt naar een afgebakende, gestructureerde weergave van de pagina en kan de volgende ondersteunde bewerking classificeren: click, fill, select, check, scroll, wait, of een mogelijke voltooijing. Het grotere model blijft beschikbaar voor redeneren, visuele input, niet-ondersteunde besturingselementen, tekstgeneratie en verificatie. Met andere woorden: Jev is geen vervangend brein. Het is een snelle beslissingslaag eromheen.

SafeSocial is veel smaller. Het kijkt naar een Instagram-afbeelding of videoposter en beantwoordt een klein aantal classifikatievragen: lijkt dit op romantiek en jaloezie, luxe en status, reizen en lifestyle, sociale FOMO, of een andere gekozen sociale-vergelijkingscategorie? Als de score de geconfigureerde drempel overschrijdt, kan WebBrain de afbeelding vervagen, verbergen, afzwakken of waarschuwen voordat jij besluit om hem te tonen.

Dat verschil ertoe doet. Een classifier hoeft de hele taak niet te begrijpen als de beslisgrens duidelijk is. Een browseragent meestal wel.

<figure>
  <img src="/assets/webbrain-36-8-jev.jpg" alt="Jev naast een veel grotere transformer-classifier in een humoristische vergelijking-meme" loading="lazy">
  <figcaption>Soms is de kleine classifier precies het juiste gereedschap. Soms blijft de pagina een browseragent-probleem.</figcaption>
</figure>

## Jev: een classifier plus een LLM

De eenvoudigste manier om onze Jev-integratie te bekijken is **classifier + LLM**.

De browserstatus wordt omgezet in een compacte inventaris van waargenomen besturingselementen. Jev classificeert de volgende bewerking en, wanneer nodig, het doelbesturingselement uit die inventaris. Als de gekozen bewerking het invullen van een veld is, bereidt een taalmodel nog steeds de tekstwaarde voor. Vereist de pagina visueel begrip, een iframe, een canvas, een bestandsupload, een willekeurig toetsenbordwidget, of een actie buiten de ondersteunde set, dan valt WebBrain terug op het hoofdmodel. Een geselecteerd doel wordt ook gebonden aan de waargenomen documentstatus en vóór uitvoering nogmaals gecontroleerd.

Deze opstelling is om een reden aantrekkelijk: de meeste browserstappen zijn geen open-ended schrijven. Op een stabiele pagina is “klik op deze zichtbare knop” een veel kleinere vraag dan “redeneer over het hele browsertranscript, de tool-schema en de screenshot, en emit vervolgens een geldige tool call.” Een specialist kan die kleine vraag met een kleinere outputruimte beantwoorden.

Maar de sidecar moet voor zijn eigen bestaan betalen. WebBrain moet nog steeds de pagina observeren, de afgebakende status construeren, het Jev-verzoek doen, het resultaat valideren en beslissen of het hoofdmodel nodig is. In een workflow die vaak van pagina wisselt, screenshots vraagt, verificatie nodig heeft of terugvalt op het hoofdmodel, kunnen die extra stappen domineren.

## De eerlijke prestatie-uitslag

Hier wijkt onze ervaring af van de opwinding over Jev-integraties in de community.

Het [Browser Use Jev Ultrafast project](https://github.com/browser-use/jev-ultrafast) rapporteert een 25% lagere mediane taaktijd in een kleine matched Google Flights-vergelijking: van 9.450 seconden naar 7.092 seconden. Het rapporteert ook een grote reductie in browserprotocol-aanroepen, van een mediaan van 1,092 naar 101. De [performance notes](https://github.com/browser-use/jev-ultrafast/blob/main/docs/performance.md) zijn ongebruikelijk helder over de grenzen: zes afwisselende runs, één taak, één Chrome-profiel, drie paren, en geen bewering dat dit een brede agent-benchmark is. De [community-discussie op X](https://x.com/Layton_Gott/status/2101031818413650111) vangt dezelfde basisbelofte: Jev kan browseragenten drastisch sneller maken als de loop is gevormd rond geïndexeerde acties en een klein helpermodel.

Wij kregen die prestatiewinst van Jev in WebBrain niet.

Dat is geen bewering dat Jev traag is, of dat het resultaat van Browser Use onjuist is. Het is een rapport over onze workload en onze architectuur. In WebBrain moet het hoofdmodel vaak meer doen dan een nette actiekeuze: screenshots, pagina-interpretatie, waarden die van de taak afhangen, veiligheidspoortjes, herstel van verouderde pagina's, voltooiingsbewijs en sites die niet in het smalle pad van gestructureerde besturingselementen passen. Jev is nuttig als het zelfverzekerd een kleine, ondersteunde stap kan zetten. Het is minder nuttig als het systeem de observatie al heeft betaald en meteen daarna nog steeds het hoofdmodel nodig heeft.

Het huidige advies voor 36.8.0 is daarom bescheiden: schakel Jev in als je wilt experimenteren met een snelle action-sidecar en een TypeSafe-configuratie beschikbaar hebt, maar zet het niet aan met de verwachting van een gegarandeerde snelheidsvermenigvuldiger. Meet je eigen taken. De uitlag kan veranderen naarmate de statusrepresentatie, het terugvalbeleid en de actiedekking verbeteren.

## SafeSocial: het kleine model dat bij de vraag past

SafeSocial heeft een veel vriendelijker prestatieverhaal, omdat zijn taak expres klein is.

  Het is een **optionele lokale multilabel imageclassifier**, geen chatprovider. SafeSocial is ons eigen model: we bouwden de trigger-classifier voor het use case van sociale vergelijking in WebBrain, en publiceerden hem daarna op [Hugging Face](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) zodat andere projecten hem ook kunnen gebruiken. Inschakelen downloadt één keer een EfficientNet-Lite0-model van 13.6 MB van Hugging Face en houdt het in de browser. De imageclassificatie draait op het apparaat. Hij staat standaard uit en werkt alleen op Instagram-afbeeldingen en coverafbeeldingen van video's.

  Dit is een belangrijk onderscheid met een private feature-checkpoint. De browserintegratie is van ons, maar het model is beschikbaar als een standalone artifact. Als je een feed-filter, een browserextensie, een batch-analysetool of een andere local-first-experiment bouwt, hoef je niet de WebBrain-UI te reproduceren om de classifier te proberen. Begin bij het [publieke SafeSocial-model](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) en maak je eigen keuzes over labels, drempels en presentatie.

De huidige categorieën zijn ontworpen rond triggers voor sociale vergelijking:

- Romantiek en jaloezie
- Sociale FOMO
- Luxe en status
- Reizen en lifestyle
- Lichaams- en schoonheidsvergelijking
- Prestatie en succes
- Populariteit
- Exclusiviteit en toegang

Jij kiest welke categorieën voor jou ertoe doen, past de scoredrempel aan en kiest wat er bij een match gebeurt. Een gefilterde afbeelding kan altijd getoond worden. De classifier is geen veiligheidsgarantie; de scores zijn modelramingen en de feature is expres experimenteel.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-settings.png" alt="WebBrain SafeSocial-instellingen met de optionele lokale Instagram-imageclassifier, categorieën en scoredrempel" loading="lazy">
  <figcaption>SafeSocial is opt-in, configureerbaar en lokaal na de eenmalige modeldownload.</figcaption>
</figure>

Het model is maar ongeveer 13.6 MB, maar het belangrijke deel is niet de bestandsgrootte op zich. Het belangrijke deel is dat het model een vraag stelt met een klein antwoordruimte, op het moment dat een afbeelding je feed binnenkomt. Het hoeft geen paragraaf te schrijven, geen site te navigeren, geen meerstapsdoel te inferen, of te beslissen of een taak voltooid is. Het moet snel een bruikbaar genoeg label produceren.

Voor die moment-tot-moment Instagram-beslissingen is de eenvoudige classifier in onze handen verrassend effectief gebleken. Dat is het soort resultaat dat we van een optionele feature willen: klein genoeg om te negeren als je hem niet nodig hebt, lokaal genoeg om de classificatie op jouw apparaat te houden, en voldoende gefocust dat we kunnen uitleggen wat hij doet.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-instagram.png" alt="Instagram-feed met een afbeelding die door SafeSocial is afgezwakt en een Show image-knop" loading="lazy">
  <figcaption>Wanneer SafeSocial matcht met een gekozen categorie, wordt de afbeelding afgezwakt en kan ze expliciet getoond worden.</figcaption>
</figure>

## Waarom het contrast nuttig is

Jev en SafeSocial zijn allebei voorbeelden van dezelfde brede engineering-instinct: routeer een smalle beslissing naar een kleiner model in plaats van een general-purpose model alles te laten doen.

Het instinct is gezond, maar de economie is anders.

Voor SafeSocial vervangt de classifier een beslissing die anders jouw aandacht zou vergen. Hij draait aan de rand van de feed, met een vaste set labels en een lokaal model dat klein genoeg is om één keer te downloaden. Er is geen behoefte om voor elke afbeelding een general LLM wakker te maken.

Voor Jev wordt de classifier in een grotere agent-loop geplaatst. Hij kan de last van het hoofdmodel verminderen, maar voegt ook een beslisser op afstand toe, een state-extractiepad, validatie en terugvallen. Hij wint als die kosten kleiner zijn dan het redeneerwerk dat hij vermijdt. Hij verliest, of komt simpelweg uit op gelijk, wanneer de workflow gedomineerd wordt door visueel redeneren, paginawissels of verificatie.

Dit is ook waarom “klein model” op zich geen prestatiecategorie is. De juiste vragen zijn:

1. Wat is de exacte beslisgrens?
2. Hoe vaak kan het kleine model antwoorden zonder terugval?
3. Kost het voorbereiden en valideren van de input minder dan het werk dat het vervangt?
4. Wat gebeurt er als het onzeker is?

SafeSocial heeft vandaag op al die vier vragen een duidelijk antwoord. Jev is voor onze bredere browser-agent-workload nog steeds een actief experiment.

## Wat je van 36.8.0 mag verwachten

Beide features zijn optioneel.

Gebruik Jev als je het classifier-plus-LLM-browserpad op je eigen taken wilt testen. Laat het hoofdmodel verantwoordelijk voor de delen die redeneren, visueel begrip, niet-ondersteunde besturingselementen en onafhankelijke voltooichecks vereisen.

Gebruik SafeSocial als je een configureerbare buffer wilt tegen geselecteerde Instagram-vergelijkingsthema's. Hij start uitgeschakeld, downloadt zijn kleine model pas als je hem voorbereidt, classificeert lokaal en laat je alles tonen wat hij filterde.

De grotere les van deze release is aangenaam onspectaculair: we brachten beide features uit, maten ze eerlijk en kregen twee verschillende antwoorden. Jev kan sneller worden voor WebBrain naarmate het pad smaller wordt en meer van de browser-loop bediend kan worden door gestructureerde beslissingen. SafeSocial laat nu al zien hoe ver een eenvoudige, gefocuste classifier kan gaan als de vraag klein genoeg is.

Dat is een goede plek om te beginnen.

Tags: #WebBrain #WebBrain368 #Jev #SafeSocial #TypeSafe #BrowserAgents #LocalAI #Instagram #ImageClassification

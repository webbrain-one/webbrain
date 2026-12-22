---
title: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: welke lokale LLM is beter?
slug: qwen36-27b-vs-laguna-xs-21-vision
sortOrder: -160
date: 2026-08-05
readTime: 11 min read
description: >
  Qwen 3.6 27B en Laguna XS 2.1 slaan radicaal verschillende wegen in naar lokale multimodale AI. We vergelijken hun architecturen, WebBrain-plannerresultaten, hardwareafwegingen en Laguna's nieuwe experimentele vision checkpoint.
excerpt: >
  Qwen blijft het veiligere, direct inzetbare multimodale lokale model, maar Laguna XS 2.1's nieuwe MoonViT vision bridge maakt de 3B-active MoE van Poolside tot een serieuze kandidaat—en brengt Amerikaanse en Chinese open-weight-modellen veel dichter bij een directe confrontatie.
titleTag: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision - WebBrain-blog
ogTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: welk lokaal model wint?
ogDescription: >
  Dichte native multimodaliteit versus een 3B-active MoE met een nieuwe MoonViT vision bridge: architectuur, WebBrain-benchmarkgegevens en het oordeel over lokale inzet.
twitterTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision
twitterDescription: >
  Qwen is vandaag nog steeds de veiligere lokale VLM. Laguna's nieuwe vision bridge maakt de Amerikaanse 3B-active MoE een serieuze uitdager.
keywords:
  - WebBrain
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
  - local LLM
  - local VLM
  - NVFP4
  - MoonViT
  - mixture of experts
  - open-weight AI
  - browser agent
tags:
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
lede: >
  **Tot nu toe was Qwen 3.6 27B het makkelijke antwoord.** Het is dense, van nature multimodaal, realistisch kwantiseerbaar voor een RTX 5090, en werd in onze lokale planner-test al succesvol geserveerd. Laguna XS 2.1 was sneller en goedkoper in onze nieuwere hosted-vergelijking, maar het upstream-model was alleen tekst. De nieuwe [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) verandert de vorm van die beslissing: Laguna is nu een echte lokale multimodale kandidaat, hoewel het vision-pakket nog experimenteel is en nog geen drop-in serving-release.
---

## Het korte antwoord

Als je **vandaag** één bewezen lokaal model wilt voor tekst, screenshots en video, kies dan [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B). Het heeft native multimodale integratie, rijpe serving-instructies en een praktische NVFP4-route voor een 32GB RTX 5090.

Als je mostly geeft om snelheid, agentische efficiëntie en de upside van een Amerikaans open-weight codingmodel dat nu zicht kan krijgen, is [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) opeens een sterke kandidaat. Zijn MoE-architectuur is een groot voordeel: het model bewaart 33B parameters maar activeert slechts 3B per token, zodat het veel minder compute per token kan gebruiken dan dense Qwen. Onze same-payload textbenchmark zette Laguna al voor op exact-actie peer-consensus, median latency en hosted replaykosten.

Maar dit is geen nieuwe visionbenchmark. Onze gemeten Laguna-rij was **niet-visueel**: de geteste OpenRouter-route accepteerde alleen tekst, en de suite stuurde geen enkele afbeelding naar een model. De nieuwe checkpoint verandert Laguna's capaciteitsoppervlak, niet de historische scores. End-to-end image-inferentie en NVFP4-equivalentie voor het vision-pakket zijn ook nog in afwachting.

Ons oordeel is daarom:

- **Beste direct bruikbare multimodale lokale model:** Qwen 3.6 27B.
- **Beste architectuur voor pure snelheidspotentie:** Laguna XS 2.1 Vision.
- **Mogelijke winnaar na serving en validatie van visuele agents:** oprecht open.

## Twee zeer verschillende architecturen

Deze modellen bezetten een vergelijkbaar lokaal-deploymentgesprek, maar ze geven compute niet op dezelfde manier uit.

| | Qwen 3.6 27B | Laguna XS 2.1 Vision NVFP4 |
| --- | --- | --- |
| Taalruggengraat | Dense transformerhybride | Mixture-of-Experts-transformer |
| Totaal / actieve parameters | 27B / 27B | 33B / 3B per token |
| Taaldiepte | 64 lagen | 40 lagen |
| Verborgen grootte | 5,120 | 2,048 |
| Reeksmenging | Drie Gated DeltaNet lineaire-attentionlagen voor elke volledige-attentionlaag | Drie sliding-window-attentionlagen van 512 tokens voor elke global-attentionlaag |
| Expertindeling | Geen; elke taalparameter maakt deel uit van het dense model | 256 geroute experts plus één gedeelde expert; acht geroute experts geselecteerd per token |
| Native context | 262,144 tokens | 262,144 tokens |
| Vision-pad | Geïntegreerde 27-lagen, 1,152-dimensionale Qwen vision encoder | Bevroren 27-lagen, 1,152-dimensionale MoonViT-toren van Kimi K2.6 plus een getrainde PatchMerger-projector |
| Brug van vision naar taal | Geïntegreerd in de vrijgegeven conditional-generation-architectuur van Qwen | 30,679,808 nieuw getrainde BF16-parameters die samengevoegde 4,608-dimensionale visuele kenmerken afbeelden op Laguna's 2,048-dimensionale tokenruimte |
| Vrijgegeven invoervlak | Tekst, afbeelding en video | Experimenteel beeld-tekstpakket; serving-integratie en definitieve image-validatie staan nog uit |
| Licentievorm | Apache 2.0 | OpenMDW-1.1-ruggengraat plus Kimi K2.6 Modified MIT-voorwaarden voor de vision toren |

De [Qwen model card](https://huggingface.co/Qwen/Qwen3.6-27B) beschrijft een dense 27B-taalmodel met 64 lagen. Het terugkerende patroon is drie Gated DeltaNet-lagen gevolgd door één gated full-attentionlaag. Die hybride snijdt in de kosten van verwerking van lange reeksen zonder tokens door verschillende feed-forward-experts te routeren. Elke token gebruikt nog steeds de dense 27B-ruggengraat.

Qwen's multimodaliteit maakt deel uit van de vrijgegeven modelarchitectuur. De vision encoder van 27 lagen gebruikt verborgen toestanden met 1,152 dimensies, patches van 16 pixels, ruimtelijke 2x2-samenvoeging en een output met 5,120 dimensies die bij de taalruggengraat past. Image- en video-token-ID's, processorgedrag en serving-voorbeelden zijn al bedraad in de checkpoint.

[Poolside's Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) pakt efficiëntie van de andere kant aan. Het bewaart 33B parameters in totaal maar activeert slechts 3B per token. Dertig van zijn 40 lagen gebruiken een sliding window van 512 tokens; tien gebruiken global attention. Zijn 256 geroute experts geven het model veel meer opgeslagen specialisatie dan zijn actieve compute doet vermoeden.

**Dat MoE-ontwerp is een plus, vooral voor snelheid.** Qwen moet voor elke token zijn dense 27B-ruggengraat draaien; Laguna routeert elke token door een kleine subset experts en activeert slechts 3B parameters. Met een serving-engine met efficiënte MoE-routering en kernels hoeft Laguna substantieel minder taalmodel-compute per gegenereerde token en kan het lagere latency of hogere doorvoer leveren. Onze hosted-meting sluit aan bij dat architecturale voordeel: Laguna bereikte een mediaan van 1.15 seconde tegenover Qwen's 2.23 seconden, met een veel strakkere p95.

Die latency-cijfers kwamen van cloud-routes, niet van dezelfde fysieke GPU. Naar onze mening kan het verschil op één RTX 5090 nog groter worden zodra Laguna een geoptimaliseerde lokale runtime heeft: Qwen moet voor elke gegenereerde token een dense 27B-taalmodel uitvoeren, terwijl Laguna's router circa 3B activeert. Een lokale head-to-head zou ook planning, batching, netwerk- en routeverschillen van cloudproviders wegnemen. Dat is een architecturale verwachting, geen resultaat dat we al gemeten hebben; het Laguna Vision-pakket heeft zijn end-to-end 5090-serving-pad nog nodig.

De nieuwe WebBrain vision checkpoint laat die Laguna-ruggengraat bevroren. Ook bevriest hij een MoonViT-toren van 27 lagen uit [Moonshot AI's Kimi K2.6](https://huggingface.co/moonshotai/Kimi-K2.6). Het enige nieuw getrainde onderdeel is een projector van 30.68M parameters: laagnormalisatie, een 2x2 patch-merge, daarna twee lineaire transformaties met GELU om MoonViT-kenmerken om te zetten in Laguna-tokens. De projector werd getraind op 100.000 voorbeelden, met tot 512 samengevoegde image-tokens binnen trainingsreeksen van 2,048 tokens.

Dat onderscheid ertoe doet. Qwen is een geïntegreerde multimodale release. Laguna Vision is een modulaire ent: een efficiënte Amerikaanse tekst-ruggengraat, een Chinese vision toren, en een compacte WebBrain-getrainde brug daartussen.

## Wat de WebBrain-benchmark werkelijk zegt

Onze [Amerikaans-Chinese open-model frontier benchmark](/blog/american-chinese-open-model-frontier-gap-benchmark) stuurde dezelfde 100 WebBrain first-action-cases naar dertien OpenRouter-routes. De primaire score vergeleek de genormaliseerde actie van elk model met alle twaalf peers; geen enkel referentiemodel trad op als judge.

Hier zijn de direct vergelijkbare rijen van Qwen en Laguna:

| Metriek | Laguna XS 2.1 | Qwen 3.6 27B |
| --- | ---: | ---: |
| Exact-actie peer-consensus | **41.3%** | 38.1% |
| Toolnaam peer-consensus | 73.5% | **74.3%** |
| Schema-geldige / uitgezonden calls | **88 / 89** | 83 / 92 |
| Ideale toolnaamkeuzes | 31 | **36** |
| Exact ideale acties | 5 | **17** |
| Median latency | **1.15s** | 2.23s |
| p95 latency | **2.15s** | 19.36s |
| Waargenomen replaykosten van 100 calls | **$0.073** | $0.670 |
| Inputs op het geteste route | **Alleen tekst** | Tekst, afbeelding, video |

Dit is een verdeeld oordeel.

Laguna was sneller, goedkoper, betrouwbaarder qua schema en drie plaatsen hoger in exact-actieconsensus: zevende tegenover negende. Qwen koos vaker de ideale tool van de benchmark en produceerde meer exact ideale acties. Qwen had ook negen schema-ongeldige calls, overwegend misvormde accessibility-filters, terwijl Laguna één ongeldig `press_keys`-argument had.

De tabel onderschat Laguna's lokale snelheidsvoordeel mogelijk zelfs. Ze vergelijkt twee onafhankelijk gehoste cloud-routes, dus ze kan architectuur niet loskoppelen van provider-infrastructuur. Op identieke RTX 5090-hardware met even rijpe NVFP4-kernels zouden we verwachten dat Laguna's 3B-active MoE op token-generatiesnelheid verder van Qwen's dense 27B loskomt. De nodige nuance is net zo belangrijk: Qwen's lokale pad werkt al, terwijl die Laguna-meting niet uitgevoerd is.

Onze eerdere bevroren Sonnet-referentie Laguna-test was negatiever: 65% all-case Sonnet-alignement, zes exacte eerste acties en drie misvormde toolnamen. Dat oordeel was eerlijk voor die route en harness, maar het was nooit een vision-resultaat. Het upstream Laguna-model was text-to-text, het endpoint blootstelde geen image-input, en de first-action-test mat screenshotbegrip niet. De nieuwere dertien-model rerun bleef voor Laguna ook tekst-only, maar zijn peer-consensusresultaat liet zien dat het model concurrerender was dan de oorspronkelijke één-referentie-framing suggereerde.

De eerlijke lezing is dus niet “Laguna versloeg Qwen.” Het is dit: **Laguna's tekst-ruggengraat had al genoeg plannerkwaliteit en -efficiëntie om in het gesprek mee te doen, terwijl Qwen het rijpere en preciezere multimodale pakket behield.** Een vision-pad toevoegen neemt Laguna's grootste structurele minpunt weg.

## Waarom de vision checkpoint alles verandert

Een browser-agent kan niet van alleen text leven. Accessibility-bomen en geëxtraheerde paginatext missen canvassen, grafieken, visuele foutstatussen, geselecteerde controls, layoutrelaties en interfaces met zwakke semantiek. Een tekst-only Laguna-route kon een efficiënte planner zijn, maar niet WebBrain's enige lokale model.

[Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) verandert die productvergelijking. De repository bevat nu:

- de exact gepinde Poolside Laguna XS 2.1 NVFP4-ruggengraat;
- een bevroren MoonViT vision toren van 416.9M parameters;
- de definitieve PatchMerger-projector van 30.68M parameters getraind op 100.000 voorbeelden;
- vingerafdrukken en machineleesbare herkomst voor de verpakte artefacten.

In architecturale termen bestaat de ontbrekende brug nu. Laguna is niet langer gediskwalificeerd van de shortlist multimodale lokale modellen simpelweg omdat de upstream checkpoint niet kan zien.

Dat betekent **niet** dat het werk af is. De model card publiceert opzettelijk nog geen serving-command. Multimodale configuratie, processor- en serving-integratie, NVFP4-equivalentie, loading op één GPU en definitieve image-inference-validatie blijven open. Het doel-serving-recept is momenteel een Blackwell RTX PRO 6000 96GB-configuratie, niet het al aangetoonde 32GB Qwen-workstation-pad. Fijnmazige OCR, kleine controls, GUI grounding en hallucinekalibratie vragen ook om bredere evaluatie.

“Verandert alles” betekent dus **Laguna is verschoven van structureel onvolledig naar technisch plausibel als volledige browsermodel**. Het betekent niet dat een ongevalideerde development checkpoint al van Qwen heeft gewonnen.

## Welke moet u draaien?

| Uw prioriteit | Beter keuze nu | Waarom |
| --- | --- | --- |
| Eén privé multimodaal model op een RTX 5090 | **Qwen 3.6 27B NVFP4** | Bewezen lokaal serving-pad, native ondersteuning voor beeld/video, en een mediaan van 1.76s in onze eerdere lokale planner-run |
| Hoogste verwachte tokensnelheid op dezelfde RTX 5090 | **Laguna XS 2.1 Vision, zodra geoptimaliseerd** | Slechts 3B taalparameters actief per token; waarschijnlijk wordt de cloud-snelheidsvoorsprong groter, maar nog niet lokaal gemeten |
| Laagste actieve compute voor tekst en coding | **Laguna XS 2.1** | Slechts 3B van 33B parameters actief per token; upstream-kwantisaties en een gedocumenteerd 36GB Mac-pad |
| Experimenteel lokaal browser-vision op grotere Blackwell-hardware | **Laguna XS 2.1 Vision NVFP4** | Efficiënte agentische ruggengraat plus MoonViT-zicht, als u kunt helpen de serving-integratie af te maken en te valideren |
| Rijp visueel en video-begrip | **Qwen 3.6 27B** | Multimodaliteit is native, gedocumenteerd en door Qwen gebenchmarkt over beeld-, ruimtelijke, document-, visual-agent- en videotaken |
| Beste gemeten WebBrain hosted-tekstefficiëntie | **Laguna XS 2.1** | Hogere exact-actieconsensus, lagere median en p95 latency, en lagere waargenomen replaykosten in dezelfde-payload-run |
| Beste WebBrain ideale-actieprecisie van de twee | **Qwen 3.6 27B** | 36 ideale toolnamen en 17 exacte ideaal tegenover Laguna's 31 en 5 |

Het hardware-onderscheid is belangrijk. Een 3B-active MoE betekent niet dat er slechts 3B parameters opgeslagen hoeven te worden. Laguna draagt nog steeds een 33B-ruggengraat, en de vision toren, projector, KV-cache, serving-engine en contextlengte verbruiken allemaal geheugen. Maar zodra het pakket resident is, is het lage aantal actieve parameters een echt compute- en snelheidsvoordeel. Kwantisatie en MoE-bewust runtime-ontwerp bepalen hoeveel van dat theoretische voordeel op een bepaalde machine verschijnt.

## Amerikaanse en Chinese open weights staan vrijwel oog in oog

Het geopolitieke beeld is snel veranderd. In onze dertien-model benchmark hielden Chinese open-weight-modellen nog steeds de eerste twee posities en zes van de top negen. Qwen bleef onze beste aanbeveling voor één RTX 5090 omdat het eigendom, multimodaliteit en praktische inzet beter combineerde dan alles anders in de set.

Laguna XS 2.1 verkleinde de Amerikaanse kant van de kloof al vóór vision: een 33B/3B-actief model eindigde zevende, antwoordde in 1.15 seconden aan de mediaan en kostte zeven cent voor de replay. Die ruggengraat een geloofwaardig pad naar visueel begrip geven maakt Poolside's model een echte concurrent in plaats van een slimme tekst-only specialist.

Amerikaanse en Chinese open-weight-modellen staan nu vrijwel oog in oog in het lokale-agentgesprek: Qwen leidt op geïntegreerde multimodale rijpheid en consumer-GPU-gereedheid; Laguna daagt uit op actieve compute-efficiëntie, latency, hosted kosten en agentische specialisatie. Als het Laguna vision-pakket zijn resterende serving- en visuele-kwaliteitspoorten passeert, komt de keuze neer op workload en hardware in plaats van een categorische capaciteitskloof.

Er is ook een nuttige complicatie: Laguna Vision zelf overschrijdt de nationale grens. Poolside levert de Amerikaanse taal-ruggengraat, Moonshot levert de Chinese MoonViT-toren, en WebBrain levert de projector en verpakking. Open-weight-vooruitgang wordt tegelijk concurrerend en collaboratief.

## Conclusie

**Qwen 3.6 27B is vandaag nog steeds beter voor de meeste mensen.** Het is het model om te kiezen als je een getest, geïntegreerd lokaal VLM op een GPU van 32GB-klasse wilt en geen tijd kunt besteden aan het afmaken van een serving-stack.

**Laguna XS 2.1 is nu een serieus sterke kandidaat.** Zijn MoE-architectuur is niet louter een grootte-truc: door 3B in plaats van 27B taalparameters te activeren heeft het een echt pad om Qwen te verslaan op latency en doorvoer. Zijn same-payload plannerrij was al sneller en goedkoper dan die van Qwen, en de nieuwe MoonViT-projector neemt de grootste reden weg waarom we hem eerder niet als compleet browsermodel konden aanbevelen.

De volgende bepalende test is niet nog een tekst-only first-action replay. Het is een gecontroleerde, end-to-end visual-agent benchmark op het voltooide NVFP4-pakket: screenshots, OCR, grafieken, rijke editors, spatial grounding, tool-call-geldigheid, latency en geheugen op echte lokale hardware. Tot die tijd wint Qwen het deploymentbesluit—maar Laguna heeft de race echt gemaakt.

Tags: #Qwen36 #LagunaXS #Poolside #MoonViT #NVFP4 #LocalLLM #LocalVLM #OpenWeights #BrowserAgent #WebBrain

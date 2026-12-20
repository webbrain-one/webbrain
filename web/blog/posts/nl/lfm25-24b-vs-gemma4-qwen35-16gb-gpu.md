---
title: >
  Slechts 2.45B actief: LFM 2.5 24B versus Gemma 4, Qwen 3.5 en Ternary Bonsai 2 voor een 16 GB GPU
slug: lfm25-24b-vs-gemma4-qwen35-16gb-gpu
sortOrder: -470
date: 2026-11-15
readTime: 9 min read
description: >
  We testen LFM 2.5 24B, Gemma 4 26B, Qwen 3.5 9B en Ternary Bonsai 2 27B op 100 bevroren browserplanner-cases, en vergelijken toolkeuzes, thinking en vision.
excerpt: >
  Liquid's kleine actieve pad komt dicht in de buurt van de gevestigde planners, maar Ternary Bonsai 2 verandert onze aanbeveling: 77% overeenkomst met Sonnet en 17 exacte acties van een taalmodel van ruwweg 6 GB.
cardTitle: >
  16 GB GPU: LFM 2.5, Gemma, Qwen en Bonsai 2
titleTag: >
  LFM 2.5 versus Gemma, Qwen en Bonsai 2: 16 GB GPU-benchmark - WebBrain-blog
ogTitle: >
  LFM 2.5 24B versus Gemma, Qwen en Ternary Bonsai 2 voor een 16 GB GPU
ogDescription: >
  Identieke bevroren verzoeken, 100 cases per model. Bonsai leidt in overeenkomst met Sonnet en exacte acties; Qwen 3.5 leidt in verwachte-toolselectie met één case. Thinking, vision en memory worden apart beschouwd.
twitterTitle: >
  LFM 2.5 versus Gemma, Qwen en Ternary Bonsai 2 voor een 16 GB GPU
twitterDescription: >
  We spelen 100 bevroren verzoeken per model af. Ternary Bonsai 2 bereikt 77% overeenkomst met Sonnet en 17 exacte acties, en verandert onze aanbeveling voor een 16 GB GPU.
keywords:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
  - Ternary Bonsai 2 27B
  - Qwen 3.8 27B
  - Prism ML
  - OpenBonsai
  - ternary quantization
  - 16 GB GPU
  - RTX 4060 Ti 16 GB
  - RTX 5060 Ti 16 GB
  - local LLM
  - browser agent benchmark
  - tool calling
  - thinking mode
  - WebBrain
tags:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Liquid AI blijft ons interessante redenen geven om lokale modellen te heroverwegen. Zijn kleine LFM 3-modellen hebben indrukwekkende mogelijkheden voor hun omvang getoond: in onze [vergelijking op de releasedag](/blog/lfm3-vl-2b-vs-webbrain-compass-vld) won LFM3-VL-2B zes van de negen algemene vision- en text-suites tegen ons op MiniCPM gebaseerde Compass-model.

Maar wat dacht je van Liquids grootste model, iets eerder uitgebracht?

**LFM 2.5 24B-A2B slaat 24 miljard parameters op terwijl het per token ongeveer 2.45 miljard activeert.** Dat maakt het een interessante uitdager voor consumentenhardware. We testten het tegen twee gevestigde WebBrain-kandidaten—**Gemma 4 26B-A4B en Qwen 3.5 9B**—met onze originele bevroren browserplanner-benchmark.

Verdient het nieuwste model voor iemand met een 16 GB GPU de plek van die oudere favorieten? Laten we kijken hoe ze het doen.

We voegden ook een vierde kandidaat toe: **Prism ML's Ternary Bonsai 2 27B**, een zwaar gekwantiseerde versie van **Qwen3.8-27B**, een van de sterkste open-weight modellen die we voor browserwerk hebben geëvalueerd. Qwen3.8 had al een sterke [lokale browser-vision-referentie](/blog/tiny-vision-models-qwen38-reference) neergezet; Bonsai vraagt hoeveel van het nut van dat model een veel agressievere gewichtscompressie overleeft.

Ternary-compressie is ook het onderwerp van ons [OpenBonsai-werk](/blog/openbonsai-open-source-ternary-quantization), dat een open pipeline ontwikkelt voor het comprimeren van modellen en gespecialiseerde fine-tunes. Het hier geteste checkpoint is het uitgebrachte Bonsai 2-model van Prism ML.

## Welke 16 GB GPU?

Dit omvat de **RTX 4060 Ti 16 GB** en **RTX 5060 Ti 16 GB**, naast de **RTX 4070 Ti SUPER, RTX 4080, RTX 4080 SUPER, RTX 5070 Ti en RTX 5080**.

Controleer de exacte configuratie: de gewone RTX 4060 en RTX 5060 hebben 8 GB, en beide Ti-modellen hebben ook 8 GB-versies. [NVIDIA-specificaties](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)

Onze vergelijking gaat over modelselectie voor dat geheugenbudget. We hebben deze modellen niet over al die kaarten gemeten.

## Vier modellen, twee routes naar een kleinere inzet

| Model | Architectuur | Actieve parameters per token | Screenshot-invoer |
| --- | --- | ---: | --- |
| Qwen 3.5 9B | **Dense** | Ongeveer 9B | Ja |
| Gemma 4 26B-A4B | MoE | Ongeveer 3.8B | Ja |
| LFM 2.5 24B-A2B | MoE | Ongeveer 2.45B | **Nee—alleen tekst** |
| Ternary Bonsai 2 27B | **Dense, ternary gewichten** | Ongeveer 27B | Ja, met de vision-projector |

Qwen 3.5 9B en Bonsai 2 27B zijn **dense modellen**. Gemma en Liquid activeren per token een subset van hun opgeslagen parameters. Hun kleinere actieve aantallen verminderen de berekening, terwijl de volledige gewichtsvoetafdruk nog steeds uitmaakt voor de inzet. Zie de officiële modelkaarten van [Qwen](https://huggingface.co/Qwen/Qwen3.5-9B), [Gemma](https://huggingface.co/google/gemma-4-26B-A4B-it), [Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B) en [Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf).

De twee kleinere actieve paden en Bonsai's agressieve compressie richten zich op verschillende kosten. Bonsai berekent nog steeds via een dense taalmodel van de 27B-klasse; ternary gewichten verkleinen zijn opgeslagen voetafdruk. Zijn **PTQ1_0-taalmodelfile is ongeveer 5.95 GB**, met een optionele **0.63 GB Q8 vision-projector**. Dat zijn componentgroottes, geen totale VRAM-metingen. [Bonsai-model en packing-details](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)

Qwen 3.5 en Gemma zijn hier de oudere referentiepunten. Liquid en Bonsai zijn de nieuwere uitdagers, maar de releasedag alleen zegt ons weinig over de betrouwbaarheid van browsertools.

## Dezelfde bevroren test

We hergebruikten de gearchiveerde resultaten van Qwen en Gemma van 23 mei en lieten Liquid en Bonsai door **exact dezelfde 100 opgeslagen verzoeken** gaan:

- Dezelfde systeemprompt en **41 tooldefinities**.
- Dezelfde per-case gebruikersberichten en pagecontext.
- Temperatuur **0.15** en een outputbudget van **4,096 tokens**.
- Alleen het gevraagde model veranderde.

We verifieerden alle 200 historische Qwen/Gemma-verzoekbodies tegen de gearchiveerde referentie voordat we de nieuwe kandidaten uitvoerden. Het afspelen van die opgeslagen verzoeken vermijdt ook wijzigingen die door de huidige message builder zijn aangebracht.

Liquid draaide lokaal via llama.cpp met **UD-Q4_K_XL**, met thinking ingeschakeld. Alle 100 verzoeken slaagden. Elk antwoord bevatte bewijs van redeneren, en geen enkel bereikte de outputlimiet.

Bonsai draaide lokaal met **PTQ1_0**, met **32,768 context per slot** en zijn normale thinking-modus ingeschakeld. We behielden de eerste 22 geslaagde cases toen we overstapten op **vier gelijktijdige verzoeken** voor de overige 78. Twee mislukte transportpogingen—één onderbroken door een serverherstart, één die de HTTP-wachtlimiet bereikte—werden gearchiveerd en met identieke verzoeken herhaald. De uiteindelijke gescoorde set bevat **100 geslaagde antwoorden**, allemaal met bewijs van redeneren en geen afgekapt door het outputbudget. De pogingen veranderden geen prompt, tooldefinitie, temperatuur of tokenlimiet.

De historische modellen behouden hun oorspronkelijke serving-omstandigheden. Backends, kwantisaties, templates en hardware verschillen, en hun thinking-instellingen zijn niet volledig vastgelegd. Daarom laten we reactietijden buiten deze vergelijking.

## De resultaten

Alle onderstaande aantallen zijn van 100.

| Model | Toolcalls uitgebracht | Overeenkomst met Sonnet | Verwachte tool geselecteerd | Exacte tool + argumenten |
| --- | ---: | ---: | ---: | ---: |
| **Qwen 3.5 9B** | 90 | 70 | **35** | 15 |
| **Gemma 4 26B-A4B** | 87 | 71 | 30 | 13 |
| **LFM 2.5 24B-A2B** | 95 | 69 | 28 | 6 |
| **Ternary Bonsai 2 27B** | **96** | **77** | 34 | **17** |

Bonsai brengt de meeste eerste calls uit: **96 native calls, allemaal 96 schema-geldig**. Liquid brengt **95 native eerste calls** uit, waarvan **94 voldoen aan de aangegeven schema's**. Geen van beide nieuwe modellen had een fallback voor content parsing nodig.

Liquids totale overeenkomst met Sonnet blijft dicht bij de gevestigde modellen: **69 tegenover 70 voor Qwen en 71 voor Gemma**. Bonsai bereikt **77**, het hoogste in deze run met vier modellen. Dit zijn losse runs, dus kleine verschillen mogen niet als een betrouwbare algemene rangorde worden behandeld.

Er zit een bijzonder nuttig detail achter die scores. Op de **92 cases waar Sonnet daadwerkelijk een tool aanriep**, komt Bonsai's toolkeuze **73 keer** overeen, vergeleken met **65** voor zowel Liquid als Gemma en **64** voor Qwen. De voorsprong van Bonsai blijkt dus ook wanneer gedeelde no-tool-antwoorden worden uitgesloten. Gemma's twee-punt totale voorsprong op Liquid komt door aanvullende gedeelde no-tool-responsen.

**Liquid is concurrerend met de oudere referenties bij brede toolkeuze.** Tegen de apart opgestelde ideale acties **leidt Qwen de verwachte-toolselectie, 35 tegenover Bonsai's 34**, terwijl **Bonsai de exacte tool-en-argumentmatches leidt, 17 tegenover Qwen's 15**. Geen model wint elke kolom.

Dit zijn metingen van openingsacties. Er werden geen browsertools uitgevoerd, dus de tabel meet geen voltooide taken.

## Waarom zes exacte matches context nodig hebben

**Liquid's exacte-actscore van 6/100** is zijn zwakste resultaat, maar exact matchen is bewust letterlijk.

Bijvoorbeeld, op de YouTube-navigatiecase gaf Liquid terug:

```text
https://www.youtube.com
```

De referentie verwachtte:

```text
https://www.youtube.com/
```

Dat telt als een strikte mismatch, ook al zouden beide adressen normaal dezelfde pagina bereiken.

Andere verschillen zijn wezenlijk. Op de Firefox-extensiebeheercase genereerde Liquid **`https://about:addons`** in plaats van **`about:addons`**. Zijn enige schemaovertreding was `press_keys({key: "m"})`, buiten de aangegeven key enum.

De exacte score combineert dus onschuldige spellingverschillen met echte argumentdefecten. We behouden beide in de resultaten in plaats van elke mismatch als even ingrijpend te behandelen.

Liquid koos ook **51 keer** voor `get_accessibility_tree`, exact gelijk aan Gemma's aantal; Bonsai koos het **47 keer** en Qwen **39 keer**. Die inspecteer-eerst-voorkeur helpt verklaren waarom meer toolcalls uitbrengen niet automatisch meer ideale-actiematches oplevert.

## Bonsai verandert de aanbeveling

Het ternary checkpoint leidt tegelijk twee nuttige maten: **77/100 overeenkomst met Sonnet en 17/100 exacte acties**. Zijn **34 verwachte-toolmatches** liggen ook slechts één onder Qwen 3.5 9B. Deze resultaten maken het de sterkste totale plannerkandidaat in deze run met vier modellen, terwijl de smalle exacte-actie-afstand nog steeds zorg verdient.

Sommige overwinningen zijn concreet. Op de Firefox-extensiebeheercase selecteert Bonsai het verwachte **`about:addons`**. Op de koffieshop-zoekcase construeert het de verwachte Google-zoek-URL met de query er al in; Qwen en Gemma navigeren eerst naar de startpagina van Google.

Dat is een bemoedigend resultaat voor een zwaar gekwantiseerd dense 27B-model. Het meten van het compressieverlies zelf zou een aparte, niet-gecomprimeerde Qwen3.8-27B-referentie met hetzelfde protocol vergen. We oefenden hier tekstplanning; behouden screenshotkwaliteit zou ook een eigen evaluatie nodig hebben.

Runtime-compatibiliteit doet ertoe. Onze **PTQ1_0**-run gebruikt de bijbehorende ternary-bekwame llama.cpp-build. Volg Prism ML's [packing- en runtime-instructies](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) bij het kiezen van een file en server.

## Thinking is verplicht—en WebBrain raadt het toch aan

LFM 2.5 24B-A2B is een **redeneer-only model**. Zijn template begint de generatie met `<think>`; thinking is deel van zijn normale werking. [Liquid-modelkaart](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)

Een klein aantal actieve parameters neemt het werk van het genereren van redeneertokens niet weg. MoE vermindert de berekening per token, terwijl thinking tokens toevoegt vóór de definitieve actie.

WebBrain raadt thinking-modus voor browserautomatisering toch aan, dus Liquids gedrag past bij ons aanbevolen gebruik. Het onderscheid is dat thinking voor dit checkpoint verplicht is.

In deze run bood het budget van 4,096 tokens ruimte voor zijn redeneren en antwoorden zonder afkappen.

Bonsai denkt ook standaard, en al zijn 100 gescoorde antwoorden bevatten bewijs van redeneren. Zijn antwoorden pasten in hetzelfde output-tokenbudget nadat de twee transportfouten opnieuw werden geprobeerd.

## Het grootste nadeel: Liquid kan niet zien

**LFM 2.5 24B-A2B is alleen tekst.**

Het kan paginatекst, accessibility trees en brows-toolresultaten gebruiken. Dat dekt een flink deel van browserautomatisering. Maar het kan niet rechtstreeks een screenshot inspecteren wanneer het nuttige bewijs een ongelabeled pictogram is, een canvas, een grafiek, of een visuele staat die in de accessibility tree ontbreekt.

Qwen en Gemma behouden die mogelijkheid. Bonsai ondersteunt ook invoer van afbeeldingen via zijn optionele vision-projector, hoewel deze bevroren planner-run geen screenshots bevat.

Je kunt Liquid koppelen aan een apart vision-model, maar dat voegt een component en een geheugeneis toe. Voor iemand die met één lokaal model planning en screenshots wil afdekken, is dit een flink nadeel.

## Wat we op een 16 GB kaart zouden draaien

**Ternary Bonsai 2 27B is nu onze eerste plannerkandidaat wanneer een compatibele ternary-runtime beschikbaar is.** Het leidt in overeenkomst met Sonnet en exacte acties in deze vergelijking, met een taalmodelfile van ongeveer 5.95 GB. Zijn optionele vision-component houdt ook een setup met één model mogelijk, mits dat pad op de gekozen backend wordt geëvalueerd.

**Qwen 3.5 9B blijft een nuttige conventionele referentie.** Het leidt in verwachte-toolselectie met één case, ondersteunt screenshots en komt dicht bij Bonsai op exacte acties. Het is nog steeds een redelijk startpunt als het gespecialiseerde ternary-servingpad ongewenste setupwerk toevoegt.

**Gemma 4 26B-A4B blijft een dicht alternatief**, vooral als het al goed werkt met jouw gekozen kwantisatie en context. Controleer de volledige geheugeneis: sommige 4-bit-pakketten plus de vision-projector overschrijden het beschikbare budget vóór contexttoewijzingen. [Gemma-kwantisatiefiles](https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/tree/main)

**LFM 2.5 24B-A2B verdient overweging voor tekstgebaseerde browserworkflows.** Het komt overeen met Gemma's toolnaam-overeenkomst op Sonnets tool-cases en produceert consequent native calls. Zijn extreem kleine actieve pad is interessant, maar zwakkere exacte-actieresultaten en ontbrekende vision houden het tegen onze standaardvervanger te worden.

Liquids grootste LFM 2.5 komt bij brede toolselectie dicht bij de gevestigde spelers. De toevoeging die onze shortlist het meest verandert is Bonsai: een zwaar gekwantiseerde versie van een sterk open-weight model, met het beste totale plannerresultaat hier en een gewichtsvoetafdruk die geschikt is voor verder testen op een 16 GB GPU.

Download de [vergelijkingsgegevens met vier modellen](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu/comparison.json). De [benchmark-evidence-directory](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-11-15-16gb-frozen-comparison-bonsai2) bevat het rapport, verzoek-hashes, gearchiveerde rubric-referenties en reproduceercommando's.

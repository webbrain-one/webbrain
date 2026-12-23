---
title: >
  Zes betaalbare Qwen-visionmodellen vergeleken: 600 aanvragen, 54 cent op OpenRouter
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  We hebben elk huidige sub-dollar Qwen-visionmodel op OpenRouter door WebBrain's browser-visionbenchmark met 100 cases gehaald. Qwen3-VL-32B Instruct won op kwaliteit, de MoE 30B-A3B evenaarde dat met dubbele snelheid, en de thinking-varianten factureerden vier tot vijf keer de outputtokens voor weinig of geen winst.
excerpt: >
  Dense 32B Instruct pakt de kwaliteitskroon met 69 strict passes. De MoE 30B-A3B blijft één pass achter met de helft van de latentie. Beide thinking-varianten kostten 4-5x meer outputtokens en versloegen hun instruct-zussen niet — behalve bij 8B, waar thinking 13 passes waard was.
titleTag: >
  Zes betaalbare Qwen-visionmodellen vergeleken op OpenRouter - WebBrain-blog
ogTitle: >
  Zes betaalbare Qwen-visionmodellen vergeleken op OpenRouter
ogDescription: >
  600 image-aanvragen, nul fouten, 54 cent in totaal. Waar Qwen's goedkope visionmodellen echt verschillen: latentie, outputtokenverbruik en een harde klif onder 30B.
twitterTitle: >
  Zes betaalbare Qwen-visionmodellen vergeleken op OpenRouter
twitterDescription: >
  Qwen3-VL-32B Instruct wint onze browserbenchmark met 100 cases voor $0.02 per volledige run. Thinking-varianten factureren 4-5x de tokens. Alle tabellen in het artikel.
keywords:
  - Qwen3-VL
  - OpenRouter
  - vision model benchmark
  - browser agent
  - qwen3.5-35b-a3b
  - Qwen3-VL-32B Instruct
  - Qwen3-VL-30B-A3B
  - reasoning models
  - vision language model
  - WebBrain
tags:
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Je hebt geen dure API nodig om een browseragent ogen te geven.** We duwden alle zes huidige sub-dollar visionmodellen van Qwen op OpenRouter door onze [browser-visionbenchmark met 100 cases](https://github.com/webbrain-one/webbrain/tree/main/test/vision) — dezelfde screenshots, dezelfde production-prompt met zes secties, dezelfde strenge rubriek waarmee we WebBrain's eigen vision-subysteem evalueren. Alle 600 aanvragen voltooiden zonder één fout, en de hele sweep kostte **$0.53**. Het dense Qwen3-VL-32B Instruct won op kwaliteit. Zijn MoE-zus evenaarde dat met dubbele snelheid. En de twee "thinking"-varianten factureerden vier tot vijf keer de outputtokens voor een winst die je op één hand kunt tellen.
---

## De opstelling

Zes model-ID's, allemaal bediend via hetzelfde OpenRouter-account op 22 augustus 2026. Prijzen zijn OpenRouter-lijstprijzen per miljoen tokens:

| Model | Architecture | In / 1M tok | Out / 1M tok |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | dense VL, 8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | dense VL, 8B + redeneren | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | MoE VL, ~3B actief | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | MoE VL, ~3B actief + redeneren | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | dense VL, 32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | MoE generalist (tekst+beeld+video) | $0.25 | $1.25 |

Merk op wat in die tabel ontbreekt: elk duur model. De duurste rij kost een kwart cent per 1K inputtokens. Dit is het budgetsegment, en de vraag is hoeveel capaciteit hier beneden overleeft.

## Resultaten

Elk model zag alle 100 cases met WebBrain's production screenshot-contract: temperatuur 0, max 800 tokens, zes verplichte secties, strenge rubriekscore tegen verwachte feiten. Een strict pass betekent dat het volledige contract plus de gewogen feiten van de case zonder kritieke tegenstrijdigheid werden teruggevonden.

| Model | Strict passes | Mean rubric | Mean latency | Output tokens | Cost / 100-case run |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

Drie dingen springen eruit.

**De eerste plaats is een verkapte gelijkspel.** Het dense 32B scoort één strict pass en een half punt rubriek boven de MoE 30B-A3B. Maar de MoE antwoordt in 2.2 seconden waar het dense model 4.6 nodig heeft. Voor een interactieve browseragent die naar zijn eigen screenshots kijkt, stapelt latentie zich op over elke stap van een taak; we zouden de MoE kiezen voor production-loops en het dense model als je maximale nauwkeurigheid per aanvraag wilt.

**De generalist verslaat de specialisten niet.** Qwen3.5-35B-A3B is de vlaggenschip-achtige optie — grotere contextklasse, video-invoer, nieuwste generatie. Op browserschermen eindigde hij derde, achter beide dedicated VL-zussen, terwijl hij 2-4x hun outputtokens verbrandde. Als je workload screenshots zijn, zijn de VL-afgestelde rijen simpelweg beter en goedkoper.

**De 8B instruct is een ander product.** Met 48 strict passes blijft hij twintig punten achter op de koplopers, en de vorm van zijn faalcurve doet er meer toe dan het gemiddelde, waar we hieronder op ingaan.

## Wat het extra geld koopt

Strict-pass-percentage per moeilijkheidsband (20 cases per band):

| Band | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Easy | 60% | 65% | 70% | 65% | 70% | 80% |
| Basic | 65% | 70% | 80% | 80% | 75% | 70% |
| Intermediate | 50% | 65% | 70% | 65% | 80% | 60% |
| Advanced | 35% | 55% | 60% | 50% | 65% | 70% |
| Challenging | 30% | 50% | 60% | 50% | 55% | 55% |

De 8B instruct valt van een klif precies waar een browseragent de meeste hulp nodig heeft: moeilijke overlays, afgeschermde bedieningselementen, ambiguë toestanden. Elk model op 30B-plus houdt een ruwe vloer van 55-70% aan over alle vijf bands. Onder 30B houdt alleen de thinking-variant die vorm.

## Thinking: de moeite waard bij 8B, niet bij 30B

Dit is het schoonste experiment in de set, omdat beide maten gepaarde instruct/thinking-checkpoints leveren:

- **Bij 8B:** thinking voegt **+13 strict passes** toe (61 vs 48). Als je vastzit op kleine modellen, redt de reasoning-checkpoint echt moeilijke cases — de advanced-band springt van 35% naar 55%.
- **Bij 30B:** thinking *verliest* zes passes (62 vs 68). Wat de extra tokens ook kopen, ze kopen ook overthinking van makkelijke schermen.

Hoe dan ook betaal je ervoor: de thinking-varianten emitteerden **4-5x de completiontokens** van hun instruct-zussen (75.5K vs 14.9K bij 8B; 68.5K vs 17.1K bij 30B), draaiden ongeveer drie keer langzamer, en kostten bij lijstprizen ruwweg acht keer meer per run.

Een meetkanttekening voor wie dit repliceert: onze harness registreert OpenAI-stijl `reasoning_content`, terwijl OpenRouter redenering onder zijn eigen `reasoning`-veld streamt, dus onze vastgelegde redeneertekst is leeg hoewel het tokengebruik duidelijk maakt dat de redenering plaatsvond en gefactureerd werd. Scores werden alleen op definitieve inhoud berekend, wat eerlijk is — maar beschouw onze "reasoning chars"-velden in de vastgelegde resultaten als nul per conventie, niet per waarneming.

## Waar ze allemaal breken

Strict-pass-percentages op categorieniveau leggen gedeelde blinde vlekken bloot die geen hoeveelheid parameters in dit segment oploste:

| Category | Best of six | Worst of six |
| --- | ---: | ---: |
| form-validation | 20% (twee modellen) | 0% (vier modellen) |
| modal-overlay | 20% (twee modellen) | 0% (vier modellen) |
| multilingual-OCR | 40% (35B generalist) | 0% (drie modellen) |
| calendar | 100% | 20% (8B instruct) |
| checkout | 80% | 20% (8B instruct) |
| consent-banner | 100% | 0% (8B instruct) |

Formuliervalidatie en modal overlays zijn over de hele linie wreed — dit zijn precies de staten waar een automatiseringsagent de meeste betrouwbare vision nodig heeft, en het hele budgetsegment mist ze grotendeels. Ondertussen zijn toastmeldingen, datatabellen en grafieken lezen gratis wins op 100% vrijwel overal.

Achttien van de 100 cases faalden voor **alle zes modellen**. Dat is de eerlijke vloer van dit prijssegment vandaag, en het is een nuttige doellijst voor fine-tunes zoals [ons 450M browser-specifiek model](/blog/tiny-vision-models-compared-ii).

Eén voor de weg: op case 001 — een gewoon inlogscherm — was het *enige* model dat een perfecte score verdiende de 8B instruct, de slechtste presteerder overall. Elke grotere zus liet details vallen. Kleine modellen zijn onbetrouwbaar; ranglijsten ook.

## Welke moet je bellen

- **Productie-browseragent:** Qwen3-VL-30B-A3B Instruct — nauwkeurigheid op het 90e percentiel bij 2.2 s mediaan en ~$0.24 per duizend screenshots.
- **Maximale nauwkeurigheid per aanvraag:** Qwen3-VL-32B Instruct, één pass beter, twee keer zo langzaam.
- **Vastgelopen onder 10B:** neem de thinking-variant zonder schuldgevoel — het is het enige kleine model hier dat op moeilijke pagina's niet instort.
- **Sla over voor vision-workloads:** Qwen3.5-35B-A3B (goed model, verkeerd gereedschap) en beide thinking-varianten op 30B-plus (meer betalen om minder te scoren).

De complete harness — screenshots, verwachte feiten, scorecode en alle zes vastgelegde resultaatmappen — staat in [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) op GitHub.

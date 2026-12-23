---
title: >
  Inkling maakt de Amerikaanse open-weight-comeback echt multimodaal
slug: thinking-machines-inkling-openrouter-planner-benchmark
sortOrder: -120
date: 2026-07-23
readTime: 10 min read
description: >
  We testten Thinking Machines Inkling via OpenRouter op de bevroren browserplanner-benchmark met 100 cases van WebBrain en controleerden daarna het beeld- en audiobegrip.
excerpt: >
  Inkling produceerde 96 geldige calls en koos 45 keer de ideale tool, terwijl het 73% overeenkomst met Sonnet bereikte. Maximaal redeneren hielp niet—maar werkende beeld- en audio-invoer maken deze 975B Amerikaanse open-weight release opvallend compleet.
titleTag: >
  Thinking Machines Inkling OpenRouter plannerbenchmark - WebBrain-blog
ogTitle: >
  Inkling maakt de Amerikaanse open-weight-comeback multimodaal
ogDescription: >
  96 geldige calls, 45 ideale toolkeuzes, 73% overeenkomst met Sonnet, plus geslaagde beeld- en audioprobes. Onze onafhankelijke OpenRouter-test van Thinking Machines Inkling.
twitterTitle: >
  Thinking Machines Inkling: bevroren planner-, visie- en audiertest
twitterDescription: >
  96 geldige calls, 45 ideale toolkeuzes en 73% overeenkomst met Sonnet. Max redeneren verbeterde het resultaat niet, maar de modaliteitsbreedte van Inkling is het echte verhaal.
keywords:
  - WebBrain
  - Thinking Machines
  - Inkling
  - OpenRouter
  - open-weight model
  - American AI
  - multimodal AI
  - audio model
  - browser agent
  - tool calling
  - Poolside Laguna
tags:
  - Thinking Machines
  - Inkling
  - Poolside Laguna
lede: >
  **Thinking Machines Inkling** is een ander soort Amerikaanse open-weight-release: 975B totale parameters, 41B actieve parameters, een permissieve Apache 2.0-licentie en native tekst-, beeld- en audio-invoer. Bij de lancering lijkt het het grootste Amerikaanse open-weight-model naar aantal totale parameters, hoewel dat label afhangt van hoe "American" en "open" worden gedefinieerd. We draaiden de OpenRouter-route via de bevroren first-action-benchmark met 100 cases van WebBrain, herhaalden die met maximaal redeneren en voegden kleine beeld- en audioprobes toe. De uitkomst is geen nieuwe kampioen op plannerscore. Het is interessanter: een zeer parseerbaar, breed model dat meestal de juiste toolfamilie raakt, alle drie de geadverteerde invoermodaliteiten aankan en de recente Amerikaanse open-weight-opleving veel minder theoretisch maakt.
---

## Wat Thinking Machines heeft uitgebracht

[De modelkaart van Inkling](https://thinkingmachines.ai/model-card/inkling/) beschrijft een 66-laags sparse mixture-of-experts-model met **975B totale parameters en 41B actieve parameters**. Elke laag activeert zes van de 256 gerouteerde experts plus twee gedeelde experts, met een hybride van lokale en globale attention.

| Specificatie van Inkling | Officiële waarde |
| --- | ---: |
| Totale / actieve parameters | 975B / 41B |
| Trainingsdata | 45T tokens |
| Invoermodaliteiten | Tekst, beeld, audio |
| Uitvoermodaliteit | Tekst |
| Officiële contextlengte | Tot 1M tokens |
| Licentie | Apache 2.0 |
| BF16-implementatievereiste | Minstens 2TB VRAM |
| NVFP4-implementatievereiste | Minstens 600GB VRAM |

De pretraining-mix van 45T tokens bevatte ook video, hoewel de vrijgegeven interface tekst, afbeeldingen en audio accepteert in plaats van video. Op OpenRouter biedt de beschikbare route **524,288 tokens** context, niet de volledige miljoen tokens uit de kop.

Dit is een belangrijk onderscheid met veel recente open releases. Inkling is niet louter een tekstmodel met een vision-adapter op de roadmap. [Het lanceerbericht van Thinking Machines](https://thinkingmachines.ai/news/introducing-inkling/) en de live-API bieden vandaag beeld- en audio-invoer. Audio-uitvoer wordt niet ondersteund; Inkling luistert en antwoordt in tekst.

## Het officiële benchmarkprofiel is breed

Thinking Machines zegt expliciet dat Inkling **niet op elke benchmark het sterkste model is**. De claim is breedte: redeneren, coderen, computergebruik, toolgebruik, visie, audio en fine-tunability in één open-weight-checkpoint.

Geselecteerde standalone resultaten uit het officiële modelkaart:

| Officiële evaluatie | Inkling |
| --- | ---: |
| Humanity's Last Exam, text | 29.7 |
| Humanity's Last Exam, tools | 46.0 |
| SWE-bench Verified | 77.6 |
| SWE-bench Pro Public | 54.3 |
| Terminal-Bench 2.1 | 63.8 |
| MCP Atlas | 74.1 |
| Toolathlon | 45.5 |
| IFBench | 79.8 |
| MMMU Pro | 73.5 |
| MMAU audio | 77.2 |
| VoiceBench | 91.4 |

Die getallen zijn sterk genoeg om een onafhankelijke agent-test te rechtvaardigen, maar ze mogen niet met onze uitkomst worden verward. Thinking Machines evalueerde met `effort=0.99` en `temperature=1.0`; codeertrajecten konden tot 256K tokens gebruiken. WebBrain bevriest een veel korter en deterministischer first-action-probleem.

## Wat we testten

We gebruikten de exacte OpenRouter-model-id:

```text
thinkingmachines/inkling
```

De route adverteerde tekst-, beeld- en audio-invoer, gestructureerde tools, redeneerbediening en een contextvenster van 524,288 tokens. Op het moment van testen [listte OpenRouter](https://openrouter.ai/thinkingmachines/inkling) één provider op:

```text
input:      $1.00 per million tokens
output:     $4.05 per million tokens
cache read: $0.17 per million tokens
```

De bevroren WebBrain-replay bevat 100 browserinstructies, 41 beschikbare tools en dezelfde systeemprompt die we in onze recente tests met lokale modellen gebruikten. Elk model moet zijn eerste actie kiezen; het krijgt geen volledig browsingtraject waarin het een zwakke opening kan herstellen.

We hielden de standaardwaarden van de harness aan:

```text
temperature: 0.15
max output:  4,096 tokens
concurrency: 4
reference:   Claude Sonnet 4.6
freeze:      baseline-2026-05-23.json
system hash: 5c4fac1387025050
```

Dit is bewust geen reproductie van de officiële scaffold van Thinking Machines. Het beantwoordt een smallere productvraag: **kan het gehoste model de eerste browseractie van WebBrain betrouwbaar dispatchen?**

## Bevroren resultaat: geldig en meestal in de juiste toolfamilie

| Metriek | Standaard redeneren | Maximaal redeneren |
| --- | ---: | ---: |
| Verzoeken voltooid | 100 / 100 | 100 / 100 |
| API-fouten | 0 | 0 |
| Ontlede calls | 96 | 95 |
| Schema-geldige calls | 96 | 95 |
| Exacte ideale actie | 16 | 18 |
| Ideale toolnaam | **45** | 42 |
| Sonnet-toolnaamovereenkomst, alle cases | **73%** | 72% |
| Sonnet-overeenkomst, toolgevallen | **75.0%** | 72.8% |
| Mediaan latentie | 1.27s | **1.23s** |
| P95-latentie | 3.78s | **2.85s** |
| Wandtijd, gelijktijdigheid 4 | 38.68s | 38.50s |
| Waargenomen accountafrekening | $0.282 | $0.307 |

De standaardrun is het betere resultaat. Maximaal redeneren voegde twee exacte overeenkomsten toe, maar verloor één ontlede call, drie overeenkomsten op de ideale toolnaam, één Sonnet-overeenkomst en 2.2 procentpunten op de subset met toolgebruik. Het produceerde ook een uitbijter van 7.84 seconden in het slechtste geval.

Onthullender is dat het gerapporteerde redeneergebruik nauwelijks verschoof: ongeveer 4.55K tokens over de standaardrun en 4.57K met `reasoning_effort=max`. Voor deze korte dispatch-taken zorgde de maximum-effort-instelling van OpenRouter niet voor een betekenisvol diepere pass — of Inkling had er simpelweg geen nodig. Hoe dan ook, **het denken hoger zetten is hier geen automatische upgrade**.

## Waarom 45 ideale tools en slechts 16 exacte acties?

Onze strengste metriek vergelijkt de volledige eerste actie, inclusief de argumenten. Inkling koos vaak de bedoelde tool maar met een andere URL, query of argumentvorm. Dat levert een nuttige treffer op de toolnaam op zonder treffer op de exacte actie.

De standaardverdeling van het model toont ook een praktische vooringenomenheid:

```text
get_accessibility_tree  40
navigate                22
clarify                 11
read_page                5
execute_javascript       5
no tool                  4
other tools             13
```

Dat is een verstandige browser-agent-prior. Inkling inspecteert vaak de accessibility tree voordat het handelt en gebruikt de toegewijde `clarify`-tool wanneer een verzoek te weinig gespecificeerd is.

De ambiguïteitsgevallen laten zien waarom één kopscore niet het hele verhaal kan vertellen. Inkling koos in zeven van de acht meerduidige prompts onze ideale toolnaam, maar kwam in slechts twee gevallen overeen met de historische toolnaam van Sonnet. In verscheidene van die gevallen is expliciet aan de gebruiker om ontbrekende informatie vragen de betere productkeuze, zelfs als het van het referentietraject afwijkt.

Onze conclusie is daarom gunstiger dan alleen de 73%-kop: **Inkling is zeer goed dispatchbaar**. De resterende first-action-fouten zijn vaker meningsverschillen over argumenten en beleid dan kapotte toolsyntaxis.

## Een bewust smalle contextcontrole

De gebruiker vroeg ons hier niet weer een brede modelrace van te maken. Daarom nemen we alleen de twee relevante lokale referenties op: ThinkingCap, een INT4-afgeleide van Qwen 3.6 27B, en Gemma 4 31B QAT.

| Bevroren metriek | Inkling via OpenRouter | ThinkingCap 27B INT4 | Gemma 4 31B QAT |
| --- | ---: | ---: | ---: |
| Ontleed / geldig | **96 / 96** | 91 / 91 | 95 / 95 |
| Exacte ideale actie | 16 | **19** | **19** |
| Ideale toolnaam | **45** | 35 | 37 |
| Sonnet-overeenkomst, alle cases | 73% | **77%** | **77%** |
| Sonnet-overeenkomst, toolgevallen | 75.0% | 76.1% | **78.3%** |
| Mediaan latentie | 1.27s | 2.25s | **0.55s** |

Deze tabel is **geen apples-to-apples-vergelijking**. Inkling was een externe, provider-beheerde OpenRouter-route met gelijktijdigheid vier. ThinkingCap en Gemma draaiden lokaal in verschillende kwantisaties, op verschillende niveaus van gelijktijdigheid, via vLLM; de oudere run van Gemma gebruikte bovendien het legacy-pad voor tekstcalls in plaats van native gestructureerde tools.

De bruikbare les is beperkt maar duidelijk. Inkling verslaat geen van beide lokale referenties op Sonnet-uitlijning of exacte acties. Het leidt beide wél op aantal geldige calls en op ideale toolkeuze. Het voordeel is geen schone benchmarkschoonveging — het is betrouwbare gestructureerde dispatch gecombineerd met een veel breder modaliteits- en contextpallium.

## Visie en audio werken vandaag

We voegden twee kleine capaciteitscontroles toe buiten de bevroren tekst-only-suite. Dit zijn smoke tests, geen vervangende benchmarks.

### Beeldprobe

We stuurden een screenshot van een wachtwoordinvoerpagina en vroegen Inkling de pagina te beschrijven en de blokkerende toestand te identificeren. Het extraherde correct de accountidentifier, herkende het lege wachtwoordveld, las de validatiefout, identificeerde het selectievakje en de navigatieknoppen, en concludeerde dat wachtwoordvalidatie de voortgang blokkeerde.

De respons begon na 7.59 seconden en voltooide in 9.98 seconden. De route rapporteerde kosten van ongeveer **$0.0062** voor het beeldverzoek.

### Audioprobe

We synthetiseerden een kort gesproken nonce-bericht met een object en een viercijferige code, stuurden de WAV rechtstreeks naar OpenRouter en vroegen een strak één-regel antwoord. Inkling gaf terug:

```text
OBJECT=lantern; CODE=7429
```

De exacte code en het object waren correct. De totale latentie was 1.85 seconden, tegen gerapporteerde kosten onder **$0.0005**. Dit is slechts een schone transcriptie-en-instructieprobe, maar het bevestigt dat de productieroute audio accepteert en begrijpt in plaats van het alleen te adverteren.

Audio is hier een echt onderscheidend vermogen. Noch onze bevroren plannerscore noch het aantal parameters geeft de waarde weer van één open-weight-model dat een pagina kan inspecteren, een fragment kan beluisteren, kan redeneren en tools kan aanroepen zonder de taak over verschillende specialistische modellen te verdelen.

## Het Amerikaanse open-weight-beeld is veranderd

Lang kwamen de beste goedkope en lokaal bruikbare open modellen in onze tests vooral uit Chinese laboratoria. Recente Amerikaanse releases maken die stelling eindelijk minder absoluut.

De op coderen gerichte modellen van Poolside waren het eerste sterke signaal. Onze [Laguna S 2.1-test](/blog/poolside-laguna-s-openrouter-planner-benchmark/) vond een uitzonderlijk goedkope 118B-A8B-route met geloofwaardig plannergedrag. [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) schaalde dat recept naar 225B totale en 23B actieve parameters. Onze eerdere [Laguna XS-test](/blog/poolside-laguna-xs-openrouter-planner-benchmark/) was veel minder indrukwekkend, dus dit is geen vlaggenwerk: de resultaten moeten nog steeds onafhankelijke tests doorstaan.

Inkling zet de trend in een andere richting voort. Poolside is compact-op-runtime, codering-first en tekst-only. Thinking Machines heeft een veel grotere generalist uitgebracht met beeld- en audiobegrip. Het is te groot voor gewone workstation-implementatie, maar het is ook het meest complete Amerikaanse open-weight-model dat we hebben getest.

## Nadelen die ertoe doen

De breedte van Inkling maakt de afwegingen niet onzichtbaar:

- **Lokale implementatie is infrastructuurschaal.** Minstens 2TB VRAM voor BF16 of 600GB voor NVFP4 plaatst het ver buiten een desktop, inclusief een RTX 5090.
- **OpenRouter had slechts één provider-route.** Dat vermindert routeringsredundantie en maakt de gehoste ervaring afhankelijk van één backend.
- **Audio is alleen invoer.** Het kan spraak en geluid begrijpen, maar produceert geen audio.
- **De officiële limiet van één miljoen tokens is niet de gehoste limiet.** OpenRouter bood tijdens onze test 524,288 tokens.
- **Maximaal redeneren verbeterde het bevroren resultaat niet.** De standaardinstelling was iets sterker en goedkoper.
- **Dit is niet de beste first-action-score in ons archief.** Het betoog voor Inkling rust op volledigheid en betrouwbare tool-dispatch, niet op een benchmarkkroon.

De prijsstelling is aantrekkelijk vergeleken met frontier-gehoste modellen, maar niet in de ultra-goedkope categorie van Poolside. Zwaar gebruik van uitvoer tegen $4.05 per miljoen tokens kan oplopen. Onze bevroren prompts profiteerden van aanzienlijke cache-reads aan de providerkant; de werkelijke credits op de account verschooven met $0.282 voor standaard en $0.307 voor maximaal redeneren.

## Oordeel

Inkling slaagt voor de test die voor zo'n ambitieus model het meest telt: de breedte is echt.

Het voltooide elk verzoek zonder API-fout, produceerde 96 geldige gestructureerde calls, koos vaker onze ideale tool dan de twee smalle lokale referenties, begreep een echte UI-screenshot en decodeerde een synthetische audio-instructie correct. Meer redeneereffort hielp niet, en de 73% Sonnet-uitlijning maakt het niet de beste WebBrain-planner.

Dat is nog steeds een sterke lancering. De combinatie van Apache 2.0-gewichten, 41B actieve parameters, gehoste context van een half miljoen tokens, visie, audio en degelijk toolgebruik is ongebruikelijk. Na de sterkere Laguna-releases van Poolside is Inkling verder bewijs dat Amerikaans open-weight-AI niet langer ontbreekt in het serieuze modelgesprek.

Mappen met bevroren resultaten:

```text
test/llm/results/2026-07-23-inkling-openrouter-default_chrome_thinkingmachines_inkling_frozen
test/llm/results/2026-07-23-inkling-openrouter-max_chrome_thinkingmachines_inkling_frozen
```

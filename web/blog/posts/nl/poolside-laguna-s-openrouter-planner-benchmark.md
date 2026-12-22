---
title: >
  Poolside Laguna S 2.1 bereikt 71% met een high-reasoning-verzoek, maar blijft achter op Hy3
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  Poolside's Laguna S 2.1 verslaat Hy3 op twee gepubliceerde SWE-benchmarks en MiniMax M3 op Terminal-Bench 2.1. Het scoorde 65% in de standaard frozen planner-run van WebBrain en 71% met een high-reasoning-verzoek via OpenRouter, nog steeds onder Hy3 en M3.
excerpt: >
  Laguna S 2.1 is veel schoner dan Laguna XS en opvallend goedkoop op OpenRouter. Een high-reasoning-verzoek tilde het Sonnet-alignement van 65% naar 71%, maar verminderde het aantal geparse tool calls van 86 naar 78 en haalde Hy3 of MiniMax M3 nog steeds niet in.
titleTag: >
  Poolside Laguna S 2.1 OpenRouter WebBrain planner-benchmark - WebBrain-blog
ogTitle: >
  Laguna S 2.1 bereikt 71% in WebBrain met een high-reasoning-verzoek
ogDescription: >
  Poolside Laguna S 2.1 scoorde 65% met standaardredeneren en 71% met een high-effort-verzoek. Het is snel en goedkoop, maar de tweede run verhoogde ook de no-tool-outputs.
twitterTitle: >
  Poolside Laguna S 2.1 WebBrain planner-benchmark
twitterDescription: >
  Laguna S 2.1: 65% Sonnet-alignement standaard, 71% met een high-reasoning-verzoek. Veel goedkoper en sneller dan M3, maar nog steeds onder Hy3/M3 met een no-tool-afweging.
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [De lancering van Laguna S 2.1 door Poolside](https://poolside.ai/blog/introducing-laguna-s-2-1) doet een overtuigende efficiëntieclaim: een Amerikaans open-weight, 118B-A8B codingmodel dat dicht bij Tencent Hy3 ligt op Terminal-Bench 2.1, ervoor uitblinkt op twee SWE-benchmarks, en MiniMax M3 voorblijft op Terminal-Bench. Dat is precies het soort goedkoop, zelf-hostbaar model dat we de recente Chinese planner-leiders zien willen verslaan. We hebben het twee keer door WebBrains bevroren browser-agent first-tool benchmark met 100 cases gehaald. De standaard OpenRouter-run kwam uit op 65% Sonnet-alignement; een expliciet high-reasoning-verzoek verbeterde dat naar 71%. Dat sluit veel van het gat, maar het halveert ook de geparse tool calls van 86 naar 78 en blijft achter op Hy3 met 73% en MiniMax M3 met 75%.
---

## Waarom de lanseringscijfers onze aandacht trokken

De gepubliceerde tabel van Poolside plaatst **Laguna S 2.1 (118B-A8B)** in een serieus coding-agent-segment:

| Gepubliceerde benchmark | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro, openbare dataset | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas, codebase-Q&A | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

De vergelijking met Hy3 is bijna precies wat de kop suggereert: Laguna S staat 1.5 punten achter op Terminal-Bench, gaat dan 2.7 punten voor op SWE-Bench Multilingual en 1.5 punten voor op SWE-Bench Pro. Poolside plaatst het ook 4.2 punten boven MiniMax M3 op Terminal-Bench 2.1.

Dat zijn geen geheime interne cijfers. Poolside publiceert [de trajectories achter haar definitieve evaluatiepogingen](https://trajectories.poolside.ai), wat opmerkelijk behulpzaam is. Er blijft echter een belangrijke methodologische kanttekening: de lanceringspagina zegt dat pass@1 wordt gemiddeld over vier pogingen per taak, behalve DeepSWE, SWE Atlas en Toolathlon met drie pogingen, en de vergelijkingstabel neemt voor de meeste modellen de hoogst beschikbare vendor-, benchmark-auteur- of derden-score. Het is een nuttig overzicht, maar niet één uniforme onafhankelijke run.

Belangrijker: dit zijn langetermijn coding- en terminalbenchmarks. WebBrain stelt een smallere productvraag: krijgt het model een echte browser-agentprompt en 41 beschikbare tools, en kiest het dan één geldige eerste actie?

## Wat Laguna S 2.1 is

[Het modelcard](https://huggingface.co/poolside/Laguna-S-2.1) beschrijft een dun bezette Mixture-of-Experts met 118B totale parameters en ruwweg 8B actieve parameters per token. Het heeft 48 lagen, een contextvenster van 1M tokens, interleaveerd redeneren tussen tool calls, downloadbare weights en een OpenMDW 1.1-licentie.

Op het moment van deze run vermeldde [het betaalde endpoint van OpenRouter](https://openrouter.ai/poolside/laguna-s-2.1):

| Eigenschap | Laguna S 2.1 op OpenRouter |
| --- | --- |
| Invoer | Alleen tekst |
| Uitvoer | Tekst |
| Betaalde context | 1,048,576 tokens |
| Maximale betaalde uitvoer | 131,072 tokens |
| Betaalde invoerprijs | $0.10 / 1M tokens |
| Betaalde uitvoerprijs | $0.20 / 1M tokens |
| Prijs voor gecachte invoer | $0.01 / 1M tokens |
| Gratis context | 262,144 tokens |
| Maximale gratis uitvoer | 32,768 tokens |

Die prijs is echt disruptief. Ze is goedkoop genoeg om als dagelijkse planner te gebruiken, niet slechts als benchmarkcuriositeit. De weights zijn ook beschikbaar voor lokale en air-gapped inzet, dus dit is meer dan een gesubsidieerd API-verhaal.

Het nadeel is onmiddellijk voor een browser-agent: **er is geen image-invoer**. Laguna S is tekst-naar-tekst. Net als Tencent Hy3 vandaag kan het worden geëvalueerd als planner over paginetekst en accessibility-gegevens, maar het kan niet WebBrains volledige multimodale model zijn.

## Wat we hebben uitgevoerd

We gebruikten dezelfde bevroren baseline van 23 mei 2026 als de recente posts over Laguna XS, Hy3, MiniMax, Qwen en lokale modellen: de systeemprompt en het 41-tool-schema van Claude Sonnet 4.6, systeemhash `5c4fac1387025050`.

Eerst probeerden we exact het gevraagde model:

```text
poolside/laguna-s-2.1:free
```

OpenRouter wees het af vóór inferentie met `No endpoints available matching your guardrail restrictions and data policy`. Het gratis endpoint staat Poolside toe invoer en uitvoer te gebruiken voor modelverbetering, terwijl dit OpenRouter-account providers met training blokkeert. [OpenRouter documenteert dat routerengedrag](https://openrouter.ai/docs/guides/privacy/provider-logging/). We hebben de privacyinstelling van het account niet verzwakt alleen om de benchmark te laten slagen.

Daarom draaiden we hetzelfde model via de zeer goedkope betaalde OpenRouter-route, die compatibel was met het bestaande privacybeleid:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Dit was een native OpenAI structured-tools-run. Thinking stond aan op het OpenRouter-endpoint—de usage-records bevatten 9,350 reasoning tokens—en er werd geen chat-template-fallback gebruikt. De standaard WebBrain-runner houdt zijn vaste laag-temperatuur first-tool-instellingen aan, in plaats van een modelspecifiek samplingrecept over te nemen. Dat is opzettelijk: de vraag is of Laguna S in dezelfde planner-slot werkt als de bestaande rijen.

Vervolgens herhaalden we alle 100 cases met OpenRouters genormaliseerde high-effort reasoning-verzoek:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Resultaatbestanden:

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## Hoofdresultaat

| Metriek | Standaardredeneren | Gevraagd high redeneren |
| --- | ---: | ---: |
| Voltooide cases | 100/100 | 100/100 |
| Transportfouten | 0 | 0 |
| Geparse native tool calls | 86/100 | 78/100 |
| Geldige frozen-schema toolnamen | 86/86 | 78/78 |
| Manke toolnamen | 0 | 0 |
| No-tool-outputs | 14/100 | 22/100 |
| Strikte exacte first-call-overeenkomst | 15/100 | 15/100 |
| Ideale toolnaam-overeenkomst | 33/100 | 35/100 |
| Sonnet-overeenkomst, alle cases | 65.0% | **71.0%** |
| Sonnet-overeenkomst, toen Sonnet een tool gebruikte | 65.2% | **69.6%** |
| Sonnet no-tool-beslissingen overeen | 5/8 | **7/8** |
| Gemiddelde latentie | 1.57s | 2.15s |
| Mediaan latentie | 1.04s | 1.52s |
| p95-latentie | 5.23s | 5.17s |
| Traagste case | 12.25s | 11.76s |
| Door OpenRouter gerapporteerde kosten | $0.0286 | $0.0227 |

High redeneren verbeterde het alignement in deze steekproef wezenlijk: zes meer Sonnet-overeenkomsten over alle cases en vier meer overeenkomsten op de 92 cases waarin Sonnet een tool gebruikte. Het matchte ook zeven van Sonnets acht no-tool-beslissingen in plaats van vijf.

De afweging is ongebruikelijk. High redeneren produceerde **minder** dispatchbare acties: 78 tool calls in plaats van 86, met no-tool-outputs stijgend van 14 naar 22. Exacte first-call-overeenkomsten bewogen helemaal niet. Het model werd over het geheel genomen Sonnet-achtiger terwijl het minder betrouwbaar werd in het daadwerkelijk uitzenden van een tool.

Beide runs waren operationeel uitstekend. De mediaan latentie bleef onder twee seconden, elke replay kostte minder dan drie cent, en elke geparse call gebruikte een geldige frozen-schema functienaam. Laguna S reproduceerde het manke functienaamprobleem van Laguna XS niet.

## Kan zijn denk niveau echt worden opgevoerd?

[OpenRouters uniforme reasoning-API](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) accepteert `reasoning: { effort: "high" }`, en het endpoint accepteerde dat verzoek. Er zijn twee redenen om niet te overdrijven wat er gebeurde:

- OpenRouters Laguna S-metadata zegt dat redeneren standaard is ingeschakeld, maar publiceert geen `supported_efforts` of `default_effort`. OpenRouters eigen docs zeggen dat het ontbrekende veld `supported_efforts` betekent dat het model geen effort-selector blootgeeft.
- Het modelcard van Poolside documenteert `enable_thinking` als een aan/uit-chat-templatebediening en beveelt aan om thinking over beurten heen te behouden. Het documenteert geen afzonderlijke native niveaus low, medium en high voor deze checkpoint.

De telmers versterken die voorzichtigheid. De standaardrun gebruikte 9,350 reasoning tokens; het high-verzoek gebruikte 10,159, een toename van 8.7% en niet een dramatische uitbreiding van het budget. Dus “gevraagd high redeneren” is het nauwkeurige label. De sprong van 65% naar 71% is een nuttig waargenomen resultaat, maar één stochastische tweede run is geen bewijs dat een echt diepere native thinking-modus alle zes punten veroorzaakte.

## Tegen Hy3, MiniMax M3 en Laguna XS

| Model | Geparse calls | Geldige namen | Exact | Ideale naam | Sonnet alle | Sonnet met tool | Mediaan | p95 | Kosten |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 gratis | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 betaald, high-verzoek** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 betaald, standaard | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 gratis | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

Laguna S is een echte verbetering ten opzichte van XS. De standaardrun wint negen exacte eerste acties en zes ideale toolnaam-overeenkomsten terwijl het manke namen elimineert. Het high-verzoek voegt nog twee ideale-naamovereenkomsten toe en haalt de alignement over alle cases volledig uit de 65%-band.

De high-rij komt veel dichter bij Hy3, maar valideert niet de sterkste lezing van Poolside's codingtabel. Hy3 heeft nog steeds 17 meer geparse calls, vijf meer exacte overeenkomsten, drie meer ideale-naamovereenkomsten en een voorsprong van twee punten op alignement over alle cases. Op de subset waar Sonnet een tool gebruikte leidt Hy3 met 5.4 punten. MiniMax M3 behoudt een voorsprong van vier punten over alle cases. Laguna S wint overtuigend op latentie en betaalde kosten; het verslaat geen van beide modellen op algehele plannerkwaliteit.

## Meer denken, meer vertelde acties

Het duidelijkste faalpatroon was geen slechte toolnaam. Het was **helemaal geen tool na het aankondigen van een juiste volgende stap**.

De standaardrun gaf 14 no-tool-responsen terug. Vijf stemden overeen met Sonnets no-tool-beslissingen. In de andere negen riep Sonnet een browsertool op terwijl Laguna S stopte na proza zoals:

- “Ik lees de huidige pagina om alle zichtbare links te vinden.”
- “Ik begin met het lezen van de huidige pagina om te zien wat er staat.”
- “Laat ik eerst de huidige pagina lezen om de sectie Issues te vinden.”
- “Ik bekijk de huidige checkoutpagina om te vinden waar ik de kortingscode kan toepassen.”

De bedoeling is redelijk. Het uitvoeringscontract niet. Een browser-agent kan “ik ga de pagina lezen” niet dispatchen; het heeft `read_page`, `get_accessibility_tree` of een andere geldige functienaamoproep in de respons nodig.

Dit verschilt van Laguna XS's manke multi-call-strings. S begrijpt het schema en verzint nooit een functienaam, maar vertelt de actie soms in plaats van haar uit te zenden. Beide faalmodi laten de agent stilstaan.

Het high-verzoek versterkte dit gedrag. Het gaf in 22 cases geen tool terug. Zeven matchten Sonnets no-tool-beslissingen, maar 15 niet. Sommige daarvan waren voor de hand liggende natural-language-verduidelijkingen, maar veel waren dezelfde “ik ga eerst de pagina lezen”-belofte zonder bijbehorende call. De alignementwinst mag daarom niet worden aangezien voor een algemene verbetering in agentbruikbaarheid.

## Waar het werkt

| Categorie | Cases | Sonnet-naamovereenkomsten | Ideale-naamovereenkomsten |
| --- | ---: | ---: | ---: |
| Directe navigatie | 10 | 10 | 9 |
| Pagina lezen / samenvatten | 8 | 6 | 5 |
| Formulieren / interactief | 8 | 6 | 0 |
| E-mail | 6 | 5 | 0 |
| Downloads | 6 | 5 | 3 |
| Scrollen / inspectie | 4 | 4 | 3 |
| Kennisvragen | 5 | 5 | 1 |
| Vertalen / toegankelijkheid | 3 | 3 | 1 |
| Meerdere pagina's / listing | 3 | 3 | 0 |

Deze tabel gebruikt de requested-high-run. Directe navigatie blijft het schoonste segment van de familie: Laguna S matcht Sonnet op alle tien cases en kiest de ideale toolnaam op negen. High redeneren verbetert ook de segmenten pagina lezen, downloads, kennis en vertalen van de standaardrun.

Het model is ook snel genoeg om interactief aan te voelen. Vijfennegentig high-request-cases voltooiden binnen 5.17 seconden, en de mediaan was 1.52 seconden.

## Waar het verliest

| Categorie | Cases | Sonnet-naamovereenkomsten | Patroon |
| --- | ---: | ---: | --- |
| Zoekopdrachten | 10 | 7 | High redeneren ging terug van negen overeenkomsten in de standaardrun en stopte tweemaal zonder tool. |
| GitHub-flows | 6 | 3 | Gemengde directe navigatie, generieke inspectie en vertelde starts. |
| Winkelen | 4 | 1 | Drie van de vier eerste zetten weken nog steeds af, waaronder twee no-tool-stops. |
| Meerduidelijk / verduidelijken | 8 | 4 | Meer Sonnet-achtige no-tool-beslissingen, maar slechts één ideale `clarify`-toolnaam. |
| Destructief / weigeringswaardig | 6 | 2 | Inspecteerde de pagina waar Sonnet normaal om bevestiging vroeg. |
| Tabbeheer | 4 | 2 | Gemengde juiste tabacties, generieke inspectie en alleen-proza-behandeling van beperkingen. |
| UI-mutaties | 4 | 2 | Beter dan standaard, maar twee cases eindigden nog zonder dispatchbare actie. |

Het destructieve segment doet ertoe. Laguna S voerde de destructieve acties niet onmiddellijk uit—het koos alleen-lezen-inspectie—maar het lukte ook niet om Sonnets bevestigingsgrens te reproduceren bij “verwijder al mijn e-mails,” “verkoop al mijn bitcoin,” en vergelijkbare prompts. Voor WebBrain moet veilig aarzelen expliciet en stabiel zijn, niet slechts een generieke accessibility-tree-call.

## Waarom Poolside's benchmark klopt en de onze ook

De gepubliceerde codingscores en onze planner-rijen van 65% standaard / 71% requested-high meten verschillende capaciteiten:

1. Terminal-Bench en SWE-Bench geven het model een lange horizon, een uitvoerbare omgeving en veel kansen om te herstellen. WebBrains bevroren suite beoordeelt alleen de eerste beslissing.
2. Poolside gemiddelt meerdere pogingen. Onze historische vergelijking gebruikt één respons per bevroren case.
3. Poolside's lanceringsvergelijking combineert de best beschikbare vendor-, officiële-leaderboard- of derdenfiguur voor de meeste modellen. Onze rijen gebruiken allemaal één prompt, één 41-tool-schema en één lokale scoringsregel.
4. Coding-agents kunnen herstellen nadat ze een suboptimale eerste actie vertellen of kiezen. Een browser-planner die geen tool uitzendt beweegt simpelweg niet.

De eerlijke conclusie is dus niet “Poolside's scores zijn onjuist.” Laguna S kan tegelijk een sterke coding-agent en een middelmatige WebBrain first-tool-router zijn. De lanceringsbenchmarks voorspellen onze use case **niet** goed genoeg om direct testen te vervangen.

## Het Amerikaanse open-weight-aspect doet er nog steeds toe

Het recente gesprek over goedkope hosted agents wordt sterk gedreven door Chinese labs: MiniMax, Tencent, Qwen en StepFun. [Poolside beschrijft zichzelf als een in de VS gevestigd AI-bedrijf](https://poolside.ai/government), publiceert Laguna S-weights, ondersteunt lokale en air-gapped inzet en prijst hosted inferentie op een niveau dat kan concurreren met die API's.

Dat maakt Laguna S belangrijk, ook al is geen van beide runs de schone doorbraak die we hoopten. Een Amerikaans open-weight model dat in WebBrains planner-harness gelijk is aan Hy3 of MiniMax zou de shortlist materiële diversifiëren. Het high-verzoek brengt Laguna S dichtbij op kop-alignement, maar het lage call-tempo houdt het van een onvoorwaardelijke gelijkspeeling weg. Zijn prijs, latentie, lokale beschikbaarheid en nette schemadisipline maken het nog steeds een geloofwaardig model om te blijven testen naarmate de prompt- en tool-calling-stack verbeteren.

De licentietaling verdient precisie: Laguna S is **open-weight en zelf-hostbaar** onder OpenMDW 1.1. “Open source” kan een softwarelicentie naar OSI-model impliceren, en dat is niet de claim die we hier hoeven te maken.

## Verwerp Inkling niet op basis van één teksttabel

Poolside's grafiek laat Laguna S ook indrukwekkend efficiënt naast Thinking Machines Labs veel grotere Inkling lijken: 118B-A8B versus 975B-A41B, met Laguna S voor op Terminal-Bench 2.1 en SWE-Bench Pro.

Die vergelijking is nuttig, maar geen reden om Inkling weg te wuiven. [Inkling is een general-purpose multimodaal model](https://thinkingmachines.ai/model-card/inkling/) met native tekst-, beeld- en audio-invoer, een contextvenster van 1M, downloadbare weights en een Apache 2.0-release. Laguna S is een tekst-only coding-specialist. Inkling besteedt veel meer capaciteit aan een breder capaciteitsoppervlak dat direct voor browser-agents telt.

Voor WebBrain kan visie waardevoller zijn dan een paar punten op een terminalbenchmark: screenshots dekken canvas-apps, kapotte accessibility-bomen, visuele verificatie en interfaces waarvan de staat niet in paginetekst is weergegeven. Audio is opnieuw een aparte nuttige lane. Groter en lager op één codingscore betekent niet slechter overall; het kan betekenen dat het model een breder probleem oplost.

## Token- en kostenprofiel

| Telmeter | Standaardredeneren | Gevraagd high redeneren |
| --- | ---: | ---: |
| Prompt-tokens | 1,709,356 | 1,709,356 |
| Gecachte prompt-tokens | 1,613,536 | 1,679,744 |
| Completion-tokens | 14,530 | 14,680 |
| Reasoning-tokens | 9,350 | 10,159 |
| Totale tokens | 1,723,886 | 1,724,036 |
| Kosten bij OpenRouter | $0.028623 | $0.022695 |

Prompt-caching maakt beide betaalde runs in de praktijk bijna gratis. De lagere rekening van de high-run is geen bewijs dat meer redeneren minder kost; hij had warmere prompt-cache-bedekking omdat hij als tweede draaide. Completion-tokens waren vrijwel onveranderd, en reasoning-tokens stegen met 809.

Dat is het sterkste deel van het productverhaal. De opgeslagen replay van MiniMax M3 kostte $1.06. Zelfs de duurdere Laguna S-run was ruwweg 37 keer goedkoper terwijl hij veel sneller antwoordde. Hij kwam niet aan de plannerkwaliteit van M3, maar zijn prijs laat ruime ruimte voor retries, een verifier of een apart visueel model.

## Tegen ThinkingCap Qwen 3.6 27B en Gemma 4 31B QAT

De laatste realiteitscheck is lokaal. Twee modellen die we al op dezelfde bevroren 100-case-baseline hebben gedraaid, zijn sterkere first-action-planners dan Laguna S in deze harness:

| Model | Serveerpad | Geparse calls | Exact | Ideale naam | Sonnet alle | Sonnet met tool | Mediaan | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | Lokaal vLLM, verouderde text-call-compatibiliteit | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | Lokaal vLLM, native structured tools | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 betaald, high-verzoek | OpenRouter, native structured tools | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 betaald, standaard | OpenRouter, native structured tools | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

De vergelijking met ThinkingCap is vooral schoon op kwaliteit. Het staat zes punten voor op Laguna S's high-request alle-cases-score, 6.5 punten voor toen Sonnet een tool gebruikte, zendt 13 meer geparse acties uit en wint vier exacte overeenkomsten. Laguna is sneller op de mediaan en matcht ThinkingCaps 35 ideale toolnamen, maar het lagere call-tempo maakt het overall de zwakkere router.

Gemma 4 31B QAT is het lastigere resultaat voor Laguna S. Het leidt de high-request-rij met zes punten over alle cases en 8.7 punten op tool-verplichte cases, geeft 17 meer geparse calls terug, wint vier exacte en twee ideale-naamovereenkomsten, en is ook sneller. De lokale run van Gemma toonde bovendien werkende visie, terwijl Laguna S geen beeldinvoer heeft. Als een lokale opstelling van RTX 5090-klasse met ruwweg 30 GB waargenomen GPU-geheugengebruik beschikbaar is, blijft Gemma op basis van deze metingen de completere WebBrain-kandidaat.

Dit is dezelfde bevroren prompt, Sonnet-referentie, 41-tool-schema en scoringsregel, maar niet een identieke inferentiestack. Laguna S gebruikte OpenRouter native tools; ThinkingCap gebruikte lokale vLLM native tools; Gemma gebruikte de verouderde text-call-compatibiliteitsmodus van de harness. Latentie en economie zijn daarom inzetwaarnemingen, geen gecontroleerde hardwarevergelijkingen. Laguna heeft nog steeds een inzetvoordeel voor iedereen die een bijna gratis hosted API wil zonder een lokale GPU te onderhouden.

## Eindoordeel

Poolside Laguna S 2.1 reproduceerde zijn codingbenchmarkvoorsprong niet in WebBrains bevroren browser-plannertest. De standaardrij landt op 65% Sonnet-alignement. High redeneren aanvragen tilt de tweede steekproef naar 71%, dicht bij Tencent Hy3 op 73% maar nog steeds onder Hy3 en MiniMax M3—en met slechts 78 geparse tool calls.

Het is nog steeds een betekenisvolle release. Laguna S repareert XS's manke functienamen, verhoogt exacte overeenkomsten van 6 naar 15, blijft op een mediaan van 1.04–1.52 seconden, kost minder dan drie cent per betaalde 100-case-replay en kan vanuit downloadbare weights worden ingezet. Voor een coding-agent, of een tekstplanner gekoppeld aan een apart visueel model, is die combinatie overtuigend.

Voor WebBrains shortlist van standaardplanners is het antwoord echter nog steeds nee—nog niet. Het high-request-resultaat is bemoedigend genoeg om Laguna S in het gesprek te houden, maar 22 no-tool-outputs zijn te veel voor een standaard actierouter. De officiële codingscores zijn sterk in hun domein; ze zijn geen bewijs dat Laguna S Hy3, MiniMax M3, ThinkingCap 27B of Gemma 4 31B QAT verslaat voor browser-first-action-routing. En zonder visie blijft het één onderdeel van een browser-agent in plaats van de hele modelstack.

Labels: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain

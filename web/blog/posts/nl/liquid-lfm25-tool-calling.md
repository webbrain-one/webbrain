---
title: >
  Liquid LFM 2.5-8B-A1B over browser-toolcalling: waar de nieuwe on-device MoE zich plaatst
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  We hebben Liquid AI's LFM 2.5-8B-A1B (8.3B totaal / 1.5B actieve MoE) toegevoegd aan onze tool-callingbenchmark voor browseragents. Ten opzichte van Claude Sonnet 4.6 verslaat hij beide kleine Qwens, maar verliest hij van Gemma 4-E2B. Plus: een tool-schema-driftbug die onze scoring van alles verandert, en waarom de licentie-asymmetrie (LFM's $10M-omzetcliff versus Gemma 4's gewone Apache 2.0) de distillatiekeuze naar Gemma tilt.
excerpt: >
  Liquid AI's net verschenen LFM 2.5-8B-A1B (8.3B totaal / 1.5B actieve sparse MoE) sluit zich aan bij onze browseragentbenchmark. Hij verslaat beide kleine Qwens en komt binnen bereik van Gemma 4-E2B tegenover Claude Sonnet 4.6 — maar voor het distillatieslot voor kleine modellen wint gewone Apache 2.0 nog steeds van LFM's licentie met de $10M-omzetcliff. Ook: een tool-schema-driftbug die we vonden en de freeze-fix die we uitbrachten.
titleTag: >
  Liquid LFM 2.5-8B-A1B over browser-toolcalling: waar de nieuwe on-device MoE zich plaatst - WebBrain-blog
ogTitle: >
  Liquid LFM 2.5-8B-A1B over browser-toolcalling: waar hij past
ogDescription: >
  Liquid AI's on-device MoE van 8B/1.5B actief in onze browseragentbenchmark — en de methodologiebug die hij aan het licht bracht.
twitterTitle: >
  Liquid LFM 2.5-8B-A1B over browser-toolcalling: waar hij past
twitterDescription: >
  Een on-device 8B/1.5B-actieve MoE versus Sonnet 4.6. Plus: een tool-schema-driftbug die met terugwerkende kracht onze scoring van elke toekomstige benchmark verandert.
keywords:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
  - MoE
  - tool calling
  - browser agent
  - Claude Sonnet 4.6
  - WebBrain
  - Liquid Foundation Model
  - sparse mixture of experts
tags:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
html: true
lede: >
  We hebben **LFM 2.5-8B-A1B** van Liquid AI — hun net uitgebrachte on-device sparse Mixture-of-Experts-model — toegevoegd aan onze tool-callingbenchmark voor browseragents. Tegenover Claude Sonnet 4.6 verslaat hij beide kleine Qwens (0.8B en 2B) en landt hij binnen bereik van Gemma 4-E2B, ondanks dat hij slechts 1.5B parameters per token activeert. Dezelfde run bracht ook een methodologiebug aan het licht die met terugwerkende kracht onze scoring van elke toekomstige benchmark verandert: wanneer het WebBrain-toolschema tussen runs verschuift, wordt de score „tegen Sonnet" oneerlijk. We hebben dit opgelost door het schema te bevriezen.
---

## Wat is LFM 2.5-8B-A1B?

Liquid AI bracht [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b) op 28 mei 2026 uit — dagen vóór deze benchmark. Het is een hybride sparse-MoE gebouwd voor on-device-inzet: **8.3B totale parameters, 1.5B actief per token** (het „A1B" in de naam staat voor ruwweg 1B actief). De architectuur koppelt Liquids LFM2-backbone (24 lagen: 18 gated short-convolution-„LIV"-blokken en 6 grouped-query-attention-blokken) aan per-laag sparse-MoE-FFN's vanaf laag 3 — 32 experts per laag met top-4-routing via normalized-sigmoid-gating. Het contextwindow is 131,072 tokens. Pretraining: 38T tokens, plus grootschalige RL-posttraining die expliciet richt op instruction following, toolgebruik, wiskunde en kennisredeneren.

Het lab splitste af van het liquid-neural-networks-onderzoek van MIT en bouwde de LFM-serie rond efficiëntie aan de edge — telefoons, laptops, NPUs — in plaats van frontier-schaalaccuratie na te jagen. De 8B-A1B-variant is ook expliciet een *redeneermodel*: hij produceert een expliciete chain of thought vóór zijn eindantwoord. Dat detail blijkt belangrijk voor hoe het model zich op browsertaken gedraagt. Open gewichten staan op [Hugging Face](https://huggingface.co/LiquidAI). We testten via het `maternion/lfm2.5`-pakket op Ollama op `localhost:11434` — dezelfde harness als de rest van onze benchmark.

Wat onze aandacht trok: Liquid AI beweert dat de 2.5-lijn kleine modellen in dezelfde klasse leidt op IFEval en IFBench, en ze benadrukten toolgebruik als een eersteklas RL-trainingsdoel. Browser-toolcalling is een strengere test — het model moet de juiste tool kiezen uit een groot schema en geldige argumenten doorgeven. We wilden zien of de claim over toolgebruik-training standhoudt als het schema uit echte WebBrain-tools bestaat.

## De bug die we vonden (en wat we veranderden)

De eerste LFM-2.5-run zag er verschrikkelijk uit — 34% overeenkomst met Sonnet, helemaal onderaan gerangschikt tussen 14 modellen. We waren bezig dat op te schrijven toen ons iets verdachts opviel: de system prompt en de tool lijst die LFM 2.5 zag, waren niet dezelfde als die Sonnet een week eerder had gezien.

Het toolschema van WebBrain leeft in `src/chrome/src/agent/tools.js` en evolueert tussen releases. Tussen de baseline-run van 23 mei (die door Sonnet werd gedefinieerd) en de LFM-run van 30 mei waren twee tools verwijderd (`execute_js`, `download_file`) en drie toegevoegd (`drag_drop`, `hover`, `wait_for_stable`). De system prompt was ook gewijzigd. Dus 8 van Sonnets 100 keuzes waren tools waar LFM 2.5 niet eens toegang toe had. „Overeenkomst met Sonnet" scoren tegen een ander schema is ongeldig.

We losten dit op door een **bevroren baseline**-modus aan de benchmarkrunner toe te voegen: een momentopname van de system prompt en het tools-array uit Sonnets run, woord voor woord afgespeeld bij elke vergelijking. De runner accepteert nu `--freeze freeze/baseline-2026-05-23.json` en spijkert het schema vast. LFM 2.5 opnieuw gedraaid onder de bevroren baseline:

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>De bevriezing is geen kosmetiek.</strong> De toevoeging bracht LFM 2.5 van <strong>34% → 40%</strong> overeenkomst met Sonnet. Zes procentpunten kwamen terug puur doordat het model dezelfde tool lijst en system prompt kreeg als de referentie zag. Dat is de omvang van de methodologiefout die we eerder maakten, en die zou ook in elke toekomstige vergelijking ingebakken zijn. Elke benchmark die we vanaf nu publiceren, gebruikt de bevroren baseline.
</div>

## Hoe LFM 2.5 zich verhoudt

Onder de bevroren baseline landt LFM 2.5 op 40% overeenkomst met Sonnet, 38% op de strengere metric „overeenkomst wanneer Sonnet een tool koos" (die de 8 gevallen uitsluit waarin Sonnet geen tool terug gaf), en 83% toolcall-rate. Hier is waar hij in het leaderboard hoort:

| # | Model | Overeenkomst met Sonnet | Overeenkomst (alleen tool) | Toolcall-rate | Klasse |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">referentie</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B dense |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B dense |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B actief |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B actief |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B dense |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B effectief |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B effectief |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B actief |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">nieuw</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B actief** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B dense |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B dense |

## De juiste vergelijking: op actieve / effectieve compute

De ruwe rang (12 van 14) is misleidend, omdat de kolom „totale parameters" over deze modellen heel verschillende dingen betekent. LFM 2.5-8B-A1B heeft 8.3B opgeslagen gewichten maar slechts 1.5B vuurt per token. De E-serie van Gemma 4 gebruikt MatFormer + Per-Layer Embeddings, zodat „2.3B effectief" werkelijk de runtime-kost is ondanks een grotere opslagvoetafdruk. De kleine Qwen 3.5-modellen zijn gewoon dense. De eerlijke vergelijking is op *actieve of effectieve parameters ten tijde van inferentie*:

| Model | Actief / effectief | Opgeslagen | Overeenkomst met Sonnet | Toolcall-rate |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B effectief | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B (dense) | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B actief | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B (dense) | 0.8B | 0.8B | 37.0% | 90% |

In de band van 1–2.5B actieve parameters blijft Gemma 4-E2B met 63% de duidelijke browseragent-kampioen — niets in deze gewichtsklasse komt in de buurt. LFM 2.5 landt er op de tweede plaats met 40% en verslaat beide kleine Qwens met 3–4 punten bij vergelijkbare actieve compute. Opmerkelijk: LFM 2.5 heeft de grootste *opgeslagen* voetafdruk in deze groep (8.3 GB aan gewichten in fp16, of ongeveer 4.6 GB in int4), dus hij is klein in runtime maar niet klein op schijf — de MoE-afweging.

De claim van Liquid AI dat de 2.5-lijn op toolgebruik is afgestemd, wordt deels ondersteund door de gegevens. De toolcall-rate van 83% zit tussen de „tool-confident-maar-fout" kleine Qwens (89–90%) en Sonnet's meer doordachte 92%. Het model heeft geleerd op het juiste tempo *naar tools te grijpen*. Waar het tekortschiet, is de tool*selectie* — de juiste tool kiezen voor een gegeven DOM-sturende taak. We vermoeden dat dit deels aan de reasoning-only-training ligt: een CoT-eerst-model verbrandt tokens met nadenken voordat het handelt, wat op een one-shot-benchmark kan lijken op „geen toolcall" zelfs als de onderliggende beslissing in een tweede beurt correct zou zijn geweest.

## Waar LFM 2.5 het oneens is met Sonnet

Gekeken naar de taak-voor-taak-uitsplitsing is de divergentie systematisch, niet toevallig. LFM 2.5 heeft een duidelijke tool-voorkeursbias ten opzichte van Sonnet:

- **Gebruikt `get_accessibility_tree` te weinig:** 18 keuzes tegenover Sonnets 32. De accessibility tree is de canonieke „kijk naar de paginastuctuur vóór je handelt"-tool, en Sonnet grijpt er vaker naar dan naar welke andere tool ook.
- **Gebruikt `navigate` te weinig:** 14 tegenover Sonnets 23. LFM 2.5 gaat soms naar `new_tab` of `research_url` waar Sonnet gewoon het huidige tabblad navigeert.
- **Gebruikt `read_page` en `research_url` te veel:** 13 + 9 tegenover Sonnets 5 + 0. Sonnet kiest `research_url` in deze 100 gevallen nooit. LFM 2.5 grijpt naar content-lezen-tools als standaardrespons.
- **Geeft vaker geen tool terug:** 17 gevallen waarin LFM 2.5 alleen tekst produceerde, tegenover Sonnets 8. Dertien daarvan overlappen met gevallen waarin Sonnet een echte tool koos.

Dit leest minder als „het model kan niet redeneren over browseracties" en meer als „het model heeft een andere theorie over wat je eerst doet". Zijn instinct is content lezen voordat het erop handelt; Sonnets instinct is eerst de paginastuctuur inspecteren. Beide zijn coherente strategieën. Ze zijn gewoon anders.

## Waar LFM 2.5 past voor WebBrain

Met 1.5B actieve parameters per token bezet LFM 2.5-8B-A1B een nuttige niche voor on-device-inferentie: vergelijkbare runtime-kost als Gemma 4-E2B (2.3B effectief), open gewichten, vanaf dag één ontworpen voor laptops en NPUs, en afgestemd op toolgebruik. We hebben [eerder geschreven](/blog/llm-tool-calling-benchmark) over de wens om in komende WebBrain-releases browserinterne inferentie via WebGPU te leveren, en het modelkeuzevraagstuk voor dat pad is fundamenteel anders dan de vraag „beste model op een krachtige GPU". Je wilt iets waarvan de *compute per token* laag blijft, past in de beschikbare browsergeheugenbudgetten en soepel degradeert als de machine van de gebruiker onder belasting staat. Door die lens is een MoE die slechts 1.5B tegelijk activeert precies de architectuur die je wilt — je betaalt een eenmalige weight-load-kost en draait dan goedkoop.

Voor pure toolrouting op browsertaken vandaag is Gemma 4-E2B nog steeds de kleine-modelkeuze met 63%. LFM 2.5 is de runner-up in zijn compute-klasse met 40%, en het model is spiksplinternieuw — dit is de eerste WebBrain-meting die we ervan hebben. Liquid AI's focus op on-device-inzet betekent ook dat het inferentieverhaal (kwantisatie, mobiele NPU-paden, deterministische latentie) bij hen serieuzer wordt genomen dan bij labs die op cloud-schaal serveren mikken. Dat telt voor onze use case.

Twee concrete dingen die we hierna gaan proberen: (1) de WebBrain system prompt aanpassen om toolselectie richting inspect-eerst in plaats van read-eerst te duwen — die verandering alleen al kan enkele punten terugwinnen zonder iets te hertrainen; (2) opnieuw draaien met een multi-turn-agentloop in plaats van single-shot-scoring, want een CoT-redeneermodel wordt waarschijnlijk tekort gedaan door „eerste-toolcall"-evaluatie.

## Conclusie: voor distillatie nog steeds Gemma 4-E2B

Voor wie een klein model kiest om op *te bouwen* — distilleren, fintunen, uitrollen in een extensie of app — is de keuze op dit moment allesbehalve nipt. Gemma 4-E2B is de betere keuze, en niet alleen vanwege de 23-puntsgap in browser-toolcalling (63% tegenover 40% tegen Sonnet).

De licentie telt ook. Gemma 4 verschijnt onder [gewone Apache 2.0](https://ai.google.dev/gemma/terms) — een echte verandering ten opzichte van eerdere Gemma-generaties, die een aangepaste beperkte licentie droegen. Geen omzetdrempels, geen gebruiksvoorbehouden, geen verplichting om terug te komen en opnieuw te onderhandelen. Je mag Gemma 4 fintunen, het afgeleide commercieel heruitgeven en zelfs concurreren met Google's eigen producten zonder iemand iets te vragen.

LFM 2.5 verschijnt onder de [LFM Open License v1.0](https://www.liquid.ai/lfm-license), die van Apache-2.0 afstamt maar één verregaande clausule toevoegt: commercieel gebruik is gratis *alleen zolang je jaaromzet onder $10M USD blijft*. Overschrijd je de drempel, dan eindigt de commerciële vergunning — je moet `sales@liquid.ai` contacteren voor een betaalde licentie. Dat is vanuit Liquid volkomen logisch. Zij hebben het budget van Google voor research als verliesleider niet, en de $10M-vloer is zo gekalibreerd dat hobbyisten, onderzoekers en startups vóór omzet de modellen vrij kunnen gebruiken terwijl het enterprise-segment inkomsten oplevert. Het is een redelijk businessmodel voor een jong lab.

Maar als je een startup of een opensource-project bent dat besluit welk model je op je eigen hardware-doel distilleert, is die $10M-cliff een probleem voor je toekomstige zelf waarover je na zou willen denken. Als je project slaagt en over drie jaar de drempel overschrijdt, zit je in de positie om midden in het project opnieuw te onderhandelen of je stack op een andere basis te herschrijven. Gemma 4 kent dat risico niet — de licentie waarmee je begint, is de licentie die je houdt.

Dus: LFM 2.5 is een interessante on-device-architectuur van een lab dat het volgen waard is, en we testen de lijn opnieuw naarmate ze evolueert. Voor WebBrain's kleine-modelslot van vandaag blijven we bij Gemma 4-E2B.

## Reproduceerbaarheid

De bevroren baseline (system prompt + tool-array uit Sonnets run van 23 mei, 41 tools, system hash `5c4fac1387025050`) en de runner-patch staan in de repo. Om dit LFM-2.5-resultaat tegen je eigen Ollama-instantie te reproduceren:

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

Je zou een banner als deze moeten zien:

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

Als je die banner niet ziet, draait de run op het live (driftende) schema en zijn de getallen niet vergelijkbaar.

Alle gegevens en de interactieve explorer:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — spreadsheets en de taak-voor-taak HTML-matrix
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — de momentopname waarop de runner vastgezet is

Tags: #LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI

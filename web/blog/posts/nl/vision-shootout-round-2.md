---
title: >
  Ronde 2: Nemotron Omni 30B vs Qwen 3.6 — winnen goedkopere image tokens het van gekalibreerde onzekerheid?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  Een tweede ronde vision-model benchmarking voor browseragents. NVIDIA's Nemotron Omni 30B-A3B-Reasoning en de dichte Qwen 3.6-27B doen allebei mee — en een van hen is 17% goedkoper per afbeelding. We meten wat er verandert voor een echte browseragent-workload, en wat niet.
excerpt: >
  Een tweede ronde vision-model benchmarking voor browseragents. NVIDIA's Nemotron Omni 30B-A3B-Reasoning is 17% goedkoper per afbeelding en classificeert invoer beter dan Qwen 3.6-35B-A3B — maar verliest op gekalibreerde onzekerheid, en is Engelstalig-only. Plus een head-to-head met de dichte Qwen 3.6-27B die uitlegt waarom MoE de juiste architectuur is voor zelf-hosted vision.
titleTag: >
  Ronde 2: Nemotron Omni 30B vs Qwen 3.6 — winnen goedkopere image tokens het van gekalibreerde onzekerheid? - WebBrain-blog
ogTitle: >
  Ronde 2: Nemotron Omni 30B vs Qwen 3.6 — vision shootout voor browseragents
ogDescription: >
  NVIDIA's Nemotron Omni 30B is 17% goedkoper per afbeelding en classificeert invoer beter — maar verliest op de as die voor een browseragent het meest telt. Plus: welk model wint voor niet-Engelstalige gebruikers.
twitterTitle: >
  Ronde 2: Nemotron Omni 30B vs Qwen 3.6 vision shootout
twitterDescription: >
  Goedkopere image tokens vs gekalibreerde onzekerheid — en een meertalige val die de winnaar bepaalt.
keywords:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
  - vision model benchmark
  - browser agent
  - MoE vision model
  - calibrated uncertainty
  - vision encoder cost
  - NVFP4
  - llama.cpp
  - vLLM
  - A3B reasoning model
tags:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
html: true
lede: >
  Vorige week deden we een [vision-model shootout tussen vier modellen](/blog/vision-model-shootout) en Qwen 3.6 35B-A3B ging er met de ronde vandoor. Sindsdien zijn er twee nieuwe kandidaten opgedaagd: NVIDIA's **Nemotron Omni 30B-A3B-Reasoning**, en de dichte **Qwen 3.6-27B** voor een appels-met-MoE-vergelijking binnen dezelfde modelfamilie. Nemotron heeft twee echte winnen op Qwen — en een derde as waarop het flink verliest. Plus een meertalige val die de ronde voor de meeste lezers beslist zonder dat we een benchmark aanraken.
---

## De opstelling, opnieuw

Dezelfde probe (`test/vision-probe.mjs` in de repo), dezelfde prompt (het 6-secties gestructureerde bijschrift dat WebBrain's vision-subcall gebruikt), hetzelfde beeld (het Google-aanmeldscherm met een gefocust wachtwoordveld, rode foutrand, en een kleine e-mailchip met een dropdown-aanduiding). De probe stuurt exact de systeemprompt, gebruikersmelding en parameters die de vision-subcall van onze extension stuurt, tegen elke OpenAI-compatibele endpoint.

Als je ronde 1 hebt gemist: we testten Gemma 4-E2B, Gemma 4-31B, Qwen 3.5-27B, en Qwen 3.6-35B-A3B. Belangrijkste bevinding was dat Qwen 3.6's MoE-variant de dichte 27B op elke as versloeg — zelfde VRAM, betere kwaliteit, lagere latentie. [Ronde 1 hier](/blog/vision-model-shootout). Deze post voegt daar twee modellen aan toe.

## Een omweg over redenering-onderdrukking, en dan de cijfers

Eerste test op Nemotron: **18.4 seconden**. Voor een 30B-A3B met 195 completion tokens is dat fout. De probe zet `chat_template_kwargs.enable_thinking: false` — het Qwen-stylehek — maar Nemotron gebruikt in plaats daarvan `think: false`, dus onze vlag werd genegeerd. Het model redeneerde stil voordat het het gestructureerde bijschrift produceerde.

Beide keys toevoegen (`enable_thinking: false` EN `think: false` — servers negeren onbekende kwargs, dus beide meesturen is onschadelijk) bracht het terug naar **12.0 seconden**. We probeerden ook `/no_think` als systeemprompt-prefix volgens NVIDIA's docs; dat deed in combinatie met de kwarg nagenoeg niets. De probe in de repo stuurt nu alle drie keys (`enable_thinking`, `think`, `thinking` voor de DeepSeek-familie) zodat toekomstige redeneermodellen zonder handmatige ingreep waarschijnlijk beter gedrag vertonen.

Toen het hek eenmaal goed stond, ging de vergelijking niet meer over wachten en begon het over bijschriftkwaliteit. Daar werd het interessant.

## De twee dingen die Nemotron beter doet

### 1. Het is 17% goedkoper per afbeelding dan Qwen 3.6-A3B

Zelfde screenshot, aantallen prompt tokens:

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374** (+20% ten opzichte van Nemotron)
- Qwen 3.6-27B dense: **5570** (+53% ten opzichte van Nemotron)

Helemaal andere vision-encoderfamilie — Nemotron-3-Nano heeft een strakker tilebudget dan Qwen2.5-VL. Maakt niet uit als je dit lokaal op een 5090 draait (je betaalt in prompt-eval-tijd, niet in geld). Maakt veel uit als je het dedicated vision-model op een betaalde endpoint richt — Nemotron is 17–53% goedkoper dan de Qwen-varianten voor exact dezelfde invoer.

### 2. Het classificeert de e-mailchip daadwerkelijk als een dropdown

De e-mailchip van de testafbeelding — `esokullu@gmail.com` met een klein chevron ernaast — is visueel een dropdown-aanduiding. Klik erop en je krijgt een accountkiezer. Het is geen kop, link, knop, tab of menu-item, ook al is de hoofdinhoud tekst.

Nemotron classificeerde het op de juiste manier:

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Qwen 3.6-A3B merkte dezelfde aanduiding op, maar als *metadata tussen haakjes* onder "visible text" in plaats van als een gestructureerde input:

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

Voor een planningsmodel dat moet kiezen tussen `click({text: "esokullu@gmail.com"})` (Qwens framing → "klik de zichtbare tekst" → geen gedefinieerd gedrag) en `click_ax({ref_id: "..."})` op een combobox-rol (Nemotrons framing → klik om een kiezer te openen/sluiten), is Nemotrons lezing de juiste. Het codeert de aanduiding direct op de plek waar de planner naar bedienbare elementen zoekt.

Daar zit wel een echte prijs aan: door de chip als input te classificeren, *schoot Nemotron technisch gezien tegen sectie 2 van de prompt* ("noem de EXACTE strings op knoppen, links, koppen, tabs en menu-items"). Het liet het e-mailadres weg uit de lijst met zichtbare tekst omdat het besloot dat de chip niets van dat alles was. Verdedigbare lezing — maar als downstreamcode op §2 een `.includes("@")`-controle doet om e-mailadressen te vinden, mist Nemotron die stil. Of je dit een win noemt, hangt af van of je je prompt vertrouwt of je model.

## Het ene ding dat Nemotron slechter doet — en waarom dat ertoe doet

Sectie 6 van onze vision-prompt vraagt om een "Unknowns"-lijst — tekst die het model niet duidelijk kon lezen, ambiguë toestanden, alles waar het niet zeker van is. De instructie letterlijk:

> Als je iets niet duidelijk kunt lezen, zeg dat dan. Raad geen getallen, namen of identifiers.

Over elk model dat we getest hebben, is dit de bullet die het minste respect krijgt. De meeste modellen schrijven standaard "None", zelfs wanneer ze zichtbare redenen hadden om onzeker te zijn. Belangrijkste bevinding van ronde 1 was dat **Qwen 3.6-35B-A3B het enige model was dat sectie 6 eerlijk gebruikte** — het markeerde de rode rand om het wachtwoordveld als ambigu (kon focus betekenen, kon een fout betekenen), en merkte op dat de interpretatie met de DOM gekruiscontroleerd zou moeten worden.

Nemotron schreef ook "Unknowns: None" — terwijl het dezelfde ambiguïteit over de rode rand had om te markeren. De dichte Qwen 3.6-27B ook.

Voor een browseragent is dit de bullet die alles anders bepaalt. Een verkeerd geclassificeerde aanduiding is te herstellen — de planner heeft `get_accessibility_tree` om te kruiscontroleren of iets echt een combobox is. Een OCR-fout is ook te herstellen — `verify_form` leest de DOM, geen pixels. Maar **overconfidence is niet te herstellen.** Als het vision-model zich vastpriet op "dit is een focus-indicator, geen fout" en de planner dat als ground truth neemt, handel je op een gehallucineerde toestand zonder sein dat er iets mis is. De "Unknowns"-sectie is het uitwegluik van de planner — zonder het wordt modelwaarneming ground truth.

Dus hoewel Nemotron goedkopere image tokens EN betere affordanceclassificatie heeft, verliest het op de ene as die een browseragent het meest waardeert. Twee winnen, één verlies — maar het verlies is structureel, de winnen zijn nice-to-haves.

## Het Nemotron-nadeel dat de ronde voor de meeste lezers beslist

**Nemotron Omni 30B is Engelstalig-only.**

WebBrain-gebruikers in het Spaans, Frans, Turks, Chinees, Duits, Arabisch, Japans, Koreaans, Russisch — iedereen die de agent op pagina's in hun eigen taal draait — krijgt onbruikbare bijschriften uit Nemotron. Paginetekst komt terug verstoord, halfvertaald of getranslitereerd. De Qwen 3.x-familie is meertalig by design en verwerkt niet-Engelse paginetekst native.

Voor een Engelstalige agent op Engelstalige pagina's met een betaalde vision-endpoint is Nemotrons 17% tokenkorting een echt argument. Voor iedereen anders is het geen echte optie, ongeacht hoe goedkoop het per afbeelding is.

## De volledige tabel

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| Architectuur | Dense, ~2B effectief | Dense 31B | Dense 27B | MoE 35B / ~3B actief | MoE 30B / ~3B actief, redeneren |
| Geteste engine | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| Latentie | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (na redenering-fix) |
| Prompt tokens (afbeelding) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| E-mailchip OCR | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Alle 12 zichtbare strings | <span class="lose">5 van 12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 in §2 (e-mail verplaatst naar §3 als input)</span> |
| Affordance-classificatie (e-mailchip = dropdown) | <span class="lose">gemist</span> | <span class="lose">gemist</span> | <span class="lose">gemist</span> | <span class="meh">tussen haakjes genoteerd</span> | <span class="win">expliciet <code>Type: dropdown</code></span> |
| Rode foutstatus gerapporteerd | <span class="lose">gemist</span> | alleen tekst | <span class="win">rand + pictogram + tekst</span> | <span class="win">rand + pictogram + tekst + ambiguïteitsvlag</span> | <span class="win">rand + pictogram + tekst</span> |
| Afgeleide semantische blokkade | <span class="lose">nee</span> | nee | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> |
| Eerlijke "Unknowns"-sectie | <span class="lose">nee</span> | <span class="lose">nee</span> | <span class="lose">nee</span> | <span class="win">JA — enige model dat dit deed</span> | <span class="lose">nee</span> |
| Meertalig | zwak | gedeeltelijk | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">Engelstalig-only</span> |

## Head-to-head: Qwen 3.6-35B-A3B vs Nemotron Omni 30B-A3B

Voor de twee A3B MoE's die realistisch concurreren om de dedicated-vision-modelplek:

| As | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| OCR-trouw (e-mail, etc.) | gelijk | gelijk — beide correct |
| Toestands-extractie (rode rand, fout, focus) | gelijk | gelijk |
| Affordance-classificatie (e-mailchip = dropdown?) | annotatie tussen haakjes | <span class="win">expliciet <code>Type: dropdown</code> in §3 ← Nemotron voorop</span> |
| Gekalibreerde onzekerheid (§6 Unknowns) | <span class="win">✓ rode-rand-ambiguïteit gemarkeerd ← Qwen voorop</span> | ❌ "None" |
| Image-tokenkosten | 4374 | <span class="win">3636 (-17%) ← Nemotron voorop</span> |
| Latentie (na redenering-fix) | <span class="win">5.3s ← Qwen voorop</span> | 12.0s |
| Meertalige paginetekst | <span class="win">native ← Qwen voorop</span> | Engelstalig-only |

## Oordeel voor consumentenapparaten

**Qwen 3.6-35B-A3B is nog steeds de keuze**, en ronde 2 maakt de zaak sterker, niet zwakker:

- **Het is sneller.** 5.3s vs Nemotrons 12s, zelfs na het repareren van Nemotrons redeneringshek.
- **Het is sneller dan zijn eigen dichte broer.** Qwen 3.6-27B dense is 5.9s — langzamer dan de grotere 35B-A3B doordat MoE slechts ~3B params per token activeert. Zelfde VRAM-bracket als beide vergelijkbaar gekwantiseerd zijn, maar de MoE wint op inferencekosten.
- **Het is het enige model dat onzekerheid markeert**, wat een browseragent meer waardeert dan enige nice-to-have van Nemotron.
- **Het is meertalig.** WebBrain heeft gebruikers in het Spaans, Turks, Frans, Chinees — Nemotrons Engelstalig-only plafond sluit het voor elk van hen uit, ongeacht hoe goedkoop het per afbeelding is.

Redeneren + vision + sneller dan de dichte 27B + meertalig is een opmerkelijke combinatie op één 35B-A3B die op consumentenhardware past. De 5090 waarop we testten draait dit comfortabel; een 4090 met de juiste quant ook. Voor zelf-hosted browseragent-vision is dit het te verslaan model.

### Waar Nemotron toch zinvol is

Als dit allemaal op jou van toepassing is:

- Je werkt uitsluitend in het Engels op Engelstalige pagina's.
- Je betaalt een betaalde vision API per image token (de 17% korting verschijnt daadwerkelijk op een factuur).
- Je bereid bent het uitwegluik voor gekalibreerde onzekerheid op te geven.
- Je rond Nemotrons neiging om interactieve elementen uit §2 naar §3 te duwen kunt engineeringen.

Dan is Nemotron een echt argument. Anders is het een interessant datapunt — geen standaardkeuze.

## Waar Gemma 4 landt

Ronde 1 was al niet gunstig voor Gemma. Ronde 2 verandert dat niet — zowel Gemma 4-E2B als Gemma 4-31B fallen duidelijk achter elke Qwen- en Nemotron-variant op de metrieken die voor een browseragent ertoe doen. Gemma's hoofdvoordeel is de stand van 574 image tokens (enorm veel goedkoper dan het bereik van 3636–5570 van Qwen / Nemotron), maar de OCR blijft identifiers verknoeien (`esokullu` → `esokullullu`, `emreillu`, etc.) en sectie 6 is altijd "None". Voor een browseragent die moet handelen op wat hij leest, is dat geen afweging — het is een dealbreaker. Gemma is prima voor zeer hoogabstracte detectie van paginadoelen als je geen precisie nodig hebt op namen, ID's of bedragen. Voor een agent die echt formulieren invult of aanmeldschermen hanteert, is geen enkele variant concurrerend.

## Wat er volgt

We gaan deze probe tegen nieuwe modellen blijven draaien zodra ze opduiken — specifiek gericht op wat op consumenten-GPU's (8–32 GB VRAM) past bij bruikbare latentie. Het gat tussen Gemma en de rest is inmiddels zo breed dat we Gemma waarschijnlijk uit kop-tabellen zullen laten tenzij daar iets groots verandert.

De andere dimensie die we willen vastprikken: **effecten van kwantisatie en inference-engines.** Een paar vragen die we nog niet schoon beantwoord hebben:

- Levert hetzelfde model op llama.cpp vs vLLM vs LM Studio dezelfde bijschriftkwaliteit bij dezelfde prompt-tokenstand? Of preprocessen de engines beelden anders en verschuift het kostenplaatje?
- Hoeveel van Gemma's `esokullullu`-falen komt door het model en hoeveel door de quant? Lost Q8 het op? Lost FP16 het op?
- Specifiek voor Qwen 3.6-35B-A3B: wat is de kleinste quant die zijn gekalibreerde-onzekerheidsgedrag behoudt? Op welk punt valt §6 terug naar "None"?
- Is NVFP4 daadwerkelijk sneller dan int4 AutoRound op een 5090, of staat het in de praktijk gelijk / achter?

Dat zijn de volgende posts. De probe blijft waar hij is — klein, reproduceerbaar, elke keer dezelfde prompt. Als je eigen vergelijkingen wilt draaien, het zijn drie regels:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Methodologische kanttekening.</strong> Eén screenshot is één datapunt — dezelfde kanttekening als ronde 1. Andere pagina's leggen andere modelzwaktes bloot. De probe is de goedkoopst mogelijke manier om modellen te vergelijken op de pagina's die jou iets doen; als een kandidaatmodel op een Google-aanmeldscherm slaagt maar faalt op een Stripe-dashboard, is dat goed om te weten voordat je het inbedraadt. Draai het op je eigen schermen voordat je je vastlegt.
</div>

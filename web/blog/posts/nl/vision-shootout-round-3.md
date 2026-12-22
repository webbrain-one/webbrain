---
title: >
  Ronde 3: Xiaomi MiMo V2.5 betreedt de vision-shootout - en sluit zich aan bij de "Unknowns: None"-club
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  Een derde ronde vision-model-benchmarking voor browser-agenten. Xiaomi's MiMo-V2.5 - het "looks promising"-model uit onze onderzoeksnotities - schuift aan bij dezelfde proef met hetzelfde Google-inlogscherm. Sterke OCR, dure image-tokens, geen gekalibreerde onzekerheid.
excerpt: >
  Het empirische vervolg op de MiMo-speculatiepost van vorige week. Dezelfde proef, hetzelfde Google-inlogscherm, dezelfde prompt. MiMo op IQ3_S levert sterke OCR en state-extractie op het niveau van Qwen 3.6 - maar schrijft, net als Nemotron en Gemma, "Unknowns: None" in plaats van de ambiguïteit van de rode rand te markeren. Tokenkosten evenaren de duurste bucket; latentie zit in een andere klasse. Plus een proef-upgrade zodat grote reasoning-modellen niet meer struikelen over de headers-timeout van de standaard fetch.
titleTag: >
  Ronde 3: Xiaomi MiMo V2.5 betreedt de vision-shootout - en sluit zich aan bij de "Unknowns: None"-club - WebBrain-blog
ogTitle: >
  Ronde 3: Xiaomi MiMo V2.5 vs de vision-shootout - onttroont het omni-modaal vlaggenschip Qwen 3.6?
ogDescription: >
  MiMo-V2.5 op IQ3_S levert sterke OCR en state-extractie maar sluit zich, net als Nemotron en Gemma, aan bij de 'Unknowns: None'-club. Tokenkosten evenaren Qwen 27B-dense - de duurste bucket. De speculatiepost ontmoet de empirische cijfers.
twitterTitle: >
  Ronde 3: Xiaomi MiMo V2.5 betreedt de vision-shootout
twitterDescription: >
  Sterke OCR, zwak op onzekerheid, duur aan tokens. Het empirische vervolg op onze MiMo-speculatiepost.
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  Een week geleden schreven we een [onderzoeksnotitie over Xiaomi's MiMo V2.5](/blog/mimo-v25-pro-vs-flash) die het een veelbelovende kandidaat voor WebBrain noemde: multimodaal by design, lange context, sterke vendor-benchmarks. Deze post is het empirische vervolg: dezelfde proef als [ronde 2](/blog/vision-shootout-round-2), hetzelfde Google-inlogscherm, dezelfde prompt. De speculatie hield stand op de meeste assen. Op de ene as die een browser-agent het meest waardeert, sloot MiMo zich aan bij de verkeerde club.
---

## De opstelling, opnieuw

Dezelfde `test/vision-probe.mjs` uit de repo, dezelfde gestructureerde bijschriftprompt met 6 secties waarmee WebBrain's vision-sub-call meekomt, hetzelfde beeld (Google-inlog met gefocusd wachtveld, rode foutrand en de e-mailchip met een dropdown-chevron). MiMo-V2.5 werd geladen op **IQ3_S** in `llama.cpp` (`localhost:8080`), 308B totale parameters aan ~3.0 bpw - de kleinste redelijke kwantisering die op de geteste machine past. Draaien met `chat_template_kwargs.enable_thinking: false` EN `think: false` EN `thinking: false`; MiMo respecteerde één ervan en zond geen reasoning-tokens tijdens de vision-call.

## Omweg: een upgrade van de proef

Eerste poging: `UND_ERR_HEADERS_TIMEOUT`. Node's `fetch` (undici) wacht maximaal vijf minuten op response-headers en geeft dan op. Voor een 308B-IQ3_S-model met multimodale prefill kan alleen al de prompt-evaluation daar ruim overheen gaan - de server zendt geen headers tot het eerste gegenereerde token, en dat token komt pas na image-embedding plus enkele duizenden tokens prefill op een kwantisering die geheugenbandbreedte-flessenhalzen heeft.

Twee-regels-fix: `fetch` laten vallen voor directe `node:http`, dat geen standaard headers-timeout heeft. Terwijl we er toch in zaten, kreeg de proef ook streaming-output (zodat je tokens ziet binnenkomen in plaats van te staren naar een hangend proces), aparte `reasoning_content`-vastlegging (MiMo en de DeepSeek-R1-familie zenden reasoning-deltas op een eigen kanaal, gescheiden van de zichtbare output) en een `timings`-weergave met tokens-per-seconde voor prompt-evaluation en predictie wanneer de server die levert. De proef in de repo afhandelt dit alles nu automatisch - geen vlaggen, geen chirurgie.

Dit is precies het soort ding dat de ronde-2-post aanstipte als future work: *"Hoeveel van gedrag X komt door het model en hoeveel door de engine / kwantisering?"* De proef moet eerlijk zijn over beide. Dat is hij, nu.

## Wat MiMo goed deed

OCR en state-extractie landden in het Qwen 3.6-niveau, en dat is het juiste niveau om in te landen:

- **Alle 12 zichtbare strings**, woord voor woord, inclusief `esokullu@gmail.com` zonder tekenafwijking. Zelfde trouw als Qwen 3.5/3.6 - meetbaar beter dan Gemma's OCR-fouten in de `esokullullu`-klasse.
- **Rode foutstatus**: bracht de rand, het uitroepteken-icoon en het "Enter a password"-bericht samen naar voren - de volledige visuele drieling, niet slechts één ervan.
- **Afgeleide semantische blokkade**: "password field is empty and showing an error state... requires a password to proceed." Correcte formulering voor een planner.
- **Doeleinde van de pagina**: "Google account password verification page." Eén regel, correct. Geen bloemrijke proza.

## Waar MiMo in de tabel terechtkwam

### Image-tokenkosten: gelijk aan de duurste bucket

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** - vrijwel gelijk aan Qwen 27B-dense

MiMo's vision-encoder (een patch-tokenizer afgeleid van Qwen2.5-VL op deze resolutie) belandt in dezelfde dure bracket als Qwen 27B-dense. ~9.7× Gemma's 574, ~53% boven Nemotron. Als je per image-token betaalt bij een hosted endpoint, zijn MiMo en de Qwen-dense-familie de duurste opties op dit bord.

### Latentie: geflitst door de kwantisering

Met een volledig koude KV-cache was text-only TTFB 93 seconden voor een prompt van 27 tokens - dat is de vloer op deze hardware met 308B op IQ3_S, en het is het model/de kwantisering die spreekt, niet de engine. Zodra de prompt gecachet was (`cached_tokens: 5553` van 5557 in de warme run), gaf de vision-call 209 completion-tokens in 61 seconden terug. Koude-cache vision werd niet schoon gemeten omdat de eerste poging een timeout kreeg, maar geëxtrapoleerd vanuit prompt-evaluation-rate en promptgrootte moet je voor koude multimodaal ergens boven de twee minuten verwachten - ruim lang genoeg om de standaard `fetch` headers-timeout te laten afgaan, en dat is precies wat er gebeurde.

Ter vergelijking: Qwen 3.6-35B-A3B deed in ronde 2 5,3 s end-to-end op dezelfde hardware. MiMo op IQ3_S zit in een andere latentieklasse.

### Affordance-classificatie: de dropdown gemist

De e-mailchip - `esokullu@gmail.com` met een klein chevronnetje - is structureel een dropdown. MiMo ving de tekst correct in §2 maar classificeerde de chip in §3 niet als input:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Dezelfde miss als Gemma, Qwen 27B-dense en Qwen 3.6-A3B (dat het chevronnetje alleen haakjes-gewijs markeerde). Slechter dan Nemotron, dat als enige model tot nu toe expliciet `Type: dropdown` in §3 zette. Voor een planner die §3 afscant om klikbare inputs te vinden, is dit het verschil tussen "hier kan ik een ander account kiezen" en "het e-mailadres is gewoon een kop" - Nemotron's formulering is de juiste voor browser-agenten.

### De "Unknowns: None"-miss

Sectie 6 van de prompt ligt woord voor woord:

> If you cannot read something clearly, say so. Do not guess numbers, names, or identifiers.

De rode rand rond het wachtveld is oprecht ambigu: dezelfde kleurbehandeling wordt voor zowel focus-ringen als validatiefouten op Material-achtige componenten gebruikt, en de planner moet weten welke van de twee hij ziet voordat hij handelt. De koptekstvondst van ronde 2 was dat **Qwen 3.6-35B-A3B het enige model was die deze ambiguïteit markeerde** - het zei expliciet "rand kan focus betekenen, kan fout betekenen; kruisverifieer met de DOM".

MiMo schreef:

```
6) Unknowns: None.
```

Dus MiMo sluit zich aan bij Nemotron, Qwen 27B-dense, Gemma 4-E2B en Gemma 4-31B in de club "schreef None terwijl er iets te markeren was". Ronde 2 beargumenteerde dat dit de kogel is die alles anders voor een browser-agent beslist - affordance-missen zijn herstelbaar via de accessibility tree, OCR-missen zijn herstelbaar via DOM-kruisverificatie, maar overconfidence is structureel onherstelbaar. Zonder §6 wordt modelwaarneming ground truth, en ground truth omvat alles wat het model hallucineerde.

## De speculatie, herbekeken

De [Pro vs Flash-post](/blog/mimo-v25-pro-vs-flash) was een onderzoeksnotitie: vendor-benchmarks zagen er sterk uit, de omni-modaal positionering paste bij WebBrain's screenshot-zware lus, en de aanbeveling was om MiMo achter een opt-in routing-vlag toe te voegen en de eval-harness te laten beslissen. Empirisch:

- **Multimodaal by design hield stand.** OCR en state-extractie zijn echt, niet theoretisch.
- **Long-context-beweringen zijn door deze proef niet getest** - het is een single-screenshot-benchmark, geen agent-trace-replay. Daar komen we nog.
- **De sterke-benchmarkhouding vertaalde niet naar gekalibreerde onzekerheid.** MiMo levert de secties zichtbare tekst en state-extractie, die overlappen met traditionele VLM-benchmarks. De eerlijke-onzekerheidspunt §6 staat op geen enkele standaardbenchmark, en dat zie je.

Niets hiervan sluit MiMo uit - maar het antwoord op "moeten we er standaard naartoe routeren voor browser-agent vision?" is nee, niet op IQ3_S, niet op de as van gekalibreerde onzekerheid. Qwen 3.6-35B-A3B in hetzelfde VRAM-brakket verslaat het op de metriek die het meest uitmaakt.

## Het kwantiseringsoorbeleid - hetzelfde als ronde 2 aanstipte, nu met een datapunt

Ronde 2 sloot met een vraag: *"Specifiek voor Qwen 3.6-35B-A3B: wat is de kleinste kwantisering die zijn gedrag van gekalibreerde onzekerheid behoudt? Op welk punt klapt §6 terug ineen tot 'None'?"*

MiMo op IQ3_S geeft ons een zuster-datapunt: **op 3.0 bpw bij een 308B-model klapt §6 ineen.** We weten nog niet of Q4_K_M, Q6_K, Q8_0 of BF16 van MiMo zich anders zou gedragen. We kennen ook de bijbehorende kwantisering-vs-§6-curve van geen enkel ander model op deze lijst. De proef maakt het goedkoop om deze curve in kaart te brengen zodra we de opslag en het geduld hebben om hem te draaien. Open vraag, echte follow-up.

## De volledige tabel, bijgewerkt

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| Architectuur | Dense, ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B actief | MoE 30B / ~3B actief | MoE 308B (omni) |
| Engine | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| Latentie (warm) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| Koude TTFB (text-only) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| Prompt-tokens (image) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| E-mailchip OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Alle 12 zichtbare strings | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (e-mail verplaatst naar §3)</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">gemist</span> | <span class="lose">gemist</span> | <span class="lose">gemist</span> | <span class="meh">tussen haakjes</span> | <span class="win">expliciet <code>Type: dropdown</code></span> | <span class="lose">gemist</span> |
| Rode foutstatus | <span class="lose">gemist</span> | alleen tekst | <span class="win">rand + icoon + tekst</span> | <span class="win">rand + icoon + tekst + vlag</span> | <span class="win">rand + icoon + tekst</span> | <span class="win">rand + icoon + tekst</span> |
| Afgeleide blokkade | <span class="lose">nee</span> | nee | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> |
| Eerlijke "Unknowns" §6 | <span class="lose">nee</span> | <span class="lose">nee</span> | <span class="lose">nee</span> | <span class="win">JA - enige model</span> | <span class="lose">nee</span> | <span class="lose">nee</span> |
| Meertaligheid | zwak | gedeeltelijk | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">alleen-Engels</span> | <span class="win">native (hier niet getest)</span> |

## Oordeel

**Qwen 3.6-35B-A3B blijft de keuze** voor self-hosted browser-agent vision. De zaak uit ronde 2 - snelste, enige model met gekalibreerde onzekerheid, meertalig, past op consumentenhardware - overleeft ronde 3 onveranderd. MiMo V2.5 op IQ3_S is middensegment: ruwweg vergelijkbaar met Qwen 27B-dense in tokenkosten EN outputkwaliteit, maar in een veel zwaardere latentieklasse en zonder de kalibratie die de A3B-variant bijzonder maakt. Het is een echt model op een proef die moeilijker is dan zijn trainingsdistributie waarschijnlijk verwachtte.

### Waar MiMo toch zinvol zou zijn

- Je nodig hebt de omni-modaal dekking die MiMo claimt (audio + video + beeld), niet alleen statische screenshots.
- Je MiMo's long-context-redeneergedrag op multi-step agent-traces nodig hebt - deze proef is single-shot en kan daar niet over spreken.
- Je bereid bent een hogere kwantisering (Q4_K_M of hoger) te draaien om te ontdekken of §6-kalibratie herstelt op hogere precisie. Dat weten we nog niet. De proef maakt het goedkoop om het uit te zoeken.

Voor de toegewijde single-screenshot vision-sub-call binnen een browser-agent-lus is het antwoord op IQ3_S: nog niet. Voor de speculatieve routing-laag uit de Pro vs Flash-post - houd het opt-in, escaleer ernaar toe bij onzekerheid, maar maak het niet de standaard.

## Wat er next is

- **Kwantisering ladder voor MiMo.** IQ3_S → Q4_K_M → Q6_K → Q8_0. Herstelt §6-kalibratie op enig punt, of is dit model-level gedrag in plaats van een kwantisering-artefact?
- **Zelfde ladder voor Qwen 3.6-35B-A3B.** De open vraag van ronde 2 - bij welke bpw klapt het gedrag van gekalibreerde onzekerheid terug ineen tot "None"? De vloer kennen is nuttig voor iedereen die het model op krappe VRAM-budgets wil passen.
- **Meertalige screenshots.** MiMo is op papier meertalig; we hebben het niet getest op Turkse, Spaanse of Chinese pagina's. Ronde 2 sloot Nemotron op deze as uit zonder dat WebBrain-gebruikers een benchmark zagen; MiMo herstelt hier misschien.
- **Koude start met fatsoenlijke meting.** De koude multimodale latentie op deze hardware is een echt getal dat we zouden moeten publiceren, niet extrapoleren.

De proef blijft waar hij is - drie regels, spiegelgelijk aan de echte sub-call van de extensie:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Oorbeleid over de methode, nogmaals.</strong> Eén screenshot, één kwantisering, één engine. De proef is de goedkoopst mogelijke manier om modellen te vergelijken op de pagina's en kwantiseringen die je werkelijk interesseren - maar een enkel Google-inlogscherm generaliseert niet naar elke browser-agent-workload. Als een model hier slaagt en op een Stripe-dashboard faalt, is dat goed om te weten voordat je het in het routingbeleid draad.
</div>

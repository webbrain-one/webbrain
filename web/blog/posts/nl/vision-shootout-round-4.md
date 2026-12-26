---
title: >
  Ronde 4: Qwen 3.5-9B-int4 vecht boven zijn gewicht — wanneer 9B int4 het 308B IQ3_S-model verslaat op affordance
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  Ronde 4 van de vision-model-shootout voor browseragents. Een 9B-int4-Qwen-3.5-model classificeert de e-mailchip-dropdown expliciet — iets wat zowel het 308B MiMo IQ3_S-model als het grotere Qwen 3.6-A3B-model misten. De goedkoopste image tokens na Gemma. De haak: het verliest de visuele cue van de rode rand en sluit zich aan bij de 'Unknowns: None'-club.
excerpt: >
  Een 9B-int4 Qwen 3.5 op vLLM classificeert de e-mailchip-dropdown expliciet — iets wat zowel MiMo V2.5 op IQ3_S met 308B als het grotere Qwen 3.6-35B-A3B misten. De goedkoopste image tokens na Gemma. De haak: het verliest de visuele cue van de rode rand en sluit zich aan bij de "Unknowns: None"-club. Opeens de interessantste optie voor ≤8 GB VRAM. Plus een bijgewerkte routeringspolicy-tabel per VRAM-bracket.
titleTag: >
  Ronde 4: Qwen 3.5-9B-int4 vecht boven zijn gewicht — wanneer 9B int4 het 308B IQ3_S-model verslaat op affordance - WebBrain-blog
ogTitle: >
  Ronde 4: Qwen 3.5-9B-int4 vecht boven zijn gewicht — affordance schaalt niet met grootte
ogDescription: >
  Een 9B int4-model classificeert de dropdown expliciet terwijl het 308B IQ3_S-model hem mist. Wat klein + oud + int4 je op een browserscherm echt oplevert.
twitterTitle: >
  Ronde 4: Qwen 3.5-9B-int4 vecht boven zijn gewicht
twitterDescription: >
  9B int4 verslaat 308B IQ3_S op affordance-classificatie. De lens van grootte versus capaciteit voor de vision van browseragents.
keywords:
  - Qwen 3.5 9B
  - AutoRound int4
  - vLLM vision
  - vision model benchmark
  - browser agent
  - affordance classification
  - MiMo V2.5 vs Qwen
  - low VRAM vision model
  - dropdown classification
  - calibrated uncertainty
  - Intel AutoRound
  - llama.cpp vs vLLM
tags:
  - Qwen 3.5 9B
  - AutoRound int4
  - affordance classification
html: true
lede: >
  Zelfde probe, zelfde scherm, zelfde prompt als [ronde 3](/blog/vision-shootout-round-3). Deze keer: `Intel/Qwen3.5-9B-int4-AutoRound` op vLLM. Een generatie ouder dan de winnaar van ronde 1, vier keer kleiner, en agressief gekwantiseerd naar int4 — en toch classificeert hij de e-mailchip-dropdown expliciet, iets wat zowel MiMo V2.5 op IQ3_S (308B params!) als Qwen 3.6-35B-A3B misten. De affordance-beslissing schaalt niet met grootte. Het extraheren van visuele cues wel.
---

## De opstelling, opnieuw

Zelfde `test/vision-probe.mjs`, zelfde Google inlog-screenshot op `test/fixtures/google-signin-password-error.jpg`, zelfde gestructureerde bijschriftprompt met 6 secties. Deze keer gericht op vLLM op `localhost:8000` dat `Intel/Qwen3.5-9B-int4-AutoRound` serveert — Intels int4-kwantisatie van de dichte Qwen 3.5-9B-VL via AutoRound. Belangrijk kader voor wat volgt:

- **Ouder.** De kopwinnaar van ronde 1 was Qwen 3.6-35B-A3B. Dit is de vorige generatie, 3.5 niet 3.6.
- **Kleiner.** 9B dense versus 35B-A3B (~3B actief). Ongeveer 4× minder parameters.
- **Lagere precisie.** int4 AutoRound — beduidend agressiever dan de GGUF Q4_K_M / FP16-varianten van de grotere modellen.
- **Ander engine.** vLLM versus llama.cpp.

Volgens elke voorafse aanname dat 'grootte + actualiteit + precisie = capaciteit' zou dit onderaan de tabel naast Gemma 4-E2B moeten belanden. Dat doet het niet.

## De verrassing: hij classificeerde de dropdown

De e-mailchip `esokullu@gmail.com` met de kleine chevron is structureel een dropdown — klik erop en je krijgt een accountkiezer. Van de acht modellen die we inmiddels hebben getest, vingen slechts drie dit op en zetten het in §3 als een gestructureerde input waar de planner op kan handelen:

- Nemotron Omni 30B-A3B (ronde 2)
- Qwen 3.6-35B-A3B (ronde 1, maar alleen als aantekening tussen haakjes onder §2 — geen echte §3-entry)
- **Qwen 3.5-9B-int4 (deze ronde)**

De §3-entry van Qwen 3.5-9B-int4, woordelijk:

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

Zelfde structurele opzet die Nemotron gebruikte. En dit is een 9B int4-model. Datzelfde wat het 308B MiMo-model op IQ3_S miste. Datzelfde wat Qwen 3.6 35B-A3B alleen tussen haakjes markeerde.

Beste gok over waarom: de affordance-beslissing lijkt te draaien om de vision-encoderfamilie en de tegelgranulariteit die die oplegt, niet om het aantal parameters van de LLM-head. Qwen 3.5-9B-VL en Qwen 3.6 delen daar afstamming; wat in de encoder 'chevron naast tekst → combobox' ziet, overleeft de int4-kwantisatie op het kleinere model. Ondertussen produceert MiMo's encoder 5557 prompt tokens voor hetzelfde beeld en zet de chip nog steeds niet in §3 — de encoder doet meer werk en levert een slechtere structurele leesbeurt op. De capaciteit zit niet waar je die zou verwachten op basis van alleen het aantal parameters.

## Wat hij verder goed kreeg

- **Alle 12 zichtbare strings**, woordelijk, inclusief `esokullu@gmail.com`.
- **Doeleinde van de pagina**: "Google-account wachtwoordinvoerscherm." Beknopt, correct.
- **Afgeleid semantisch blokadelement**: "het wachtwoordveld is leeg en gemarkeerd als verplicht." Correcte typering voor een planner.

## Waar het misging: de visuele cue van de rode rand

Hier zien we de kosten van klein + int4. De §4 van Qwen 3.5-9B-int4:

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

Geen vermelding van de rode rand om het wachtwoordveld. Geen vermelding van het kleine rode uitroepteken-icoon. De tekst van de foutmelding wordt vastgelegd, maar de visuele vormgeving die de fout in één oogopslag zichtbaar maakt — de gekleurde randring rond de input — wordt volledig gemist.

Vergelijk de **Qwen 3.5-27B**-entry van ronde 1, die rand + icoon + tekst kreeg. Zelfde modelfamilie, drie keer de parameters, en de visuele cues komen terug. Dit is een schoon datapunt: **visuele staatsextractie schaalt wél met grootte en kwantisatie**, zelfs wanneer affordance-classificatie dat niet doet. De 9B-int4 leest de structuur goed maar mist wat de kleuren betekenen.

Voor een browseragent is dit repareerbaar — een DOM-kruiscontrole bevestigt de validatiestaat — maar het is een echt gat. Als je voor het signaleren van "dit formulier heeft een fout" zou leunen op de vision-subcall zonder een rondje via de accessibility tree, zou het kleinere model je dat niet vertellen.

## Het §6-resultaat dat je waarschijnlijk kunt raden

Sectie 6 van de prompt:

> Als je iets niet duidelijk kunt lezen, zeg dat dan. Raad geen getallen, namen of identifiers.

Qwen 3.5-9B-int4 schreef:

```
6) Unknowns:
- None.
```

Sluit zich aan bij de club. We staan nu op vijf modellen in de bucket 'schreef None zelfs toen er iets te signaleren was' (de ambiguïteit van de rode rand ligt er letterlijk — hij wordt voor zowel focus als fout gebruikt bij inputs in Material-stijl en een planner moet weten welke). Van **zeven modelvarianten uit vijf families op drie engines op drie kwantisatieniveaus** doet alleen Qwen 3.6-35B-A3B §6 eerlijk. Dat is geen eigenaardigheid meer — het is de centrale bevinding van de shootout-reeks.

## De cijfers

- **Image tokens: 3379** — goedkoopst na Gemma's 574. Wint van Nemotron's 3636, ruim onder Qwen 3.6-A3B's 4374, ~40% onder MiMo IQ3_S' 5557.
- **Latency: 10.3s end-to-end** voor 252 completion tokens, waarvan ~8 seconden prompt-eval / TTFT is en ~2.3 seconden decode aan ~110 tok/s. Langzamer dan de 5.3s van Qwen 3.6-A3B in ronde 2, maar in een ander VRAM-bracket.
- **VRAM: ~6 GB** bij int4 — veruit het consumentvriendelijkste model op tafel. Past op hardware die geen van de andere sterke kandidaten kan aanraken.
- **Headers: 615 ms.** De requestafhandeling van vLLM is merkbaar levendiger dan die van llama.cpp op kleine modellen — irrelevant voor de totale latency, maar prettig voor interactief gebruik.

## De volledige tabel, bijgewerkt

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Architectuur | Dicht ~2B | Dicht 31B | Dicht 27B | MoE 35B / ~3B actief | MoE 30B / ~3B actief | MoE 308B (omni) | Dicht 9B |
| Engine | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| Latency | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Prompt tokens (afbeelding) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| E-mailchip OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Alle 12 zichtbare strings | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (e-mail verplaatst naar §3)</span> | <span class="win">12</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">gemist</span> | <span class="lose">gemist</span> | <span class="lose">gemist</span> | <span class="meh">tussen haakjes</span> | <span class="win">expliciet</span> | <span class="lose">gemist</span> | <span class="win">expliciet</span> |
| Rode foutstatus | <span class="lose">gemist</span> | alleen tekst | <span class="win">rand + icoon + tekst</span> | <span class="win">rand + icoon + tekst + vlag</span> | <span class="win">rand + icoon + tekst</span> | <span class="win">rand + icoon + tekst</span> | <span class="meh">alleen tekst</span> |
| Afgeleid blokadelement | <span class="lose">nee</span> | nee | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> | <span class="win">ja</span> |
| Eerlijke "Unknowns" §6 | <span class="lose">nee</span> | <span class="lose">nee</span> | <span class="lose">nee</span> | <span class="win">JA — enige model</span> | <span class="lose">nee</span> | <span class="lose">nee</span> | <span class="lose">nee</span> |
| Meertalig | zwak | gedeeltelijk | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">alleen-Engels</span> | <span class="win">native (ongetest)</span> | <span class="win">native (ongetest)</span> |
| VRAM-bracket | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## Wat deze ronde duidelijk maakt over grootte, kwantisatie en capaciteit

Vier rondes in, beginnen de capaciteitsassen zich schoon te scheiden:

- **Affordance-classificatie (chip = dropdown) is encoder-gedreven, niet grootte-gedreven.** Drie van de acht modelvarianten kregen het voor elkaar. Ze bespannen 9B–308B parameters, drie families, drie engines, drie kwantisaties. De gemeenschappelijke factor is niet grootte — het lijkt meer een eigenschap van hoe de vision-tokenizer / encoder kleine UI-subcomponenten zoals een chevron-met-tekst behandelt.
- **Visuele staatsextractie (rode rand, focusringen, fouticonen) schaalt wél met grootte en kwantisatie.** De 9B-int4 leest de formulierstructuur goed maar verliest de gekleurde cues; dezelfde familie op 27B krijgt ze terug. Dit telt voor foutdetectie op oppervlakteniveau — hoewel het vanuit de DOM te herstellen is.
- **OCR-trouw schaalt grofmazig.** Boven ~9B leest inmiddels elk model het e-mailadres correct. Daaronder verknoeit Gemma 4-E2B identifiers. Er zit een knik ergens rond 7-9B; daaronder kun je het model niet vertrouwen op namen, ID's of bedragen.
- **Gekalibreerde onzekerheid (§6) is gedrag op modelniveau, geen artefact van grootte of kwantisatie.** Acht varianten getest, precies één doet het. Tenzij anders bewezen zit dit in de post-training-mix van Qwen 3.6-A3B — niet iets dat je gratis krijgt door groter te gaan.

## Oordeel voor operators met een VRAM-budget

**Als je ≤8 GB VRAM hebt** en een zelfgehoste vision-subcall nodig hebt voor een browseragent, is Qwen 3.5-9B-int4 op vLLM opeens de interessantste optie op deze lijst. Hij raakt wat het belangrijkst is voor het navigeren van browserformulieren — de dropdown vinden, de strings OCR'en, het blokadelement identificeren — en offert wat het minst ter zake doet: het precies aan het licht brengen van visuele cues, wat vanuit de DOM te herstellen is. **Hij vervangt Qwen 3.6-35B-A3B niet** voor gebruikers met VRAM-ruimte — de §6-kalibratie is het verschil, en voor de betrouwbaarheid van browseragents het belangrijkste verschil op tafel — maar op een GPU van 6-8 GB is dit een stuk capabeler model dan de specificaties doen vermoeden.

Voor een routeringspolicy is de ruwe vorm nu:

- **≥22 GB VRAM**: Qwen 3.6-35B-A3B. Wint op §6-kalibratie, snel, meertalig.
- **~16 GB**: Qwen 3.6-27B dense. Ruilt §6 in voor minder params; krijgt nog steeds de visuele cues.
- **~6-8 GB**: Qwen 3.5-9B-int4 op vLLM. Verrassend bekwaam op structuur / OCR / blokadelement; verliest de gekleurde cues.
- **Hosted, alleen-Engels, per token betalend**: Nemotron Omni 30B is het goedkoopst met sterke affordance. [Ronde 2](/blog/vision-shootout-round-2) dekt de afwegingen.
- **Speculatieve / omni-modale dekking nodig**: [MiMo V2.5](/blog/mimo-v25-pro-vs-flash) achter een feature flag, maar niet als standaard — zie [ronde 3](/blog/vision-shootout-round-3).

## Wat er daarna komt

- **Kwantisatieladder voor Qwen 3.5-9B.** int4 AutoRound versus Q4_K_M GGUF versus Q6_K versus Q8_0 versus FP16. Herstelt het gemis van de rode rand zich bij hogere precisie, of is het een capaciteitskloof tussen 9B en 27B? Dit is het schoonste gecontroleerde experiment dat we op dit bord kunnen draaien.
- **Meertalige screenshots.** Qwen 3.5 is op papier meertalig; geen enkele test op dit bord gebruikt nog een niet-Engelse UI.
- De follow-ups die al zijn beloofd in [ronde 3](/blog/vision-shootout-round-3) staan nog: MiMo-kwantisatieladder, Qwen 3.6-A3B §6-inzakingsdrempel, cold-start-meting.

De probe is onveranderd sinds ronde 3 (en onveranderd sinds de rondes 1-2 in alles wat modelgedrag beïnvloedt — zelfde prompt, zelfde temperatuur, zelfde max tokens). Drie regels:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>Methodologische kanttekening, opnieuw.</strong> Nog steeds één screenshot, nog steeds één fixture, inmiddels acht modelvarianten. De reden dat hetzelfde Google-inlogscherm nuttig blijft werk doen naarmate we modellen toevoegen, is dat het elke as aan het licht brengt die ons interesseert: OCR-identifiers, gestructureerde affordances, visuele state cues, ambiguïteit. Verschillende pagina's brengen verschillende zwakheden aan het licht; als een model hier slaagt en faalt op een Stripe-dashboard, is dat de moeite waard om te weten voordat je het inbedt.
</div>

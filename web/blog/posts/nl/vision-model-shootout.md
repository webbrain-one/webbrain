---
title: >
  Vier visiemodellen, één screenshot: welk model is echt de moeite waard om lokaal te draaien voor een browser-agent?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  We benchmarkten Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B en Qwen3.6-35B-A3B op dezelfde browserscreenshot, met de exacte vision-sub-call-prompt van WebBrain. Zo zien de cijfers eruit, en dit is waarom één model onze standaardaanbeveling veranderde.
excerpt: >
  We voerden dezelfde Google-inlogpagina door Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B en Qwen3.6-35B-A3B, met exact dezelfde systeemprompt waarmee de vision sub-call van WebBrain meelevert. De spreiding in OCR-nauwkeurigheid, latentie en tokencost is groter dan je verwacht — en één model heeft stilletjes onze gedachten veranderd over welke architectuur je moet kiezen.
titleTag: >
  Vier visiemodellen, één screenshot: welk model is echt de moeite waard om lokaal te draaien voor een browser-agent? - WebBrain-blog
ogTitle: >
  Vier visiemodellen, één screenshot — WebBrain-benchmark
ogDescription: >
  Gemma 4-E2B vs Gemma 4-31B vs Qwen3.5-27B vs Qwen3.6-35B-A3B op dezelfde browserscreenshot, dezelfde prompt. OCR, latentie en tokencost — wat er voor een browser-agent echt toe doet.
twitterTitle: >
  Vier visiemodellen, één screenshot — WebBrain-benchmark
twitterDescription: >
  Gemma 4 vs Qwen3.5 vs Qwen3.6-A3B op de visieprompt van een browser-agent.
keywords:
  - vision model benchmark
  - open source browser agent
  - Qwen3.6
  - Gemma 4
  - llama.cpp vision
  - local vision model
  - Qwen3.5 27B
  - browser automation OCR
tags:
  - Qwen 3.6
  - Gemma 4
  - Qwen 3.5 27B
html: true
lede: >
  We voerden dezelfde Google-inlogpagina door vier open-weight visiemodellen, met exact dezelfde systeemprompt waarmee de vision sub-call van WebBrain meelevert. De spreiding in OCR-nauwkeurigheid, latentie en tokencost is groter dan je verwacht — en één model heeft stilletjes onze gedachten veranderd over welke architectuur je moet kiezen.
---

## Waarom dit ertoe doet (en wat we eigenlijk meten)

WebBrain draait volledig in je browser en ondersteunt een *split-provider*-visieopstelling: je snelle planner (GPT-4o-mini, Sonnet, een lokale Qwen, wat dan ook) handelt tool calls af, en een apart visiemodel leest screenshots in beknopte gestructureerde tekst die terug in de context van de planner wordt gevoerd. Dat is goedkoper, heeft een lagere latentie en — belangrijk — stelt je in staat visie lokaal op je eigen hardware te draaien terwijl de planner op een slimmer cloudmodel blijft.

Maar het werkt alleen als het visiemodel de pagina werkelijk kan *zien*. Voor een browser-agent betekent dat drie dingen, in volgorde van belangrijkheid:

1. **Verbatim OCR** — kan het de tekst van knoppen en links exact citeren? Want `click({text: "Next"})` gaat pas af als het bijschrift "Next" zei, niet "next step" of "continue button".
2. **Statussignalen** — ziet het rode randen, uitgeschakelde knoppen, foutmeldingen, modals en CAPTCHA's?
3. **Gekalibreerde onzekerheid** — als het iets niet duidelijk kan lezen, zegt het dat dan, of hallucineert het?

De systeemprompt van onze vision sub-call vraagt om een gestructureerd bijschrift van 6 secties dat precies deze punten dekt. We bouwden een kleine CLI-probe (`test/vision-probe.mjs` in de repo) die dezelfde prompt + hetzelfde beeld + dezelfde parameters stuurt die de extensie gebruikt, zodat je modellen rechtvaardig naast elkaar kunt zetten op je eigen screenshots.

<div class="callout">
<strong>De testafbeelding.</strong> Het schermp voor wachtwoordinvoer van Google bij een echt Gmail-account, met het wachtwoordveld leeg gelaten — dus de pagina toont de rode foutrand, een icoon, de melding <em>"Enter a password"</em> en de link "Try another way". Het is een realistisch, informatiedicht scherm: 12 verschillende zichtbare strings, een gefocused inputveld, een checkbox, een foutstatus en een kleine email-chip met een dropdown-aanduiding. Gemakkelijk om een bijschrift voor te maken, moeilijk om er een te maken dat niets overslaat of verzint.
</div>

## De vier kandidaten

- **Gemma 4-E2B-It** — Google's model met 2B effectieve parameters, de kleinste redelijke visie-optie.
- **Gemma 4-31B-It** — dezelfde familie, dichte 31B parameters, kwantisering met hoge doorvoer.
- **Qwen3.5-27B** — Alibaba's dichte multimodale 27B.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts: 35B totaal, ~3B geactiveerd per token.

Alle vier lokaal geserveerd via llama.cpp, hetzelfde endpoint, dezelfde kwantiseringfamilie. Exact dezelfde prompt, dezelfde temperature (0), dezelfde max_tokens (800), dezelfde `chat_template_kwargs.enable_thinking: false`.

## Resultaten

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| Latentie | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| Completion-tokens | 187 | 183 | 262 | 311 |
| Prompt-tokens (afbeelding) | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| OCR van de email-chip | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">correct</span> | <span class="win">correct</span> |
| Alle 12 zichtbare strings | <span class="lose">5 van 12</span> | <span class="win">12 van 12</span> | <span class="win">12 van 12</span> | <span class="win">12 van 12</span> |
| Rode foutstatus getoond | <span class="lose">nee</span> | alleen tekst | tekst + icoon | <span class="win">rand + icoon + tekst</span> |
| Semantische blokkade afgeleid | nee | nee | ja (1) | <span class="win">ja (2)</span> |
| Eerlijke Unknowns-sectie | nee | nee | nee | <span class="win">ja</span> |

## Wat de cijfers betekenen

### Gemma 4-E2B is geen visiemodel voor deze taak

Het is snel — 1.5 seconden — en goedkoop — 574 prompt-tokens per afbeelding — maar het hallucineert het e-mailadres (`emreillu@gmail.com` in plaats van `esokullu@gmail.com`), verzint een niet-bestaande "I agree"-knop, mist het meeste zichtbare tekst en noemt de login over de hele pagina een "modal dialog". Dat zijn geen OCR-tekortkomingen; dat zijn fouten die de planner vergiftigen. Een browser-agent met dit bijschrift zou redeneren over een scherm dat niet bestaat.

### Gemma 4-31B is bruikbaar maar heeft een smalle zwakte

Alle 12 strings opgesomd, veld en fout correct geïdentificeerd, geen verzonnen labels. Maar het leest de email-chip steeds verkeerd — één keer als `ecookullu@gmail.com`, één keer als `esokullullu@gmail.com`. Verschillende fouten, dezelfde structurele oorzaak: het kleine lettertype van de chip plus het aangrenzende avatar-bubbel plus de dropdown-pijl verwarren blijkbaar de OCR-pass, en het model markeert de onzekerheid niet in sectie 6. Voor de meeste actie-taken (knoppen aanklikken, typen in velden) is dit prima, want de DOM-gebaseerde `verify_form` is hoe dan ook de ground truth. Maar als de planner dat bijschrift ooit naar je terugleest (*"I've signed you in as ecookullu@gmail.com"*) of het gebruikt om een veld dat hij net heeft ingetypt te controleren, heb je een stil corruptieprobleem. Instapprijs: slechts 574 image-tokens en minder dan 5 seconden.

### Qwen3.5-27B is degelijk maar wordt overtroffen door zijn eigen opvolger

Correct e-mailadres, 12 van 12 strings, correcte foutanalyse, en het leidde zelfs af dat de *Next*-knop de inzending waarschijnlijk zou laten falen. De afweging: 4374 image-tokens (7.6× het tarief van Gemma door de tegelresolutie van de Qwen-vision-encoder) en 7.9 seconden latentie. Goede kwaliteit, maar over een ogenblik zien we waarom je waarschijnlijk de A3B wilt.

### Qwen3.6-35B-A3B is de stille winnaar

Dit is het model dat onze mening veranderde. De MoE-architectuur (35B parameters totaal, ~3B geactiveerd per token) levert:

- **Sneller dan de dichte 27B** — 5.3s vs 7.9s — omdat de forward pass alleen actieve experts aanraakt.
- **Betere bijschriftkwaliteit dan de dichte 27B**, niet slechter. Het is het *enige* model in deze shootout dat: de dropdown-pijl op de email-chip opmerkte, de ambiguïteit van de rode rand tussen "veld is gefocused" en "veld staat in fout" beschreef in plaats van zich op één lezing vast te leggen, en sectie 6 (*Unknowns*) effectief gebruikte zoals onze prompt vraagt — om dingen te markeren die het uit pixels alleen niet kan verifiëren — in plaats van te confabuleren en "None" te beweren.
- **Zelfde prompt-tokenkost als de dichte 27B** (4374 image-tokens), omdat visie-encoding vóór de language stack gebeurt.

Dat derde punt is belangrijker dan het klinkt. "Eerlijke onzekerheid" is het agendapunt in onze visie-prompt dat door elk model dat we testten het minste werd nageleefd. Een bijschrift krijgen dat zegt *"Of het wachtwoordveld momenteel gefocused is (visueel aangegeven door een rode rand, maar niet bevestigd via DOM)"* is precies wat de planner wil — het kan nu besluiten het DOM opnieuw te lezen in plaats van te handelen op een misperceptie. Elk ander model negeerde sectie 6 of schreef "None", zelfs toen het zichtbare redenen had om onzeker te zijn.

## De MoE-les voor lokale visie

Als je visiemodellen koos op basis van het aantal dichte parameters — "27B is kleiner dan 35B, dus goedkoper om te draaien" — dan is deze shootout een herinnering dat MoE die vuistregel omverwerpt. Voor ongeveer hetzelfde VRAM (4-bit kwantiseringen uit dezelfde familie komen voor beide in het bereik van 18–22 GB uit) overtreft de A3B-variant de dichte 27B op *elk* vlak: latentie, bijschriftkwaliteit en gekalibreerde onzekerheid. Je betaalt voor 35B parameters bij het laden en krijgt ~3B-waardige latentie per token bij inferentie.

Screenshots van een browser-agent schieten vaak — één keer na elke tool call die de status verandert in de `state_change`-modus van WebBrain — dus de latentie per afbeelding stapelt zich snel op. Vijf seconden per automatische screenshot versus acht is een betekenisvol UX-verschil over een taak van 10 stappen.

## Wat dit verandert in WebBrain

Niets in de code, maar wel iets in de aanbevolen configuratie. Als je het toegewezen visiemodel instelt via **Settings → Models → Vision**:

- **Als je het VRAM hebt (~20 GB voor een degelijke kwantisering):** Qwen3.6-35B-A3B is de nieuwe standaardaanbeveling.
- **Als je VRAM-beperkt of latentie-gevoelig bent:** Gemma 4-31B met 574 prompt-tokens per afbeelding is aantrekkelijk, maar je wilt waarschijnlijk de formulering van sectie 6 in de prompt aanscherpen — opgewaardeerd van *"say so"* naar een expliciete "als enige tekst een gebruikersnaam, e-mailadres, dollarbedrag, datum of ID is en je ook maar licht onzeker bent over één teken, noem het verbatim in Unknowns en laat het weg uit sectie 2" — zodat de faalmodus voor identifier-OCR zichzelf markeert in plaats van te confabuleren.
- **Gebruik Qwen3.5-27B niet tenzij je de A3B niet kunt draaien.** Zelfde kost, slechtere kwaliteit, langzamer.
- **Gemma 4-E2B is geen serieuze optie** voor deze taak. Gebruik het voor speculative decoding, niet voor pagina-begrip.

## Dit reproduceren

De probe is `test/vision-probe.mjs` in de repo. Hij stuurt dezelfde systeemprompt, tekst van de gebruiker en parameters die de extensie gebruikt, naar elk OpenAI-compatibel endpoint:

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Richt het op je eigen screenshots. Als het bijschrift knoptekst paraphraseert, labels verzint of "Unknowns: None" schrijft voor een afbeelding vol kleine typografie, dan heb je precies gereproduceerd waar de planner mee zou werken. Dat is de test.

<div class="callout">
<strong>Caveat.</strong> Eén screenshot is één datapunt. De OCR-zwakte voor e-mailadressen in Gemma kan glyphspecifiek zijn (de chip heeft klein schuin lettertype en een avatar-bubbel dringt erop). Andere zwaktes duiken op andere schermen op. Wat overdraagbaar is, is de methodologie — dezelfde prompt, dezelfde params, dezelfde afbeelding. Draai het tegen de pagina's die <em>jij</em> echt door de agent wilt laten behandelen voordat je je aan een model vastlegt.
</div>

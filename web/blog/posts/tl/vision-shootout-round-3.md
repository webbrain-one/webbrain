---
title: >
  Ikatlong Round: Pumasok ang Xiaomi MiMo V2.5 sa vision shootout — at sumali sa club ng "Unknowns: None"
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  Ikatlong round ng pag-benchmark ng vision model para sa browser agent. Ang MiMo-V2.5 ng Xiaomi — ang model na "may pangako" mula sa aming mga research note — ay umupo sa parehong probe na may parehong Google sign-in screen. Matibay na OCR, mamahaling image token, walang calibrated uncertainty.
excerpt: >
  Ang empirikal na follow-up sa post ng spekulasyon tungkol sa MiMo noong nakaraang linggo. Parehong probe, parehong Google sign-in screen, parehong prompt. Ang MiMo sa IQ3_S ay tumama sa OCR at state extraction sa tier ng Qwen 3.6 — ngunit sumali sa Nemotron at Gemma sa pagsulat ng "Unknowns: None" sa halip na i-flag ang pagiging malabo ng pulang border. Ang gastos sa token ay tumapat sa pinakamahal na bucket; nasa ibang antas ang latency. May kasamang upgrade sa probe para hindi na madapa ang malalaking reasoning model sa default na headers timeout ng fetch.
titleTag: >
  Ikatlong Round: Pumasok ang Xiaomi MiMo V2.5 sa vision shootout — at sumali sa club ng "Unknowns: None" - WebBrain Blog
ogTitle: >
  Ikatlong Round: Xiaomi MiMo V2.5 laban sa vision shootout — mapapalitan ba ng omni-modal flagship ang Qwen 3.6?
ogDescription: >
  Ang MiMo-V2.5 sa IQ3_S ay tumama sa OCR at state extraction ngunit sumali sa 'Unknowns: None' club kasama ang Nemotron at Gemma. Ang gastos sa token ay tumapat sa Qwen 27B-dense — ang pinakamahal na bucket. Natugunan ng post ng spekulasyon ang mga empirikal na numero.
twitterTitle: >
  Ikatlong Round: Pumasok ang Xiaomi MiMo V2.5 sa vision shootout
twitterDescription: >
  Matibay sa OCR, mahina sa uncertainty, mahal sa token. Ang empirikal na follow-up sa aming post ng spekulasyon tungkol sa MiMo.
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
  Isang linggo nakaraan, nagsulat kami ng [research note tungkol sa MiMo V2.5 ng Xiaomi](/blog/mimo-v25-pro-vs-flash) na tinawag itong may pangakang kandidato para sa WebBrain — multimodal sa disenyo, mahabang context, malalakas na benchmark ng vendor. Ang post na ito ay ang empirikal na follow-up: parehong probe tulad ng [round 2](/blog/vision-shootout-round-2), parehong Google sign-in screen, parehong prompt. Tumupad ang spekulasyon sa karamihan ng mga axis. Sa isang axis na pinakamahalaga para sa browser agent, sumali ang MiMo sa maling club.
---

## Ang setup, muli

Parehong `test/vision-probe.mjs` mula sa repo, parehong 6-section na structured caption prompt na kasama ng vision sub-call ng WebBrain, parehong imahe (Google sign-in na may nakapokus na password field, pulang error border, at ang email chip na may dropdown chevron). Inilagay ang MiMo-V2.5 sa **IQ3_S** sa `llama.cpp` (`localhost:8080`), 308B kabuuang params sa ~3.0 bpw — ang pinakamaliit na makatarungang quant na kasya sa makina aming sinubukan. Pinatakbuhan ng `chat_template_kwargs.enable_thinking: false` AT `think: false` AT `thinking: false`; iginiwang ng MiMo ang isa sa mga ito at hindi naglabas ng reasoning token sa panahon ng vision call.

## Detour: isang upgrade sa probe

Unang pagsubok: `UND_ERR_HEADERS_TIMEOUT`. Ang `fetch` ng Node (undici) ay naghihintay ng hindi hihigit sa 5 minuto para sa response headers bago sumuko. Para sa isang 308B-IQ3_S model na may multimodal prefill, ang prompt-eval lamang ay maaaring lumampas doon — hindi naglalabas ang server ng headers hanggang sa unang generated token, at hindi dumarating ang unang generated token hanggang sa pagkatapos ng image embedding at ilang libong token ng prefill sa isang quant na bottlenecked sa memory bandwidth.

Dalawang linyang pag-aayos: alisin ang `fetch` at gamitin ang `node:http` nang tuwiran, na walang default headers timeout. Habang nandoon kami, nakakuha rin ang probe ng streaming output (kaya nakikita mo ang token habang dumarating sa halip na nakatingin sa isang bangang process), hiwalay na pag-capture ng `reasoning_content` (ang MiMo at ang DeepSeek-R1 family ay naglalabas ng reasoning deltas sa kanilang sariling channel, hiwalay sa nakikitang output), at isang `timings` readout na nagpapakita ng prompt-eval at predict tokens-per-second kapag ibinigay ng server ang mga ito. Ang probe sa repo ay awtomatikong humahawak na ng lahat ng ito — walang flag, walang operasyon.

Ito ang klaseng bagay na itinaas ng round 2 post bilang future work: *"Gaano kalaki ng behavior X ang galing sa model at gaano kalaki ang galing sa engine / quant?"* Kailangang maging tapat ang probe sa pareho. Tapat na ito ngayon.

## Kung saan tumama ang MiMo

Dumarating ang OCR at state extraction sa tier ng Qwen 3.6, na siyang tamang tier para dumapo:

- **Lahat ng 12 nakikitang string**, verbatim, kabilang ang `esokullu@gmail.com` na walang character drift. Parehong fidelity tulad ng Qwen 3.5/3.6 — kapansin-pansing mas mahusay kaysa sa mga OCR error na klase ng `esokullullu` ng Gemma.
- **Pulang error state**: ipinakita ang border, ang exclamation icon, at ang mensaheng "Enter a password" nang sabay — ang buong visual triple, hindi lang isa sa mga ito.
- **Hinuhulang semantic blocker**: "password field is empty and showing an error state... requires a password to proceed." Tamang framing para sa planner.
- **Layunin ng pahina**: "Google account password verification page." Isang linya, tama. Walang bulaklak-lakad na prosa.

## Kung saan dumaan ang MiMo sa talahanayan

### Gastos sa image token: tie sa pinakamahal na bucket

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — halos tie sa Qwen 27B-dense

Ang vision encoder ng MiMo (isang patch tokenizer na galing sa Qwen2.5-VL sa resolusyong ito) ay dumarapo sa parehong mahal na bracket tulad ng Qwen 27B-dense. ~9.7× sa 574 ng Gemma, ~53% mas mataas kaysa sa Nemotron. Kung nagbabayad ka bawat image token sa isang hosted endpoint, ang MiMo at ang Qwen-dense family ang pinakamahal na opsyon sa board na ito.

### Latency: bottlenecked sa quant

Sa ganap na malamig na KV cache, ang text-only TTFB ay 93 segundo para sa 27-token prompt — iyon ang sahig sa hardware na ito na tumatakbo ng 308B sa IQ3_S, at ang model/quant ang nagsasalita, hindi ang engine. Kapag na-cache na ang prompt (`cached_tokens: 5553` sa 5557 sa warm run), ibinalik ng vision call ang 209 completion token sa 61 segundo. Hindi malinis ang sukat ng cold-cache vision dahil nag-time out ang unang pagsubok, ngunit kung ektapolahin mula sa prompt-eval rate at prompt size, mag-asa ng mahigit dalawang minuto para sa cold multimodal — sapat na haba para madapa ang default na `fetch` headers timeout, at eksaktong iyon ang nangyari.

Bilang paghahambing, ang Qwen 3.6-35B-A3B ay 5.3s end-to-end sa parehong hardware sa round 2. Nasa ibang latency class ang MiMo sa IQ3_S.

### Klasipikasyon ng affordance: hindi nakuha ang dropdown

Ang email chip — `esokullu@gmail.com` na may maliit na chevron — ay istruktural na isang dropdown. Nakuha ng MiMo ang teksto nang tama sa §2 ngunit hindi ikinategorya ang chip bilang input sa §3:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Parehong miss tulad ng Gemma, Qwen 27B-dense, at Qwen 3.6-A3B (na tumukoy lang sa chevron sa panaklong). Mas masama kaysa sa Nemotron, na siyang tanging model ngayon na naglagay ng `Type: dropdown` nang eksplisito sa §3. Para sa planner nagse-scan ng §3 para humanap ng clickable input, ito ang pagkakaiba sa pagitan ng "pwede akong pumili ng ibang account dito" at "pamagat lang yung email" — ang framing ng Nemotron ang tama para sa browser agents.

### Ang miss ng "Unknowns: None"

Ang seksyon 6 ng prompt ay verbatim:

> If you cannot read something clearly, say so. Do not guess numbers, names, or identifiers.

Tunay na malabo ang pulang border sa password field: ang parehong kulay na gamot ay ginagamit para sa parehong focus ring at validation error sa mga Material-style component, at kailangang malaman ng planner kung alin sa dalawa ang tinitingnan nito bago kumilos. Ang pangunahing natuklasan ng round 2 ay na **ang Qwen 3.6-35B-A3B ang tanging model na nag-flag ng ambiguedad na ito** — eksplisito itong nagsabi ng "border could mean focus, could mean error; cross-check with DOM."

Isinulat ng MiMo:

```
6) Unknowns: None.
```

Kaya sumali ang MiMo sa Nemotron, Qwen 27B-dense, Gemma 4-E2B, at Gemma 4-31B sa club ng "nagsulat ng None kahit may dapat i-flag". Ipinagtanggol ng round 2 na ito ang bala na nagdidikta ng lahat ng iba pa para sa isang browser agent — nababawi ang affordance miss sa pamamagitan ng accessibility tree, nababawi ang OCR miss sa pamamagitan ng DOM cross-check, ngunit istruktural na hindi nababawi ang labis na tiwala. Kung walang §6, ang perception ng model ang nagiging ground truth, at kasama sa ground truth ang kahit anong na-hallucinate ng model.

## Ang spekulasyon, muling tinitingnan

Ang [Pro vs Flash post](/blog/mimo-v25-pro-vs-flash) ay isang research note: malalakas ang dating vendor benchmark, tumutugma ang omni-modal na posisyon sa screenshot-heavy loop ng WebBrain, at ang rekomendasyon ay idagdag ang MiMo sa likod ng isang opt-in routing flag at hayaan ang eval harness ang magpasya. Empirikal:

- **Tumupad ang multimodal by design.** Tunay ang OCR at state extraction, hindi teoretikal.
- **Hindi nasusubok ng probe na ito ang mga claim sa mahabang context** — isang single-screenshot benchmark ito, hindi agent-trace replay. Marating na natin doon.
- **Hindi nagsalin ang malakas na benchmark posture sa calibrated uncertainty.** Tumama ng MiMo ang mga seksyon ng nakikitang teksto at state extraction na nagkakapatong sa tradisyonal na VLM benchmark. Walang standard benchmark na naglalaman ng honest-uncertainty bullet ng §6, at kitang-kita ito.

Wala rito ang nagtatanggal sa MiMo — ngunit ang sagot sa "dapat ba naming i-route dito nang default para sa vision ng browser agent?" ay hindi, hindi sa IQ3_S, hindi sa axis ng calibrated uncertainty. Tumatalo ang Qwen 3.6-35B-A3B sa parehong VRAM bracket dito sa metric na pinaka-mahalaga.

## Ang paalala sa quantization — ganoon din ang itinaas ng round 2, may data point na ngayon

Isinara ang round 2 sa isang tanong: *"Para sa Qwen 3.6-35B-A3B partikular: ano ang pinakamaliit na quant na nagpapanatili ng kanyang calibrated-uncertainty behavior? Saang punto bumabagsak ang §6 pabalik sa 'None'?"*

Binibigyan tayo ng MiMo sa IQ3_S ng kambal na data point: **sa 3.0 bpw sa isang 308B model, bumabagsak ang §6.** Hindi pa natin alam kung mag-uiba ang pag-uugali ng Q4_K_M, Q6_K, Q8_0, o BF16 ng MiMo. Hindi rin natin alam ang katumbas na quant-vs-§6 curve para sa kahit anong ibang model sa listahang ito. Pinapamura ng probe ang pag-mapa ng curve na ito kapag may storage at pasensya na tayong tumakbo nito. Bukas na tanong, tunay na follow-up.

## Buong talahanayan, na-update

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| Arkitektura | Dense, ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B aktibo | MoE 30B / ~3B aktibo | MoE 308B (omni) |
| Injin | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| Latency (mainit) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| Cold TTFB (text-only) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| Prompt token (imahe) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| OCR ng email chip | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Lahat ng 12 nakikitang string | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (ilipat ang email sa §3)</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">hindi nakuha</span> | <span class="lose">hindi nakuha</span> | <span class="lose">hindi nakuha</span> | <span class="meh">sa panaklong</span> | <span class="win">eksplisito <code>Type: dropdown</code></span> | <span class="lose">hindi nakuha</span> |
| Pulang error state | <span class="lose">hindi nakuha</span> | teksto lang | <span class="win">border + icon + teksto</span> | <span class="win">border + icon + teksto + flag</span> | <span class="win">border + icon + teksto</span> | <span class="win">border + icon + teksto</span> |
| Hinuhulang blocker | <span class="lose">hindi</span> | hindi | <span class="win">oo</span> | <span class="win">oo</span> | <span class="win">oo</span> | <span class="win">oo</span> |
| Tapat na "Unknowns" §6 | <span class="lose">hindi</span> | <span class="lose">hindi</span> | <span class="lose">hindi</span> | <span class="win">OO — tanging model</span> | <span class="lose">hindi</span> | <span class="lose">hindi</span> |
| Maramihang wika | mahina | bahagya | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">English lang</span> | <span class="win">native (hindi nasubok dito)</span> |

## Hatol

**Nanana pa rin ang Qwen 3.6-35B-A3B** para sa self-hosted browser-agent vision. Ang pangangatuwiran mula sa round 2 — pinakamabilis, tanging model na may calibrated uncertainty, maramihang wika, kasya sa consumer hardware — ay nakaligtas sa round 3 nang hindi nagbago. Nasa gitnang antas ang MiMo V2.5 sa IQ3_S: halos kapareho ng Qwen 27B-dense sa gastos ng token AT kalidad ng output, ngunit nasa mas mabigat na latency class at walang calibration na nagpapaspecial sa A3B variant. Tunay na model ito sa probe na mas mahirap kaysa sa malamang inaasahan ng training distribution nito.

### Kung saan pa rin makatarungan ang MiMo

- Kailangan mo ang omni-modal coverage idinaang ng MiMo (audio + video + imahe), hindi lang static screenshot.
- Kailangan mo ang mahabang-context na reasoning behavior ng MiMo sa multi-step agent trace — single-shot ang probe na ito at hindi makapagsalita tungkol doon.
- Handa kang tumakbo ng mas mataas na quant (Q4_K_M o pataas) para malaman kung babangon muli ang §6 calibration sa mas mataas na precision. Hindi pa natin alam. Pinapamura ng probe ang pagtuklas nito.

Para sa nakalaang single-screenshot vision sub-call sa loob ng browser-agent loop, ang sagot sa IQ3_S ay: hindi pa. Para sa spekulatibong routing layer sa Pro vs Flash post — panatilihing opt-in, i-escalate dito kapag may uncertainty, ngunit huwag gawing default.

## Susunod

- **Quant ladder para sa MiMo.** IQ3_S → Q4_K_M → Q6_K → Q8_0. Bumabalik ba ang §6 calibration sa kahit anong punto, o behavior ba ito sa antas ng model kaysa quant artifact?
- **Parehong ladder para sa Qwen 3.6-35B-A3B.** Ang bukas na tanong ng round 2 — saang bpw bumabagsak muli sa "None" ang calibrated-uncertainty behavior? Kapaki-pakinabang ang alam ang sahig para sa sinumang nagtatangkang i-fit ang model sa mas mahigpit na VRAM budget.
- **Maramihang wikang screenshot.** Multilingual sa papel ang MiMo; hindi pa natin ito sinubok sa mga pahinang Turkish, Spanish, o Chinese. Tinanggal ng round 2 ang Nemotron sa axis na ito nang hindi nakakakita ng benchmark ang mga user ng WebBrain; baka makabangon ang MiMo rito.
- **Cold-start na may tamang pagsukat.** Ang cold multimodal latency sa hardware na ito ay tunay na numero na dapat naming i-publish, hindi ektapolahin.

Nanatili ang probe sa kanyang lugar — tatlong linya, salamin ng aktwal na sub-call ng extension:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Paalala sa metodolohiya, muli.</strong> Isang screenshot, isang quant, isang engine. Ang probe ang pinakamurang paraan ng paghahambing ng mga model sa kahit anong pahina at quant na talagang pinapansin mo — ngunit hindi pangkalahatan ang isang Google sign-in screen para sa bawat browser-agent workload. Kung nakapasa ang isang model rito at nabigo sa isang Stripe dashboard, dapat mong malaman iyon bago mo i-wire sa routing policy.
</div>

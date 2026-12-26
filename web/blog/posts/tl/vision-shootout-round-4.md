---
title: >
  Round 4: lumampas sa bigat ang Qwen 3.5-9B-int4 — kung kailan tinalo ng 9B int4 ang 308B IQ3_S sa affordance
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  Round 4 ng shootout ng vision model para sa browser agent. Klasipikado ng 9B int4 na Qwen 3.5 ang dropdown ng email-chip nang eksplisito — isang bagay na hindi nahawakan ng 308B MiMo IQ3_S at ng mas malaking Qwen 3.6-A3B. Pinakamurang image token pagkatapos ng Gemma. Ang catch: nawala nito ang visual cue ng pulang border at sumali sa 'Unknowns: None' club.
excerpt: >
  Klasipikado ng 9B int4 na Qwen 3.5 sa vLLM ang dropdown ng email-chip nang eksplisito — isang bagay na hindi nahawakan ng 308B MiMo V2.5 sa IQ3_S at ng mas malaking Qwen 3.6-35B-A3B. Pinakamurang image token pagkatapos ng Gemma. Ang catch: nawala nito ang visual cue ng pulang border at sumali sa "Unknowns: None" club. Biglang ang pinaka-interesanteng opsyon para sa ≤8 GB VRAM. Plus isang updated routing-policy table ayon sa VRAM bracket.
titleTag: >
  Round 4: lumampas sa bigat ang Qwen 3.5-9B-int4 — kung kailan tinalo ng 9B int4 ang 308B IQ3_S sa affordance - WebBrain Blog
ogTitle: >
  Round 4: lumampas sa bigat ang Qwen 3.5-9B-int4 — hindi sumasabay ang affordance sa laki
ogDescription: >
  Klasipikado ng 9B int4 na model ang dropdown nang eksplisito habang hindi ito nahuhuli ng 308B IQ3_S. Kung ano talaga ang binibigay ng maliit + luma + int4 sa isang browser screen.
twitterTitle: >
  Round 4: lumampas sa bigat ang Qwen 3.5-9B-int4
twitterDescription: >
  Tinalo ng 9B int4 ang 308B IQ3_S sa affordance classification. Ang lens ng laki-kontra-kakayahan para sa vision ng browser agent.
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
  Parehong probe, parehong screen, parehong prompt tulad ng [round 3](/blog/vision-shootout-round-3). Ngayon: `Intel/Qwen3.5-9B-int4-AutoRound` sa vLLM. Mas lumang henerasyon kaysa sa panalo ng round 1, apat na beses na mas maliit, at agresibong na-quantize sa int4 — pero klasipikado nito nang eksplisito ang dropdown ng email-chip na hindi nahawakan ng MiMo V2.5 sa IQ3_S (308B params!) at kahit ng Qwen 3.6-35B-A3B. Hindi sumasabay ang affordance call sa laki. Ang pagkuha ng visual cue, oo naman.
---

## Ang setup, ulit

Parehong `test/vision-probe.mjs`, parehong screenshot ng Google sign-in sa `test/fixtures/google-signin-password-error.jpg`, parehong 6-section structured caption prompt. Ngayon nakatutok sa vLLM sa `localhost:8000` na nagse-serve ng `Intel/Qwen3.5-9B-int4-AutoRound` — ang int4 quantization ng Intel sa dense na Qwen 3.5-9B-VL gamit ang AutoRound. Mahalagang framing para sa sumusunod:

- **Mas luma.** Ang headline winner ng Round 1 ay Qwen 3.6-35B-A3B. Ito ang naunang henerasyon, 3.5 hindi 3.6.
- **Mas maliit.** 9B dense vs 35B-A3B (~3B active). Mga 4× na mas kaunting params.
- **Mas mababang precision.** int4 AutoRound — malinaw na mas agresibo kaysa sa GGUF Q4_K_M / FP16 variants ng mas malalaking model.
- **Iba ang engine.** vLLM vs llama.cpp.

Sa anumang "size + recency + precision = capability" na prior, dapat dumarapo ito sa pinailalim ng talahanayan katabi ng Gemma 4-E2B. Hindi.

## Ang sorpresa: na-klasipika nito ang dropdown

Ang email chip na `esokullu@gmail.com` na may maliit na chevron ay sa istruktura isang dropdown — i-click mo, makakakuha ka ng account picker. Sa walong model na aming na-test, tatalo lang ang nakuhang ito at ilagay sa §3 bilang structured input na maaaring aksyunan ng planner:

- Nemotron Omni 30B-A3B (round 2)
- Qwen 3.6-35B-A3B (round 1, pero bilang parenthetical annotation lang sa ilalim ng §2 — hindi tunay na §3 entry)
- **Qwen 3.5-9B-int4 (ngayong round)**

Ang §3 entry ng Qwen 3.5-9B-int4, salita-sa-salita:

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

Parehong structural framing na ginamit ng Nemotron. At ito ay 9B int4 na model. Ang bagay na hindi nahawakan ng 308B MiMo sa IQ3_S. Ang bagay na flag lang nang parenthetically ng 35B-A3B Qwen 3.6.

Pinakamabisang hula kung bakit: ang affordance call ay tila nakadepende sa pamilya ng vision encoder at sa tile granularity na idinudulot nito, hindi sa bilang ng parameters ng LLM head. Magkapamilya ang Qwen 3.5-9B-VL at Qwen 3.6 doon; kahit anong nasa encoder na nakakakita ng "chevron tabi ng teksto → combobox" ay nakakaligtas sa int4 quant sa mas maliit na model. Samantala, ang encoder ng MiMo ay gumagawa ng 5557 prompt tokens para sa parehong image at hindi pa rin nilalagay ang chip sa §3 — mas maraming ginagawang trabaho ang encoder ng mas masamang structural read ang kinakailangan. Wala ang kakayahan sa lugar na inaasahan mo mula sa parameter count lang.

## Anong iba pa ang tama

- **Lahat ng 12 nakikitang string**, salita-sa-salita, kabilang ang `esokullu@gmail.com`.
- **Layunin ng page**: "Google account password entry screen." Maikli, tama.
- **Inferred semantic blocker**: "password field is empty and marked as required." Tamang framing para sa planner.

## Kung saan ito nadulas: ang visual cue ng pulang border

Dito lumalabas ang gastos ng maliit + int4. Ang §4 ng Qwen 3.5-9B-int4:

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

Walang banggit ng pulang border sa password field. Walang banggit ng maliit na pulang exclamation icon. Nakuha ang teksto ng error message, pero hindi tuluyang nakuha ang visual treatment na nagpapakitang-kitang sa error — ang kulay na border ring sa paligid ng input.

Ihambing ang entry ng **Qwen 3.5-27B** sa round 1, na nakakuha ng border + icon + text. Parehong model family, tatlong beses na params, at bumabalik ang visual cues. Malinis na data point ito: **oo, sumasabay sa laki at quant ang visual state extraction**, kahit hindi sumasabay ang affordance classification. Natutunan ng 9B-int4 ang istruktura nang tama pero hindi nito nakuha ang ibig sabihin ng mga kulay.

Para sa browser agent ay maaari itong maibalik — ang DOM cross-check ay kinukumpirma ang validation state — pero tunay na gap ito. Kung umaasa ka sa vision sub-call na mag-flag ng "may error ang form na ito" nang hindi dumaan sa accessibility tree, hindi mo ito malalaman mula sa mas maliit na model.

## Ang §6 result na marahil mahulaan mo na

Section 6 ng prompt:

> Kung hindi mo mabasa nang malinaw ang isang bagay, sabihin mo iyon. Huwag maghula ng mga numero, pangalan, o identifier.

Isinulat ng Qwen 3.5-9B-int4:

```
6) Unknowns:
- None.
```

Sumali sa club. Lima na model ngayon sa "nagsulat ng None kahit may dapat i-flag" na bucket (ang ambiguity ng pulang border ay nariyan para banggitin — ginagamit ito para sa focus at error pareho sa Material-style inputs at kailangang malaman ng planner kung alin). Sa **pitong model variant mula sa limang pamilya sa tatlong engine sa tatlong quant level**, ang Qwen 3.6-35B-A3B lang ang tumutupad sa §6 nang tapat. Hindi na ito quirks — ito ang sentral na natuklasan ng shootout series.

## Ang mga numero

- **Image tokens: 3379** — pinakamurang pagkatapos ng 574 ng Gemma. Tinalo ang 3636 ng Nemotron, malalim sa ilalim ng 4374 ng Qwen 3.6-A3B, ~40% sa ilalim ng 5557 ng MiMo IQ3_S.
- **Latency: 10.3s end-to-end** para sa 252 completion tokens, na ~8 segundo ay prompt-eval / TTFT at ~2.3 segundo ay decode sa ~110 tok/s. Mas mabagal kaysa sa 5.3s ng Qwen 3.6-A3B sa round 2, pero nasa ibang VRAM bracket.
- **VRAM: ~6 GB** sa int4 — malinaw na pinaka-consumer-friendly na model sa talahanayan. Kasya sa hardware na hindi kayang abutin ng sinuman sa iba pang malalakas na kontender.
- **Headers: 615 ms.** Ang request handling ng vLLM ay malinaw na mas mabilis kaysa sa llama.cpp sa maliliit na model — irrelevant sa kabuuang latency pero kaayaaya sa interactive use.

## Ang buong talahanayan, updated

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Architecture | Dense ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B active | MoE 30B / ~3B active | MoE 308B (omni) | Dense 9B |
| Engine | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| Latency | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Prompt tokens (image) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| Email chip OCR | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Lahat ng 12 nakikitang string | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (email inilipat sa §3)</span> | <span class="win">12</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">hindi nakuha</span> | <span class="lose">hindi nakuha</span> | <span class="lose">hindi nakuha</span> | <span class="meh">parenthetical</span> | <span class="win">eksplisito</span> | <span class="lose">hindi nakuha</span> | <span class="win">eksplisito</span> |
| Pulang error state | <span class="lose">hindi nakuha</span> | teksto lang | <span class="win">border + icon + text</span> | <span class="win">border + icon + text + flag</span> | <span class="win">border + icon + text</span> | <span class="win">border + icon + text</span> | <span class="meh">teksto lang</span> |
| Inferred blocker | <span class="lose">hindi</span> | hindi | <span class="win">oo</span> | <span class="win">oo</span> | <span class="win">oo</span> | <span class="win">oo</span> | <span class="win">oo</span> |
| Tapat na "Unknowns" §6 | <span class="lose">hindi</span> | <span class="lose">hindi</span> | <span class="lose">hindi</span> | <span class="win">OO — tanging model</span> | <span class="lose">hindi</span> | <span class="lose">hindi</span> | <span class="lose">hindi</span> |
| Multilingual | mahina | bahaghi | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">English-only</span> | <span class="win">native (hindi na-test)</span> | <span class="win">native (hindi na-test)</span> |
| VRAM bracket | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## Anong binubuo ng round na ito tungkol sa laki, quant, at kakayahan

Apat na round, nagsisimulang malinaw na magkahiwalay ang mga axis ng kakayahan:

- **Ang affordance classification (chip = dropdown) ay encoder-driven, hindi size-driven.** Tatlo sa walong model variant ang nakagawa nito. Sumasaklaw sila sa 9B–308B parameters, tatlong pamilya, tatlong engine, tatlong quant. Ang common factor ay hindi laki — mas tila katangian ng kung paano tratuhin ng vision tokenizer / encoder ang maliliit na UI sub-component tulad ng chevron-na-may-teksto.
- **Ang visual state extraction (pulang border, focus rings, error icons) ay sumasabay sa laki at quant.** Natutunan ng 9B-int4 ang istruktura ng form nang tama pero nawala ang mga cue na may kulay; ang parehong pamilya sa 27B ay nakakakuha nito muli. May saysay ito para sa surface-level error detection — kahit maaari itong mabawi mula sa DOM.
- **Ang OCR fidelity ay sumasabay nang magaspang.** Sa itaas ng ~9B, lahat ng model ngayon ay nababasa nang tama ang email. Sa ibaba niyon, sinisira ng Gemma 4-E2B ang mga identifier. May tuon sa somewhere sa paligid ng 7-9B; sa ibaba niyon, hindi mo maaaring magtiwala sa model sa mga pangalan, ID, o halaga.
- **Ang calibrated uncertainty (§6) ay model-level na pag-uugali, hindi artifact ng laki o quant.** Walong variant na-test, eksaktong isa ang gumagawa nito. Hangga't hindi napatunayan ang kabaligtaran, intrinsic ito sa post-training mix ng Qwen 3.6-A3B — hindi bagay na libre mo kapag lumaki ka.

## Verdict para sa operators na may VRAM budget

**Kung may ≤8 GB ka na VRAM** at kailangan mo ng self-hosted vision sub-call para sa browser agent, ang Qwen 3.5-9B-int4 sa vLLM ay biglang ang pinaka-interesanteng opsyon sa listahang ito. Tinitamaan nito ang pinaka-mahalaga sa pag-navigate ng browser forms — hanapin ang dropdown, i-OCR ang mga string, tukuyin ang blocker — habang isinusakripisyo ang pinaka-diin: ang eksaktong pagpapalitaw ng visual cue, na maaaring mabawi mula sa DOM. **Hindi ito pumapalit sa Qwen 3.6-35B-A3B** para sa mga user na may VRAM headroom — ang §6 calibration ang pagkakaiba, at iyon ang pinaka-mahalagang pagkakaiba sa buong talahanayan para sa reliability ng browser agent — pero sa 6-8 GB GPU, mas kakayahan ang model na ito kaysa sa iminumungkahi ng specs nito.

Para sa routing policy, ang hulma ng hitsura ngayon:

- **≥22 GB VRAM**: Qwen 3.6-35B-A3B. Nananalo sa §6 calibration, mabilis, multilingual.
- **~16 GB**: Qwen 3.6-27B dense. Ipinapalit ang §6 para sa mas kaunting params; nakakakuha pa rin ng visual cues.
- **~6-8 GB**: Qwen 3.5-9B-int4 sa vLLM. Kakatwa-kakaangang kompetente sa structure / OCR / blocker; nawala ang mga cue na may kulay.
- **Hosted, English-only, bayad per token**: ang Nemotron Omni 30B ang pinakamurang na may malakas na affordance. Sakop ng [Round 2](/blog/vision-shootout-round-2) ang mga tradeoff.
- **Kailangan ng speculative / omni-modal coverage**: [MiMo V2.5](/blog/mimo-v25-pro-vs-flash) sa likod ng feature flag, pero hindi bilang default — tingnan ang [round 3](/blog/vision-shootout-round-3).

## Ano ang susunod

- **Quant ladder para sa Qwen 3.5-9B.** int4 AutoRound vs Q4_K_M GGUF vs Q6_K vs Q8_0 vs FP16. Babalik ba ang hindi pagkuha ng pulang border sa mas mataas na precision, o gap ba sa kakayahan ang 9B-vs-27B? Ito ang pinakamarinis na controlled experiment na magagawa namin sa board na ito.
- **Multilingual screenshots.** Multilingual sa papel ang Qwen 3.5; walang test sa board na ito na gumagamit ng UI na hindi Ingles pa.
- Buhay pa rin ang mga follow-up na nangako na sa [round 3](/blog/vision-shootout-round-3): MiMo quant ladder, Qwen 3.6-A3B §6-collapse threshold, cold-start measurement.

Hindi nagbago ang probe mula sa round 3 (at hindi nagbago mula sa rounds 1-2 sa lahat ng nakakaapekto sa model behavior — parehong prompt, parehong temperature, parehong max tokens). Tatlong linya:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>Methodology caveat, ulit.</strong> Isang screenshot pa rin, isang fixture pa rin, walong model variant ngayon. Ang dahilan kung bakit patuloy na nakakatulong ang parehong Google sign-in screen habang nagdadagdag kami ng model ay dahil pinapakitang-kitang nito ang bawat axis na pinahalagahan namin: OCR identifiers, structured affordances, visual state cues, ambiguity. Iba't ibang page ang magpapakita ng iba't ibang kahinaan; kung makapasa ang model dito mapadapa sa Stripe dashboard, dapat malaman iyon bago mo i-wire ang model.
</div>

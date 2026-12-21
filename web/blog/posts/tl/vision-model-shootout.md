---
title: >
  Apat na vision model, isang screenshot: alin ang talagang sulit patakbuhin nang lokal para sa isang browser agent?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  Sinubukan namin sa benchmark ang Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B, at Qwen3.6-35B-A3B sa parehong browser screenshot gamit ang eksaktong vision-sub-call prompt ng WebBrain. Ganito itsura ng mga numero at kung bakit binago ng isang model ang aming default recommendation.
excerpt: >
  Ipinasok namin ang parehong Google sign-in page sa Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B, at Qwen3.6-35B-A3B gamit ang eksaktong system prompt na kasama ng vision sub-call ng WebBrain. Ang agwat sa OCR accuracy, latency, at token cost ay mas malawak kaysa inaasahan mo — at tahimik na binago ng isang model ang aming pananaw kung aling architecture ang dapat piliin.
titleTag: >
  Apat na vision model, isang screenshot: alin ang talagang sulit patakbuhin nang lokal para sa isang browser agent? - WebBrain Blog
ogTitle: >
  Apat na vision model, isang screenshot — WebBrain benchmark
ogDescription: >
  Gemma 4-E2B vs Gemma 4-31B vs Qwen3.5-27B vs Qwen3.6-35B-A3B sa parehong browser screenshot, parehong prompt. OCR, latency, at token cost — ang talagang mahalaga para sa browser agent.
twitterTitle: >
  Apat na vision model, isang screenshot — WebBrain benchmark
twitterDescription: >
  Gemma 4 vs Qwen3.5 vs Qwen3.6-A3B sa vision prompt ng isang browser agent.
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
  Ipinasok namin ang parehong Google sign-in page sa apat na open-weight na vision model gamit ang eksaktong system prompt na kasama ng vision sub-call ng WebBrain. Ang agwat sa OCR accuracy, latency, at token cost ay mas malawak kaysa inaasahan mo — at tahimik na binago ng isang model ang aming pananaw kung aling architecture ang dapat piliin.
---

## Bakit ito mahalaga (at ang talagang sinusukat namin)

Tumatakbo nang buo sa loob ng browser mo ang WebBrain at sumusuporta ng *split-provider* na vision setup: ang mabilis mong planner (GPT-4o-mini, Sonnet, lokal na Qwen, kahit ano) ang humahawak ng mga tool call, at hiwalay na vision model ang bumabasa ng mga screenshot sa maiigting na istrukturadong text na isinasauli sa context ng planner. Mas mura ito, mas mababang latency, at — mahalaga — pinapayagan kitang patakbuhin ang vision nang lokal sa sarili mong hardware habang panatilihin ang planner sa mas matalinong cloud model.

Pero gumagana lang ito kung talagang *nakikita* ng vision model ang page. Para sa browser agent, ibig sabihin nitong tatlong bagay, sa sunod-sunod na kahalagahan:

1. **Verbatim OCR** — kayang bang sitahin nang eksakto ang text ng button/link? Dahil `click({text: "Next"})` ay tumutugon lang kung ang caption ay nagsabing "Next", hindi "next step" o "continue button".
2. **Mga signal ng estado** — kayang bang makita ang pulang border, disabled na button, error text, modal, CAPTCHA?
3. **Naka-calibrate na uncertainty** — kung hindi niya mabasa nang malinaw ang isang bagay, sinasabi bang niya iyon, o hinahallucinate niya?

Hinihiling ng system prompt ng aming vision sub-call ang isang 6-section na istrukturadong caption na sakop ang eksaktong mga alalahaning ito. Gumawa kami ng maliit na CLI probe (`test/vision-probe.mjs` sa repo) na nagpapadala ng parehong prompt + parehong image + parehong parameters na ginagamit ng extension, kaya mapaghambing mo ang mga model nang mantap sa sarili mong mga screenshot.

<div class="callout">
<strong>Ang test image.</strong> Ang password-entry screen ng Google para sa isang tunay na Gmail account, na iwanang walang laman ang password field — kaya ipinapakita ng page ang pulang error border, isang icon, ang mensahe <em>"Enter a password"</em>, at ang "Try another way" link. Ito ay isang makatotohanan, makapal sa impormasyong screen: 12 magkakaibang nakikitang string, isang focused input, isang checkbox, isang error state, at isang maliit na email chip na may dropdown affordance. Madaling gumawa ng caption para dito, mahirap gumawa ng caption na hindi bumabalewala o humahallucinate.
</div>

## Ang apat na kalaban

- **Gemma 4-E2B-It** — ang 2B-effective-parameter model ng Google, ang pinakamaliit na makatwirang vision option.
- **Gemma 4-31B-It** — parehong pamilya, dense 31B parameters, mataas na throughput quant.
- **Qwen3.5-27B** — ang dense 27B multimodal ng Alibaba.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts: 35B total, ~3B na aktibo bawat token.

Lahat ng apat ay sineserve nang lokal sa pamamagitan ng llama.cpp, parehong endpoint, parehong quantization family. Eksaktong parehong prompt, parehong temperature (0), parehong max_tokens (800), parehong `chat_template_kwargs.enable_thinking: false`.

## Mga resulta

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| Latency | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| Completion tokens | 187 | 183 | 262 | 311 |
| Prompt tokens (image) | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| Email chip OCR | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">tama</span> | <span class="win">tama</span> |
| Lahat ng 12 nakikitang string | <span class="lose">5 sa 12</span> | <span class="win">12 sa 12</span> | <span class="win">12 sa 12</span> | <span class="win">12 sa 12</span> |
| Naipakitang pulang error state | <span class="lose">hindi</span> | text lang | text + icon | <span class="win">border + icon + text</span> |
| Nag-infer ng semantic blocker | hindi | hindi | oo (1) | <span class="win">oo (2)</span> |
| Matapat na Unknowns section | hindi | hindi | hindi | <span class="win">oo</span> |

## Ang ibig sabihin ng mga numero

### Hindi vision model pangtrabaho ang Gemma 4-E2B

Mabilis ito — 1.5 segundo — at mura — 574 prompt tokens bawat image — pero hinahallucinate nito ang email (`emreillu@gmail.com` sa halip na `esokullu@gmail.com`), iniimbento nito ang walang umiiral na "I agree" button, pinapalampas nito ang karamihan ng nakikitang text, at tinatawag nitong "modal dialog" ang full-page login. Hindi kakulangan sa OCR ang mga iyon; mga pagkabigong naglason sa planner ang mga iyon. Ang browser agent na binigyan ng caption na ito ay mag-iisip tungkol sa screen na wala.

### Magamit ang Gemma 4-31B pero may makitid na kahinaan

Naitala ang lahat ng 12 string, tamang nakilala ang field at error, walang imbinentong label. Pero patuloy itong minali ang pagbasa ng email chip — minsan bilang `ecookullu@gmail.com`, minsan bilang `esokullullu@gmail.com`. Iba-ibang pagkakamali, iisang istruktural na problema: ang maliit na font ng chip kasama ang katabing avatar bubble at ang dropdown arrow ay mukhang naglilito sa OCR pass, at hindi tinatagnan ng model ang uncertainty sa seksyon 6. Para sa karamihan ng action tasks (pag-click ng buttons, pag-type sa fields) ay okay ito, dahil ang DOM-based na `verify_form` pa rin ang ground truth. Pero kung babasahin ng planner ang caption na iyon pabalik sa'yo (*"Na-sign in kita bilang ecookullu@gmail.com"*) o gagamitin ito para i-cross-check ang field na kakatypo lang niya, may tahimik na corruption ka. Presyo ng pagpasok: 574 image tokens lang at wala pang 5 segundo.

### Matibay ang Qwen3.5-27B pero tinalo ng sarili nitong kahalili

Tamang email, 12 sa 12 string, tamang pag-breakdown ng error, kahit na-infer nitong malamang na mabigo ang *Next* button sa pag-submit. Ang tradeoff: 4374 image tokens (7.6× kaysa sa Gemma dahil sa tile resolution ng vision encoder ng Qwen) at 7.9 segundo ng latency. Magandang kalidad, pero makikita sa saglit kung bakit malamang na gusto mo ang A3B.

### Ang Qwen3.6-35B-A3B ang tahimik na panalo

Ito ang model na nagbago ng aming isip. Ang MoE architecture (35B total parameters, ~3B na aktibo bawat token) ay naghahatid ng:

- **Mas mabilis kaysa dense 27B** — 5.3s vs 7.9s — dahil ang forward pass ay dumadaan lang sa mga aktibong expert.
- **Mas magandang kalidad ng caption kaysa dense 27B**, hindi mas mababa. Ito ang *tanging* model sa shootout na ito na: napansin ang dropdown-arrow affordance sa email chip, inilarawan ang ambiguity ng pulang border sa pagitan ng "focused ang field" at "may error ang field" sa halip na bumaba sa isang interpretasyon, at talagang ginamit ang seksyon 6 (*Unknowns*) nang ayon sa hinihiling ng prompt namin — para tumagnan ng mga bagay na hindi niya ma-verify mula sa pixels lamang — sa halip na mag-confabulate at mangangakong "None".
- **Parehong prompt-token cost gaya ng dense 27B** (4374 image tokens), dahil nangyayari ang vision encoding bago ang language stack.

Mas mahalaga ang ikatlong punto kaysa sa dating nito. Ang "tapat na uncertainty" ang bullet sa aming vision prompt na pinakakaunting ginagalang sa lahat ng model na aming nasubukan. Ang makakuha ng caption na nagsasabing *"Whether the password field is currently focused (visually indicated by red border, but not confirmed via DOM)"* ay eksakto ang gusto ng planner — kaya na niya nang magdesisyong basahin muli ang DOM sa halip na kumilos sa maling persepsyon. Ang lahat ng ibang model ay pinabayaan ang seksyon 6 o nagsulat ng "None" kahit may nakikitang dahilan upang hindi sigurado.

## Ang aral ng MoE para sa lokal na vision

Kung hinahati mo ang mga vision model sa dense parameter count — "mas maliit ang 27B kaysa 35B, kaya mas mura patakbuhin" — paalala ang shootout na ito na binabaliw ng MoE ang heuristic na iyon. Sa halos parehong VRAM (ang 4-bit quants ng parehong pamilya ay nasa 18–22 GB na saklaw para sa pareho), mas mataas ang A3B kaysa dense 27B sa *lahat* ng axis: latency, kalidad ng caption, at naka-calibrate na uncertainty. Binabayaran mo ang 35B ng parameters sa load time at nakakakuha ng latency na kasing-halaga ng ~3B bawat token sa inference.

Madalas pumutok ang mga screenshot ng browser-agent — isang beses pagkatapos ng bawat state-changing tool call sa `state_change` mode ng WebBrain — kaya mabilis na nag-iipon ang latency bawat image. Limang segundo bawat auto-screenshot vs walo ay makahulugang pagkakaiba sa UX sa loob ng isang 10-step na task.

## Ang binago nito sa WebBrain

Wala sa code, pero may binago sa recommended configuration. Kung iseset-up mo ang dedikadong vision model sa **Settings → Models → Vision**:

- **Kung may sapat kang VRAM (~20 GB para sa decent quant):** ang Qwen3.6-35B-A3B ang bagong default recommendation.
- **Kung limitingado ka sa VRAM o sensitibo sa latency:** kaakit-akit ang Gemma 4-31B sa 574 prompt tokens bawat image, pero malamang na gusto mong ipikit ang wording ng seksyon 6 ng prompt — itaas ito mula sa *"say so"* tungo sa eksplisitong "kung ang anumang text ay username, email, halagang dollar, petsa, o ID at kahit kaunting hindi ka sigurado sa isang karakter, itala ito sa Unknowns nang verbatim at ilagay sa labas ng seksyon 2" — para ang failure mode nito sa identifier-OCR ay magtagnan mismo sa halip na mag-confabulate.
- **Huwag gamitin ang Qwen3.5-27B maliban kung hindi mo kayang patakbuhin ang A3B.** Parehong gastos, mas mababang kalidad, mas mabagal.
- **Hindi seryosong option ang Gemma 4-E2B** para sa trabahong ito. Gamitin ito para sa speculative decoding, hindi para sa pag-unawa ng page.

## Pag-reproduce nito

Ang probe ay `test/vision-probe.mjs` sa repo. Ipinapadala nito ang parehong system prompt, user text, at parameters na ginagamit ng extension, sa kahit anong OpenAI-compatible endpoint:

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Ituturo mo ito sa sarili mong mga screenshot. Kung ang caption ay nagpaphrase ng button text, nag-iimbento ng mga label, o nagsulat ng "Unknowns: None" para sa isang image na puno ng maliit na typography, ay ni-reproduce mo nang eksakto ang mangyayari sa planner. Iyon ang test.

<div class="callout">
<strong>Babala.</strong> Ang isang screenshot ay isang data point. Ang kahinaan sa email-OCR ng Gemma ay baka reading-glyph-specific (may maliit na halos-italic na type ang chip at may avatar bubble na pumapikit dito). Ang ibang kahinaan ay lalabas sa ibang screen. Ang metodolohiya — parehong prompt, parehong params, parehong image — iyon ang naipapasa. Patakbuhin ito laban sa mga page na <em>totoo</em> mong gusto na hawakin ng agent bago mong ik commitment ang isang model.
</div>

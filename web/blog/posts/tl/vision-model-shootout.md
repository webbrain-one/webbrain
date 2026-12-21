---
title: >
  Apat na vision model, isang screenshot: alin ang talagang sulit patakbuhin nang lokal para sa isang browser agent?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  Sinukat namin ang Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B, at Qwen3.6-35B-A3B sa parehong browser screenshot gamit ang eksaktong vision-sub-call prompt ng WebBrain. Ganito itsura ng mga numero at kung bakit isang model ang nagbago ng aming default recommendation.
excerpt: >
  Ipinakpak namin ang parehong Google sign-in page sa Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B, at Qwen3.6-35B-A3B gamit ang eksaktong system prompt na kasama ng vision sub-call ng WebBrain. Ang lawak ng pagkakaiba sa OCR accuracy, latency, at token cost ay mas malawak kaysa inaasahan mo — at isang model ang tahimik na nagbago ng aming isip tungkol sa architecture na hihingin.
titleTag: >
  Apat na vision model, isang screenshot - WebBrain Blog
ogTitle: >
  Apat na vision model, isang screenshot — benchmark ng WebBrain
ogDescription: >
  Gemma 4-E2B vs Gemma 4-31B vs Qwen3.5-27B vs Qwen3.6-35B-A3B sa parehong browser screenshot, parehong prompt. OCR, latency, at token cost — ang talagang mahalaga para sa isang browser agent.
twitterTitle: >
  Apat na vision model, isang screenshot — benchmark ng WebBrain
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
  Ipinakpak namin ang parehong Google sign-in page sa apat na open-weight vision model gamit ang eksaktong system prompt na kasama ng vision sub-call ng WebBrain. Ang lawak ng pagkakaiba sa OCR accuracy, latency, at token cost ay mas malawak kaysa inaasahan mo — at isang model ang tahimik na nagbago ng aming isip tungkol sa architecture na hihingin.
---

## Bakit ito mahalaga (at ano ang talaga naming sinusukat)

Tumatakbo ang WebBrain nang buo sa loob ng browser mo at sumusuporta sa isang *split-provider* na vision setup: ang mabilis mong planner (GPT-4o-mini, Sonnet, isang lokal na Qwen, kahit ano) ang humahawak ng mga tool call, at isang hiwalay na vision model ang bumabasa ng mga screenshot sa maiikseng istrukturadong text na isinasaksak pabalik sa context ng planner. Mas mura iyon, mas mababang latency, at — mahalaga — pinapayagan kitang patakbuhin ang vision nang lokal sa sarili mong hardware habang pinapanatili ang planner sa mas matalinong cloud model.

Ngunit gumagana lang ito kung talagang *nakakakita* ang vision model ng page. Para sa isang browser agent, ibig sabihin nito ng tatlong bagay, sa sunod-sunod na kahalagahan:

1. **Verbatim OCR** — kaya bang kutahin nito ang text ng button/link nang eksakto? Dahil `click({text: "Next"})` ay tumutugon lang kung ang caption ay sinabing "Next", hindi "next step" o "continue button".
2. **Mga signal ng estado** — kaya bang mahalin nito ang mga pulang border, naka-disable na button, text ng error, modal, CAPTCHA?
3. **Naka-calibrate na uncertainty** — kung hindi niya mabasa nang malinaw ang isang bagay, sinabi ba niyon, o nag-hhallucinate?

Ang system prompt ng aming vision sub-call ay humihingi ng isang 6-section na istrukturadong caption na sakop ang eksaktong mga alalahaning ito. Gumawa kami ng isang maliliit na CLI probe (`test/vision-probe.mjs` sa repo) na nagpapadala ng parehong prompt + parehong image + parehong parameter na ginagamit ng extension, kaya mapaghambing mo ang mga model nang mantap sa sarili mong mga screenshot.

<div class="callout">
<strong>Ang test image.</strong> Ang password-entry screen ng Google para sa isang tunay na Gmail account, na iniwang walang laman ang password field — kaya ipinapakita ng page ang pulang error border, isang icon, ang mensahe <em>"Enter a password"</em>, at ang "Try another way" link. Ito ay isang makatotohanan, makapal sa impormasyon na screen: 12 magkakaibang nakikitang string, isang focused input, isang checkbox, isang error state, at isang maliit na email chip na may dropdown affordance. Madaling gumawa ng caption para dito, mahirap gumawa ng hindi lumaktaw o nag-hhallucinate.
</div>

## Ang apat na kalaban

- **Gemma 4-E2B-It** — ang 2B-effective-parameter na model ng Google, ang pinakamaliit na katanggap-tanggap na vision option.
- **Gemma 4-31B-It** — parehong pamilya, dense 31B parameters, high-throughput quant.
- **Qwen3.5-27B** — ang dense 27B multimodal ng Alibaba.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts: 35B kabuuan, ~3B na-activate bawat token.

Lahat ng apat ay inihaluan nang lokal sa pamamagitan ng llama.cpp, parehong endpoint, parehong quantization family. Eksaktong parehong prompt, parehong temperature (0), parehong max_tokens (800), parehong `chat_template_kwargs.enable_thinking: false`.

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

### Hindi vision model ang Gemma 4-E2B para sa trabahong ito

Mabilis ito — 1.5 segundo — at mura — 574 prompt tokens bawat imahe — ngunit ina-hallucinate nito ang email (`emreillu@gmail.com` sa halip na `esokullu@gmail.com`), binubuo nito ang isang hindi umiiral na "I agree" button, nalalampasan nito ang karamihan sa nakikitang text, at tinatawag nito ang buong-page na login bilang isang "modal dialog". Hindi iyon mga kakulangan sa OCR; iyon ay mga pagkabigo na naglulason sa planner. Ang isang browser agent na pinakpakan ng caption na ito ay mag-iisip tungkol sa isang screen na hindi umiiral.

### Magamit ang Gemma 4-31B ngunit may makitid na kahinaan

Nabuo ang lahat ng 12 string, tama ang pagkakakilanlan ng field at error, walang gawa-gawang label. Ngunit patuloy itong mali ang pagbabasa ng email chip — minsan bilang `ecookullu@gmail.com`, minsan bilang `esokullullu@gmail.com`. Iba-ibang pagkakamali, parehong istruktural na isyu: ang maliit na font ng chip kasama ang katabing avatar bubble kasama ang dropdown arrow ay mukhang naglilito sa OCR pass, at hindi tinutukoy ng model ang uncertainty sa seksyon 6. Para sa karamihan ng mga action task (pag-click ng button, pag-type sa field) ay okay ito, dahil ang DOM-based na `verify_form` ang ground truth naman. Ngunit kung binabasa ng planner ang caption na iyon pabalik sa iyo (*"Nag-sign in kita bilang ecookullu@gmail.com"*) o ginagamit ito para i-cross-check ang isang field na kakatangi lang niya, mayroon kang tahimik na corruption problem. Presyo ng pagpasok: 574 image tokens lang at wala pang 5 segundo.

### Matibay ang Qwen3.5-27B ngunit nadadaig ng sarili nitong kahalili

Tamang email, 12 sa 12 string, tamang pagkakabahagi ng error, kahit na-infer na malamang mag-fail ang pagsusumite ng *Next* button. Ang tradeoff: 4374 image tokens (7.6× sa rate ng Gemma dahil sa tile resolution ng vision encoder ng Qwen) at 7.9 segundo ng latency. Magandang kalidad, ngunit makikita natin sa isang iglap kung bakit malamang gusto mo ang A3B sa halip.

### Ang Qwen3.6-35B-A3B ang tahimik na pananalo

Ito ang model na nagbago ng aming isip. Iniaabot ng MoE architecture (35B kabuuang parameters, ~3B na-activate bawat token) ang:

- **Mas mabilis kaysa sa dense 27B** — 5.3s vs 7.9s — dahil ang forward pass ay humahawak lang sa mga aktibong expert.
- **Mas magandang kalidad ng caption kaysa sa dense 27B**, hindi mas masama. Ito ang *tanging* model sa shootout na ito na: napansin ang dropdown-arrow affordance sa email chip, inilarawan ang pangangamba ng pulang border sa pagitan ng "naka-focus ang field" at "naka-error ang field" sa halip na mag-commit sa isang pagbabasa, talagang ginamit ang seksyon 6 (*Unknowns*) sa paraang hinihingi ng prompt namin — para itukoy ang mga bagay na hindi niya ma-verify mula sa pixels lang — sa halip na mag-confabulate at idineklara ang "None".
- **Parehong prompt-token cost tulad ng dense 27B** (4374 image tokens), dahil ang vision encoding ay nangyayari bago ang language stack.

Mas mahalaga ang ikatlong puntong iyon kaysa sa tunog nito. Ang "matapat na uncertainty" ang bullet sa aming vision prompt na pinakakaayon sa lahat ng model na aming sinubukan. Ang pagkuha ng caption na nagsasabing *"Kung ang password field ay kasalukuyang naka-focus (biswal na ipinapakita ng pulang border, ngunit hindi nakumpirma sa DOM)"* ay eksakto ang gusto ng planner — maaari na itong magdesisyon na muling basahin ang DOM sa halip na kumilos sa maling pagpapakahulugan. Ang bawat ibang model ay either binalewala ang seksyon 6 o nagsulat ng "None" kahit may nakikitang dahilan para hindi sigurado.

## Ang aral ng MoE para sa lokal na vision

Kung pinipili mo ang mga vision model sa dense parameter count — "mas maliit ang 27B kaysa 35B, kaya mas mura patakbuhin" — ang shootout na ito ay paalala na binabaliw ng MoE ang heuristic na iyon. Para sa halos parehong VRAM (ang mga 4-bit quant ng parehong pamilya ay dumudulog sa 18–22 GB range para sa pareho), ang A3B variant ay lumalampas sa dense 27B sa *lahat* ng axis: latency, kalidad ng caption, at naka-calibrate na uncertainty. Binabayaran mo ang 35B ng parameters sa load time at nakakakuha ng latency na kasinghalaga ng ~3B bawat token sa inference.

Madalas pumutok ang mga screenshot ng browser-agent — isang beses pagkatapos ng bawat state-changing tool call sa `state_change` mode ng WebBrain — kaya mabilis na nag-o-compound ang latency bawat imahe. Ang limang segundo bawat auto-screenshot vs walo ay makahulugang pagkakaiba sa UX sa isang 10-step na task.

## Ang binabago nito sa WebBrain

Wala sa code, ngunit mayroon sa inirerekomendang configuration. Kung iset-up mo ang dedikadong vision model sa **Settings → Models → Vision**:

- **Kung mayroon kang VRAM (~20 GB para sa decent quant):** ang Qwen3.6-35B-A3B ang bagong default recommendation.
- **Kung limitado ka sa VRAM o sensitibo sa latency:** ang Gemma 4-31B sa 574 prompt tokens bawat imahe ay kaakit-akit, ngunit malamang gusto mong ipikit ang wording ng seksyon 6 ng prompt — itaas ang *"say so"* tungo sa eksplisitong "kung ang anumang text ay username, email, halagang dolyar, petsa, o ID at kaunti ka lang mangamba sa isang karakter, ilista ito sa Unknowns nang verbatim at iwan ito sa labas ng seksyon 2" — para ang failure mode ng identifier-OCR nito ay mag-flag sa sarili nito sa halip na mag-confabulate.
- **Huwag gamitin ang Qwen3.5-27B maliban kung hindi mo magagamit ang A3B.** Parehong gastos, mas masamang kalidad, mas mabagal.
- **Hindi seryosong option ang Gemma 4-E2B** para sa trabahong ito. Gamitin ito para sa speculative decoding, hindi para sa pag-unawa ng page.

## Pag-reproduce nito

Ang probe ay `test/vision-probe.mjs` sa repo. Ipinapadala nito ang parehong system prompt, user text, at parameter na ginagamit ng extension, laban sa kahit anong OpenAI-compatible endpoint:

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Ituro mo ito sa sarili mong mga screenshot. Kung ang caption ay nagpapaarap ng text ng button, bumubuo ng mga label, o nagsulat ng "Unknowns: None" para sa isang imahe na puno ng maliit na typography, ay nag-reproduce ka na ng eksakto ang magiging gamit ng planner. Iyon ang test.

<div class="callout">
<strong>Babala.</strong> Ang isang screenshot ay isang data point. Ang kahinaan sa email-OCR ng Gemma ay baka reading-glyph-specific (may maliit na halos-italic na type ang chip at isang avatar bubble na pumapalibot dito). Ang ibang kahinaan ay lalabas sa ibang screen. Ang metodolohiya — parehong prompt, parehong params, parehong imahe — ang naipapasa. Patakbuhin mo ito laban sa mga page na <em>mo</em> talagang gusto na hawakin ng agent bago mag-commit sa isang model.
</div>

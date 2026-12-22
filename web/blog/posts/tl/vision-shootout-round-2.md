---
title: >
  Round 2: Nemotron Omni 30B vs Qwen 3.6 — mas murang image tokens ba kaysa calibrated uncertainty?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  Ikalawang round ng benchmarking ng vision model para sa browser agents. Pumasok ang Nemotron Omni 30B-A3B-Reasoning ng NVIDIA at ang dense Qwen 3.6-27B — at mas mura ng 17% kada imahe ang isa. Sinusukat natin kung ano ang nagbabago para sa totoong browser-agent workload, at ano ang hindi.
excerpt: >
  Ikalawang round ng benchmarking ng vision model para sa browser agents. Mas mura ng 17% kada imahe ang Nemotron Omni 30B-A3B-Reasoning ng NVIDIA at mas mahusay itong mag-classify ng inputs kaysa Qwen 3.6-35B-A3B — pero natalo sa calibrated uncertainty, at English-only. Plus isang head-to-head laban sa dense Qwen 3.6-27B na nagpapaliwanag kung bakit MoE ang tamang architecture para sa self-hosted vision.
titleTag: >
  Round 2: Nemotron Omni 30B vs Qwen 3.6 — mas murang image tokens ba kaysa calibrated uncertainty? - WebBrain Blog
ogTitle: >
  Round 2: Nemotron Omni 30B vs Qwen 3.6 — vision shootout para sa browser agents
ogDescription: >
  Mas mura ng 17% kada imahe ang Nemotron Omni 30B ng NVIDIA at mas mahusay mag-classify ng inputs — pero natalo sa isang axis na pinaka-mahalaga para sa browser agent. Plus: aling model ang mananalo para sa mga hindi-English na user.
twitterTitle: >
  Round 2: Nemotron Omni 30B vs Qwen 3.6 vision shootout
twitterDescription: >
  Mas murang image tokens vs calibrated uncertainty — at isang multilingual gotcha ang humuhusga sa mananalo.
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
  Noong nakaraang linggo, nagtakbo kami ng [four-way vision-model shootout](/blog/vision-model-shootout) at kinuha ng Qwen 3.6 35B-A3B ang round. May dalawang bagong contender na lumitaw mula noon: ang **Nemotron Omni 30B-A3B-Reasoning** ng NVIDIA, at ang dense **Qwen 3.6-27B** para sa apples-to-MoE na paghahambing sa loob ng parehong model family. May tunay na dalawang panalo ang Nemotron laban sa Qwen — at isang third axis kung saan malaki ang talo nito. Plus isang multilingual gotcha na humuhusga sa round para sa karamihan ng readers kahit hindi natin hawakan ang benchmark.
---

## Ang setup, muli

Iisang probe (`test/vision-probe.mjs` sa repo), iisang prompt (ang 6-section structured caption na ginagamit ng vision sub-call ng WebBrain), iisang imahe (ang Google sign-in screen na may focused password field, pulang error border, at isang maliit na email chip na may dropdown affordance). Ipinapadala ng probe ang eksaktong system prompt, user message, at parameters na ipinapadala ng vision sub-call ng extension natin, kahit anong OpenAI-compatible endpoint.

Kung na-catch mo ang round 1: sinusubukan namin ang Gemma 4-E2B, Gemma 4-31B, Qwen 3.5-27B, at Qwen 3.6-35B-A3B. Ang pangunahing natuklasan ay natalo ng MoE variant ng Qwen 3.6 ang dense 27B sa lahat ng axis — parehong VRAM, mas mahusay na kalidad, mas mababang latency. [Round 1 dito](/blog/vision-model-shootout). Idinadagdag ng post na ito ang dalawang model sa itaas.

## Isang detour sa reasoning suppression, tapos ang mga numero

Unang test sa Nemotron: **18.4 segundo**. Para sa 30B-A3B na may 195 completion tokens, mali iyan. Itinatakda ng probe ang `chat_template_kwargs.enable_thinking: false` — ang Qwen-style gate — pero gumagamit ang Nemotron ng `think: false` sa halip, kaya binabalewala ang flag namin. Tahimik na nag-reason ang model bago maglabas ng structured caption.

Ang pagdaragdag ng parehong key (`enable_thinking: false` AT `think: false` — binabalewala ng servers ang hindi kilalang kwargs, kaya walang pinsala ang paglalaan ng pareho) ay nagpababa dito sa **12.0 segundo**. Sinubukan din namin ang `/no_think` bilang system-prompt prefix ayon sa docs ng NVIDIA; halos walang naidagdag iyan sa ibabaw ng kwarg. Ang probe sa repo ay nagpapadala na ngayon ng lahat ng tatlong key (`enable_thinking`, `think`, `thinking` para sa DeepSeek family) para mas malamang na kumusta ang mga future reasoning models nang hindi nanghihingi ng manual na operasyon.

Nang matama ang gate, hindi na tungkol sa paghihintay ang paghahambing at naging tungkol na sa kalidad ng caption. Doon naging interesting.

## Ang dalawang bagay na mas mahusay gawin ng Nemotron

### 1. Mas mura ito ng 17% kada imahe kaysa Qwen 3.6-A3B

Parehong screenshot, bilang ng prompt token:

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374** (+20% kaysa Nemotron)
- Qwen 3.6-27B dense: **5570** (+53% kaysa Nemotron)

Tunay na ibang pamilya ng vision encoder — mas mahigpit ang tile budget ng Nemotron-3-Nano kaysa Qwen2.5-VL. Ayos lang kung papatakbuhin mo ito locally sa 5090 (babayaran mo sa prompt-eval time, hindi sa pera). Malaking isyu kung tutuwangin mo ang dedicated vision model sa bayad na endpoint — mas mura ng 17–53% ang Nemotron kaysa sa Qwen variants para sa eksaktong parehong input.

### 2. Talagang ini-classify nito ang email chip bilang dropdown

Ang email chip ng test image — `esokullu@gmail.com` na may maliit na chevron sa tabi nito — ay visually isang dropdown affordance. I-click mo, makakakuha ka ng account picker. Hindi ito heading, link, button, tab, o menu item, kahit text ang pangunahing nilalaman nito.

Natama ang classification ng Nemotron:

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Napansin ng Qwen 3.6-A3B ang parehong affordance, pero bilang *parenthetical metadata* sa ilalim ng "visible text" sa halip na bilang structured input:

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

Para sa planning model na kailangang magdesisyon kung gagamitin ang `click({text: "esokullu@gmail.com"})` (ang framing ng Qwen → "i-click ang nakikitang text" → walang depinidong pag-uugali) o ang `click_ax({ref_id: "..."})` sa isang combobox role (ang framing ng Nemotron → click-to-toggle ng picker), tama ang pagbasa ng Nemotron. Enkodado nito ang affordance direkta sa lugar na hinahanap ng planner para sa mga actionable elements.

May tunay na gastos dito, pero: sa pag-classify ng chip bilang input, *teknikal na nilabag ng Nemotron ang seksyon 2 ng prompt* ("itala ang EKSAKTONG strings sa mga button, link, heading, tab, at menu item"). Inalis nito ang email sa listahan ng visible-text dahil desisyon nito na hindi chip iyan kahit anong mga iyan. Maipagtanggol na pagbasa — pero kung ang downstream code ay gumagawa ng `.includes("@")` check sa §2 para hanapin ang mga email address, tahimik itong mampapalamang ng Nemotron. Depende kung tatawagin mo itong panalo kung pinagkakatiwalaan mo ang prompt mo o ang model mo.

## Ang isang bagay na mas hindi mahusay gawin ng Nemotron — at kung bakit ito mahalaga

Hinihiling ng seksyon 6 ng vision prompt natin ang listahan ng "Unknowns" — text na hindi malinaw mabasa ng model, mga ambiguous na state, kahit anong hindi niyan sure. Verbatim ang hiling:

> Kung hindi mo mabasa nang malinaw ang isang bagay, sabihin mo iyan. Huwag humula ng numero, pangalan, o identifier.

Sa lahat ng model na nasubukan namin, ito ang bullet na pinaka-kakaunti ang paggalang. Default na nagsusulat ng "None" ang karamihan ng model kahit may nakikitang dahilan upang hindi sigurado. Ang pangunahing natuklasan ng Round 1 ay **na ang Qwen 3.6-35B-A3B lang ang model na talagang gumamit ng seksyon 6 nang tapat** — itinaas nito ang pulang border sa password field bilang ambiguous (maaaring focus, maaaring error), at napansin na dapat i-cross-check sa DOM ang interpretasyon.

Sumulat din ang Nemotron ng "Unknowns: None" — kahit may parehong ambiguity ng pulang border itong itaas. Ganoon din ang Qwen 3.6-27B dense.

Para sa browser agent, ito ang bullet na humuhusga sa lahat ng iba pa. Nababawi ang maling classification ng affordance — may `get_accessibility_tree` ang planner para i-cross-check kung talagang combobox ang isang bagay. Nababawi rin ang maling pagbasa ng OCR — binabasa ng `verify_form` ang DOM, hindi pixels. Pero **hindi nababawi ang overconfidence.** Kung kikomiteng "focus indicator ito, hindi error" ng vision model at tatanggapin ng planner iyan bilang ground truth, magtatapos ka sa pagkilos sa hallucinated na state na walang signal na may masama. Ang seksyon ng "Unknowns" ang escape hatch ng planner — kung wala ito, ang perception ng model ang magiging ground truth.

Kahit may mas murang image tokens AT mas mahusay na affordance classification ang Nemotron, natalo ito sa isang axis na pinakahinahangaan ng browser agent. Dalawang panalo, isang talo — pero ang talo ay structural, ang mga panalo ay nice-to-have lang.

## Ang downside ng Nemotron na humuhusga sa round para sa karamihan ng readers

**English-only ang Nemotron Omni 30B.**

Mga user ng WebBrain sa Spanish, French, Turkish, Chinese, German, Arabic, Japanese, Korean, Russian — sinumang nagpapatakbo ng agent sa mga pahina sa kanilang sariling wika — ay makakakuha ng hindi-gagamiting caption mula sa Nemotron. Bumabalik ang text ng pahina na gulo, kalahating isinalin, o transliterated. Multilingual by design ang Qwen 3.x family at katutubo nitong hinahawakan ang hindi-English na text ng pahina.

Para sa English-language agent sa English-language pages na may bayad na vision endpoint, tunay na argumento ang 17% token discount ng Nemotron. Para sa lahat ng iba pa, hindi ito tunay na opsyon, kahit gaano ka-mura kada imahe.

## Ang buong talahanayan

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| Architecture | Dense, ~2B effective | Dense 31B | Dense 27B | MoE 35B / ~3B active | MoE 30B / ~3B active, reasoning |
| Enjin na nasubukan | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| Latency | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (pagkatapos ng reasoning fix) |
| Prompt tokens (imahe) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| Email chip OCR | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Lahat ng 12 nakikitang string | <span class="lose">5 sa 12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 sa §2 (inalis ang email sa §3 bilang input)</span> |
| Klasipikasyon ng affordance (email chip = dropdown) | <span class="lose">hindi napansin</span> | <span class="lose">hindi napansin</span> | <span class="lose">hindi napansin</span> | <span class="meh">napansin bilang parenthetical</span> | <span class="win">eksplisitong <code>Type: dropdown</code></span> |
| Naipakitang pulang error state | <span class="lose">hindi napansin</span> | text lang | <span class="win">border + icon + text</span> | <span class="win">border + icon + text + flag ng ambiguity</span> | <span class="win">border + icon + text</span> |
| Hinuhaang semantic blocker | <span class="lose">hindi</span> | hindi | <span class="win">oo</span> | <span class="win">oo</span> | <span class="win">oo</span> |
| Tapat na "Unknowns" section | <span class="lose">hindi</span> | <span class="lose">hindi</span> | <span class="lose">hindi</span> | <span class="win">OO — tanging model na gumawa nito</span> | <span class="lose">hindi</span> |
| Multilingual | mahina | bahagyang | <span class="win">katutubo</span> | <span class="win">katutubo</span> | <span class="lose">English-only</span> |

## Head-to-head: Qwen 3.6-35B-A3B vs Nemotron Omni 30B-A3B

Para sa dalawang A3B MoE na praktikal na nagkokompetisyon para sa slot ng dedicated-vision-model:

| Axis | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| OCR fidelity (email, atbp.) | tie | tie — parehong tama |
| State extraction (pulang border, error, focus) | tie | tie |
| Klasipikasyon ng affordance (email chip = dropdown?) | parenthetical annotation | <span class="win">eksplisitong <code>Type: dropdown</code> sa §3 ← nauuna ang Nemotron</span> |
| Calibrated uncertainty (§6 Unknowns) | <span class="win">✓ itinaas ang ambiguity ng pulang border ← nauuna ang Qwen</span> | ❌ "None" |
| Image token cost | 4374 | <span class="win">3636 (-17%) ← nauuna ang Nemotron</span> |
| Latency (pagkatapos ng reasoning fix) | <span class="win">5.3s ← nauuna ang Qwen</span> | 12.0s |
| Multilingual page text | <span class="win">katutubo ← nauuna ang Qwen</span> | English-only |

## Hatol para sa consumer devices

**Qwen 3.6-35B-A3B pa rin ang pinipili**, at pinapalakas ng round 2 ang kasong ito, hindi pinapahina:

- **Mas mabilis ito.** 5.3s kaysa 12s ng Nemotron, kahit pagkatapos ayusin ang reasoning gate ng Nemotron.
- **Mas mabilis pa ito kaysa dense na kapatid nito.** Ang Qwen 3.6-27B dense ay 5.9s — mas mabagal kaysa sa mas malaking 35B-A3B dahil sa MoE na nag-aaktiba lamang ng ~3B params kada token. Parehong VRAM bracket kapag parehong-pareho ang quantization, pero nananalo ang MoE sa inference cost.
- **Ito lang ang model na nagfa-flag ng uncertainty**, na mas hinahangaan ng browser agent kaysa sa kahit anong nice-to-have ng Nemotron.
- **Multilingual ito.** May mga user ang WebBrain sa Spanish, Turkish, French, Chinese — tinatanggal ng English-only na kisame ng Nemotron ito para sa kanila, kahit gaano ka-mura kada imahe.

Reasoning + visual + mas mabilis kaysa dense 27B + multilingual ay kahanga-hangang kombinasyon sa isang 35B-A3B na kasya sa consumer hardware. Ang 5090 na ginamit namin sa pagsubok ay komportableng makapapatakbo nito; kaya rin ng 4090 na may tamang quant. Para sa self-hosted browser-agent vision, ito ang model na dapat talunin.

### Kung saan makatuwiran pa rin ang Nemotron

Kung sakto lahat ng ito:

- English-only kang nag-ooperate sa English na mga pahina.
- Nagbabayad ka sa bayad na vision API kada image token (talagang lumalabas sa resibo ang 17% discount).
- Handa kang iwanan ang escape hatch ng calibrated uncertainty.
- Kayang i-engineer mo ang ugali ng Nemotron na itulak ang interactive elements palayo sa §2 papunta sa §3.

Kung oo, tunay na argumento ang Nemotron. Kung hindi, interesting data point lang ito — hindi default.

## Kung saan dumaang ang Gemma 4

Hindi na mabait ang Round 1 sa Gemma. Hindi ito binabago ng Round 2 — kitang-kita na huli ang parehong Gemma 4-E2B at Gemma 4-31B sa lahat ng Qwen at Nemotron variant sa mga metric na mahalaga para sa browser agent. Ang pangunahing atraksyon ng Gemma ay ang 574 image-token count (masyadong mura kaysa sa 3636–5570 na range ng Qwen / Nemotron), pero patuloy na sinisira ng OCR ang mga identifier (`esokullu` → `esokullullu`, `emreillu`, atbp.) at palaging "None" ang seksyon 6. Para sa browser agent na kailangang kumilos sa binabasa nito, hindi ito tradeoff — hindi ito mapagpipilian. Ayos ang Gemma para sa napaka-taas na antas ng pag-detect ng layunin ng pahina kung hindi mo kailangan ang katumpakan sa mga pangalan, ID, o halagang dollar. Para sa agent na gumagawa ng tunay na form-filling o paghawak ng login screen, walang kompetitibo ang alinmang variant.

## Ano ang susunod

Patuloy kaming papatakbuhin ang probe na ito laban sa mga bagong model habang lumilitaw ang mga ito — tuon na sa mga kasya sa consumer GPUs (8–32 GB VRAM) sa magagamit na latency. Malawak na ang agwat sa pagitan ng Gemma at ng iba kaya malamang na hindi na natin isasama ang Gemma sa mga headline table maliban kung may malaking magbabago doon.

Ang ibang dimension na gusto nating linawin: **mga epekto ng quantization at inference engine.** Ilang tanong na wala pang malinang sagot:

- Ang parehong model ba sa llama.cpp vs vLLM vs LM Studio ay gumagawa ng parehong kalidad ng caption sa parehong prompt-token count? O iba-iba ang pag-preprocess ng mga enjin sa imahe at nagbabago ang gastos?
- Gaano karami sa kabiguan ng `esokullullu` ng Gemma ang model at gaano karami ang quant? Ayusin ba ng Q8 ito? Ayusin ba ng FP16?
- Para sa Qwen 3.6-35B-A3B partikular: ano ang pinakamaliit na quant na nagpapanatili ng calibrated-uncertainty na pag-uugali nito? Kailan bumabagsak ang §6 pabalik sa "None"?
- Talagang mas mabilis ba ang NVFP4 kaysa int4 AutoRound sa 5090, o tie / huli sa praktika?

Iyan ang mga susunod na post. Mananatili ang probe sa naroroon — maliit, reproducible, iisang prompt kada pagkakataon. Kung gusto mong magpatakbo ng sarili mong paghahambing, tatlong linya lang:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Babala sa metodolohiya.</strong> Isang screenshot ay isang data point — parehong babala ng round 1. Iba-ibang pahina ang magpapakita ng iba-ibang kahinaan ng model. Ang probe ang pinakamurang paraan upang ihambing ang mga model sa mga pahina na talagang pinapansin mo; kung ang isang kandidato na model ay pumasa sa Google login screen pero nabigo sa Stripe dashboard, mahalagang malaman iyan bago mo i-wire ito. Patakbuhin mo ito sa sarili mong screens bago mag-commit.
</div>

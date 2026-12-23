---
title: >
  Sinubukan ang DeepSeek V4 Flash Vision Exp: isang mahusay na planner na may eksperimental na mga mata
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  Sinubukan namin ang DeepSeek V4 Flash Vision Exp sa 200 browser-agent case ng WebBrain. Talo ng text planning nito ang Qwen3.8 Flash at GLM-5.3 Flash, ngunit huli ang eksperimental na vision route nito sa pareho.
excerpt: >
  Naghahatid ang DeepSeek V4 Flash Vision Exp ng pinakamagandang first-action routing sa aming tatlong bagong Flash model at ng 2.60-segundong median ng planner. Mabilis ang vision side nito, ngunit 68 lang sa 100 screenshot ang lumampas sa mahigpit na rubric.
titleTag: >
  Benchmark ng DeepSeek V4 Flash Vision Exp sa OpenRouter - WebBrain Blog
ogTitle: >
  DeepSeek V4 Flash Vision Exp: 200 browser-agent test
ogDescription: >
  Isang MoE na 284B total at 13B active ang nanalo sa aming text-planning comparison ngunit huli sa Qwen at GLM sa browser vision. Arkitektura, dynamic pricing, latency, gastos, at mga hilaw na resulta.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp: mabilis na planner, eksperimental na mga mata
twitterDescription: >
  45 canonical-or-terminal na planner outcome, 16 eksaktong route, at isang 2.60s median. Mabilis ang vision sa 5.13s median ngunit umabot lang sa 68/100 mahigpit na pass.
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ang eksperimental na multimodal route ng DeepSeek ay mas mahusay na browser planner kaysa sa ipinapahiwatig ng pangalan nito—at mas mahinang vision model kaysa sa maaaring ipahiwalay ng pangalan.** Ipinadala namin ang `deepseek/deepseek-v4-flash-vision-exp` sa 100-case Chrome planning corpus ng WebBrain at sa 100 screenshot ng production prompt sa OpenRouter. Kumpleto ang lahat ng 200 request. Nag-produce ang DeepSeek ng mas maraming canonical first action kaysa sa Qwen3.8 Flash o GLM-5.3 Flash, tinugma ang mahusay na planner latency ng Qwen, at naghatid ng pinakamagandang p95. Sa mga screenshot ito ang pinakamabilis sa tatlo, ngunit bumaba sa **68/100** ang mahigpit na kalidad, labing-isang pass sa likod ng Qwen. Ito ay isang matibay na agentic text model na may kapaki-pakinabang na eksperimental na mga mata—hindi pa ang pinakamahusay na all-purpose multimodal default.
---

## Ang maiksling hatol

Mahahati nang malinaw ang DeepSeek V4 Flash Vision Exp sa dalawang personalidad:

| Gampanin | Resulta ng DeepSeek | Posisyon sa tatlong Flash model |
| --- | ---: | --- |
| Text planning | **45** ideal-name-or-terminal outcome; **16** eksaktong ideal | **Pinakamahusay na routing conformity** |
| Planner latency | 2.60s median; **8.55s p95** | Halos patas sa Qwen sa median; pinakamahusay na tail latency |
| Browser vision | 68 mahigpit na pass; 89.5% mean rubric | Ikatlo, sa likod ng 79 ng Qwen at 76 ng GLM |
| Vision latency | **5.13s median; 7.60s p95** | **Pinakamabilis** |
| Nasabing gastos | $0.0942 para sa lahat ng 200 call | Kaunti sa ilalim ng Qwen sa aming run; sa itaas ng promo GLM |

May kahulugan ang route kapag ang teksto, coding, reasoning, o tool use ang nangingibabaw at paminsan-minsan lang ang mga screenshot. Kung ang browser vision ay isang first-class workload, nananatiling mas matibay na single-model default ang Qwen3.8 Flash. Kung maaaring hatiin ang mga gampanin, ang DeepSeek ay isang kaakit-akit na planner na kasama ang mas mahusay na vision specialist.

## Ano talaga ang nasa likod ng vision route?

[Inilalarawan ng OpenRouter ang DeepSeek V4 Flash Vision Exp](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp) bilang isang eksperimental na image-enabled na bersyon ng [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731). Tinatanggap nito ang teksto at mga imahe, nagbabalik ng teksto, nagpapakita ng 1,048,576-token context window, at sumusuporta sa tool calling kasama ang `low`, `high`, at `max` reasoning effort.

Ang mabuti nang naka-dokumentong bahagi ay ang text backbone. Hindi pa naka-dokumentong pampubliko ang eksaktong vision attachment. Sabi ng OpenRouter, dinadagdag ng route ang image understanding habang pinapanatili ang kakayahan sa teksto ng base model, ngunit hindi tinutukoy ng listing nito ni ng pampublikong 0731 model card ng DeepSeek ang visual encoder, projector, image-token budget, o multimodal training recipe. Hindi dapat baligtarin ang mga detalyeng iyon mula sa marketing copy, kaya tinatrato ng artikulong ito ang vision stack bilang isang sinusukat na black box.

### Isang 284B model na may 13B hot path

Ang saligan na [arkitektura ng DeepSeek V4](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) ay isang sparse mixture of experts na may **284 bilyong core parameter at 13 bilyong aktibo bawat token**. Malaki ito sa stored capacity ngunit Flash-sized sa live computation. Iniimbak ng instruct checkpoint ang MoE expert weight sa FP4 habang nananatili sa FP8 ang karamihan sa attention, normalization, at router parameter.

Pinagsasama ng DeepSeek ang dalawang long-context mechanism:

- **Compressed Sparse Attention (CSA)** ang bumabangon ng maliliit na set ng mga nauugnay na posisyon sa halip na mag-attend nang densely sa buong sequence.
- **Heavily Compressed Attention (HCA)** ang nagpapanatili ng mas malaking representasyon ng mas malawak na history.

Sabi ng opisyal na report, naaabot ng V4 family ang one-million-token context habang ginagamit ng Pro model nito ang 27% ng single-token inference FLOPs ng DeepSeek V3.2 at 10% ng KV cache nito sa habang iyon. Pinapalakas ng Manifold-Constrained Hyper-Connections ang signal flow sa mga layer, at lumipat sa Muon optimizer ang training stack. Nag-pre-train ang DeepSeek ng V4 sa higit sa 32 trilyon na token, pinag-alaga ang domain-specific expert sa supervised fine-tuning at GRPO, at pagkatapos pinagsama sa pamamagitan ng on-policy distillation.

Dinadagdag ng 0731 revision ang **DSpark speculative decoding** sa checkpoint. Sabi ng model card ng DeepSeek, magkasamang ipinapadala ang target at draft component at maaaring mag-mungkahi ng pitong speculative token bawat step sa vLLM. Ipinapaliwanag din nito ang isang kalituhan na pares ng mga numero: inilalarawan ng OpenRouter ang core bilang 284B/13B, habang ang Hugging Face metadata para sa 0731 repository ay nag-uulat ng humigit-kumulang 304B stored parameter pagkatapos ng kalakip na speculative module. Ang paliwanag na iyon ay isang inferensya mula sa naka-publish na checkpoint structure, hindi hiwalay na parameter claim mula sa DeepSeek.

Ito ang mahalagang arkitektural na punto: hindi maliit na model ang DeepSeek V4 Flash. Ito ay isang napakalaking sparse model na dinisenyo upang panatilihing mainit ang maliit na bahagi lamang ng kapasidad nito, agresibong i-compress ang long-context memory, at mag-speculate nang maaga sa panahon ng decoding.

## May nakakabit na orasan sa presyo ng OpenRouter

Noong Agosto 27, 2026, inilatag ng models API ng OpenRouter ang mga sumusunod na standard rate:

| Model | Input / 1M | Output / 1M | Cache read / 1M | Context |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 promo** | **$0.25 promo** | $0.015 | 1,310,720 |

Hindi ang DeepSeek ang pinakamurang route sa pangkat na ito. Sa standard rate, ang uncached input nito ay 47% mas mahal kaysa sa Qwen at ang output nito ay 40% mas mahal. Ginagawang mas malaki ang agwat ang pansamantalang launch promotion ng GLM.

Mayroon ding kakaibang time-of-day override. Dinodoble ng live OpenRouter model record ang DeepSeek Vision Exp sa **$0.44 input, $1.32 output, at $0.014 cache read bawat milyong token** sa mga weekdays mula **01:00–04:00 UTC** at **06:00–10:00 UTC**. Ginagamit ang standard rate sa mga weekend at sa natitirang oras ng weekdays. Kaya dapat isama ng isang production cost model ang UTC scheduling, hindi lang ang headline price.

Ginawa ang aming mga test sa labas ng mga peak window na iyon. Inulat ng OpenRouter:

| Workload | Prompt token | Completion token | Nasabing gastos |
| --- | ---: | ---: | ---: |
| 100 text-planner call | 2.587M | 25.2K | $0.0495 |
| 100 production vision call | 75.1K | 50.7K | $0.0447 |
| **Kabuuan** | **2.662M** | **76.0K** | **$0.0942** |

Mas mababa ang kabuuang iyon ng humigit-kumulang apat na porsyento sa aming Qwen run sa kabila ng mas mataas na list rate ng DeepSeek, pangunahin dahil iba-iba ang tokenize at meter ng mga provider sa mga imahe. Ito ay 43% sa itaas ng promo bill ng GLM. Tratuhin ang mga nasabing kabuuan bilang route-and-workload measurement, hindi kapalit ng token pricing.

## Ano ang aming pinatakbo

Ginamit ng **regular LLM benchmark** ang 100-case Chrome first-action corpus ng WebBrain sa Full tier. May dalang current system prompt, page context, at production OpenAI-compatible tool schema ang bawat case. Kinukunin ng runner ang isang response at hindi isinasagawa ang aksyon. Ginamit namin ang parehong temperature at walang reasoning-effort override tulad ng comparison ng Qwen3.8 Flash at GLM-5.3 Flash.

Ang canonical `idealFirstToolCall` ay sinasadyang isang routing hint, hindi kumpletong task grade. Maaaring imbestigahan ng maingat na model ang accessibility tree kung saan inaasahan ng fixture ang agarang click at mabuti pa ring kumikilos sa isang live loop. Kapaki-pakinabang para sa regression testing ang mga eksaktong tugma, ngunit hindi katumbas ng end-to-end browser success.

Ipinadala ng **vision benchmark** ang 100 browser screenshot sa eksaktong production vision contract ng WebBrain: fixed na anim na seksyon na system prompt, temperature 0, isang 800-token maximum, weighted fact check, at critical-fact gating. Nangangailangan ang mahigpit na pass ng parehong score threshold at bawat critical fact.

Inirerekomenda ng DeepSeek ang temperature 1.0 at mas malaking reasoning budget para sa pinakamahirap na agent task nito. Sinasadyang hindi namin tinanggap ang mga setting na iyon: sinusukat ng run na ito ang model sa ilalim ng normal na fast planner at screenshot path ng WebBrain, apples-to-apples sa ibang dalawang model—hindi ang maximum-reasoning ceiling ng DeepSeek.

Matagumpay na bumalik ang lahat ng 200 request. Walang API key o authorization header sa mga naka-save na resulta.

## Text planning: nangunguna ang DeepSeek

| Model | Tool call | Ideal name o terminal na sagot | Eksaktong ideal | Tree muna | Median | p95 | Nasabing gastos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 7 prose response | **45** | **16** | **43** | 2.60s | **8.55s** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24s | 16.49s | **$0.0446 promo** |
| Qwen3.8 Flash | 97 + 3 prose response | 36 | 12 | 54 | **2.55s** | 11.54s | $0.0572 |

Panalo ng DeepSeek ang parehong conformity column. Pinili nito ang inaasahang tool name sa 39 case at nagbigay ng tamang terminal prose sagot sa anim na `done` case, na nag-produce ng 45 ideal-name-or-terminal outcome. Ang labing-anim na call ay tumugma din nang eksakto sa canonical arguments. Mas kaayaaya ang mas mababang structured-call kaysa sa unang mukhang: anim sa pitong prose response ang tama na terminal sagot, habang ang ika-pito ay nagtanong ng inaasahang clarification sa karaniwang teksto sa halip na tumawag sa `clarify` tool.

Binabasa din nito ang accessibility tree nang hindi gaanong reflexive. Pinili ng DeepSeek ang `get_accessibility_tree` muna ng 43 beses, kumpara sa 48 para sa GLM at 54 para sa Qwen. Nakakatulong ito sa canonical conformity kapag ang direktang navigation o espesyalisadong tool totoo na, bagaman maaaring maging maingat ang magbasa muna sa isang tunay na browser session.

Ang latency ang mas malinaw na panalo. Nananatiling 43 milisegundo na mas mabilis ang Qwen sa median—functionally patas—ngunit binabawasan ng DeepSeek ang p95 ng Qwen ng tatlong segundo at ang ng GLM ng halos walo. Sa buong set, nag-average ang DeepSeek ng 3.46 segundo bawat response.

Tugma ang resulta sa positioning ng 0731 release. Partikular na re-post-trained ng DeepSeek ang Flash para sa agentic work at nagship ng native tool schema kasama ang isang speculative decoding module. Sa aming harness, lumilitaw ang mga pagpapabuti na iyon bilang mas mahusay na first-route discipline at mas masikip na latency tail.

## Vision: pinakamabilis, ngunit labing-isang pass sa likod ng Qwen

| Model | Mahigpit na pass | Mean rubric | Median | p95 | Output token | Nasabing gastos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13s** | **7.60s** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49s | 8.92s | 45.1K | **$0.0211 promo** / ~$0.042 list |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.0411 |

Walang duda na mabilis ang DeepSeek. Lumalampas ito sa GLM sa parehong median at p95 at daan-daang ulit na mas mabilis kaysa sa Qwen. Ngunit sobrang laki ng quality gap para iwaksi bilang threshold noise: natatalo ang DeepSeek ng walong mahigpit na pass sa GLM at labing-isa sa Qwen, habang ang mean rubric nito ay mahigit apat na punto sa ilalim ng Qwen.

Ipinapakita ng difficulty curve ang pattern:

| Antas ng hirap | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Madali | 70% | **80%** | 70% |
| Basic | 75% | 70% | **85%** |
| Intermediate | 75% | **85%** | **85%** |
| Advanced | 65% | **80%** | **80%** |
| Challenging | 55% | 65% | **75%** |

Pinapanatili ng eksperimental na route ang kanyang sarili sa mga karaniwang form, talahanayan, at dashboard, pagkatapos lumalala nang mas mabilis kapag ang mga screenshot ay nagiging dense, multilingual, occluded, o calibration-heavy. Lumampas ito sa lahat ng limang case sa toast notification, consent banner, chart reading, data table, at kanban board. Nagawa lang nito ang 2/5 para sa authentication, calendar, at multilingual OCR, 1/5 para sa form validation, at 0/5 para sa modal overlay.

Ilang sa mga kabiguan na iyon ay hinahati. Nag-score din ang Qwen at GLM ng 0/5 sa modal overlay at 1/5 sa form validation sa parehong run. Hindi natatangi na sira ang vision route doon. Ang mas matulis na pagkabalisa ay ang challenging band, kung saan nananatili ang Qwen sa 15 pass, GLM sa 13, at DeepSeek sa 11.

Sa 68 mahigpit na pass, eksaktong kasama ng DeepSeek ang mas lumang resulta ng Qwen3-VL-30B-A3B at isang pass sa likod ng Qwen3-VL-32B mula sa aming [budget vision comparison](/blog/qwen-budget-vision-openrouter). Karapat-dapat ito para sa bagong kalakip na eksperimental na kakayahan, ngunit hindi nito na-reset ang budget vision tier tulad ng ginawa ng Qwen3.8 Flash at GLM-5.3 Flash.

## Ang tamang paraan upang i-deploy ito

- **Pinakamahusay na dahilan upang piliin ang DeepSeek:** teksto-mabigat na browser agent. Namumuno ito sa canonical routing, halos tinutugma ang median ng Qwen, at may pinakamahusay na p95.
- **Pinakamahusay na single multimodal default:** Qwen3.8 Flash. Kasong-responsive ang planner nito sa median at mas matibay nang malaki ang vision quality nito.
- **Pinakamahusay na kasalukuyang value para sa madalas na screenshot:** GLM-5.3 Flash habang tumatagal ang launch discount. Pinapanatili nito ang karamihan ng quality ng Qwen, nilalapitan ang vision speed ng DeepSeek, at kasalukuyan ay mas maraming mas mura.
- **Pinakamahusay na split configuration:** DeepSeek bilang pangunahing planner, na may Qwen o GLM na humahawak sa screenshot description. Maaaring i-configure ng WebBrain ang dalawang gampanin nang hiwalay.

Kapaki-pakinabang pa rin ang DeepSeek V4 Flash Vision Exp bilang isang one-model endpoint kapag paminsan-minsan ang mga imahe at hindi gusto ang paglilipat ng provider. Tinatanggap nito ang imahe, nag-produce ng mabilis na istrukturadong paglalarawan, at pinapanatili ang mahusay na V4 Flash agent backbone para sa natitirang loop. Dapat lang seryosohin ang `exp` suffix ng model ID: nasusukat at gumagana ang vision stack, ngunit hindi pa kahinahunang tulad ng text side.

## Mga hilaw na resulta

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

Nananatili ang benchmark harness, screenshot, rubric, at kumpletong result file sa [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) at [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Nasa [aming nakaraang post](/blog/qwen38-flash-vs-glm53-flash) ang direktang nakakahambing na pagsusuri ng Qwen3.8 Flash at GLM-5.3 Flash.

Mga tag: #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain

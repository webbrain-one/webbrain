---
title: >
  Qwen3.8 Flash vs GLM-5.3 Flash: na-reset ang budget multimodal tier
slug: qwen38-flash-vs-glm53-flash
sortOrder: -270
date: 2026-08-27
readTime: 9 min read
description: >
  Sinubukan namin ang Qwen3.8 Flash at GLM-5.3 Flash sa 400 browser-agent cases ng WebBrain. Pareho silang malalaking multimodal MoE na may maliliit na active paths, million-token context, at halos magkaparehong list pricing. Panalo ang Qwen sa vision; panalo ang GLM sa cost habang tumatagal ang temporaryong launch discount.
excerpt: >
  Umabot ang Qwen3.8 Flash sa 79 strict vision passes at isang 2.55-segundong median ng planner. Natapos ang GLM-5.3 Flash sa 76 vision passes, mas madalas nilusunod ang canonical first route, at kalahati lang ang gastos habang tumatagal ang 50% launch promotion nito.
titleTag: >
  Qwen3.8 Flash vs GLM-5.3 Flash benchmark ng browser - WebBrain Blog
ogTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: 400 browser-agent tests
ogDescription: >
  Dalawang bagong multimodal MoE, 400 WebBrain cases, zero final errors. Panalo ang Qwen sa vision quality at text speed; panalo ang GLM sa promotional cost at vision latency.
twitterTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: na-reset ang budget tier
twitterDescription: >
  Qwen: 79/100 vision at 2.55s planner median. GLM: 76/100 vision at isang pansamantalang 50% price advantage. Architecture, pricing, at buong WebBrain results.
keywords:
  - Qwen3.8 Flash
  - GLM-5.3 Flash
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - cheap AI API
  - WebBrain
tags:
  - Qwen 3.8 Flash
  - GLM-5.3 Flash
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Dalawang release na dating loob lamang ng ilang oras ang nagbigay sa dating budget multimodal shortlist ng anyong katandaan.** Hindi maliliit na modelo ang Qwen3.8 Flash at GLM-5.3 Flash. Sila ay malalaking sparse systems na nagpapatupad lamang ng maliit na bahagi ng kanilang mga weights para sa bawat token, tumatanggap ng teksto, mga larawan, at video, at nagpapakita ng halos million-token context windows. Sa OpenRouter halos magkapareho ang kanilang normal na token prices. Ipinagdaan namin ang pareho sa 100-case text-planner suite ng WebBrain at sa 100-case production vision suite: **400 final case results, zero errors**. Nanalo ang Qwen sa vision quality at text speed. Mas madalas sinunod ng GLM ang aming canonical first-action hint, mas mabilis sumagot sa mga screenshot, at mas mura lamang dahil pansamantalang hinati sa kalahati ang launch price nito.
---

## Ang maikling hatol

Pareho silang kredibleng one-model backends para sa isang browser agent. Walang isa sa kanila na umiugsong na parang checkpoint mula sa bargain bin.

| Model | Text planner | Browser vision | Pinakamagandang dahilan upang piliin ito |
| --- | --- | --- | --- |
| **Qwen3.8 Flash** | 97 tool calls + 3 terminal prose answers; 2.55s median | **79 strict passes**, **94.8%** mean rubric | Mas mahusay na kabuuang vision at mas mabilis na text planning |
| **GLM-5.3 Flash** | **100 tool calls**; mas maraming canonical first routes | 76 strict passes, 93.8% mean rubric; **5.49s median** | Mas mabilis na screenshots at kahanga-hangang promotional pricing |

Ang mahalagang salita sa presyo ay **promotional**. Noong Agosto 27, 2026, [ini-list ng OpenRouter ang GLM-5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) sa **$0.075 bawat milyong input tokens at $0.25 bawat milyong output tokens**. Iyon ay isang pansamantalang 50% discount na nakaiskedyul hanggang Setyembre 9, 2026. Ang nakabalak na list price nito ay $0.15/$0.50, halos pareho sa [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash) na nasa $0.16/$0.47.

Kaya ang GLM ay hindi sa esensya isang kalahating-presyo na modelo kumpara sa Qwen. Ito ay isang modelong magkapareho ang presyo na kasalukuyang may nakadikit na kalahating-presyang launch sticker.

## Dalawang magkaibang paraan upang gawing mura ang higanteng modelo

Dati, ang "Flash" ay nangangahulugan ng isang maliliit na dense checkpoint o isang agresibong distilled na kapatid. Ang dalawang release na ito ay gumagawa ng mas kawili-wiling daan: panatilihin ang malaking pool ng kapasidad, pagkatapos gawing mas maliit ang active computation bawat token.

| Model | Inilantad na language architecture | Active bawat token | Layers | Disenyo ng long-context | OpenRouter context |
| --- | --- | ---: | ---: | --- | ---: |
| Qwen3.8 Flash | 125B main model, kasama ang 51B n-gram embeddings at isang 4B multi-token-prediction head | **6B** | 48 | Gated DeltaNet + Qwen Sparse Attention | 1,000,000 |
| GLM-5.3 Flash | 320B sparse MoE | **18B** | 45 | linear attention + sparse attention + IndexPool | 1,310,720 inaanunsyo; ang provider route ay tumitigil sa mga 1M |

Kailangan ng konteksto ang mga kabuuang ito. Ang “6B active” ay hindi nangangahulugang 6B download ang Qwen, at ang “18B active” ay hindi ginagawang consumer-size 18B checkpoint ang GLM. Malaki pa rin ang mga weights. Ang nagiging maliit ay ang **hot path**: ang mga parameters at attention work na tinatalakay habang ginagawa ang bawat token. Iyon ang nagpapamura sa hosted inference at iyon ang nagpapaka-interesting sa di-konbensyonal na local deployment—ang pag-offload ng cold capacity habang pinapanatiling mabilis ang active path.

### Qwen: 6B active, na inilipat ang memorya palayo sa hot path

Ang production `qwen/qwen3.8-flash` route ay batay sa bukas na [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next) release, na may mga production feature tulad ng default 1M context at built-in tools. Tinatawag ng Qwen ang Flash-Next na isang maagang preview ng architecture sa likod ng Qwen4.

Inuulit ng kanyang 48 layers ang isang 3:1 pattern: tatlong Gated DeltaNet layers na sinusundan ng isang Qwen Sparse Attention layer, na may MoE blocks pagkatapos ng pareho. Ini-compress ng DeltaNet ang umuusong history sa isang fixed-size state; paminsan-minsang bumabawi ang sparse attention ng tumpak na impormasyon mula sa mas malawak na context. 6B lang sa 125B main-model parameters ang aktibo bawat token.

Ang mas kakaibang ideya ay ang karagdagang **51B-parameter n-gram embedding table**. Nagtatabi ang Qwen ng kapaki-pakinabang na maliliit na phrase patterns sa isang malaking lookup structure na mura i-index at mas madaling i-offload kaysa sa normal na transformer computation. Lumalaki ang kapasidad nang hindi pinipilit ang bawat parameter sa accelerator sa bawat token. Hindi ito isang maliliit na modelo. Ito ay isang malaking modelong dinisenyo upang karamihan ng sukat nito ay computationally quiet.

### GLM: mas malaking active path, ngunit kalahati ng layers ng kanyang ninuno

Ang [GLM-5.3 Flash](https://huggingface.co/zai-org/GLM-5.3-Flash) ay ang unang katutubong multimodal na modelo sa GLM-5 family. Mayroon itong 320B kabuuang parameters, 18B active bawat token, at 45 layers. Ini-hambing ng Z.ai ito sa 355B kabuuan, 32B active, at 92 layers ng GLM-4.5: magkaparehong nakatabing kapasidad, halos kalahating active parameters, at humigit-kumulang kalahating lalim.

Hinahalo rin ng GLM ang linear at sparse attention. Pinapanatili ng linear attention ang local state nang mura; ang sparse attention ay bumabalik paurong para sa global context. Binabawasan ng IndexPool ang sariling memorya at latency ng sparse indexer sa pamamagitan ng pag-pool ng kanyang keys, habang pinapalawak ng Manifold-Constrained Hyper-Connections ang residual path nang hindi binabayaran ang karaniwang scaling penalty. [Iniulat ng Z.ai](https://z.ai/blog/glm-5.3-flash) ang 3× mas kaunting attention compute at isang 4.4× mas maliit na average KV cache kaysa sa buong GLM-5.3.

Ang parehong architecture ay nagtatapos sa iisang product proposition: panatilihin ang sapat na kabuuang kapasidad para sa modernong coding, agent, at visual na gawain, ngunit huminto sa pagbabayad ng dense-model presyo upang gamitin ito.

## Presyo sa OpenRouter: halos pagkapantay pagkatapos ng sale

Nagpe-price ang OpenRouter bawat milyong tokens noong Agosto 27:

| Model | Input ngayon | Output ngayon | Cache read ngayon | Normal/list input | Normal/list output |
| --- | ---: | ---: | ---: | ---: | ---: |
| `z-ai/glm-5.3-flash` | **$0.075** | **$0.25** | $0.015 | $0.15 | $0.50 |
| `qwen/qwen3.8-flash` | $0.16 | $0.47 | $0.016 | $0.16 | $0.47 |

Sa list price, anim na porsyento na mas mura ang GLM input at anim na porsyento na mas mahal ang output. Para sa karamihan ng aktwal na workloads, iyon ay iisang price band. Ang kasalukuyang agwat na dalawa sa isa ay isang launch promotion, hindi isang architectural law; ang mga desisyong pang-budget na gawa mula sa discounted column ay dapat magkaroon ng expiry date.

Ipapakita rin ng aming mga run kung bakit hindi ang list rates ang buong bill. Parehong text runs ay nag-ulat ng higit sa 2.4M cached prompt tokens dahil paulit-ulit ang WebBrain system prompt at tool schemas. Naglabas ang Qwen ng mas kaunting text-planner completion tokens, habang ang dalawang vision runs ay halos eksaktong magkapareho ang bilang ng mga labas. Ang eksaktong halo ng workload ang nagdidikta kung alin sa halos magkapatay na list price ang mas mura.

## Ano ang aming isinagawa

Parehong model IDs ay na-serve sa pamamagitan ng iisang OpenRouter account noong Agosto 27, 2026.

Gumamit ang **regular LLM run** ng 100-case Chrome first-action corpus ng WebBrain sa Full tier: kasalukuyang Act/Ask prompts, katutubong OpenAI-compatible tool schemas, temperature 0.15, at walang reasoning-effort override. Kinukuha nito ang isang response at hindi isinasagawa ang tool. Ang canonical `idealFirstToolCall` ay isang deterministic routing hint, hindi isang buong end-to-end success grade; ang modelong ligtas na bumabasa ng accessibility tree bago mag-click ay maaaring hindi masundan ang hint ngunit matapos pa rin ang aktwal na task nang tama.

Gumamit ang **vision run** ng 100 browser screenshots ng WebBrain at ng eksaktong production vision contract: ang naipadaling anim na bahaging prompt, temperature 0, 800-token maximum, weighted fact checks, at critical-fact gating. Ang strict pass ay nangangailangan ng sapat na weighted evidence at ng bawat critical fact.

Nakatama ng pansamantalang upstream 429 rate limits ang dalawang Qwen text requests at dalawang Qwen vision requests. Lahat ng apat ay nagtagumpay sa retry. Kumpleto ang lahat ng final case file, at walang API key na natago sa mga resulta.

Hindi namin isinama ang hiwalay na 100-case multi-turn recovery suite sa pass na ito.

## Vision: panalo ang Qwen ng tatlo, panalo ang GLM sa orasan

| Model | Strict passes | Mean rubric | Median | p95 | Output tokens | Naobserbahang gastos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.041 |
| **GLM-5.3 Flash** | 76 / 100 | 93.8% | **5.49s** | **8.92s** | 45.1K | **$0.021 promo** / ~$0.042 list |

Totoo ngunit makitid ang nangunguna sa quality ng Qwen: tatlong strict passes at kakaunti sa ilalim ng isang rubric point. Mas malaki ang nangunguna sa latency ng GLM. Sumagot ito sa isang screenshot na humigit-kumulang tatlong segundo na mas maaga sa median at pinanatili ang kanyang p95 sa ilalim ng median ng Qwen na may dagdag na kalahating segundo.

Ipinapakita ng difficulty curve kung saan galing ang tatlong-pass na pagkakaiba:

| Antas ng hirap | Qwen3.8 Flash | GLM-5.3 Flash |
| --- | ---: | ---: |
| Madali | 70% | **80%** |
| Pangunahin | **85%** | 70% |
| Katamtaman | 85% | 85% |
| Advanced | 80% | 80% |
| Hamonin | **75%** | 65% |

Mas malakas ang Qwen sa mahihirap na dulo at maraming mas mahusay sa authentication screens: 5/5 strict passes kumpara sa 2/5 ng GLM. Panalo ang GLM sa photo understanding 5/5 sa 4/5, multilingual OCR 3/5 sa 2/5, at search results 5/5 sa 4/5.

Nagbubunyag ang kanilang overlap. Parehong nakapasa sa 72 cases. Mag-isa, nakapasa ang Qwen ng pito; mag-isa, nakapasa ang GLM ng apat; parehong nabigo sa 17. Ang magkakatulad na blind spots ay iyon ding mga nakaligtas sa ilang henerasyon ng modelo: **parehong nakakuha ng 0/5 sa modal overlays at 1/5 sa form validation**. Ang mas maraming parameters at mas bagong attention ay hindi awtomatikong nag-aayos ng isang maliit na inline error na nauugnay sa maling field o ng isang dialog na kailangang ilarawan nang tumpak ang blocker nito.

## Text planning: mas mabilis ang Qwen, mas madalas sinusunod ng GLM ang hint

| Model | Tool calls | Ideal name o terminal answer | Eksaktong ideal | Tree muna | Median | p95 | Naobserbahang gastos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **GLM-5.3 Flash** | **100** | **41** | **13** | 48 | 7.24s | 16.49s | **$0.045 promo** / ~$0.089 list |
| **Qwen3.8 Flash** | 97 + 3 terminal prose | 36 | 12 | 54 | **2.55s** | **11.54s** | $0.057 |

Ang tatlong prose responses ng Qwen ay mga tanong sa kaalaman kung saan ang inaasahang terminal action ay `done`; kung ituturing ang mga ito na katanggap-tanggap na terminal answers, magkakaroon ito ng 36 ideal-name-or-terminal outcomes. Naglalabas ang GLM ng isang istrukturadong tool sa bawat case at umabot sa 41 canonical tool names.

Kailangan ng mababang eksaktong kabuuan ng parehong pag-iingat tulad ng lahat ng first-action article naming ipinaplalathala. Maraming miss ay walang-samang pagkakaiba ng argument tulad ng isang trailing slash, isang explicit read limit, o katumbas na URL encoding. Higit sa lahat, madalas pumipili ang parehong modelo ng `get_accessibility_tree` kung saan inaasahan ng deterministic hint ang agarang click. Ginawa ito ng GLM ng 48 beses at ng Qwen ng 54 beses. Sa isang aktwal na browser loop, ang pagbabasa bago kumilos ay madalas na maingat; sinusukatan ng harness na ito ang dispatch conformity, hindi ang final task completion.

Ang mas malinaw na pagkakaiba sa operasyon ay ang bilis. Napakaganda ng 2.55-segundong median ng Qwen para sa isang 6B-active multimodal na modelong dinadala ang buong WebBrain prompt at tool set. Higit sa dalawang beses na mas mabagal ang GLM sa teksto, kahit na mas mabilis ito sa screenshot route aming sinubukan. Lahat ng provider scheduling, vision preprocessing, cache behavior, at model architecture ay nag-aambag; ang “Flash” ay hindi iisang universal latency class.

## Ang dating budget Qwen shortlist ay wala nang saysay

Limang araw ang nakalipas, ang aming [six-model Qwen budget comparison](/blog/qwen-budget-vision-openrouter) ay natapos sa Qwen3-VL-32B Instruct na may 69 strict passes at Qwen3-VL-30B-A3B Instruct na may 68. Magandang mga resulta ang mga iyon. Napagdaan na sila ng dalawang general-purpose na modelo na humahawak din sa seryosong text planning, million-token context, image input, at video input.

| Model | Vision passes | Mean rubric | Mean latency | Gastos / 100 vision cases |
| --- | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79** | **94.8%** | 8.8s | $0.041 |
| **GLM-5.3 Flash** | 76 | 93.8% | 5.9s | **$0.021 promo** / ~$0.042 list |
| Muse Glimmer 30B | 73 | 93.3% | 16.1s | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | $0.022 |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | $0.024 |

Sa kasalukuyang promotional price ng GLM, ang mas bagong 320B-A18B na modelo ay **mas mura bawat token kaysa sa lahat ng Qwen route sa dating budget table**, habang tinitalo ang pinakamahusay nitong strict-pass score ng pito. Ang Qwen3.8 Flash ay nagkakahalaga ng humigit-kumulang dalawang sentimo na mas mahal bawat 100 screenshots kaysa sa dating instruct specialists, ngunit bumibili ito ng sampung karagdagang passes kaysa sa 32B leader at pumapalit sa isang vision-only na desisyon sa pagbili ng isang modernong multimodal generalist.

Wala nang mabuting dahilan upang una pang puntahin ang archaic budget Qwen3-VL routes sa OpenRouter. Ang mga exception ay makitid at nasusukat: nananatiling ang Qwen3-VL-30B-A3B ang panalo sa latency sa 2.2 segundo, at nananatiling ang Qwen3-VL-32B ang absolutong dalawang-sentimong opsyon. Kung ang mga huling millisecond o sentimo ang nagtatali na constraint, panatilihin sila. Para sa bagong general browser-agent deployment, binibigyan ka ng kasalukuyang Flash generation ng mas malaking capability surface at mas mahusay na vision nang hindi iniwan ang budget tier.

## Alin ang dapat mong tatawagan?

- **Pinakamahusay na iisang hosted default:** Qwen3.8 Flash. Panalo ito sa strict vision quality, may mas malakas na challenging-case floor, at ang kanyang text-planner median ay mas mababa sa kalahati ng GLM.
- **Pinakamahusay na value sa panahon ng launch promotion:** GLM-5.3 Flash. Kaunti lang itong nasa likod sa vision quality ngunit mas mabilis sa screenshots, naglalabas ng tool sa bawat planner case, at kasalukuyang nagkakahalaga ng kalahati ng nakabalak nitong list rate.
- **Pinakamahusay na post-promotion na pagpili:** ituring silang halos pagkapantay sa token price. Pumili ng Qwen para sa vision hit rate at text latency; pumili ng GLM para sa screenshot latency at kaunting mas mahusay na canonical first-route conformity.
- **Pinakamahusay na split WebBrain setup ngayon:** ang Qwen ang mas mabilis na text planner; ang GLM ang mas mabilis na vision sub-call. Maaaring i-configure ng WebBrain ang mga tungkuling ito nang hiwalay kung mas mahalaga ang latency kaysa sa paggamit ng iisang model ID sa lahat.

Ang mas malaking aral ay pang-architecture. Ang kapaki-pakinabang na metric ng maliliit na modelo ay hindi na ang numero sa pangalan ng modelo. Dadalhin ng Qwen ang mahigit isang daan bilyong main-model parameters habang aktibo ang anim na bilyon. Nagtatabi ang GLM ng 320 bilyon habang aktibo ang labing-walo. Pareho silang maaaring maging mas mahusay kaysa sa kahapon na 8B at 30B budget checkpoints nang hindi pinapagdaan ang bawat token na ginawa sa buong modelo.

Hindi lamang nangonswela ng kaunti ang budget tier. Ito ay naging mas malaki, mas moderno, at—sa pansamantalang kaso ng GLM—mas mura pa.

## Mga hilaw na resulta

```text
test/llm/results/2026-08-27-openrouter-full_chrome_qwen_qwen3.8-flash
test/llm/results/2026-08-27-openrouter-full_chrome_z-ai_glm-5.3-flash
test/vision/results/2026-08-27-openrouter-full_qwen_qwen3.8-flash_production
test/vision/results/2026-08-27-openrouter-full_z-ai_glm-5.3-flash_production
```

Naroon sa [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) at [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) ang benchmark harness, screenshots, rubrics, at result files.

Tags: #Qwen38Flash #GLM53Flash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain

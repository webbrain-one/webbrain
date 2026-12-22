---
title: >
  Qwen3.8 Flash vs GLM-5.3 Flash: na-reset na ang budget multimodal tier
slug: qwen38-flash-vs-glm53-flash
sortOrder: -270
date: 2026-08-27
readTime: 9 min read
description: >
  Sinubukan namin ang Qwen3.8 Flash at GLM-5.3 Flash sa 400 case ng WebBrain browser-agent. Pareho silang malalaking multimodal MoE na may maliit na active path, isang-milyong-token na context, at halos magkaparehong list pricing. Panalo ang Qwen sa vision; panalo ang GLM sa gastos sa ilalim ng pansamantalang launch discount.
excerpt: >
  Naabot ng Qwen3.8 Flash ang 79 strict vision pass at isang 2.55-segundong median ng planner. Natapos ang GLM-5.3 Flash sa 76 vision pass, mas madalas nitong sundin ang canonical first route, at ang kalahati lang ng gastos nito habang tumatagal ang 50% launch promotion nito.
titleTag: >
  Qwen3.8 Flash vs GLM-5.3 Flash benchmark ng browser - WebBrain Blog
ogTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: 400 browser-agent test
ogDescription: >
  Dalawang bagong multimodal MoE, 400 WebBrain case, zero final error. Panalo ang Qwen sa kalidad ng vision at bilis ng text; panalo ang GLM sa promotional cost at vision latency.
twitterTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: na-reset na ang budget tier
twitterDescription: >
  Qwen: 79/100 vision at 2.55s median ng planner. GLM: 76/100 vision at pansamantalang 50% price advantage. Architecture, pricing, at buong resulta ng WebBrain.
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
  **Ang dalawang release na dumating sa loob ng ilang oras ay nagpakita na luma na ang dating budget multimodal shortlist.** Hindi maliliit na model ang Qwen3.8 Flash at GLM-5.3 Flash. Sila ay malalaking sparse system na nagpapatakbahagi lamang sa maliit na bahagi ng kanilang weights para sa bawat token, tumatanggap ng text, imahe, at video, at nagpapakita ng humigit-kumulang isang-milyong-token na context window. Sa OpenRouter ay halos magkapareho ang kanilang normal na presyo ng token. Ipinadala namin ang pareho sa 100-case text-planner suite at 100-case production vision suite ng WebBrain: **400 final case result, zero error**. Panalo ang Qwen sa kalidad ng vision at bilis ng text. Mas madalas na sinunod ng GLM ang aming canonical first-action hint, mas mabilis itong sumagot sa screenshot, at mas mura lamang ito dahil pansamantalang hinati sa kalahati ang launch presyo nito.
---

## Ang maiksing hatol

Parehong pinagkakatiwalaang isang-model na backend ang mga ito para sa browser agent. Wala man sa kanila ang umiugsong na parang checkpoint mula sa basurahan ng diskwento.

| Model | Text planner | Browser vision | Pinakamainam na dahilan para piliin ito |
| --- | --- | --- | --- |
| **Qwen3.8 Flash** | 97 tool call + 3 terminal prose answer; 2.55s median | **79 strict pass**, **94.8%** na mean rubric | Mas magaling na kabuuang vision at mas mabilis na text planning |
| **GLM-5.3 Flash** | **100 tool call**; mas maraming canonical first route | 76 strict pass, 93.8% na mean rubric; **5.49s median** | Mas mabilis na screenshot at kahanga-hangang promotional pricing |

Ang mahalagang salita sa presyo ay **promotional**. Noong Agosto 27, 2026, [inilista ng OpenRouter ang GLM-5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) sa **$0.075 bawat isang milyong input token at $0.25 bawat isang milyong output token**. Ito ay isang pansamantalang 50% discount na iskedyul hanggang Setyembre 9, 2026. Ang nararapat na list price nito ay $0.15/$0.50, halos pareho sa [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash) na $0.16/$0.47.

Kaya sa pundamento, hindi kalahating presyo ang GLM kumpara sa Qwen. Ito ay model na may katulad na presyo na kasalukuyang may nakadikit na kalahating-presyo na launch sticker.

## Dalawang magkaibang paraan para maging mura ang higanteng model

Dati, ang "Flash" ay nangangahulugang maliit na dense checkpoint o isang agresibong distilled na kapatid. Ang dalawang release na ito ay sumusunod sa mas interesting na ruta: panatilihin ang malaking pool ng kapasidad, tapos gawing mas maliit ang active computation bawat token.

| Model | Inilathalang language architecture | Aktibo bawat token | Layers | Long-context design | OpenRouter context |
| --- | --- | ---: | ---: | --- | ---: |
| Qwen3.8 Flash | 125B main model, plus 51B n-gram embeddings at isang 4B multi-token-prediction head | **6B** | 48 | Gated DeltaNet + Qwen Sparse Attention | 1,000,000 |
| GLM-5.3 Flash | 320B sparse MoE | **18B** | 45 | linear attention + sparse attention + IndexPool | 1,310,720 na iniaadvertise; tumitigil ang provider route sa malapit sa 1M |

Kailangan ng konteksto ang mga kabuuang ito. Ang "6B active" ay hindi ibig sabihin na 6B download ang Qwen, at ang "18B active" ay hindi ginagawang consumer-size 18B checkpoint ang GLM. Malaki pa rin ang mga weight. Ang nagiging maliit ay ang **hot path**: ang mga parameter at attention work na tinatamaan habang ginagawa ang bawat token. Iyan ang nagpapamura sa hosted inference at iyan ang nagpapaka-interesting sa unconventional local deployment—ang pag-offload ng cold capacity habang mabilis pa rin ang active path.

### Qwen: 6B aktibo, na may memory na inilipat sa labas ng hot path

Ang production `qwen/qwen3.8-flash` route ay batay sa bukas na [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next) release, na may mga production feature tulad ng default 1M context at built-in tools. Tinatawag ng Qwen ang Flash-Next na isang maagang preview ng architecture sa likod ng Qwen4.

Inuulit ng 48 layers nito ang isang 3:1 pattern: tatlong Gated DeltaNet layer na sinundan ng isang Qwen Sparse Attention layer, na may MoE block pagkatapos ng pareho. Ini-compress ng DeltaNet ang umiikot na history sa isang fixed-size state; paminsan-minsang binabawi ng sparse attention ang tumpak na impormasyon mula sa mas malawak na context. 6B lang sa 125B main-model parameter ang aktibo bawat token.

Ang mas kakaibang ideya ay ang karagdagang **51B-parameter n-gram embedding table**. Iniimbak ng Qwen ang kapaki-pakinabang na pattern ng maiikling parirala sa isang malaking lookup structure na mura i-index at mas madaling i-offload kaysa sa normal na transformer computation. Lumalaki ang kapasidad nang hindi pinipilit ang bawat parameter sa accelerator sa bawat token. Hindi ito maliit na model. Ito ay malaking model na dinisenyo para karamihan sa laki nito ay computationally tahimik.

### GLM: mas malaking active path, ngunit kalahati ng layers ng ninuno nito

Ang [GLM-5.3 Flash](https://huggingface.co/zai-org/GLM-5.3-Flash) ay ang unang katutubong multimodal model sa GLM-5 family. Mayroon itong 320B kabuuang parameter, 18B aktibo bawat token, at 45 layer. Ikinukumpara ng Z.ai iyon sa 355B kabuuan, 32B aktibo, at 92 layer ng GLM-4.5: katulad na imbak na kapasidad, halos kalahati ng aktibong parameter, at humigit-kumulang kalahati lalim.

Hinahalo rin ng GLM ang linear at sparse attention. Pinapanatili ng linear attention ang local state nang mura; umaabot pabalik ang sparse attention para sa global context. Binabawasan ng IndexPool ang sariling memory at latency ng sparse indexer sa pamamagitan ng pag-pool ng mga key nito, samantalang pinapalawak ng Manifold-Constrained Hyper-Connections ang residual path nang hindi binabayaran ang karaniwang scaling penalty. [Ulat ng Z.ai](https://z.ai/blog/glm-5.3-flash) ang 3× mas kaunting attention compute at 4.4× mas maliit na average KV cache kaysa sa buong GLM-5.3.

Parehong naaarang sa iisang product proposition ang dalawang architecture: panatilihin ang sapat na kabuuang kapasidad para sa modernong coding, agent, at visual na trabaho, ngunit huminto sa pagbabayad ng dense-model presyo para gamitin ito.

## Presyo sa OpenRouter: halos pantay pagkatapos ng sale

Mga presyo ng OpenRouter bawat isang milyong token noong Agosto 27:

| Model | Input ngayon | Output ngayon | Cache read ngayon | Normal/list input | Normal/list output |
| --- | ---: | ---: | ---: | ---: | ---: |
| `z-ai/glm-5.3-flash` | **$0.075** | **$0.25** | $0.015 | $0.15 | $0.50 |
| `qwen/qwen3.8-flash` | $0.16 | $0.47 | $0.016 | $0.16 | $0.47 |

Sa list price, anim na porsyento na mas mura ang input ng GLM at anim na porsyento na mas mahal ang output. Para sa karamihan ng tunay na workload, iyon ang iisang presyo band. Ang kasalukuyang agwat na dalawa sa isa ay launch promotion, hindi batas ng architecture; ang mga desisyon sa budget na gawa mula sa discounted column ay dapat magkaroon ng expiry date.

Ipinapakita rin ng aming mga run kung bakit hindi buong bill ang list rates. Parehong nag-ulat ng higit sa 2.4M cached prompt token ang mga text run dahil paulit-ulit ang WebBrain system prompt at tool schemas. Mas kaunting text-planner completion token ang inilabas ng Qwen, samantalang halos eksaktong parehong bilang ang inilabas ng dalawang vision run. Ang eksaktong halo ng workload ang nagdidikta kung alin sa halos magkakatulad na list price ang mas mura.

## Ang aming pinagpatakbo

Parehong naserbisyo ang dalawang model ID sa iisang OpenRouter account noong Agosto 27, 2026.

Ginamit ng **regular LLM run** ang 100-case Chrome first-action corpus ng WebBrain sa Full tier: kasalukuyang Act/Ask prompt, katutubong OpenAI-compatible tool schema, temperatura 0.15, at walang reasoning-effort override. Kinukuha nito ang isang response at hindi pinapatakbahagi ang tool. Ang canonical `idealFirstToolCall` ay isang deterministic routing hint, hindi isang buong end-to-end success grade; ang isang model na ligtas na nagbabasa ng accessibility tree bago mag-click ay maaaring hindi makuha ang hint ngunit matapos pa rin ang live task nang tama.

Ginamit ng **vision run** ang 100 browser screenshot ng WebBrain at ang eksaktong production vision contract: ang naipadalang anim-na-section prompt, temperatura 0, 800-token maximum, weighted fact check, at critical-fact gating. Ang isang strict pass ay nangangailangan ng sapat na weighted evidence at ng bawat critical fact.

Dalawang Qwen text request at dalawang Qwen vision request ang tumama sa pansamantalang 429 rate limit ng upstream. Lahat ng apat ay nagtagumpay sa retry. Kumpleto ang lahat ng final case file, at walang API key na iniimbak sa mga resulta.

Hindi namin isinama ang hiwalay na 100-case multi-turn recovery suite sa pass na ito.

## Vision: panalo ang Qwen ng tatlo, panalo ang GLM sa oras

| Model | Strict pass | Mean rubric | Median | p95 | Output token | Naobserbahang gastos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.041 |
| **GLM-5.3 Flash** | 76 / 100 | 93.8% | **5.49s** | **8.92s** | 45.1K | **$0.021 promo** / ~$0.042 list |

Totoo ngunit makitid ang nangungunang kalidad ng Qwen: tatlong strict pass at kakaunti sa ilalim ng isang rubric point. Mas malaki ang nangungunang latency ng GLM. Sumagot ito sa screenshot na halos tatlong segundo na mas maaga sa median, at pinanatili ang kanyang p95 sa ilalim ng Qwen median na may kalahating segundo pa.

Ipinapakita ng difficulty curve kung saan galing ang tatlong-pass na pagkakaiba:

| Antas ng hirap | Qwen3.8 Flash | GLM-5.3 Flash |
| --- | ---: | ---: |
| Madali | 70% | **80%** |
| Basic | **85%** | 70% |
| Katamtaman | 85% | 85% |
| Advanced | 80% | 80% |
| Mahirap | **75%** | 65% |

Mas malakas ang Qwen sa matitigas na dulo at kahanga-hangang mas magaling sa authentication screen: 5/5 strict pass laban sa 2/5 ng GLM. Panalo ng GLM ang photo understanding 5/5 sa 4/5, multilingual OCR 3/5 sa 2/5, at search result 5/5 sa 4/5.

Naglalantad ang kanilang overlap. Parehong nakapasa ng 72 case. Isa-isa, nakapasa ang Qwen ng pito; nakapasa ang GLM ng apat; parehong nabigo ng 17. Ang magkakatulad na blind spot ay iyon ding mga blind spot na nakaligtas sa ilang henerasyon ng model: **parehong nakakuha ng 0/5 sa modal overlay at 1/5 sa form validation**. Hindi awtomatikong inaayos ng mas maraming parameter at mas bagong attention ang isang maliit na inline error na nauugnay sa maling field o ang isang dialog na dapat ilarawan nang tumpak ang blocker.

## Text planning: mas mabilis ang Qwen, mas madalas sundin ng GLM ang hint

| Model | Tool call | Ideal name o terminal answer | Eksaktong ideal | Tree muna | Median | p95 | Naobserbahang gastos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **GLM-5.3 Flash** | **100** | **41** | **13** | 48 | 7.24s | 16.49s | **$0.045 promo** / ~$0.089 list |
| **Qwen3.8 Flash** | 97 + 3 terminal prose | 36 | 12 | 54 | **2.55s** | **11.54s** | $0.057 |

Ang tatlong prose response ng Qwen ay mga tanong sa kaalaman kung saan ang inaasahang terminal action ay `done`; kung ituturing ang mga ito na katanggap-tanggap na terminal answer, nagbibigay ito sa kanya ng 36 ideal-name-or-terminal result. Naglalabas ang GLM ng isang istrukturadong tool sa bawat case at umabot sa 41 canonical tool name.

Kailangan ng mabuting babala ang mababang eksaktong kabuuan tulad ng bating first-action article na nilalathala namin. Maraming hindi naakuha ay walang-samang pagkakaiba sa argument tulad ng isang trailing slash, isang explicit read limit, o katumbas na URL encoding. Higit sa lahat, madalas na pumipili ang parehong model ng `get_accessibility_tree` kung saan inaasahan ng deterministic hint ang agarang click. Ginagawa ito ng GLM ng 48 beses at ng Qwen ng 54 beses. Sa isang live browser loop, ang pagbabasa bago kumilos ay kadalasang matalino; sinusukat ng harness na ito ang dispatch conformity, hindi ang final task completion.

Ang mas malinis na operasyonal na pagkakaiba ay bilis. Ang 2.55-segundong median ng Qwen ay kahanga-hanga para sa isang 6B-active multimodal model na dala ang buong WebBrain prompt at tool set. Mas mabilis na dalawang beses ang GLM sa text, kahit na mas mabilis ito sa screenshot route na aming sinubukan. Nag-aambag ang provider scheduling, vision preprocessing, cache behavior, at model architecture; ang "Flash" ay hindi iisang universal latency class.

## Luma na ang dating budget Qwen shortlist

Lima araw na ang nakalipas, ang aming [six-model Qwen budget comparison](/blog/qwen-budget-vision-openrouter) ay natapos sa Qwen3-VL-32B Instruct na may 69 strict pass at Qwen3-VL-30B-A3B Instruct na may 68. Magandang resulta ang mga iyon. Napagdaan na sila ng dalawang general-purpose model na humahawak din sa seryosong text planning, isang-milyong-token na context, image input, at video input.

| Model | Vision pass | Mean rubric | Mean latency | Gastos / 100 vision case |
| --- | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79** | **94.8%** | 8.8s | $0.041 |
| **GLM-5.3 Flash** | 76 | 93.8% | 5.9s | **$0.021 promo** / ~$0.042 list |
| Muse Glimmer 30B | 73 | 93.3% | 16.1s | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | $0.022 |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | $0.024 |

Sa kasalukuyang promotional presyo ng GLM, ang mas bagong 320B-A18B model ay **mas mura bawat token kaysa sa lahat ng Qwen route sa dating budget table**, habang tatalo ang kanyang pinakamataas na strict-pass score ng pito. Ang Qwen3.8 Flash ay nagkakahalaga na humigit-kumulang dalawang sentimo na mas mahal bawat 100 screenshot kaysa sa dating instruct specialist, ngunit bumibili ng sampung karagdagang pass kaysa sa 32B leader at pumapalit sa isang vision-only na desisyon sa pagbili ng isang modernong multimodal generalist.

Wala nang mabuting dahilan para unahin ang archaic budget Qwen3-VL route sa OpenRouter. Makitid at nasusukat ang mga exception: nananatiling panalo sa latency ang Qwen3-VL-30B-A3B sa 2.2 segundo, at nananatiling absolute two-cent na opsyon ang Qwen3-VL-32B. Kung ang mga huling millisecond o sentimo iyon ang binding constraint, panatilihin sila. Para sa bagong general browser-agent deployment, binibigyan ka ng kasalukuyang Flash generation ng mas malaking capability surface at materyal na mas magaling na vision nang hindi lumalabas sa budget tier.

## Alin ang dapat mong tawagin?

- **Pinakamahusay na single hosted default:** Qwen3.8 Flash. Panalo ito sa strict vision quality, mas malakas ang kanyang challenging-case floor, at ang kanyang text-planner median ay kakaunti sa kalahati ng GLM.
- **Pinakamahusay na halaga sa panahon ng launch promotion:** GLM-5.3 Flash. Kaunti itong huli sa vision quality ngunit mas mabilis sa screenshot, naglalabas ng tool sa bawat planner case, at kasalukuyang nagkakahalaga na kalahati ng nararapat na list rate.
- **Pinakamahusay na pagpili pagkatapos ng promotion:** ituring silang halos pantay sa presyo ng token. Piliin ang Qwen para sa vision hit rate at text latency; piliin ang GLM para sa screenshot latency at kaunting mas magaling na canonical first-route conformity.
- **Pinakamahusay na split WebBrain setup ngayon:** mas mabilis na text planner ang Qwen; mas mabilis na vision sub-call ang GLM. Maaaring i-configure ng WebBrain ang mga tungkuling iyon nang hiwalay kung mas mahalaga ang latency kaysa sa paggamit ng iisang model ID sa lahat.

Ang mas malaking aral ay architectural. Hindi na bilang sa pangalan ng model ang kapaki-pakinabang na metric ng maliit na model. Dadala ng Qwen ang mahigit isang daan-bilyong main-model parameter habang pinapagana ang anim bilyon. Imbinak ng GLM ang 320 bilyon habang pinapagana ang labingwalo. Pareho silang maaaring maging mas kayang-kaya kaysa sa kahapon na 8B at 30B budget checkpoint nang hindi ginagawang tumawid sa buong model ang bawat generated token.

Hindi lamang naging kaunti na mas magaling ang budget tier. Naging mas malaki, mas moderno, at—sa pansamantalang kaso ng GLM—mas mura pa.

## Hilaw na resulta

```text
test/llm/results/2026-08-27-openrouter-full_chrome_qwen_qwen3.8-flash
test/llm/results/2026-08-27-openrouter-full_chrome_z-ai_glm-5.3-flash
test/vision/results/2026-08-27-openrouter-full_qwen_qwen3.8-flash_production
test/vision/results/2026-08-27-openrouter-full_z-ai_glm-5.3-flash_production
```

Ang benchmark harness, screenshot, rubric, at result file ay naninirahan sa [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) at [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Mga tag: #Qwen38Flash #GLM53Flash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain

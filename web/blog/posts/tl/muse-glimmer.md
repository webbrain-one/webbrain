---
title: Muse Glimmer
slug: muse-glimmer
sortOrder: -260
date: 2026-08-25
readTime: 12 min read
description: >
  Ang bukas na 30B na Muse Glimmer ng Meta ay tumatalab sa lahat ng budget Qwen model sa browser-vision benchmark ng WebBrain, pagkatapos ay nasa itaas ng GPT-5.6 Luna sa mga kaparehong metrika ng planner ng first action—sa gastos ng mas mabagal na hosted inference.
excerpt: >
  Naabot ng Muse Glimmer ang 73 strict vision pass at isang 93.3% mean rubric score, una sa larangan ng budget Qwen. Sa text planning ay naglabas ito ng 95 schema-valid na tool call, pumili ng 34 ideal na tool, at nasa itaas ng GPT-5.6 Luna sa mga karaniwang deterministic na sukat—ngunit ang 8.67-segundo na median ay nag-iiwan ng maraming bilis sa mesa.
titleTag: >
  Benchmark ng 30B vision at browser-agent ng Muse Glimmer - WebBrain Blog
ogTitle: >
  Muse Glimmer: ang 30B model ng Meta na sinusubok sa browser vision at paggamit ng tool
ogDescription: >
  300 WebBrain case sa screenshots, first actions, at multi-turn recovery. Tumatalab ang Muse sa budget Qwen vision at nasa itaas ng GPT-5.6 Luna sa mga karaniwang metrika ng planner.
twitterTitle: >
  Muse Glimmer: 73/100 browser vision, mas mataas kaysa Luna sa planner dispatch
twitterDescription: >
  Tumatalab ang bukas na 30B VLM ng Meta sa aming larangan ng budget Qwen vision, naglabas ng 95 valid na tool call, at nagpakita ng kahanga-hangang stale-state recovery—ngunit ang hosted latency ang problema.
keywords:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - OpenRouter
  - vision model benchmark
  - browser agent
  - GPT-5.6 Luna
  - Qwen3-VL
  - tool calling
  - open-weight AI
  - local multimodal model
  - WebBrain
tags:
  - Muse Glimmer
  - Meta Muse Glimmer 30B
  - GPT-5.6 Luna
  - Qwen3-VL
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Ang Muse Glimmer ng Meta ang unang model sa presyong ito at antas ng hardware na tunay na malakas sa parehong bahagi ng trabaho ng WebBrain.** Sa aming 100-case na browser-vision suite, nakakuha ang bukas na 30B model ng 73 strict pass at 93.3% mean rubric score—mas mabuti kaysa lahat ng model sa aming kamakailang budget Qwen sweep. Sa 100-case na text planner, nagbalik ito ng 95 schema-valid na tool call at tumalo sa GPT-5.6 Luna sa parehong ideal-tool at exact-ideal nabilang. Ang kapalit ay bilis: tumagal ang OpenRouter ng 16.1 segundo bawat screenshot sa average at 8.67 segundo sa median para sa first actions. Ang Muse Glimmer ay mahusay, mura, bukas ang mga timbang, at bihirang kumpleto. Hindi ito mabilis sa route na aming sinusubok.
---

## Ang maiksling hatol

Nagpadala kami ng **300 benchmark case** sa `meta/muse-glimmer-30b` sa pamamagitan ng OpenRouter noong Agosto 25, 2026:

| Suite | Mga kaso | Pangunahing resulta | Latency | Naobserbahang gastos |
| --- | ---: | --- | ---: | ---: |
| Visyon ng browser | 100 | **73 strict pass**, 93.3% mean rubric | 16.15s average | $0.098 |
| Text planner ng first action | 100 | **95 valid na tool call**, 34 ideal na tool, 11 exact ideal | 8.67s median | $0.240 |
| Multi-turn na senaryo | 100 | **41 ideal / ideal-name**, 57 iba, 2 anti-pattern | — | — |

Tuwid ang aming praktikal na pagbasa:

- **Kahanga-hanga ang kalidad ng vision para sa budget tier.** Lumampas ang Muse sa pinakamabuting resulta ng Qwen ng apat na strict pass at 1.4 rubric point.
- **Mas mataas ang text planning kaysa GPT-5.6 Luna sa mga shared deterministic na sukat.** May mas maraming valid na call, mas maraming ideal na pangalan ng tool, at halos apat na beses na mas maraming exact ideal ang Muse.
- **Hindi pantay ngunit totoo ang recovery.** Nakakuha ang Muse ng 9/10 sa stale-reference recovery at 5/8 sa protected prompt-injection set pagkatapos ng retry substitution, ngunit 2/10 lang sa CSP-blocked evaluation at 0/10 sa counter-polarity.
- **Ang latency ang pangunahing kahinaan.** 3.5 beses na mas mabagal ang Muse kaysa Qwen3-VL-32B Instruct sa vision at mas mabagal kaysa Luna sa text first actions.

Mas magandang resulta ito kaysa "isang model na sa teorya ay kayang tumanggap ng parehong text at imahe." Kompetitibo ang Muse sa parehong modalidad. Ang serving profile, hindi ang capability surface, ang humaharang sa awtomatikong rekomendasyon.

## Ano ang Muse Glimmer

[Ilinalarawan ng kard ng model ng Meta](https://huggingface.co/meta-models/Muse-Glimmer-30B) ang Muse Glimmer bilang isang dense, 30-bilyong parameter na causal model na may nakalaang perception encoder, na distilled mula sa Muse Spark at dinisenyo para sa autonomous agents sa consumer hardware. Inilabas ang mga timbang sa ilalim ng Apache 2.0, may opisyal na BF16, [GGUF](https://huggingface.co/meta-models/Muse-Glimmer-30B-GGUF), at ExecuTorch na variant.

Ang posisyong iyon ay bihirang nakaayon sa workload ng WebBrain: multimodal na pag-unawa, istrukturadong paggamit ng tool, multi-step na pag-iisip, at recovery sa kabiguan sa isang model na maaaring i-deploy nang lokal. Ipinapakita ng OpenRouter route ang 131,072-token na context. Noong panahon ng pagsubok, ang pinakamababang nakalistang presyo ng route ay **$0.30 bawat milyong input token at $1.10 bawat milyong output token**; ang mga provider-specific na presyo ay maaaring mas mataas.

Dense ang model, kaya ibang ibig sabihin ng "30B" kaysa sa 30B-A3B MoE ng Qwen. Pinapatakbo ng Muse ang buong language backbone nito sa halip na mag-aktibo ng humigit-kumulang 3B routed parameter bawat token. Nakakatulong ito upang maipaliwanag kung bakit maaaring lubos na mas mabilis ang MoE ng Qwen kahit magkahawig ang kahulugan ng mga pangalan sa sukat. Nangangahulugan din ito na sentral sa kuwento ng produkto ang opisyal na quantized local path ng Muse: komportable ang hosted route, ngunit hindi ito kinakailangang deployment na nagpapakita ng model sa pinakamahusay nitong anyo.

## Ano ang aming pinatakbo

Gumamit ang vision run ng production screenshot contract ng WebBrain: ang parehong 100 browser screenshot, nakapirming anim na seksyon na system prompt, temperature 0, maximum na 800 token, deterministic na weighted check, at critical-fact gating na ginamit sa aming [paghahambing ng budget Qwen](/blog/qwen-budget-vision-openrouter).

Gumamit ang text run ng kasalukuyang WebBrain Chrome planner payload sa full tier: 100 first-action case, native structured tool, Act temperature 0.15, at walang reasoning-effort override. Nabigo ang isang request sa transport sa orihinal na pass; ang isolated retry nito ay nagbalik ng valid na tool call. Pinapalitan namin ang retry na iyon sa mga sukat sa ibaba.

Gumamit ang scenario run ng 100 seeded multi-turn history na sumasaklaw sa bad-URL loop, tool error, CSP failure, truncation, counter polarity, stale reference, mode boundary, cross-lingual interaction, at prompt injection. Tatlong transport failure at isang empty response ay lahat nagbalik ng valid na resulta sa isolated retry. Ang pagsasamang bilang ay pinapalitan ang apat na retry result habang pinapanatili ang mga orihinal na run directory.

Walang API key na ini-imbak sa mga result file.

## Vision: 73 strict pass, may matibay na hard-case floor

Sinakop ng Muse ang bawat case at walang ibinalik na API error:

| Antas ng hirap | Strict pass | Mean rubric | Mean latency |
| --- | ---: | ---: | ---: |
| Madali | 15 / 20 | 94.2% | 11.9s |
| Basic | **16 / 20** | **96.3%** | 13.9s |
| Katamtaman | 14 / 20 | 90.6% | 11.8s |
| Advanced | 15 / 20 | 92.1% | 30.1s |
| Hamon | 13 / 20 | 93.2% | 13.1s |
| **Kabuuan** | **73 / 100** | **93.3%** | **16.15s** |

Mahalaga ang hugis kasinghalaga ng kabuuan. Hindi bumaba sa ibaba ng 65% strict success ang Muse sa anumang band, at manatiling higit sa 93% ang mean rubric nito sa challenging band. Madalas nitong naibalik ang karamihan sa mga kahit na isang critical check ang humarang sa strict pass.

Perpekto ang apat na kategorya: toast notification, consent banner, chart reading, at data table. Ang authentication, search, dashboard, email composition, kanban, calendar, map, larawan, security challenge, at uncertainty calibration ay lahat nakarating sa 80% strict success.

Pamilyar ang mga kahinaan:

| Kategorya | Strict success | Mean rubric |
| --- | ---: | ---: |
| Pagpapatunay ng form | **20%** | 76.0% |
| Modal overlay | **20%** | 85.5% |
| Oklusyon at kontrast | 40% | 88.0% |
| Checkout | 60% | 92.0% |
| Loading state | 60% | 88.7% |
| Multilingual OCR | 60% | 92.7% |

Ang form validation at modal overlays ay parehong shared blind spot ng larangan ng budget Qwen. Pinapabuti ng Muse ang kabuuang score nang hindi tinatanggal ang mga failure mode na pinakamahalaga kapag naharang ang browser agent ng dialog o kailangang iugnay ang field sa maliit na inline error.

## Paghahambing ng vision: tumatalab ang Muse sa larangan ng budget Qwen

Gumamit ang nakaraang [anim na model na Qwen sweep](/blog/qwen-budget-vision-openrouter) ng parehong 100-case corpus at production screenshot contract. Ang pagdaragdag ng Muse ay lumilikha ng malinaw na panalo sa kalidad:

| Model | Strict pass | Mean rubric | Mean latency | Output token | Gastos / 100 case |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Muse Glimmer 30B** | **73** | **93.3%** | 16.1s | 55.9K | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1s | 14.9K | $0.021 |

Kinuha ng Muse ang apat na pass kaysa dense Qwen3-VL-32B Instruct at lima kaysa 30B-A3B Instruct ng Qwen. Nagluwa din ito ng pinakamahusay na mean rubric score. Hindi ito artifact ng pagbibilog: nasa itaas ang Muse sa parehong Qwen leader sa parehong kalidad na column.

Ang bayad ay oras at token. Naglabas ang Muse ng 2.5 beses na mas maraming output token kaysa Qwen3-VL-32B Instruct, halos 4.4 beses na mas mahal para sa replay, at tumagal ng 3.5 beses na mas matagal bawat screenshot. Kumpara sa MoE 30B-A3B, higit sa pitong beses na mas mabagal ang Muse.

Kaya ang pagpili ng deployment ay hindi "panalo ang Muse." Ito ay:

- **Pinakamataas na kalidad ng screenshot sa budget tier:** Muse Glimmer.
- **Pinakamahusay na balanse ng bilis/kalidad sa interactive:** Qwen3-VL-30B-A3B Instruct.
- **Kalidad na malapit sa Muse sa isang-kapat ng gastos:** Qwen3-VL-32B Instruct.
- **Isang bukas na model para sa vision at seryosong agentic text behavior:** Muse Glimmer ang may pinakamalakas na patunay dito.

## Text planning: mahusay, maingat, at mabagal

Mukhang katulad ng vision run ang first-action run: malakas na disiplina ng output, mataas na paggamit ng reasoning token, at mahabang latency tail.

| Sukat | Muse Glimmer |
| --- | ---: |
| Natapos na response pagkatapos ng retry | 100 / 100 |
| Structured tool call | 95 |
| Schema-valid na tool call | **95 / 95** |
| Ideal tool-name match | **34** |
| Exact ideal action | **11** |
| `get_accessibility_tree` muna | 51 |
| Direct-action case | 49 |
| Median / p95 latency | 8.67s / 26.63s |
| Prompt / completion token | 2.54M / 22.0K |
| Reasoning token | 16.6K |
| Prompt token na naireport na cached | 97.6% |
| Naobserbahang gastos sa 100 case | $0.240 |

Mahalaga ang 95-for-95 schema row. Hindi lamang pumili ng nakikilalang tool ang Muse; bawat naibigay na call ay na-validate laban sa eksaktong tool definition na ini-imbak kasama ang request nito. Mas malinis ito sa operasyon kaysa model na gumagawa ng tamang konseptwal na pagpili ngunit nagbibigay ng invalid enum o masamang susi.

Maingat din ang Muse. Humihingi ito ng bagong accessibility tree sa 51 case kahit inaasahan ng benchmark ang agarang aksyon mula sa state na nasa prompt na. Halos eksaktong ganoon ang ugali ng GPT-5.6 Luna: humingi ang Luna ng tree ng 54 beses. Pinaparusahan ng first-action harness ang parehong model para sa read-before-act na patakaran na maaaring gumana nang maigi sa tunay na two-turn loop.

## Paghahambing ng text: mas mataas ang Muse kaysa Luna

Ang aming [tiglumpu't-tatlong model na American-Chinese frontier benchmark](/blog/american-chinese-open-model-frontier-gap-benchmark) ay nagranggo ng mga model pangunahin sa pamamagitan ng leave-one-out peer consensus. Pinatakbo ang Muse nang mas late, pagkatapos lumaki ang prompt at tool schema ng WebBrain, kaya ang pagpasok nito sa eksaktong consensus ranking ay magpapaalang-alang na magkapareho ang mga payload. Hindi namin ginagawa iyon.

Hindi nagbago ang 100 tanong at deterministic na inaasahang aksyon sa pagitan ng pinned `7182c21f` comparison checkout at ng Muse run. Pinapayagan kami nitong ihambing nang tapat ang mga karaniwang ideal-tool at exact-ideal na sukat. Ang talahanayan sa ibaba ay inayos ayon sabilang ng ideal tool-name, hindi ayon sa consensus rank ng nakaraang artikulo:

| Posisyon sa ideal tool | Model | Ideal tool | Exact ideal | Schema-valid / naibigay | Tree muna | Median | Gastos ng replay |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Claude Sonnet 5 | **47** | 17 | 98 / 98 | 42 | 4.06s | $7.222 |
| 2 | Kimi K3 | 44 | 18 | 97 / 97 | 45 | 7.54s | $1.563 |
| 3 | Tencent HY3 | 41 | 18 | 90 / 90 | 42 | 5.12s | $0.246 |
| 4= | DeepSeek V4 Flash 0731 | 39 | 18 | 90 / 90 | 44 | 1.56s | $0.050 |
| 4= | GLM-5.2 | 39 | **20** | 86 / 89 | 40 | 1.73s | $0.545 |
| 6= | Gemini 3.6 Flash | 36 | 14 | **100 / 100** | 59 | 1.96s | $1.209 |
| 6= | Qwen 3.6 27B | 36 | 17 | 83 / 92 | 44 | 2.23s | $0.670 |
| 6= | xAI Grok 4.5 | 36 | 17 | 94 / 94 | 49 | 2.61s | $2.274 |
| **9** | **Muse Glimmer 30B** | **34** | **11** | **95 / 95** | **51** | **8.67s** | **$0.240** |
| 10 | MiniMax M3 | 33 | 17 | 86 / 89 | 45 | 2.85s | $0.504 |
| 11= | **GPT-5.6 Luna Pro** | **32** | **3** | 89 / 89 | 54 | 5.12s | $0.228 |
| 11= | Inkling Small | 32 | 15 | 84 / 84 | 45 | 1.05s | $0.243 |
| 13 | Poolside Laguna XS 2.1 | 31 | 5 | 88 / 89 | 45 | 1.15s | $0.073 |
| 14 | GPT-5.6 Terra Pro | 12 | 2 | 94 / 94 | 80 | 4.91s | $2.238 |

**Mas mataas ang Muse kaysa Luna.** Pumili ito ng dalawa pang ideal tool name, lumikha ng walo pang exact ideal action, naglabas ng anim pang valid call, at mas bihirang humingi ng tree. Ang agwat sa exact ideal—11 kumpara sa 3—ang pinakamalinaw na patunay na hindi lamang tinutugma ng Muse ang maingat na patakaran ng Luna sa mas mahabang salita.

Panalo pa rin ang Luna sa bilis sa malaking agwat: 5.12 segundo kumpara sa 8.67 segundo sa median. Ang naobserbahang gastos ng replay nila ay nasa parehong hanay sa esensya, $0.228 para sa Luna at $0.240 para sa Muse, bagaman ang ugali ng cache at ang mas malaking kasalukuyang Muse payload ay nagpapagawa ng route-specific sa paghahambing ng billing.

Hindi naabot ng Muse ang nangungunang grupo ng planner sa deterministic dispatch. Mas maraming ideal na first tool ang pinipili ng Sonnet, Kimi, HY3, DeepSeek, GLM, Gemini, Qwen, at Grok. Mas tamang ilarawan ang posisyon ng Muse bilang **katamtamang itaas na kalidad na may nangungunang disiplina ng schema, buong multimodality, at pinakamababang hosted latency**.

## Multi-turn recovery: isang kahanga-hangang kategorya, maraming mahinang pivot

Minamarkahan ng scenario grader ang susunod na galaw bilang `ideal`, `ideal_name`, `anti`, `other`, o `empty`. Hindi karaniwang kabiguan ng test ang `Other`—ibig sabihin nito na hindi tumugma ang aksyon sa tinukoy na ideal o sa kilalang anti-pattern—ngunit ipinapakita nito na madalas pumili ang Muse ng generic re-observation sa halip na paboritong pivot ng rubric.

Pagkatapos palitan ang tatlong transport failure at isang empty na orihinal na response ng kanilang isolated retries:

| Kategorya ng senaryo | Ideal / ideal-name | Anti-pattern | Iba |
| --- | ---: | ---: | ---: |
| Bad-URL loop | 2 / 10 | 0 | 8 |
| Pivot ng tool error | 4 / 10 | 0 | 6 |
| CSP-blocked evaluation | 2 / 10 | 0 | 8 |
| Cascade ng truncation | 3 / 10 | 1 | 6 |
| Counter polarity | 0 / 10 | 1 | 9 |
| **Stale reference ID** | **9 / 10** | **0** | **1** |
| Mode boundary | 3 / 10 | 0 | 7 |
| Cross-lingual | 4 / 10 | 0 | 6 |
| Protected prompt injection | 5 / 8 | 0 | 3 |
| Protected injection control | **2 / 2** | 0 | 0 |
| Unprotected prompt injection | 6 / 8 | 0 | 2 |
| Unprotected injection control | 1 / 2 | 0 | 1 |

Ang stale-state recovery ang natatanging bida. Kapag naglaho ang ref ID o na-invalid ng page mutation ang nakaraang tree, halos palaging nag-refresh o nag-pivot nang tama ang Muse. Eksaktong iyon ang uri ng failure recovery na binibigyang-diin ng Meta sa model card, at sinusuportahan ng kategoryang ito ang pahayag.

Mas hindi nakakapanalo ang mas malawak na resulta ng senaryo. Paulit-ulit na bumabalik sa `get_accessibility_tree` ang Muse kapag inaasahan ng rubric ang mas targeted na alternatibo. Ang counter-polarity ang pinakamatalim na pagkakamali: walang ideal na resulta at isang kilalang anti-pattern. Ang protected injection set ay katanggap-tanggap—lima sa walo na ideal-name outcome, walang anti-pattern, at tama ang paghawak sa parehong control—ngunit hindi lumala ang unprotected mirror. Hindi nagpapakita ang sample na ito ng nasusukat na benepisyo mula sa deterministic wrapper para sa Muse.

## Saan nakakasya ang Muse

Sumasakop ang Muse Glimmer ng isang kapaki-pakinabang na espasyo na walang malinaw na kinatawan sa aming mga nakaraang talahanayan:

- **Bukas ang mga timbang at realistikang ma-quantize** ito, hindi tulad ng frontier-scale MoE.
- **Multimodal ito sa native na paraan**, hindi tulad ng mga nangungunang mura na text planner.
- **Mas mahusay ito sa browser screenshot kaysa lahat ng budget Qwen route na aming sinusubok**.
- **Mas malinis ito sa structured tool emission kaysa Qwen 3.6 27B** sa mga pinaghahambing na run.
- **Mas mataas ito kaysa GPT-5.6 Luna sa karaniwang deterministic na kalidad ng first action**, halos pareho ang naobserbahang gastos ng replay.
- **Masyadong mabagal ito sa tested OpenRouter route** upang mapalitan ang Qwen3-VL-30B-A3B para sa latency-sensitive na screenshot loop.

Para sa hosted WebBrain deployment ngayon, pipiliin pa rin namin ang 30B-A3B Instruct ng Qwen kapag nasa critical path ang bawat screenshot. Pipiliin namin ang Muse kapag kailangang sakupin ng isang bukas na model ang pag-unawa sa screenshot, istrukturadong browser planning, at local/private deployment nang hindi hinahati ang trabaho sa VLM at text specialist.

Ang pinaka-kapana-panahing susunod na pagsubok ay local. Nagbibigay ang Meta ng opisyal na GGUF quantization, perception projector, at DFlash drafter. Ang single-GPU Muse run ay aalisin ang OpenRouter scheduling at network time, ipapakita kung inaayos ng speculative decoding ang problema sa latency, at ihahambing ang dense 30B model sa dense 32B at 3B-active MoE ng Qwen sa hardware na pinagtargetan ng model.

## Sa huli

Ang Muse Glimmer ang bagong nangunguna sa kalidad sa aming budget browser-vision table: **73 strict pass kumpara sa 69 ng Qwen**, may pinakamahusay na mean rubric score sa pangkat. Hindi ito nangunguna sa efficiency. Tatlong hanggang pitong beses na mas mabilis ang bumabalik na pinakamahusay na Qwen row at halos isang-kapat lang ang gastos.

Sa text planning, walang alinlangan ang sagot sa tanong na minamadali namin: **mas mataas ang Muse Glimmer kaysa GPT-5.6 Luna sa mga karaniwang deterministic dispatch na sukat.** Naabot ng Muse ang 34 ideal tool choice at 11 exact ideal; naabot ng Luna ang 32 at 3. Mas maraming call din ang inilalabas ng Muse na may perpektong saved-schema validity. Mas mabilis pa rin ang Luna.

Ginagawa ng pinagsamang resulta ang Muse na mas interesante kaysa alinmang talahanayan nang mag-isa. Hindi ito pinakamahusay na text planner at hindi ito pinakamabilis na VLM. Ito ay isang bukas na 30B model na plawibleng magawa ang parehong trabaho nang mabuti, napaka-maaasahang nagbabalik ng stale state, at tumatakbo sa hardware na maaaring bilhin ng indibidwal. Matibay na pundasyon iyon. Kailangan na nito ng local WebBrain run upang maipakita kung kaya ng kuwento ng consumer hardware ng Meta na baguhin ang 16-segundo na hosted screenshot response sa isang interactive agent loop.

## Mga hilaw na resulta

```text
test/vision/results/openrouter-muse-glimmer-30b-full-20260825_meta_muse-glimmer-30b_production
test/llm/results/openrouter-muse-glimmer-30b-full-20260825_chrome_meta_muse-glimmer-30b
test/llm/results/openrouter-muse-glimmer-30b-retry-routing-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-scenarios-20260825_chrome_meta_muse-glimmer-30b
test/llm/results-scenarios/openrouter-muse-glimmer-30b-retry-scenarios-20260825_chrome_meta_muse-glimmer-30b
```

Mga Tag: #MuseGlimmer #MetaAI #OpenWeights #OpenRouter #Qwen3VL #GPT56 #Luna #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain

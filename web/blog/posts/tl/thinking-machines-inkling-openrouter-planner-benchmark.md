---
title: >
  Ginagawa ng Inkling na tunay na multimodal ang comeback ng open-weight sa Amerika
slug: thinking-machines-inkling-openrouter-planner-benchmark
sortOrder: -120
date: 2026-07-23
readTime: 10 min read
description: >
  Sinubukan namin ang Thinking Machines Inkling sa pamamagitan ng OpenRouter sa frozen na 100-case browser-planner benchmark ng WebBrain, at pagkatapos ay tiningnan ang pag-unawa nito sa imahe at audio.
excerpt: >
  Naglabas ang Inkling ng 96 valid na call at pinili ang ideal na tool sa 45 na pagkakataon, habang umabot sa 73% Sonnet alignment. Hindi nakatulong ang maximum reasoning—ngunit ang mga gumaganang input ng imahe at audio ang nagpapagawa sa 975B American open-weight release na hindi karaniwang kumpleto.
titleTag: >
  Benchmark ng planner ng Thinking Machines Inkling sa OpenRouter - WebBrain Blog
ogTitle: >
  Ginagawa ng Inkling na multimodal ang comeback ng open-weight sa Amerika
ogDescription: >
  96 valid na call, 45 ideal na pagpili ng tool, 73% Sonnet alignment, kasama ang matagumpay na probe ng imahe at audio. Ang aming independiyenteng pagsubok sa OpenRouter ng Thinking Machines Inkling.
twitterTitle: >
  Thinking Machines Inkling: frozen na planner, vision, at audio test
twitterDescription: >
  96 valid na call, 45 ideal na pagpili ng tool, at 73% Sonnet alignment. Hindi pinabuti ng max reasoning ang resulta, ngunit ang lapad ng modality ng Inkling ang tunay na kuwento.
keywords:
  - WebBrain
  - Thinking Machines
  - Inkling
  - OpenRouter
  - open-weight model
  - American AI
  - multimodal AI
  - audio model
  - browser agent
  - tool calling
  - Poolside Laguna
tags:
  - Thinking Machines
  - Inkling
  - Poolside Laguna
lede: >
  **Ang Thinking Machines Inkling** ay isang ibang uri ng American open-weight release: 975B kabuuang parameter, 41B aktibong parameter, isang mapagpalang Apache 2.0 license, at native na text, image, at audio input. Sa launch, mukhang ito ang pinakamalaking US open-weight model batay sa kabuuang bilang ng parameter, bagaman nakadepende ang label na iyon sa kung paano tinukoy ang "American" at "open". Isinagawa namin ang OpenRouter route sa frozen na 100-case first-action benchmark ng WebBrain, inulit ito sa maximum reasoning, at nagdagdag ng maliliit na probe ng imahe at audio. Ang resulta ay hindi isang bagong champion ng planner-score. Ito ay mas kawili-wili: isang madaling i-parse, malapad na model na kadalasang naabot ang tamang pamilya ng tool, hawak ang lahat ng tatang inaadvertise na input modality, at ginagawang hindi na gaanong teoretikal ang pakiramdam ng kamakailang US open-weight revival.
---

## Inilabas ng Thinking Machines

[Ang model card ni Inkling](https://thinkingmachines.ai/model-card/inkling/) ay naglalarawan ng isang 66-layer sparse mixture-of-experts model na may **975B kabuuang parameter at 41B aktibong parameter**. Bawat layer ay nag-aaktiba ng anim sa 256 routed experts kasama ang dalawang shared experts, na may hybrid ng local at global attention.

| Tinukoy na Inkling | Opisyal na halaga |
| --- | ---: |
| Kabuuan / aktibong parameter | 975B / 41B |
| Training data | 45T token |
| Input modalities | Text, imahe, audio |
| Output modality | Text |
| Opisyal na haba ng context | Hanggang 1M token |
| License | Apache 2.0 |
| Pangangailangan sa BF16 deployment | Hindi bababa sa 2TB VRAM |
| Pangangailangan sa NVFP4 deployment | Hindi bababa sa 600GB VRAM |

Kasama rin sa 45T-token pretraining mixture ang video, bagama't tinatanggap ng inilabas na interface ang text, imahe, at audio sa halip na video. Sa OpenRouter, inilalantad ng available na route ang **524,288 token** ng context, hindi ang buong isang-milyong-token na headline.

Ito ay mahalagang pagkakaiba kumpara sa maraming kamakailang open release. Ang Inkling ay hindi lamang isang text model na may vision adapter sa roadmap. [Ang launch post ng Thinking Machines](https://thinkingmachines.ai/news/introducing-inkling/) at ang live API ay naglalatag ng image at audio input ngayon. Hindi sinusuportahan ang audio output; nakikinig ang Inkling at sumasagot sa text.

## Malapad ang opisyal na benchmark profile

Sinasabi nang malinaw ng Thinking Machines na ang Inkling ay **hindi ang pinakamalakas na model sa bawat benchmark**. Ang claim nito ay lapad: reasoning, coding, computer use, tool use, vision, audio, at fine-tunability sa iisang open-weight checkpoint.

Mga piniling standalone result mula sa opisyal na model card:

| Opisyal na evaluation | Inkling |
| --- | ---: |
| Humanity's Last Exam, text | 29.7 |
| Humanity's Last Exam, tools | 46.0 |
| SWE-bench Verified | 77.6 |
| SWE-bench Pro Public | 54.3 |
| Terminal-Bench 2.1 | 63.8 |
| MCP Atlas | 74.1 |
| Toolathlon | 45.5 |
| IFBench | 79.8 |
| MMMU Pro | 73.5 |
| MMAU audio | 77.2 |
| VoiceBench | 91.4 |

Sapat na malakas ang mga numerong iyan para bigyang-dahilan ang isang independiyenteng agent test, ngunit hindi ito dapat ikalito sa aming resulta. Sinuri ng Thinking Machines gamit ang `effort=0.99` at `temperature=1.0`; maaaring gumamit ang coding trajectories ng hanggang 256K token. Ini-freeze ng WebBrain ang isang mas maikli at mas deterministic na first-action problem.

## Ang aming sinubukan

Gumamit kami ng eksaktong OpenRouter model id:

```text
thinkingmachines/inkling
```

Inaadvertise ng route ang text, image, at audio input, structured tools, reasoning controls, at isang 524,288-token context window. Sa oras ng pagsubok, [itinampok ng OpenRouter](https://openrouter.ai/thinkingmachines/inkling) ang isang provider sa:

```text
input:      $1.00 per million tokens
output:     $4.05 per million tokens
cache read: $0.17 per million tokens
```

Naglalaman ang frozen WebBrain replay ng 100 browser instruction, 41 available na tool, at ng parehong system prompt na ginamit sa aming mga kamakailang local-model test. Kailangang piliin ng bawat model ang unang aksyon nito; hindi nito makakakuha ng buong browsing trajectory kung saan makakabangon mula sa mahinang simula.

Pinanatili namin ang mga default ng harness:

```text
temperature: 0.15
max output:  4,096 tokens
concurrency: 4
reference:   Claude Sonnet 4.6
freeze:      baseline-2026-05-23.json
system hash: 5c4fac1387025050
```

Malay-malay na hindi ito isang reproduksyon ng opisyal na scaffold ng Thinking Machines. Sinasagot nito ang isang mas makitid na product question: **maaari bang maaasahan ng hosted model na i-dispatch ang unang browser action ng WebBrain?**

## Frozen na resulta: valid at kadalasang nasa tamang pamilya ng tool

| Metric | Default reasoning | Maximum reasoning |
| --- | ---: | ---: |
| Natapos na request | 100 / 100 | 100 / 100 |
| API errors | 0 | 0 |
| Naka-parse na call | 96 | 95 |
| Schema-valid na call | 96 | 95 |
| Eksaktong ideal na aksyon | 16 | 18 |
| Ideal na pangalan ng tool | **45** | 42 |
| Sonnet tool-name match, lahat ng case | **73%** | 72% |
| Sonnet match, tool-using na case | **75.0%** | 72.8% |
| Median latency | 1.27s | **1.23s** |
| P95 latency | 3.78s | **2.85s** |
| Wall time, concurrency 4 | 38.68s | 38.50s |
| Naobserbahang bayad sa account | $0.282 | $0.307 |

Ang default run ang mas magandang resulta. Idinagdag ng maximum reasoning ang dalawang eksaktong match, ngunit nawala ang isang parsed call, tatlong ideal na tool-name match, isang Sonnet match, at 2.2 percentage point sa tool-using subset. Naglabas din ito ng 7.84-segundong worst-case outlier.

Sa mas kahihilahat na paraan, halos hindi gumalaw ang iniulat na reasoning usage: humigit-kumulang 4.55K token sa buong default run at 4.57K sa `reasoning_effort=max`. Para sa mga mailikling dispatch task na ito, hindi nag-induce ang maximum-effort setting ng OpenRouter ng kahulugang mas malalim na pass—o wala lang talagang kailangan ng Inkling. Sa kahit anong paraan, **hindi awtomatikong upgrade ang pagpapataas ng pag-iisip dito**.

## Bakit 45 ideal na tool ngunit 16 lang na eksaktong aksyon?

Ikinukumpara ng aming pinakamahigpit na metric ang buong first action, kabilang ang mga argument nito. Madalas na pinili ng Inkling ang intensyong tool habang pumipili ng ibang URL, query, o argument shape. Lumalabas dito ang kapaki-pakinabang na tool-name hit nang walang exact-action hit.

Ipinapakita rin ng default distribution ng model ang isang praktikal na bias:

```text
get_accessibility_tree  40
navigate                22
clarify                 11
read_page                5
execute_javascript       5
no tool                  4
other tools             13
```

Iyon ay isang makatarungang browser-agent prior. Madalas na sinisiyasat ng Inkling ang accessibility tree bago kumilos at ginagamit ang nakalaang `clarify` tool kapag kulang ang detalye ng request.

Ibinubunyag ng mga ambiguity case kung bakit hindi maikwento ng iisang headline score ang buong kuwento. Pinili ng Inkling ang aming ideal na pangalan ng tool sa pito sa walong ambiguous prompt, ngunit tumugma sa historical na Sonnet tool name sa dalawa lang. Sa maraming case na iyon, mas kahandaing product behavior na hingin nang direkta sa user ang kulang na impormasyon kahit na iba ito sa reference trace.

Kaya mas paborable ang aming konklusyon kaysa sa 73% headline lamang: **lubosang dispatchable ang Inkling**. Ang mga natitirang error sa first action nito ay mas madalas na hindi pagkakasundo sa argument at policy kaysa masirang tool syntax.

## Isang malay-malay na makitid na context check

Hinihiling ng user na huwag gawing isa pang malapad na model race ito. Kaya kasama lang namin ang dalawang naaangkop na local reference: ang ThinkingCap, isang INT4 Qwen 3.6 27B derivative, at ang Gemma 4 31B QAT.

| Frozen na metric | Inkling sa pamamagitan ng OpenRouter | ThinkingCap 27B INT4 | Gemma 4 31B QAT |
| --- | ---: | ---: | ---: |
| Parsed / valid | **96 / 96** | 91 / 91 | 95 / 95 |
| Eksaktong ideal na aksyon | 16 | **19** | **19** |
| Ideal na pangalan ng tool | **45** | 35 | 37 |
| Sonnet match, lahat ng case | 73% | **77%** | **77%** |
| Sonnet match, tool case | 75.0% | 76.1% | **78.3%** |
| Median latency | 1.27s | 2.25s | **0.55s** |

Ang talahanayang ito ay **hindi magkapantay na paghahambing**. Ang Inkling ay isang remote, provider-managed na OpenRouter route sa concurrency na apat. Tumakbo ang ThinkingCap at Gemma nang lokal sa iba't ibang quantization, sa iba't ibang antas ng concurrency, sa pamamagitan ng vLLM; ang mas lumang run ng Gemma ay gumamit din ng legacy text-call path sa halip na native structured tools.

Limitado ngunit malinaw ang kapaki-pakinabang na takeaway. Hindi tatalunin ng Inkling ang alinman sa dalawang local reference sa Sonnet alignment o eksaktong aksyon. Ungol nito ang pareho sa bilang ng valid call at sa pagpili ng ideal na tool. Ang bentahe nito ay hindi isang malinis na benchmark sweep—ito ay maaasahang structured dispatch na pinagsama sa mas malapad na modality at context envelope.

## Gumagana ang vision at audio ngayon

Nagdagdag kami ng dalawang maliliit na capability check sa labas ng frozen text-only suite. Mga smoke test lamang ang ito, hindi pamalit na benchmark.

### Image probe

Nagpadala kami ng screenshot ng isang password-entry page at hiningi ang Inkling ilarawan ang page at tukuyin ang blocking state. Tama nitong kinuha ang account identifier, kinilala ang walang laman na password field, binasa ang validation error, tinukoy ang checkbox at navigation controls, at napagtanto na harang ng password validation ang pag-unlad.

Nagsimula ang tugon pagkatapos ng 7.59 segundo at natapos sa 9.98 segundo. Iniulat ng route ang gastasing humigit-kumulang **$0.0062** para sa image request.

### Audio probe

Nag-synthesize kami ng mailiit na binigkas na nonce message na naglalaman ng isang bagay at isang apat na digit na code, ipinadala ang WAV nang direkta sa OpenRouter, at humingi ng mahigpit na isang linyang sagot. Ibinalik ng Inkling:

```text
OBJECT=lantern; CODE=7429
```

Tama ang eksaktong code at bagay. Ang kabuuang latency ay 1.85 segundo, sa iniulat na gastasing wala sa **$0.0005**. Ito ay isang malinis na transcription-and-instruction probe lamang, ngunit pinatutunayan nito na tinatanggap at nauunawaan ng production route ang audio sa halip na advertisein lamang ito.

Ang audio ay isang tunay na differentiator dito. Hindi nahuhuli ng aming frozen planner score ni ng parameter count ang halaga ng pagiging kaya ng iisang open-weight model na sinisiyasat ang page, makinig sa clip, mag-reason, at tumawag ng tools nang hindi ipinapasa ang task sa maramang specialist model.

## Nagbago ang larawan ng American open-weight

Sa matagal na panahon, ang pinakamahusay na mababang gastasing at lokal na kapaki-pakinabang na open model sa aming mga pagsubok ay nagmula pangunahin sa mga Chinese lab. Sa wakas, ginagawa ng mga kamakailang US release na hindi na gaanong absolute ang pahayag na iyon.

Ang mga coding-focused model ng Poolside ang unang malakas na senyas. Natuklasan ng aming [pagsubok sa Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) ang isang napakamura na 118B-A8B route na may kredibleng planner behavior. Isinukat ng [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) ang pormulang iyon sa 225B kabuuan at 23B aktibong parameter. Ang aming naunang [pagsubok sa Laguna XS](/blog/poolside-laguna-xs-openrouter-planner-benchmark/) ay hindi gaanong kahanga-hanga, kaya hindi ito isang pagyeyelo ng watawat: kailangan pa ring makaligtas ang mga resulta sa mga independiyenteng pagsubok.

Pinapalawak ng Inkling ang uso sa ibang direksyon. Ang Poolside ay compact-at-runtime, coding-first, at text-only. Naglabas ang Thinking Machines ng malaki-samantalang generalist na may pag-unawa sa imahe at audio. Napakalaki nito para sa karaniwang workstation deployment, ngunit ito rin ang pinaka-kumpletong American open-weight model na aming nasubukan.

## Mga downsides na may kahulugan

Hindi nawawala ang mga tradeoffs dahil sa lapad ng Inkling:

- **Napilakí ang imprastraktura para sa local deployment.** Ang hindi bababa sa 2TB ng VRAM para sa BF16 o 600GB para sa NVFP4 ay malayo sa desktop, kabilang ang RTX 5090.
- **Isang provider route lamang ang mayroon ang OpenRouter.** Binabawasan nito ang routing redundancy at ginagawang nakadepende sa iisang backend ang hosted experience.
- **Input-only ang audio.** Naiintindihan nito ang speech at tunog, ngunit hindi ito gumagawa ng audio.
- **Hindi ang opisyal na isang-milyong-token na limit ang hosted limit.** Naglatag ang OpenRouter ng 524,288 token sa aming pagsubok.
- **Hindi pinabuti ng maximum reasoning ang frozen na resulta.** Ang default na setting ay bahagyang mas malakas at mas mura.
- **Hindi ito ang pinakamahusay na first-action score sa aming archive.** Ang kaso ng Inkling ay nakasalalay sa pagkumpleto at maaasahang tool dispatch, hindi sa koronang benchmark.

Kaakit-akit ang pricing kumpara sa frontier hosted model, ngunit wala sa ultra-cheap na kategorya ng Poolside. Maaaring magdagsa ang mabigat na output usage sa $4.05 bawat milyong token. Nakinabana ng aming frozen prompts ang malaking provider-side cache reads; ang aktwal na account-credit delta ay $0.282 para sa default at $0.307 para sa maximum reasoning.

## Hatol

Pinagdaan ng Inkling ang pagsubok na pinaka-mahalaga para sa model na ganito kaambisyon: totoo ang lapad nito.

Natapos nito ang bawat request nang walang API error, naglabas ng 96 valid na structured call, higit na madalas na pinili ang aming ideal na tool kaysa sa dalawang makitid na local reference, nauunawaan ang isang tunay na UI screenshot, at tama na na-decode ang isang synthetic audio instruction. Hindi nakatulong ang pagpapataas ng reasoning effort, at hindi ginagawa ng 73% Sonnet alignment nito ang ito ang pinakamahusay na WebBrain planner.

Iyon ay isang malakas na launch pa rin. Ang kombinasyon ng Apache 2.0 weights, 41B aktibong parameter, half-million-token hosted context, vision, audio, at matibay na tool use ay hindi karaniwan. Pagkatapos ng mas malalakas na Laguna release ng Poolside, ang Inkling ay karagdagang patunay na wala nang kulang ang American open-weight AI sa usapan tungkol sa seryosong model.

Mga frozen na result directory:

```text
test/llm/results/2026-07-23-inkling-openrouter-default_chrome_thinkingmachines_inkling_frozen
test/llm/results/2026-07-23-inkling-openrouter-max_chrome_thinkingmachines_inkling_frozen
```

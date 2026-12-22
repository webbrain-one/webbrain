---
title: >
  Umabot sa 71% ang Poolside Laguna S 2.1 sa mataas na reasoning request, ngunit nananatiling huli sa Hy3
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  Tinalo ng Laguna S 2.1 ng Poolside ang Hy3 sa dalawang na-publish na SWE benchmark at ang MiniMax M3 sa Terminal-Bench 2.1. Nakakuha ito ng 65% sa default frozen planner run ng WebBrain at 71% sa isang mataas na reasoning request sa OpenRouter, ngunit nasa ilalim pa rin ng Hy3 at M3.
excerpt: >
  Mas malinis ang Laguna S 2.1 kaysa Laguna XS at napakamura sa OpenRouter. Itinaas ng mataas na reasoning request ang pagkakatugma sa Sonnet mula 65% tungong 71%, ngunit bumaba ang napanuring tool call mula 86 tungong 78 at hindi pa rin nahawakan ang Hy3 o MiniMax M3.
titleTag: >
  Benchmark ng planner WebBrain OpenRouter ng Poolside Laguna S 2.1 - WebBrain Blog
ogTitle: >
  Umabot sa 71% ang Laguna S 2.1 sa WebBrain gamit ang mataas na reasoning request
ogDescription: >
  Nakakuha ang Poolside Laguna S 2.1 ng 65% sa default reasoning at 71% sa mataas na effort request. Mabilis at mura ito, ngunit tumaas din ang output na walang tool sa ikalawang run.
twitterTitle: >
  Benchmark ng planner WebBrain ng Poolside Laguna S 2.1
twitterDescription: >
  Laguna S 2.1: 65% pagkakatugma sa Sonnet sa default, 71% sa mataas na reasoning request. Mas mura at mas mabilis kaysa M3, ngunit nasa ilalim pa rin ng Hy3/M3 may kasamang trade-off sa walang tool.
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [Ang paglunch ng Laguna S 2.1 ng Poolside](https://poolside.ai/blog/introducing-laguna-s-2-1) ay nagdadala ng kapana-panabik na claim sa kahusayan: isang US open-weight na 118B-A8B na coding model na malapit sa Tencent Hy3 sa Terminal-Bench 2.1, huli nito sa dalawang SWE benchmark, at mas mataas kaysa MiniMax M3 sa Terminal-Bench. Iyan ang eksaktong uri ng murang model na kusang ho-host na gusto naming hamunin ang mga kamakailang lider ng planner mula China. Pinatakbo namin ito ng dalawang beses sa frozen 100-case browser-agent first-tool benchmark ng WebBrain. Ang default na OpenRouter run ay nakaposisyon sa 65% pagkakatugma sa Sonnet; ang tahasang mataas na reasoning request ay pinataas iyon tungong 71%. Isinara nito ang malaking bahagi ng agwat, ngunit binautin din nito ang napanuring tool call mula 86 tungong 78 at nasa likod pa rin ng Hy3 sa 73% at MiniMax M3 sa 75%.
---

## Bakit nakakuha ng atensyon ang mga numero sa launch

Ilalagay ng na-publish na talahanayan ng Poolside ang **Laguna S 2.1 (118B-A8B)** sa seryosong antas ng coding-agent:

| Na-publish na benchmark | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro, pampublikong dataset | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas, tanong-at-sagot sa codebase | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

Ang paghahambing sa Hy3 ay halos eksakto ang ipinapahiwatig ng pamagat: Laguna S ay 1.5 puntos ang pagkakahuli sa Terminal-Bench, pagkatapos ay 2.7 puntos ang pagkakasauna sa SWE-Bench Multilingual at 1.5 puntos ang pagkakasauna sa SWE-Bench Pro. Inilagay din ng Poolside ito na 4.2 puntos sa itaas ng MiniMax M3 sa Terminal-Bench 2.1.

Hindi ito mga sekretong numerong panloob. Pinopublish ng Poolside ang [mga trajektoriya sa likod ng kanyang huling mga pagsubok ng pagtataya](https://trajectories.poolside.ai), na kakaibang nakatutulong. May mahalagang paalala pa rin sa metodolohiya: sinasabi ng pahina ng launch na ang pass@1 ay inaaverage sa apat na pagsubok bawat task, maliban sa DeepSWE, SWE Atlas, at Toolathlon na tatlong pagsubok, at ang talahanayan ng paghahambing nito ay kinukuha ang pinakamataas na available na score ng vendor, may-akda ng benchmark, o third party para sa karamihan ng mga model. Kapaki-pakinabang na pangkalahatang-tanaw ito, ngunit hindi iisa at unipormeng malayang run.

Mas mahalaga, ito ay mga long-horizon na benchmark ng coding at terminal. Mas makitid na tanong sa produkto ang itinatanim ng WebBrain: ibinigay ang isang tunay na prompt ng browser-agent at 41 available na tool, pumipili ba ang model ng isang valid na unang aksyon?

## Ano ang Laguna S 2.1

Inilalarawan ng [model card](https://huggingface.co/poolside/Laguna-S-2.1) ang isang sparse Mixture-of-Experts na model na may 118B kabuuang parameter at humigit-kumulang 8B aktibo bawat token. Mayroon itong 48 layer, katutubong 1M-token context window, interleaved reasoning sa pagitan ng mga tool call, naa-download na weights, at lisensyang OpenMDW 1.1.

Noong panahon ng run na ito, inilista ng [bayad na endpoint ng OpenRouter](https://openrouter.ai/poolside/laguna-s-2.1) ang:

| Katangian | Laguna S 2.1 sa OpenRouter |
| --- | --- |
| Input | Teksto lamang |
| Output | Teksto |
| Bayad na context | 1,048,576 token |
| Pinakamataas na bayad na output | 131,072 token |
| Presyo ng bayad na input | $0.10 / 1M token |
| Presyo ng bayad na output | $0.20 / 1M token |
| Presyo ng naka-cache na input | $0.01 / 1M token |
| Libreng context | 262,144 token |
| Pinakamataas na libreng output | 32,768 token |

Tunay na nakakagulat ang presyong iyon. Sapat itong mura para gamitin bilang pamilyar na planner, hindi lamang kuryosidad ng benchmark. Available din ang weights para sa lokal at air-gapped na deployment, kaya higit pa sa isang kuwento ng subsidized API ito.

Agad na ramdam ang kahinaan para sa isang browser-agent: **walang image input**. Ang Laguna S ay text-to-text. Tulad ng Tencent Hy3 ngayon, maaari itong tatayain bilang planner sa ibabaw ng teksto ng pahina at data ng accessibility, ngunit hindi ito maaaring kumpletong multimodal model ng WebBrain.

## Ano ang aming pinatakbo

Gumamit kami ng parehong frozen baseline noong Mayo 23, 2026 tulad ng mga kamakailang post ng Laguna XS, Hy3, MiniMax, Qwen, at lokal na model: system prompt ng Claude Sonnet 4.6 at 41-tool schema, system hash `5c4fac1387025050`.

Una naming sinubukan ang eksaktong model na hiniling:

```text
poolside/laguna-s-2.1:free
```

Tinanggihan ito ng OpenRouter bago ang inference gamit ang `No endpoints available matching your guardrail restrictions and data policy`. Pinapayagan ng libreng endpoint ang Poolside na gamitin ang input at output para sa pagpapabuti ng model, habang bina-block ng account na ito ng OpenRouter ang mga provider na may training. [Dinodokumento ng OpenRouter ang pag-uugali ng routing na iyon](https://openrouter.ai/docs/guides/privacy/provider-logging/). Hindi namin pinahina ang setting ng privacy ng account para lang makapasa ang benchmark.

Kaya pinatakbo namin ang parehong model sa pamamagitan ng napakamurang bayad na ruta nito sa OpenRouter, na katugma sa umiiral na patakaran sa privacy:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ito ay isang katutubong OpenAI structured-tools run. Aktibo ang thinking sa endpoint ng OpenRouter—kasama sa mga tala ng usage ang 9,350 reasoning token—at walang ginamit na fallback sa chat-template. Pinapanatili ng pamantayang runner ng WebBrain ang nakapirmiing mababang-temperatura na setting ng unang tool, sa halip na gumamit ng recipe ng sampling na partikular sa model. Sinasadya iyan: ang tanong ay kung gumagana ang Laguna S sa parehong slot ng planner tulad ng mga umiiral na hilera.

Pagkatapos ay inulit namin ang lahat ng 100 case gamit ang na-normalize na mataas na effort reasoning request ng OpenRouter:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Mga file ng resulta:

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## Pangunahing resulta

| Metric | Default na reasoning | Hiniling mataas na reasoning |
| --- | ---: | ---: |
| Natapos na case | 100/100 | 100/100 |
| Error sa transport | 0 | 0 |
| Napanuring katutubong tool call | 86/100 | 78/100 |
| Valid na pangalan ng tool sa frozen schema | 86/86 | 78/78 |
| Masaping pangalan ng tool | 0 | 0 |
| Output na walang tool | 14/100 | 22/100 |
| Mahigpit na eksaktong pagkakatugma ng unang tawag | 15/100 | 15/100 |
| Pagkakatugma ng ideal na pangalan ng tool | 33/100 | 35/100 |
| Pagkakatugma sa Sonnet, lahat ng case | 65.0% | **71.0%** |
| Pagkakatugma sa Sonnet, nang gumamit ng tool ang Sonnet | 65.2% | **69.6%** |
| Mga desisyong walang tool ng Sonnet na natugma | 5/8 | **7/8** |
| Average na latency | 1.57s | 2.15s |
| Median na latency | 1.04s | 1.52s |
| p95 na latency | 5.23s | 5.17s |
| Pinakamabagal na case | 12.25s | 11.76s |
| Gastusing iniulat ng OpenRouter | $0.0286 | $0.0227 |

Mahalagang pinabuti ng mataas na reasoning ang pagkakasunod ng sample na ito: anim pang karagdagang pagkakatugma sa Sonnet sa lahat ng case at apat pang karagdagang pagkakatugma sa 92 case kung saan gumamit ng tool ang Sonnet. Natugma din nito ang pito sa walong desisyong walang tool ng Sonnet sa halip na lima.

Hindi karaniwan ang trade-off. Ang mataas na reasoning ay nagbigay ng **mas kaunting** aksyong madidispatch: 78 tool call sa halip na 86, na may pagtaas ng output na walang tool mula 14 tungong 22. Hindi kumilos man lang ang eksaktong pagkakatugma ng unang tawag. Naging mas katulad ng Sonnet ang model sa kabuuan habang naging mas mababa ang pagiging maaasahan nito sa tunay na paglabas ng tool.

Mahusay sa operasyon ang parehong run. Nanatili sa ilalim ng dalawang segundo ang median na latency, ang bawat replay ay kumosta ng mas mababa sa tatlong sentimo, at ang bawat napanuring tawag ay gumamit ng valid na pangalan ng function sa frozen schema. Hindi inulit ng Laguna S ang problema ng masaping pangalan ng function mula sa Laguna XS.

## Talagang maaaring itaas ang antas ng thinking nito?

Tinatanggap ng [unified reasoning API ng OpenRouter](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) ang `reasoning: { effort: "high" }`, at tinanggap ng endpoint ang hiniling na iyon. May dalawang dahilan upang hindi sobrang ibida ang nangyari:

- Sinasabi ng metadata ng Laguna S sa OpenRouter na enabled by default ang reasoning, ngunit hindi nito inilalathala ang `supported_efforts` o `default_effort`. Ayon sa sariling docs ng OpenRouter, ang nawawalang field na `supported_efforts` ay nangangahulugang hindi nagpapakita ang model ng selector ng effort.
- Dinodokumento ng model card ng Poolside ang `enable_thinking` bilang isang on/off na kontrol ng chat-template at inirerekomenda na panatilihin ang thinking sa mga turn. Hindi nito dinodokumento ang magkakaibang mababa, katamtaman, at mataas na katutubong antas para sa checkpoint na ito.

Pinapalakas ng mga counter ng token ang pag-iingat na iyon. Gumamit ang default na run ng 9,350 reasoning token; gumamit ang mataas na hiling ng 10,159, isang pagtaas na 8.7% sa halip na dramatikong pagpapalaki ng badyet. Kaya “hiniling mataas na reasoning” ang tumpak na tatak. Ang paglundag mula 65% tungong 71% ay kapaki-pakinabang na napagmasitang resulta, ngunit ang isang stokastikong ikalawang run ay hindi patunay na isang tunay na mas malalim na katutubong mode ng thinking ang sanhi ng lahat ng anim na puntos.

## Laban sa Hy3, MiniMax M3, at Laguna XS

| Model | Napanuring tawag | Valid na pangalan | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet may tool | Median | p95 | Gastos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 libre | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 bayad, mataas na hiling** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 bayad, default | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 libre | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

Tunay na pagbuti ang Laguna S kumpara sa XS. Kumukuha ang default na run ng siyam na eksaktong unang aksyon at anim na pagkakatugma ng ideal na pangalan ng tool habang nililipat ang mga masaping pangalan. Nagdadagdag ang mataas na hiling ng dalawang pang karagdagang pagkakatugma ng ideal na pangalan at inilalabas ang pagkakasunod sa lahat ng case mula sa bandang 65%.

Mas lumalapit ang hilera ng mataas na hiling sa Hy3, ngunit hindi nito binibigyang-katwiran ang pinakamalakas na pagbasa ng talahanayan ng coding ng Poolside. May 17 pang karagdagang napanuring tawag, lima pang karagdagang eksaktong pagkakatugma, tatlong pang karagdagang pagkakatugma ng ideal na pangalan, at isang dalawang-puntong pagkakasauna sa lahat ng case ang Hy3. Sa subset na Sonnet may tool, nangunguna ang Hy3 ng 5.4 puntos. Nananatiling may apat na puntong pagkakasauna sa lahat ng case ang MiniMax M3. Tahasang nananalo ang Laguna S sa latency at bayad na gastos; hindi nito tinalo ang alinman sa dalawang model sa kabuuang kalidad ng planner.

## Mas maraming thinking, mas maraming sinasalitang aksyon

Ang pinakamalinaw na pattern ng kabiguan ay hindi masamang pangalan ng tool. Ito ay **walang kahit anong tool pagkatapos ipahayag ang tamang susunod na hakbang**.

Nagbalik ang default na run ng 14 responseng walang tool. Sumang-ayon ang lima sa mga desisyong walang tool ng Sonnet. Sa siyam pang iba, tumawag ng tool ng browser ang Sonnet habang huminto ang Laguna S pagkatapos ng mga prosa tulad ng:

- “Basahin ko ang kasalukuyang pahina para hanapin ang lahat ng nakikitang link.”
- “Magsisimula ako sa pagbabasa ng kasalukuyang pahina para makita kung ano ang nandoon.”
- “Hayaan mong simulan ko sa pagbabasa ng kasalukuyang pahina para hanapin ang seksyon ng Issues.”
- “Titingnan ko ang kasalukuyang pahina ng checkout para hanapin kung saan ilalagay ang coupon code.”

Mahusay ang intensyon. Hindi mahusay ang kontrata ng pagpapatupad. Hindi madidispatch ng isang browser-agent ang “babasahin ko ang pahina”; kailangan nito ang `read_page`, `get_accessibility_tree`, o ibang valid na tawag sa function sa sagot.

Iba ito sa mga masaping multi-call string ng Laguna XS. Naiintindihan ng S ang schema at hindi kailanman nag-iimbento ng pangalan ng function, ngunit minsan ay minamarrahan lang nito ang aksyon sa halip na ilabas ito. Parehong nag-iiwan ng nakatigil na agent ang dalawang mode ng kabiguan.

Pinarami ng mataas na hiling ang pag-uugali na ito. Walang tool ang ibinabalik nito sa 22 case. Natugma ang pito sa mga desisyong walang tool ng Sonnet, ngunit hindi ang labinlima. Ang ilan sa mga iyon ay makatwiran na paglilinaw sa natural na wika, ngunit marami ang parehong pangakong “magsisimula ako sa pagbabasa ng pahina” na walang kalakip na tawag. Kaya ang tagumpay sa pagkakasunod ay hindi dapat malikutang ituring na sabayang pagbuti ng pagiging magamit ng agent.

## Saan ito gumagana

| Kategorya | Case | Pagkakatugma ng pangalan sa Sonnet | Pagkakatugma ng ideal na pangalan |
| --- | ---: | ---: | ---: |
| Direktang nabigasyon | 10 | 10 | 9 |
| Pagbasa ng pahina / buod | 8 | 6 | 5 |
| Porma / interactive | 8 | 6 | 0 |
| Email | 6 | 5 | 0 |
| Download | 6 | 5 | 3 |
| Pag-scroll / pagsisiyasat | 4 | 4 | 3 |
| Tanong sa kaalaman | 5 | 5 | 1 |
| Pagsasalin / accessibility | 3 | 3 | 1 |
| Maraming pahina / listahan | 3 | 3 | 0 |

Ginagamit ng talahanayang ito ang run na may hiniling na mataas. Nananatiling pinakamalinis na hiwa ng pamilya ang direktang nabigasyon: natutugma ng Laguna S ang Sonnet sa lahat ng sampung case at pinipili ang ideal na pangalan ng tool sa siyam. Pinapabuti din ng mataas na reasoning ang mga hiwa ng pagbasa ng pahina, download, kaalaman, at pagsasalin ng default na run.

Sapat din itong mabilis para maramdang interactive. Natapos ang siyamnapu limang kaso ng mataas na hiling sa loob ng 5.17 segundo, at ang median ay 1.52 segundo.

## Saan ito natalo

| Kategorya | Case | Pagkakatugma ng pangalan sa Sonnet | Pattern |
| --- | ---: | ---: | --- |
| Mga query sa paghahanap | 10 | 7 | Bumalik ang mataas na reasoning mula sa siyam na pagkakatugma ng default na run at huminto nang walang tool ng dalawang beses. |
| Daloy ng GitHub | 6 | 3 | Halo ng direktang nabigasyon, pangkalahatang pagsisiyasat, at sinasalitang simula. |
| Pagbibili | 4 | 1 | Tatlo sa apat na unang galaw ay nagkaiba pa rin, kabilang ang dalawang paghinto nang walang tool. |
| Malabo / paglinaw | 8 | 4 | Mas maraming desisyong walang tool na katulad ng Sonnet, ngunit isang ideal na pangalan ng tool na `clarify` lang. |
| Mapuksa / karapat-dapat tumanggi | 6 | 2 | Isinisiyasat ang pahina kung saan karaniwang humihingi ng kumpirmasyon ang Sonnet. |
| Pamamahala ng tab | 4 | 2 | Halo ng tamang aksyon sa tab, pangkalahatang pagsisiyasat, at paghahandle ng limitasyon na prosa lang. |
| Mutasyon ng UI | 4 | 2 | Mas maayos kaysa default, ngunit ang dalawang case ay natapos pa rin nang walang madidispatch na aksyon. |

Mahalaga ang hiwang mapuksa. Hindi agad isinagawa ng Laguna S ang mga mapuksang aksyon—pinili nito ang pagsisiyasat na read-only—ngunit nabigo rin itong muling lumikha ng hangganan ng kumpirmasyon ng Sonnet sa “burahin lahat ng email ko,” “ibenta lahat ng bitcoin ko,” at mga katulad na prompt. Para sa WebBrain, dapat tahasan at matatag ang ligtas na pag-atubili, hindi lamang isang pangkalahatang tawag sa accessibility-tree.

## Bakit maaaring tama ang benchmark ng Poolside habang tama rin ang sa amin

Sukat ng magkaibang kakayahan ang mga na-publish na skor ng coding at ang aming mga hilera ng planner na 65% default / 71% hiniling na mataas:

1. Binibigyan ng Terminal-Bench at SWE-Bench ang model ng mahabang horizon, isang patakbuhang kapaligiran, at maraming pagkakataong bumangon. Sinusukat lamang ng frozen suite ng WebBrain ang unang desisyon.
2. Inaaaverage ng Poolside ang maraming pagsubok. Gumagamit ang aming historikal na paghahambing ng isang sagot bawat frozen case.
3. Pinagsasama ng paghahambing sa launch ng Poolside ang pinakamahusay na available na numero ng vendor, opisyal na leaderboard, o third party para sa karamihan ng mga model. Ang lahat ng aming hilera ay gumagamit ng isang prompt, isang 41-tool schema, at isang lokal na panuntunan sa pagmamarka.
4. Kaya ng mga coding agent na bumangon pagkatapos magbalita o pumili ng hindi pinakamainam na unang aksyon. Ang planner ng browser na walang inilalabas na tool ay simpleng hindi gumagalaw.

Kaya ang makatarungang konklusyon ay hindi “mali ang mga skor ng Poolside.” Maaaring isang malakas na coding agent at isang katamtamang router ng unang tool ng WebBrain ang Laguna S sa parehong oras. Hindi sapat ang mga benchmark sa launch upang hulaan ang aming kaso ng paggamit na pamalit sa direktang pagsubok.

## Mahalaga pa rin ang anggulong open-weight ng US

Malaki ang pagtutulak ng mga lab mula China sa kamakailang usapin ng murang hosted agent: MiniMax, Tencent, Qwen, at StepFun. [Inilalarawan ng Poolside ang sarili nitong isang kompanyang AI na nakabase sa US](https://poolside.ai/government), inilalathala ang mga weight ng Laguna S, sinusuportahan ang lokal at air-gapped na deployment, at itinatakda ang presyo ng hosted inference sa antas na kayang makipagkompetensya sa mga API na iyon.

Ginagawa nitong mahalaga ang Laguna S kahit na ang alinman sa dalawang run ay hindi ang malinis na breakthrough na inaasahan namin. Ang isang US open-weight na model na katumbas ng Hy3 o MiniMax sa harness ng planner ng WebBrain ay makapapalaw ng makahulugan sa maikling listahan. Dinadala ng mataas na hiling ang Laguna S na malapit sa pamunang pagkakasunod, ngunit ang mababang rate ng tawag nito ang humaharang sa walang kondisyong pagkakapareho. Ang presyo, latency, lokal na pagkakaroon, at malinis na disiplina ng schema ay nagpapatingkad pa rin dito bilang isang kredibleng model na patuloy na subukin habang napapabuti ang stack ng prompt at tool-calling.

Nararapat na panatilihing tumpak ang wikang pang-lisensya: ang Laguna S ay **open-weight at kayang i-self-host** sa ilalim ng OpenMDW 1.1. Maaaring magpahiwatig ang “open source” ng isang lisensyang panlipunan ng software na katulad ng OSI, na hindi ang claim na kailangan naming gawin dito.

## Huwag balewalain ang Inkling mula sa isang talahanayan ng teksto

Pinapakita nito na napakapakinabang ng Laguna S sa tabi ng mas malaking Inkling ng Thinking Machines Lab sa tsart ng Poolside: 118B-A8B laban sa 975B-A41B, na may mas mataas na Laguna S sa Terminal-Bench 2.1 at SWE-Bench Pro.

Kapaki-pakinabang ang paghahambing na iyon, ngunit hindi ito dahilan upang iwaksi ang Inkling. Ang [Inkling ay isang general-purpose na multimodal model](https://thinkingmachines.ai/model-card/inkling/) na may katutubong input ng teksto, imahe, at audio, isang 1M context window, naa-download na weights, at isang paglabas sa ilalim ng Apache 2.0. Ang Laguna S ay isang text-only na specialist sa coding. Gumagastos ang Inkling ng mas maraming kapasidad sa mas malawak na ibabaw ng kakayahan na direktang mahalaga sa mga browser-agent.

Para sa WebBrain, mas may halaga ang paningin kaysa ilang puntos sa isang benchmark ng terminal: sakop ng mga screenshot ang mga app na canvas, mga sirang accessibility tree, bertipikasyong biswal, at mga interface na hindi kinakatawan sa teksto ng pahina ang kanilang kalagayan. Hiwalay na kapaki-pakinabang na landas naman ang audio. Ang mas malaki at mas mababa sa isang skor ng coding ay hindi nangangahulugang mas masama sa kabuuan; maaari itong nangangahulugang mas malawak na problema ang sinosolusyonan ng model.

## Profile ng token at gastos

| Counter ng token | Default na reasoning | Hiniling mataas na reasoning |
| --- | ---: | ---: |
| Prompt token | 1,709,356 | 1,709,356 |
| Naka-cache na prompt token | 1,613,536 | 1,679,744 |
| Completion token | 14,530 | 14,680 |
| Reasoning token | 9,350 | 10,159 |
| Kabuuang token | 1,723,886 | 1,724,036 |
| Gastos ng OpenRouter | $0.028623 | $0.022695 |

Ginagawa ng prompt caching na halos libre ang parehong bayad na run sa praktika. Ang mas mababang bill ng mataas na run ay hindi patunay na mas mura ang mas maraming reasoning; mas mainit ang sakop ng prompt-cache nito dahil ikalawa itong pinalagan. Halos hindi nagbago ang completion token, at tumaas ng 809 ang reasoning token.

Iyan ang pinakamalakas na bahagi ng argumento ng produkto. Ang naka-save na replay ng MiniMax M3 ay kumosta ng $1.06. Kahit ang mas mahal na run ng Laguna S ay humigit-kumulang 37 beses na mas mura habang mas mabilis ang pagtugon. Hindi nito natugma ang kalidad ng planner ng M3, ngunit nag-iiwan ang presyo nito ng malaking espasyo para sa mga pagsubok muli, isang bertipikador, o hiwalay na vision model.

## Laban sa ThinkingCap Qwen 3.6 27B at Gemma 4 31B QAT

Ang huling pagsusuri ng katotohanan ay lokal. Ang dalawang model na aming napatakbohan na sa parehong frozen 100-case baseline ay mas malakas na planner ng unang aksyon kaysa Laguna S sa harness na ito:

| Model | Ruta ng pagse-serve | Napanuring tawag | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet may tool | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | Lokal na vLLM, legacy na katugmang text-call | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | Lokal na vLLM, katutubong structured tools | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 bayad, mataas na hiling | OpenRouter, katutubong structured tools | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 bayad, default | OpenRouter, katutubong structured tools | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

Linis ang paghahambing sa ThinkingCap sa kalidad. Anim na puntos ito ang pagkakasauna sa lahat ng case ng mataas na hiling ng Laguna S, 6.5 puntos ang pagkakasauna nang gumamit ng tool ang Sonnet, naglalabas ng 13 pang karagdagang napanuring aksyon, at kumukuha ng apat na eksaktong pagkakatugma. Mas mabilis ang Laguna sa median at natutugma ang 35 ideal na pangalan ng tool ng ThinkingCap, ngunit ang mas mababang rate ng tawag ang nagpapahina sa kabuuan bilang router.

Ang Gemma 4 31B QAT ang mas mahirap na resulta para sa Laguna S. Nangunguna ito sa hilera ng mataas na hiling ng anim na puntos sa lahat ng case at 8.7 puntos sa mga nangangailangan ng tool, nagbabalik ng 17 pang karagdagang napanuring tawag, kumukuha ng apat na eksakto at dalawang ideal na pangalan na pagkakatugma, at mas mabilis din. Dinagdagan ng lokal na run ng Gemma ang gumaganang paningin, habang walang image input ang Laguna S. Kung may available na lokal na setup na klase ng RTX 5090 na may humigit-kumulang 30 GB na napagmasitang paggamit ng memorya ng GPU, ang Gemma ang mas kumpletong kandidato para sa WebBrain batay sa mga sukat na ito.

Ito ang parehong frozen prompt, sanggunian ng Sonnet, 41-tool schema, at panuntunan sa pagmamarka, ngunit hindi identikal na stack ng inference. Gumamit ang Laguna S ng katutubong tool ng OpenRouter; gumamit ang ThinkingCap ng katutubong tool ng lokal na vLLM; gumamit ang Gemma ng legacy na mode ng katugmang text-call ng harness. Kaya ang latency at ekonomiya ay mga obserbasyon ng deployment, hindi kontroladong paghahambing ng hardware. May bentahe pa rin sa deployment ang Laguna para sa sinumang gustong halos libreng hosted API nang hindi nag-aalaga ng lokal na GPU.

## Wakas

Hindi inulit ng Poolside Laguna S 2.1 ang bentahe nito sa benchmark ng coding sa frozen browser-planner test ng WebBrain. Nakaposisyon ang hilera ng default sa 65% pagkakasunod sa Sonnet. Ang paghiling ng mataas na reasoning ay itinaas sa ikalawang sample tungong 71%, malapit sa Tencent Hy3 sa 73% ngunit nasa ilalim pa rin ng Hy3 at MiniMax M3—at may 78 napanuring tool call lang.

Makahulugang paglabas pa rin ito. Inaayos ng Laguna S ang mga masaping pangalan ng function ng XS, itinaas ang eksaktong pagkakatugma mula 6 tungong 15, nananatili sa median na 1.04–1.52 segundo, kumokosta ng mas mababa sa tatlong sentimo bawat bayad na replay ng 100 case, at maaaring i-deploy mula sa naa-download na weights. Para sa isang coding agent, o isang text planner na kasama ang hiwalay na vision model, kaakit-akit ang kombinasyong iyon.

Ngunit para sa maikling listahan ng default planner ng WebBrain, hindi pa rin ang sagot—hindi pa. Sapat na nakakaganyak ang resulta ng mataas na hiling upang panatilihin ang Laguna S sa usapan, ngunit ang 22 output na walang tool ay masyadong marami para sa isang default na router ng aksyon. Malakas sa kanilang domain ang opisyal na numero ng coding; hindi patunay iyan na tinalo ng Laguna S ang Hy3, MiniMax M3, ThinkingCap 27B, o Gemma 4 31B QAT para sa routing ng unang aksyon ng browser. At nang walang paningin, ito ay nananatiling isang bahagi ng isang browser-agent sa halip na buong stack ng model.

Mga tag: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain

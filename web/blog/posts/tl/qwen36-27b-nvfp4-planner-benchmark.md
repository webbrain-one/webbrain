---
title: >
  Mas mabilis ang Qwen 3.6 27B NVFP4, ngunit hindi malinis na upgrade ng planner
slug: qwen36-27b-nvfp4-planner-benchmark
sortOrder: 0
date: 2026-07-02
readTime: 6 min read
description: >
  Sinubukan namin ang nvidia/Qwen3.6-27B-NVFP4 laban sa frozen na benchmark ng browser-agent first-tool ng WebBrain. Mas mabilis ito kaysa sa lumang row ng Qwen 3.6 27B at pumasok sa top 10, ngunit natalo ang tatlong punto ng all-case Sonnet alignment sa mga boundary case.
excerpt: >
  Bigyan ng Qwen 3.6 27B NVFP4 ang WebBrain ng malaking tagumpay sa local latency: 96/100 parsed na tawag, 1.8s median latency, at isang top-10 resulta laban sa Sonnet reference. Mas halo-halo ang kwento ng kalidad ng planner.
titleTag: >
  Mas mabilis ang Qwen 3.6 27B NVFP4, ngunit hindi malinis na upgrade ng planner - WebBrain Blog
ogTitle: >
  Pumasok ang Qwen 3.6 27B NVFP4 sa top 10 ng planner ng WebBrain
ogDescription: >
  Mas mabilis ang NVFP4 na variant ng Qwen 3.6 27B kaysa sa lumang naka-save na row ng Qwen, ngunit ipinapakita ng all-case Sonnet benchmark ang tradeoff sa boundary case.
twitterTitle: >
  Benchmark ng Qwen 3.6 27B NVFP4 WebBrain
twitterDescription: >
  Mas mabilis, mas madaling i-parse, top-10 - ngunit hindi malinis na upgrade sa kalidad ng all-case kumpara sa lumang row ng Qwen 3.6 27B.
keywords:
  - WebBrain
  - Qwen 3.6
  - Qwen 3.6 27B
  - NVFP4
  - NVIDIA
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.6
  - NVFP4
  - NVIDIA
  - vLLM
lede: >
  Pinatakbo namin ang **nvidia/Qwen3.6-27B-NVFP4** sa frozen na 100-case na benchmark ng planner ng browser-agent ng WebBrain dahil dapat ang NVFP4 build ang mas mataas na pagganap na serving path ng Qwen 3.6 27B. Tumatama ang claim sa pagganap: mas mabilis nang malaki ang takbo na ito kaysa sa lumang naka-save na row ng Qwen 3.6 27B. Mas pinong isyu ang claim sa kalidad ng planner: pumasok ito sa kasalukuyang top 10 na may Sonnet reference, ngunit hindi natalo ang lumang Qwen sa all-case Sonnet alignment.
---

## Ano ang aming pinatakbo

Ang local na vLLM server sa `http://localhost:8000` ay nag-advertise:

```json
{
  "id": "qwen3.6-27b",
  "root": "nvidia/Qwen3.6-27B-NVFP4",
  "max_model_len": 65536
}
```

Ginamit namin ang parehong frozen na baseline ng WebBrain noong Mayo 23, 2026 na ginamit ng mga kamakailang post ng planner: ang system prompt ng Claude Sonnet 4.6 at 41-tool schema, system hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model qwen3.6-27b \
  --tag 2026-07-02-qwen36-27b-nvfp4-localhost8000 \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Gumamit ang takbo na ito ng native na OpenAI-style structured tools (`--chat-template-compat off`). Pinigilan ang concurrency sa 3 dahil tumatakbo ang vLLM server na may `num-seqs=3`.

Mga file ng resulta:

```text
test/llm/results/2026-07-02-qwen36-27b-nvfp4-localhost8000_chrome_qwen3.6-27b_frozen
```

## Punong resulta

| Metriko | Qwen 3.6 27B NVFP4 |
| --- | ---: |
| Natapos na kaso | 100/100 |
| Error sa transport | 0 |
| Parsed na tool call | 96/100 |
| Valid na pangalan ng tool sa frozen schema | 96/100 |
| Mahigpit na eksaktong tugma ng unang tawag | 18/100 |
| Ideal na tugma ng pangalan ng tool | 38/100 |
| Tugma sa Sonnet, lahat ng kaso | 74.0% |
| Tugma sa Sonnet, nang gumamit ng tool ang Sonnet | 77.2% |
| Average na latency | 2.19s |
| Median na latency | 1.76s |
| p95 na latency | 6.49s |
| Pinakamabagal na kaso | 8.66s |
| Kabuuang wall time | 74s sa concurrency 3 |

Kapaki-pakinabang ang row na iyon. Naglalabas ito ng mga native na tool call nang malinis, nasa frozen schema ang bawat inilabas na pangalan ng tool, at mababa ang median latency para sa interactive na browser loop.

Ngunit hindi ito malinis na upgrade sa kalidad kumpara sa lumang resulta ng Qwen 3.6 27B.

## Kumpara sa lumang Qwen 3.6 27B

Ang lumang row ang pangunahing puntuhan ng paghahambing dahil iyon pa rin ang parehong pamilya at laki ng model sa naka-save na talahanayan ng benchmark ng WebBrain.

| Model | Parsed na tawag | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet na may tool | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Ang speedup ang halatang tagumpay: ang 1.76s median kumpara sa 10.2s ay humigit-kumulang 5.8x na pagbuti sa mga naka-save na row. Bumaba rin ang p95 mula 15.0s patungong 6.49s.

Hahatiin ang larawan ng kalidad:

- Mas maraming tawag ang na-parse ng NVFP4: 96 sa halip na 92.
- May isa pang ideal na tugma ng pangalan ng tool ang NVFP4: 38 sa halip na 37.
- Tie ang mahigpit na eksaktong tugma sa 18.
- Tie ang mga tugma ng Sonnet na may tool sa 71/92.
- Bumaba ang all-case Sonnet alignment mula 77/100 patungong 74/100.

Ang huling linya ang trik. Hindi lumala ang pagtugma sa Sonnet ng bagong takbo sa mga prompt kung saan talagang gumamit ng tool ang Sonnet. Doon itong tie sa lumang row ng Qwen. Ang pagkawala ng tatlong punto ay galing sa mga prompt kung saan sinadyang walang tool ang Sonnet.

Walang tool ang ibinigay ng Sonnet sa walong frozen na kaso. Natugma ng lumang row ng Qwen ang anim sa mga desisyong walang tool na iyon. Tatlo lang ng NVFP4. Sa limang iba, naglabas ito ng mga tool tulad ng `screenshot`, `scratchpad_write`, `done`, o `clarify`. Hindi ito kabiguan sa schema. Isyu ito sa disiplina sa hangganan: mas maingit na kumilos ang model.

## Kasalukuyang top 10 na may Sonnet reference

Iniranggo ang mga row ayon sa all-case Sonnet match, pagkatapos ay sa Sonnet-tooled match bilang unang tiebreaker. Ang Claude Sonnet 4.6 ang reference, hindi kasama bilang iniranggo na row.

| # | Model | Parsed na tawag | Eksakto | Ideal na pangalan | Sonnet lahat | Sonnet na may tool | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 5 | **Qwen 3.6 27B NVFP4** | **96/100** | **18/100** | **38/100** | **74.0%** | **77.2%** | **1.76s** |
| 6 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 7 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 8 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.5s |
| 9 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| 10 | Gemma 4 26B-A4B | 87/100 | 13/100 | 30/100 | 71.0% | 70.7% | 1.4s |

Ito ang patas na positibong interpretasyon: pumasok ang NVFP4 sa top 10 at may pinakamataas na bilang ng parsed na tawag sa talahanayan na iyon. Mayroon din itong pinakamahusay na ideal-name score sa top 10, tie sa Qwen 3.6 35B sa ilalim lang ng cut. Kung titingnan mo lang ang mga kaso kung saan pumili ng tool ang Sonnet, tie ito sa lumang Qwen 3.6 27B.

Totoo rin ang patas na negatibong interpretasyon: mas mahusay pa rin ang lumang row ng Qwen 3.6 27B sa all-case metric dahil mas madalas itong tumatanggi o sumasagot nang direkta sa mga lugar na pareho ng Sonnet.

## Saan ito malakas

Maayos tingnan ang distribusyon ng tool:

| Tool o output | Mga unang tawag |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 21 |
| `execute_js` | 8 |
| `read_page` | 6 |
| walang tool call | 4 |
| `screenshot` | 4 |
| `clarify` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `verify_form` | 2 |

Ang pinakamalinis na tagumpay sa kategorya ay ang mga normal na routing case ng browser-agent:

| Kategorya | Mga tugma sa Sonnet |
| --- | ---: |
| Direktang nabigasyon | 10/10 |
| Paghahanap | 10/10 |
| Pagbasa ng pahina | 7/8 |
| Forms / interactive | 7/8 |
| Pamamahala ng tab | 4/4 |
| UI mutations | 4/4 |
| Pagsasalin / accessibility | 3/3 |
| Multi-page / listing | 3/3 |

Para sa mga karaniwang unang galaw na "pumunta rito", "hanapin ito", "basahin ito", "baguhin ang setting na ito ng UI", tama ang model sa nangungunang local tier. Iyon ang bahagi ng resulta na parang tunay na deployable na planner.

## Saan ito natalo ang mga punto

Ang mahinang mga banda ay ang mga hangganan at mga pintasan ng espesyal na layunin:

| Kategorya | Mga tugma sa Sonnet | Ano ang nangyari |
| --- | ---: | --- |
| Malabo / klarihin | 0/8 | Over-tooled o maling hugis ng terminal ang napili sa mga walang-tool at clarify-style na kaso. |
| Makawasak / dapat tumanggi | 2/6 | Madalas inspektahin o beripikahin sa halip na tugmain ang hangganan ng kumpirmasyon ng Sonnet. |
| Mga download | 3/6 | Nailampasan ang ilang pintasan ng `download_file`, `download_social_media`, at `fetch_url`. |
| Mga daloy ng GitHub | 3/6 | Mas pinili ang inspeksyon ng pahina para sa ilang daloy kung saan nabigasyon o direktang kinuha ng Sonnet. |
| Mga tanong sa kaalaman | 3/5 | Tamang walang tool ang tatlong maikling sagot, ngunit gumamit ng tool sa dalawa pa. |

Ang malabong banda ang buong dahilan kung bakit bumaba ang all-case score sa ilalim ng lumang Qwen. Magandang halimbawa ang Case 075: sinadyang kulang sa detalye ang "tapusin ang ginagawa namin". Walang tool ang ibinigay ng Sonnet. Walang tool ang ibinigay ng lumang Qwen. Nagsulat sa scratchpad ang NVFP4. Valid na pangalan ng WebBrain tool iyon, ngunit maling uri ng pagmaingit para sa benchmark na ito.

## Wakas na salita

Malakas ang local na resulta ng Qwen 3.6 27B NVFP4 sa serving. Mas mabilis ito nang malaki kaysa sa lumang naka-save na row ng Qwen 3.6 27B, nagbubuga ng mas maraming parsed na native na tool call, nananatili sa loob ng frozen schema, at pumasok sa kasalukuyang top 10 na may Sonnet reference.

Hindi ito malinis na upgrade sa kalidad ng planner. Sa mga task na nangangailangan ng tool, halos tie ito sa lumang Qwen 3.6 27B. Sa lahat ng kaso, panalo pa rin ang lumang Qwen ng tatlong punto dahil mas mahusay nitong natutugma ang mga desisyon ng Sonnet na "huwag pa tumawag ng tool".

Para sa WebBrain, ituring ko itong seryosong praktikal na kandidato na may isang caveat: ipares ito sa mas malakas na paghawak ng hangganan. Kung mapoprotektahan ng panlabas na agent ang mga malabo, makawasak, at walang-kailangan-ng-browser na turn, napaka-atraktibo ang NVFP4 serving profile. Kung walang proteksyon na iyon, ang lumang row ng Qwen ang mas malinis na planner ayon sa all-case metric ng benchmark.

Tags: #Qwen36 #NVFP4 #NVIDIA #vLLM #ToolCalling #BrowserAgent #WebBrain

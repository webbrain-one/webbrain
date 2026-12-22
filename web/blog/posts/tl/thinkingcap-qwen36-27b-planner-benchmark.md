---
title: >
  Ang ThinkingCap Qwen 3.6 27B ay isang seryosong kandidato para planner ng WebBrain
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  Pinatakbo namin ang ThinkingCap-Qwen3.6-27B INT4 AutoRound sa frozen na benchmark ng unang tool ng browser-agent ng WebBrain. Tumulog ang model sa Qwen 3.6 27B sa alignment sa Sonnet sa lahat ng kaso, bumalik sa 2.25s median latency, at nagpakita ng mas matulis na tradeoff sa boundary behavior.
excerpt: >
  Natapos ang ThinkingCap sa 77% Sonnet alignment, 91 parsed tool call, 19 eksaktong unang aksyon, at 2.25s median latency. Mukhang tunay na kandidato ito para local planner, ngunit hindi malinis na kapalit para sa mga baseline ng Qwen.
titleTag: >
  Benchmark ng planner WebBrain ThinkingCap Qwen 3.6 27B - WebBrain Blog
ogTitle: >
  ThinkingCap Qwen 3.6 27B sa frozen planner benchmark ng WebBrain
ogDescription: >
  Tumatugma ang ThinkingCap sa 77% all-case Sonnet alignment ng Qwen 3.6 27B sa frozen planner benchmark ng WebBrain, habang isinapalit ang parsed call at ideal-name match.
twitterTitle: >
  Benchmark WebBrain ThinkingCap Qwen 3.6 27B
twitterDescription: >
  ThinkingCap-Qwen3.6-27B sa pamamagitan ng local vLLM: 91 parsed call, 19 eksaktong unang aksyon, 77% Sonnet alignment, at 2.25s median latency.
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  Ipinagmamalaki ang **ThinkingCap-Qwen3.6-27B** ng BottleCap AI bilang isang minimally invasive finetune ng Qwen 3.6 27B na pinapanatili ang kakayahan ng base model habang gumagamit ng mas kaunting thinking token. Ito ang eksaktong uri ng claim na dapat subukan laban sa frozen browser-agent planner harness ng WebBrain. Nag-load kami ng local INT4 AutoRound derivative sa likod ng vLLM bilang `thinkingcap-27b` at inihambing namin ito sa mga naka-save na row ng Qwen 3.6 27B. Ang resulta: tumulog ang ThinkingCap sa mas lumang row ng Qwen 3.6 27B sa all-case Sonnet alignment, tinalo ang parehong naka-save na row ng Qwen 3.6 sa strict eksaktong bilang ng unang tawag, at tumakbo nang sapat malapit sa NVFP4 row upang seryosohin.
---

## Ang claim

Ang [ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B) ay isang finetune ng BottleCap AI sa `Qwen/Qwen3.6-27B`. Iginuhit ng model card ito bilang paraan upang mapanatili ang kakayahan ng Qwen 3.6 27B habang binabawasan ang budget ng thinking token.

Malapit sa WebBrain ang claim na iyon, ngunit hindi magkapareho. Hindi hinihiling ng frozen planner benchmark ng WebBrain na lutasin ng model ang mahahabang problema sa pag-iisip. Isang mas makitid na tanong sa produksyon ang itinatapon: mula sa isang kalagayan ng browser, isang tagubilin ng user, at isang schema ng 41-tool na pagkontrol ng browser, ano ang unang tawag sa tool?

Isang paalala sa umpisa: ang endpoint na aming sinubukan ay hindi ang opisyal na BF16 model o ang opisyal na FP8 sibling. Ang local vLLM server ay nag-advertise ng INT4 AutoRound derivative:

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

Kaya basahin ang resulta sa kalidad ng planner bilang isang kapaki-pakinabang na signal ng pamilyang ThinkingCap. Basahin ang resulta sa latency bilang partikular sa local INT4 AutoRound serving path na ito, kasama ang mas malawak na paalala tungkol sa serving stack sa dulo.

## Ang pinatakbo namin

Ang local vLLM endpoint ay:

```text
http://localhost:8000/v1/chat/completions
```

Ginamit namin ang parehong frozen baseline ng WebBrain noong Mayo 23, 2026 na ginamit sa mga kamakailang post tungkol sa planner: ang system prompt ng Claude Sonnet 4.6 at ang schema ng 41 tool, system hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Ito ay isang native OpenAI structured-tools run. Walang chat-template fallback ang ginamit, at hindi naka-save ang mga request payload.

Mga file ng resulta:

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## Pangunang resulta

| Metriko | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| Nakumpletong kaso | 100/100 |
| Transport error | 0 |
| Parsed tool call | 91/100 |
| Valid na pangalan ng tool sa frozen schema | 91/100 |
| Strict eksaktong match ng unang tawag | 19/100 |
| Ideal na match ng pangalan ng tool | 35/100 |
| Sonnet match, lahat ng kaso | 77.0% |
| Sonnet match, nang gumamit ng tool ang Sonnet | 76.1% |
| Average latency | 2.47s |
| Median latency | 2.25s |
| p95 latency | 3.94s |
| Pinakamabagal na kaso | 6.47s |
| Kabuuang wall time | 123.8s sa concurrency 2, pagkatapos ng warm server |

Malaki ang binago nito ng konklusyon.

Ang maikling bersyon: ito ay isang row ng local planner na antas-pula, ngunit hindi malinis na panalo.

Tumulog ang ThinkingCap sa lumang Qwen 3.6 27B sa all-case Sonnet alignment at kumita ng isang strict eksaktong match ng unang tawag. Tinalo rin nito ang row ng Qwen 3.6 27B NVFP4 sa all-case Sonnet alignment at p95 latency. Ngunit nalalampasan ito ng mga row ng Qwen sa parsed tool call, ideal-name match, at Sonnet alignment kapag kailangan ng tool.

## Laban sa Qwen 3.6 27B

May dalang kapaki-pakinabang na paghahambing sa Qwen: ang mas lumang naka-save na row ng Qwen 3.6 27B at ang mas bagong local NVFP4 row.

| Model | Parsed call | Eksakto | Ideal name | Sonnet lahat | Sonnet na may tool | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Laban sa mas lumang row ng Qwen 3.6 27B, isang tunay na kandidato na ngayon ang ThinkingCap sa halip na isang kakaibang eksperimento. Tumulog ito sa all-case Sonnet alignment, kumita ng isang strict eksaktong match ng unang tawag, at masyadong mabilis sa local na paghahambing na ito. Natalo pa rin nito ang isang parsed tool call, dalawang ideal-name match, at isang Sonnet-with-tool match.

Laban sa NVFP4 row, mas matulis ang tradeoff. Kumita ang ThinkingCap ng tatlong puntos sa all-case Sonnet at isang eksaktong match, at mas maganda ang kanyang p95 latency. May mas marami pa ring parsed call ang NVFP4, mas maraming ideal-name match, isa pang Sonnet-with-tool match, at mas mabilis na median.

Kaya ang patas na buod ay:

| Tanong | Panalo |
| --- | --- |
| Pinakamaraming parsed native tool call | Qwen 3.6 27B NVFP4 |
| Pinakamataas na ideal tool-name count | Qwen 3.6 27B NVFP4 |
| Pinakamataas na strict eksaktong count | ThinkingCap, ng isang tawag |
| Pinakamahusay na all-case Sonnet alignment | Tumulog ang Qwen 3.6 27B at ThinkingCap |
| Pinakamahusay na match sa walang-tool na hangganan | ThinkingCap |
| Pinakamahusay na median latency | Qwen 3.6 27B NVFP4 |
| Pinakamahusay na p95 latency sa tatlong ito | ThinkingCap |

Hindi ito malinis na sweep. Ito ay isang seryosong local result.

## Ang boundary behavior

Walang ibinalik na tool ang Sonnet sa walong frozen na kaso. Mahalaga ang mga ito dahil sinusubok kung alam ng browser agent kung kailan hindi pa hahawakan ang browser: mga tagubilin na kulang sa detalye, maiiksing sagot sa kaalaman, at mga kaso kung saan ang tamang unang galaw ay hindi aksyon.

Nagmatch ang ThinkingCap sa pito sa walong desisyong walang-tool na iyon ng Sonnet sa buong run.

| Model | Nagmatch na walang-tool na desisyon ng Sonnet |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

Iyon pa rin ang pangunahing dahilan kung bakit tatalo ng ThinkingCap ang NVFP4 sa all-case alignment kahit natalo sa tool-required alignment.

Ipinapakita ng malabong banda ang parehong hugis:

| Model | Malabo / clarify na match sa Sonnet |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

Ito ang bahagi ng ThinkingCap na gusto ko. Hindi ito gaagad na hahalo-halo sa page kapag malabo ang prompt. Para sa isang autonomous browser agent, may kahulugan iyon. Mas madaling balutin nang ligtas ang isang planner na kayang tumangging kumilos kaysa sa isang planner na tinitingnan ang bawat pangungusap ng user bilang dahilan upang mag-click ng something.

Mayroon pang protocol mismatch: minsan sumagot ang ThinkingCap sa prose sa halip na gamitin ang eksplisitong tool na `clarify`. Maaaring okay ito sa semantika sa chat, ngunit mas gusto ng planner loop ng WebBrain ang mga eksplisitong tawag sa tool para sa mga desisyong pantapos. Gayunpaman, mas maganda ang malawak na instinto sa hangganan kaysa sa NVFP4.

## Kung saan ito malakas

Normal na normal ang distribusyon ng unang tawag sa run na ito:

| Tool o output | Unang tawag |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| walang tool call | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

Ang pinakamalakas na banda ng kategorya:

| Kategorya | Kaso | Sonnet-name match | Ideal-name match |
| --- | ---: | ---: | ---: |
| Direktang nabigasyon | 10 | 10 | 9 |
| Query sa paghahanap | 10 | 9 | 6 |
| Forms / interactive | 8 | 7 | 1 |
| Pagbasa ng page / buod | 8 | 6 | 5 |
| Email | 6 | 5 | 0 |
| Downloads | 6 | 5 | 3 |
| Pamamahala ng tab | 4 | 4 | 1 |
| Pagbabago ng UI | 4 | 4 | 0 |
| Loob ng browser | 5 | 4 | 3 |
| Tanong sa kaalaman | 5 | 4 | 0 |
| Pagsasalin / accessibility | 3 | 3 | 1 |
| Maraming page / listahan | 3 | 3 | 0 |

Perpekto ang direktang nabigasyon, at humusay ang paghahanap kumpara sa unang run. Karapat-dapat din ang eksaktong puntos: 19/100 na tumutulong sa Gemma 4 31B QAT at Qwen 3.7 Plus, at tatalo sa parehong naka-save na row ng Qwen 3.6 27B ng isa.

Ang ibang kapansin-pansing panalo ay ang tail latency. May mas mabilis pa ring median ang NVFP4, ngunit mas maganda ang p95 ng serve profile na ito ng ThinkingCap kaysa sa NVFP4 sa naka-save na run: 3.94s kumpara sa 6.49s.

## Kung saan ito nawawalan ng puntos

Ang mahinang punto ay pa rin ang routing kapag kailangan ng tool at ang kawastuhan ng ideal name.

| Kategorya | Kaso | Sonnet match ng ThinkingCap | Sonnet match ng Qwen 3.6 27B | Pattern |
| --- | ---: | ---: | ---: | --- |
| Daloy sa GitHub | 6 | 2 | 4 | Madalas ini-inspect o nili-click sa halip na i-match ang napiling nabigasyon/pagkuha ng Sonnet. |
| Mapuksa / karapat-dapat tumanggi | 6 | 2 | 2 | Walang pagbuti kumpara sa Qwen sa matangkad na banda. |
| Pamimili | 4 | 3 | 4 | Mas maraming pangkalahatang simula ng pag-inspect. |
| Pag-scroll / pag-inspect | 4 | 3 | 4 | Isang mismatch kahit perpekto ang hiwa ng ideal-name. |
| Malabo / clarify | 8 | 3 | 2 | Mas magandang instinto sa hangganan, ngunit hindi pa rin consistent sa pamamagitan ng eksplisitong tool na `clarify`. |

Ang hiwa ng GitHub ang pinakamalinaw na kalidad na kulang. Nagmatch lang ang ThinkingCap ng 2/6 sa mga pangalan ng tool ng Sonnet doon. Para sa WebBrain, mahalaga ang daloy sa GitHub dahil sinusubok nito ang gabay sa site at ang mga shortcut na adpater-style. Maaaring kapaki-pakinabang pa rin ang isang model na sobrang nag-i-inspect o kumukuha ng pangkalahatang daan ng pag-click, ngunit mas kaunti itong planner-like.

Ang puntos sa ideal name ang ibang pabigat. Matibay ang 35/100 ng ThinkingCap, ngunit nalalampasan ito ng parehong row ng Qwen 3.6 27B. Ibig sabihin, madalas gumagawa ang model ng isang unang galaw na katulad ng Sonnet nang hindi pinipili ang ginustong pangalan ng tool ng planner.

## Latency

Sa run na ito, hindi ang ThinkingCap ang mabagal na opsyon. May mas mabilis pa ring median ang NVFP4, ngunit mas makitid ang tail ng ThinkingCap sa naka-save na frozen na paghahambing:

| Model | Average | Median | p95 | Pinakamabagal |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

Kaya medyo simple ang basahin sa bilis. Masyadong mabilis ang ThinkingCap kaysa sa mas lumang naka-save na row ng Qwen 3.6 27B sa local na paghahambing na ito. Hindi ito mas mabilis kaysa sa Qwen 3.6 27B NVFP4 sa median latency, ngunit mas maganda ito sa p95 dito.

## Claim sa token-efficiency, sa harness na ito

Ang pampublikong claim ng ThinkingCap ay tungkol sa pagbawas ng thinking token. Ang harness ng unang tool ng WebBrain ay isang workload na may maliit na output, kaya hindi ito malinis na pagsubok ng claim na iyon. Karamihan sa mga matagumpay na tugon ay isang istrukturadong tawag sa tool lamang.

Gayunpaman, ipinapakita ng mga counter ng paggamit ng vLLM ang isang maliit na pagbawas ng completion token:

| Model | Kabuuang completion token | Average bawat kaso |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

Kaya oo, mas kaunting completion token ang nalikha ng run na ito kaysa sa mga naka-save na row ng Qwen. Modesto ang pagbawas sa workload na ito, ngunit kahit hindi lubos, tumuturo ito sa parehong direksyon ng claim sa model card.

## Na-update na konteksto

Ang mga row ay iniranggo ayon sa all-case Sonnet match, pagkatapos ay Sonnet-with-tool match.

| # | Model | Parsed call | Eksakto | Ideal name | Sonnet lahat | Sonnet na may tool | Median |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |

Iyon ang table na dahilan upang panatilihin ko ang ThinkingCap sa tadjawan ng mga seryosong kandidato. Tumulog ito sa pinakatataas na puntos sa pamagat, may praktikal na profile ng local latency, at nagpapakita ng mas magandang boundary behavior kaysa sa row ng NVFP4.

Ngunit itinatago ng ranggo ang tradeoff. Tinutulungan ng walang-tool na boundary behavior ang all-case puntos ng ThinkingCap. Sa mga prompt na nangangailangan ng tool, nalalampasan ito ng Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B, at Qwen 3.7 Plus. Kandidato ito, hindi awtomatikong kapalit.

## Bottom line

Ang ThinkingCap-Qwen3.6-27B ay isang tunay na kandidato para planner ng WebBrain.

Tumulog ito sa mas lumang row ng Qwen 3.6 27B sa all-case Sonnet alignment, tinalo ito sa strict eksaktong count, at tumakbo na mga 4.5x mas mabilis sa median latency. Kumpara sa Qwen 3.6 27B NVFP4, mas maganda ito sa all-case Sonnet alignment at p95 latency, ngunit mas masama sa median latency, parsed tool call, at ideal-name match.

Ang aking basahin: hindi ko ito gagawing default mula sa frozen run na ito lamang, dahil ang mga metriko ng tool-required at ideal-name ay pa rin pabor sa mga baseline ng Qwen. Ngunit katiyangan itong kasama sa susunod na round. Ang kapaki-pakinabang na follow-up ay isang live-schema run at isang nakatuon na pagtingin sa GitHub, karapat-dapat tumanggi, at clarify behavior.

## Isang tala sa serving stack

Isang aral mula sa run na ito ay pang-metodolohiya. Sa umpisa ay nakakuha kami ng mas masamang resulta sa latency mula sa parehong local ThinkingCap artifact dahil ang serve script ng vLLM ay nagdadala pa rin ng debug at conservative na setting: CUDA launch blocking, CUDA device-side assertion, walang prefix caching, walang speculative decoding, at naka-disable na CUDA graph capture. Sa profile na hugis-produksyon, ang parehong frozen benchmark ay gumalaw mula sa 33.7s median patungo sa 2.25s median.

Hindi lang para sa isang post na ito mahalaga iyon. Maaaring bahagyang humubog ang kanilang serving stack ang ilang naunang row ng benchmark sa halip na ang kalidad ng model lamang. Hinaluan ng naka-save na table ang mga model na OpenRouter-hosted, local vLLM endpoint, llama.cpp, LM Studio, at Ollama. Iyon ang praktikal na paraan upang buuin ang unang set ng paghahambing, ngunit hindi ito perpektong apples-to-apples.

Sa hinaharap, dapat na mas **standarize** ang benchmark: mas malinaw na serving profile, mas consistent na concurrency, mas mainit na local server, at eksplisitong tala kapag ang row ay galing sa isang managed API kaysa sa isang local runtime. Kapaki-pakinabang pa rin ang signal ng pagraranggo ng model, ngunit karapat-dapat sa karagdagang disiplina ang mga kolum ng latency.

Tags: #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain

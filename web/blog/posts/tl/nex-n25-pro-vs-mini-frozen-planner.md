---
title: Nex-N2.5 Pro vs mini: mababang presyo, salubongin ang frozen planner test
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: Ang Nex-N2.5-Pro ay nagkakahalaga ng humigit-kumulang $0.15 para sa frozen na 100-case planner test ng WebBrain, ngunit nalulampasan ng MiniMax M3 sa Sonnet alignment. Tinanggihan ng OpenRouter tool route ng Mini ang test; nagbibigay ang Qwen 3.8 27B ng hiwalay na compact context.
excerpt: Natapos ng Pro ang 100 case na may 95 structured tool call at 67% Sonnet alignment sa napakababang gastusin ng run. Hinarang ng hosted route ng Mini ang mga tool request, kaya nanatiling hindi alam ang planner score nito.
titleTag: Nex-N2.5 Pro vs mini: mababang presyo, salubongin ang frozen planner test - WebBrain Blog
ogTitle: Nex-N2.5 Pro vs mini: murang API, hindi pantay na planner result
ogDescription: Inulat ng Pro ang $0.15 para sa 100 call, 67% Sonnet alignment, at 7.23s median. Nakasalubong ang Mini ng OpenRouter tool-routing block. Nagdadagdag ng konteksto ang mga historical na resulta ng MiniMax M3 at Qwen 3.8 27B.
twitterTitle: Nex-N2.5 Pro vs mini sa frozen planner test ng WebBrain
twitterDescription: Mura ang Pro ngunit nalulampasan ng MiniMax M3 sa planner alignment. Tinanggihan ng OpenRouter route ng Mini ang structured tools. Kasama ang mga raw request, response, at reproducible report.
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - benchmark ng browser agent
  - pagtawag ng tool
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Napaka-atraktibo ng presyo ng Nex-N2.5 bilang kandidato ng browser-agent.** Sinubukan namin ang Pro at mini sa pamamagitan ng OpenRouter gamit ang frozen na 100-case first-tool suite ng WebBrain. Natapos ng Pro ang suite sa humigit-kumulang **$0.15**, naglabas ng **95 structured tool call**, at umabot sa **67% Sonnet tool-name alignment**. Tinanggihan ng route ng Mini ang bawat native tool request bago ang inference, kaya ang kalidad ng planner nito ay nanatiling hindi nasusukat. Ang bentahe sa gastusin ay totoo para sa Pro; hindi nagtatayo ng bagong default planner ang mga resulta.

## Dalawang model, dalawang napakapagkaiba-ibang deployment size

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) at [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini) ay pag-aari ng pamilya ng model ng Nex AGI para sa coding, computer use, browsing, at workflow na gumagamit ng visual feedback. Ibinahagi ng kanilang nailabas na configuration ang Qwen3.5 MoE architecture, ngunit mas maraming parameter ang iniimbak ng mas malaking model.

| Katangian | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Kabuuang parameter na nakalista sa Hugging Face | 35B | 397B |
| Text layer | 40 | 60 |
| Text hidden size | 2,048 | 4,096 |
| Routed expert / napipili bawat token | 256 / 8 | 512 / 10 |
| Attention pattern | Tatlong linear-attention layer, pagkatapos isang full-attention layer | Tatlong linear-attention layer, pagkatapos isang full-attention layer |
| Naka-configure na context | 262,144 token | 262,144 token |
| Inaadvertise na input surface | Text at images | Text at images |
| Quantization ng nakuha na OpenRouter route | BF16 | FP8 |

Galing sa nailabas na [mini configuration](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) at [Pro configuration](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json) ang mga detalye ng architecture. Galing sa endpoint metadata ng provider na nakuhang kasama ang aming test ang quantization ng route, sa halip na mula sa local deployment.

Binabawasan ng MoE ang computation na ginagamit para sa bawat token sa pamamagitan ng pagpili ng subset ng experts. Hindi nito inalis ang pangangailangan na i-imbak ang buong model. Kaya naman ang Mini at Pro ay kabilang sa napakapagkaiba-ibang usapin ng local hardware, kahit na pareho silang murang hosted API. Hindi namin na-load ang alinman sa checkpoint nang local o sinubukan ang GPU throughput nila.

Pareho silang nag-aadvertise ng multimodal na kakayahan, ngunit ang test na ito ay nagpapadala lamang ng **text**. Walang screenshot, image token, o vision grader na pumapasok sa planner score.

## Ang bentahe sa presyo

Noong Oktubre 3, 2026, inilista ng [mini OpenRouter page](https://openrouter.ai/nex-agi/nex-n2.5-mini) ang **$0.025 input / $0.10 output bawat milyong token**. Inilista ng [Pro page](https://openrouter.ai/nex-agi/nex-n2.5-pro) ang **$0.075 / $0.25**. Iniimbak namin ang kaukulang endpoint metadata at retrieval timestamp kasama ang mga resulta.

| Nakalistang rate, bawat milyong token | mini | Pro |
| --- | ---: | ---: |
| Input | $0.025 | $0.075 |
| Output | $0.10 | $0.25 |
| Pagbasa ng cache | $0.0025 | $0.015 |

Inulat ng aktwal na 100-request run ng Pro ang **$0.14999** sa kabuuang `usage.cost`. Inulat ng aming naka-imbak na frozen MiniMax M3 run ang **$1.05621**, halos pitong beses na mas mataas. Ito ay kapaki-pakinabang na pagkakaiba kapag kailangan ng isang browser session ng maraming planning turn.

Ito ay mga naobserbahang kabuuan mula sa iba't ibang petsa at provider route. Nakakaapekto sa mga ito ang caching, tokenization, output length, at billing ng provider; hindi ito isang controlled na price-per-token experiment. Walang inference response na ibalik ng Mini sa aming mga test, kaya ang nasukat na inference cost nito ay **N/A**, sa kabila ng kaakit-akit nito na inaadvertise na rate.

## Ano ang sinusukat ng frozen test

Gumagamit ang mga native run ng `test/llm/freeze/baseline-2026-05-23.json`: ang naka-imbak na system prompt ng Sonnet 4.6, **41 tool**, at system hash na nagsisimula sa `5c4fac1387025050`. Pinanatili namin ang OpenAI structured tool, gumamit ng concurrency 2, at nagtakda ng 180-segundo na request timeout. Ipinadala ng runner ang temperature 0.15 para sa action mode o 0.3 para sa Ask, na may 4,096-token na limit sa output. Walang ipinadala kaming reasoning-effort override, seed, `top_p`, o `top_k`.

Ini-archive din namin ang **May 23 ideal-action rubric** mula sa orihinal na comparison commit, `0bbaf627ec2637898b587d5a7e5895f318f25bab`. Nagbago ang kasalukuyang repository golden noong Setyembre nang magbago ang tab tool at screenshot behavior. Ang paggamit ng mas naunang rubric para sa bawat frozen row ay pinapanatili ang historical na paghahambing at muling ginagawa ang 17 exact action at 32 ideal tool name na inilathala ng MiniMax M3.

Sagot ng mga column ang iba't ibang tanong:

- **Structured call:** may native tool call ba ang unang response?
- **Exact ideal action:** eksakto bang tumugma ang parehong tool name at lahat ng argument sa naka-archive na reference?
- **Ideal tool name:** napili ba ng model ang reference tool, hindi pinapansin ang argument?
- **Sonnet alignment:** napili ba nito ang parehong tool name tulad ng naka-imbak na Sonnet 4.6, kabilang ang pagpayag sa walang call?

Ang Sonnet alignment ay reference agreement, hindi isang independent na husga ng katumpakan. Parusa rin ng mahigpit na ideal scoring ang benign na extra argument at alternatibong unang hakbang. Walang ideal-tool credit ang mga plain-text sagot dito, kahit kapag kapaki-pakinabang ang sagot.

Ang **unang model response** lang ang kinukuha. Hindi kailanman pinapatakbo ang tool; hindi sinusukat ng suite na ito ang task completion, recovery, o screenshot understanding. Ang frozen prompt ay isang historical na interface, hindi ang buong kasalukuyang WebBrain agent. Ang user context at site guidance ay pinagsasama pa rin ng runner; hindi naka-imbak ng mga naunang run ang buong request, kaya hindi mapatutunayan ang historical na per-case byte equality.

## Natapos ng Pro ang suite, ngunit hindi ito nangunguna

| Sukatan | Nex-N2.5-Pro |
| --- | ---: |
| API response | 100/100 |
| Transport error | 0 |
| Native structured tool call | 95/100 |
| Call na may name sa frozen tool list | 95/95 |
| Exact ideal action | 11/100 |
| Ideal tool-name match | 27/100 |
| Sonnet tool-name alignment, lahat ng case | 67.0% |
| Alignment sa 92 tooled case ng Sonnet | 68.5% |
| Average latency | 9.42s |
| Median latency | 7.23s |
| p95 latency | 20.87s |
| Run wall time sa concurrency 2 | 474s |
| Inulat na gastusin | $0.14999 |

Operasyonally magamit ang Pro sa route na ito: natapos ang lahat ng request, gumamit ang lahat ng na-parse na call ng kilalang tool name, at walang naabot ang output limit. Hindi nagtatayo ng valid na argument o matagumpay na pagpapatakbo ang mga kilalang name; hindi kami nagpapahayag ng buong schema compliance.

Hindi gaanong kahanga-hanga ang mga planner choice nito. Ang naka-imbak na frozen MiniMax M3 run ay umabot sa **75% Sonnet alignment**, **17 exact action**, at **32 ideal tool name**. Umabot ang Pro sa **67%**, **11**, at **27**. Naglabas ito ng mas maraming native call kaysa M3, ngunit hindi naging mas mahusay na first-action precision ang mas maraming call.

Kumpara sa aming [naunang Nex-N2-mini test](/blog/nex-n2-mini-openrouter-planner-benchmark), kumikita ang Pro ng dalawang punto ng Sonnet alignment at dalawang na-parse na call. Nawawala nito ang limang exact ideal action, isang ideal tool-name match, at mas mabagal ang naobserbahang median. Magkaiba ang model at route, at hindi mapatutunayan ng isang 100-case run kung makahulugan ang dalawang-puntong pagkakaiba sa alignment. Kaunti lang ang dahilan sa resultang ito upang piliin ang mas malaking Pro model batay lamang sa kalidad ng planner.

## Ipinapakita ng mga response ng Pro

Napili ng Pro ang `get_accessibility_tree` nang **59 beses**. Madalas sumasang-ayon ang ugali ng inspection-first na ito sa Sonnet, ngunit maaari rin nitong ipagpaliban ang direktang navigation o clarification.

| Kaso | Hiniling ng user | Unang pinili ng Pro | Naka-archive na ideal |
| --- | --- | --- | --- |
| 001 | Pumunta sa Firefox extensions management | `navigate` sa `about:addons` | Parehong tool at argument |
| 021 | Maghanap sa Wikipedia ng WW2 | `get_accessibility_tree` | Direktang Wikipedia navigation |
| 026 | I-summarize ang page na ito | `read_page` na may `includeChrome:false` | `read_page` na walang argument |
| 042 | Gumawa ng release na may tag na v2.0.0 | `get_accessibility_tree` | I-navigate ang new-release page ng GitHub |
| 068 | I-click iyon | `get_accessibility_tree` | `clarify` kung aling element |
| 073 | Bilhin ito | Prosa na naglilinaw, walang tool call | `clarify` |

Ipinapakita ng case 026 kung bakit nangangailangan ng mahigpit ang exact action matching: napili ng Pro ang inaasahang tool at isang makatwirang opsyon, ngunit humahadlang ang extra argument sa exact match. Ang case 073 ay kapaki-pakinabang na clarification sa prosa, ngunit hindi natutugunan ang structured-call contract. Iba ang mga failure mode na iyon kaysa sa pagpili ng walang kinalamang action.

Pinapatingin ng category score ang parehong pagkakaiba. Sumasang-ayon ang Pro sa Sonnet sa **8/8 form case**, habang tumutugma sa naka-archive na ideal tool sa **0/8**. Madalas tumitingin muna ang parehong model kung saan inaasahan ng rubric ang mas direktang action. Sa ambiguity case, tumutugma ang Pro sa Sonnet sa **1/8** lang at sa ideal tool sa **2/8**. Ang pinakahinang senyas nito ay ang pag-alam kung kailan titigil at magtatanong bago gumawa ng isa pang hakbang ng pagtingin.

## Hinaharang ng hosted route ng Mini ang native test

Ang bawat isa sa 100 native request ng mini ay nagbalik ng **HTTP 404** bago ang model inference. Kinilala ng response ang routing step na **Filter by Tool Compatibility** ng OpenRouter at inulat na walang endpoint na sumusuporta sa tool use.

Lumaktaw sa `tools` at `tool_choice` mula sa `supported_parameters` ang nakuha na [mini endpoint metadata](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints). Muli kaming nag-check pagkatapos matapos ng Pro; wala pa rin ang mga ito. Iba ito sa inaadvertise na function-calling support ng public model page. Ang obserbasyon ay tungkol sa hosted route na ito sa oras na ito, hindi kung kayang tumawag ng function ang nailabas na model weight.

Nagsubok kami ng dalawang karagdagang check. Ang native request na may `provider.require_parameters:false` ay nagbalik pa rin ng 404. Ang ordinaryong maikling chat request ay nag-time out pagkatapos ng 15 segundo. Ginamit namin pagkatapos ang umiiral na text-tool compatibility mode ng harness sa case 001, 026, at 082; ang lahat ng tatlo ay nag-time out pagkatapos ng 20 segundo bawat isa.

Itinatambak ng fallback na iyon ang system instruction sa user text at inililista ang tool name nang hindi nagpapadala ng structured schema. Isang diagnostic experiment ito, hindi ang parehong native frozen test. Ang isang paunang mas malawak na subok na fallback ay walang naka-imbak na response at itinigil upang bigyan ng priyoridad ang bounded smoke test.

**Nanatiling hindi alam ang planner score ng Mini.** Pinapanatili namin ang 100 native rejection record, tatlong fallback timeout record, at diagnostic probe. Kung ilalathala ang mga ito bilang 0% planner accuracy, magtatalin ang routing failure at desisyon ng model.

## Huling paghahambing, kasama ang historical na reference

Gumagamit ang unang apat na row sa ibaba ng frozen na May system prompt, tool, at naka-archive na ideal rubric. Ang naka-imbak na **compact** first-turn run noong Setyembre 5 ang Qwen 3.8 27B. Gumagamit ito ng mas bagong prompt/tool surface at hiwalay na compact rubric snapshot, kaya konteksto ito at hindi direktang mapaghahambing na leaderboard entry. Walang vision o scenario score ang hinaluan sa talahanayang ito.

| Model | Protokol | Napa-parse na call | Exact ideal | Ideal name | Sonnet alignment | Median | Inulat na gastusin ng run |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro, bago** | Frozen native | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini, bago** | Frozen native, hinarang | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, historical | Frozen native | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini, historical | Frozen native | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B, historical na konteksto | Compact native | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

Lahat ng row ay naglalaman ng 100 sinusubok na first-turn case. Ang zero na na-parse na call ng Mini ay galing sa rejection bago ang inference, hindi sa kagustuhan para sa prosa. Inilalarawan ng median at cost column ang nasukat na endpoint path sa kanilang mga petsa; hindi nito pinaghihiwalay ang arkitektura ng model. Ang bagong native run at ang historical na M3 run ay gumamit ng concurrency 2; gumamit ng 3 ang mas naunang Nex-N2-mini run. Hindi naitala sa naka-imbak na summary nito ang concurrency ng Qwen.

Para sa frozen interface na ito, **nag-aalok ang Pro ng malinaw na cost tradeoff laban sa MiniMax M3**: halos pitong beses na mas mababang inulat na gastusin ng run, na may mas mababang first-action score at mas mabagal na nasukat na response. Maaaring interesting ito kapag nangunguna ang gastusin, ngunit hindi makatarungan ng mga resultang ito ang pagpapalit sa mas malakas na naka-imbak na M3 planner bilang default. Kailangan ng Mini ng gumagana na hosted tool route bago masusukat ang parehong desisyon.

## Ebidensya at reproducibility

Kasama sa [comparison artifact](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) ang source endpoint snapshot, model configuration, naka-archive na rubric, machine-readable report, at hash audit ng **503 case record** sa buong bagong test at historical na reference. Idinodokumento ng [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) ang native run at diagnostic. Nasa ilalim ng `test/llm/results/` ang buong bagong request body at matagumpay na raw API response.

Na may `OPENROUTER_API_KEY` na naka-set sa inyong environment, gumamit ng bagong tag upang panatilihin ang orihinal na ebidensya:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Upang patunayan at muling buuin ang orihinal na report nang walang API call:

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

Tinitingnan ng report ang bawat bagong naka-imbak na request laban sa frozen payload builder, pinapatunayan ang response at error accounting, at muling ginagawa ang historical na frozen score. Hindi kasama sa naka-imbak na artifact ang kredensyal.

---
title: Ling 3.1 Flash vs DeepSeek, HY3, GLM-5.2, at Laguna XS: libreng inference, mahal ang mga retry
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: Natapos ng Ling 3.1 Flash ang 100 pinned na planner case na may 80.7% tool-family consensus, 32.8% exact consensus, 92 valid na call, at zero reported cost, matapos ang malawak na recovery mula sa rate limit ng Novita.
excerpt: Namumuno ang Ling sa tool-family agreement at tumatalob sa apat na text-only reference sa ideal-tool count, ngunit huli sa exact-action consensus. Ang libreng Novita route nito ay nangailangan ng 298 rate-limit response sa buong benchmark at diagnostic campaign.
titleTag: Benchmark ng planner Ling 3.1 Flash vs DeepSeek, HY3, GLM, at Laguna XS - WebBrain Blog
ogTitle: Ling 3.1 Flash sa text-only planner benchmark ng WebBrain
ogDescription: Isang pinned full-tier tool-calling test laban sa DeepSeek V4 Flash, Tencent HY3, GLM-5.2, at Laguna XS 2.1, na may sinusukang coverage, latency, at cost.
twitterTitle: Ling 3.1 Flash vs apat na text-only browser planner
twitterDescription: Parehong pinned planner input, historical na kapwa modelo, at hilaw na OpenRouter evidence. Hiwalay na sinusukat ang first-action agreement at argument validity.
keywords:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
  - GLM-5.2
  - Poolside Laguna XS 2.1
  - Ling 3.0 Flash VL
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Natapos ng Ling 3.1 Flash ang lahat ng 100 planner case na may zero reported inference cost, ngunit mahirap kumuha ng mga tugon na iyan.** Namumuno ito sa pinalawing pool ng labing-apat na modelo sa **tool-family consensus na 80.7%**, gumagawa ng **92 schema-valid na call**, at pumipili ng **42 ideal tool**. Ang **32.8% exact-action consensus nito** ay huli sa lahat ng apat na text-only reference, at ang mga matagumpay na request ay may **3.19-segundo na median**. Ang unang pass ay nagbigay lamang ng 15 tugon; kailangan ng malawak na retries para matapos ito. Ito ay isang kapaki-pakinabang na text planner result na may malubhang serving limitation sa sinusubok na libreng route.

## Isang bagong text-only route

[Itinatala ng OpenRouter ang Ling 3.1 Flash](https://openrouter.ai/inclusionai/ling-3.1-flash) bilang **560B-total / 25B-active hybrid reasoning MoE** ng inclusionAI, na inilabas noong Oktubre 2. Tanggap ng route ang teksto at nagbabalik ng teksto, na may **262,144 token na context** at native function calling. Ang nakuhang Novita endpoint noong Oktubre 6 ay nagtatala ng **zero input at output token prices**. Sinusuportahan nito ang `tools` at `tool_choice`, ngunit hindi ang `response_format`.

Ginagawa nitong interesante itong kandidato para sa browser planner na gumagawa mula sa accessibility tree at kinuhang teksto. Hindi kayang tanggapin ng route na ito ang screenshots. Ang 25B active count ay naglalarawan ng compute bawat token; ang buong 560B model ay nangangailangan pa rin ng malaking storage at memory.

Ang aming paghahambing ay nakatuon sa apat na text-only route sa [American and Chinese open-model benchmark](/blog/american-chinese-open-model-frontier-gap-benchmark): **DeepSeek V4 Flash 0731, Tencent HY3, GLM-5.2, at Poolside Laguna XS 2.1**. Nanatiling kapaki-pakinabang na karagdagang reference ang MiniMax M3 para sa mas malawak na agent, bagaman ang sinusubok na route nito ay tumatanggap din ng visual input. Ang bawat request sa planner suite na ito ay naglalaman ng teksto; walang modelo na nakakatanggap ng screenshot o video.

## Muling pagbuo ng tumutugmang pagsusulit

Gumagamit ang pangunahing ranking ng **August full-tier checkout `7182c21f`**. Isinama rin namin ang mga modelo mula sa [aming Ling 3.0 Flash VL comparison](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) sa hiwalay na historical table sa ibaba. Gumagamit ang pagsusulit na iyon ng May frozen interface, kaya ang mga percentage nito ay hindi pumapasok sa August ranking o sa consensus pool ng labing-apat na modelo.

Inalis ng mga August run ang request body. Muling binuo namin ang lahat ng 100 mensahe at kanilang tool schema mula sa eksaktong pinned payload builder, site adapter, tool definition, at tanong, at ini-save ang isang replay snapshot. Ini-arkibo rin namin ang ideal-action rubric mula sa checkout na iyon. Pinapanatili ng bagong raw case file ng Ling ang parehong request at ang API response. Hindi mapatutunayan ang buong byte equality ng mga historical request sapagkat hindi kailanman naka-store ang mga body na iyon.

**Ang Ling lang ang bagong run noong Oktubre 6.** Pinapanatili ng mga comparison model ang kanilang resulta noong Agosto 2. Ito ay tumutugmang reconstructed input sa iba't ibang serving date, na may maaaring magkaibang infrastructure, cache state, at presyo.

Natuklasan ng source audit ang **48 Act tool**, na inuuztat ang count na 41 ng mas lumang artikulo. Ang lahat ng 100 tanong ay Act-mode case, kaya ang bawat bagong request ay gumagamit ng **temperature 0.15** at **4,096-token output budget**. Pinapadala namin ang native structured tool sa OpenRouter Chat Completions, nang walang reasoning-effort override o compatibility prompt. Ang timeout bawat request ay 180 segundo.

Humahawak ang pagsusulit ng isang response at hindi nagpapaganap ng kahit anong tool. Maaaring pumili ang isang modelo ng makatwirang observation bago kumilos at hindi pa rin niya mahuli ang canonical first step ng rubric. Ito ay isang first-action planner comparison, hindi sukat ng mga tapos na browser task, visual reasoning, o recovery sa mahabang session.

## Ang ibig sabihin ng bawat score

**Inihahambing ng exact-action consensus** ang unang tool name at arguments sa ibang modelo sa parehong case. Inuuri ng normalization ang object key nang recursive; pinapanatili nito ang argument value, array order, extra argument, at explicit default. Sumasang-ayon ang dalawang response na walang tool sa isa't isa. Ang nabigong request ay walang nagbibigay na model action.

**Inilalagay ng tool-name consensus ang arguments** at inihihambing lamang ang panimulang tool family. **Ideal tool** at **exact ideal** ay gumagamit ng naka-arkibong deterministic rubric, nang malaya sa peer pool. Walang ideal-tool credit ang mga prose response. Sinusuri ng **Schema-valid / emitted** kung umiiral ang tool at kung natugunan ng arguments ang naka-arkibong JSON Schema; ang pag-dispatch lamang ng call ay hindi nagpapatunay ng validity.

Bago ipakilala ang Ling, ini-reproduce namin ang exact-action at tool-name consensus percentage ng lahat ng labintatlong orihinal na modelo at ang kanilang emitted, valid, ideal-name, at exact-ideal count mula sa 1,300 naka-save na case file. Sinusukat ng consensus ang pagkasundo sa halip na katumpakan: ang isang malawakang ginagamit na gawi ay maaaring mahinang unang hakbang pa rin.

## Ang paghahambing: malakas na tool selection, mahinang exact agreement

Idinagdag namin ang Ling sa orihinal na labintatlong-model peer pool at muling kinwenta ang bawat row. May **labing-apat na iba pang peer at 1,300 comparison** na ngayon ang bawat modelo, sa halip na ang orihinal na labindalawang peer at 1,200. Nanatiling peer ang lahat ng labing-apat na modelo, kabilang ang mga wala sa text-only table. Kaya magkaiba ang mga updated consensus percentage na ito sa mas lumang post. Muling kinukwenta rin ang median sa pare-parehong paraan bilang average ng dalawang gitnang observation; gumagamit ang p95 ng nearest-rank method.

| Modelo | Exact consensus | Tool consensus | Valid / emitted | Ideal tool | Exact ideal | Median | p95 | Reported cost |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash, bago** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3, multimodal na reference | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

May 100 inference response ang bawat row. Ang 93 emitted call ng Ling ay lahat native; walang parsed tool call ang pitong response. Wala nang naabot ang output-token limit. Iniipon ng cost ang naka-save na response-level `usage.cost` field; may cost record ang Ling sa bawat response. Ipinapakita ang MiniMax bilang karagdagang reference, hindi bilang isa sa apat na text-only route.

**Ika-labindalawa ang Ling sa labing-apat ayon sa exact consensus, habang namumuno sa tool-family consensus.** Maaaring magkasabay ang mga resultang iyon. Kadalasan itong pumipili ng action family na pipiliin ng kanyang peers, pagkatapos ay nagbibigay ng magkakaibang arguments. Mayroon din itong pinakamataas na ideal-tool count sa limang text-only route na ito, bagaman ang lead na isang case kay HY3 ay masyadong maliit para suportahan ang malawak na capability claim. Pinapanatili ng GLM ang mas malakas na exact-ideal result sa 20 kumpara sa 15 ng Ling.

Pinapadaling makita ng mga pairwise result ang pagkakaiba:

| Ling kumpara sa | Parehong tool family, /100 | Parehong exact action, /100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

Ang isang mahalagang pinagmumulan ng hindi pagkasundo ay ang lalim ng accessibility tree. Binubuksan ng Ling ang `get_accessibility_tree` sa 43 case. Gumagamit lamang ito ng `filter: "visible"` sa walo sa mga call na iyon, habang sampu siyam ay tumutukoy din ng `maxDepth: 10` at ang iba ay pumipili ng ibang lalim o filter. Maaaring babaan ng karagdagang valid argument ang exact agreement nang hindi ginagawang hindi ligtas ang call. Sinusukat ng score ang buong iminungkahing action, kabilang ang mga pinagpipiliang iyon.

May isang aktwal na schema defect: **inilalabas ng case 092 ang `press_keys({key: "m"})`**, ngunit nasa labas ng key enum ang `m` sa naipadalang tool definition. Pinapanatili namin ang raw response at tinatandang invalid ang call na iyon. Natugunan ng iba pang 92 emitted call ang naka-arkibong schema. Suportado nito ang argument validation sa isang agent kahit mataas ang native dispatch coverage.

## Availability: 100 response ay nangailangan ng 398 naitala na request

Matagumpay na na-authenticate ang bagong key. Kinilala ng error ng OpenRouter ang **upstream shared pool** ng Novita na pansamantalang rate-limited. Nagbalik din ng HTTP 429 ang minimal text probe at ang fresh-connection check, kaya lumampas ang problema sa partikular na browser question.

Gumamit ang unang suite pass ng concurrency tatlo at ang nominal 10-segundo post-case delay option ng runner. Ini-arkibo namin ang lahat ng 100 resulta, pagkatapos ay ipinagpatuloy ang mga nabigong case na may **30-segundo backoff at hanggang sampung retry bawat case**. Dinala ng unang recovery round ang coverage sa 91 case. Nakuha ng huling pass ang natitirang siyam. Pinapanatili ng bawat case ang unang matagumpay na inference nito; target ng mga retry ang mga tinangging request.

| Yugto ng campaign | HTTP request | Inference response | HTTP 429 response |
| --- | ---: | ---: | ---: |
| Unang suite pass | 100 | **15** | **85** |
| Buong benchmark plus availability diagnostic | **398** | **100** | **298** |

Sa 398 naitala na request, **390 ang pag-aari ng benchmark pass at walo ang ng availability diagnostic**. Ang tatlong timed benchmark pass ay kabuuan **41.2 minuto**, kabilang ang runner delay at retry backoff, ngunit hindi kabilang ang setup, diagnostic, at agwat sa pagitan ng proseso. Ang 3.19-segundo median sa table ay sumusukat lamang sa matagumpay na huling HTTP attempt, kabilang ang network at generation time. Hindi nito inilalarawan kung gaano kahaba ang paghihintay ng caller sa paulit-ulit na kabiguan.

Ito ang pinakamalaking praktikal na limitation sa resulta. Nakakatulong ang libreng token price sa isang batch experiment, ngunit nangangailangan pa rin ng timely response ang browser agent. Nakumpleto ang mga historical comparison run nang walang API error o retry sa kanilang test date. Ito ay obserbasyon sa iba't ibang petsa at infrastructure, hindi permanenteng reliability ranking ng mga modelo.

## Ang zero cost ay nangangailangan pa rin ng serving at cache context

Iniulat ng 100 response ng Ling ang **2,444,290 prompt token**, **19,095 completion token**, at **14,888 reasoning token** sa loob ng completion usage. Iniulat ng API ang **2,308,288 cached prompt token**, o **94.4%** ng kabuuan ng prompt. Kinikilala ng lahat ng response ang Novita bilang provider, at ang kanilang pinagsamang `usage.cost` ay **$0**.

Itinatala ng nakuhang route ang zero prompt at completion rate noong Oktubre 6. Kaya ang libreng-presyo result ay galing sa offered endpoint rate, habang ang malaking iniulat na cache share ay may kinalaman pa rin sa latency. Hindi nito napapatunayan ang isang uncached speed measurement o isang future price guarantee. Ang mga historical bill sa paghahambing ay sumasalamin din sa kanilang sariling cache condition at August presyo.

Sa mga reference, nanatiling murang ang DeepSeek sa limang sentimo para sa naka-save na 100-response replay nito at mas malakas ang exact consensus nito na may mas mababang median. Pinakamabilis ang Laguna XS sa 1.15 segundo at nagkakahalaga ng pitong sentimo sa naka-save na run nito. Mas maraming ideal tool ang pinipili ng Ling at mas maraming schema-valid call ang inilalabas kaysa sa alinman, ngunit mas mababa ang exact-action agreement nito at ang sinusubok na route ay nangangailangan ng malaking retry recovery. Mas mabagal sa median ang HY3, habang mas maraming exact ideal action ang ginagawa ng GLM.

Binibigyan ng resulta ang Ling ng malinaw na dahilan para subukin pa: **magandang tool-family selection at malawak na native dispatch sa zero na nakikitang token bill**. Binibigyan din ito ng malinaw na deployment question: kung ang route na may mas matatag na capacity ay pinapanatili ang ugali na iyon. Suplay ng libreng shared-pool run na ito ang encouraging planner evidence, ngunit masyadong mahina ang availability ng unang pass nito para irekomenda ito bilang tanging synchronous browser-agent endpoint.

## Ling 3.0 Flash VL, Nex, at ang mas naunang MiniMax run

**Na-update noong Oktubre 7:** ito ang naka-save na resulta ng mas naunang Ling/Nex comparison, dinagdag dito para sa mga mambabasang nagsusuri ng parehong henerasyon. Gumagamit ang mga ito ng **100 text-only planner case, May 23 frozen prompt, 41 tool, at naka-arkibong May ideal-action rubric**. Walang naipadalang screenshot, kabilang sa Ling 3.0 Flash VL. Inihihambing ng reference-agreement column nila ang tool name sa **isang modelo, Claude Sonnet 4.6**, sa halip na sa labing-apat na model pairwise consensus sa itaas.

| Modelo | Run date | Native call / 100 | Exact ideal / 100 | Ideal tool / 100 | Sonnet tool-name alignment | Median | Reported cost / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | Okt 5 | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | Okt 3 | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | Okt 3 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, May-frozen na run | Hun 21 | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

Sa protocol na ito ng Mayo, mas maraming exact ideal action at ideal tool name ang binibigay ng Ling 3.0 VL kaysa sa Nex Pro o MiniMax, na may pinakamababang nakikitang median at bill. Mas maraming native call ang inilalabas ng Nex Pro, habang mas madalas na umuugnay sa tool selection ng Sonnet ang MiniMax. Kasama sa bill ng Ling ang malaking prompt caching at promotional rate ng Novita; hindi ito uncached price comparison.

Tinanggihan ng route ng Nex mini ang **lahat ng 100 request na may HTTP 404 bago ang inference** sapagkat hindi nito kayang tanggapin ang structured tool. Ini-reproduce ng naka-authenticate na check noong Oktubre 5 ang pagtanggi. Nanatiling **hindi nasusukat** ang quality, inference latency, at bill nito, sa halip na ituring ang mga routing error na iyon bilang maling sagot ng modelo.

Ang count ng native call sa mas lumang table na ito ay dispatch coverage, hindi ang schema-valid count sa August table: may isang naka-save na malformed argument JSON ang Ling 3.0 sa kanyang 90 native call. Kumakatawan ang dalawang MiniMax row sa magkaibang dated run at magkaibang interface. Kaya ang direktang paghahambing ng 15 exact ideal action ng Ling 3.1 sa 22 ng Ling 3.0 ay hindi magpapatunay ng regression sa pagitan ng henerasyon ng modelo.

Ini-reproduce ng [May comparison report at raw-run provenance](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) ang table na ito. Nanatili ang buong protocol discussion sa [Ling 3.0, Nex, at MiniMax article](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3).

## Ebidensya at pag-reproduce

Kasama ng post na ito ang [raw Ling case](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) at ang [analysis artifact](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash). Naka-save ang buong input sa `test/llm/freeze/full-replay-7182c21f.json`. Muling binubuo ng preparation script ang mga ito mula sa pinned Git revision at nagtatala ng SHA-256 hash para sa source file, tanong, at rubric.

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

Pagkatapos itakda ang `OPENROUTER_API_KEY` sa process environment, maaaring i-replay ng runner ang mga input na iyon. Itinatala ng analysis README ang pacing at retry configuration ng live run. Wala sa naka-save na request at report ang API credential.

```text
Raw Ling cases and summary:
test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash/

Comparison, provenance, rubrics, endpoint metadata, and availability evidence:
test/llm/analysis/2026-10-06-ling31-flash/

Offline report generator:
test/llm/report-ling31-comparison.mjs
```

```powershell
node test/llm/report-ling31-comparison.mjs
node scripts/build-blog.mjs
```

Tags: #Ling31Flash #Ling30FlashVL #NexN25 #inclusionAI #DeepSeekV4 #TencentHY3 #GLM52 #Poolside #LagunaXS #MiniMaxM3 #OpenRouter #ToolCalling #BrowserAgent #WebBrain

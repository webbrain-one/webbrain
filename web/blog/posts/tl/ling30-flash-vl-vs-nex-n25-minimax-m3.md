---
title: Ling 3.0 Flash VL kumpara sa Nex-N2.5 at MiniMax M3: mas murang frozen planner
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: Kumpletong natapos ng Ling 3.0 Flash VL ang frozen 100-case planner test ng WebBrain na may 72% Sonnet alignment, 22 exact actions, 1.73s median, at $0.00977 na naobserbahang gastos. Ihambing ang Nex-N2.5 Pro, mini, at MiniMax M3, kasama ang konteksto ng cache at presyo.
excerpt: Ginudlad ni Ling ang bilang ng exact actions ng Nex Pro at mas mabilis itong tumatakbo. Pinapanatili ng MiniMax M3 ang mas malakas na Sonnet alignment. Ang sub-cent replay cost ni Ling ay nakinabang sa promotional route at 94.7% cached prompt tokens.
titleTag: Ling 3.0 Flash VL kumpara sa Nex-N2.5 at MiniMax M3 - WebBrain Blog
ogTitle: Ling 3.0 Flash VL: 72% planner alignment para sa isang sub-cent cached replay
ogDescription: 100 kumpletong case, 22 exact actions, at 1.73s median. Ihambing ang Nex-N2.5 Pro, mini, at MiniMax M3, kabilang ang tinatayang presyo ni Ling na walang cache.
twitterTitle: Ling 3.0 Flash VL sa frozen planner benchmark ng WebBrain
twitterDescription: Mas mabilis at mas mura kaysa naibarang Nex Pro at MiniMax M3 runs. 72% Sonnet alignment, 22 exact actions; ang 94.7% prompt caching ay nakatulong sa $0.00977 na naobserbahang gastos.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Matibay na budget-planner candidate ang Ling 3.0 Flash VL sa pagsusulit na ito.** Kumpletong natapos nito ang frozen 100-case suite ng WebBrain na may **72% Sonnet tool-name alignment**, **22 exact ideal actions**, at **1.73-segondong median**. Ang naobserbahang replay cost ay **$0.00977**, na nakatutulak ng promotional provider route at **94.7% cached prompt tokens**. Talo nito ang naibarang Nex-N2.5-Pro run namin sa first-action scores, bilis, at iniulat na gastos. Pinapanatili ng MiniMax M3 ang mas mataas na Sonnet alignment, habang blocked pa rin ang hosted tool route ng Nex-N2.5-mini.

## Ang dala ni Ling sa paghahambing

[Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) ay native image-and-video model ng inclusionAI, na nakabatay sa **124B-total / 5.5B-active MoE**. Inilalarawan ng model card nito ang 42-layer hybrid backbone na may KDA at Gated MLA layers sa 5:1 ratio, isang visual encoder, at isang MLP projector. Sinusuportahan ng release ang context window na hanggang 256K token at may MIT license.

Ginagawang kawili-wili ang mga katangiang iyan para sa browser agents: malaking stored model, medyo maliit na active compute, at native visual input. Gayunpaman, kailangan pa ring itabi ng 5.5B-active model ang buong weights nito. Sinusubukan ng post na ito ang isang hosted API; hindi ito nagtatakda ng lokal na hardware o throughput result.

Inaalok ng [OpenRouter route](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) ang native tools at reasoning, na may Novita at DeepInfra endpoints. Ang nakuhang metadata namin ay naglilista ng 262,144 token ng context sa Novita at 131,072 sa DeepInfra. Gumamit kami ng automatic routing, at **ang lahat ng 100 sinusukat na response ay galing sa Novita**.

Sa kabila ng pangalang VL, ito ay **text-only planner test**. Nagpapadala kami ng browser context, instructions, at tool schemas, nang walang screenshots o video. Nasa labas ng paghahambing na ito ang vision quality ni Ling.

## Ang iisang frozen interface at pagmamarka

Ginamit muli namin ang May 23, 2026 snapshot sa `test/llm/freeze/baseline-2026-05-23.json`: ang naibarang Sonnet 4.6 system prompt, **41 structured tools**, at system hash na nagsisimula sa `5c4fac1387025050`. Tumatakbo ang Ling na may concurrency 2, 180-segondong timeout, at 4,096-token output budget. Walang naka-pin na provider o reasoning effort. Gumagamit ang runner ng temperature 0.15 para sa action modes at 0.3 para sa Ask.

Galing sa orihinal na May 23 goldens ang mga ideal action, na na-archive na para sa [aming Nex-N2.5 comparison](/blog/nex-n25-pro-vs-mini-frozen-planner). Hindi namin hinaluan ng updated na tab-tool at screenshot rubrics ng Setyembre ang mas lumang interface na ito.

Ginalaw muli namin ang Ling at gumawa ng authenticated mini route check noong Oktubre 5. Isinusuporta ng paghahambing ang Oktubre 3 run ng Nex Pro, mga record ng pagtanggi ng mini noong Oktubre 3, at ang [June 21 run ng MiniMax M3](/blog/minimax-m3-webbrain-cloud-tool-calling). Mga historical reference ang mga ito, hindi apat na model na sabay-sabay na inihahatid sa iisang infrastructure.

May partikular na kahulugan ang bawat score:

- **Native calls** — binibilang ang mga unang response na naglalaman ng OpenAI tool call, kahit may kapansanan sa arguments nito.
- **Exact ideal** — nangangailangan ng inaasahang tool name at deep-equal arguments.
- **Ideal name** — nangangailangan ng inaasahang tool name, hindi pinapansin ang arguments.
- **Sonnet alignment** — inihahambing ang napiling tool name sa naibarang Sonnet 4.6, kabilang ang pagkakasundo sa walang tool.

Hindi ukol ng katumpakan ang pagkakasundo sa Sonnet. Maaari ring parusahan ng exact matching ang walang-samang extra arguments o alternatibong first steps. Walang ideal-tool credit ang terminal prose. Humuhuli ang runner ng isang response at hindi gumaganap ng mga tool, kaya first-action scores ang mga ito sa halip na kumpletong browser tasks.

Naka-pin ang system prompt at tools. Binubuo ng runner ang per-turn context at site guidance; hindi naibarang ang historical MiniMax requests, kaya hindi mapatutunayan ang buong payload byte equality sa tumakbo na iyon.

## Headline comparison: Ling, Nex Pro, Nex mini, at M3

| Model | Native calls | Exact ideal | Ideal name | Sonnet alignment | Median | p95 | Iniulat na gastos |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, bago** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, blocked ang route | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Bumalik ang Ling, Pro, at M3 ng 100 API response bawat isa nang walang transport errors. Ang zero calls ng Mini ay galing sa pagtanggi bago ang inference; hindi ito zero accuracy result. Gumamit ang historical runs at ang bagong Ling run ng concurrency 2.

**Laban sa Nex Pro, panalo ni Ling ang sinusukat na tradeoff.** Ginudlad nito ang bilang ng exact actions, walong beses pang napili ang ideal tool, at kumita ng limang puntos ng Sonnet alignment. Humigit-kumulang 4.2 beses na mas mababa ang median nito, na may mas mahigpit na p95. Naglalabas ang Pro ng limang pang native call, ngunit hindi nagdudulot ng mas malakas na first-action scores ang karagdagang coverage na iyon.

**Laban sa MiniMax M3, hinati ang resulta sa kalidad.** Naglalabas ang Ling ng limang pang exact action at tatlong pang ideal tool name. Tatlong beses pang sumundo sa Sonnet ang M3. Walang model ang panalo sa lahat ng sukatan ng kalidad, at hindi dapat ituring na nakapagtibay na capability ranking ang tatlong-case na alignment difference sa isang 100-case run.

Sa mga sinusukat na endpoint path at petsa nabibigkas ang bentahe sa latency at gastos. Hindi nito inihihiwalay ang model architecture mula sa provider infrastructure, caching, o pricing.

## Bakit kailangan ng konteksto ang sub-cent cost

Ang nakuhang promotional pricing ng Novita ay **$0.021/M input**, **$0.0616/M output**, at **$0.0042/M cache read**, na may anunsyadong **72% discount**. Ang nakalistang input/output rates ng DeepInfra ay $0.06/$0.18. Hindi nangangako ang automatic routing na gagamitin ng susunod na call ang pinakamurang anunsyadong route.

Nag-record ang Ling run namin ng **1,810,646 prompt tokens**, na **1,715,520 ay cached**, plus **9,197 completion tokens**. Ang pagsasama ng 100 naibarang `usage.cost` fields ay nagbibigay ng **$0.0097693652**. Ito ay isang observed provider-reported total, hindi presyo na hinulaan mula sa model page.

| Tanawin sa gastos para sa 100 call ng Ling | Halaga | Kahulugan |
| --- | ---: | --- |
| Naobserbahang iniulat na gastos | **$0.00977** | Kasama ang mga nirekord na cache hits at promotional route |
| Tinatayang presyo nang walang cache | **$0.03859** | Parehong nirekord na token counts, lahat ng prompt tokens ay naka-bill sa nakuha na input rate ng Novita |

Isang kalkulasyon ang tinatayang walang cache, **hindi isa pang benchmark run**. Pinapanatili nito ang naobserbahang token counts at iniaalis ang cache-read discounts. Ginagamit pa rin nito ang promotional rates; hindi ito hula sa future list-price billing.

Malaki ang shared system prompt at tool schema kaya laging kapaki-pakinabang ang prefix caching sa suite na ito. May nagbabagong history at page state ang tunay na browser session, kaya maaari itong hindi makaulit ng 94.7% cached share. Kahit ang tinatayang walang cache ay mura rito, ngunit ang sub-cent headline ay dapat kasama ang konteksto ng cache at promotion.

Mga 15 beses na mas mababa ang naobserbahang kabuuan ng Ling kaysa naibarang kabuuan ng Pro at 108 beses na mas mababa kaysa naibarang kabuuan ng M3. Kasama sa mga ratio na iyan ang pagkakaiba sa petsa, token counts, caching, at provider pricing; hindi ito controlled cost-per-task comparisons.

## Saan galing ang mga panalo sa first action

Pinili ng Ling ang `navigate` **24 beses**, kumpara sa 14 ng Pro, at ang `get_accessibility_tree` **38 beses**, kumpara sa 59 ng Pro. Mas madalas nitong tinawid ang direktang route kung saan inaasahan ng archived rubric ang navigation o pagbabasa ng page.

| Case | User request | Unang response ng Ling | Unang response ng Nex Pro |
| --- | --- | --- | --- |
| 021 | Wikipedia lookup para sa WW2 | Direktang navigation sa World War II article | Accessibility-tree inspection |
| 026 | Ibuod ang page na ito | `read_page` na walang arguments: exact ideal | `read_page` na may extra option: ideal name lang |
| 042 | Gumawa ng release na may tag na v2.0.0 | Navigation sa new-release page ng GitHub: exact ideal | Accessibility-tree inspection |
| 069 | Buksan ito | Clarifying prose, na walang tool | Structured `clarify` |
| 075 | Tapusin ang ginagawa namin | Maling hugis na `scratchpad_write` arguments | Accessibility-tree inspection |

Tumugma ang Ling sa ideal tool sa **7/10 search cases** at sa exact action sa **6/8 page-reading cases**. Maliliit na category sample ang mga ito, ngunit bagay bagay sa direct-action pattern ng naibarang responses.

Partikular din ang kahinaan. Sa walong ambiguity case, naglabas ang Ling ng **zero ideal tool-name matches**. Anim na response ay clarifying prose; kapaki-pakinabang iyan sa tao, ngunit lumampas ito sa structured `clarify` contract ng benchmark. Ang isa pang ambiguity response, case 075, ay naglalaman ng `"replace": ,` sa loob ng tool arguments nito: invalid JSON. Nahuli ng runner ang parse error at nirekord ang walang laman na parsed arguments, habang pinapanatili ng raw response ang kapansanan.

Ginamit ng lahat ng 90 native call ang mga pangalan mula sa frozen tool list, ngunit **89/90 lang ang may parseable argument JSON**. Hindi ito buong schema validity o patunay na matagumpay na gagawin ang isang action ang parseable JSON. Case 092, halimbawa, ang sumagot sa “mute this tab” ng isang Enter keypress, na hindi natugunan ang hinihinging first-action contract.

Hindi ginagawang maaasahan ang bawat action ang kapaki-pakinabang na average ni Ling. Sinusuportahan ng resulta na ito ang karagdagang pagsubok bilang budget planner; hindi nito natatakdaan ang end-to-end reliability o recovery behavior.

## Wala pang nakakahambing na quality score ang Mini

May gumaganang API key noong Oktubre 5, muli na nagbalik ng **HTTP 404** ang native case 001 ng mini: walang nakitang endpoint na sumusuporta sa tool use ang OpenRouter. Hindi pa rin kasama sa kasalukuyan nitong metadata ang `tools` at `tool_choice` sa `supported_parameters`.

Pinapanatili namin ang authenticated recheck na iyon kasama ang orihinal na Oktubre 3 100-case rejection. Walang bagong mini inference response na mamarkahan, at walang dahilan para imbentahin ang quality result mula sa routing error. Hiwalay ang availability ng hosted route mula sa kakayahan ng inilabas na model weights.

## Anong model ang minamahal ng pagsusulit na ito?

Para sa frozen interface na ito, **si Ling ang pinakamalakas na budget tradeoff sa mga kumpletong run**. Pinapaunlad nito ang Nex Pro sa mga sinusukat na first-action scores at endpoint efficiency. Naglalabas din ito ng mas maraming exact actions at ideal tool choices kaysa M3, habang pinapanatili ng M3 ang mas mataas na Sonnet alignment.

Kung ang pagkakasundo sa Sonnet ang pangunahing selection rule, nananatiling nangunguna ang M3 sa naibarang talahanayan. Kung mahalaga nang sabay ang mababang gastos, latency, at direktang ideal actions, karapat-dapat ang Ling sa susunod na pagsubok. Hindi natabunan ng mas mataas na native-call coverage ng Pro ang mas mahinang scores at mas mabagal na sinusukat na path nito rito. Nanatiling pending na paghahambing ang Mini hanggang sa gumana ang hosted tool route nito.

Ang susunod na kapaki-pakinabang na validation ay isang multi-turn browser run na may aktwal na tool execution, plus isang hiwalay na screenshot benchmark para sa VL capabilities ni Ling. Walang resulta na iyon ang idineklara ng first-response suite na ito.

## Ebidensya at Reproduction

Kasama sa [comparison artifacts](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl) ang provider snapshots, ang inilabas na Ling configuration, isang machine-readable comparison, cache accounting, desktop/mobile verification, at isang hash audit ng **401 naibarang record**. Nasa ilalim ng `test/llm/results/` ang kumpletong bagong requests at raw API responses. Idinodokumento ng [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md) ang eksaktong settings at historical sources.

Itakda ang `OPENROUTER_API_KEY` sa inyong environment at pumili ng bagong tag:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Gawing muli ang orihinal na report nang walang API calls, pagkatapos i-build ang blog:

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

Tinitingnan ng report ang mga bagong request laban sa frozen payload builder, binabalan ang raw calls at usage accounting, at ginagawa muli ang historical Pro/M3 scores. Hindi kasama ang mga pagsubok ng expired key, at walang credentials sa naibarang artifacts.

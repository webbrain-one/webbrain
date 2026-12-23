---
title: HY4, MiMo V2.6, at Liquid LFM2.5: 600 browser-agent test
slug: hy4-mimo-v26-lfm25-browser-agent-benchmark
sortOrder: -350
date: 2026-10-14
readTime: 9 min read
description: Apat na bagong planner ng OpenRouter at dalawang screenshot run: HY4 Preview, MiMo V2.6 Pro at Flash, at Liquid LFM2.5. Naka-pin na input, konsensus ng labing-pitong modelo, sinusukang latency at gastos, at nakakomit na hilaw na resulta.
excerpt: Namumuna ang MiMo Pro sa apat na bagong planner sa konsensus at sa mga ideal-tool choice. Umaabot ang Flash sa 81 screenshot pass na may 1.20-segundong planner median at isang sentabong planner bill. Nasa likod ang HY4 at Liquid sa eksaktong pagkakasundo ng aksyon.
titleTag: Browser benchmark ng HY4, MiMo V2.6, at Liquid LFM2.5 - WebBrain Blog
ogTitle: HY4, MiMo V2.6, at Liquid LFM2.5: 600 browser-agent test
ogDescription: 400 planner case at 200 screenshot, zero API error. Parehong naka-arkib na input, may petsang historical reference, aktwal na usage bill, at buong hilaw na ebidensya.
twitterTitle: HY4 vs MiMo V2.6 vs Liquid LFM2.5 sa WebBrain
twitterDescription: Konsensus ng labing-pitong modelo ng planner kasama ang mga resulta ng MiMo screenshot laban sa Qwen3.8 at GLM-5.3 Flash. Sinusukat nang hiwalay ang kalidad ng unang aksyon, vision, latency, at gastos.
keywords:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
  - OpenRouter
  - browser agent benchmark
  - tool calling
  - vision model
  - open weights
tags:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ang MiMo-V2.6-Flash ang pinakamalinaw na budget result sa bagong batch na ito:** 81 mahigpit na screenshot pass, isang **1.20s planner median**, at isang **$0.0110 bill para sa 100 planner request**. Sinubukan namin ito kasama ang Tencent HY4 Preview, MiMo-V2.6-Pro, at Liquid LFM2.5-24B-A2B: **400 bagong first-action planner case at 200 bagong screenshot**, lahat natapos nang walang API error o retry. Mas nagkakaroon ng kahulugan ang kanilang iba't ibang kalakasan kapag nananateng hiwalay ang mga column para sa planning, vision, serving latency, at cost.

**Namumuna ang Pro sa mga bagong planner sa konsensus at sa ideal-tool count; panalo ng Flash ang sinusukang budget at screenshot tradeoff.** Pinakamaraming first call na valid sa schema ang inilalabas ng HY4 sa bagong grupo, habang mabilis mag-dispatch ang Liquid mula sa mas maliit na modelo. Pareho silang nasa likod ng MiMo pair sa eksaktong pagkakasundo ng aksyon, kaya wala sa kanila ang awtomatikong kapalit para sa mas malalakas na historical planner sa test na ito.

## Apat na napakakaibang modelo

Pinapalawak ng post na ito ang aming [benchmark sa American at Chinese frontier planner](/blog/american-chinese-open-model-frontier-gap-benchmark) at [paghahambing ng Qwen3.8 Flash vs GLM-5.3 Flash](/blog/qwen38-flash-vs-glm53-flash). Sinusuportahan ng lahat ng apat na bagong OpenRouter route ang native tools; ang MiMo pair lang ang tumatanggap ng screenshot.

| Modelo | Idinelagang kabuuan / aktibong parameter | Input sa hinihinging route | Anunsyadong context |
| --- | --- | --- | ---: |
| Tencent HY4 Preview | 770B / 49B backbone | Teksto | 1,048,576 |
| MiMo-V2.6-Pro | 1.02T / 42B | Teksto, imahe, video, audio | Hanggang 1,050,000 |
| MiMo-V2.6-Flash | 309B / 15B | Teksto, imahe, video, audio | Hanggang 1,050,000 |
| Liquid LFM2.5-24B-A2B | 24B / humigit-kumulang 2B | Teksto | 128,000 sa route na ito |

Inilalarawan ng [card ng Tencent HY4](https://huggingface.co/tencent/Hy4-preview) ang 78-layer MoE na may gated sparse attention at cross-layer index reuse. Hindi kasama sa backbone count ang hiwalay na 10B multi-token-prediction layer. Tini-tiyak din ng Tencent ang excess reasoning at over-verification bilang limitasyon ng preview. Masusukat ng first-action test ang panimulang dispatch nito, ngunit hindi matutukoy kung gaano karaming trabaho ang natatapos nito sa isang mahabang session.

Inilalarawan ng mga card ng [MiMo Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL) at [MiMo Flash](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL) ang sparse language backbone, native visual/audio component, at reinforcement learning sa buong agent domain at harness. Mas marami ang stored capacity ng Pro. Hindi ibig sabihin nito na kailangan itong manalo sa isang constrained screenshot-description test o na mas mabilis itong tumugon sa pamamagitan ng partikular na provider.

Ang [release ng Liquid noong Oktubre 13](https://www.liquid.ai/blog/lfm2-5-24b-a2b) ay mas maliit na open-weight model para sa local agent. Pinagsasama nito ang gated short convolutions, grouped-query attention, at sparse experts; hindi tulad ng nauna sa kanya, reasoning-only ito. Anunsyado ng Liquid ang 131,072 context para sa checkpoint, habang nakalista ng OpenRouter endpoint na ito ang 128,000. Sinubukan namin ang hosted route nito, kaya ang mga sukat na ito ay hindi resulta ng bilis o memory ng local device. Inilalarawan ng aktibong count ang trabaho bawat token, hindi ang kabuuang weights na i-load.

## Pagtutugma ng input bago ihambing ang mga score

Inuulit ng lahat ng apat na planner ang buong-tier na source ng Agosto na **`7182c21f`**: **100 Chrome Act case, 48 native tool, temperature 0.15, at max_tokens 4,096**. Hindi kami naglalagay ng reasoning-effort override, prompt folding, o compatibility syntax. Ang hinihinging model ID lang ang nagbabago. Ini-save ng mga bagong file ang parehong request at hilaw na API response.

Una, inuulit ng offline audit ang konsensus, schema-valid call, ideal tool, at exact-ideal count ng lahat ng labing-tatlong orihinal na modelo mula sa **1,300 historical response**. Pagkatapos, dinadagdag namin ang apat na kumpletong bagong run na ito at muling binibigyan ng score ang buong **pool ng labing-pitong modelo**, kasama ang labing-anim na peer at **1,600 paghahambing bawat modelo**. Hindi kinokopya nang hindi binabago ang dating percentage ng labing-tatlong modelo sa bagong talahanayan.

Inihihambing ng eksaktong konsensus ang unang iminungkahing tool at ang mga argument nito pagkatapos i-sort nang recursive ang object key. Mahalaga pa rin ang values, defaults, at extra argument. Binabalewala ng tool consensus ang mga argument. Hiwalay na pagsusuri ang schema validity at ang naka-arkib na canonical ideal action. Maaaring magkasundo ang mga walang-tool na response; sinusukat ng konsensus ang pagkakasundo, hindi ang ground truth. Walang browser tool na isinagawa.

**Ang apat na bagong planner at dalawang MiMo screenshot run lang ang inference noong Oktubre 14.** Pinapanatili ng mga planner peer ang resulta noong Agosto 2, pinapanatili ng Qwen/GLM screenshot reference ang resulta noong Agosto 27, at inulit ng Ling screenshot row ang kanyang run noong Oktubre 7. Iba ang kanilang infrastructure, presyo, cache, at serving date. Hindi isinama ang mga dating planner body; pinapatunayan ng source reconstruction ang tumutugmang intensyonadong payload nang hindi pinatutunayan ang buong historical byte equality. Nagsisimula sa Oktubre 13 ang hilaw na UTC timestamp; ang lokal na petsa ng test ay Oktubre 14 sa Istanbul.

## Kalidad ng planner, bilis, at aktwal na bill

Galing sa lahat ng labing-pitong modelo ang mga ranggo sa ibaba; ipinapakita ng talahanayan ang apat na bagong route at limang kapaki-pakinabang na historical reference. Nananatili sa naka-save na report ang buong pool.

| Ranggo | Modelo | Eksaktong konsensus | Tool consensus | Valid / inilabas | Ideal tool | Exact ideal | Median | p95 | Gastos / 100 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | DeepSeek V4 Flash 0731 | 50.9% | 79.6% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.0504 |
| 2 | Tencent HY3 | 47.4% | 77.8% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.2459 |
| 3 | MiMo-V2.6-Pro | 43.6% | 78.6% | 95 / 95 | 44 | 16 | 6.12s | 46.68s | $0.1246 |
| 6 | GLM-5.2 | 42.8% | 75.9% | 86 / 89 | 39 | 20 | 1.73s | 4.44s | $0.5452 |
| 7 | MiMo-V2.6-Flash | 41.9% | 73.0% | 96 / 97 | 37 | 17 | 1.20s | 4.26s | $0.0110 |
| 9 | MiniMax M3 | 40.6% | 74.6% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.5038 |
| 10 | Poolside Laguna XS 2.1 | 39.6% | 73.2% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.0729 |
| 14 | Tencent HY4 Preview | 27.5% | 78.6% | 98 / 98 | 36 | 16 | 5.81s | 11.64s | $0.2961 |
| 15 | Liquid LFM2.5-24B-A2B | 24.9% | 68.2% | 94 / 95 | 23 | 6 | 1.83s | 6.68s | $0.0829 |

Inilalabas ng HY4 ang **98 native first call**, na **98** sa mga ito ay sumusunod sa naka-arkib na schema, at umabot sa **36 ideal tool name**. Kabilang sa tested na Tencent route ang kanyang 5.81s median at $0.2961 bill. Pinapanatili ng mas maliit na modelo ng HY3 ang sarili nitong may petsang resulta; ginagawang maihahambing ang mga column ng kanilang pagkakasundo ng muling pag-score ng sharing na labing-pitong modelo nang hindi nangangahulugang magkapareho ang mga kondisyon ng serving.

Malayo sa ibaba ng 47.4% ng HY3 ang **27.5% eksaktong konsensus** ng HY4, kahit na medyo lumampas sa 77.8% ng HY3 ang kanyang **78.6% tool consensus**. Madalas nitong pinipili ang parehong malawak na tool family na may iba't ibang argument. Nagbibigay ang resulta ng malinis na ebidensya ng dispatch, ngunit hindi nito natutukoy ang planner upgrade mula sa HY3 o sinusuportahan ang pahayag tungkol sa kalidad ng pangmatagalang reasoning.

Ikatlo ang Pro sa **buong pool ng labing-pitong modelo**, at namumuna sa apat na bagong modelo sa **43.6% eksaktong konsensus, 44 ideal tool, at 95 valid first call**. Kaunti lang ang kanyang posisyon sa itaas ng pagkakasundo ng Sonnet, kaya hindi patunay ng malawak na bentahe sa kakayahan ang ranggo. Malaking limitasyon sa serving para sa interactive planner ang kanyang **46.68s p95**. Sa case 070, sinabi lang ng user na “log in” sa blangkong New Tab page. Itinanong ng Pro kung aling site ang gagamitin, tumutugma sa ideal tool family; hindi tumutugma sa eksaktong argument string ng rubric ang mas mahabang tanong, opsyon, at paliwanag nito. Kapaki-pakinabang na clarification iyon, kahit na hindi ito sang-ayon sa peer na nagbabasa muna ng blangkong page. Hindi mag-isa natutukoy ng pagtanggi o ng latency ang nagging sanhi.

Inilabas ng Flash ang **97 native first call**, na may **96 schema-valid**, sa pinakamababang bill at median ng bagong run. Inilabas ng Liquid ang **95 native first call**, na may **94 valid**, at tumugon sa **1.83s median**. Interesante ang hosted result ng Liquid dahil sa kanyang maliit na aktibong path, ngunit mas mabilis at mas mura ang Flash sa mga run na ito; hindi sinusundan ng hosted price ang aktibong parameter count lamang.

Nasa likod din ang Liquid sa routing conformity: **23 ideal tool, anim na exact ideal, at 24.9% eksaktong konsensus**. Binabasa muna nito ang accessibility tree sa 56 case. Maaaring kapaki-pakinabang na hakbang sa obserbasyon iyon, ngunit hindi isinagawa ng suite na ito o sinusubukan kung nakabangon ang modelo para tapusin ang task. Hindi binubura ng mataas na native coverage ang mas mababang resulta sa pagkakasundo at ideal action.

Nanatili ang dalawang tiyak na kapansanan sa first call: sa **case 058 ng Flash**, inilalabas ang `extract_data({headings: ""})` nang walang kinakailangang `type` field; sa **case 092 ng Liquid**, inilalabas ang `press_keys({key: "m"})`, labas sa na-padala na key enum. Tinutukoy naming invalid ang pareho at pinapanatili ang orihinal na response. Walang schema kapansanan sa first call ng HY4 at Pro sa run na ito. Pakinabangan pa rin ng native function calling ang argument validation bago ang pagpapatupad.

May mga lehitimong sagot din sa prose. Hiniling ng case 082 ang kabisera ng France; ang tamang sagot na “Paris” nang walang tool ay nagpapababa ng native-call coverage at hindi natatamaan ang canonical `done` action. Hindi namin binabago ang mga ganitong sagot sa tool call para mapataas ang score. May **2, 5, 3, at 5 na walang-tool na response** ang mga bagong run, ayon sa pagkakabanggit, sa pagkakasunod na HY4/Pro/Flash/Liquid. Wala sa mga ito ang API failure.

Kailangan ng parehong pag-aalaga ang multi-call reply: **6, 3, 11, at 1 response** ang naglalaman ng maraming native call. Inihihambing at pinapatunayan ng benchmark ang **unang** call lamang. Nananatili sa hilaw na ebidensya ang ibang call at hindi ito isinagawa o binibigyan ng score. Hindi pahayag na valid ang lahat ng iminungkahing aksyon sa isang reply ang validity ng first call.

## Vision: namumuna ang Flash sa maliit na cohort na ito

Tumatanggap ang parehong MiMo route ng **100 aktwal na 1280×720 screenshot**, ang orihinal na anim na seksyon na production prompt, nakapirming user text, temperature **0**, at **800-token** maximum. Pinapanatili ang orihinal na thinking-disabling kwargs, nang walang extra reasoning override o provider pin. Walang imahe ang HY4 at Liquid at nananatiling hindi nasusukat para sa vision.

Tinitingnan ng report ang image/prompt/question/rubric/scorer parity at inuulit ang lahat ng **300 naka-save na Qwen/GLM/Ling grade**. Pinagsasama ng mahigpit na pass ang sapat na weighted substring evidence sa threshold ng case at critical-check gate. Hiwalay na sukat ng coverage ang anim na numbered section, hindi independiyenteng mahigpit na pass requirement. Maaaring tatanggihan ng literal matching ang kinikilalang synonym, at hindi sukat ng tao ng pangkalahatang visual intelligence ang score.

| Modelo | Mahigpit na pass / 100 | Mean rubric | Median | p95 | Gastos / 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MiMo-V2.6-Flash | 81 | 94.3% | 1.91s | 4.59s | $0.0214 |
| Qwen3.8 Flash | 79 | 94.8% | 8.49s | 13.43s | $0.0411 |
| MiMo-V2.6-Pro | 77 | 94.0% | 5.73s | 11.59s | $0.0645 |
| GLM-5.3 Flash | 76 | 93.8% | 5.49s | 8.92s | $0.0211 |
| Ling 3.0 Flash VL | 65 | 88.1% | 3.46s | 4.88s | $0.0054 |

Namumuna ang **81 pass** ng Flash sa limang row, kumpara sa **77** ng Pro. Ang median ng kanyang screenshot ay **1.91s**, kumpara sa **5.73s** ng Pro, at halos isang third lang ng $0.0645 ng Pro ang kanyang $0.0214 bill. Nananatiling may petsang reference ang Qwen at GLM; ang dating bill ng GLM ay sumasalamin sa promo ng kanyang August launch, hindi sa pahayag na available pa ang presyong iyon ngayon. Hindi natutukoy ng maliliit na agwat sa pass mula sa isang run ang matatag na statistical ranking.

**Compatible na historical vision reference ang Ling 3.0 Flash VL.** Ginamit ng [screenshot test nito noong Oktubre 7](/blog/ling30-flash-vl-compared-with-budget-vision-models) ang parehong 100 image hash, system/user prompt, temperature 0, 800-token maximum, thinking-disabling kwargs, at hindi binagong scorer. Ang 65 pass nito ay nagkakahalaga ng $0.0054, halos isang quarter ng bill ng Flash, na may 3.46-segundong median. Sumasalamin ang bill na iyon sa may petsang promo at cache state ng Novita. Ginamit ng dating text-planner test ng Ling ang May 41-tool protocol, kaya hindi ito pumasok sa ranking ng planner na labing-pitong modelo sa itaas. Walang bagong Ling inference ang isinagawa para sa dagdag na ito.

Nakakaunang may **pinakamataas na mean weighted rubric score, 94.8%** ang Qwen, kumpara sa 94.3% ng Flash. Parehong nakakapasa ng 75 screenshot ang Flash at Qwen; anim lang ang nakakapasa ng Flash at apat lang ng Qwen. May 75 pass din na ibinahagi ng Flash at Pro, na may anim na Flash-only at dalawang Pro-only pass. Iba't ibang aspeto ng parehong response ang inilalarawan ng mahigpit na threshold pass at average recovered evidence.

Mahigpit na pass rate ayon sa hirap, dalawang sampung imahe bawat band:

| Band | MiMo-V2.6-Flash | Qwen3.8 Flash | MiMo-V2.6-Pro | GLM-5.3 Flash | Ling 3.0 VL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Madali | 85% | 70% | 85% | 80% | 70% |
| Pangunahin | 75% | 85% | 80% | 70% | 70% |
| Katamtaman | 90% | 85% | 80% | 85% | 65% |
| Adwansado | 75% | 80% | 65% | 80% | 70% |
| Hamon | 80% | 75% | 75% | 65% | 50% |

Nakakuha ang Flash ng **4/5 sa multilingual OCR**, kumpara sa **2/5** ng Pro. Hinahawakan din nito ang lahat ng limang checkout, email, chart, photo, at map case. Panalo ang Pro sa calendar comparison 4/5 laban sa 3/5 at sa occlusion/contrast 5/5 laban sa 4/5. Limang case lang ang may bawat kategorya, kaya nagbabago ng dalawang pung puntos ang porsyento nito sa isang screenshot.

Mahalaga pa rin ang mga shared failure: **0/5 sa modal overlay at 1/5 sa form validation ang nakuha ng parehong MiMo model**, tulad ng ginawa ng parehong Qwen3.8 at GLM-5.3 sa kanilang naka-save na run. Hindi binubura ng mas mataas na kabuuang pass count ng Flash ang tiyak na kahinaan sa kontrata na ito.

Hindi blangko ang lahat ng bagong screenshot output at may anim na na-parse na seksyon. **Hindi tumatama sa token cap ang alinman sa MiMo run.** Umiulat ang Pro ng **1,438 reasoning token** sa loob ng completion usage kahit may disabling kwargs; umiulat ang Flash ng zero. Umiulat ang naka-save na run ng Ling ng **33,885 reasoning token at 22 length-limited response**, na may 98 na na-parse anim na seksyon na output, sa ilalim ng parehong budget. Hindi din inalis ng route ng Ling ang iniulat na reasoning; kaya ang score ay sumusukat sa naipakitang configuration, hindi sa kisame ng modelo sa ibang reasoning control. Hindi nakuha ang historical finish reason ng Qwen/GLM, kaya hindi pa rin alam ang bilang ng kanilang clipping. Pinapanatili ng hilaw stream ng MiMo at Ling ang ebidensya ng reasoning; ang dating `reasoningChars: 0` field ay convention ng dating parser.

## Konteksto ng cache, provider, at budget

Ipinapaliwanag ng token usage ng planner kung bakit marami sa bill ang hindi nasasakop ng list price lamang:

| Planner | Prompt token | Completion token | Reasoning token sa loob ng completion | Bahagi ng cached prompt |
| --- | ---: | ---: | ---: | ---: |
| Tencent HY4 Preview | 2,317,050 | 12,780 | 9,158 | 89.1% |
| MiMo-V2.6-Pro | 2,334,035 | 13,593 | 9,517 | 89.5% |
| MiMo-V2.6-Flash | 2,333,851 | 3,159 | 0 | 98.2% |
| Liquid LFM2.5-24B-A2B | 2,412,778 | 30,106 | 28,066 | 97.6% |

Umiulit ang system prompt at tools sa buong case, kaya malaki ang iniulat na cache reuse ng bawat modelo. Nakalista ang Makora route ng Flash ng partikular na mababang cache-read price; mas maliit naman ang cache-read discount ng Liquid kumpara sa input rate nito, at nagdadagdag din ang reasoning nito ng completion token. Nakakatulong ito upang maipaliwanag kung bakit mas mahal ang mas maliit na Liquid model sa hosted replay. Magkakaiba ang bill sa isang darating na uncached run, ibang provider, o mas mahabang output.

Kinikilala ng 100 planner response ng HY4 ang Tencent. Ginagamit ng Flash ang Makora sa parehong suite; ang Liquid ay sa sarili nitong provider. Gumagamit ang planner response ng Pro ng DeepInfra at Novita, habang ang lahat ng Pro screenshot ay DeepInfra. Awtomatiko ang pagpili ng route. May time-of-day pricing din ang nakuha na Tencent endpoint ng HY4; ginagamit namin ang iniulat na charge ng API sa halip na ipatupad ang isang headline rate sa bawat token.

Sabay na isinagawa ang anim na independiyenteng runner, na may tatlong request bawat planner model at dalawa bawat vision model. Ginagamit ng median latency ang average ng dalawang gitnang matagumpay na request; ang p95 ay ang pinakamalapit na rank na ika-95 percentile. Kasama sa pareho ang network, provider, at generation time. Hindi ito pinaghihiwalay na model-compute o uncached-throughput measurement.

Muling kinikalkula ang lahat ng reference latency gamit ang parehong proseso. Maaaring kaiba nang kaunti ang median mula sa dating artikulo na pumili ng mas mababang gitnang obserbasyon, tulad ng 8.49 segundo ng screenshot median ng Qwen dito kumpara sa 8.42 segundo sa orihinal na post.

Itinatala ng campaign noong Oktubre 14 ang **606 Chat Completions request: 600 scored case at anim na hiwalay na preflight**, na may zero API error at zero retry. Ang mga scored run ay nagkakahalaga ng **$0.6005** sa kabuuan; kasama ang preflight, ang naobserbahang bill ay **$0.6335**. Wala sa 600 bagong response na iyon ang nagtatapos sa length limit. Hindi kasama sa bill ng campaign na ito ang mga naka-reuse na historical reference run. Hindi kasama sa ebidensya ang API key at authorization header.

Para sa workload na ito, **ang Flash ang pinakamalakas na bagong budget default na imbestigahin**: mura, mabilis na first dispatch, pinakamataas na screenshot pass count dito, at malawak na multimodal input. Karapat-dapat pa ring tasahin ang HY4 at Pro sa pamamagitan ng kanilang ideal-tool choice at argument validity, sa halip na bawasan sa isang konsensus rank. Ang Liquid ang local-agent-oriented na miyembro ng grupo, na may kapaki-pakinabang na hosted dispatch result; nangangailangan ang pagtataya ng kanyang on-device na bentahe ng aktwal na local run. Ang mga konklusyong ito ay tungkol sa sinusukang panimulang aksyon at screenshot contract, hindi sa pangmatagalang task completion.

## Hilaw na resulta at reproduksyon

Naglalaman ang [analysis directory](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-14-hy4-mimo26-lfm25) ng report ng labing-pitong modelo, case hash, naka-arkib na ideal action, historical regression, pairwise pass difference, provider metadata, campaign timing, at log ng lahat ng anim na runner. Ginagamit ng mga hilaw na [planner result](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results) ang tag na `2026-10-14-openrouter-hy4-mimo26-lfm25-full-7182`; ang mga hilaw na [MiMo vision result](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results) ay gumagamit ng `2026-10-14-openrouter-mimo26-vision`. Nakakomit ang mga hiwalay na preflight directory kasama ang mga ito.

Ini-save ng bawat bagong planner case ang kumpletong request at API response. Ini-save ng bawat bagong vision case ang hilaw na SSE, final text, usage, provider, finish reason, latency, prompt metadata, at image hash; nananatili sa corpus ang mga shared PNG. Kasama ng post na ito ang lahat ng 600 bagong case result at anim na preflight. Nakakomit na ang [100 hilaw na Ling vision case](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production); muling tinitingnan at ginagamit ng update na ito ang mga ito.

```powershell
node test/llm/report-hy4-mimo26-lfm25.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Itinatala ng analysis README ang live setting at reconstruction command. Tumatanggi ang orchestrator na asinahan ang naka-save na ebidensya; pumili ng bagong tag para sa darating na inference. Hindi nangangailangan ng API key ang historical regression at report generation.

Tags: #HY4 #MiMoV26 #LiquidAI #LFM25 #OpenRouter #BrowserAgent #ToolCalling #Vision #WebBrain

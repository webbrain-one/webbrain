---
title: >
  Liquid LFM 2.5-8B-A1B sa browser tool calling: kung saan bagay ang bagong on-device MoE
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  Idinagdag namin ang LFM 2.5-8B-A1B ng Liquid AI (8.3B total / 1.5B active na MoE) sa aming benchmark ng tool-calling ng browser-agent. Laban sa Claude Sonnet 4.6, tinalo nito ang parehong maliliit na Qwen ngunit natalo sa Gemma 4-E2B. Plus: isang bug sa tool-schema drift na nagbabago ng paraan ng aming pag-score sa lahat, at kung bakit ang hindi pagkakapantay-pantay ng lisensya (ang $10M revenue cliff ng LFM kumpara sa plain Apache 2.0 ng Gemma 4) ang nagtataboy ng desisyon sa distillation papuntang Gemma.
excerpt: >
  Sumali ang bagong labas na LFM 2.5-8B-A1B ng Liquid AI (8.3B total / 1.5B active sparse MoE) sa aming browser-agent benchmark. Tinalo nito ang parehong maliliit na Qwen at tumatakbo sa loob ng abot ng Gemma 4-E2B laban sa Claude Sonnet 4.6 — ngunit para sa slot ng small-model distillation, panalo pa rin ang plain Apache 2.0 kumpara sa lisensyang may $10M-revenue-cliff ng LFM. Also: isang tool-schema drift bug na nahuli namin at ang freeze fix na ipinalabas namin.
titleTag: >
  Liquid LFM 2.5-8B-A1B sa browser tool calling: isang on-device MoE, nakipagtagpo sa WebBrain - WebBrain Blog
ogTitle: >
  Liquid LFM 2.5-8B-A1B sa browser tool calling: kung saan ito bagay
ogDescription: >
  Ang 8B/1.5B-active na on-device MoE ng Liquid AI sa aming browser-agent benchmark — at ang methodology bug na nahuli nito.
twitterTitle: >
  Liquid LFM 2.5-8B-A1B sa browser tool calling: kung saan ito bagay
twitterDescription: >
  Isang on-device 8B/1.5B-active MoE laban sa Sonnet 4.6. Plus: isang tool-schema drift bug na retroactively nagbabago ng paraan ng aming pag-score sa bawat future benchmark.
keywords:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
  - MoE
  - tool calling
  - browser agent
  - Claude Sonnet 4.6
  - WebBrain
  - Liquid Foundation Model
  - sparse mixture of experts
tags:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
html: true
lede: >
  Idinagdag namin ang **LFM 2.5-8B-A1B** ng Liquid AI — ang bagong-released na on-device sparse Mixture-of-Experts model nila — sa aming browser-agent tool-calling benchmark. Laban sa Claude Sonnet 4.6, tinalo nito ang parehong maliliit na Qwen (0.8B at 2B) at nakapag-land sa loob ng abot ng Gemma 4-E2B, kahit na 1.5B lang parameter ang ina-activate bawat token. Ang parehong run ay nagpakita rin ng methodology bug na retroactively nagbabago ng paraan ng aming pag-score sa lahat ng future benchmark: kapag nag-drift ang WebBrain tool schema sa pagitan ng mga run, nagiging hindi makatarungan ang "vs Sonnet" score. Inayos namin ito sa pamamagitan ng pag-freeze ng schema.
---

## Ano ang LFM 2.5-8B-A1B?

Ipinalabas ng Liquid AI ang [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b) noong Mayo 28, 2026 — ilang araw bago ang benchmark na ito. Ito ay isang hybrid sparse-MoE na ginawa para sa on-device deployment: **8.3B kabuuang parameter, 1.5B active bawat token** (ang "A1B" sa pangalan ay nagsasaad ng humigit-kumulang 1B active). Ang arkitektura ay pinagsasama ang LFM2 backbone ng Liquid (24 layers: 18 gated short-convolution na "LIV" blocks at 6 grouped-query-attention blocks) sa per-layer sparse-MoE FFNs mula layer 3 pataas — 32 experts bawat layer na may top-4 routing sa pamamagitan ng normalized-sigmoid gating. Ang context window ay 131,072 tokens. Pretraining: 38T tokens, plus malawakang RL post-training na mismong tumututok sa instruction following, tool use, math, at knowledge reasoning.

Ang lab ay humiwalay sa liquid-neural-networks research ng MIT at itinayo ang serye ng LFM sa paligid ng efficiency sa edge — mga telepono, laptop, NPU — sa halip na haburin ang frontier-scale accuracy. Ang 8B-A1B variant ay mismong isang *reasoning* model: nagbubuga ito ng explicit chain of thought bago ang final answer. Ang detalyeng iyon ay mahalaga sa kung paano kumikilos ang model sa mga browser task. Nasa [Hugging Face](https://huggingface.co/LiquidAI) ang open weights. Sinubukan namin sa pamamagitan ng `maternion/lfm2.5` Ollama package sa `localhost:11434` — parehong harness tulad ng natitira ng aming benchmark.

Ang nakapag-atensyon sa amin: dinedepensa ng Liquid AI na ang 2.5 line ay nangunguna sa mga kapantay na maliliit na model sa IFEval at IFBench, at binigyang-diin nila ang tool use bilang first-class RL training objective. Ang browser tool calling ay mas mahigpit na pagsusulit — kailangang pumili ang model ng tamang tool mula sa malaking schema at magpass ng valid arguments. Gusto naming makita kung tumatayo ang claim ng tool-use training kapag ang schema ay tunay na WebBrain tools.

## Ang bug na nahuli namin (at ang binago namin)

Ang unang run ng LFM 2.5 ay mukhang masama — 34% match sa Sonnet, panghuli sa ranggo sa 14 na model. Malapit na naming isulat iyon nang makaramdam kami ng kahina-hinala: ang system prompt at tool list na nakita ng LFM 2.5 ay hindi iyon na nakita ng Sonnet isang linggo na ang nakalipas.

Nasa `src/chrome/src/agent/tools.js` ang tool schema ng WebBrain at lumalago ito sa pagitan ng mga release. Sa pagitan ng baseline run noong Mayo 23 (na itinakda ng Sonnet) at ng LFM run noong Mayo 30, dalawang tool ang inalis (`execute_js`, `download_file`) at tatlo ang idinagdag (`drag_drop`, `hover`, `wait_for_stable`). Nagbago rin ang system prompt. Kaya 8 sa 100 pick ng Sonnet ay mga tool na wala man lang access ng LFM 2.5. Hindi valid ang pag-score ng "match with Sonnet" laban sa ibang schema.

Inayos namin ito sa pagdaragdag ng **frozen baseline** mode sa benchmark runner: isang snapshot ng system prompt at tools array mula sa run ng Sonnet, na iwinawindang replay nang verbatim para sa bawat comparison. Tanggap na ngayon ng runner ang `--freeze freeze/baseline-2026-05-23.json` at pinipins ang schema. Pina-run muli ang LFM 2.5 sa ilalim ng frozen baseline:

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>Hindi cosmetic ang freeze.</strong> Nang idagdag ito, tumaas ang LFM 2.5 mula <strong>34% → 40%</strong> match sa Sonnet. Anim na percentage points ang bumalik sa pagbibigay lang ng model ng parehong tool list at system prompt na nakita ng reference. Iyon ang laki ng methodology error na aming tinatakbo dati, at naka-bake rin ito sa anumang future comparison. Bawat benchmark na aming ilalathala mula ngayon ay gumagamit ng frozen baseline.
</div>

## Paano nakumpara ang LFM 2.5

Sa ilalim ng frozen baseline, nakapag-land ang LFM 2.5 sa 40% match sa Sonnet, 38% sa mas mahigpit na "match when Sonnet picked a tool" metric (na hindi kasama ang 8 kaso kung saan walang tool ang ibinigay ng Sonnet), at 83% tool-call rate. Heto kung saan ito pumapasok sa leaderboard:

| # | Model | Match vs Sonnet | Match (tool only) | Tool-call rate | Class |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">reference</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B dense |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B dense |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B-act |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B-act |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B dense |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B eff |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B eff |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B-act |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">bago</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B-act** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B dense |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B dense |

## Ang tamang kumpara: ayon sa active / effective compute

Ang hilaw na ranggo (12 sa 14) ay mapanlinlang dahil ang "total parameters" column ay gumagawa ng napakakaibang bagay sa mga model na ito. May 8.3B stored weights ang LFM 2.5-8B-A1B ngunit 1.5B lang ang sumasabog bawat token. Ginagamit ng E-series ng Gemma 4 ang MatFormer + Per-Layer Embeddings kaya ang "2.3B effective" ay tunay na ang runtime cost kahit mas malaki ang stored footprint. Ang maliliit na Qwen 3.5 model ay payak na dense. Ang tapat na kumpara ay ayon sa *active o effective parameters sa inference time*:

| Model | Active / effective | Nakaimbak | Match vs Sonnet | Tool-call rate |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B eff | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B (dense) | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B active | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B (dense) | 0.8B | 0.8B | 37.0% | 90% |

Sa 1–2.5B-active-parameter band, nananatiling malinaw na kampeon ng browser-agent ang Gemma 4-E2B sa 63% — walang kapantay sa weight class na ito. Ikalawa ang LFM 2.5 sa kanila sa 40%, tinalo ang parehong maliliit na Qwen ng 3–4 puntos sa katulad na active compute. Dapat tandaan: may pinakamataas na *stored* footprint ang LFM 2.5 sa pangkat na ito (8.3 GB ng weights sa fp16, o mga 4.6 GB sa int4), kaya maliit ito sa runtime pero hindi maliit sa disk — ang MoE trade-off.

Bahagyang sinusuportahan ng data ang claim ng Liquid AI na ang 2.5 line ay naka-tune para sa tool use. Ang tool-call rate sa 83% ay nasa pagitan ng mga "tool-confident-pero-mali" na maliliit na Qwen (89–90%) at ng mas sukat na 92% ng Sonnet. Natutunan ng model na *abutin* ang tools sa tamang rate. Ang kahinaan ay nasa tool *selection* — ang pagpili ng tamang tool para sa isang DOM-driving task. Pinaghihinala naming bahagi nito ang reasoning-only training: ang CoT-first model ay nag-aaksaya ng tokens sa pagdadalawang-isip bago kumilos, na mukhang "walang tool call" sa one-shot benchmark kahit na malamang na tama sana ang desisyon sa ikawang turn.

## Saan hindi sumasang-ayon ang LFM 2.5 sa Sonnet

Sa per-task breakdown, sistematiko ang divergence, hindi random. May malinaw na tool-preference bias ang LFM 2.5 kumpara sa Sonnet:

- **Kulang sa paggamit ng `get_accessibility_tree`:** 18 pick vs 32 ng Sonnet. Ang accessibility tree ang canonical na "tingnan ang istruktura ng page bago kumilos" tool, at mas madalas itong abutin ng Sonnet kaysa sa kahit anong iba.
- **Kulang sa paggamit ng `navigate`:** 14 vs 23 ng Sonnet. Minsan pumupunta ang LFM 2.5 sa `new_tab` o `research_url` kung saan basta nagna-navigate lang ang Sonnet sa kasalukuyang tab.
- **Labis sa paggamit ng `read_page` at `research_url`:** 13 + 9 vs 5 + 0 ng Sonnet. Hindi kailanman pumipili ng `research_url` ang Sonnet sa 100 kaso na ito. Abutin ng LFM 2.5 ang mga content-reading tool bilang default na tugon.
- **Mas madalas magbalik ng walang-tool:** 17 kaso kung saan text lang ang inilabas ng LFM 2.5, vs 8 ng Sonnet. Sampu't tatlo sa mga iyon ay natutumbas sa mga kaso kung saan may tunay na tool na pinili ng Sonnet.

Mas maraming nababasa nito bilang "iba ang teorya ng model kung ano ang dapat gawin muna" kaysa na "hindi maka-reason ang model tungkol sa browser actions." Ang instinto nito ay basahin ang content bago kumilos dito; ang instinto ng Sonnet ay imbestigahan muna ang istruktura ng page. Parehong coherent na estratehiya. Iba lang.

## Saan bagay ang LFM 2.5 para sa WebBrain

Sa 1.5B active parameters bawat token, nasa kapaki-pakinabang na niche ang LFM 2.5-8B-A1B para sa on-device inference: katulad na runtime cost ng Gemma 4-E2B (2.3B effective), open weights, idinisenyo mula araw uno para sa mga laptop at NPU, at naka-tune para sa tool use. [Nakapagsulat na kami dati](/blog/llm-tool-calling-benchmark) tungkol sa pagkagusto naming mag-ship ng in-browser inference sa mga darating na WebBrain release sa pamamagitan ng WebGPU, at fundamental na iba ang model-selection problem para sa landas na iyon kaysa sa "pinakamagandang model sa malakas na GPU." Gusto mo ng bagay na mababa ang *per-token compute* nito, kakayahan sa available na browser memory budgets, at dahan-dahang babagsak kapag mabigatan ang makina ng user. Sa pananaw na iyon, ang MoE na nag-a-activate lang ng 1.5B sa isang pagkakataon ay eksaktong ang arkitekturang gusto mo — isang beses lang babayaran ang weight-load cost, tapos mura ang pagpapatakbo.

Para sa purong tool routing sa mga browser task ngayon, ang Gemma 4-E2B ang pa rin na small-model pick sa 63%. Ang LFM 2.5 ang runner-up sa compute class nito sa 40%, at bago pa rin ang model — ito ang unang WebBrain measurement na meron kami dito. Ang pokus ng Liquid AI sa on-device deployment ay nangangahulugan dinang mas seryoso nilang tinatrato ang inference story (quantization, mobile NPU paths, deterministic latency) kaysa sa mga lab na nagta-target ng cloud-scale serving. May kahulugan iyon para sa aming use case.

Dalawang konkret na bagay na susubukan namin next: (1) i-adjust ang WebBrain system prompt para itulak ang tool selection papuntang inspect-first sa halip na read-first — ang pagbabagong iyon lang ay maaaring makabawi ng ilang puntos nang hindi nire-retrain ang kahit ano; (2) i-run muli sa multi-turn agent loop sa halip na single-shot scoring, dahil malamang na under-credited ng "first-tool-call" evaluation ang CoT-reasoning model.

## Bottom line: Gemma 4-E2B pa rin para sa distillation

Para sa sinumang pumipili ng maliliit na model na *pagtutuluan* — i-distill, i-fine-tune, i-ship sa loob ng extension o app — malayo pa ang desisyon ngayon. Ang Gemma 4-E2B ang mas magandang pick, at hindi lang dahil sa 23-punto na browser-tool-calling gap (63% vs 40% laban sa Sonnet).

Mahalaga rin ang lisensya. Ipinapalabas ang Gemma 4 sa ilalim ng [plain Apache 2.0](https://ai.google.dev/gemma/terms) — tunay na pagbabago mula sa naunang henerasyon ng Gemma, na may custom restricted license. Walang revenue thresholds, walang usage caveats, walang obligasyong bumalik at muling negosyahan. Maaari mong i-fine-tune ang Gemma 4, i-redistribute ang derivative nang commercially, at kahit makipagkompetensya sa mga produkto ng Google mismo nang hindi nagtatanong sa kahit sino.

Ipinapalabas ang LFM 2.5 sa ilalim ng [LFM Open License v1.0](https://www.liquid.ai/lfm-license), na Apache-2.0-derived pero may dagdag na isang makabuluhang clause: libre ang commercial use *habang ang annual revenue mo ay wala pa sa ilalim ng $10M USD*. Tumawid sa threshold at mapuputol ang commercial grant — kailangan mong kontakin ang `sales@liquid.ai` para sa bayad na lisensya. Lubos itong may kahulugan mula sa panig ng Liquid. Wala silang research-as-loss-leader budget ng Google, at ang $10M floor ay naka-calibrate para mapagaan ang mga hobbyist, researcher, at pre-revenue startup na gamitin ang mga model nang libre habang minomonetize ang enterprise tail. Makatwiran na business model ito para sa batang lab.

Pero kung ikaw ay startup o open-source project na nagdedesisyon kung aling model ang i-distill sa sarili mong hardware target, ang $10M cliff na iyon ay isang problema ng future-self na dapat pag-isipan. Kung matagumpay ang project mo at tatawidin ang threshold tatlong taon mula ngayon, makikita mo ang sarili mo sa posisyon na muling negosyahing gitna-sa-lipad o isulat muli ang stack mo sa ibang base. Walang ganitong risiko ang Gemma 4 — ang lisensyang simula mo ay ang lisensyang pananatiliin mo.

Kaya: interesanteng on-device architecture ang LFM 2.5 mula sa isang lab na banat na bantayan, at magsasagawa kami muli ng pagsubok sa linya habang ito lumalago. Para sa small-model slot ng WebBrain ngayon, mananatili kami sa Gemma 4-E2B.

## Maaari itong i-reproduce

Nasa repo ang frozen baseline (system prompt + tool array mula sa run ng Sonnet noong Mayo 23, 41 tools, system hash `5c4fac1387025050`) at ang runner patch. Para i-reproduce ang resulta ng LFM 2.5 na ito laban sa sarili mong Ollama instance:

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

Dapat makita mo ang banner na katulad ng:

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

Kung hindi mo nakikita ang banner na iyon, nasa live (drifting) schema ang run at hindi makumpara ang mga numero.

Lahat ng data at ang interactive explorer:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — mga spreadsheet at ang per-task HTML matrix
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — ang snapshot na pinipinsan ng runner

Tags: #LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI

---
title: >
  Gemma 4 31B QAT, nang tahimik, ang naging pinakamahusay na local na planner ng Gemma na aming nasubukan
slug: gemma-4-31b-qat-planner-benchmark
sortOrder: 0
date: 2026-06-20
readTime: 7 min read
description: >
  Sinubukan namin ang google/gemma-4-31B-it-qat-w4a16-ct sa pamamagitan ng vLLM laban sa frozen na first-tool-call harness ng WebBrain para sa browser agent. Pinapabuti nito ang mas lumang Gemma 4 31B int4 run at kaunti ang lumampas sa Qwen 3.6 27B sa mahigpit na kalidad ng unang aksyon habang mas mabilis na tumatakbo.
excerpt: >
  Hindi ibinebrand ang Gemma 4 31B QAT bilang bagong henerasyon, ngunit sa local planner bench ng WebBrain ay kumikilos ito bilang makahulugang upgrade: 95/100 parsed calls, 19% exact, 37% tool-name match, at 0.55s median latency.
titleTag: >
  Gemma 4 31B QAT, nang tahimik, ang naging pinakamahusay na local na planner ng Gemma na aming nasubukan - WebBrain Blog
ogTitle: >
  Gemma 4 31B QAT ang naging pinakamahusay na local na planner ng Gemma na aming nasubukan
ogDescription: >
  Ang Gemma 4 31B QAT w4a16 run ay pinapabuti ang mas lumang Gemma 31B int4 result at kaunti ang tumatalob sa Qwen 3.6 27B sa mahigpit na kalidad ng unang aksyon.
twitterTitle: >
  Gemma 4 31B QAT WebBrain planner benchmark
twitterDescription: >
  Ginagawa ng QAT ang Gemma 4 31B na mas matibay at mas mabilis na local na browser-agent planner.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 31B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.6 27B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.6 27B
lede: >
  Pinatakbo namin ang **google/gemma-4-31B-it-qat-w4a16-ct** sa parehong frozen na WebBrain first-tool-call harness na ginagamit namin para sa mga paghahambing ng local planner. Maliit sa branding ngunit malaki sa praktika ang resulta: pinapabuti ng QAT build ang mas lumang Gemma 4 31B int4 result, kaunti ang lumampas sa Qwen 3.6 27B sa mahigpit na kalidad ng unang aksyon, at ginagawa ito sa sub-second median latency.
---

## Ang aming pinatakbo

Ang endpoint ay isang local na vLLM server na nagpapakita ng:

```text
model id: gemma-4-31b
root: google/gemma-4-31B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Ginamit namin ang parehong frozen na legacy planner harness tulad ng pinakabagong local-model post:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-31b \
  --tag 2026-06-20-vllm-legacy \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Ibig sabihin, 100 single-turn browser-agent prompts, ang May 23 Claude Sonnet 4.6 WebBrain system prompt at 41-tool schema, legacy text-call compatibility, walang native OpenAI `tools` field, at isang aktibong request bawat oras.

Nasa mga sumusunod ang result files:

```text
test/llm/results/2026-06-20-vllm-legacy_chrome_gemma-4-31b_frozen
```

## Ang resulta

| Sukat | Gemma 4 31B QAT w4a16 |
| --- | ---: |
| Nakumpletong kaso | 100/100 |
| Transport error | 0 |
| Naka-parse na tawag | 95/100 |
| Eksaktong tugma ng unang tawag | 19/100 |
| Tugma ng pangalan ng tool | 37/100 |
| Average latency | 0.67s |
| Median latency | 0.55s |
| p95 latency | 1.07s |
| Pinakamabagal na kaso | 5.01s |
| Naobserbahang GPU memory | ~30.1 GB na nagamit sa RTX 5090 |

Ito ang pinakamahusay na Gemma-family local planner result na aming na-save sa ngayon.

Ang mas lumang Gemma 4 31B int4 AutoRound run ay kapaki-pakinabang na, ngunit pinapabuti ng QAT build ang bawat first-action metric na mahalaga rito:

| Model | Naka-parse na tawag | Eksakto | Pangalan | Median | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intel Gemma 4 31B int4 AutoRound | 88/100 | 14% | 34% | 0.63s | 1.46s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s | 1.07s |

Hindi lamang formatting cleanup ang pagpapabuti. Biniyan ng QAT model ang mga sagot na walang tool mula 12 hanggang 5, itinaas ang mga eksaktong tugma ng unang tawag ng 5 puntos, at kaunting biniyan ang sobrang maingat na gawi ng `get_accessibility_tree` mula 45 tawag hanggang 41. Madalas pa ring sinisiyasat nito ang mga page, ngunit mas bihirang itong matigil bago gumawa ng magagamit na unang galaw.

## Ang paghahambing sa Qwen 3.6 27B

Ito ang bahagi na nagpapaka-interes sa run lampas sa Gemma family.

| Model | Naka-parse na tawag | Eksakto | Pangalan | Median latency |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s |

Kaya oo: sa mahigpit na first-action replay na ito, kaunti ang tumatalob ang Gemma 4 31B QAT sa Qwen 3.6 27B sa kalidad. Hindi ito isang blowout. Ito ay +3 parsed calls, +1 exact point, at isang tied tool-name score. Ngunit hindi kaunti ang pagkakaiba ng latency: 0.55s median kumpara sa 10.2s.

Nagbibigay ito ng napaka-ibang profile sa karaniwang tradeoff na "mas malaking local model ay mas matalino ngunit mas mabagal". Dito, ang QAT Gemma run ay parehong kaunteng mas mahusay at malaki ang pagkakaabilis sa vLLM setup na ito.

Kapanibago ring literal ang pagpapangalan. Parang ganitong uri ng pagpapabuti na baka tawagin ng mga tao bilang "Gemma 4.1 31B" kung ito ay na-ship bilang conventional na checkpoint refresh. Sa halip, pinangalan ng Google ang mekanismo: QAT. Malamang mas tapat ito. Hindi nag-aangkin ang model na bagong henerasyon ito; ito ay isang quantization-aware serving-oriented variant na kumikilos bilang tunay na planner upgrade.

Kapaki-pakinabang ang analohiya sa pagtalon mula Qwen 3.5 tungo sa Qwen 3.6, ngunit may isang paalala: wala kaming naka-save na Qwen 3.5 27B run sa WebBrain result set na ito. Kaya hindi ito isang sinukat na Qwen-style before/after. Ito ay isang behavioral analogy: ang parehong base family ay biglang mas kapaki-pakinabang para sa agent routing dahil binago ng na-deploy na variant ang praktikal na quality-speed frontier.

## Ang Sonnet 4.6 bilang reference

Kapaki-pakinabang ang mahigpit na ideal-first-call replay, ngunit gumamit ang mas lumang WebBrain benchmark ng ibang reference: ituring ang Claude Sonnet 4.6 bilang katotohanan at tanungin kung gaano kadalas pinili ng bawat model ang parehong unang tool.

Narito ang tanawing iyon na na-update sa mas bagong runs. Ang mga orihinal na May row ay galing sa na-publish na Sonnet export. Ang mga mas bagong row ay naka-score laban sa parehong 100 Sonnet tool-name picks mula sa export na iyon, kaya ang talahanayang ito ay tungkol sa first-tool alignment, hindi argument equality.

| # | Model | Tugma lahat | Tugma kapag may tool ang Sonnet | Tool-call rate | Valid-name rate | Median |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100% | 100% | 92% | 92% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 3.1s |
| 4 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 87% | 0.63s |
| 5 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 5.5s |
| 6 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 1.4s |
| 7 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 10.3s |
| 8 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 89% | 0.91s |
| 9 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 4.5s |
| 10 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 2.6s |
| 11 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 0.35s |
| 12 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 75% | 4.0s |
| 13 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 1.9s |
| 14 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 3.2s |
| 15 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 93% | 0.48s |
| 16 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 5.9s |
| 17 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 0.45s |
| 18 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 0.78s |
| 19 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 81% | 5.0s |
| 20 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 1.7s |

Ito ang pinakamatibay na bersyon ng QAT result. Sa Sonnet-reference table, tie ang Gemma 4 31B QAT sa pinakamahusay na all-case score mula sa naunang benchmark at kinukuha ang tiebreaker sa 92 prompts kung saan talagang nagtawag ng tool ang Sonnet. Kaunti lang ang lead sa kalidad, ngunit kasama ito ng malaking latency gap: 0.55s median para sa QAT kumpara sa 10.2s para sa Qwen 3.6 27B.

Mas nagkakaroon ng kahulugan sa lenteng ito ang mga mas bagong small at specialty runs. Nanatili ang DiffusionGemma bilang speed story, hindi top Sonnet-alignment story. Ang Gemma 4 12B Coder at North ay mataas ang parseability ngunit mas kaunti ang pagkakapareho sa Sonnet sa pagpili ng unang tool. Nanatili ang VibeThinker sa malapit sa ibaba, na tumutugma sa sarili nitong model-card warning tungkol sa tool-calling at autonomous-agent use. Sa harness na ito, wala sa bisaan ang Molmo2 8B bilang text tool-calling planner.

## Pagsusulit ng vision

Pumasa rin ang pagsusulit ng vision.

Kumpara sa screenshot ng Google password verification, tama na natukoy ng Gemma 4 31B QAT ang:

- ang Google account password verification page,
- ang nakikitang teksto ng account,
- ang password field at walang laman na value,
- ang checkbox na "Ipakita ang password",
- ang error state na "Ilagay ang password".

Matibay rin ang timing:

| Sukat ng pagsusulit ng vision | Halaga |
| --- | ---: |
| TTFT | 1.31s |
| Kabuuang oras | 3.50s |
| Prompt tokens | 595 |
| Completion tokens | 152 |

May isang maliit na pagkakamali: inilista ng model ang "Mga Blocker: Wala" kahit na malinaw na blocker ang authentication prompt para magpatuloy. Para sa WebBrain, ito ang uri ng detalye na karaniwang maipapayaman ng tweak sa follow-up prompt. Ang mahalaga ay tinanggap ng endpoint ang image input at nagprodyus ng structured caption na magagamit ng planner.

## Ano ang binabago nito

Para sa kasalukuyang WebBrain local planner table, nararapat na nasa itaas ng mas lumang Gemma 31B int4 run ang Gemma 4 31B QAT at kaunti nang nasa itaas ng Qwen 3.6 27B sa mahigpit na kalidad ng unang aksyon.

May mas malalakas pa ring action routers sa mas malawak na leaderboard. Ang MiniMax M2.7, Sonnet 4.6, at Qwen 3.6 35B-A3B ay tumatalob pa rin dito sa eksakto o name-only matching sa mga naka-save na runs. Ngunit ang Gemma 4 31B QAT ay may pinakamahusay na balance na aming nakita mula sa local na Gemma: mataas na parseability, kompetitibong pagpili ng unang aksyon, gumagana ang vision, at latency na nagpapatingog na interactive sa browser loop.

Ang malinaw na natitira: hindi ito simpleng mas maliit na file o mas mabilis na serving trick. Sa harness na ito, ginawa ng QAT ang Gemma 4 31B na mas mahusay na browser-agent planner.

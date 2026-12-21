---
title: >
  Hindi pa ang GLM-5.2 ang bagong planner reference ng WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  Pinagtakbo namin ang z-ai/glm-5.2 sa mga frozen, full, mid, at compact browser-agent first-tool planner suites ng WebBrain sa NVIDIA. Dapat itong mas malakas na open-model na frontier candidate kaysa lumang Sonnet reference, ngunit mas maingat ang makitid na planner result na ito.
excerpt: >
  Tinapos ng GLM-5.2 ang apat na 100-case na WebBrain planner suites nang walang transport error pagkatapos ng mga resumed run. Ang frozen row ay natapos sa 69% Sonnet alignment, 21 eksaktong first call, at 36 ideal tool-name match.
titleTag: >
  Hindi pa ang GLM-5.2 ang bagong planner reference ng WebBrain - WebBrain Blog
ogTitle: >
  Hindi pa ang GLM-5.2 ang bagong planner reference ng WebBrain
ogDescription: >
  Tinapos ng z-ai/glm-5.2 ang mga frozen, full, mid, at compact planner suite ng WebBrain sa NVIDIA, ngunit ang kanyang first-tool results ay hindi pa ginagawang bagong reference point ng WebBrain.
twitterTitle: >
  GLM-5.2 WebBrain planner benchmark
twitterDescription: >
  GLM-5.2 sa NVIDIA: mga frozen/full/mid/compact WebBrain first-tool planner result, na may 69% frozen Sonnet alignment at walang claim sa serving speed.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  Ang `z-ai/glm-5.2` ay ang uri ng open frontier-model candidate na dapat magpatingin sa WebBrain. Pinagtakbo namin ito sa frozen WebBrain planner set at sa kasalukuyang Full, Mid, at Compact prompt tiers gamit ang OpenAI-compatible chat-completions endpoint ng NVIDIA. Mataas ang inaasahan noon: ang uritong model na ito ay dapat mas mabuti kaysa lumang Sonnet reference sa maramang general na setting. Ngunit sa first-tool browser planner harness ng WebBrain, kapaki-pakinabang ang resulta ngunit hindi reference-setting.
---

## Bakit mahalaga ang takbo na ito

[Itinatala ng API reference ng NVIDIA](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) ang `z-ai/glm-5.2` bilang isang Large Language Model na available sa pamamagitan ng kanyang chat-completions API. Ginawa nitong madaling target para sa isang planner check ng WebBrain: parehong runner, parehong first-tool scoring lens, ngunit isang model na dapat mas malapit sa frontier kaysa sa lumang Sonnet snapshot na ginagamit namin bilang stable reference line.

Mahalaga ang huling pangungusap na iyon. **Hindi** namin binabasa ang "Sonnet match" bilang isang universal na intelligence score. Sa mga post na ito, ibig sabihin nito ay mas makitid na bagay: pinili ba ng model ang parehong first tool name tulad ng nakatagong Claude Sonnet 4.6 row mula Mayo 23, 2026? Kapaki-pakinabang ang Sonnet row na iyon dahil nagbibigay ito sa amin ng isang fixed, tunay na browser-agent behavior trace. Hindi ito sagrado.

Simple ang tanong dito: kayang maging mas magandang planner reference point ng WebBrain ang GLM-5.2, o kahit maliwanag na mapalitan ang lumang Sonnet-shaped baseline?

Hindi mula sa takbo na ito.

## Ano ang aming pinagtakbo

Gumamit ang frozen run ng parehong Mayo 23, 2026 WebBrain baseline na ginamit ng mga kasalukuyang planner post: ang system prompt at 41-tool schema ng Claude Sonnet 4.6, system hash `5c4fac1387025050`.

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Pagkatapos, pinagtakbo namin ang kasalukuyang WebBrain Act prompt tiers gamit ang kasalukuyang tool schemas:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

Ito ay isang native OpenAI structured-tools run. Walang chat-template fallback ang ginamit, at hindi na-save ang mga request payload.

Isang operational note: ginamit namin ang free tier ng NVIDIA, kaya matagal ang kumpletong set at kailangan ng mga resumed pass. Hindi ko gagamitin ang takbo na ito para gumawa ng serving-performance claim.

Mga result file sa repo:

| Suite | Result directory |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Mga resulta

Ang pinakamatibay na bahagi ng resulta ay ang reliability: lahat ng apat na kasamang suite ay natapos sa 100/100 case, at ang bawat parsed na first tool call ay gumamit ng valid na tool name para sa schema ng suite na iyon.

Mas mixed ang pagbasa ng planner-quality. Ang frozen row ang pinakomalinis na apple-to-apple comparison laban sa lumang Sonnet trace, at natapos ito sa 69/100 Sonnet-name alignment. Respectable iyon, ngunit hindi sapat para gawing bagong anchor ng benchmark na ito ang GLM-5.2. Nanatili ang kasalukuyang Full, Mid, at Compact tiers sa halos parehong banda, na kapaki-pakinabang dahil ipinapahiwatig nito na hindi lamang artifact ng frozen prompt ang resulta.

Maingat din ang exact at ideal-name scores. Kayang pumili ang GLM-5.2 ng makatuwirang browser tool, ngunit hindi niya pare-parehong natatama ang canonical first action ng WebBrain sa mga frozen case na ito.

## Pagbasa

Ang aking pagbasa: nanatiling mahalagang model ang GLM-5.2 na panatilihin sa WebBrain matrix, ngunit hindi pumapalitang itong resulta ng lumang Sonnet reference. Dapat itong mas malakas kaysa lumang Sonnet snapshot sa mas malawak na model capability terms; simpleng ibang tanong, na mas makitid, ang itinatanim ng harness na ito.

Ang mas magandang susunod na comparison ay malamang hindi na isa pang lumang Sonnet row. Ito ang susunod na frontier batch: ChatGPT 5.6 Sol, Claude Fable 5, at iba pang bagong top-tier systems habang nagiging praktikal ang pagpapatakbo sa kanila sa parehong suite. Maaari ring muling patakbuhin ang GLM-5.2 sa labas ng free tier, kung saan mas malinis ang mga operational constraint.

Sa ngayon, ang mapanuring konklusyon ay:

> Serious WebBrain planner candidate ang GLM-5.2, ngunit hindi pa ito ang bagong planner reference point ng WebBrain.

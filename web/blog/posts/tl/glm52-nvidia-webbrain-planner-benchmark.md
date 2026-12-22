---
title: >
  Hindi pa ang GLM-5.2 ang bagong planner reference ng WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  Pinagtakbo namin ang z-ai/glm-5.2 sa mga frozen, full, mid, at compact browser-agent first-tool planner suites ng WebBrain sa NVIDIA. Dapat itong mas matibay na frontier open-model candidate kaysa sa lumang Sonnet reference, ngunit mas maingat ang masikip na planner result na ito.
excerpt: >
  Natapos ng GLM-5.2 ang apat na 100-case na WebBrain planner suite na walang transport errors pagkatapos ng mga resumed run. Ang frozen row ay nakatayo sa 69% Sonnet alignment, 21 eksaktong first call, at 36 ideal tool-name match.
titleTag: >
  Hindi pa ang GLM-5.2 ang bagong planner reference ng WebBrain - WebBrain Blog
ogTitle: >
  Hindi pa ang GLM-5.2 ang bagong planner reference ng WebBrain
ogDescription: >
  Natapos ng z-ai/glm-5.2 ang mga frozen, full, mid, at compact planner suites ng WebBrain sa NVIDIA, ngunit hindi pa ginagawa siya ng kanyang first-tool results na bagong reference point ng WebBrain.
twitterTitle: >
  GLM-5.2 WebBrain planner benchmark
twitterDescription: >
  GLM-5.2 sa pamamagitan ng NVIDIA: mga frozen/full/mid/compact WebBrain first-tool planner results, na may 69% frozen Sonnet alignment at walang mga claim sa serving speed.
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
  Ang `z-ai/glm-5.2` ay ang uri ng frontier open-model candidate na dapat magpatingin sa WebBrain. Pinagtakbo namin ito sa frozen WebBrain planner set at sa mga kasalukuyang Full, Mid, at Compact prompt tiers gamit ang OpenAI-compatible chat-completions endpoint ng NVIDIA. Mataas ang inaasahan noon: ang mga model sa klaseng ito ay dapat mas mahusay kaysa sa mas lumang Sonnet reference sa maramang general na setting. Ngunit sa first-tool browser planner harness ng WebBrain, kapaki-pakinabang ang resulta ngunit hindi ito nakakatukoy ng reference.
---

## Bakit mahalaga ang takbo na ito

[Itinatala ng API reference ng NVIDIA ang `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) bilang isang Large Language Model na available sa pamamagitan ng kanyang chat-completions API. Kaya itong madaling target para sa isang WebBrain planner check: parehong runner, parehong first-tool scoring lens, ngunit isang model na dapat mas malapit sa frontier kaysa sa mas lumang Sonnet snapshot na ginagamit namin bilang stable reference line.

Mahalaga ang huling pangungusap na iyon. **Hindi** namin binabasa ang "Sonnet match" bilang isang universal intelligence score. Sa mga post na ito, ibig nito ay masikip: napili ba ng model ang parehong unang tool name tulad ng naka-save na Claude Sonnet 4.6 row noong Mayo 23, 2026? Kapaki-pakinabang ang Sonnet row na iyon dahil binibigyan kami ito ng fixed, tunay na browser-agent behavior trace. Hindi ito sagrado.

Simple ang tanong dito: kayang maging mas mahusay na WebBrain planner reference point ang GLM-5.2, o kahit malinaw na mapalitan ang lumang Sonnet-shaped baseline?

Hindi mula sa takbo na ito.

## Ano ang aming pinagtakbo

Gumamit ang frozen run ng parehong May 23, 2026 WebBrain baseline na ginamit ng mga kamakailang planner post: system prompt at 41-tool schema ng Claude Sonnet 4.6, system hash `5c4fac1387025050`.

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

Native OpenAI structured-tools run ito. Walang chat-template fallback ang ginamit, at hindi naka-save ang mga request payload.

Isang operational note: ginamit namin ang free tier ng NVIDIA, kaya matagal ang buong set at kailangan ng mga resumed passes. Hindi ko gagamitin ang takbo na ito para gumawa ng serving-performance claim.

Mga result file sa repo:

| Suite | Result directory |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## Mga resulta

| Suite | Cases | Parsed / valid | Eksaktong first call | Ideal tool name | Sonnet match | Sonnet match nang tooled ang Sonnet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Frozen | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Full | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Mid | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compact | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

Ang pinakamalusog na bahagi ng resulta ay ang reliability: lahat ng apat na kasamang suites ay natapos sa 100/100 cases, at ang bawat naka-parse na first tool call ay gumamit ng valid tool name para sa schema ng suite na iyon.

Mas halo-halo ang pagbasa ng planner quality. Ang frozen row ang pinakamalinis na apple-to-apple comparison laban sa lumang Sonnet trace, at nakatayo ito sa 69/100 Sonnet-name alignment. Karapat-dapat iyon, ngunit hindi sapat para gawing bagong anchor ng benchmark na ito ang GLM-5.2. Ang mga kasalukuyang Full, Mid, at Compact tiers ay nananatili sa halang parehong band, na kapaki-pakinabang dahil ipinapahiwatig nito na hindi lamang artifact ng frozen prompt ang resulta.

Maingat din ang mga eksakto at ideal-name scores. Kayang pumili ang GLM-5.2 ng katanggap-tanggap na browser tools, ngunit hindi ito konsistently nakakatupad sa canonical first action ng WebBrain sa mga frozen case na ito.

## Pagbasa

Ang aking pagbasa: nananatiling mahalagang model ang GLM-5.2 na panatilihin sa WebBrain matrix, ngunit hindi pumapalitang ang resulta na ito ng lumang Sonnet reference. Dapat itong mas malakas kaysa sa mas lumang Sonnet snapshot sa mas malawak na mga termino ng kakayahan ng modelo; pinapataw lang ng harness na ito ng ibang tanong, na mas masikip.

Ang mas magandang susunod na comparison ay malamang hindi isa pang lumang Sonnet row. Ito ang susunod na frontier batch: ChatGPT 5.6 Sol, Claude Fable 5, at iba pang bagong top-tier systems habang nagiging praktikal ang pagpapatakbo sa kanila sa parehong suite. Maaari ring muling patakbuhin ang GLM-5.2 sa labas ng free tier, kung saan mas malinis ang mga operational constraint.

Sa ngayon, ang maingat na konklusyon ay:

> Serious WebBrain planner candidate ang GLM-5.2, ngunit hindi pa ito ang bagong planner reference point ng WebBrain.

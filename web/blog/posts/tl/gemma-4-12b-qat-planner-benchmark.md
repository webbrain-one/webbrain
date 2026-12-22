---
title: >
  Mabilis na sapat ang Gemma 4 12B QAT para sa WebBrain, pero mas mahusay pa ring mag-route ang Qwen 3.5 9B
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  Sinubukan namin ang google/gemma-4-12B-it-qat-w4a16-ct sa pamamagitan ng vLLM laban sa frozen first-tool-call browser-agent harness ng WebBrain sa concurrency 8, pagkatapos ay pinagtakbo ang parehong vision probe na ginamit sa mga naunang post ng local model.
excerpt: >
  Ang Gemma 4 12B QAT ay isang napakabilis na local WebBrain planner: 92/100 na parsed call, 14% exact, 33% tool-name match, 0.43s median bawat request, at isang gumaganang ngunit hindi perpektong vision probe.
titleTag: >
  Gemma 4 12B QAT WebBrain planner benchmark - WebBrain Blog
ogTitle: >
  Ang Gemma 4 12B QAT ay mabilis na local WebBrain planner
ogDescription: >
  Tinalo ng Gemma 12B QAT run ang mas lumang resulta ng Gemma 4 12B Coder Fable5 Composer 2.5, pero may maliit pang bentahe sa routing quality ang Qwen 3.5 9B.
twitterTitle: >
  Gemma 4 12B QAT WebBrain planner benchmark
twitterDescription: >
  92 parsed call, 14 exact na first action, 0.43s median, at halo-halong vision probe para sa Gemma 4 12B QAT sa vLLM.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  Pinagtakbo namin ang **google/gemma-4-12B-it-qat-w4a16-ct** sa pamamagitan ng frozen first-tool-call planner harness ng WebBrain sa kasalukuyang tumatakbong local vLLM server sa port 8000. Ang resulta ay isang kapaki-pakinabang na gitnang tier: masyadong mabilis kaysa sa mas lumang Gemma 4 12B Coder Fable5 Composer 2.5 run at mas malakas sa routing, pero maliit pa ring anggap ang Qwen 3.5 9B sa mahigpit na first-action quality.
---

## Ano ang pinagtakbo namin

Iniulat ng live vLLM server:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Ang planner command ay ang parehong frozen legacy harness na ginamit sa kamakailang Gemma 4 31B QAT post, may isang mahalagang pagkakaiba sa operasyon: gumamit ang run na ito ng concurrency 8 dahil ang vLLM instance na ito ay nakasadyang payagan ang walong parallel request.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Ibig sabihin 100 single-turn browser-agent prompt, ang May 23 Claude Sonnet 4.6 WebBrain system prompt at 41-tool schema, legacy text-call compatibility, walang native OpenAI `tools` field, at hanggang walong aktibong request sabay-sabay.

Natapos ng malinis na rerun ang lahat ng 100 case nang walang transport error sa loob ng 7.7 segundo ng wall time. Ang mga numero ng latency sa ibaba ay per-case response latency pa rin, hindi wall time na hinati sa 100.

Mga result file:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## Ang resulta

| Metriko | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| Natapos na case | 100/100 |
| Transport error | 0 |
| Parsed call | 92/100 |
| Exact first-call match | 14/100 |
| Tool-name match | 33/100 |
| Average latency | 0.52s |
| Median latency | 0.43s |
| p95 latency | 0.73s |
| Pinakamabagal na case | 2.70s |
| Benchmark wall time | 7.7s sa concurrency 8 |

Desisibo ang model: walong sagot lang na walang tool, at walang kabiguan ng request sa huling run. Mayroon pa rin ito ng pamilyar na gawi ng local planner na sobrang pagbabasa ng page bago kumilos: ang `get_accessibility_tree` ang unang tool sa 43 case.

## Ang malapit na local-model table

Ito ang pinakamapaki-pakinabang na comparison tier para sa 12B QAT run. Gumagamit ang table ng parehong mahigpit na `idealFirstToolCall` scoring tulad ng naunang QAT benchmark, kasama ang Sonnet-reference tool-name alignment na ginagamit ng mas lumang local leaderboard.

| Model | Serving path | Parsed call | Exact | Name | Sonnet match | Sonnet tooled | Median | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

Ang malinis na pagbasa:

- Laban sa **Qwen 3.5 9B**, mas mabilis ang Gemma 4 12B QAT at may dalawa pang parsed call, pero panalo pa rin ng Qwen ang mahigpit na action quality sa maliit na margin: +1 exact match, +2 tool-name match, at +3 Sonnet-reference point.
- Laban sa **Gemma 4 12B Coder Fable5 Composer 2.5**, ang QAT model ang mas magandang browser-agent planner: +5 exact match, +7 tool-name match, +6 Sonnet-reference point, at mga 4.4x mas mababang median latency.
- Laban sa **Gemma 4 31B QAT**, malinaw na mas maliit na tier ang 12B model. Mas mabilis ito sa concurrency-8 run na ito, pero may tunay pang bentahe sa quality ang 31B model: +5 exact match, +4 tool-name match, at +10 Sonnet-reference point.

Kaya ang 12B QAT checkpoint ay hindi ang bagong local routing leader. Ito ang mas magandang maliit na Gemma planner.

## Ano ang binabago ng concurrency 8

Sinasadyang busog ang run. Sa `--concurrency 8`, pinapanatili ng harness ang hanggang walong chat-completion request na nakalipad, kaya ang buong 100-case replay ay natapos sa 7.7 segundo at kaya mas mataas ang dating GPU utilization kaysa sa normal na WebBrain browser loop.

Kapaki-pakinabang ito para sa throughput testing, pero hindi ganito ang ugali ng isang interactive extension tab. Para sa product feel, mas mahalaga ang median per-case latency: ang 0.43s dito ay komportableng interactive. Para sa server sizing, ang wall time ang mahalaga: mabilis na kinakagat ng vLLM ang frozen replay kapag nagba-batch ng parallel prompt.

## Vision probe

Ang parehong fixed Google password-verification screenshot ay ipinadala sa pamamagitan ng `test/vision-probe.mjs`:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

Timing:

| Vision probe metric | Halaga |
| --- | ---: |
| TTFT | 1.90s |
| Kabuuang oras | 3.49s |
| Prompt token | 595 |
| Completion token | 176 |

Mga tama:

- ang Google account password verification page,
- ang password field at walang laman na value,
- ang "Show password" checkbox,
- ang "Try another way" at "Next" action,
- ang pulang password error state at ang text "Enter a password".

Mga nilaktawan:

- Maling binasa ang `esokullu@gmail.com` bilang `ewakullu@gmail.com`.
- Sinulat pa rin nito ang `Blockers: None`, kahit na ang walang laman na password field sa verification screen ay halatang humaharang sa progress.

Ginagawa nito ang vision result na magamit para sa page-state awareness, pero hindi sapat na malinis para sa identifier-sensitive routing. Kumpara sa naunang vision run ng Qwen 3.5 9B, ang Gemma 12B QAT endpoint ay mas murang image token at mas mabilis sa end-to-end, pero mas malakas pa rin ang UI OCR at account-chip classification ng Qwen. Kumpara sa Gemma 4 31B QAT, halos pareho ang kabuuang oras, pero natatalo ng 12B model ang account string.

## Ano ang binabago nito

Ang Gemma 4 12B QAT ang ngayon ay local Gemma result na gagamitin ko kapag masyadong malaki ang 31B model at ang mas lumang 12B Coder build ang alternatibo. Mas mahusay ito kaysa sa Coder run na iyon para sa first-action routing at mabilis na sapat para agad-dinama ang browser loop.

Hindi nito napapalitan ang Qwen 3.5 9B bilang maliit na local planner na may mas malinis na routing profile. Mas magagandang pinipili pa rin ang unang tool ng Qwen sa saved replay na ito. Ang dahilan na piliin ang Gemma 4 12B QAT ay bilis, pagkakapareho ng Gemma family, at gumaganang low-token vision path. Ang dahilan na piliin ang Qwen 3.5 9B ay mas magandang affordance/OCR behavior at maliit ngunit tunay na bentahe sa first-action quality.

---
title: >
  Gemma 4 12B QAT 对 WebBrain 来说已经足够快，但 Qwen 3.5 9B 的路由仍然略胜一筹
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  我们通过 vLLM 在并发 8 下，针对 WebBrain 冻结的首个工具调用浏览器代理测试框架测试了 google/gemma-4-12B-it-qat-w4a16-ct，然后运行了此前本地模型文章中使用的同一视觉探针。
excerpt: >
  Gemma 4 12B QAT 成为一个非常快的本地 WebBrain 规划器：92/100 解析调用、14% 完全匹配、33% 工具名匹配、每请求 0.43s 中位延迟，以及一个可用但不完美的视觉探针。
titleTag: >
  Gemma 4 12B QAT WebBrain 规划器基准测试 - WebBrain 博客
ogTitle: >
  Gemma 4 12B QAT 是一个快速的本地 WebBrain 规划器
ogDescription: >
  这次 12B QAT Gemma 运行超过了较早的 Gemma 4 12B Coder Fable5 Composer 2.5 结果，但 Qwen 3.5 9B 在路由质量上仍保有微弱领先。
twitterTitle: >
  Gemma 4 12B QAT WebBrain 规划器基准测试
twitterDescription: >
  vLLM 上的 Gemma 4 12B QAT：92 次解析调用、14 次完全匹配的首个动作、0.43s 中位延迟，以及一次表现参差的视觉探针。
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
  我们在当前运行于 8000 端口的本地 vLLM 服务器上，通过 WebBrain 冻结的首个工具调用规划器测试框架运行了 **google/gemma-4-12B-it-qat-w4a16-ct**。结果是一个有用的中间档：比早期的 Gemma 4 12B Coder Fable5 Composer 2.5 运行快得多，路由也更强，但在严格的首个动作质量上仍比 Qwen 3.5 9B 略逊一筹。
---

## 我们运行了什么

在线的 vLLM 服务器报告：

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

规划器命令与最近的 Gemma 4 31B QAT 文章中使用的同一冻结旧版测试框架相同，只有一个重要的操作差异：本次运行使用并发 8，因为这个 vLLM 实例当前配置为允许八个并行请求。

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

这意味着 100 个单轮浏览器代理提示、5 月 23 日的 Claude Sonnet 4.6 WebBrain 系统提示和 41 工具 schema、旧式文本调用兼容模式、不使用原生 OpenAI `tools` 字段，以及最多八个同时活跃的请求。

干净的重跑在 7.7 秒的墙钟时间内完成了全部 100 个用例，没有出现传输错误。下面的延迟数字仍然是每个用例的响应延迟，而不是墙钟时间除以 100。

结果文件：

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## 结果

| 指标 | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| 完成用例 | 100/100 |
| 传输错误 | 0 |
| 解析调用 | 92/100 |
| 完全匹配的首次调用 | 14/100 |
| 工具名匹配 | 33/100 |
| 平均延迟 | 0.52s |
| 中位延迟 | 0.43s |
| p95 延迟 | 0.73s |
| 最慢用例 | 2.70s |
| 基准测试墙钟时间 | 并发 8 下 7.7s |

模型很果断：最终运行中只有八个无工具回答，且没有任何请求失败。它仍然带有本地规划器熟悉的老习惯——在行动之前过度阅读页面：43 个用例中第一个工具是 `get_accessibility_tree`。

## 邻近的本地模型对照表

这是 12B QAT 运行最有用的对比档位。该表使用与之前 QAT 基准测试相同的严格 `idealFirstToolCall` 评分，外加旧版本地排行榜使用的 Sonnet 参考工具名对齐。

| 模型 | 服务路径 | 解析调用 | 完全匹配 | 名称匹配 | Sonnet 匹配 | Sonnet 有工具 | 中位数 | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

清晰的解读：

- 对比 **Qwen 3.5 9B**，Gemma 4 12B QAT 更快，解析调用多两个，但 Qwen 在严格动作质量上仍以微弱优势胜出：+1 完全匹配、+2 工具名匹配、+3 Sonnet 参考分。
- 对比 **Gemma 4 12B Coder Fable5 Composer 2.5**，QAT 模型是更好的浏览器代理规划器：+5 完全匹配、+7 工具名匹配、+6 Sonnet 参考分，中位延迟低约 4.4 倍。
- 对比 **Gemma 4 31B QAT**，12B 模型显然属于更小的档位。在这次并发 8 的运行中它更快，但 31B 模型仍有实打实的质量领先：+5 完全匹配、+4 工具名匹配、+10 Sonnet 参考分。

因此，12B QAT checkpoint 并不是新的本地路由领跑者。它是更好的小型 Gemma 规划器。

## 并发 8 改变了什么

这次运行是有意打满的。使用 `--concurrency 8` 时，测试框架会保持最多八个 chat-completion 请求同时在途，这就是整个 100 用例回放只用了 7.7 秒、且 GPU 利用率看起来比正常 WebBrain 浏览器循环更高的原因。

这对吞吐量测试很有用，但这并不是单个交互式扩展标签页通常的表现。就产品手感而言，每用例的中位延迟更重要：这里的 0.43s 完全足够交互。就服务器容量规划而言，墙钟时间才重要：vLLM 在批量处理并行提示时能非常快地啃完冻结回放。

## 视觉探针

同一张固定的 Google 密码验证截图通过 `test/vision-probe.mjs` 发送：

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

计时：

| 视觉探针指标 | 数值 |
| --- | ---: |
| TTFT | 1.90s |
| 总耗时 | 3.49s |
| 提示 token | 595 |
| 补全 token | 176 |

它做对的：

- Google 账户密码验证页面，
- 密码输入框及其空值，
- "Show password" 复选框，
- "Try another way" 和 "Next" 操作，
- 红色密码错误状态和文字 "Enter a password"。

它错过的：

- 它把 `esokullu@gmail.com` 误读为 `ewakullu@gmail.com`。
- 它仍然写出 `Blockers: None`，尽管验证界面上一个空的密码框显然阻碍了进度。

这使得视觉结果可用于页面状态感知，但对于标识符敏感的路由来说还不够干净。与 Qwen 3.5 9B 早前的视觉运行相比，Gemma 12B QAT 端点在图像 token 上便宜得多、端到端更快，但 Qwen 的 UI OCR 和账户标签分类仍然更强。与 Gemma 4 31B QAT 相比，总耗时几乎相同，但 12B 模型丢失了账户字符串。

## 这改变了什么

Gemma 4 12B QAT 现在是我会在 31B 模型太大、而旧版 12B Coder 构建是替代方案时使用的本地 Gemma 结果。在首个动作路由方面，它明显好于那次 Coder 运行，并且快到浏览器循环应当感觉是即时的。

它并没有取代 Qwen 3.5 9B 作为路由画像更干净的小型本地规划器。在这份保存的回放中，Qwen 的首个工具选择仍然略好。选择 Gemma 4 12B QAT 的理由是速度、Gemma 家族的一致性，以及一条可用的低 token 视觉路径。选择 Qwen 3.5 9B 的理由则是更好的可供性/OCR 行为，以及在首个动作质量上微小但真实的优势。

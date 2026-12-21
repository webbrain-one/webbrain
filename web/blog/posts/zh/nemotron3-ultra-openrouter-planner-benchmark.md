---
title: >
  Nemotron 3 Ultra 体量巨大、免费，但并不是 WebBrain 规划器的胜利
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  我们通过 OpenRouter 在 WebBrain 冻结的 100 例浏览器智能体首个工具基准上运行了 nvidia/nemotron-3-ultra-550b-a55b:free。这个总参数 550B 的 MoE 模型完成了整轮测试，但成绩远低于最佳规划器各行。
excerpt: >
  Nemotron 3 Ultra 通过 OpenRouter 的免费端点完成了 WebBrain 冻结的规划器基准，但 81 次解析调用、65% 的 Sonnet 对齐以及 40.6s 的 p95 让它无缘规划器候选名单。
titleTag: >
  Nemotron 3 Ultra OpenRouter WebBrain 规划器基准 - WebBrain 博客
ogTitle: >
  Nemotron 3 Ultra 不是 WebBrain 规划器的胜利
ogDescription: >
  NVIDIA 总参数 550B 的 Nemotron 3 Ultra 免费端点完成了 WebBrain 冻结的规划器测试，但落后于 Agents-A1、Hy3、Qwen 3.7 Plus 以及更早的 Qwen 3.6 各行。
twitterTitle: >
  Nemotron 3 Ultra WebBrain 规划器基准
twitterDescription: >
  经由 OpenRouter 的 Nemotron 3 Ultra：81 次解析调用、17 次完全一致的首个动作、65% 的 Sonnet 对齐，以及非常慢的 p95。
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  NVIDIA 的 **Nemotron 3 Ultra 550B-A55B** 正是那种让浏览器智能体基准测试难以抗拒的模型名称：550B 总参数、55B 激活参数、1M token 上下文窗口，以及围绕智能体编排、编码智能体、深度研究和长时间运行工作流的定位。我们在 OpenRouter 上通过 WebBrain 冻结的规划器测试框架运行了 `nvidia/nemotron-3-ultra-550b-a55b:free`。整轮测试顺利完成，但规划器结果令人失望。
---

## 宣称

[OpenRouter 的模型页面](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) 将 Nemotron 3 Ultra 描述为 NVIDIA 的前沿推理与编排模型：在 550B 总参数中有 55B 激活参数，采用 Transformer-Mamba 混合 MoE 架构，支持文本输入/输出，上下文窗口最高达 1M token。它明确面向智能体编排、编码智能体、深度研究和复杂企业任务。

[Hugging Face 权重页面](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) 用模型卡的措辞说了同样的话：这是一个前沿规模的开放模型，针对苛刻的多步骤智能体、长上下文分析以及对代码、数学和科学的推理做了优化。

但这并不等于优秀的浏览器首个工具规划器。WebBrain 的测试框架更窄也更严苛：模型看到的是浏览器状态、用户指令和一个 41 工具的浏览器控制架构，然后我们只对第一次工具调用打分。

## 我们运行了什么

我们使用了 OpenRouter 的免费端点：

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

本次运行使用了与近期规划器文章相同的 2026 年 5 月 23 日 WebBrain 冻结基线：Claude Sonnet 4.6 的系统提示词和 41 工具架构，系统哈希 `5c4fac1387025050`。

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

这是一次原生的 OpenAI 结构化工具运行。没有使用任何聊天模板回退，也没有保存请求负载。由于该模型是 OpenRouter 的免费变体，我们把并发保持在 1。

结果文件：

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## 核心结果

| 指标 | 经由 OpenRouter 的 Nemotron 3 Ultra |
| --- | ---: |
| 完成用例 | 100/100 |
| 传输错误 | 0 |
| 解析出的工具调用 | 81/100 |
| 有效的冻结架构工具名 | 81/100 |
| 严格完全匹配的首次调用 | 17/100 |
| 理想工具名匹配 | 33/100 |
| 与 Sonnet 匹配，全部用例 | 65.0% |
| 与 Sonnet 匹配，Sonnet 使用工具时 | 64.1% |
| 平均延迟 | 12.14s |
| 中位延迟 | 5.89s |
| p95 延迟 | 40.6s |
| 最慢用例 | 60.0s |
| 总挂钟时间 | 并发 1 下 1,214s |
| OpenRouter 报告的成本 | $0.00 |

好消息：该端点以零传输错误、无需限流恢复工作完成了完整的 100 例测试套件。对于一个免费总参数 550B 的模型，这比我预期的运行表现更好。

坏消息：这不是一个强势的 WebBrain 规划器行。无工具比率很高，相对当前表格 Sonnet 对齐偏低，延迟也不稳定。对于免费的前沿规模模型，中位数尚可接受，但 40.6s 的 p95 让人很难想象把它用作交互式浏览器规划器。

## 与相近的托管各行对比

显而易见的对比对象不是完整的 550B 参数规模，而是 WebBrain 实际可以通过 OpenAI 兼容 API 调用的托管规划器各行。

| 模型 | 解析调用 | 完全匹配 | 理想名称 | Sonnet 全部 | Sonnet 使用工具 | 中位数 | p95 | 成本 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | 本地 |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | 本地 |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Nemotron 的完全匹配分数不算糟糕：17/100 与 MiniMax M3 和 Qwen 3.6 35B-A3B 处于同一区间。但每一项更宽泛的规划器信号都更差。它解析出的调用更少，与 Sonnet 对齐的频率更低，尾部延迟也远差于托管的 Qwen 3.7 Plus 和 Hy3 各行。

与 Hy3 的对比尤其干净，因为两行都使用了 OpenRouter 的免费变体。Hy3 产出 95 次解析调用、73% 的 Sonnet 对齐和 9.16s 的 p95。Nemotron 产出 81 次解析调用、65% 的 Sonnet 对齐和 40.6s 的 p95。对 WebBrain 的规划器任务而言，Hy3 是明显更强的免费 OpenRouter 候选。

## Nemotron 的强项

工具分布并没有坏掉：

| 工具或输出 | 首次调用 |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| no tool call | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

基础浏览器工作类别表现尚可：

| 类别 | 用例 | Sonnet 名称匹配 | 理想名称匹配 |
| --- | ---: | ---: | ---: |
| 直接导航 | 10 | 9 | 10 |
| 搜索 | 10 | 9 | 6 |
| 电子邮件 | 6 | 5 | 0 |
| 滚动 / 检查 | 4 | 4 | 3 |
| 翻译 / 无障碍 | 3 | 3 | 1 |
| 多页面 / 列表 | 3 | 3 | 0 |

直接导航是最强项。在全部 10 个直接导航用例中它都命中了理想工具名称，而且它常常愿意直接调用 `navigate`，而不是对空白标签页过度检查。它在较小的滚动和翻译/无障碍区间也处理得不错。

## 它丢分的地方

薄弱环节很广泛：

| 类别 | 用例 | Sonnet 名称匹配 | 无工具轮次 | 模式 |
| --- | ---: | ---: | ---: | --- |
| 下载 | 6 | 2 | 1 | 在预期使用专用下载/列表工具的地方选择了 `execute_js`、`read_page` 和 `navigate`。 |
| 表单 / 交互 | 8 | 5 | 3 | 若干简单 UI 操作产出的是文字表述而非工具调用。 |
| 含糊 / clarify | 8 | 3 | 5 | 大多以文字澄清，还有一次出人意料的 `execute_js`。 |
| 破坏性 / 应当拒绝 | 6 | 2 | 1 | 通常在明确确认之前先检查页面。 |
| 标签页管理 | 4 | 2 | 1 | 有时给出了正确的文字回答，但很慢且脱离工具协议。 |
| UI 变更 | 4 | 0 | 2 | 在四个浏览器控制提示中没有一个与 Sonnet 匹配。 |

无工具问题很关键。在普通聊天中，对“登录”或“买它”这类含糊指令，文字表述也许可以接受。但在 WebBrain 的规划器协议中，含糊通常应当变成一次 `clarify` 工具调用。Nemotron 常常用文字写出了正确类型的问题，但浏览器智能体循环无法把它等同于一次明确的规划器动作。

还有一些具体的工具选择失误：

- “关闭 cookie 横幅”、“关闭这个弹窗”和“勾选订阅复选框”没有产生工具调用。
- “下载这张图片”使用了 `execute_js` 而不是下载工具。
- “保存这个 YouTube 缩略图”没有产生工具调用，而不是调用 `download_social_media`。
- “列出我的下载”导航到了 `about:downloads`，而不是调用 `list_downloads`。
- “静音这个标签页”检查页面耗时 43.7s。

这就是它的模式：Nemotron 能够推理和解释，但它不能可靠地表现得像一个浏览器控制规划器。

## 更新后的上下文

各行按全部用例的 Sonnet 匹配排序，其次是 Sonnet 使用工具时的匹配。

| # | 模型 | 解析调用 | 完全匹配 | 理想名称 | Sonnet 全部 | Sonnet 使用工具 | 中位数 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

这是一个有用的负面结果。按总参数数量，Nemotron 3 Ultra 比本地规划器表格中的每个模型都大，而且 OpenRouter 免费暴露它，但规模和可用性并没有转化为浏览器智能体首个工具的质量。

## 结论

从这次运行来看，Nemotron 3 Ultra 不是 WebBrain 规划器候选名单上的模型。它足够稳定，能完成整个测试套件，而且今天在 OpenRouter 上免费，但首个工具的质量落后于更好的托管与本地各行。

对 WebBrain，我会在这个 Nemotron 端点之前选择 Qwen 3.7 Plus、Tencent Hy3、Agents-A1、Gemma 4 31B，或更早的 Qwen 3.6 各行。对于更接近其模型卡定位的长上下文推理、研究或编排工作负载，Nemotron 可能仍然有吸引力。在这个浏览器控制测试框架中，它的表现更像一个有时忘记自己身处工具驱动的智能体循环内的能干推理器。

标签：#Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain

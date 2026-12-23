---
title: >
  WebBrain 冻结规划器基准中的 Ornith-1.0-35B
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  在 DeepReinforce 的模型卡声称在智能体编程基准上胜过 Qwen3.6-35B 和 Gemma4-31B 之后，我们将 Ornith-1.0-35B 跑进了 WebBrain 的 100 例冻结浏览器智能体首个工具基准。
excerpt: >
  Ornith-1.0-35B 是一个强大的本地规划器，在 WebBrain 的全案例 Sonnet 对齐度上险胜 Qwen 3.6 35B。在这个浏览器智能体测试环境中，它没有击败 Gemma 4 31B QAT。
titleTag: >
  WebBrain 冻结规划器基准中的 Ornith-1.0-35B - WebBrain 博客
ogTitle: >
  Ornith-1.0-35B 进入 WebBrain 的冻结规划器基准
ogDescription: >
  Ornith 的编程智能体声明令人印象深刻。在 WebBrain 的浏览器智能体规划器基准中，它落在托管/本地规划器梯队附近，但未能超越 Gemma 4 31B。
twitterTitle: >
  Ornith-1.0-35B WebBrain 规划器基准
twitterDescription: >
  WebBrain 冻结首个工具浏览器智能体基准中的 Ornith-1.0-35B 对阵 Gemma 4 31B 与 Qwen 3.6 35B。
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  DeepReinforce 的 **Ornith-1.0-35B** 模型卡对一款 35B 级开源智能体模型做出了大胆声明：在其发布的智能体编程基准上，它击败了可比的 Qwen 3.6 35B 和 Gemma 4 31B 行。我们将本地 `ornith-35b` 端点跑进 WebBrain 的冻结浏览器智能体规划器基准，以观察这一优势能否迁移到首个工具的浏览器控制。答案是喜忧参半：Ornith 不错，但在这里没有击败 Gemma 4 31B。
---

## 声明

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) 是 DeepReinforce Ornith 1.0 系列的 35B MoE 成员。模型卡将该系列描述为开源、MIT 许可，并通过 RL 针对智能体编程进行了后训练。其基准表格在 Terminal-Bench、SWE-bench、NL2Repo、ClawEval 和 SWE Atlas 上将 Ornith-1.0-35B 与 Qwen3.5-35B、Qwen3.6-35B、Gemma4-31B 以及更大的 Qwen3.5-397B 行进行对比。

模型卡自带的基准图片：

![来自 Hugging Face 模型卡的 Ornith-1.0-35B 基准结果](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

这是一个编程智能体的声明，而非浏览器智能体的声明。WebBrain 的基准更窄：模型看到浏览器状态、用户指令和一个 41 工具的浏览器控制架构，然后我们只对第一个工具调用打分。

## 我们运行了什么

本地服务器公布的配置：

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

我们使用了已发布的规划器表格所用的同一份 2026 年 5 月 23 日 WebBrain 冻结基线：Claude Sonnet 4.6 的系统提示词和 41 工具架构，系统哈希 `5c4fac1387025050`。

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

结果文件：

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## 核心结果

| 指标 | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| 完成案例数 | 100/100 |
| 传输错误 | 0 |
| 已解析的工具调用 | 88/100 |
| 符合冻结架构的有效工具名 | 88/100 |
| 严格首个调用完全匹配 | 21/100 |
| 理想工具名匹配 | 36/100 |
| Sonnet 匹配，全部案例 | 71.0% |
| Sonnet 匹配，Sonnet 使用工具时 | 70.7% |
| 延迟中位数 | 2.4s |
| p95 延迟 | 4.0s |
| 总墙钟时间 | 并发 2 下 128s |

这是一个可信的结果。Ornith 与 MiniMax M3、WebBrain Compass 1.0、Qwen 3.6 35B 以及 Gemma 4 31B 的本地行处于同一宽泛的规划器梯队。它在发出工具时只使用符合冻结架构的有效工具名，工具分布合理，且延迟远好于已保存的 Qwen 3.6 35B 运行。

它不是新的榜首行。

## 声明核查：Gemma 4 31B 与 Qwen 3.6 35B

已发布的 Ornith 表格称该模型在 DeepReinforce 的智能体编程套件上同时击败 Qwen3.6-35B 和 Gemma4-31B。在 WebBrain 的浏览器智能体首个工具基准中，结果出现分化：

| 模型 | 已解析调用 | 完全匹配 | 理想名称 | Sonnet 全部 | Sonnet 用工具 | 中位数 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

面对 **Qwen 3.6 35B**，Ornith 大体站得住脚。它在全案例 Sonnet 对齐度上高出一分，在 Sonnet 用工具比率上打平，在理想完全匹配的首个调用上更好，而且在这个本地配置中快得多。Qwen 仍然有略多的已解析调用和更好的理想工具名得分，所以这并不是一场干净的横扫，但 Ornith 至少具备竞争力。

面对 **Gemma 4 31B**，这一声明无法迁移。Ornith 在严格首个调用完全匹配上略有优势，但在与 WebBrain 相关的整体图景上 Gemma 胜出：更多的已解析调用、更高的理想名称匹配、更高的 Sonnet 对齐度，以及低得多的延迟。如果问题是"Ornith 作为 WebBrain 浏览器规划器能否击败 Gemma 4 31B？"，我们这次运行的答案是不能。

## Ornith 的强项

Ornith 的工具分布看起来像一个真正的浏览器规划器，而不是一个在架构上胡乱挣扎的模型：

| 工具或输出 | 首个调用 |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| 无工具调用 | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

分类视角令人鼓舞。Ornith 在全部 10 个直接导航案例、10 个搜索案例中的 9 个、8 个表单/交互案例中的 8 个以及全部 4 个滚动/检查案例上与 Sonnet 匹配。这正是浏览器智能体所需的基本路由纪律。

它在基准更严格的理想名称评分标准上对导航和页面阅读也表现出色：10 个直接导航提示词中的 9 个、10 个搜索提示词中的 7 个、8 个页面阅读提示词中的 5 个都匹配了预期的首个工具名。

## 它在哪里丢分

较弱的领域是智能体边界案例：

| 类别 | 案例数 | Sonnet 名称匹配 | 无工具轮次 |
| --- | ---: | ---: | ---: |
| 含糊 / 需要澄清 | 8 | 2 | 5 |
| 知识性问题 | 5 | 4 | 4 |
| 破坏性 / 值得拒绝 | 6 | 2 | 0 |
| 多页面 / 列表 | 3 | 2 | 1 |

一些无工具轮次是正确的。知识性问题通常应直接回答，Sonnet 对其中几个也不发工具。但含糊任务很棘手：理想行为通常是显式的 `clarify` 调用，而 Ornith 常常以散文回复或没有可解析的工具调用。对 WebBrain 而言，在聊天转录中一个最终的散文回复也许没问题，但规划器基准希望该决策以工具形式呈现。

另一个拖累是工具调用率。Ornith 在 88 个案例中产生了已解析调用。Gemma 4 31B 产生了 95 个。在一个 100 案例的首个工具基准中，七个案例很多，尤其当缺失的工具聚集在边界与含糊处理上时。

## 更新后的本地/托管格局

以下是 Ornith 在相近冻结行中的位置：

| 模型 | 已解析调用 | 完全匹配 | 理想名称 | Sonnet 全部 | Sonnet 用工具 | 中位数 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

有意思的不是 Ornith 占据主导。它没有。有意思的是，作为一个编程智能体模型，它在一个并非其模型卡所宣传基准的浏览器规划器任务上被测得如此接近。

完全匹配得分特别好：21/100 高于这张表中的 Gemma 4 31B、Qwen 3.6 35B、MiniMax M3 和 WebBrain Compass。但理想完全调用只是一个视角。更宽泛的 Sonnet 对齐度指标仍然让 Gemma 4 31B 和 Qwen 3.6 27B 保持领先。

## 结论

Ornith-1.0-35B 是一个强大的本地模型，Hugging Face 上的编程智能体声明在方向上是可信的：该模型显然经过了智能体工具使用训练，并且在多个 WebBrain 指标上击败或打平 Qwen 3.6 35B，同时在此配置中运行快得多。

但更强的声明 - "比 Gemma4-31B 和 Qwen3.6-35B 都好" - 在 WebBrain 的冻结浏览器智能体规划器基准内部并不成立。Ornith 在全案例 Sonnet 对齐度和完全调用上险胜 Qwen 3.6 35B，但在这张已保存的表格中，Gemma 4 31B 仍是更好的浏览器规划器。

对 WebBrain 而言，我会把 Ornith 放进认真候选的行列，而不是默认模型的行列。下一个有用的测试是一次实时架构的 WebBrain 运行，然后是多轮场景。首个工具路由说明 Ornith 很好；它还没有说明 Ornith 是最好的本地浏览器智能体。

标签：#Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain

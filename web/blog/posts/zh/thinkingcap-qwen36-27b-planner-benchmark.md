---
title: >
  ThinkingCap Qwen 3.6 27B 是一个认真的 WebBrain 规划器候选
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  我们在 WebBrain 冻结的浏览器智能体首个工具基准上运行了 ThinkingCap-Qwen3.6-27B INT4 AutoRound。该模型在全案例 Sonnet 对齐上与 Qwen 3.6 27B 打平，中位延迟 2.25s 返回，并暴露出更尖锐的边界行为权衡。
excerpt: >
  ThinkingCap 落在 77% Sonnet 对齐、91 个解析出的工具调用、19 次精确首次动作，以及 2.25s 中位延迟。它看起来是一个真正的本地规划器候选，但不是对 Qwen 基线的干净替代。
titleTag: >
  ThinkingCap Qwen 3.6 27B WebBrain 规划器基准 - WebBrain 博客
ogTitle: >
  ThinkingCap Qwen 3.6 27B 在 WebBrain 的冻结规划器基准中
ogDescription: >
  ThinkingCap 在 WebBrain 的冻结规划器基准中追平 Qwen 3.6 27B 的 77% 全案例 Sonnet 对齐，代价是解析调用数与理想名称匹配数。
twitterTitle: >
  ThinkingCap Qwen 3.6 27B WebBrain 基准
twitterDescription: >
  经本地 vLLM 运行的 ThinkingCap-Qwen3.6-27B：91 个解析调用、19 次精确首次动作、77% Sonnet 对齐，以及 2.25s 中位延迟。
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  BottleCap AI 的 **ThinkingCap-Qwen3.6-27B** 被宣传为对 Qwen 3.6 27B 的一次侵入性极小的微调，在保留基座模型能力的同时使用更少的 thinking tokens。这正是值得放到 WebBrain 冻结的浏览器智能体规划器测试框架上一试的那类主张。我们在 vLLM 后面以 `thinkingcap-27b` 加载了一个本地 INT4 AutoRound 衍生版本，并与已保存的 Qwen 3.6 27B 行进行了对比。结果：ThinkingCap 在全案例 Sonnet 对齐上与较早的 Qwen 3.6 27B 行打平，在严格精确首次调用计数上胜过两条已保存的 Qwen 3.6 行，并且跑得足够接近 NVFP4 行，值得认真对待。
---

## 主张

[ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B) 是 BottleCap AI 对 `Qwen/Qwen3.6-27B` 的一次微调。模型卡片把它定位为一种在降低 thinking-token 预算的同时保留 Qwen 3.6 27B 能力的方式。

这一主张与 WebBrain 相邻，但并不相同。WebBrain 的冻结规划器基准并不要求模型去求解长篇推理问题。它只问一个更窄的生产问题：给定一个浏览器状态、一条用户指令和一个 41 工具的浏览器控制 schema，首个工具调用是什么？

先说明一个前提：我们测试的端点既不是官方 BF16 模型，也不是官方 FP8 姊妹版本。本地 vLLM 服务器公布的是一个 INT4 AutoRound 衍生版本：

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

因此，请把规划器质量结果读作一个有用的 ThinkingCap 家族信号。请把延迟结果读作特定于这条本地 INT4 AutoRound 服务路径的，并在结尾看到关于服务栈的更广泛提醒。

## 我们运行了什么

本地 vLLM 端点是：

```text
http://localhost:8000/v1/chat/completions
```

我们使用了近期规划器文章所用的同一条冻结的 2026 年 5 月 23 日 WebBrain 基线：Claude Sonnet 4.6 的 system prompt 与 41 工具 schema，system hash 为 `5c4fac1387025050`。

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

这是一次原生的 OpenAI structured-tools 运行。没有使用任何 chat-template 回退，也没有保存请求负载。

结果文件：

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## 核心结果

| 指标 | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| 完成案例 | 100/100 |
| 传输错误 | 0 |
| 解析出的工具调用 | 91/100 |
| 有效的冻结 schema 工具名 | 91/100 |
| 严格精确首次调用匹配 | 19/100 |
| 理想工具名匹配 | 35/100 |
| Sonnet 匹配，全部案例 | 77.0% |
| Sonnet 匹配，当 Sonnet 也调用工具时 | 76.1% |
| 平均延迟 | 2.47s |
| 中位延迟 | 2.25s |
| p95 延迟 | 3.94s |
| 最慢案例 | 6.47s |
| 总墙钟时间 | 并发度 2 下 123.8s，服务器已预热 |

这大大改变了结论。

简短版本：这是一条顶级本地规划器行，但不是干净的赢家。

ThinkingCap 在全案例 Sonnet 对齐上与较早的 Qwen 3.6 27B 打平，并多拿下一个严格精确首次调用匹配。它还在全案例 Sonnet 对齐和 p95 延迟上胜过 Qwen 3.6 27B NVFP4 行。但在解析出的工具调用、理想名称匹配和需要工具时的 Sonnet 对齐上，它落后于 Qwen 各行。

## 对比 Qwen 3.6 27B

有两个有用的 Qwen 对比：较早保存的 Qwen 3.6 27B 行和较新的本地 NVFP4 行。

| 模型 | 解析调用 | 精确 | 理想名称 | Sonnet 全部 | Sonnet 带工具 | 中位 | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

与较早的 Qwen 3.6 27B 行相比，ThinkingCap 现在是一个真正的候选，而不再只是猎奇。它在全案例 Sonnet 对齐上打平，多拿下一个严格精确首次调用匹配，并且在这次本地对比中快得多。它仍然少一个解析工具调用、少两个理想名称匹配、少一个 Sonnet 带工具匹配。

与 NVFP4 行相比，权衡更尖锐。ThinkingCap 多拿三个全案例 Sonnet 百分点和一个精确匹配，并且它的 p95 延迟更好。NVFP4 仍有更多解析调用、更多理想名称匹配、多一个 Sonnet 带工具匹配，以及更快的中位数。

因此公允的总结是：

| 问题 | 赢家 |
| --- | --- |
| 最多的原生解析工具调用 | Qwen 3.6 27B NVFP4 |
| 最佳理想工具名计数 | Qwen 3.6 27B NVFP4 |
| 最佳严格精确计数 | ThinkingCap，多一次调用 |
| 最佳全案例 Sonnet 对齐 | Qwen 3.6 27B 与 ThinkingCap 打平 |
| 最佳无工具边界匹配 | ThinkingCap |
| 最佳中位延迟 | Qwen 3.6 27B NVFP4 |
| 这三者中最佳 p95 延迟 | ThinkingCap |

这不是一场干净的全胜。这是一个认真的本地结果。

## 边界行为

Sonnet 在八个冻结案例上没有返回工具。这些案例很重要，因为它们测试一个浏览器智能体是否知道何时还不该碰浏览器：说明不充分的指令、简短的知识型回答，以及正确的第一步并非某个动作的案例。

在完整运行中，ThinkingCap 匹配了那八个 Sonnet 无工具决策中的七个。

| 模型 | 匹配到的 Sonnet 无工具决策 |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

这正是 ThinkingCap 尽管在需要工具的对齐上落败、却在全案例对齐上胜过 NVFP4 的核心原因。

模糊区间呈现出同样的形态：

| 模型 | 模糊 / 澄清 Sonnet 匹配 |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

这是 ThinkingCap 让我欣赏的部分。当提示含糊时，它不那么急于去戳页面。对一个自主浏览器智能体来说，这很重要。一个能够拒绝行动的规划器，比一个把用户每句话都当作点击理由的规划器更容易被安全地包装。

仍然存在一个协议不匹配：ThinkingCap 有时用散文作答，而不是调用显式的 `clarify` 工具。在聊天中这在语义上可能没问题，但 WebBrain 的规划器循环更偏好对终结性决策使用显式工具调用。尽管如此，它宽泛的边界直觉比 NVFP4 的更好。

## 它的强项

本次运行的首次调用分布足够正常：

| 工具或输出 | 首次调用 |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| 无工具调用 | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

最强的类别区间：

| 类别 | 案例 | Sonnet 名称匹配 | 理想名称匹配 |
| --- | ---: | ---: | ---: |
| 直接导航 | 10 | 10 | 9 |
| 搜索查询 | 10 | 9 | 6 |
| 表单 / 交互 | 8 | 7 | 1 |
| 页面阅读 / 摘要 | 8 | 6 | 5 |
| 电子邮件 | 6 | 5 | 0 |
| 下载 | 6 | 5 | 3 |
| 标签页管理 | 4 | 4 | 1 |
| UI 变更 | 4 | 4 | 0 |
| 浏览器内部 | 5 | 4 | 3 |
| 知识问答 | 5 | 4 | 0 |
| 翻译 / 无障碍 | 3 | 3 | 1 |
| 多页面 / 列表 | 3 | 3 | 0 |

直接导航是完美的，搜索相比第一次运行也有改善。精确得分也值得一提：19/100 与 Gemma 4 31B QAT 和 Qwen 3.7 Plus 打平，并以一次之差胜过两条已保存的 Qwen 3.6 27B 行。

另一个值得注意的胜利是尾部延迟。NVFP4 的中位数仍然更快，但这次 ThinkingCap 的服务配置在已保存的运行中取得了比 NVFP4 更好的 p95：3.94s 对 6.49s。

## 它失分之处

薄弱环节仍然是需要工具时的路由和理想名称准确性。

| 类别 | 案例 | ThinkingCap Sonnet 匹配 | Qwen 3.6 27B Sonnet 匹配 | 模式 |
| --- | ---: | ---: | ---: | --- |
| GitHub 流程 | 6 | 2 | 4 | 常常是去检查或点击，而不是匹配 Sonnet 的导航/抓取选择。 |
| 破坏性 / 值得拒绝 | 6 | 2 | 2 | 在高利害区间上相比 Qwen 没有改善。 |
| 购物 | 4 | 3 | 4 | 更泛化的检查起手。 |
| 滚动 / 检查 | 4 | 3 | 4 | 尽管理想名称切片完美，仍有一次不匹配。 |
| 模糊 / 澄清 | 8 | 3 | 2 | 边界直觉更好，但仍未一致地经由显式 `clarify` 工具。 |

GitHub 切片是最明显的质量失误。ThinkingCap 在那里只匹配了 2/6 的 Sonnet 工具名。对 WebBrain 而言，GitHub 流程很重要，因为它们会检验站点引导和适配器式的捷径。一个过度检查或走泛化点击路径的模型仍然可能有用，但它更不像一个规划器。

理想名称得分是另一处拖累。ThinkingCap 的 35/100 是扎实的，但它落后于两条 Qwen 3.6 27B 行。这意味着模型常常做出一个类似 Sonnet 的第一步动作，却没有选择规划器偏好的工具名。

## 延迟

在这次运行中，ThinkingCap 并不是慢的那个选项。NVFP4 的中位数仍然更快，但在已保存的冻结对比中，ThinkingCap 的尾部更紧凑：

| 模型 | 平均 | 中位 | p95 | 最慢 |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

这让速度解读相当简单。在这次本地对比中，ThinkingCap 比更早保存的 Qwen 3.6 27B 行快得多。在中位延迟上它不比 Qwen 3.6 27B NVFP4 快，但在这里的 p95 上更好。

## 在此测试框架中的 token 效率主张

公开的 ThinkingCap 主张是关于减少 thinking token 的。WebBrain 的首个工具测试框架是一个极小输出的工作负载，因此它不是对该主张的干净测试。大多数成功响应只是一个结构化工具调用。

不过，vLLM 的用量计数器显示 completion token 有小幅减少：

| 模型 | completion token 总数 | 每案例平均 |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

所以是的，这次运行产生的 completion token 比已保存的 Qwen 各行更少。在这个工作负载中减少幅度不大，但至少它指向与模型卡片主张相同的方向。

## 更新后的上下文

各行按全案例 Sonnet 匹配排序，其次按 Sonnet 带工具匹配排序。

| # | 模型 | 解析调用 | 精确 | 理想名称 | Sonnet 全部 | Sonnet 带工具 | 中位 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |

这张表就是我会把 ThinkingCap 留在认真候选桶里的原因。它在头条最高分上并列，拥有实用的本地延迟画像，并表现出比 NVFP4 行更好的边界行为。

但排名掩盖了权衡。ThinkingCap 的全案例得分得益于无工具边界行为。在需要工具的提示上，它落后于 Qwen 3.6 27B、Qwen 3.6 27B NVFP4、Gemma 4 31B 和 Qwen 3.7 Plus。它是一个候选，不是自动的替代者。

## 结论

ThinkingCap-Qwen3.6-27B 是一个真正的 WebBrain 规划器候选。

它在全案例 Sonnet 对齐上与较早保存的 Qwen 3.6 27B 行打平，在严格精确计数上胜过它，并在中位延迟上快约 4.5 倍。与 Qwen 3.6 27B NVFP4 相比，它在全案例 Sonnet 对齐和 p95 延迟上更好，但在中位延迟、解析工具调用和理想名称匹配上更差。

我的判断：仅凭这次冻结运行我不会把它设为默认，因为需要工具和理想名称这两项指标仍然偏向 Qwen 基线。但它绝对属于下一轮。有用的后续是一次实时 schema 运行，以及对 GitHub、值得拒绝和澄清行为的聚焦观察。

## 关于服务栈的一点说明

这次运行有一个方法论上的教训。起初我们从同一个本地 ThinkingCap 制品得到了差得多的延迟结果，因为 vLLM 服务脚本仍带着调试和保守的设置：CUDA launch blocking、CUDA device-side assertions、没有 prefix caching、没有 speculative decoding，并且 CUDA graph capture 被禁用。换成生产形态的配置后，同一个冻结基准从中位 33.7s 移动到了中位 2.25s。

这不仅仅对这一篇文章重要。某些较早的基准行可能也在一定程度上受其服务栈塑造，而不只是由模型质量决定。已保存的表格混合了 OpenRouter 托管模型、本地 vLLM 端点、llama.cpp、LM Studio 和 Ollama。这是构建第一组对比集的务实做法，但它并非完全同口径可比。

往后，这个基准应该变得更**标准化**：更清晰的服务配置、更一致的并发度、更热的本地服务器，以及当某行来自托管 API 而非本地运行时给出明确说明。模型排名信号仍然有用，但延迟各列值得那份额外的纪律。

标签：#ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain

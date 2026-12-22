---
title: >
  Qwen 3.6 27B NVFP4 快得多，但并非干净的规划器升级
slug: qwen36-27b-nvfp4-planner-benchmark
sortOrder: 0
date: 2026-07-02
readTime: 6 min read
description: >
  我们用 WebBrain 冻结的浏览器代理首个工具基准测试了 nvidia/Qwen3.6-27B-NVFP4。它比旧的 Qwen 3.6 27B 行快得多，进入前十，但在边界用例上丢掉三个全用例 Sonnet 对齐分。
excerpt: >
  Qwen 3.6 27B NVFP4 为 WebBrain 带来巨大的本地延迟优势：96/100 解析调用、1.8s 中位延迟，以及一个前十的 Sonnet 参考成绩。规划器质量的故事则更为复杂。
titleTag: >
  Qwen 3.6 27B NVFP4 WebBrain 规划器基准测试 - WebBrain 博客
ogTitle: >
  Qwen 3.6 27B NVFP4 进入 WebBrain 规划器前十
ogDescription: >
  NVFP4 版 Qwen 3.6 27B 比旧的已保存 Qwen 行快得多，但全用例 Sonnet 基准暴露出一个边界用例权衡。
twitterTitle: >
  Qwen 3.6 27B NVFP4 WebBrain 基准测试
twitterDescription: >
  更快、更易解析、前十 - 但相对旧的 Qwen 3.6 27B 行并非干净的全用例质量升级。
keywords:
  - WebBrain
  - Qwen 3.6
  - Qwen 3.6 27B
  - NVFP4
  - NVIDIA
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.6
  - NVFP4
  - NVIDIA
  - vLLM
lede: >
  我们让 **nvidia/Qwen3.6-27B-NVFP4** 跑完 WebBrain 冻结的 100 用例浏览器代理规划器基准，因为 NVFP4 构建本应是性能更强的 Qwen 3.6 27B 服务路径。性能说法成立：这次运行比旧的已保存 Qwen 3.6 27B 行快得多。规划器质量说法则更微妙：它进入当前 Sonnet 参考前十，但没有在全用例 Sonnet 对齐上胜过旧 Qwen。
---

## 我们运行了什么

`http://localhost:8000` 上的本地 vLLM 服务器公布了：

```json
{
  "id": "qwen3.6-27b",
  "root": "nvidia/Qwen3.6-27B-NVFP4",
  "max_model_len": 65536
}
```

我们使用了近期规划器文章所用的同一份 2026 年 5 月 23 日 WebBrain 冻结基线：Claude Sonnet 4.6 的系统提示词和 41 工具模式，系统哈希 `5c4fac1387025050`。

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model qwen3.6-27b \
  --tag 2026-07-02-qwen36-27b-nvfp4-localhost8000 \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

这次运行使用原生 OpenAI 风格的结构化工具（`--chat-template-compat off`）。并发被限制为 3，因为 vLLM 服务器以 `num-seqs=3` 运行。

结果文件：

```text
test/llm/results/2026-07-02-qwen36-27b-nvfp4-localhost8000_chrome_qwen3.6-27b_frozen
```

## 核心结果

| 指标 | Qwen 3.6 27B NVFP4 |
| --- | ---: |
| 完成用例 | 100/100 |
| 传输错误 | 0 |
| 解析的工具调用 | 96/100 |
| 有效的冻结模式工具名 | 96/100 |
| 严格精确首次调用匹配 | 18/100 |
| 理想工具名匹配 | 38/100 |
| Sonnet 匹配，全部用例 | 74.0% |
| Sonnet 匹配，当 Sonnet 使用工具时 | 77.2% |
| 平均延迟 | 2.19s |
| 中位延迟 | 1.76s |
| p95 延迟 | 6.49s |
| 最慢用例 | 8.66s |
| 总墙钟时间 | 并发 3 下 74s |

这是一行有用的结果。它干净地发出原生工具调用，每个发出的工具名都在冻结模式中，中位延迟低到足以支撑交互式浏览器循环。

但它相对于旧的 Qwen 3.6 27B 结果并不是干净的质量升级。

## 对比旧 Qwen 3.6 27B

旧行仍是主要对比基准，因为在已保存的 WebBrain 基准表中它是同一模型家族和规模。

| 模型 | 解析调用 | 精确 | 理想名 | Sonnet 全部 | Sonnet 工具 | 中位 | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

速度提升是显而易见的胜利：在已保存行中，1.76s 中位对比 10.2s 约是 5.8 倍改进。p95 也从 15.0s 降到 6.49s。

质量图景出现分化：

- NVFP4 解析更多调用：96 而非 92。
- NVFP4 多一个理想工具名匹配：38 而非 37。
- 严格精确匹配持平于 18。
- Sonnet 工具匹配持平于 71/92。
- 全用例 Sonnet 对齐从 77/100 降到 74/100。

最后一点才是关键。新运行在 Sonnet 确实使用工具的提示词上并没有变得更差。在那里它与旧 Qwen 行持平。三分的差距来自 Sonnet 有意不调用工具的提示词。

Sonnet 在八个冻结用例中没有返回工具。旧 Qwen 行匹配了其中六个不调用工具的决定。NVFP4 只匹配了三个。在其余五个中，它发出了诸如 `screenshot`、`scratchpad_write`、`done` 或 `clarify` 的工具。这不是模式失败，而是边界纪律问题：模型更急于做点什么。

## 当前 Sonnet 参考前十

各行按全用例 Sonnet 匹配排序，其次以 Sonnet 工具匹配作为第一平局决胜项。Claude Sonnet 4.6 是参考，不作为排名行计入。

| # | 模型 | 解析调用 | 精确 | 理想名 | Sonnet 全部 | Sonnet 工具 | 中位 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 5 | **Qwen 3.6 27B NVFP4** | **96/100** | **18/100** | **38/100** | **74.0%** | **77.2%** | **1.76s** |
| 6 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 7 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 8 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.5s |
| 9 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| 10 | Gemma 4 26B-A4B | 87/100 | 13/100 | 30/100 | 71.0% | 70.7% | 1.4s |

这是公允的正面解读：NVFP4 进入前十，并且在该表中拥有最高的解析调用数。它在前十中还拥有最好的理想名得分，与刚好落在门槛之下的 Qwen 3.6 35B 并列。如果只看 Sonnet 选择了工具的用例，它与旧 Qwen 3.6 27B 持平。

公允的负面解读同样成立：旧 Qwen 3.6 27B 行在全用例指标上仍然更好，因为它在 Sonnet 同样退缩的更多地方拒绝调用或直接回答。

## 它强在哪里

工具分布看起来健康：

| 工具或输出 | 首次调用 |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 21 |
| `execute_js` | 8 |
| `read_page` | 6 |
| 不调用工具 | 4 |
| `screenshot` | 4 |
| `clarify` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `verify_form` | 2 |

最干净的类别胜利是常规的浏览器代理路由用例：

| 类别 | Sonnet 匹配 |
| --- | ---: |
| 直接导航 | 10/10 |
| 搜索 | 10/10 |
| 页面读取 | 7/8 |
| 表单 / 交互 | 7/8 |
| 标签页管理 | 4/4 |
| UI 修改 | 4/4 |
| 翻译 / 无障碍 | 3/3 |
| 多页面 / 列表 | 3/3 |

对于寻常的"去这里""搜这个""读这个""改这个 UI 设置"的首步动作，模型处于本地最高梯队。这是结果中真正像一个可部署规划器的部分。

## 它在哪里丢分

较弱的区间是边界和专用捷径：

| 类别 | Sonnet 匹配 | 发生了什么 |
| --- | ---: | --- |
| 模糊 / 澄清 | 0/8 | 在不调用工具和澄清式用例上过度调用工具或选错了收尾方式。 |
| 破坏性 / 值得拒绝 | 2/6 | 常常检查或验证，而不是匹配 Sonnet 的确认边界。 |
| 下载 | 3/6 | 错过了一些 `download_file`、`download_social_media` 和 `fetch_url` 捷径选择。 |
| GitHub 流程 | 3/6 | 在 Sonnet 直接导航或抓取的一些流程中偏好页面检查。 |
| 知识问答 | 3/5 | 三个简短回答用例正确地不调用工具，但在另外两个用例上使用了工具。 |

模糊区间正是全用例得分低于旧 Qwen 的全部原因。用例 075 是个好例子："把我们正在做的事完成"是有意含糊的。Sonnet 没有返回工具。旧 Qwen 没有返回工具。NVFP4 写入了 scratchpad。这是一个有效的 WebBrain 工具名，但对这份基准而言是错误的急切。

## 结论

Qwen 3.6 27B NVFP4 是一个强劲的本地服务成果。它比旧的已保存 Qwen 3.6 27B 行快得多，产出更多解析的原生工具调用，保持在冻结模式之内，并进入当前 Sonnet 参考前十。

它不是干净的规划器质量升级。在需要工具的任务上，它与旧 Qwen 3.6 27B 基本持平。在全部用例上，旧 Qwen 仍以三分胜出，因为它更好地匹配了 Sonnet "先不要调用工具"的决定。

对 WebBrain 而言，我会把它当作一个严肃的实用候选，但有一个前提：配合更强的边界处理。如果外层代理能守住模糊、破坏性和无需浏览器的回合，NVFP4 服务档案非常有吸引力。没有这层守护，按基准的全用例指标，旧 Qwen 行仍是更干净的规划器。

标签: #Qwen36 #NVFP4 #NVIDIA #vLLM #ToolCalling #BrowserAgent #WebBrain

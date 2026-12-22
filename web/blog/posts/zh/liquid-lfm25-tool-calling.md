---
title: >
  浏览器工具调用上的 Liquid LFM 2.5-8B-A1B：新的端侧 MoE 处在什么位置
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  我们把 Liquid AI 的 LFM 2.5-8B-A1B（总 8.3B / 激活 1.5B 的 MoE）加入了浏览器智能体工具调用基准。面对 Claude Sonnet 4.6，它胜过两个小 Qwen，但输给 Gemma 4-E2B。另外：一个工具模式漂移 bug 改变了我们对所有结果的评分方式，以及为什么许可证的不对称（LFM 的 1000 万美元营收悬崖 vs Gemma 4 的朴素 Apache 2.0）让蒸馏决策倾向于 Gemma。
excerpt: >
  Liquid AI 刚刚发布的 LFM 2.5-8B-A1B（总 8.3B / 激活 1.5B 的稀疏 MoE）加入了我们的浏览器智能体基准。面对 Claude Sonnet 4.6，它胜过两个小 Qwen，并且逼近 Gemma 4-E2B —— 但在小模型蒸馏这个位置上，朴素的 Apache 2.0 仍然胜过 LFM 那张带 1000 万美元营收悬崖的许可证。另外：我们抓到的一个工具模式漂移 bug，以及我们发布的冻结修复。
titleTag: >
  浏览器工具调用上的 Liquid LFM 2.5-8B-A1B：一个端侧 MoE 遇上 WebBrain - WebBrain 博客
ogTitle: >
  浏览器工具调用上的 Liquid LFM 2.5-8B-A1B：它处在什么位置
ogDescription: >
  Liquid AI 的 8B/1.5B 激活端侧 MoE 进入我们的浏览器智能体基准 —— 以及它暴露出的方法论 bug。
twitterTitle: >
  浏览器工具调用上的 Liquid LFM 2.5-8B-A1B：它处在什么位置
twitterDescription: >
  一个端侧 8B/1.5B 激活 MoE 对阵 Sonnet 4.6。另外：一个工具模式漂移 bug，它会追溯性地改变我们未来所有基准的评分方式。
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
  我们把 Liquid AI 的 **LFM 2.5-8B-A1B** —— 他们刚发布的端侧稀疏 Mixture-of-Experts 模型 —— 加入了浏览器智能体工具调用基准。面对 Claude Sonnet 4.6，它胜过两个小 Qwen（0.8B 和 2B），并逼近 Gemma 4-E2B，尽管每个 token 只激活 1.5B 参数。同一次运行还暴露了一个方法论 bug，它会追溯性地改变我们未来所有基准的评分方式：当 WebBrain 的工具模式在多次运行之间漂移时，“对阵 Sonnet”的分数就不公平了。我们通过冻结模式修复了它。
---

## 什么是 LFM 2.5-8B-A1B？

Liquid AI 于 2026 年 5 月 28 日发布了 [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b) —— 就在这项基准测试的几天前。它是一个为端侧部署打造的混合稀疏 MoE：**总 8.3B 参数，每 token 激活 1.5B**（名字里的 “A1B” 表示大约 1B 激活参数）。架构把 Liquid 的 LFM2 主干（24 层：18 个门控短卷积 “LIV” 模块和 6 个分组查询注意力模块）与从第 3 层开始的逐层稀疏 MoE FFN 配对 —— 每层 32 个专家，通过归一化 sigmoid 门控做 top-4 路由。上下文窗口为 131,072 个 token。预训练：38T token，外加大规模 RL 后训练，明确以指令遵循、工具使用、数学和知识推理为目标。

这家实验室脱胎于 MIT 的液态神经网络研究，整个 LFM 系列围绕端侧效率构建 —— 手机、笔记本、NPU —— 而不是追逐前沿规模的精度。8B-A1B 变体也明确是一个*推理*模型：在给出最终答案之前会产出显式的思维链。这个细节对模型在浏览器任务上的行为很关键。开放权重在 [Hugging Face](https://huggingface.co/LiquidAI) 上。我们通过 Ollama 包 `maternion/lfm2.5` 在 `localhost:11434` 上测试 —— 与我们其余基准相同的测试框架。

引起我们注意的一点：Liquid AI 声称 2.5 系列在 IFEval 和 IFBench 上领先同级小模型，并把工具使用作为首要的 RL 训练目标加以强调。浏览器工具调用是更严苛的考验 —— 模型必须从庞大的模式里选对工具并传入合法参数。我们想看看，当模式换成真实的 WebBrain 工具时，这个工具使用训练的说法还站不站得住。

## 我们抓到的 bug（以及我们改了什么）

第一次 LFM 2.5 运行看起来糟透了 —— 与 Sonnet 的匹配率 34%，在 14 个模型里垫底。我们正准备这样写下来，却发现了一件可疑的事：LFM 2.5 看到的系统提示词和工具列表，并不是一周前 Sonnet 看到的那一套。

WebBrain 的工具模式位于 `src/chrome/src/agent/tools.js`，并在版本之间不断演化。在 5 月 23 日的基线运行（由 Sonnet 定义）和 5 月 30 日的 LFM 运行之间，有两个工具被移除（`execute_js`、`download_file`），三个被新增（`drag_drop`、`hover`、`wait_for_stable`）。系统提示词也变了。于是 Sonnet 的 100 次选择里有 8 次用的是 LFM 2.5 根本没有权限访问的工具。拿不同的模式去评“与 Sonnet 的匹配度”是无效的。

我们通过给基准运行器加入**冻结基线**模式修复了这个问题：把 Sonnet 那次运行的系统提示词和工具数组快照下来，在每次对比中原样重放。运行器现在接受 `--freeze freeze/baseline-2026-05-23.json` 并锁定模式。在冻结基线下重跑 LFM 2.5：

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>冻结不是表面功夫。</strong>加入它把 LFM 2.5 与 Sonnet 的匹配率从 <strong>34% → 40%</strong> 提了上来。仅仅是给模型和参照相同的工具列表与系统提示词，就找回了六个百分点。这正是我们此前所犯方法论误差的量级，而且它同样会被固化进未来的每一次对比。从此以后我们发布的每一项基准都使用冻结基线。
</div>

## LFM 2.5 的对比表现

在冻结基线下，LFM 2.5 与 Sonnet 的匹配率为 40%，在更严格的“Sonnet 选择了工具时的匹配”指标上为 38%（该指标排除了 Sonnet 未返回工具的 8 个案例），工具调用率为 83%。它在排行榜上的位置如下：

| # | 模型 | 对阵 Sonnet 匹配率 | 匹配（仅工具） | 工具调用率 | 类别 |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">参照</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B 稠密 |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B 稠密 |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B-激活 |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B-激活 |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B 稠密 |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B 有效 |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B 有效 |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B-激活 |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">新</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B-激活** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B 稠密 |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B 稠密 |

## 正确的对比方式：按激活 / 有效算力

原始排名（14 个中的第 12）具有误导性，因为“总参数量”这一列在这些模型之间含义差别很大。LFM 2.5-8B-A1B 存有 8.3B 权重，但每 token 只有 1.5B 被激活。Gemma 4 E 系列使用 MatFormer + 逐层嵌入，因此尽管存储规模更大，“2.3B 有效”确实就是运行时成本。Qwen 3.5 的小模型是纯粹的稠密模型。诚实的比较应按*推理时的激活或有效参数量*：

| 模型 | 激活 / 有效 | 存储 | 对阵 Sonnet 匹配率 | 工具调用率 |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B 有效 | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B（稠密） | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B 激活 | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B（稠密） | 0.8B | 0.8B | 37.0% | 90% |

在 1–2.5B 激活参数这一档里，Gemma 4-E2B 以 63% 依然是毫无争议的浏览器智能体冠军 —— 这个重量级里没有任何模型接近它。LFM 2.5 在其中排名第二，为 40%，用相当的激活算力把两个小 Qwen 甩开 3–4 个百分点。值得注意：LFM 2.5 在这一组里*存储*占用最大（fp16 下 8.3 GB 权重，int4 下约 4.6 GB），所以它运行时小，但磁盘上不小 —— 这就是 MoE 的取舍。

Liquid AI 关于 2.5 系列针对工具使用做了调优的说法，数据部分支持。83% 的工具调用率介于“自信调用工具但选错”的小 Qwen（89–90%）与 Sonnet 更克制的 92% 之间。模型学会了以合适的频率*伸手去用*工具。它的短板在工具*选择* —— 为具体的驱动 DOM 的任务挑对工具。我们怀疑这部分源于纯推理训练：一个思维链优先的模型会在行动前反复斟酌而消耗 token，在单轮基准上这可能看起来像“没有调用工具”，哪怕在第二轮里它原本的决策会是正确的。

## LFM 2.5 在哪些地方与 Sonnet 不一致

看逐任务的拆解，分歧是系统性的，不是随机的。相比 Sonnet，LFM 2.5 有清晰的工具偏好偏差：

- **少用 `get_accessibility_tree`：** 选择 18 次，而 Sonnet 是 32 次。无障碍树是“行动前先看页面结构”的标准工具，Sonnet 对它的使用多于其他任何工具。
- **少用 `navigate`：** 14 次对 Sonnet 的 23 次。LFM 2.5 有时会走 `new_tab` 或 `research_url`，而 Sonnet 只是直接在当前标签页导航。
- **多用 `read_page` 和 `research_url`：** 13 + 9 对 Sonnet 的 5 + 0。在这 100 个案例里 Sonnet 从不选 `research_url`。LFM 2.5 把内容读取工具当作默认响应。
- **更多返回无工具：** LFM 2.5 只输出文本的情况有 17 例，Sonnet 为 8 例。其中十三例与 Sonnet 选择了真实工具的情况重叠。

这读起来不像“模型无法就浏览器动作进行推理”，更像“模型对先做什么有一套不同的理论”。它的直觉是先读取内容再对其行动；Sonnet 的直觉是先检查页面结构。两者都是自洽的策略，只是不同。

## LFM 2.5 在 WebBrain 中的位置

每 token 激活 1.5B 参数，让 LFM 2.5-8B-A1B 在端侧推理中占据一个有用的生态位：运行时成本与 Gemma 4-E2B（2.3B 有效）相当，开放权重，从第一天起就为笔记本和 NPU 设计，并针对工具使用调优。我们[此前写过](/blog/llm-tool-calling-benchmark)，希望在接下来的 WebBrain 版本里通过 WebGPU 提供浏览器内推理，而这条路径上的模型选择问题，与“在强力 GPU 上最好的模型”这个问题有本质不同。你要的是*每 token 算力*保持低位、能装进浏览器可用内存预算、并在用户机器负载很高时优雅降级的东西。从这个视角看，一次只激活 1.5B 的 MoE 正是你想要的架构 —— 支付一次性的权重加载成本，然后以低成本运行。

就今天浏览器任务上的纯工具路由而言，Gemma 4-E2B 以 63% 仍是小模型首选。LFM 2.5 在其算力类别中以 40% 位居次席，而且模型非常新 —— 这是我们对它的首次 WebBrain 测量。Liquid AI 对端侧部署的专注也意味着推理这条线（量化、移动 NPU 路径、确定性延迟）在他们那里比在面向云端规模服务的实验室那里更被认真对待。这对我们的用例很重要。

接下来我们会尝试两件具体的事：(1) 调整 WebBrain 的系统提示词，把工具选择推向“先检查”而不是“先读取” —— 仅此一项改动就可能在不重新训练任何东西的情况下找回几分；(2) 用多轮智能体循环代替单轮评分重跑，因为一个 CoT 推理模型很可能被“首次工具调用”的评估低估了。

## 结论：蒸馏仍然选 Gemma 4-E2B

对任何要选一个小模型来*在其之上构建*的人 —— 蒸馏、微调、放进扩展或应用里发布 —— 眼下的选择并不接近。Gemma 4-E2B 是更好的选择，而且不只是因为浏览器工具调用上 23 个百分点的差距（对阵 Sonnet 的 63% 对 40%）。

许可证同样重要。Gemma 4 以[朴素的 Apache 2.0](https://ai.google.dev/gemma/terms) 发布 —— 相比此前各代 Gemma 携带的自定义受限许可证，这是真正的改变。没有营收门槛，没有使用附加条件，没有义务回头重新谈判。你可以微调 Gemma 4，商业性地再分发派生模型，甚至无需询问任何人就能与 Google 自己的产品竞争。

LFM 2.5 以 [LFM Open License v1.0](https://www.liquid.ai/lfm-license) 发布，它源自 Apache-2.0 但增加了一条后果重大的条款：商业使用免费 *仅当你的年营收低于 1000 万美元*。越过门槛，商业授权即终止 —— 你必须联系 `sales@liquid.ai` 获取付费许可。从 Liquid 的角度这完全合理。他们没有 Google 那种把研究当作亏损引流品的预算，而 1000 万美元这条底线经过了校准：让爱好者、研究者和尚无营收的初创公司免费使用模型，同时把企业端长尾变现。对一家年轻实验室来说这是合理的商业模式。

但如果你是一家初创公司或一个开源项目，正在决定要把哪个模型蒸馏到自己的硬件目标上，那道 1000 万美元的悬崖是一个值得提前考虑的“未来的自己”的问题。如果你的项目成功了，并在三年后越过门槛，你就会处于要么中途重新谈判、要么把整个技术栈重写到另一个基座上的境地。Gemma 4 完全没有这类风险 —— 你开始时的许可证就是你一直保有的许可证。

所以：LFM 2.5 是一家值得关注的实验室做出的有意思的端侧架构，随着这条产品线演进我们会重新测试。至于 WebBrain 今天的小模型位置，我们继续用 Gemma 4-E2B。

## 可复现性

冻结基线（来自 Sonnet 5 月 23 日运行的系统提示词 + 工具数组，41 个工具，系统哈希 `5c4fac1387025050`）以及运行器补丁都在仓库里。要在你自己的 Ollama 实例上复现这个 LFM 2.5 结果：

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

你应该看到类似这样的横幅：

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

如果没看到那条横幅，说明这次运行用的是实时的（会漂移的）模式，数字就不可比。

全部数据与交互式浏览器：

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — 电子表格与逐任务的 HTML 矩阵
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — 运行器所锁定的快照

标签：#LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI

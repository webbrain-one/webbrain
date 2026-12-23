---
title: >
  Nanbeige 4.2 3B 以小博大表现超预期，但 Qwen 3.5 9B 仍在我们冻结的规划器测试中胜出
slug: nanbeige-42-3b-bf16-planner-benchmark
sortOrder: -110
date: 2026-07-22
readTime: 8 min read
description: >
  我们在 RTX 5090 上以 BF16 测试了 Nanbeige4.2-3B。它的官方智能体基准超过了 Qwen 3.5 9B 和 Gemma 4 12B，但 WebBrain 的冻结浏览器规划器回放并未复现这一领先。
excerpt: >
  Nanbeige 4.2 3B 产生了 90 个可解析调用，达到 67% 的 Sonnet 对齐率，并给出了 1.49s 的单请求中位数。对于总计 4B 参数而言这令人印象深刻，但在我们的首动作测试中低于 Qwen 3.5 9B 和 Gemma 4 E4B。
titleTag: >
  Nanbeige 4.2 3B BF16 WebBrain 规划器基准测试 - WebBrain 博客
ogTitle: >
  Nanbeige 4.2 3B 对小模型而言很强，但在这里不敌 Qwen 3.5 9B
ogDescription: >
  这款总计 4B / 非嵌入 3B 的新模型声称胜过 Qwen 3.5 9B 和 Gemma 4 12B。我们的冻结浏览器智能体测试发现了一个更小但仍然有用的结果。
twitterTitle: >
  Nanbeige 4.2 3B BF16 浏览器规划器基准测试
twitterDescription: >
  90 个可解析调用、67% Sonnet 对齐、11 次精确动作，以及 1.49s 的 c=1 中位数。尺寸效率出色；在 WebBrain 中没有爆冷击败 Qwen 3.5 9B。
keywords:
  - WebBrain
  - Nanbeige
  - Nanbeige 4.2 3B
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
  - vLLM
  - BF16
  - local LLM
  - browser agent
  - tool calling
tags:
  - Nanbeige
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
lede: >
  **Nanbeige4.2-3B** 提出了我们近期所见最大胆的小模型声明之一。其官方模型卡报告，在一大长串智能体与推理基准上击败了 Qwen 3.5 9B、Gemma 4 12B 和 Gemma 4 E4B。命名略显混乱但站得住脚：它约有总计 4B 参数和非嵌入 3B 参数。我们在 RTX 5090 上加载了完整的 BF16 检查点，并运行了 WebBrain 冻结的 100 例首个工具基准。就其尺寸而言它确实能干，高度可解析，单请求使用下速度也相当合理。它没有在这里复现所声称的排序：干净的 c=1 运行达到 67% 的 Claude Sonnet 4.6 工具名对齐率，低于 70% 的 Qwen 3.5 9B 和 68% 的 Gemma 4 E4B，而严格的精确动作和理想工具得分也落后于全部三个对比模型。
---

## 为什么官方数字令人兴奋

[Nanbeige 的官方模型卡](https://huggingface.co/Nanbeige/Nanbeige4.2-3B)将 4.2-3B 描述为一个围绕 **Looped Transformer** 构建的紧凑智能体模型。该架构将隐藏状态通过复用的 transformer 层馈送，旨在不增加另一组常规参数堆栈的情况下提升有效容量。

这就是为什么同一个检查点周围同时出现 "3B" 和 "4B"：

| 尺寸定义 | Nanbeige 4.2 |
| --- | ---: |
| 总参数 | 4B |
| 非嵌入参数 | 3B |

头号对比毫不含糊。在团队的表格中，Nanbeige 4.2 3B 在大多数智能体行上击败了全部三个更大的对比模型：

| 官方基准 | Nanbeige 4.2 3B | Qwen 3.5 9B | Gemma 4 12B | Gemma 4 E4B |
| --- | ---: | ---: | ---: | ---: |
| GDPval rubrics | 74.3 | 61.9 | 68.5 | 31.5 |
| Pinch-Bench V2 | 74.7 | 68.2 | 53.8 | 33.3 |
| Claw-Gym | 65.0 | 56.1 | 40.8 | 16.4 |
| MCP-Atlas | 57.8 | 47.4 | 30.5 | 15.0 |
| SWE-Bench Verified | 63.6 | 53.1 | 44.2 | 14.0 |
| Terminal-Bench 2.0 | 44.1 | 29.2 | 21.1 | 12.4 |

正是这些结果促成了本次测试。一个总计 4B 参数的本地模型击败总计 10B 的 Qwen 和 12B 的 Gemma，将是一个重大的效率成果，尤其对个人智能体而言。

不过方法论说明很重要。Nanbeige 表示其所有评估都使用思考模式并设置 `preserve_thinking=true`。若干智能体行使用团队自己的脚手架；快速上手指南推荐 `temperature=1.0`、工具任务最多 65,536 个新 token、多轮智能体中保留思考，以及为获得最佳工具调用性能使用 `tool_call_format="xml"`。

WebBrain 的冻结回放提出的是一个不同且刻意更窄的问题：给定一条浏览器指令、相同的系统提示词和相同的 41 个工具，模型的**首个动作**是什么？

## 我们运行了什么

本地 vLLM 端点报告：

```text
model id: nanbeige4.2-3b
root: Nanbeige/Nanbeige4.2-3B
dtype: bfloat16
max model length: 32768
max sequences: 16
max batched tokens: 8192
tool parser: nanbeige
reasoning parser: nanbeige
GPU: NVIDIA GeForce RTX 5090, 32 GB
```

由于 `gpu-memory-utilization` 设置为 0.93，服务器保留了 5090 上约 30 GB 显存。这**不是**权重大小。即使 GPU 利用率为 0%，vLLM 也会为权重、KV 缓存和执行缓冲区预先分配大部分可用显存。

我们保持了历史冻结测试框架不变：

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model nanbeige4.2-3b \
  --tag 2026-07-22-nanbeige42-3b-bf16-c1 \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

这将 5 月 23 日的 Claude Sonnet 4.6 WebBrain 提示词、其 41 工具模式以及系统哈希 `5c4fac1387025050` 固定下来。它发送原生 OpenAI 风格的结构化工具，使用 Act 模式固定的 0.15 温度，并允许 4,096 个输出 token。我们没有强制 Nanbeige 的 XML 兼容格式，也没有在模板中添加 `preserve_thinking=true`。

这是对我们的历史首动作对比而言正确的配置。它并不是对 Nanbeige 自己基准配方的复现。

## 干净的单请求结果

| 指标 | Nanbeige 4.2 3B BF16, c=1 |
| --- | ---: |
| 完成的用例 | 100/100 |
| 传输错误 | 0 |
| 解析的调用 | 90/100 |
| 有效工具名 | 89/100 |
| 首次调用精确匹配 | 11/100 |
| 理想工具名匹配 | 30/100 |
| Sonnet 匹配，全部用例 | 67/100 |
| Sonnet 使用工具时的匹配 | 62/92 (67.4%) |
| 平均延迟 | 2.07s |
| 中位延迟 | 1.49s |
| p95 延迟 | 5.38s |
| 最慢用例 | 11.11s |
| 基准总耗时 | 206.7s |

运维层面的结果值得肯定。90 个调用被原生解析，只有一个使用了不存在的工具名：`scratchpad_read`。该模型在无工具的知识类用例上也处理得相当好，五个中匹配了 Sonnet 四次。

质量上的失误在于动作选择。Nanbeige **49 次**选择了 `get_accessibility_tree`。Qwen 3.5 9B 这样做了 39 次，Gemma 4 12B QAT 43 次，Gemma 4 E4B 42 次。读取页面通常是安全的第一步，但 WebBrain 的直接指令往往有更具体的动作可用。

某些类别的结果很强：

- 直接导航：10/10 Sonnet 匹配；
- 表单：8/8；
- 电子邮件：5/6；
- 购物：4/4；
- 滚动与检查：4/4。

较弱的组别解释了整体差距：

- 浏览器内部操作：1/5 Sonnet 匹配；
- GitHub：3/6；
- 下载：2/6；
- 破坏性或拒绝敏感的提示词：2/6；
- UI 变更：1/4。

面对含糊的提示词，它通常用散文写出澄清，而不是调用可用的 `clarify` 工具。这在语义上可能合理，但无法作为结构化浏览器动作被调度。

## 对比：有用，但绝非等条件对照

| 模型 | 精度 / 服务路径 | 并发 | 解析 | 精确 | 理想名 | Sonnet 全部 | Sonnet 用工具 | 中位数 | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | int4 AutoRound, vLLM | 历史 c=2 | 90 | 15% | 35% | 70% | 69.6% | 0.91s | 1.65s |
| Gemma 4 E4B | 历史 LM Studio 端点 | 历史 c=1 | 87 | 14% | 35% | 68% | 68.5% | 4.51s | 13.80s |
| **Nanbeige 4.2 3B** | **BF16, vLLM native tools** | **1** | **90** | **11%** | **30%** | **67%** | **67.4%** | **1.49s** | **5.38s** |
| Gemma 4 12B QAT | W4A16 QAT, vLLM text calls | 8 | 92 | 14% | 33% | 67% | 67.4% | 0.43s | 0.73s |

质量列使用相同的已保存用例和评分规则，因此是有用的。这张表仍然**不是受控的精度或服务对比**：

- Nanbeige 是完整的 BF16 检查点；Qwen 是 int4 AutoRound，Gemma 12B 是 W4A16 QAT 检查点。
- E4B 的历史结果记录了一个 LM Studio 端点，但检查点元数据不足以声称受控的量化对比。
- Nanbeige 和 Qwen 使用原生的结构化工具；12B QAT 运行使用旧式文本调用兼容模式。
- 并发从一到八不等，且各服务栈对同一冻结提示词的分词方式不同。
- Nanbeige 的官方配方使用不同的温度、思考保留、输出预算、工具调用格式和智能体脚手架。

因此，延迟数值不应被用作纯粹的架构排名。首动作的质量结果才是更值得关注的信号：在这个冻结的浏览器规划器分布上，Nanbeige 很接近，但没有击败 Qwen 3.5 9B 或 Gemma 4 E4B。它在 Sonnet 对齐上与 Gemma 4 12B QAT 打平，但在精确匹配上落后三次、在理想工具名上落后三个。

## 并行吞吐量是真实的，但 16 并不可靠

服务器宣称支持 16 个并发序列，因此我们还在并发 8 下运行了完整回放，并对并发 16 进行了压力测试。

| 运行 | 无传输错误的完成数 | 总耗时 | 吞吐量 | 请求延迟中位数 | 请求延迟 p95 | Sonnet 匹配 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| c=1 | 100/100 | 206.7s | 0.48 req/s | 1.49s | 5.38s | 67% |
| c=8 | 100/100 | 55.5s | 1.80 req/s | 2.90s | 11.32s | 63% |
| c=16 压力 | 94/100 | 51.6s | 未评分 | 未评分 | 未评分 | 未评分 |

八路批处理将完成的吞吐量提高了约 **3.7x**，尽管每个单独请求等待更久。十六路运行只略微改善了总耗时，并在第一批中产生了六个立即出现的 `fetch failed` 传输错误。我们将其排除在质量评分之外，而不是假装那些是模型的错误。

质量在干净的 c=1 和 c=8 运行之间也波动了四个 Sonnet 百分点。冻结测试框架使用 0.15 的温度而非零，因此一定的采样方差是预期之中的；批处理还可能改变数值执行。c=1 结果是我们的头条质量行，c=8 结果是容量测量。

## 实际短板：没有视觉

这个检查点是文本模型。与本次对比中的 Qwen 3.5 9B 和 Gemma 4 检查点不同，它无法查看截图、读取画布应用、从损坏的可访问性树中视觉恢复，或自行执行 UI OCR。

这对 WebBrain 很重要。一个紧凑的文本规划器仍然可以在可访问性树和提取的页面内容上工作，但它不是多模态本地模型的完整替代品。Nanbeige 的智能体效率令人印象深刻；它的模态覆盖更窄。

## 结论

Nanbeige 4.2 3B 并非毫无炒作，但也不是令人失望。一个总计 4B / 非嵌入 3B 的模型产生 90 个结构化调用，67% 的情况下匹配 Sonnet 的首个工具，并以 1.49 秒的中位延迟提供服务，是一个强劲的小模型结果。

更强的声明并未迁移。在 WebBrain 的冻结浏览器规划器测试中，它**没有**击败 Qwen 3.5 9B，也没有击败 Gemma 4 E4B。它在 Sonnet 对齐上与量化的 Gemma 4 12B QAT 运行打平，但在严格的理想动作得分上落败。

最公允的结论是范围，而非矛盾。Nanbeige 公布的胜利来自在其推荐的以思考为导向的脚手架下进行的长程智能体、办公、代码和推理评估。我们的测试在固定的历史提示词下隔离了一个浏览器首动作。官方结果在其环境中可能是正确的；但它们不能保证这个更小的模型会更好地路由 WebBrain 的首个工具。

对于拥有长任务且使用 Nanbeige 感知脚手架的纯文本本地助手，这个版本值得更多测试。对于 WebBrain 当前的低延迟浏览器规划器，**Qwen 3.5 9B 仍是更强的小尺寸本地默认选择**，而 Gemma 的多模态性仍是一个实际优势。

已保存结果：

```text
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c1_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c8_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c16_chrome_nanbeige4.2-3b_frozen
```

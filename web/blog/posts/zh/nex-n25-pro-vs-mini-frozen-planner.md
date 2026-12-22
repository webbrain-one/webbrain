---
title: Nex-N2.5 Pro 与 mini：低价 API 遇上冻结的 planner 测试
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: Nex-N2.5-Pro 在 WebBrain 冻结的 100 例 planner 测试中花费约 $0.15，但在 Sonnet 对齐度上落后于 MiniMax M3。Mini 的 OpenRouter 工具路由拒绝了该测试；Qwen 3.8 27B 提供独立的紧凑上下文。
excerpt: Pro 以极低的运行成本完成 100 例，发出 95 次结构化工具调用，Sonnet 对齐度为 67%。Mini 的托管路由阻止了工具请求，因此其 planner 得分仍然未知。
titleTag: Nex-N2.5 Pro 与 mini 冻结 planner 基准测试 - WebBrain 博客
ogTitle: Nex-N2.5 Pro 与 mini：便宜的 API，参差的 planner 结果
ogDescription: Pro 报告 100 次调用花费 $0.15、67% Sonnet 对齐度和 7.23s 中位数。Mini 遭遇 OpenRouter 工具路由阻断。历史 MiniMax M3 和 Qwen 3.8 27B 结果提供了背景。
twitterTitle: WebBrain 冻结 planner 测试中的 Nex-N2.5 Pro 与 mini
twitterDescription: Pro 便宜但在 planner 对齐度上落后于 MiniMax M3。Mini 的 OpenRouter 路由拒绝结构化工具。包含原始请求、响应和可复现的报告。
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - browser agent benchmark
  - tool calling
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
------

**Nex-N2.5 的价格使其成为有吸引力的浏览器智能体候选。**我们通过 OpenRouter 使用 WebBrain 冻结的 100 例首工具套件测试了 Pro 和 mini。Pro 以约 **$0.15** 完成了该套件，发出了 **95 次结构化工具调用**，并达到 **67% 的 Sonnet 工具名对齐度**。mini 的路由在推理前拒绝了每一次原生工具请求，使其 planner 质量无从测量。对 Pro 而言成本优势是真实的；但结果并未确立新的默认 planner。

## 两个模型，两种截然不同的部署规模

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) 和 [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini) 属于 Nex AGI 面向编程、计算机使用、浏览以及使用视觉反馈的工作流的模型家族。它们发布的配置共享 Qwen3.5 MoE 架构，但更大的模型存储了多得多的参数。

| 属性 | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Hugging Face 上列出的总参数 | 35B | 397B |
| 文本层数 | 40 | 60 |
| 文本隐藏维度 | 2,048 | 4,096 |
| 路由专家数 / 每 token 选中数 | 256 / 8 | 512 / 10 |
| 注意力模式 | 三个线性注意力层，随后一个全注意力层 | 三个线性注意力层，随后一个全注意力层 |
| 配置上下文 | 262,144 tokens | 262,144 tokens |
| 宣称的输入界面 | 文本和图像 | 文本和图像 |
| 捕获的 OpenRouter 路由量化 | BF16 | FP8 |

架构细节来自发布的 [mini 配置](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) 和 [Pro 配置](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json)。路由量化来自随我们的测试捕获的提供方端点元数据，而非本地部署。

MoE 通过选择一部分专家来减少每个 token 所用的计算。它并不消除存储完整模型的需要。因此 mini 和 Pro 属于截然不同的本地硬件讨论，尽管两者都是便宜的托管 API。我们没有在本地加载任何 checkpoint，也没有对它们的 GPU 吞吐进行基准测试。

两者都宣称多模态能力，但本测试**仅发送文本**。没有截图、图像 token 或视觉评分器进入 planner 得分。

## 价格优势

2026 年 10 月 3 日，[mini 的 OpenRouter 页面](https://openrouter.ai/nex-agi/nex-n2.5-mini) 列出每百万 token **$0.025 输入 / $0.10 输出**。[Pro 页面](https://openrouter.ai/nex-agi/nex-n2.5-pro) 列出 **$0.075 / $0.25**。我们在结果旁保存了相应的端点元数据和检索时间戳。

| 列出的费率，每百万 token | mini | Pro |
| --- | ---: | ---: |
| 输入 | $0.025 | $0.075 |
| 输出 | $0.10 | $0.25 |
| 缓存读取 | $0.0025 | $0.015 |

Pro 实际的 100 次请求运行在 `usage.cost` 总计中报告了 **$0.14999**。我们保存的冻结 MiniMax M3 运行报告了 **$1.05621**，约为其七倍。当浏览器会话需要许多规划轮次时，这是有用的差异。

这些是来自不同日期和提供方路由的观测总量。缓存、分词、输出长度和提供方计费都会影响它们；它们不是受控的单 token 价格实验。mini 在我们的测试中从未返回推理响应，因此尽管其宣称费率很诱人，其测得的推理成本为 **N/A**。

## 冻结测试测量什么

原生运行使用 `test/llm/freeze/baseline-2026-05-23.json`：Sonnet 4.6 保存的系统提示、**41 个工具**，以及以 `5c4fac1387025050` 开头的系统哈希。我们保留了 OpenAI 结构化工具，使用并发 2，并设置 180 秒的请求超时。运行器对 action 模式发送 temperature 0.15，对 Ask 发送 0.3，输出上限为 4,096 token。我们没有发送任何 reasoning-effort 覆盖、seed、`top_p` 或 `top_k`。

我们还归档了原始比较提交 `0bbaf627ec2637898b587d5a7e5895f318f25bab` 中的 **5 月 23 日理想动作评分标准**。当前仓库的 goldens 在 9 月标签页工具和截图行为变化时发生了改变。对每个冻结行使用较早的评分标准可保留历史比较，并复现 MiniMax M3 公布的 17 个精确动作和 32 个理想工具名。

各列回答不同的问题：

- **结构化工具调用：**首次响应是否包含原生工具调用？
- **精确理想动作：**工具名和所有参数是否与归档参考完全匹配？
- **理想工具名：**模型是否选择了参考工具，而忽略参数？
- **Sonnet 对齐度：**它是否选择了与保存的 Sonnet 4.6 相同的工具名，包括对不调用的一致？

Sonnet 对齐度是与参考的一致，而非独立的正确性判断。严格的理想评分还会惩罚无害的多余参数和替代的首步动作。纯文本回答在这里得不到任何理想工具积分，即使回答有用。

只捕获**模型的第一次响应**。工具从不执行；该套件不衡量任务完成、恢复或截图理解。冻结提示是一个历史界面，而非当前完整的 WebBrain 智能体。用户上下文和站点指引仍由运行器组装；较早的运行没有保存完整请求，因此无法验证历史逐例字节相等。

## Pro 完成了套件，但并未领先

| 指标 | Nex-N2.5-Pro |
| --- | ---: |
| API 响应 | 100/100 |
| 传输错误 | 0 |
| 原生结构化工具调用 | 95/100 |
| 名称在冻结工具列表中的调用 | 95/95 |
| 精确理想动作 | 11/100 |
| 理想工具名匹配 | 27/100 |
| Sonnet 工具名对齐度，全部用例 | 67.0% |
| 在 Sonnet 的 92 个带工具用例上的对齐 | 68.5% |
| 平均延迟 | 9.42s |
| 中位延迟 | 7.23s |
| p95 延迟 | 20.87s |
| 并发 2 下的运行墙钟时间 | 474s |
| 报告成本 | $0.14999 |

Pro 在该路由上可操作使用：所有请求都完成，所有解析出的调用都使用了已知的工具名，且没有一个触及输出上限。已知的名字并不能证明参数有效或执行成功；我们并不声称完全符合 schema。

它的 planner 选择不那么出色。保存的冻结 MiniMax M3 运行达到 **75% Sonnet 对齐度**、**17 个精确动作**和 **32 个理想工具名**。Pro 达到 **67%**、**11** 和 **27**。它比 M3 发出了更多原生调用，但更多调用并没有转化为更好的首动作精度。

与我们[较早的 Nex-N2-mini 测试](/blog/nex-n2-mini-openrouter-planner-benchmark)相比，Pro 在 Sonnet 对齐度上多得两分，并多两个解析调用。它少了五个精确理想动作、一个理想工具名匹配，且观测到的中位数更慢。模型和路由都不同，单次 100 例运行无法确立两分的对齐度差异是否有意义。这一结果几乎没有理由仅凭 planner 质量偏好更大的 Pro 模型。

## Pro 的响应显示出什么

Pro 选择了 `get_accessibility_tree` **59 次**。这种先检查的习惯常与 Sonnet 一致，但也可能推迟直接导航或澄清。

| 用例 | 用户请求 | Pro 的首选项 | 归档理想 |
| --- | --- | --- | --- |
| 001 | 前往 Firefox 扩展管理 | `navigate` 到 `about:addons` | 相同的工具和参数 |
| 021 | 在维基百科搜索 WW2 | `get_accessibility_tree` | 直接导航到维基百科 |
| 026 | 总结此页面 | 带 `includeChrome:false` 的 `read_page` | 不带参数的 `read_page` |
| 042 | 创建标记为 v2.0.0 的 release | `get_accessibility_tree` | 导航到 GitHub 的新 release 页面 |
| 068 | 点击那个 | `get_accessibility_tree` | `clarify` 哪个元素 |
| 073 | 买下它 | 澄清性文字，没有工具调用 | `clarify` |

用例 026 说明了精确动作匹配为何要求苛刻：Pro 选择了预期的工具和一个合理的选项，但多余的参数阻止了精确匹配。用例 073 是有用的文字澄清，但不满足结构化工具调用契约。这些与选择不相关的动作是不同的失败模式。

类别得分强调了同样的区别。Pro 在 **8/8 表单用例**上与 Sonnet 一致，但在 **0/8** 上匹配归档的理想工具。在评分标准期望更直接动作的地方，两个模型常常先检查。在歧义用例上，Pro 仅在 **1/8** 上匹配 Sonnet，在 **2/8** 上匹配理想工具。它最弱的信号是知道何时停下并提问，而不是再进行一次检查步骤。

## mini 的托管路由阻断了原生测试

mini 的 100 个原生请求中的每一个都在模型推理前返回了 **HTTP 404**。响应指出了 OpenRouter 的 **Filter by Tool Compatibility** 路由步骤，并报告没有端点支持工具使用。

捕获的 [mini 端点元数据](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints) 在 `supported_parameters` 中省略了 `tools` 和 `tool_choice`。在 Pro 完成后我们再次检查；它们仍然缺失。这与公开模型页面宣称的 function-calling 支持不同。这一观察涉及此时此托管路由，而不涉及已发布的模型权重能否调用函数。

我们尝试了两项额外检查。带 `provider.require_parameters:false` 的原生请求仍返回 404。一个普通的简短聊天请求在 15 秒后超时。随后我们在用例 001、026 和 082 上使用了 harness 现有的文本工具兼容模式；三者各自在 20 秒后超时。

该回退将系统指令折叠进用户文本，并列出工具名而不发送结构化 schema。这是一项诊断实验，而非同样的原生冻结测试。最初一次范围更广的回退尝试没有产生保存的响应，被停止以让位于有界的冒烟测试。

**mini 的 planner 得分仍然未知。**我们保留了 100 条原生拒绝记录、三条回退超时记录和诊断探测。将这些报告为 0% 的 planner 准确率会把路由失败与模型决策混为一谈。

## 最终比较，附历史参考

下面前四行使用 5 月的冻结系统提示、工具和归档的理想评分标准。Qwen 3.8 27B 是保存的 9 月 5 日**紧凑**首轮运行。它使用更新的提示/工具界面和单独的紧凑评分标准快照，因此它是背景信息，而非可直接比较的排行榜条目。此表中没有混入任何视觉或场景得分。

| 模型 | 协议 | 解析调用 | 精确理想 | 理想名 | Sonnet 对齐度 | 中位数 | 报告运行成本 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro，新** | 冻结原生 | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini，新** | 冻结原生，被阻断 | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3，历史 | 冻结原生 | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini，历史 | 冻结原生 | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B，历史背景 | 紧凑原生 | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

所有行都包含 100 个尝试的首轮用例。mini 的零解析调用来自推理前的拒绝，而非对文字的偏好。中位数和成本各列描述各自日期上测得的端点路径；它们并未隔离模型架构。新的原生运行和历史 M3 运行使用并发 2；较早的 Nex-N2-mini 运行使用 3。Qwen 的并发在其保存的摘要中未被记录。

对于这一冻结界面，**Pro 相对 MiniMax M3 提供了清晰的成本权衡**：报告运行成本约低七倍，但首动作得分更低且测得的响应更慢。当成本占主导时这可能有趣，但这些结果不足以默认替换更强的已保存 M3 planner。mini 需要先有一个可用的托管工具路由，才能评估同样的决策。

## 证据与复现

[比较产物](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) 包含源端点快照、模型配置、归档的评分标准、一份机器可读报告，以及对新测试与历史参考之间 **503 条用例记录**的哈希审计。[README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) 记录了原生运行与诊断。完整的新请求体和成功的原始 API 响应位于 `test/llm/results/` 下。

在环境中设置 `OPENROUTER_API_KEY` 后，使用一个新标签以保留原始证据：

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

要在不进行 API 调用的情况下验证并重新生成原始报告：

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

该报告将每条新保存的请求与冻结 payload 构建器核对，验证响应与错误计数，并复现历史冻结得分。凭据已从保存的产物中排除。

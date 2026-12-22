---
title: Ling 3.0 Flash VL 与平价视觉模型的对比
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: 在 OpenRouter 上，Ling 3.0 Flash VL 对 100 张浏览器截图取得 65 分，仅花费 $0.0054，并与使用相同图像、提示词和存档评分标准的六款平价 Qwen 视觉模型作对比。
excerpt: 在我们保存的运行中，Ling 比每一款平价 Qwen 参考模型都便宜，取得 65 次严格通过和 3.57 秒平均延迟。尽管使用了禁用的 kwargs，推理仍然出现，且有 22 条响应触及输出上限。
titleTag: Ling 3.0 Flash VL 与平价视觉模型的对比 - WebBrain 博客
ogTitle: Ling 3.0 Flash VL 与平价视觉模型的对比
ogDescription: 针对六款平价 Qwen 参考模型的真实 100 截图测试。相同的生产输入与评分器、带日期的服务结果，以及原始 OpenRouter 证据。
twitterTitle: Ling 3.0 Flash VL 对阵平价 Qwen 视觉模型
twitterDescription: 65 次严格通过、3.57 秒平均延迟，以及 100 张截图 $0.0054 的账单。价格极具优势，但推理与输出格式存在注意事项。
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - budget vision models
  - Qwen3-VL
  - Qwen3.5-35B-A3B
  - OpenRouter
  - screenshot benchmark
  - browser agent
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL 以 65 次严格通过、88.1% 的平均评分标准得分和仅 $0.0054 的账单，完成了我们的 100 截图浏览器视觉测试。** 其 3.57 秒的平均延迟介于两款最强的平价 Qwen 视觉参考模型之间：30B-A3B Instruct 为 2.23 秒，32B Instruct 为 4.61 秒。Ling 是本次对比中成本最低的实测运行，但其输出预算和响应格式需要留意。

## 这一次，是真实截图

我们早先的 [Ling 3.0、Nex 与 MiniMax 对比](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3)测试的是纯文本规划器调用。这里 Ling 通过 `image_url` 接收 **100 张真实的 1280×720 截图**，没有无障碍树或提取的页面文本。任务是描述当前视口，供 WebBrain 的规划智能体使用。我们不要求它选择工具或执行浏览器操作。

[inclusionAI 的模型卡](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL)描述了一个原生图像/视频模型，具有 **124B 总参数、每 token 5.5B 激活**，以及最高 256K 上下文。[OpenRouter 的路由](https://openrouter.ai/inclusionai/ling-3.0-flash-vl)支持视觉输入。较小的激活数涉及每 token 的计算量；它并不会使这成为一个可在本地加载的 5.5B 模型。

我们将其与我们 [平价 Qwen 视觉基准](/blog/qwen-budget-vision-openrouter)中的六款模型对比。**只有 Ling 在 10 月 7 日重新测试；Qwen 的响应仍是其 8 月 22 日的运行。** 我们复用了相同的图像、生产提示词、问题和评分器。报告检查每个图像哈希，对照 8 月的 Git 修订版验证 prompt/scorer/question/rubric 字节，并精确复现全部 **600 个历史用例得分**。

每个请求使用独立的 system 和 user 消息、**temperature 0**、**max_tokens 800**、流式用量，以及原始的 `enable_thinking: false`、`think: false` 和 `thinking: false` 聊天模板 kwargs。用户文本是固定的；不会发送针对具体用例的聚焦问题。我们保留提供商自动路由，并使用并发 2。全部 100 条 Ling 响应来自 **Novita**，没有 API 错误或重试。一次单独的一图预检已存档，但被排除在排名和 100 用例账单之外。

## 七款模型，一份截图契约

生产提示词要求六个部分：页面用途、精确可见字符串、输入状态、状态信号、阻碍因素和未知项。原始的确定性评分器将加权事实检查与成比例的部分结构得分相结合。一次严格通过达到用例阈值并通过每一项关键检查。**六个完整部分被分别衡量，而非作为独立的硬性通过关卡。** 这些是评分标准上的通过，而非完成的浏览器任务或对通用视觉智能的人工判断。

| 模型 | 运行日期 | 严格通过 / 100 | 平均评分标准 | 平均延迟 | 完成 token | 报告成本 / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | 8 月 22 日 | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | 8 月 22 日 | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | 8 月 22 日 | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | 10 月 7 日 | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | 8 月 22 日 | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | 8 月 22 日 | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | 8 月 22 日 | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Ling 落后 32B Instruct 四次通过、落后 30B-A3B Instruct 三次通过，同时在严格通过数和平均延迟上胜过两款 Qwen thinking 变体。与 32B 相比，两个模型都通过 58 屏；Ling 单独通过七次，Qwen 单独通过十一次。与 30B-A3B Instruct 相比，相应数字为 58、七和十。这些小差距来自每个模型仅一次运行以及不同的服务日期；它们不构成稳定的统计排名。

该表使用 **实际累加的 `usage.cost`**，每个模型有 100 条数值成本记录。重新核查历史文件得到 **Qwen3.5-35B-A3B 为 $0.07214**，而非旧帖的 $0.099，以及 **全部六次 Qwen 运行为 $0.50678**。本对比使用这些可复现的原始账单。此表中每一项延迟都是平均值，而非中位数。

## 推理在禁用 kwargs 下依然存在

Ling 的账单涵盖 **120,800 个 prompt token** 和 **51,778 个完成 token**，其中包括 **33,885 个报告的推理 token**。尽管请求带有禁用 thinking 的 kwargs，全部 100 条响应都报告了推理用量。因此我们不能称之为一次有效的非 thinking 运行。模型卡为直接服务记录了 `enable_thinking: false`，但通过此路由发送它并未消除所报告的推理。

该路由返回 **22 条 `finish_reason: "length"` 的响应**。这在 800 token 预算下很重要：被测量的配置有时无法交付规划器所期望的简洁最终描述。我们没有为 Ling 提高上限或更改推理控制，因为那会相对于已保存的 Qwen 运行改变协议。一次带有已验证推理控制或更大预算的单独运行可以测量另一种配置；这些结果无法预测其得分。

用例 **046** 让这种区别变得可见。截图中有一个上传失败提示，写着 “Upload failed” 和 “Network connection lost.”。Ling 在一段冗长的分析/起草响应中识别出了这些字符串，但在生成所要求的状态信号部分之前触及了上限。它得分为 **33.3%**，并未能通过关键提示检查。它看到了相关证据，但没有把它交付到评分器检查的那一部分。

还存在一个评分器的局限。在 **用例 021** 中，Ling 将页面描述为 “Sign-in page”，并正确列出了 Atlas 标题和控件。存档的用途检查接受 “sign in” 或 “login”，但不接受带连字符的拼写，因此标记为关键失败。我们对每款模型都保持 8 月的评分标准不变，并展示这个例子，以便得分的字面匹配清晰可见。它并不是对模型理解登录界面频率的直接衡量。

部分解析器在 **98 条响应**中都找到了六个编号部分；没有输出为空。一段编号的分析本身可能就类似该结构，因此仅凭部分覆盖并不能确立正确的格式。评分使用最终的 `content`；新的原始流保留了单独的推理证据。历史的 `reasoningChars: 0` 字段反映的是旧运行器的流字段约定，而非没有发生推理的证明。

## 视觉结果差异所在

按难度划分的严格通过率，每个区间 20 张截图：

| 区间 | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 简单 | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| 基础 | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| 中等 | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| 高级 | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| 困难 | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Ling 在高级屏幕上保持稳定，随后在困难区间降至十次通过。类别揭示了更具体的强弱项；每类只有五个用例，因此一个结果就会使比率变化二十个百分点。

| 类别 | Ling 通过 / 5 | 最佳单个 Qwen 通过 / 5 |
| --- | ---: | ---: |
| 多语种 OCR | **3** | 2 |
| 日历 | 5 | 5 |
| 图表读取 | 5 | 5 |
| 表单校验 | 1 | 1 |
| 模态覆盖层 | 0 | 1 |
| 同意横幅 | 2 | 5 |
| 遮挡与对比度 | 2 | 5 |

在这个小语料库中，多语种 OCR 是 Ling 最明显的类别优势。它在日历、图表、表格和看板结果上与满分持平，但未能解决平价档常见的覆盖层和校验失败。**对每款 Qwen 模型都失败的十八张截图，对 Ling 也同样失败。** 它相对于任一领先 Qwen 参考模型的七次独特通过出现在别处；加入 Ling 并不会消除那组共同失败。

## 极其便宜，但存在一个配置问题

所有 Ling 响应都使用 Novita 在 10 月 7 日捕获的促销价格：**输入 $0.021/M、输出 $0.0616/M、缓存输入 $0.0042/M**，宣传为 72% 折扣。用量报告 **20,480 个缓存 prompt token**，即 prompt 总量的 **17.0%**。因此观察到的账单同时反映了促销和这种缓存状态。它不是未来的价格保证，也不是未缓存的速度测试。

按实测账单，1,000 张等效截图大约花费 **$0.054**，假设相同的 token 用量、价格和缓存条件。这大约比保存的 32B Instruct 运行便宜四倍，比 30B-A3B Instruct 便宜 4.5 倍。Ling 的成功请求具有 **3.46 秒中位数**和 **4.88 秒 p95**，而完整表格为可比性保留了平均值。

就这份确切的生产契约而言，Qwen3-VL-30B-A3B Instruct 仍保有严格通过与延迟方面更优的实测组合。Ling 提供显著更低的账单并具备有竞争力的通过数，但需要对推理控制、截断和输出校验给予明确关注。其低价使这一后续工作值得去做；当前运行已经确立了一个有用的平价视觉结果，同时并未声称服务配置是最优的。

## 原始结果与复现

[100 条原始 Ling 用例与汇总](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production)包含最终文本、完整的原始 SSE 流、用量、提供商、结束原因、延迟、prompt 元数据和图像哈希。[单独的预检](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production)也已提交。截图保留在共享语料库中；不含凭据和授权头。

[对比与审计产物](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget)包含全部七行、用例级别的通过差异、存档的评分标准、fixture/源哈希、端点元数据以及历史回归检查。未更改的评分器应用于全部 700 张已评分截图。

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

若要进行一次新的实时运行，请在进程环境中设置 `VISION_PROBE_KEY`，并选择一个新标签，以便已提交的响应保持完好：

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

标签：#Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain

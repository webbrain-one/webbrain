---
title: >
  DiffusionGemma 在 WebBrain 本地规划器基准中取得 0.35 秒中位延迟
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma、Gemma 4 12B Coder、Cohere North-Mini-Code 和 VibeThinker-3B 在 WebBrain 冻结的首次工具调用浏览器代理测试框架中的表现。
excerpt: >
  Gemma 4 12B Coder、North Mini Code 和 DiffusionGemma 都通过不同的服务路径完成了冻结的旧版工具调用基准。DiffusionGemma 在 vLLM 下是速度上的惊喜，还通过了视觉探测，但其扩散式生成仍需要更多针对 WebBrain 的可靠性工作。VibeThinker 印证了它自己模型卡上的警告：它不是浏览器代理工具调用模型。
titleTag: >
  DiffusionGemma 在 WebBrain 本地规划器基准中取得 0.35 秒中位延迟 - WebBrain 博客
ogTitle: >
  DiffusionGemma 在 WebBrain 本地规划器基准中取得 0.35 秒中位延迟
ogDescription: >
  Gemma 4 12B Coder、North Mini Code 和 DiffusionGemma 完成了 WebBrain 冻结的本地规划器运行；DiffusionGemma 很快，但对 WebBrain 而言还不够可靠，而 VibeThinker 不是工具调用代理模型。
twitterTitle: >
  DiffusionGemma 在 WebBrain 本地规划器基准中取得 0.35 秒中位延迟
twitterDescription: >
  对四个新的 WebBrain 浏览器代理规划器候选模型做一次实用的本地服务验证。
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  我们把四个新的本地候选模型引入 WebBrain 基准：**Gemma 4 12B Coder Fable5 Composer 2.5**、**Cohere North-Mini-Code 1.0**、**DiffusionGemma-26B-A4B-it** 和 **VibeThinker-3B**。实际结果：Gemma 和 North 都在 Q4 量化下完成了冻结的旧版首次工具调用运行；DiffusionGemma 无法使用常规的 llama.cpp 服务器路径，但通过 vLLM 以极高速度完成了整个测试框架；VibeThinker 则印证了它自己的告诫：它并非为工具调用或自主代理而训练。DiffusionGemma 很有前景，但还不是我会放进 WebBrain 默认路径的模型。
---

## 我们跑了什么

这不是一次排行榜式的运行，而是一次本地服务的现实检验：这些模型能否作为首个动作的浏览器规划器部署在 WebBrain 背后？

对于可对比的运行，我们使用了冻结的首次工具调用测试框架：

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

这意味着：

- 100 条单轮浏览器代理提示词。
- 5 月 23 日的 Claude Sonnet 4.6 WebBrain 系统提示词和 41 个工具的 schema，保持冻结。
- 旧版文本调用兼容：不发送原生 OpenAI `tools` 字段。
- 同一时间只有一个活跃请求。
- 在存在且能运行 GGUF 路径的地方，使用 `Q4_K_M` GGUF。

下面的严格评分只针对模型的首个动作。**Exact** 表示工具名称和参数与预期的首次调用完全匹配。**Name** 表示工具名称匹配但参数不同。**Parsed calls** 衡量的是格式可靠性，而非正确性。

## 结果

| 模型 | 服务路径 | 解析出的调用 | Exact | Name | 中位延迟 | p95 | 实测显存 | 状态 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF，llama.cpp，32k 上下文 | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | 干净的文本运行 |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF，llama.cpp b9714，32k 上下文 | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | 干净运行，带解析器变通方案 |
| DiffusionGemma-26B-A4B-it | NVFP4，vLLM，32k 上下文 | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB 已预留 | 极快；视觉探测可用 |
| VibeThinker-3B | BF16，vLLM，64k 上下文，8 个并发序列 | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB 已预留 | 已评分，但不推荐 |

关于显存的两点说明：

- llama.cpp 的数字是在 RTX 5090 上的桌面实测读数，不是隔离的实验室测量。它们包含 32k 上下文、完整 GPU 卸载、可用时的 flash attention、q4 KV 和单个槽位。
- vLLM 的数字不是模型的最低显存需求。DiffusionGemma 的端点几乎预留了整块 RTX 5090，而 VibeThinker 服务器配置为 64k 上下文和 8 个并发序列。

## Gemma 4 12B Coder

模型：[yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

本地文件：

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma 是这一批里最干净的 llama.cpp 运行。

| 指标 | 数值 |
| --- | ---: |
| 完成用例 | 100/100 |
| 传输错误 | 0 |
| 解析出的调用 | 94/100 |
| 首次调用精确匹配 | 9/100 |
| 工具名称匹配 | 26/100 |
| 平均延迟 | 2.34s |
| 中位延迟 | 1.91s |
| p95 延迟 | 2.81s |
| 最慢用例 | 40.5s |
| 实测显存 | ~8.8-9.0 GB |

好的方面是格式可靠性。在冻结的旧版路径下，Gemma 在 94 个用例中输出了可解析的调用，且没有传输错误。它也很快：大多数请求在 2 秒左右完成。

弱点是首个动作的选择。它在 100 次里有 57 次调用了 `get_accessibility_tree`。在真实浏览器会话中这往往是安全行为，但这个基准要求的是预期的首个动作。当用户明确要求去某个地方、搜索某个内容或打开某个已知页面时，"检查当前空白标签页"通常过于保守。

我们还在同一服务器上运行了 `test/vision-probe.mjs`。探测失败，报错：

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

所以在当前配置下，这个特定的 GGUF 只是文本规划器候选。

## North Mini Code

模型：[CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0)，Q4 GGUF 来自 [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

本地文件：

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North 在预置的当前 llama.cpp 构建中成功加载：

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

但第一次冒烟测试撞上了服务层的问题。使用原生模板时，North 生成了一个合理的动作：

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

llama.cpp 的 OpenAI 端点在返回正常响应之前拒绝了它：

```text
The model produced output that does not match the expected peg-native format
```

为了进行可对比的运行，我们用 `--skip-chat-parsing` 重启了服务器，并在运行器中为 North/Cohere 风格的 JSON 添加了一个狭窄的原始动作提取器。提示词保持同样的冻结旧版提示词，也没有发送结构化 OpenAI 工具。

| 指标 | 数值 |
| --- | ---: |
| 完成用例 | 100/100 |
| 传输错误 | 0 |
| 解析出的调用 | 93/100 |
| 首次调用精确匹配 | 9/100 |
| 工具名称匹配 | 24/100 |
| 平均延迟 | 3.30s |
| 中位延迟 | 3.19s |
| p95 延迟 | 4.02s |
| 最慢用例 | 5.16s |
| 实测显存 | ~19.5 GB |

North 比 Gemma 更慢、占用显存大得多，但比第一次模板失败所暗示的要稳定。和 Gemma 一样，它强烈偏好 `get_accessibility_tree`：在其 93 个解析出的调用中有 59 个使用了该工具。它有 7 次无工具回答。

视觉探测以与 Gemma 相同的方式失败：

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

所以在这次本地运行中，North 同样只支持文本。

## DiffusionGemma

模型：[google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it)，vLLM 端点基于 `nvidia/diffusiongemma-26B-A4B-it-NVFP4`。我们还测试了来自 [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) 的 Q4 GGUF，以检查本地 llama.cpp 兼容性。

本地文件：

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma 是最大的惊喜。

事先的预期很简单：如果该模型能在快得多的同时保持与 Gemma 4 26B-A4B 大致相同的动作质量，它就会改变本地代理的权衡格局。这在很大程度上确实发生了。它在严格动作质量上并没有击败旧的 Gemma 26B 运行，但已经接近到足以引起兴趣，而且一旦 vLLM 服务器预热完成，速度有了戏剧性的提升。

| 指标 | 数值 |
| --- | ---: |
| 完成用例 | 100/100 |
| 传输错误 | 0 |
| 解析出的调用 | 79/100 |
| 首次调用精确匹配 | 10/100 |
| 工具名称匹配 | 26/100 |
| 平均延迟 | 0.38s |
| 中位延迟 | 0.35s |
| p95 延迟 | 0.65s |
| 最慢用例 | 0.88s |
| 实测显存 | ~32.0 GB（vLLM 预留） |

第一次单用例冒烟耗时 8.8 秒，选择了 `about:extensions` 而不是 Firefox 预期的 `about:addons`。在那次预热之后，完整的 100 用例运行在 37.8 秒墙钟时间内完成，大多数用例介于 200ms 到 650ms 之间。这就是亮眼的部分：它的表现像一个大模型，但预热后的 vLLM 路径感觉更接近一个轻量路由器。

质量则更加喜忧参半。与之前保存的 Gemma 4 26B-A4B 运行相比，DiffusionGemma 具有：

- 比 Gemma 4 12B Coder 和 North Mini Code 略高的 exact 得分，
- 与 Gemma 4 12B Coder 相同的 26% 工具名称得分，
- 比 Gemma 26B 更低的解析率，并有 21 次无工具回答，
- 比这张表中其他所有大级别本地运行好得多的延迟。

需要注意的告诫很重要：DiffusionGemma 目前还不足以让 WebBrain 把它作为默认规划器。在交互使用中，它有时会表现得好像动作已经发生，而实际上动作尚未执行。我们的推测是，扩散生成路径是该失效模式的一部分：它不如普通自回归规划器那样逐步确定，而浏览器自动化会很快惩罚这种状态漂移。速度是真实的；但动作状态的校准仍需打磨。

另一个惊喜是视觉。与 Gemma 4 12B Coder 和 North 的 Q4 GGUF 不同，vLLM 的 DiffusionGemma 端点接受了 `vision-probe.mjs` 的截图，并为 Google 密码错误页面生成了有用的结构化描述。它正确识别了页面用途、可见文本、处于焦点的密码输入框，以及 "Enter a password" 错误状态。这让它不只是一个文本规划器的趣闻。

仍有一个需要留意的服务割裂。标准的 `llama-server` 和 `llama-cli` 在我们检查的三个构建中都无法加载 Q4 GGUF：

- 现有的四月时期的 `G:\llama` 构建，
- `G:\llama-b9286`，
- 预置的官方 Windows CUDA `b9714` 构建。

全部以相同的架构错误失败：

```text
unknown model architecture: 'diffusion-gemma'
```

这在当前是预期之中的。DiffusionGemma 不是普通的自回归模型，GGUF 的说明指向 DiffusionGemma 的 llama.cpp PR 和专用的 `llama-diffusion-cli` 运行器。Unsloth GGUF 的 Hugging Face 讨论区也指出，该路径目前仅支持 CLI，尚不支持 `llama-server`。

于是我们在本地构建了该 PR 分支：

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

冒烟命令：

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

它成功了。冒烟运行产出了一句连贯的单句回答，5090 总显存峰值约 21.3 GB。CLI 报告 256 token 画布的总生成时间约 1.3 秒，使用了熵约束的提前停止。

但上面的 WebBrain 评分来自 vLLM，而不是来自 GGUF CLI 路径。对于本地 llama.cpp 用户，这仍然不是即插即用的。对于显存充足的 vLLM 用户，它一下子成了这一批里最有趣的候选者之一。

## VibeThinker

模型：[WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

我们用两种方式尝试了 VibeThinker。

首先，我们拉取了一个 `Q4_K_M` GGUF 并通过 llama.cpp 运行。那些数字被弃用了。Q4 运行表现出重复的回答、无休止的响应、高延迟和薄弱的工具调用行为。对于一个 3B 模型，这种量化对该用例来说可能损失就太大了。

然后我们把 BF16 模型通过 vLLM 在 8000 端口重新运行。这给出了一个更干净的数据点：

| 指标 | 数值 |
| --- | ---: |
| 完成用例 | 100/100 |
| 传输错误 | 0 |
| 解析出的调用 | 84/100 |
| 首次调用精确匹配 | 2/100 |
| 工具名称匹配 | 19/100 |
| 平均延迟 | 6.20s |
| 中位延迟 | 4.97s |
| p95 延迟 | 15.13s |
| 最慢用例 | 24.4s |
| 实测显存 | ~26.8 GB（vLLM 预留） |

这次更干净的运行仍然印证了上游的警告。VibeThinker 的模型卡写着它没有在工具调用或基于代理的编程数据上训练过，不建议用于函数调用、API 编排或自主编码代理。它推荐的是竞赛编程风格的任务。

这一点在这里体现出来了。VibeThinker 大多数时候能发出调用，但首个动作的路由很弱，无工具回答很常见，而且当测试框架期望一个具体的浏览器动作时，模型常常选择泛化的读取/检查行为。

因此公允的解读是狭窄的：VibeThinker 对于推理或竞赛编程类提示词可能仍然有趣，但这些 WebBrain 规划器结果不应被用作支持或反对它目标用例的证据。

## 我会继续测试什么

这一批里实用的本地候选是 vLLM 上的 DiffusionGemma、Gemma 4 12B Coder 和 North Mini Code。

Gemma 在 llama.cpp 赛道上更轻、更快。North 更重、稍慢，并且需要解析器变通方案，但一旦放行原始动作，它就干净地完成了整个运行。两者的 exact 匹配得分相同，而且都过度使用 `get_accessibility_tree`。

这表明下一个有用的实验在提示词侧，而不是模型侧：

- 强化直接导航的指令，
- 在当前标签页明显不相关时抑制检查行为，
- 保留冻结的旧版解析器路径以做同口径对比，
- 修改提示词后重新运行 Gemma 和 North。

DiffusionGemma 是速度赛道。它是这一批里最不寻常的模型，而 vLLM 运行展示了人们为何对它兴奋：大模型的行为，配上亚秒级的预热路由延迟。剩下的问题是，提示词的修改能否在不牺牲速度的前提下降低它的无工具率。

除非出现经过工具训练的变体，VibeThinker 应该留在浏览器代理规划器的榜单之外。

## 与更早的规划器运行对比

作为参照，下面是针对我们之前测试过的已保存运行的同一套严格首次工具调用对比。这不是五月基准帖使用的同一评分视角——那篇是把模型与共识和 Sonnet 对比。这张表是把每个已保存结果对照当前 `expected/NNN.json` 的理想首次调用重新评分：exact 是名称加参数，name 只是工具名称。

| 模型 | 解析出的调用 | Exact | Name | 中位延迟 |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

更有用的对比是按级别划分。

### 中型稠密：Gemma 4 12B Coder 对 Qwen 3.5 9B

Gemma 4 12B Coder 在精神上最接近 Qwen 3.5 9B：中等规模的近似稠密本地规划器，应当舒适地落在巨型模型级别之下。

| 模型 | 解析出的调用 | Exact | Name | 中位延迟 |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma 在解析率上胜出，但在这个已保存的严格重放中，Qwen 3.5 9B 仍然是更好的首个动作路由器。Gemma 的弱点不在格式，而在动作选择：太多安全但泛化的 `get_accessibility_tree` 调用，而 Qwen 更常直接选中预期的工具。

### 迷你级：VibeThinker 3B 对 Gemma 4 E4B 对 Qwen 3.5 4B

小模型对比是 VibeThinker 必须证明它能将推理迁移到浏览器代理工具使用的地方。与之前的迷你级运行相比，它做不到。

| 模型 | 解析出的调用 | Exact | Name | 中位延迟 |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

这让对 VibeThinker 的结论更加清晰。即使使用 BF16/vLLM 而不是糟糕的 Q4 GGUF 运行，它在 exact 和 name 匹配上都以很大差距落后于 Gemma 4 E4B 和 Qwen 3.5 4B。这与模型卡上的警告一致：VibeThinker 可能是一个竞赛编程/推理模型，但它不是浏览器代理规划器模型。

### 大型 MoE 级：North 对 Qwen 3.6 35B-A3B 对 Gemma 4 26B

North 属于大型本地级别，在这里的问题是：更重的模型能否比更早的大型 MoE 候选提供更好的路由。

| 模型 | 解析出的调用 | Exact | Name | 中位延迟 |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North 在运维上是有前景的，因为它在 `--skip-chat-parsing` 变通方案之后成功加载、装得下显存，并产出了可解析的动作。但它在首个动作质量上并没有击败更早的大型本地模型。Qwen 3.6 35B-A3B 仍然是大型级别的动作选择参照。在这个已保存的重放中，Gemma 4 26B-A4B 的严格路由质量仍优于 DiffusionGemma，但 DiffusionGemma 是速度上的异类：0.35s 中位数，对比 Gemma 26B 的 1.4s 和 Qwen 35B 的 10.3s。

Qwen 的这个延迟不应被当作对该模型的最终定论。在大约十秒的水平上，它远慢于 Gemma 4 26B 约一秒的运行和 DiffusionGemma 预热后亚秒级的 vLLM 路径，但我仍然认为，通过更好的 vLLM 配置，Qwen 3.6 35B-A3B 还有提升空间。质量信号足够强，服务栈值得更多调优，然后我们再判断这个延迟差距是否是永久性的。

新模型在严格的首个动作准确性上没有击败更早的领先者。它们更强的信号在运维层面：DiffusionGemma 经由 vLLM 确实很快且具备视觉能力，Gemma 4 12B Coder 轻量且可解析，North Mini Code 很重，但一旦放行其原生动作格式同样可解析。三者都需要在提示词上下功夫，才能在动作选择上挑战更早的 Qwen、MiniMax、Sonnet 或 Nemotron 运行。

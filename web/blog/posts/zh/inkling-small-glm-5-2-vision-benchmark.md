---
title: >
  给开源模型一双眼睛的两种方式：Inkling Small 对阵 GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  我们用同一个冻结的 WebBrain UI 视觉探针，分别测试了 OpenRouter 上的 Thinking Machines Inkling Small，以及 RunPod 上四块 RTX PRO 6000 Blackwell GPU 上完整部署的 GLM-5.2 Vision 混合模型。
excerpt: >
  两个模型都读出了全部 12 个目标字符串，并找到了真正的登录阻碍。Inkling Small 在焦点和错误状态线索上更快、更准确；自托管的 GLM-5.2 衍生品证明，第三方视觉嫁接可以让一个以文本为主的 744B 级主干在截图上真正有用。
titleTag: >
  Inkling Small 与 GLM-5.2 Vision UI 基准测试 - WebBrain 博客
ogTitle: >
  Inkling Small 对阵 GLM-5.2 Vision：同一个冻结的 UI 测试
ogDescription: >
  原生多模态遇上开源视觉嫁接：一张截图，一个冻结的提示词，OpenRouter 对阵四块 RTX PRO 6000 Blackwell GPU。
twitterTitle: >
  同一张 UI 截图上的 Inkling Small 与 GLM-5.2 Vision
twitterDescription: >
  两者对可见字符串都是 12/12。Inkling 赢在视觉状态细节；GLM 的第三方视觉嫁接依然通过了核心的浏览器代理测试。
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **这是两条通往多模态的截然不同的路线的对比。** Thinking Machines 把 Inkling Small 训练成原生文本-图像-音频模型：一个 276B 参数、12B 激活的 MoE。GLM-5.2 的原始发布版只有文本，但开放权重让 Baseten 通过一个小型训练好的投影器接上了 Kimi K2.6 的 MoonViT 视觉塔；随后一个社区检查点把完整模型压缩到可以在四块 96 GB RTX PRO 6000 Blackwell GPU 上服务的程度。我们向两者发送了完全相同的 Google 登录截图、系统提示词、用户消息、温度和输出上限。两个模型都读懂了页面。Inkling Small 给出了更好的浏览器状态描述，而 GLM-5.2 Vision 带来了更具生态意义的结果：开源嫁接真的管用。
---

## 简版结论

截图里是一个 Google 密码验证页面，包含十二个目标字符串、一个账户标签、一个空的密码输入框、一个红色验证边框、一个红色警告图标、一个看起来已启用的 `Next` 按钮，以及一个让账户标签可操作的小箭头。

两个模型都：

- 读出了**全部 12/12 个目标字符串**，包括电子邮件地址；
- 识别了页面用途；
- 读出了确切的 `Enter a password` 验证消息；
- 认出了警告图标；
- 推断出空密码才是真正的阻碍；
- 没有捏造任何可见文本；
- 漏掉了账户标签的下拉可操作属性；并且
- 尽管各自至少漏掉了一个重要细节，仍回答 `Unknowns: None`。

在其余视觉状态上 Inkling Small 表现更好。它报告了红色输入边框，并正确地把密码框判定为已聚焦。GLM 漏掉了边框，并把该框标记为未聚焦。在所测试的托管路线上，Inkling 的返回也明显更快。

| 冻结截图指标 | Inkling Small | GLM-5.2 Vision 混合模型 |
| --- | --- | --- |
| 可见字符串 | **12 / 12** | **12 / 12** |
| 邮箱 OCR | 正确 | 正确 |
| 账户标签被识别为下拉 | 漏掉 | 漏掉；称其为邮箱输入框 |
| 密码值 | 正确为空 | 正确为空 |
| 密码框焦点状态 | **正确** | 错误 |
| 红色错误状态 | **边框 + 图标 + 确切文本** | 图标 + 确切文本；漏掉边框 |
| 真正的阻碍 | 正确 | 正确 |
| 捏造的可见文本 | 0 | 0 |
| 诚实的不确定性 | 失败：`None` | 失败：`None` |
| 首 token 时间 | **3.60s** | 15.64s |
| 总响应时间 | **5.13s** | 21.63s |

就这个测试样本而言，这是 Inkling Small 的胜利。它不是通用的视觉排行榜，而且延迟这一列尤其不可比：Inkling 跑在由服务商管理的 OpenRouter 路线上，而 GLM 跑在我们一次性的专用 RunPod 部署上。有用的结果是能力形态，而不是一个合成出来的托管对自托管的速度皇冠。

## 我们实际测试了什么

### Inkling Small：原生多模态

[Thinking Machines 对 Inkling Small 的描述](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small)是一个**总参数 276B、激活参数 12B 的 MoE**，训练配方与 975B 的 Inkling 相似，并使用同一套可扩展的后训练栈。官方预览版报告了文本、视觉和音频任务的结果。更广义的 Inkling 架构在通常的专家塔意义上是无编码器的：图像 patch 和音频表示进入一个共享的自回归模型，而不是被硬接到一个已经完成的文本模型上。

我们测试的 OpenRouter 模型 id 正是：

```text
thinkingmachines/inkling-small
```

[OpenRouter 列出了这条路线](https://openrouter.ai/thinkingmachines/inkling-small)，标注 276B 总参数 / 12B 激活参数，以及 524K 上下文窗口。这是一次托管路线测试；不是自托管权重部署。

### GLM-5.2 Vision：训练后组合的开源组件

GLM 的路线在架构上几乎相反。

[Baseten 的 GLM-5.2-Vision 发布版](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4)以 **744B 总参数 / 40B 激活参数的 GLM-5.2 文本主干**为起点，将其冻结，把 Kimi K2.6 的 27 层 MoonViT 视觉塔也冻结，只训练两者之间一个 **49.5M 参数的 PatchMerger 投影器**。最终结果能够接受图像，尽管上游 Z.ai 的 GLM-5.2 检查点只有文本。

我们最初尝试使用那个纯 NVFP4 发布版。它经过验证的 256K 部署需要四块 B200 GPU，而完整 FP8 构建需要八块 B200 或八块 H200。我们运行测试时，这种拓扑无法获得。

取而代之，我们使用了已发布的社区检查点：

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[它的模型卡](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision)描述了完整的 753B 组装体，256 个专家全部保留。它把每层优先级最高的 64 个专家以 NVFP4 存储，其余 192 个专家以自定义 NF3 格式存储，非专家层以 BF16 存储并按 MXFP8 服务。该检查点约 342 GB，并有针对 96 GB SM120 GPU 的已验证四卡配方。

这个区别重要到必须直说：

> 我们的结果对应的是**社区 MXFP8 + NVFP4 + NF3 混合模型**，不是 Baseten 官方的纯 NVFP4 检查点。

视觉塔和投影器来自 Baseten 的发布版，但文本权重的数值格式和服务运行时不同。之后在 B200 上跑纯 NVFP4 可能会产生不同的延迟，也可能产生不同的答案。

## 冻结的探针

我们复用了 `test/vision-probe.mjs` 和此前视觉轮次中完全相同的测试样本：

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

提示词强制输出六个简短部分：

1. 页面用途；
2. 确切的可见字符串；
3. 输入框及其值/焦点/禁用状态；
4. 错误和浮层等状态信号；
5. 阻碍；以及
6. 诚实的未知项。

两个请求都使用了：

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

这比 MMMU、CharXiv 或完整的计算机使用基准更窄。它问的是这些套件不问的产品问题：**模型能否把一张浏览器截图转化为规划代理所需的简洁、字面的状态描述？**

## 两个答案

Inkling Small 的关键行是：

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

这才是关键的视觉状态链：空值、焦点、红色边框、警告图标、确切消息、阻碍。

GLM-5.2 Vision 写的是：

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

GLM 抓住了语义状态，但丢了两个视觉细节。输入框显示的是激活的浮动标签和红色聚焦/错误轮廓，所以 `focused: no` 是错误判断。它的回答还完全漏掉了红色边框。不过它对 `Next` 的观察很有用：按钮在视觉上是启用状态，但密码为空时点击它无法前进。

两个模型都没有把账户标识理解为下拉菜单。Inkling 称其为账户胶囊；GLM 称其为邮箱输入框。两者都完美读出了 `esokullu@gmail.com`，但都没有把那个向下的箭头转化为可操作的可供性。对浏览器代理来说，OCR 和可供性识别是两种不同的能力。读出标签并不能告诉规划器：点击它会打开账户选择。

## 为什么 GLM 的部分失误仍然是真正的胜利

很容易把它简化成「Inkling 以 5.1 秒对 21.6 秒获胜」。那样就错过了最有意思的部分。

Inkling Small 是被训练来理解图像的。GLM-5.2 不是。它的视觉能力之所以存在，是因为多个独立发布的组件可以被组合起来：

1. Z.ai 发布了 GLM-5.2 的文本权重。
2. Moonshot 随 Kimi K2.6 发布了强大的 MoonViT 视觉塔。
3. Baseten 训练并发布了一个连接两个冻结模型的小型投影器。
4. 一位社区维护者把完整模型重新打包成四 GPU 混合检查点，并提供了自定义运行时。

最终系统在第一次冻结的 WebBrain 探针中就读出了每一个字符串，解释了验证错误，并识别出正确的阻碍。它做到了这一点，而没有联合重新训练庞大的语言主干和视觉编码器。

这是对开放权重作为生态属性、而不只是一个下载复选框的有力论证。GLM-5.2 最初的 OpenRouter 路线仍然只有文本，但对于愿意部署衍生品的运营者来说，这个模型家族实际上已不再局限于文本。同样的通用路线最终也可能让 DeepSeek 或腾讯的纯文本发布获得有用的视觉能力，尽管「接上视觉塔、训练投影器」并不能保证质量。对齐、分词、数据、投影器训练、推理内核和评估依然重要。

## Inkling Small 展示了什么

Inkling Small 是更干净的产品结果。

它的激活参数量不到 GLM 的一半，总参数量约为三分之一，却在这个页面上保持了更强的视觉状态读取。这并不证明小胜大；它说明当多模态训练路径不同时，参数量是一个很差的代理指标。原生图像训练让 Inkling 对焦点和颜色编码的验证线索的读取，比这个特定的事后 GLM 嫁接更好。

这也强化了美国的开放权重叙事。Poolside 最近的 Laguna 发布让美国的开源模型在低成本文本规划上可信得多。Thinking Machines 现在正在更宽的通才层面加入原生图像和音频能力。按消费级硬件标准，Inkling Small 依然庞大，但 12B 激活是一个有意义的服务目标，而且官方基准表显示它在多项推理和多模态评估上出人意料地接近完整的 Inkling。

仍有注意事项。我们测试的是托管预览路线，不是本地权重。一张截图无法确立 OCR 的稳健性、图表推理、多语言 UI 表现，或图像裁剪下的行为。该模型同样漏掉了账户箭头，也没有遵守提示词中关于不确定性的指令。

## GLM 运行的部署笔记

自托管这一侧不是一条命令搞定的托管端点。我们在 **RunPod Secure Cloud** 上部署，使用四块各 96 GB 的 NVIDIA RTX PRO 6000 Blackwell Server Edition GPU。

首次启动包括：

- 下载 213 个检查点文件，约 342 GB；
- 从检查点仓库安装小型 `glm52_vision` 插件；
- 每块 GPU 加载约 84.93 GiB 权重；
- 在 250K 最大模型长度下创建 508,955 token 的 FP8 KV 池；以及
- 编译并预热自定义的 NF3、MXFP8、稀疏注意力和集合通信内核。

发布方预构建的 GHCR 视觉镜像在我们的运行期间拒绝匿名拉取。因此我们使用了公开的 `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` 基础运行时，并在 Pod 内安装了该仓库的视觉插件。端点健康后，它暴露了一个标准的 OpenAI 兼容 `/v1/chat/completions` API。

我们把结果保存在本地，停止了 GPU 工作负载，并删除了基准测试 Pod 及其 500 GB 卷。这是一次一次性的专用部署，所以我们有意不把它的一次性搭建费用呈现成可比的按请求模型价格。

## 反复出现的失败：自信的完整性

两个回答都以这样一行结束：

```text
6) Unknowns: None.
```

但两个回答都不完整。两者都漏掉了邮箱标签的箭头，GLM 还漏掉了红色边框和焦点状态。这正是 WebBrain 的视觉提示词要求列出未知项的原因：规划代理应当知道一次视觉解读何时不确定。

模型反而把 `Unknowns` 当成一个要勾掉的框。这种行为比单纯的 OCR 失误更危险，因为它让下游规划器没有理由去对照 DOM 或无障碍树。因此，生产环境中的代理应当继续把视觉与结构化的页面读取合并起来，而不是把一段自信的截图描述当作事实基准。

## 结论

**Inkling Small 赢得这张冻结截图。** 它追平了 GLM 完美的可见文本召回，捕捉到了更多错误呈现，正确判断了焦点状态，并在我们测试的路线上返回得快得多。

**GLM-5.2 Vision 依然通过了那个关键测试。** 一个第三方开源衍生品让一个以文本为主的 744B 级主干获得了可用的截图理解。社区混合模型在这里不如 Inkling Small 视觉精确，但它足够准确，足以帮助浏览器规划器：文本精确、页面用途正确、错误正确、阻碍正确、没有捏造的标签。

更宏观的结论对开源模型生态的双方都是鼓舞。美国的发布正变得真正有竞争力且原生多模态。中国的开源主干越来越强——也越来越开放——足以成为其原始 API 路线并未暴露的能力的平台。差距在缩小，但路线很重要：原生多模态训练今天产生了更好的答案；开源组合让那个令人意外的答案成为可能。

原始产物：

- [Inkling Small 结果](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Inkling Small 评估](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [GLM-5.2 Vision 结果](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [GLM-5.2 Vision 评估](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [GLM-5.2 Vision 部署记录](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>方法学局限。</strong> 一张截图是一个探针，不是通用的视觉基准。它有用是因为这个测试样本同时检验了精确 OCR、表单状态、颜色编码的验证、语义阻碍和一个小的可操作箭头。换一个页面就可能逆转一个狭窄的排名。该结果支持路由决策和后续测试；它并不确立一个通用的多模态层级。
</div>

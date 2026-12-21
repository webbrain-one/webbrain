---
title: >
  六款平价 Qwen 视觉模型对比：OpenRouter 上 600 次请求，54 美分
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  我们把 OpenRouter 上当前所有低于一美元的 Qwen 视觉模型跑了一遍 WebBrain 的 100 例浏览器视觉基准测试。Qwen3-VL-32B Instruct 在质量上胜出，MoE 30B-A3B 以两倍速度追平它，而 thinking 变体多计费四到五倍的输出 token，收益却微乎其微。
excerpt: >
  稠密 32B Instruct 以 69 次严格通过摘得质量桂冠。MoE 30B-A3B 落后一次通过，延迟却只有一半。两个 thinking 变体的输出 token 成本高出 4-5 倍，并没有击败各自的 instruct 兄弟——只有 8B 例外，thinking 在那里值 13 次通过。
titleTag: >
  OpenRouter 上六款平价 Qwen 视觉模型对比 - WebBrain 博客
ogTitle: >
  OpenRouter 上六款平价 Qwen 视觉模型对比
ogDescription: >
  600 次图像请求，零错误，总计 54 美分。Qwen 廉价视觉模型真正拉开差距的地方：延迟、输出 token 消耗，以及 30B 以下的一道硬坎。
twitterTitle: >
  OpenRouter 上六款平价 Qwen 视觉模型对比
twitterDescription: >
  Qwen3-VL-32B Instruct 以每次完整运行 $0.02 的代价赢得我们的 100 例浏览器基准测试。thinking 变体的 token 计费高出 4-5 倍。完整表格见内文。
keywords:
  - Qwen3-VL
  - OpenRouter
  - vision model benchmark
  - browser agent
  - qwen3.5-35b-a3b
  - Qwen3-VL-32B Instruct
  - Qwen3-VL-30B-A3B
  - reasoning models
  - vision language model
  - WebBrain
tags:
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **给浏览器智能体装上眼睛，并不需要昂贵的 API。** 我们把 OpenRouter 上 Qwen 当前全部六款低于一美元的视觉模型送进我们的 [100 例浏览器视觉基准测试](https://github.com/webbrain-one/webbrain/tree/main/test/vision)——同样的截图、同样的生产环境六段式提示词、同样的用于评估 WebBrain 自身视觉子系统的严格评分标准。全部 600 次请求零错误完成，整个扫描只花了 **$0.53**。稠密的 Qwen3-VL-32B Instruct 在质量上胜出。它的 MoE 兄弟以两倍速度追平它。而两个 "thinking" 变体多计费四到五倍的输出 token，换来的收益一只手数得过来。
---

## 参赛阵容

六个模型 ID，均在 2026 年 8 月 22 日通过同一个 OpenRouter 账户调用。价格为 OpenRouter 每百万 token 的标价：

| 模型 | 架构 | 输入 / 1M tok | 输出 / 1M tok |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | 稠密 VL，8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | 稠密 VL，8B + 推理 | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | MoE VL，~3B 激活 | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | MoE VL，~3B 激活 + 推理 | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | 稠密 VL，32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | MoE 通才（文本+图像+视频） | $0.25 | $1.25 |

注意那张表里缺了什么：任何昂贵的模型。最贵的一行每 1K 输入 token 只花四分之一美分。这就是平价档，问题在于能力在这一档还剩多少。

## 结果

每个模型都按照 WebBrain 的生产截图契约看到了全部 100 例：temperature 0，最多 800 token，六个必填段落，针对预期事实的严格评分标准。严格通过意味着完整契约加上该例的加权事实都被恢复，且没有关键性矛盾。

| 模型 | 严格通过 | 平均评分 | 平均延迟 | 输出 token | 成本 / 100 例运行 |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

有三点格外显眼。

**第一名其实是伪装的平局。** 稠密 32B 比 MoE 30B-A3B 高一次严格通过和半分评分。但 MoE 在 2.2 秒内作答，稠密模型需要 4.6 秒。对于一个盯着自己截图的交互式浏览器智能体，延迟会在任务的每一步上叠加；生产循环我们会选 MoE，追求每次请求最高精度时选稠密模型。

**通才打不过专才。** Qwen3.5-35B-A3B 是旗舰形态的选项——更大的上下文级别、视频输入、最新一代。在浏览器界面上它只排第三，落后于两个专用 VL 兄弟，同时烧掉它们 2-4 倍的输出 token。如果你的工作负载是截图，经过 VL 调优的那几行就是更好也更便宜。

**8B instruct 是另一种产品。** 48 次严格通过让它落后领先者二十个百分点，而其失败曲线的形状比平均值更要紧，下面我们会讲到。

## 多花的钱买到了什么

按难度分档的严格通过率（每档 20 例）：

| 档位 | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 简单 | 60% | 65% | 70% | 65% | 70% | 80% |
| 基础 | 65% | 70% | 80% | 80% | 75% | 70% |
| 中等 | 50% | 65% | 70% | 65% | 80% | 60% |
| 进阶 | 35% | 55% | 60% | 50% | 65% | 70% |
| 困难 | 30% | 50% | 60% | 50% | 55% | 55% |

8B instruct 恰好在浏览器智能体最需要帮助的地方跌下悬崖：复杂的覆盖层、被遮挡的控件、状态含糊的界面。30B 及以上的每个模型在五个档位上都守住了大约 55-70% 的下限。30B 以下，只有 thinking 变体保持了这种形态。

## Thinking：8B 上值得，30B 上不值

这是整组实验里最干净的一次，因为两个尺寸都成对提供 instruct/thinking 检查点：

- **8B 上：** thinking 带来 **+13 次严格通过**（61 对 48）。如果你被困在小模型上，推理检查点确实能挽救困难案例——进阶档从 35% 跳到 55%。
- **30B 上：** thinking *丢掉*了六次通过（62 对 68）。额外 token 买来的东西里，也包括在简单界面上的过度思考。

无论哪种情况你都得付账：thinking 变体输出的补全 token 是其 instruct 兄弟的 **4-5 倍**（8B 上 75.5K 对 14.9K；30B 上 68.5K 对 17.1K），运行慢约三倍，按标价每次运行的成本大约贵八倍。

给想复现这套测试的人一个测量上的提醒：我们的测试框架记录的是 OpenAI 风格的 `reasoning_content`，而 OpenRouter 在它自己的 `reasoning` 字段下流式返回推理内容，所以我们抓到的推理文本是空的，尽管 token 用量清楚地表明推理发生了并被计费。评分只基于最终内容计算，这是公平的——但请把已提交结果中的 "reasoning chars" 字段按约定视为零，而不是观测到的零。

## 它们共同的失败之处

按类别的严格通过率暴露出共同的盲区，这一档位无论多少参数都没能解决：

| 类别 | 六者最佳 | 六者最差 |
| --- | ---: | ---: |
| form-validation | 20%（两个模型） | 0%（四个模型） |
| modal-overlay | 20%（两个模型） | 0%（四个模型） |
| multilingual-OCR | 40%（35B 通才） | 0%（三个模型） |
| calendar | 100% | 20%（8B instruct） |
| checkout | 80% | 20%（8B instruct） |
| consent-banner | 100% | 0%（8B instruct） |

表单校验和模态覆盖层在所有模型上都很惨烈——而这些恰恰是自动化智能体最需要可靠视觉的状态，整个平价档基本都错失它们。相比之下，toast 通知、数据表格和图表读取几乎处处都是 100% 的送分题。

100 例中有十八例在**六个模型上全部失败**。这就是这一价位档今天诚实的下限，也是一个有用的目标清单，可用于像[我们那款 450M 浏览器专用模型](/blog/tiny-vision-models-compared-ii)这样的微调。

最后讲一个：在 001 号案例——一个普普通通的登录界面——上，唯一拿到满分的模型是 8B instruct，也就是整体表现最差的那个。比它大的每个兄弟都漏掉了细节。小模型不可靠；排名也一样。

## 你该调用哪一个

- **生产浏览器智能体：** Qwen3-VL-30B-A3B Instruct —— 中位延迟 2.2 s、每千张截图约 $0.24，达到第 90 百分位精度。
- **每次请求最高精度：** Qwen3-VL-32B Instruct，多一次通过，慢一倍。
- **困在 10B 以下：** 毫不犹豫地选 thinking 变体——这里是唯一在困难页面上不崩掉的小模型。
- **视觉工作负载请跳过：** Qwen3.5-35B-A3B（好模型，错工具）以及 30B 及以上的两个 thinking 变体（花更多钱拿更低分）。

完整的测试框架——截图、预期事实、评分代码，以及六个已提交的结果目录——都在 GitHub 的 [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision)。

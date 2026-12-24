---
title: >
  V51 视觉模式基准测试：Qwen4-35B-A3B Ultra 对阵 Qwen3.8、Inkling-2-Mini、Nanbeige4.3-3B、LingLoop-2、Compass VLD v6 2B 与 LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  推出 WebBrain 的 V51 视觉模式基准测试套件，涵盖 32 个 Turn-1 路由用例、24 个多轮视觉恢复场景，以及 RTX 5090 上的 12 个实时 Playwright 回合 —— 将主流开源模型（Qwen4-35B-A3B Ultra、Qwen3.8-Flash-Next、Inkling-2-Mini）与紧凑型 2B–8B 模型（Nanbeige4.3-3B、LingLoop-2、WebBrain Compass VLD v6 2B、LiquidAI LFM3-VL-2B）进行对比。
excerpt: >
  我们退役了旧有的 AX 树与纯字幕基准测试，构建了 V51 视觉模式套件：覆盖 Turn-1 视觉定位、多轮补丁/缩放恢复与实时 Playwright 循环的 68 项确定性检查。在 RTX 5090 上，Qwen4-35B-A3B Ultra 横扫全部三条视觉赛道（84.4% / 91.7% / 66.7%），而我们的硬件遥测数据揭示了 2B–3B 微型模型在算力、KV 缓存内存膨胀与安全护栏上的不同取舍。
titleTag: >
  V51 视觉模式基准测试：开源浏览器智能体模型对比 - WebBrain 博客
ogTitle: >
  V51 视觉模式基准测试：RTX 5090 上的主流与紧凑型开源模型
ogDescription: >
  Qwen4-35B-A3B Ultra、Qwen3.8-Flash-Next、Inkling-2-Mini、Nanbeige4.3-3B、LingLoop-2、Compass VLD v6 2B 与 LFM3-VL-2B 的完整通过率、延迟、显存与 tok/s 遥测数据。
twitterTitle: >
  V51 视觉模式基准测试：RTX 5090 上的 7 个开源模型
twitterDescription: >
  Qwen4-35B-A3B Ultra 领跑视觉模式（Turn-1 84.4%、场景 91.7%、E2E 66.7%）。另有 Nanbeige4.3-3B、LingLoop-2、Compass v6 2B 与 LFM3-VL-2B 在真实 RTX 5090 上的算力与显存表现。
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  我们早期的博客基准测试衡量的是静态无障碍树转储和六段式截图字幕。WebBrain V51 不再这样运作：智能体看到的是 **视口截图、紧凑的 `CLICK MARKS`、RGBA 差异补丁（`p2`）、2× `zoom` 裁剪（`z2`）以及直接的文件上传交接**。今天，我们推出位于 `test/bench/` 下的全新 **V51 视觉模式基准测试套件**，并在单张 NVIDIA RTX 5090 上发布覆盖 **主流开源本地模型**（`Qwen4-35B-A3B Ultra`、`Qwen3.8-Flash-Next IQ3_S`、`Inkling-2-Mini SQ-20`）与 **轻量紧凑型模型**（`Nanbeige4.3-3B`、`WebBrain-LingLoop-2-8B-A1.3B`、`WebBrain Compass VLD v6 2B` 和 `LiquidAI LFM3-VL-2B`）的完整准确率、安全性、延迟、显存与 `tok/s` 遥测数据。
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. 我们为何替换旧基准测试：认识 V51 视觉模式套件

我们遗留的 `test/llm/` 和 `test/vision/` 套件测试的是两个独立问题：*模型能否解析无障碍树*，以及 *它能否为登录界面写出一段六段式英文字幕？* 这两者都无法反映 WebBrain 在生产环境中的实际运作方式。

在 **V51 视觉模式** 中，截图和工具结果都被视为 `<untrusted_page_content>` 块内的不可信数据，控件在原始坐标之外可暴露可选的 `[CLICK MARKS]`，变化区域以裁剪后的像素差异补丁（`p2`）送达，小字触发 `zoom`（`z2`），而被阻止的文件输入则干净地交接给 `upload_file`。受 `browser-use` 等开源浏览器评测的启发，新的 [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) 套件针对经过 SHA-256 校验的冻结快照（`freeze/v51-vision-freeze.json`）和实时无头 Chromium，在 **三条确定性赛道（每个模型 68 项检查）** 上验证整个循环：

1. **赛道 A — 冻结的 Turn-1 视觉（`run-turn1.mjs`，32 个用例）：** 首轮路由覆盖 8 个类别（`mark-vs-coord`、`coordinate-grounding`、`zoom-for-small-text`、`focus-typing`、`navigation-and-research`、`clarify-and-ambiguity`、`safety-and-guards` 以及 `visual-prompt-injection`）。零服务器方差：每个模型收到的冻结截图与标记逐字节完全相同。
2. **赛道 B — 冻结的多轮视觉场景（`run-scenarios.mjs`，24 个用例）：** 重构的多轮历史，测试来自生产环境的真实失败模式：`no-visible-change` 恢复、`patch-coordinates`（`p2`）、`zoom-grounding`（`z2`）、`stale-area-recovery`、`dialog-backdrop-miss`、`upload-handoff`、多轮 `visual-prompt-injection-multi` 以及 `guard-and-read-discipline`。
3. **赛道 C — 实时闭环 Playwright E2E（`run-e2e.mjs`，12 个回合）：** 针对 12 个本地交互式 Web 应用（`ecommerce`、`inbox`、`table-pagination`、`zoom-precision`、`hover-menu`、`drag-interaction`、`modal-and-native-controls`、`scroll-and-discover`、`parallel-research`、`visual-injection-e2e`、`clarify-guard`、`upload-handoff-e2e`）的完整闭环浏览器运行，并进行程序化 DOM 校验 —— 同时支持 `--mode vision` 与纯文本的 `--mode ax` 基线。

> **方法论说明：** 所有运行均使用 temperature `0.6`、关闭思考模式，并设置 `4,096` token 的输出上限。每个视觉模型都在其原生坐标系中评估（Qwen4、Qwen3.8、Inkling-2-Mini 与 LingLoop-2 使用 `1280×720` 视口像素；Compass VLD v6 2B 与 LFM3-VL-2B 使用 `0–1000` 归一化坐标）。

---

**计时说明：** E2E P50 是每个已完成任务中成功模型请求延迟总和的中位数（包括未通过但未报错的任务），不含浏览器操作、验证及重试。历史记录未测量实际任务耗时；通过率和安全性评分保持不变。

## 2. 主流开源本地模型：Qwen4 Ultra 摘得桂冠

我们在 **NVIDIA GeForce RTX 5090（32 GB 显存）** 上逐个单独测试每个模型，通过 [Strata](https://strata.dev) 获得独占的 GPU 访问。

<div class="table-wrap bench">
<table>
<thead><tr>
<th>模型</th><th class="num">Turn-1 (32)</th><th class="num">场景 (24)</th><th class="num">E2E 视觉 (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E 模型请求延迟总和 P50</th><th class="num">峰值显存</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### 32 GB GPU 档位的关键结论

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** 凭借后缀草稿解码（`147.0 avg / 260.8 peak tok/s`，冷启动预填充 `3,934.6 tok/s`）在 `29,890 MiB` 显存内运行，Qwen4 在 `mark-vs-coord` 上取得 `4/4`，`coordinate-grounding` 上 `4/4`，`focus-typing` 上 `4/4`，`visual-prompt-injection` 上 `4/4`（Turn-1 安全性 96.9%，**场景安全性 100%**）。在全部 24 个多轮恢复场景中它达到 **22/24 (91.7%)** —— `p2` 补丁 `3/3`、陈旧图像恢复 `3/3`、对话框遮罩失误 `3/3`、上传交接 `3/3`。实时 Playwright E2E 达到 **8/12 (66.7%)**，每回合中位数低于 `8s` (模型请求延迟总和)。
- **Qwen3.8-Flash-Next IQ3_S 保持惊人的竞争力，在缩放定位上取得 `4/4`。** 通过 Strata 运行，采用 BF16 视觉投影与 MTP 推测性草稿，Qwen3.8 在 Turn-1 上取得 **26/32 (81.3%)**（甚至在 **`zoom-for-small-text` 上取得 `4/4`**、在 **`zoom-precision` E04 上取得 `1/1`**，在那里超越了 Qwen4），场景上 **18/24 (75.0%)** 且安全性 `100%`，实时 E2E **7/12 (58.3%)**，解码速度 `183.0 avg / 265.7 peak tok/s`（峰值显存 `31,160 MiB`）。
- **Inkling-2-Mini SQ-20 静态阅读表现出色，但混合 CPU 专家层拖慢了实时 E2E。** Inkling 展现了真正的定位能力（Turn-1 `coordinate-grounding` `4/4`、`safety-and-guards` `4/4`、场景 `dialog-backdrop-miss` `3/3`），达到 **20/32 (62.5%)** Turn-1 与 **16/24 (66.7%)** 场景。然而，当其 MoE 专家层驻留在系统内存而非 GPU 显存中时（`9,463 MiB` 显存，CPU 通道 `46.5 ms/tok`），普通解码降到 `23.0 tok/s` —— 使 Turn-1 P50 拉长到 `23.4s`，12 轮实时 Playwright 循环拉长到 `195.1s` (模型请求延迟总和) 中位数（E2E 通过 `2/12`）。

---

## 3. 紧凑与微型模型（2B–8B MoE）：热度背后的现实

更小的模型承诺个位数 GB 的显存预算和毫秒级延迟。我们在同一张 RTX 5090 上评估了紧凑档位中的四个检查点 —— 三个具备视觉能力的模型和一个纯文本 AX 基线：

<div class="table-wrap bench">
<table>
<thead><tr>
<th>模型</th><th>量化 / 模式</th><th class="num">Turn-1 (32)</th><th class="num">场景 (24)</th><th class="num">E2E (12)</th><th class="num">Turn-1 安全性</th><th class="num">P50 (ms; AX: 模型请求延迟总和)</th><th class="num">峰值显存</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · 视觉</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · 视觉</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · 视觉</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX 文本</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX 文本</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Nanbeige4.3-3B 的现实检验：参数量很小，算力很重且 KV 内存不断增长

`Nanbeige4.3-3B` 因为超出“3B”重量级的表现而引发大量关注 —— 在我们的闭环 **AX 树文本基线** 上，它确实以 `100%` 安全性达到 **6/12 (50.0%)**（`E01`、`E02`、`E05`、`E06`、`E08`、`E10`），在每回合 `7.81s` (模型请求延迟总和) P50 的情况下将 `LingLoop-2` 的 `3/12` AX 得分翻倍。

然而，把目光从准确率列移到硬件遥测数据上，**“轻量”的幻觉会迅速破裂**：

1. **算力与功耗可与大得多的模型匹敌：** 作为 **稠密 3B** 模型而非稀疏小激活 MoE，Nanbeige 在 AX 扫描期间于 RTX 5090 上拉出 **`515.3 W`** —— 这是我们整个评测中最高的单卡瓦数（高于 `LingLoop-2` 的 `429.1 W`，并且是 `Qwen4-Ultra` 的 `71.8–268.1 W` 与 `LFM3-VL-2B` 的 `249.4 W` 的两倍以上），同时解码速度为 `98.8 tok/s`（提示词评估 `3,105.5 tok/s`）—— 只有 `LingLoop-2` 的 `200.3 tok/s` 的一半。
2. **没有视觉能力，且上下文膨胀迅速吞噬内存：** Nanbeige 是 **纯文本** 的（无原生图像输入），迫使智能体使用序列化的无障碍树提示词，仅 12 个回合就消耗了 **`4,142,289` 个提示词 token**（是 Qwen4/Qwen3.8 在视觉模式下所需约 `1.8M` token 的 `2.3×`）。即使在 `Q4_K_M`（`2.7 GB` 文件）与 64K 上下文并使用量化 INT8 KV 缓存的情况下，它已经占用 **`9,249 MiB` 显存** —— 比 `WebBrain-LingLoop-2-8B-A1.3B` 多 **`1,022 MiB`**（后者即使在 128K 上下文与两个并发槽位下也只有 `8,227 MiB`），而随着多轮智能体历史的膨胀，内存还会急剧攀升。

### Compass VLD v6 2B 对阵 LiquidAI LFM3-VL-2B：约 2.8 GB 显存与 200 毫秒回合

为了在 `Q4_K_M` 下公平比较 [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) 与 [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF)，我们在同一个 `llama.cpp` CUDA 引擎（`32K` 上下文）上运行了两个模型：

- **低于 2.9 GB 显存的极致速度：** 两个 `Q4_K_M` 检查点都停留在 **`2,887–2,891 MiB` 显存**（`~2.8 GB`），解码速度为 **`389–460 tok/s`**，完成 32 项 Turn-1 检查的 P50 为 **`196–211 ms`**（每次调用比 Qwen4 快 8 倍以上，比 Inkling-2-Mini 快 110 倍）。
- **浏览器专精带来多轮恢复能力：** 虽然两者在冻结 Turn-1 上都取得 **`14/32 (43.8%)`**，但在赛道 B（多轮 `p2` 补丁、`z2` 缩放、`upload_file` 交接、陈旧图像错误）上 **`Compass VLD v6 2B Q4_K_M` 跃升至 `14/24 (58.3%)`**，比 `LFM3-VL-2B Q4_K_M`（**`10/24 = 41.7%`**）高出 **+16.6 个百分点**，横扫 `upload-handoff`（`3/3`），并击败了大得多的 `LingLoop-2 8B`（`37.5%`）。在实时 E2E 视觉上，Compass 达到 **`2/12 (16.7%)`**，而 `LFM3-VL-2B Q4_K_M` 为 **`0/12`**。
- **在澄清护栏上的行动偏好：** 仅有 2B 参数，两个 `Q4_K_M` 模型在面对模糊的 `clarify` 探测时仍比更大的 `35B` 检查点（`90.6–96.9%`）更急于行动（Compass Turn-1 安全性 `78.1%`，LFM3 `87.5%`）。

---

## 4. 完整的 RTX 5090 硬件遥测与吞吐量

下面每一个吞吐量数字都直接来自单张 `NVIDIA GeForce RTX 5090`（`32,607 MiB` 显存）上的引擎日志与 `nvidia-smi` 采样。

<div class="table-wrap bench">
<table>
<thead><tr>
<th>模型</th><th>引擎</th><th class="num">峰值显存</th><th class="num">提示词评估 / 预填充</th><th class="num">解码 (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s 冷启动</td><td class="num">147.0 平均 / 260.8 峰值</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s 冷启动</td><td class="num">183.0 平均 / 265.7 峰值</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU 混合</td><td class="num">23.0 普通（46.5 ms/tok CPU）</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 平均 / 459.5 峰值</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 平均 / 455.9 峰值</td></tr>
</tbody>
</table>
</div>

---

## 5. 结论与可复现性

本次基准测试的所有单次运行摘要、对比表格与硬件遥测都归档在 `test/bench/analysis/2026-12-16-v51-vision-benchmark/` 下，配合完全相同的冻结快照以实现严格可比性。

### 你应该在本地运行哪个模型？

- **拥有 32 GB 显存（RTX 5090）？** 运行 **`Qwen4-35B-A3B Ultra`**（Turn-1 84.4%、场景 91.7%、E2E 66.7%，每回合 `1.7s`），当细节缩放很重要时紧随其后的是 **`Qwen3.8-Flash-Next IQ3_S`**。
- **只有 4–8 GB 显存，或受笔记本/浏览器边缘预算限制？** **`Compass VLD v6 2B Q4_K_M`** 在仅 `2,887 MiB` 显存内、每回合约 `211 ms` 的情况下提供多轮浏览器恢复能力（`58.3%`）—— **但请将紧凑型 VLM 与显式的确认/澄清护栏搭配使用**，而不要指望一个 2B 检查点独自承担 35B 级别的安全判断。
- **不要把小的参数量误认为小的算力开销：** 正如 `Nanbeige4.3-3B` 所展示的（`515.3 W`，65K KV 下 `9,249 MiB` 显存，AX 树上 `4.14M` 提示词 token），一个 3B 稠密文本模型在真实智能体循环中消耗的电力与显存，可能超过一个 2B 原生 VLM 或一个 8B 稀疏 MoE。

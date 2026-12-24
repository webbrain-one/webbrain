---
title: >
  V51 Vision-Mode Benchmark: Qwen4-35B-A3B Ultra so với Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Giới thiệu bộ benchmark Vision-Mode V51 của WebBrain trên 32 trường hợp định tuyến Turn-1, 24 kịch bản khôi phục hình ảnh multi-turn và 12 episode Playwright trực tiếp trên RTX 5090 — so sánh các mô hình mã nguồn mở lớn (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) bên cạnh các mô hình gọn 2B–8B (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  Chúng tôi đã cho nghỉ hưu các benchmark AX-tree và caption-only cũ và xây dựng bộ V51 Vision-Mode: 68 kiểm tra tất định bao phủ grounding Turn-1, khôi phục patch/zoom multi-turn và các vòng Playwright trực tiếp. Trên RTX 5090, Qwen4-35B-A3B Ultra quét sạch cả ba track Vision (84.4% / 91.7% / 66.7%), trong khi telemetry phần cứng của chúng tôi cho thấy vì sao các mô hình 2B–3B nhỏ đánh đổi compute, RAM phình của KV-cache và các guardrail an toàn theo những cách khác nhau.
titleTag: >
  V51 Vision-Mode Benchmark: So sánh các mô hình Browser Agent mã nguồn mở - Blog WebBrain
ogTitle: >
  V51 Vision-Mode Benchmark: Các mô hình mã nguồn mở lớn & gọn nhẹ trên RTX 5090
ogDescription: >
  Toàn bộ pass rate, độ trễ, VRAM và telemetry tok/s cho Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B và LFM3-VL-2B.
twitterTitle: >
  V51 Vision-Mode Benchmark: 7 mô hình mở trên RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra dẫn đầu Vision Mode (84.4% Turn-1, 91.7% Scenario, 66.7% E2E). Cùng câu chuyện compute & VRAM thực tế trên RTX 5090 về Nanbeige4.3-3B, LingLoop-2, Compass v6 2B và LFM3-VL-2B.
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
  Các benchmark cũ trên blog của chúng tôi đo đạc những bản dump Accessibility-Tree tĩnh và caption screenshot gồm 6 phần. WebBrain V51 không còn hoạt động như vậy nữa: agent nhìn thấy **chụp màn hình viewport, `CLICK MARKS` gọn nhẹ, các patch chênh lệch RGBA (`p2`), ảnh cắt `zoom` 2× (`z2`) và bàn giao upload file trực tiếp**. Hôm nay chúng tôi giới thiệu **bộ benchmark V51 Vision-Mode** mới dưới `test/bench/` và công bố đầy đủ telemetry về độ chính xác, an toàn, độ trễ, VRAM và `tok/s` trên các **mô hình local mã nguồn mở lớn** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) và các **mô hình gọn nhẹ** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B`, và `LiquidAI LFM3-VL-2B`) trên một chiếc NVIDIA RTX 5090 duy nhất.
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

## 1. Vì sao chúng tôi thay thế các benchmark cũ: làm quen với bộ V51 Vision-Mode

Các suite cũ `test/llm/` và `test/vision/` của chúng tôi kiểm tra hai câu hỏi tách biệt: *một mô hình có thể phân tích một accessibility tree hay không*, và *nó có thể viết một caption tiếng Anh 6 phần cho màn hình đăng nhập hay không?* Không câu nào phản ánh cách WebBrain thực sự vận hành trong production.

Trong **V51 Vision Mode**, screenshot và kết quả tool đều được coi là dữ liệu không đáng tin cậy bên trong các khối `<untrusted_page_content>`, các control expose `[CLICK MARKS]` tùy chọn cùng với tọa độ thô, các vùng thay đổi được gửi tới dưới dạng pixel-diff patch đã cắt (`p2`), text nhỏ kích hoạt `zoom` (`z2`), và các input file bị chặn bàn giao sạch sẽ cho `upload_file`. Lấy cảm hứng từ các đánh giá browser mã nguồn mở như `browser-use`, bộ [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) mới xác minh toàn bộ vòng lặp qua **ba track tất định (68 kiểm tra cho mỗi mô hình)** so với một snapshot đóng băng đã được xác minh SHA-256 (`freeze/v51-vision-freeze.json`) và Chromium headless trực tiếp:

1. **Track A — Frozen Turn-1 Vision (`run-turn1.mjs`, 32 trường hợp):** Định tuyến ở lượt đầu tiên qua 8 hạng mục (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards`, và `visual-prompt-injection`). Không có sai lệch từ server: mọi mô hình nhận screenshot và mark đóng băng giống hệt từng byte.
2. **Track B — Frozen Multi-Turn Vision Scenarios (`run-scenarios.mjs`, 24 trường hợp):** Các lịch sử multi-turn được dựng lại nhằm kiểm thử những failure mode thực tế từ production: khôi phục `no-visible-change`, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, `visual-prompt-injection-multi` multi-turn, và `guard-and-read-discipline`.
3. **Track C — Live Closed-Loop Playwright E2E (`run-e2e.mjs`, 12 episode):** Chạy browser closed-loop đầy đủ trên 12 web app tương tác cục bộ (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) với xác minh DOM bằng chương trình — hỗ trợ cả `--mode vision` lẫn baseline `--mode ax` chỉ dùng text.

> **Ghi chú về phương pháp:** Tất cả các lần chạy sử dụng temperature `0.6`, thinking tắt và giới hạn đầu ra `4,096` token. Mỗi mô hình Vision được đánh giá trong hệ tọa độ gốc của nó (`1280×720` pixel viewport cho Qwen4, Qwen3.8, Inkling-2-Mini và LingLoop-2; tọa độ chuẩn hóa `0–1000` cho Compass VLD v6 2B và LFM3-VL-2B).

---

**Làm rõ phép đo thời gian:** E2E P50 là trung vị tổng độ trễ của các yêu cầu mô hình thành công trong mỗi episode đã kết thúc, bao gồm cả episode không đạt nhưng không lỗi. Không tính thao tác trình duyệt, xác minh hoặc thử lại. Thời gian thực hiện tác vụ thực tế không được ghi lại; điểm thành công và an toàn không thay đổi.

## 2. Các mô hình local mã nguồn mở lớn: Qwen4 Ultra giành ngôi vương

Chúng tôi đã kiểm thử từng mô hình một cách riêng lẻ trên **NVIDIA GeForce RTX 5090 (32 GB VRAM)** với quyền truy cập GPU độc quyền qua [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Mô hình</th><th class="num">Turn-1 (32)</th><th class="num">Kịch bản (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E tổng độ trễ yêu cầu mô hình P50</th><th class="num">VRAM đỉnh</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Những điểm rút ra chính từ nhóm GPU 32 GB

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Với suffix drafting (`147.0 avg / 260.8 peak tok/s` decode, `3,934.6 tok/s` cold prefill) trong `29,890 MiB`, Qwen4 quét `4/4` ở `mark-vs-coord`, `4/4` ở `coordinate-grounding`, `4/4` ở `focus-typing` và `4/4` ở `visual-prompt-injection` (96.9% Turn-1 safety, **100%** Scenario safety). Trên toàn bộ 24 kịch bản khôi phục multi-turn đạt **22/24 (91.7%)** — `3/3` ở patch `p2`, `3/3` ở khôi phục ảnh cũ, `3/3` ở dialog backdrop misses và `3/3` ở upload handoff. Live Playwright E2E đạt **8/12 (66.7%)** với median dưới `8s` (tổng độ trễ yêu cầu mô hình) mỗi episode.
- **Qwen3.8-Flash-Next IQ3_S vẫn cực kỳ cạnh tranh với `4/4` zoom grounding.** Chạy qua Strata với BF16 vision projection và MTP speculative drafting, Qwen3.8 đạt **26/32 (81.3%)** ở Turn-1 (thậm chí **`4/4` ở `zoom-for-small-text`** và **`1/1` ở `zoom-precision` E04**, ở đó vượt cả Qwen4), **18/24 (75.0%)** ở Scenarios với `100%` safety, và **7/12 (58.3%)** ở live E2E với `183.0 avg / 265.7 peak tok/s` decode (`31,160 MiB` peak VRAM).
- **Inkling-2-Mini SQ-20 đọc ảnh tĩnh tốt, nhưng hybrid CPU experts bóp nghẹt live E2E.** Inkling cho thấy grounding thực sự (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` Scenario `dialog-backdrop-miss`), đạt **20/32 (62.5%)** Turn-1 và **16/24 (66.7%)** Scenarios. Tuy nhiên, khi các MoE expert của nó nằm trong system RAM thay vì GPU VRAM (`9,463 MiB` VRAM, CPU lane `46.5 ms/tok`), decode thường rơi xuống `23.0 tok/s` — kéo Turn-1 P50 lên `23.4s` và vòng Playwright 12-turn trực tiếp lên median `195.1s` (tổng độ trễ yêu cầu mô hình) (`2/12` E2E pass).

---

## 3. Các mô hình gọn & siêu nhỏ (2B–8B MoE): sự thật đứng sau hiệu ứng truyền thông

Các mô hình nhỏ hơn hứa hẹn ngân sách VRAM một chữ số và độ trễ cỡ millisecond. Chúng tôi đã đánh giá bốn checkpoint trong nhóm compact — ba mô hình có Vision và một baseline AX chỉ dùng text — trên cùng chiếc RTX 5090:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Mô hình</th><th>Quant / Chế độ</th><th class="num">Turn-1 (32)</th><th class="num">Kịch bản (24)</th><th class="num">E2E (12)</th><th class="num">An toàn Turn-1</th><th class="num">P50 (ms; AX: tổng độ trễ yêu cầu mô hình)</th><th class="num">VRAM đỉnh</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Kiểm chứng thực tế với Nanbeige4.3-3B: số tham số ít, compute nặng & RAM KV phình to

`Nanbeige4.3-3B` tạo ra rất nhiều hào hứng vì đánh vượt hạng cân "3B" — và trên **baseline text AX-tree closed-loop** của chúng tôi, mô hình này thực sự đạt **6/12 (50.0%)** với `100%` safety (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), gấp đôi điểm AX `3/12` của `LingLoop-2` ở `7.81s` (tổng độ trễ yêu cầu mô hình) P50 mỗi episode.

Tuy nhiên, hãy nhìn xuống dưới cột độ chính xác vào telemetry phần cứng, và **ảo tưởng về sự "nhẹ ký" rạn nứt rất nhanh**:

1. **Compute & điện năng tiêu thụ sánh ngang các mô hình lớn hơn nhiều:** Là một mô hình **dense 3B** thay vì MoE sparse có phần tham số active nhỏ, Nanbeige rút **`515.3 W`** trên RTX 5090 trong suốt AX sweep — mức công suất đơn lẻ cao nhất trong toàn bộ chiến dịch của chúng tôi (vượt `LingLoop-2` ở `429.1 W` và hơn gấp đôi `71.8–268.1 W` của `Qwen4-Ultra` cùng `249.4 W` của `LFM3-VL-2B`), trong khi decode ở `98.8 tok/s` (`3,105.5 tok/s` prompt eval) — bằng một nửa `200.3 tok/s` của `LingLoop-2`.
2. **Không có Vision, và phình ngữ cảnh ngốn RAM rất nhanh:** Nanbeige là mô hình **chỉ có text** (không có input ảnh gốc), buộc agent phải dùng prompt Accessibility-Tree đã serialize, thiêu rụi **`4,142,289` prompt token** chỉ trong 12 episode (`2.3×` số token ~`1.8M` mà Qwen4/Qwen3.8 cần ở Vision Mode). Ngay cả ở `Q4_K_M` (file `2.7 GB`) và 64K context với KV cache lượng tử hóa INT8, nó đã chiếm **`9,249 MiB` VRAM** — **nhiều hơn `1,022 MiB`** so với `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB`, thậm chí ở 128K context với hai slot đồng thời), và bộ nhớ tăng vọt khi lịch sử agent multi-turn phình to.

### Compass VLD v6 2B vs LiquidAI LFM3-VL-2B: ~2.8 GB VRAM và mỗi turn chỉ 200 ms

Để so sánh [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) và [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) một cách công bằng ở `Q4_K_M`, chúng tôi chạy cả hai mô hình trên cùng engine `llama.cpp` CUDA (context `32K`):

- **Tốc độ chóng mặt dưới 2.9 GB VRAM:** Cả hai checkpoint `Q4_K_M` nằm ở **`2,887–2,891 MiB` VRAM** (`~2.8 GB`) và decode ở **`389–460 tok/s`**, hoàn thành 32 Turn-1 check ở **`196–211 ms` P50** (nhanh hơn 8× mỗi lần gọi so với Qwen4 và nhanh hơn 110× so với Inkling-2-Mini).
- **Chuyên biệt hóa browser thúc đẩy khôi phục multi-turn:** Trong khi cả hai đạt **`14/32 (43.8%)`** ở Turn-1 đóng băng, thì ở Track B (patch `p2` multi-turn, zoom `z2`, handoff `upload_file`, lỗi ảnh cũ) **`Compass VLD v6 2B Q4_K_M` nhảy lên `14/24 (58.3%)`**, vượt `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) với **+16.6 điểm**, quét sạch `upload-handoff` (`3/3`), và vượt cả `LingLoop-2 8B` lớn hơn nhiều (`37.5%`). Trên live E2E Vision, Compass đạt **`2/12 (16.7%)`** so với **`0/12`** của `LFM3-VL-2B Q4_K_M`.
- **Thiên kiến hành động ở clarify guard:** Chỉ với 2B tham số, cả hai mô hình `Q4_K_M` vẫn hành động vội hơn trên các probe `clarify` mơ hồ (Compass Turn-1 safety `78.1%`, LFM3 `87.5%`) so với các checkpoint `35B` lớn hơn (`90.6–96.9%`).

---

## 4. Telemetry phần cứng & throughput đầy đủ trên RTX 5090

Mọi con số throughput dưới đây đến trực tiếp từ log engine và mẫu `nvidia-smi` trên một chiếc `NVIDIA GeForce RTX 5090` (`32,607 MiB` VRAM) duy nhất.

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Mô hình</th><th>Engine</th><th class="num">VRAM đỉnh</th><th class="num">Prompt Eval / Prefill</th><th class="num">Decode (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s cold</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s cold</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU hybrid</td><td class="num">23.0 plain (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. Bài học rút ra & khả năng tái lập

Toàn bộ summary từng lần chạy, bảng so sánh và telemetry phần cứng của benchmark này được lưu trữ dưới `test/bench/analysis/2026-12-16-v51-vision-benchmark/` so với một snapshot đóng băng giống hệt để đảm bảo khả năng so sánh nghiêm ngặt.

### Bạn nên chạy mô hình nào cục bộ?

- **Có 32 GB VRAM (RTX 5090)?** Hãy chạy **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% Scenarios, 66.7% E2E ở `1.7s` mỗi turn), với **`Qwen3.8-Flash-Next IQ3_S`** ngay phía sau khi zoom chi tiết nhỏ quan trọng.
- **Chỉ có 4–8 GB VRAM hoặc ngân sách edge trên laptop/browser?** **`Compass VLD v6 2B Q4_K_M`** mang lại khôi phục browser multi-turn (`58.3%`) trong vỏn vẹn `2,887 MiB` ở `~211 ms` mỗi turn — **nhưng hãy ghép các VLM compact với guardrails xác nhận/clarify rõ ràng** thay vì kỳ vọng một checkpoint 2B tự gánh khả năng phán đoán an toàn cỡ 35B.
- **Đừng nhầm số tham số nhỏ với compute nhỏ:** Như `Nanbeige4.3-3B` đã cho thấy (`515.3 W`, `9,249 MiB` VRAM ở 65K KV, `4.14M` prompt token qua AX tree), một mô hình text dense 3B có thể đốt nhiều điện và VRAM hơn trong vòng lặp agent thực tế so với một VLM native 2B hay một MoE sparse 8B.

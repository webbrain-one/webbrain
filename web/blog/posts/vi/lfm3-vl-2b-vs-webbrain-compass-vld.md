---
title: >
  Liquid LFM3-VL-2B so với WebBrain Compass VLD: benchmark ngay trong ngày ra mắt
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  Chúng tôi đã chạy LFM3-VL-2B mới của Liquid so với WebBrain Compass VLD Tiny v5, bản fine-tune MiniCPM-V-4.7-1B của chúng tôi, trên 4,857 tác vụ BenchKit cho mỗi model vào đúng đêm LFM3 ra mắt. LFM3 thắng sáu trong chín bộ test.
excerpt: >
  LFM3-VL-2B đánh bại Compass VLD Tiny v5 ở sáu trong chín bộ test thị giác và văn bản tổng quát, hòa ba và không thua bộ nào. Compass vẫn là model duy nhất trong hai model đồng thời là model ra quyết định. Tiếp theo: một VLD dựa trên LFM3.
titleTag: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5 - Blog WebBrain
ogTitle: >
  Liquid LFM3-VL-2B so với WebBrain Compass VLD: benchmark ngay trong ngày ra mắt
ogDescription: >
  Cùng tác vụ, cùng bản build llama.cpp, cùng GPU thuê. LFM3-VL-2B thắng sáu trong chín bộ BenchKit trước Compass dựa trên MiniCPM của chúng tôi. Compass vẫn giữ một lợi thế: nó còn là một model ra quyết định.
twitterTitle: >
  LFM3-VL-2B vs WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 tác vụ BenchKit cho mỗi model trong ngày ra mắt. LFM3 thắng về thị giác và văn bản; Compass vẫn tích hợp việc ra quyết định vào cùng một model. Tiếp theo chúng tôi sẽ xây một VLD dựa trên LFM3.
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Liquid phát hành LFM3 vào ngày 27 tháng 10, và ngay đêm đó chúng tôi đã chạy LFM3-VL-2B so với WebBrain Compass VLD Tiny v5, model nhỏ chạy trên thiết bị bên trong WebBrain.** Cùng tác vụ, cùng engine, cùng GPU: 4,857 tác vụ BenchKit cho mỗi model trên một RTX A4000 thuê. Nói thẳng ra, Compass thua: LFM3-VL-2B thắng sáu trong chín bộ test còn Compass không thắng bộ nào. Compass vẫn là model duy nhất trong hai model đồng thời là model ra quyết định, và điều đó định hình những gì chúng tôi làm tiếp theo.
---

## Compass thực chất là gì

WebBrain Compass VLD Tiny v5 không phải model chúng tôi huấn luyện từ đầu. Đây là bản fine-tune của chúng tôi trên [MiniCPM-V-4.7-1B của OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), huấn luyện trong hai vòng trên một RTX 5090, tổng cộng khoảng 20 giờ:

- **Vòng 1:** một lượt qua 344,139 mẫu: dữ liệu ảnh chụp màn hình của chính WebBrain, GUI grounding của MolmoPoint, các trajectory của WebChain và bản phát hành văn bản của Compass. LoRA (rank 64) trên mọi lớp tuyến tính của model ngôn ngữ, bộ merger từ thị giác sang ngôn ngữ được huấn luyện đầy đủ, tháp thị giác bị đóng băng.
- **Vòng 2:** thêm 51,811 mẫu, bổ sung dữ liệu quyết định trạng thái trang d1, tỷ trọng văn bản lớn hơn và chạy lại dữ liệu thị giác.

Kết quả là một checkpoint duy nhất cho ba việc: thị giác-ngôn ngữ (đọc ảnh chụp màn hình, chỉ vào phần tử), văn bản và lời gọi công cụ, và quyết định (nhiệm vụ đã xong chưa, phương án nào khớp với trang). Đó chính là VLD trong tên. [Model card](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) có công thức đầy đủ.

## Kích thước trước

Hai model không cùng cỡ, và chúng phân bổ tham số ở những chỗ khác nhau. Các số liệu dưới đây lấy trực tiếp từ trọng số của từng checkpoint:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Tổng tham số | 1.55B | 1.92B |
| Model ngôn ngữ, số lớp | 498M | 1,467M |
| Model ngôn ngữ, embedding và output head | 508M | 262M |
| Bộ mã hóa thị giác | 522M | 164M |
| Bộ chiếu thị giác-sang-ngôn ngữ | 26M | 25M |
| Thiết kế model ngôn ngữ | kiểu Qwen3.5-0.8B: 18 lớp Gated DeltaNet + 6 lớp attention | LFM3: 13 convolution ngắn có cổng, 5 lớp sliding-window và 6 lớp attention toàn cục |

LFM3-VL-2B lớn hơn khoảng một phần tư về tổng thể. Nó đặt gần ba lần số tham số vào các lớp model ngôn ngữ, trong khi MiniCPM đặt khoảng ba lần số tham số vào bộ mã hóa thị giác. Hãy nhớ điều đó ở phần dưới: các bộ test nặng văn bản nghiêng về model ngôn ngữ lớn hơn, còn model nhỏ hơn giải mã nhanh hơn.

## Cách chúng tôi chạy

- **Harness:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, headless, temperature 0, 300 giây cho mỗi tác vụ. Chín bộ test: bốn bộ thị giác (MMVP, V* Bench, OCRBench, ChartQA) và năm bộ văn bản (bộ sanity của BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro và BANKING77 chạy trên các lát cố định, còn BenchKit phân bổ các lát thị giác đều giữa các danh mục.
- **Engine:** vào ngày ra mắt, chưa bản phát hành vLLM hay SGLang nào phục vụ được LFM3-VL, và hỗ trợ trong llama.cpp vẫn là một pull request mở, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). Chúng tôi đã build nhánh đó trên pod; nó được merge vào llama.cpp ngay trong cùng ngày. Cả hai model chạy trên đúng một bản build đó, trọng số BF16 với bộ mã hóa thị giác F16, 16 request đang xử lý. Chúng tôi chuyển Compass sang GGUF từ các trọng số đã merge bằng chính bộ converter của llama.cpp.
- **Cài đặt:** tắt thinking cho cả hai. Compass không có chế độ thinking còn LFM3 bật nó theo mặc định, nên chúng tôi tắt đi để so sánh công bằng. LFM3 giữ mức repeat penalty 1.1 mà Liquid khuyến nghị; Compass không dùng mức nào.
- **Phần cứng:** một RTX A4000 16 GB trên cloud cộng đồng RunPod. Toàn bộ phiên chạy mất 121 phút, gồm hai lần build llama.cpp, bước chuyển đổi, lần chạy d1-2B ở phần dưới và một khoảng thời gian rảnh lúc cuối.
- **Kiểm tra bản cổng:** điểm số khi tắt thinking của LFM3 nằm trong khoảng một điểm so với model card của chính Liquid: V* 79.6 vs 80.6, OCRBench 81.5 vs 82.2, ChartQA 82.0 vs 81.4. Hỗ trợ llama.cpp bản trước phát hành hoạt động đúng.

Cả hai model trả lời các tác vụ giống hệt nhau, nên chúng tôi so sánh từng tác vụ một. Bảng cho thấy chênh lệch ghép cặp cùng khoảng tin cậy 95% của nó, và một bộ test chỉ được tính là thắng khi khoảng đó nằm hẳn về một phía của 0.

## Kết quả

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Bộ test</th><th class="num">Tác vụ</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Chênh lệch (khoảng 95%)</th><th>Kết luận</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 đến +7.2)</td><td><span class="pill tie">quá sát</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 đến +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 đến +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 đến +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 đến +40.5)</td><td><span class="pill tie">quá sát</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 đến +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 đến +2.6)</td><td><span class="pill tie">quá sát</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 đến +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 đến +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B thắng sáu trong chín bộ test, ba bộ quá sát để kết luận, và Compass không thắng bộ nào.** [Phụ lục](#appendix-charts) trình bày các số này thành biểu đồ.

**Khoảng cách thị giác là có thật.** LFM3 dẫn V* Bench, bộ hỏi về chi tiết nhỏ trong ảnh độ phân giải cao, với 14 điểm; ChartQA 16 điểm; OCRBench 9 điểm. MMVP, các cặp ảnh chỉ khác nhau một chi tiết, là một kết quả hòa. Bên trong OCRBench, Compass tụt lại nhiều nhất ở câu hỏi về tài liệu (65.5 vs 80.0), trích xuất thông tin then chốt (64.5 vs 79.0) và toán viết tay (46.0 vs 70.0). Compass dẫn ở văn bản nghệ thuật (92.0 vs 84.0). Trên ChartQA, khoảng cách lớn nhất ở các câu hỏi do máy tạo (74.4 vs 94.2) và vẫn là 13 điểm ở các câu hỏi do người viết (56.8 vs 69.8).

**Khoảng cách văn bản đi theo kích thước model ngôn ngữ.** LFM3 dẫn IFEval 14.6 điểm, MMLU-Pro 23.7 điểm và BANKING77 6.4 điểm. GSM8K là ngoại lệ: hòa về thống kê, Compass nhỉnh hơn ở 70.6 so với 68.2.

**Hai hiệu ứng từ harness cắt cả hai chiều.** BenchKit tính cả hai là câu trả lời sai. LFM3 viết lời giải thích dài ngay cả khi tắt thinking, khoảng 1,080 token cho mỗi câu hỏi MMLU-Pro, và 52 trong số 300 câu trả lời của nó vượt quá giới hạn 300 giây. Compass, không có repeat penalty, rơi vào vòng lặp lặp lại và bị BenchKit chặn: 60 lần ở IFEval và 24 lần ở GSM8K. Compass cũng trả lời rất ngắn gọn, trung bình 63 token mỗi câu hỏi MMLU-Pro, đó là một phần lý do nó điểm thấp ở đó và một phần lý do nó nhanh.

**Tính theo token, Compass là model nhanh hơn.** Trên A4000, mỗi lần một request, nó giải mã 157 token mỗi giây so với 91 của LFM3. Điều đó đến từ model ngôn ngữ nhỏ hơn, và trên máy của người dùng thì điều đó quan trọng: trên RTX 5090, Compass trả lời một request quyết định trạng thái trang trong trình duyệt chỉ khoảng 0.94 giây.

Chúng tôi để chế độ thinking của LFM3 ở trạng thái tắt. Liquid báo điểm số cao hơn khi bật nó (ChartQA 92.7, V* 86.4), đổi lại là số token sinh ra nhiều hơn rất nhiều.

## Đây là benchmark tổng quát, không phải tác vụ của WebBrain

Các bộ test của BenchKit đo kỹ năng thị giác và văn bản tổng quát. Công việc của chính WebBrain hẹp hơn: quyết định xem một trang đã hoàn thành nhiệm vụ hay chưa, chỉ đúng phần tử, chọn đúng công cụ trình duyệt. Compass được tinh chỉnh đúng cho những việc đó, và trong các đánh giá của riêng chúng tôi, nó đạt 120 trên 126 ở bài kiểm tra trạng thái trang d1 với không có hoàn thành giả, và đặt 65.5% số điểm của nó trong phạm vi 0.05 so với đích trong bộ visual grounding của chúng tôi. Chúng tôi chưa chạy LFM3-VL-2B trên các bài kiểm tra đó, nên bài viết này không kết luận model nào tốt hơn bên trong WebBrain.

## Compass còn là một model ra quyết định

Khác biệt lớn hơn nằm ở việc mỗi checkpoint làm gì. Compass là một VLD: chính model đọc ảnh chụp màn hình và gọi công cụ đó cũng trả lời các câu hỏi quyết định của WebBrain. Nó cho điểm từng phương án bằng một lượt xác minh có/không cộng một probe nhỏ ở trên, tất cả ngay trong trình duyệt.

Liquid tách các việc này. LFM3-VL-2B là model chat thị giác-ngôn ngữ, còn quyết định đến từ một checkpoint riêng, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), xây trên cùng backbone LFM3-VL-2B. Nó trả về xác suất đã hiệu chuẩn cho mọi phương án trong một lượt, không sinh văn bản. Hiện chưa có model đơn lẻ nào của Liquid làm cả hai việc.

Chúng tôi cũng chạy d1-2B, qua endpoint quyết định của llama.cpp (`/v1/systemone`, hỗ trợ vẫn đang trong pull request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)), trên bốn bộ test mà BenchKit có thể chấm ở chế độ quyết định. Cùng các tác vụ như trên:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Bộ test</th><th class="num">d1-2B (quyết định)</th><th class="num">LFM3-VL-2B (chat)</th><th class="num">Compass v5 (chat)</th><th class="num">Sai số hiệu chuẩn</th><th class="num">Độ trễ trung vị</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

Điểm số tốt nhất ở mỗi hàng được tô đậm. Trên V* Bench, d1-2B và LFM3-VL-2B nằm trong khoảng 95% của nhau, nên cả hai đều được đánh dấu.

Chọn trong các phương án có sẵn là việc d1 được tạo ra để làm, và điều đó thể hiện rõ. Trên BANKING77, các model chat phải viết chính xác một trong 77 tên ý định, còn d1 chỉ phải chọn một. Xác suất của nó được hiệu chuẩn tốt, và một quyết định mất 120 đến 190 mili giây trên A4000, khoảng 1.9 giây trên ảnh lớn của V*. Nó thua LFM3 chat ở MMLU-Pro, nơi việc viết ra lập luận giúp ích.

BenchKit không thể đặt Compass vào chế độ quyết định, vì llama.cpp chỉ phục vụ các kiến trúc quyết định gốc qua endpoint đó. Các số liệu quyết định của Compass đến từ bài kiểm tra d1 riêng của chúng tôi ở trên.

## Chúng tôi rút ra điều gì

LFM3-VL-2B là nền tảng mạnh hơn hẳn MiniCPM-V-4.7-1B về thị giác và văn bản tổng quát, với khoảng một phần tư tham số nhiều hơn và tốc độ giải mã bằng khoảng 60%. Lợi thế của Compass là nó đã tích hợp việc ra quyết định vào cùng một model, điều mà dòng sản phẩm của Liquid không có.

Vì vậy bước tiếp theo là kết hợp hai ý tưởng: **một VLD dựa trên LFM3**, tức LFM3-VL-2B được fine-tune theo công thức của Compass (dữ liệu ảnh chụp màn hình của chúng tôi, bản phát hành văn bản của Compass và dữ liệu quyết định d1). Chúng tôi sẽ tìm hiểu, và nếu nó đạt yêu cầu trong các bài kiểm tra quyết định, grounding và routing của riêng chúng tôi cũng như chạy đủ nhanh trong trình duyệt, chúng tôi dự kiến biến nó thành model trên thiết bị mặc định của WebBrain sau khi fine-tune xong. Liquid đã công bố bản build ONNX của LFM3-VL-2B, điều giúp ích cho con đường WebGPU.

Trong lúc chờ, LFM3-VL-2B đã chạy được trong WebBrain như một model cục bộ qua llama.cpp.

## Phụ lục: biểu đồ

<figure class="bench-fig" id="chart-difference">
<h3>A. Chênh lệch theo bộ test</h3>
<figcaption>LFM3-VL-2B trừ Compass v5 tính theo điểm, cùng khoảng tin cậy 95% của chênh lệch từng tác vụ. Bên phải 0 nghiêng về LFM3. Một bộ test chỉ là chiến thắng khi khoảng của nó nằm hẳn về một phía của 0.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Quá sát để kết luận</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B trừ Compass v5 theo bộ test, kèm khoảng tin cậy 95%</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass tốt hơn</text>
<text class="tick" x="223.8" y="380">LFM3 tốt hơn →</text>
<text class="grp" x="0" y="36">Thị giác</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">Văn bản</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. Điểm số theo bộ test</h3>
<figcaption>Độ chính xác trên 100 của cả hai model, kèm khoảng Wilson 95%. Các số bên phải là hai điểm số.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Điểm số theo bộ test của cả hai model, kèm khoảng Wilson 95%</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. Bên trong các bộ test thị giác</h3>
<figcaption>Các danh mục mà OCRBench, ChartQA và V* Bench báo cáo, trên 100. Trong mỗi bộ test, các hàng mà Compass tụt lại nhiều nhất đứng trước.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>Điểm theo danh mục bên trong OCRBench, ChartQA và V* Bench cho cả hai model</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">Toán viết tay</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Câu hỏi về tài liệu</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Trích xuất thông tin then chốt</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Văn bản phi ngữ nghĩa</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">Chữ viết tay</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">Văn bản thường</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">Văn bản bất thường</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">Câu hỏi về văn bản trong cảnh</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Chuỗi chữ số</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">Văn bản nghệ thuật</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">Câu hỏi do máy tạo</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">Câu hỏi do người viết</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">Thuộc tính đối tượng</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">Vị trí tương đối</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B ở chế độ quyết định</h3>
<figcaption>Model quyết định của Liquid đặt cạnh cả hai model chat trên cùng các tác vụ, trên 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (chế độ quyết định)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B ở chế độ quyết định cạnh LFM3-VL-2B và Compass v5 ở chế độ chat</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

Tags: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod

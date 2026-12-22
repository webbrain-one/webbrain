---
title: >
  WebBrain Compass Tiny v2: mô hình nhỏ, định tuyến công cụ sắc bén hơn
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  Giới thiệu WebBrain Compass Tiny v2, mô hình định tuyến công cụ dựa trên MiniCPM5-2B của chúng tôi. So sánh kết quả BF16 đã hợp nhất với 11 mô hình khác, gồm cả các mô hình tham chiếu lớn hơn.
excerpt: >
  Xây dựng trên MiniCPM5-2B, Compass Tiny v2 đạt 16 hành động chính xác và 41 khớp họ công cụ trong 89 kịch bản. Một bước tiến hứa hẹn hướng tới tích hợp WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: mô hình nhỏ, định tuyến công cụ sắc bén hơn - Blog WebBrain
ogTitle: >
  Giới thiệu WebBrain Compass Tiny v2
ogDescription: >
  Một mô hình nhỏ chuyên định tuyến công cụ: 16/89 hành động chính xác và 41/89 khớp họ công cụ trong benchmark định tuyến Compact của chúng tôi.
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **Giới thiệu WebBrain Compass Tiny v2**, mô hình nhỏ mới của chúng tôi để chọn các công cụ trình duyệt của WebBrain cùng tham số của chúng. Được xây dựng trên MiniCPM5-2B, mô hình cho thấy cải thiện định tuyến đáng kể so với bản gốc. Chúng tôi dự kiến sớm đưa nó vào WebBrain, tùy thuộc vào kiểm chứng runtime và các bước rà soát phát hành.
---

## Một bản nâng cấp tập trung

Compass Tiny v2 là một bản fine-tune LoRA của [MiniCPM5-2B của OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B), với khoảng 2.6B tham số. Chúng tôi huấn luyện nó trong một epoch trên 7,311 ví dụ đã được rà soát, giữ lại 213 ví dụ để kiểm chứng. Vai trò của nó là định tuyến công cụ chuyên biệt—không phải thay thế một bộ lập kế hoạch đa dụng.

So với bản gốc được kiểm thử riêng, mô hình BF16 hợp nhất tăng từ **9 lên 16 hành động chính xác** và từ **21 lên 41 khớp họ công cụ**. Độ phủ lời gọi có cấu trúc giảm từ 96 xuống 94 trên 100.

## Một phép so sánh, mọi mô hình

Sắp xếp theo hành động chính xác nghiêm ngặt, rồi đến khớp lỏng. Các mô hình Qwen lớn hơn được đưa vào làm mốc tham chiếu. Cả hai cột thanh đều dùng cùng thang 0–89.

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="Model comparison chart; scroll horizontally to see all columns">
<table>
<thead><tr><th scope="col">Mô hình</th><th scope="col">Tham số</th><th scope="col">Lời gọi có cấu trúc</th><th scope="col">Hành động chính xác nghiêm ngặt</th><th scope="col">Khớp họ công cụ lỏng</th><th scope="col">Tỉ lệ lỏng</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>BF16 hợp nhất · mới</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B được báo cáo</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">Bản gốc MiniCPM5-2B<small>Bản gốc của Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Bản gốc LFM2.5-2.6B</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 prompt lượt đầu; 89 kịch bản hành động tiếp theo được chấm điểm. Nghiêm ngặt đòi hỏi công cụ và tham số tham chiếu. Lỏng cũng tính cho các khớp chỉ theo tên và văn bản terminal tương đương. Lời gọi có cấu trúc đo định dạng, không đo độ đúng. Các thanh thể hiện số lượng, không phải thành công tác vụ trình duyệt đã thực thi. Trên màn hình hẹp, hãy cuộn biểu đồ sang ngang.</figcaption>
</figure>

Compass Tiny v2 chỉ kém một khớp chính xác so với Qwen3.8-27B và hơn hai khớp họ công cụ trong các lượt chạy này—một kết quả hứa hẹn với số tham số chỉ bằng khoảng một phần mười, không phải tuyên bố về năng lực tổng quát ở cấp 27B.

## Tiếp theo là gì

Bản [xem trước nghiên cứu BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) đang ở chế độ riêng tư trên Hugging Face. Công việc tương thích ONNX đang được tiến hành; tích hợp đã được lên kế hoạch, chưa phát hành. Kiểm tra runtime và xác nhận giấy phép dữ liệu huấn luyện vẫn là điều kiện tiên quyết.

Kết quả tổng hợp từ [phép so sánh trước](/blog/compact-tool-routing-models-compared) của chúng tôi, lượt chạy bản gốc MiniCPM5 riêng của tác giả, và [lượt chạy BF16 hợp nhất cùng kết quả đã lưu](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) của Compass Tiny v2. Backend và độ chính xác khác nhau; đây không phải so sánh tốc độ có kiểm soát. Các hành động trình duyệt đã không được thực thi. Compass Tiny v2 vẫn còn một phản hồi XML sai định dạng và không đạt mục tiêu khớp lỏng so-adapter trước đó của chúng tôi (41 so với 43), nên nó vẫn ở giai đoạn thử nghiệm.

Thẻ: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI

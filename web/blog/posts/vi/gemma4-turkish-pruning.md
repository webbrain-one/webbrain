---
title: >
  Cắt tỉa Gemma 4 26B-A4B để chạy trên GPU nhỏ
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  Một lượt cắt tỉa expert thực dụng cho Gemma 4 26B-A4B: loại bỏ các expert kích hoạt thấp cho khối lượng công việc Thổ Nhĩ Kỳ+Anh, sau đó khôi phục chất lượng bằng một LoRA heal ngắn.
excerpt: >
  Router hook + telemetry kích hoạt expert + loại bỏ long tail phẫu thuật + LoRA heal ngắn. Chạy ban đầu: 128→101 expert mỗi layer, 26B→21B tham số, ~11 GB ở GGUF 4-bit, với độ trôi chảy tiếng Thổ và hiệu năng code vững chắc.
cardTitle: >
  Cắt tỉa Gemma 4 26B-A4B cho GPU nhỏ: phẫu thuật MoE ưu tiên tiếng Thổ, không phụ thuộc ngôn ngữ
titleTag: >
  Cắt tỉa Gemma 4 26B-A4B cho GPU nhỏ: Ưu tiên tiếng Thổ, Không phụ thuộc ngôn ngữ - Blog WebBrain
ogTitle: >
  Cắt tỉa Gemma 4 26B-A4B cho GPU nhỏ
ogDescription: >
  128→101 expert/layer, 26B→21B tham số, ~11 GB GGUF 4-bit. Router hook + loại bỏ expert long tail + LoRA heal ngắn.
twitterTitle: >
  Cắt tỉa Gemma 4 26B-A4B cho GPU nhỏ
twitterDescription: >
  PoC ưu tiên tiếng Thổ, phương pháp không phụ thuộc ngôn ngữ: telemetry router, cắt tỉa expert phẫu thuật, khôi phục LoRA ngắn.
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  Tôi đang cắt tỉa Gemma 4 26B-A4B của Google cho một deployment Thổ Nhĩ Kỳ + Anh. Proof of concept ưu tiên tiếng Thổ, nhưng phương pháp thì không phụ thuộc ngôn ngữ: đo xem expert nào thực sự được dùng, loại bỏ long tail, rồi chạy một LoRA heal ngắn để phục hồi sau các nhát cắt.
---

## Vì sao cách này hiệu quả với mô hình MoE

Các mô hình MoE phát triển sự chuyên biệt hóa ngầm. Trên thực tế, các expert của Gemma 4 âm thầm phân tách theo ký tự và mẫu hình: ký tự CJK, Cyrillic, Devanagari, ký tự Ả Rập, Hangul, v.v. Với khối lượng công việc Thổ Nhĩ Kỳ + Anh, một tập hợp con đáng kể các expert hầu như không kích hoạt.

## Phương pháp

- Gắn hook vào các router và thu thập thống kê kích hoạt theo từng expert trên dữ liệu tiếng Thổ + code + toán + web.
- Cắt tỉa phẫu thuật các expert long tail hữu ích thấp ở cấp layer.
- Chạy một LoRA heal ngắn trên dữ liệu chỉ dẫn tiếng Thổ để mô hình thích nghi với tập expert đã thu gọn.

## Kết quả ban đầu

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> expert mỗi layer</li>
        <li><strong>26B → 21B</strong> tham số (nhỏ hơn ~<strong>21%</strong>)</li>
        <li>Kích thước GGUF 4-bit: ~<strong>11 GB</strong></li>
        <li>Vừa với GPU <strong>24 GB</strong>; có thể chạy trên <strong>12 GB</strong> với <strong>IQ4_XS</strong></li>
        <li>Độ trôi chảy tiếng Thổ + code + kiến thức tổng quát vẫn vững chắc qua các kiểm tra thực tế</li>
      </ul>
</div>

## Vì sao cắt tỉa + heal thay vì train lại hoặc finetune thông thường?

**Pretrain từ đầu** mất nhiều tháng và ngân sách lớn, đồng thời vứt bỏ giá trị pretraining của Gemma. **Chỉ finetune** giữ nguyên mô hình đầy đủ nặng nề. **Cắt tỉa + heal** bảo toàn nền tảng giá trị và loại bỏ những gì deployment này không dùng.

## Vì sao điều này quan trọng tiếp theo

Ngay cả khi VRAM rẻ hơn, chúng ta vẫn muốn các mô hình nhỏ chuyên biệt chạy song song (planner, vision, coder). Cắt tỉa là công cụ vận hành đúng: bắt đầu từ nền tảng mạnh, chỉ giữ lại những gì phục vụ công việc.

Liên kết mô hình: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

Thẻ: #LLM #MoE #Pruning

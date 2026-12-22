---
title: >
  So sánh định tuyến công cụ gọn nhẹ: 10 mô hình, từ 2B đến 35B
slug: compact-tool-routing-models-compared
sortOrder: -282
date: 2026-09-07
readTime: 3 min read
description: >
  Bảng benchmark WebBrain Compact được cập nhật so sánh Compass Tiny với Gemma 4, Qwen 3.5, Qwen 3.6, Qwen 3.8, Nanbeige và mô hình nền tảng LFM2.5.
excerpt: >
  Sáu lượt chạy cục bộ mới mở rộng phép so sánh Compact. Qwen3.8-27B dẫn đầu về độ chính xác hành-động-chính-xác nghiêm ngặt, trong khi một thước đo lỏng hơn chỉ-tính-tên tạo ra thứ tự khác.
titleTag: >
  Định Tuyến Công Cụ Gọn Nhẹ: So Sánh 10 Mô Hình - Blog WebBrain
ogTitle: >
  Định tuyến công cụ gọn nhẹ: so sánh 10 mô hình
ogDescription: >
  Kết quả định tuyến WebBrain Compact mới nhất cho Compass Tiny, Gemma 4, Qwen, Nanbeige và LFM2.5.
twitterTitle: >
  Định tuyến công cụ gọn nhẹ: bảng WebBrain được cập nhật
twitterDescription: >
  Mười mô hình từ 2B đến 35B, được đo trên cùng bộ công cụ trình duyệt Compact.
lede: >
  **Chúng tôi đã thêm sáu mô hình cục bộ vào benchmark định tuyến WebBrain Compact.** Bảng cập nhật hiện trải rộng 10 mô hình từ 2B đến 35B. Qwen3.8-27B dẫn đầu về độ chính xác hành-động-chính-xác nghiêm ngặt và độ phủ lời-gọi-có-cấu-trúc của lượt đầu tiên. Một thước đo riêng lỏng hơn về họ công cụ tạo ra thứ tự khác, nhưng không nên được hiểu là thành công kịch bản end-to-end.
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
keywords:
  - browser agent benchmark
  - tool calling
  - WebBrain Compact
  - Gemma 4
  - Qwen 3.5
  - WebBrain Compass Tiny
----------

## Kết quả cập nhật

Bộ kiểm thử gồm 100 prompt lượt đầu tiên và 100 kịch bản có trạng thái. Mười một kịch bản cố ý nằm ngoài chế độ Compact, để lại 89 kịch bản được chấm điểm. **Hành động chính xác nghiêm ngặt** yêu cầu cả tên công cụ tham chiếu và các đối số của nó phải khớp. **Khớp họ công cụ lỏng** cũng ghi nhận các khớp chỉ-theo-tên và văn bản terminal được ánh xạ vào họ công cụ dự kiến; đây là chẩn đoán, không phải điểm thành công của tác vụ.

| Mô hình | Tham số | Lời gọi có cấu trúc lượt đầu tiên | **Hành động chính xác nghiêm ngặt (/89)** | Khớp họ công cụ lỏng (/89) | Tỷ lệ khớp lỏng |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | **99 / 100** | **17** | 39 | 43.8% |
| Qwen3.5-4B | 4B | 89 / 100 | 16 | 36 | 40.4% |
| Qwen3.6-35B-A3B | 35B A3B | 89 / 100 | 15 | 42 | 47.2% |
| Gemma 4 E4B | 7.5B | 90 / 100 | 15 | 43 | 48.3% |
| Nanbeige4.2-3B | 4.2B được báo cáo | 89 / 100 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 / 100 | 12 | 34 | 38.2% |
| Qwen3.5-2B | 2B | 92 / 100 | 11 | 28 | 31.5% |
| Gemma 4 E2B | 4.6B | 74 / 100 | 8 | **45** | **50.6%** |
| **WebBrain Compass Tiny v1** | **2.6B** | 81 / 100 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 / 100 | 4 | 34 | 38.2% |

## Điểm nổi bật

- Qwen3.8-27B có kết quả hành động chính xác nghiêm ngặt mạnh nhất và tỷ lệ lời gọi có cấu trúc lượt đầu tiên cao nhất.
- Gemma 4 E2B chỉ dẫn đầu thước đo lỏng: 8 trong 45 kết quả được ghi nhận của nó là chính xác, trong khi 37 là ghi nhận chỉ-theo-tên hoặc văn bản tương đương. Qwen3.8 ghi nhận 17 kết quả chính xác và 22 khớp lỏng bổ sung.
- Kích thước mô hình đơn thuần không phải là câu chuyện, nhưng xếp hạng lỏng cũng không. Cột nghiêm ngặt và cột lỏng đo các hành vi khác nhau và nên được đọc cùng nhau.

## Ghi chú

Sáu hàng mới—Gemma 4 E2B, Gemma 4 E4B, Gemma 4 12B QAT, Nanbeige4.2-3B, Qwen3.5-4B và Qwen3.5-2B—được chạy cục bộ dưới dạng mô hình 4-bit qua LM Studio. Độ đồng thời thay đổi từ một đến bốn, vì vậy đây là bảng chất lượng, không phải so sánh tốc độ. Hàng E4B hiển thị là lượt chạy concurrency-2 thứ hai của nó; lượt đầu tạo ra 13 chính xác và 42 khớp lỏng, minh họa phương sai giữa các lượt chạy ở mức vừa phải.

Trình chạy ghi lại phản hồi tiếp theo của mô hình mà không thực thi hành động trình duyệt. Đây là kết quả định tuyến, không phải tỷ lệ hoàn thành tác vụ end-to-end. Hành động tham chiếu do Sonnet viết là một mục tiêu hồi quy chứ không phải oracle: một mô hình thận trọng có thể xem xét trước khi hành động một cách hợp lý. Trong so sánh ghép cặp E2B/Qwen3.8, tất cả 19 kịch bản chỉ được ghi nhận cho E2B đều là kết quả `ideal_name` lỏng, không phải khớp chính xác hành-động-và-đối-số.

Tags: #WebBrain #BrowserAgent #ToolCalling #CompactMode #Gemma4 #Qwen #CompassTiny

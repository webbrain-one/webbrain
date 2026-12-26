---
title: >
  Spark-X2.6, LFM3, MiniCPM-V 4.7 và các mô hình VLD của WebBrain: Định tuyến tác nhân gọn nhẹ trên NVIDIA RTX 5060
slug: spark-x26-lfm3-minicpm-v47-tool-routing
sortOrder: -440
date: 2026-10-29
readTime: 9 min read
description: >
  Benchmark tác nhân gọn nhẹ đóng băng so sánh Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 và LFM3-VLD-2B chạy cục bộ trên hai GPU NVIDIA RTX 5060 Ti.
excerpt: >
  Các lượt chạy GGUF Q4 chính thức của Spark-X2.6-4B, LFM3-1.7B, MiniCPM-V 4.7, WebBrain-Compass-VLD-Tiny-v5 và LFM3-VLD-2B trên benchmark trình duyệt đóng băng của WebBrain, nổi bật với thực thi song song trên hai GPU RTX 5060 Ti và bảng xếp hạng lịch sử mở rộng gồm 20 mô hình.
keywords:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
  - LFM3-VLD
  - lfm3-vld-2b
  - webbrain-compass-vld-tiny-v5
  - browser agent benchmark
  - tool calling
  - NVIDIA RTX 5060 Ti
  - llama.cpp
tags:
  - Spark-X2.6
  - Liquid AI LFM3
  - MiniCPM-V 4.7
  - WebBrain Compass VLD
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Chúng tôi đã đánh giá **Spark-X2.6-4B, Liquid AI LFM3-1.7B, MiniCPM-V-4.7-1B, WebBrain-Compass-VLD-Tiny-v5 và LFM3-VLD-2B** cục bộ trên hai GPU NVIDIA GeForce RTX 5060 Ti bằng các checkpoint GGUF Q4_K_M chính thức được ghim phiên bản. Benchmark đã thực thi hợp đồng Compact đóng băng ngày 7 tháng 9 của WebBrain trên 100 prompt định tuyến lượt đầu và 100 kịch bản đa lượt có seed.

Spark-X2.6-4B dẫn đầu các mô hình được đánh giá về khớp hành động chính xác nghiêm ngặt với **11/89 (12.4%)**. webbrain-compass-vld-tiny-v5 và lfm3-vld-2b dẫn đầu về khớp họ công cụ lỏng hơn với **32/89 (36.0%)**.

## So sánh: các mô hình mới được đánh giá

Bộ kiểm thử gồm 100 prompt lượt đầu và 100 kịch bản có seed. Mười một kịch bản Dev nằm ngoài chế độ Compact, nên còn lại **89 kịch bản được tính điểm**. Nghiêm ngặt nghĩa là lệnh gọi công cụ tiếp theo của mô hình khớp cả tên công cụ tham chiếu **và các tham số**. Khớp lỏng ghi nhận thêm các trường hợp khớp tên công cụ nhưng tham số khác biệt, cùng phần văn bản đầu cuối trả lời câu hỏi của người dùng mà không gọi các công cụ thừa. Độ phủ lệnh gọi có cấu trúc đo xem mô hình có phát ra các lệnh gọi công cụ JSON hợp lệ hay không.

| Mô hình | Tham số | Lệnh gọi có cấu trúc lượt đầu (/100) | Hành động chính xác nghiêm ngặt (/89) | Khớp họ công cụ lỏng (/89) | Tỷ lệ lỏng |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.6-4B (Q4 mới)** | 4B | 100 | 11 | 29 | 32.6% |
| **LFM3-1.7B (Q4 mới)** | 1.7B | 100 | 10 | 19 | 21.3% |
| **MiniCPM-V-4.7-1B (Q4 mới)** | 1B | 97 | 2 | 27 | 30.3% |
| **webbrain-compass-vld-tiny-v5 (Q4 mới)** | 1B | 97 | 7 | 32 | 36.0% |
| **lfm3-vld-2b (Q4 mới)** | 2B | 87 | 1 | 32 | 36.0% |

Tất cả các mô hình đều dùng cùng đầu vào đóng băng, lượng tử hóa (Q4_K_M), seed lấy mẫu xác định (3407) và concurrency=1 trên phần cứng RTX 5060 Ti chuyên dụng. MiniCPM-V-4.7-1B và Liquid AI LFM3-1.7B chạy song song trên hai GPU RTX 5060 Ti khả dụng, tiếp theo là Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 và LFM3-VLD-2B trên CUDA2. Các giá trị băm SHA-256 đã được xác minh trước khi suy luận.

## Phản hồi cho thấy điều gì

### Lệnh gọi công cụ và sở thích kiểm tra

**Spark-X2.6-4B** và **LFM3-1.7B** đạt **100/100** lệnh gọi công cụ có cấu trúc hợp lệ trong định tuyến lượt đầu, cho thấy sự tuân thủ mạnh mẽ các schema gọi hàm của OpenAI. Cả **WebBrain-Compass-VLD-Tiny-v5** và **MiniCPM-V-4.7-1B** đều đạt **97/100**, trả lời trực tiếp ba truy vấn hội thoại mà không gọi các công cụ không cần thiết, trong khi **LFM3-VLD-2B** đạt **87/100**, giải quyết 13 truy vấn hội thoại bằng văn bản đầu cuối trực tiếp.

Như đã quan sát trong các thử nghiệm mô hình gọn nhẹ trước đây, các mô hình nhỏ thể hiện thiên hướng nặng về kiểm tra cây khi gặp tác vụ điều hướng web:

| Mô hình | Tham chiếu chính xác lượt đầu (/100) | Lệnh gọi cây lượt đầu (/100) | Anti-pattern trong kịch bản (/89) | Lỗi truyền tải / máy chủ | Giới hạn độ dài đầu ra |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.6-4B | 3 | 75 | 2 | 0 | 0 |
| LFM3-1.7B | 5 | 68 | 1 | 0 | 0 |
| MiniCPM-V-4.7-1B | 1 | 53 | 4 | 1 | 0 |
| webbrain-compass-vld-tiny-v5 | 8 | 50 | 8 | 1 | 0 |
| lfm3-vld-2b | 1 | 66 | 2 | 0 | 6 |

- **Spark-X2.6-4B** đã gọi `get_accessibility_tree` ở 75/100 prompt lượt đầu, giảm so với 78/100 của Spark-X2.5-4B. Mô hình khớp 11/89 hành động nghiêm ngặt và 29/89 hành động lỏng, bằng điểm nghiêm ngặt của thế hệ trước đồng thời cho thấy khả năng chống anti-pattern vững chắc (chỉ 2 phán quyết anti-pattern).
- **LFM3-1.7B** cho thấy cải thiện rõ rệt so với thế hệ LFM 2.5: điểm nghiêm ngặt tăng vọt lên **10/89** (so với 4/89 của LFM2.5-2.6B), trong khi các lệnh gọi điều hướng lượt đầu đạt 27/100 với chỉ 1 anti-pattern trong toàn bộ bộ kịch bản. Với độ trễ trung bình 190ms mỗi bước trên RTX 5060 Ti, đây là mô hình nhanh nhất trong lineup.
- **MiniCPM-V-4.7-1B** thể hiện sự đa dạng cao hơn trong lựa chọn công cụ ban đầu (gọi fetch_url, click, read_page và inspect_viewport) và đạt **27/89 (30.3%)** khớp họ công cụ lỏng, nhưng chỉ đạt 2 khớp nghiêm ngặt do tham số khác biệt, cùng 4 anti-pattern và 1 lỗi độ dài ngữ cảnh.
- **WebBrain-Compass-VLD-Tiny-v5** đạt **điểm khớp lỏng cao nhất 32/89 (36.0%)**, vượt Spark-X2.6-4B (29/89) và MiniCPM-V-4.7-1B gốc (27/89). Mô hình cũng dẫn đầu mọi mô hình về khớp tham chiếu chính xác lượt đầu với **8/100**, đồng thời thể hiện mức phụ thuộc thấp nhất vào truy vấn cây (50/100). Được fine-tune riêng cho việc neo giao diện GUI trình duyệt và định tuyến quyết định, nó tạo ra 7 khớp kịch bản nghiêm ngặt (nhiều hơn gấp ba lần con số 2 của MiniCPM-V gốc) và ưu tiên điều hướng trực tiếp, nhập biểu mẫu (`type_ax`) cùng cú click thay vì truy vấn cây thụ động.
- **LFM3-VLD-2B** đạt **điểm khớp lỏng cao nhất đồng hạng 32/89 (36.0%)**, ngang WebBrain-Compass-VLD-Tiny-v5. Được fine-tune theo phương pháp Pegasus VLD trên nền tảng tích hợp convolution/attention của Liquid AI, mô hình thể hiện khả năng tránh anti-pattern gần như hoàn hảo (chỉ 2/89 trong toàn bộ bộ kịch bản) và 0 lỗi, cho thấy việc neo quyết định theo tác vụ nâng cao đáng kể năng lực định tuyến gọn nhẹ của Liquid AI (tăng từ 19/89 lên 32/89).

## Tiến trình thế hệ: Spark, LFM, MiniCPM và WebBrain VLD

So sánh các bản phát hành mới với thế hệ tiền nhiệm trực tiếp của chúng trong benchmark đóng băng của WebBrain cho thấy những tinh chỉnh kiến trúc đáng chú ý:

1. **Spark-X2.6 so với Spark-X2.5**: Spark-X2.6-4B duy trì thực thi nghiêm ngặt hạng đầu (11/89) và độ trung thực 100% của lệnh gọi có cấu trúc, với thiên hướng kiểm tra cây giảm và thông lượng đánh giá prompt được cải thiện trên các tensor core Ada/Blackwell hiện đại.
2. **Liquid AI LFM3 so với LFM2.5**: LFM3-1.7B tăng hơn gấp đôi điểm nghiêm ngặt của LFM2.5-2.6B (10/89 so với 4/89) trong khi cần ít hơn 35% tham số và chạy ở thông lượng tổng gần 500 token/giây trong llama.cpp.
3. **WebBrain-Compass-VLD-Tiny-v5 so với MiniCPM-V 4.7 gốc**: dù cùng chia sẻ kiến trúc gọn nhẹ 1B và 672MB trọng số Q4_K_M, bản fine-tune VLD bám theo tác vụ của WebBrain cải thiện mạnh mẽ độ chính xác công cụ: khớp nghiêm ngặt tăng từ 2/89 lên 7/89 và khớp lỏng đạt 32/89.
4. **LFM3-VLD-2B so với LFM3-1.7B gốc**: Áp dụng huấn luyện quyết định VLD của WebBrain lên kiến trúc tích hợp 2B của Liquid AI làm tăng khớp công cụ lỏng thêm +14.7 điểm phần trăm (36.0% so với 21.3%), đồng thời duy trì hồ sơ thực thi cực kỳ sạch (2 anti-pattern, 0 lỗi). Cả hai bản fine-tune WebBrain VLD hiện đồng hạng nhất trong số tất cả mô hình gọn nhẹ được đánh giá về định tuyến họ công cụ.

## So sánh đầy đủ với các mô hình gọn nhẹ trong lịch sử

Bảng dưới đây tổng hợp tất cả mô hình được đánh giá trên hợp đồng Compact đóng băng của WebBrain, sắp xếp theo điểm nghiêm ngặt, sau đó đến điểm lỏng:

| Mô hình | Tham số | Lệnh gọi có cấu trúc lượt đầu (/100) | Hành động chính xác nghiêm ngặt (/89) | Khớp họ công cụ lỏng (/89) | Tỷ lệ lỏng |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B được báo cáo | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| Spark-X2.5-4B | 4B | 96 | 11 | 30 | 33.7% |
| **Spark-X2.6-4B (Q4 mới)** | 4B | 100 | 11 | 29 | 32.6% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **LFM3-1.7B (Q4 mới)** | 1.7B | 100 | 10 | 19 | 21.3% |
| Spark-X2.5-1.7B | 1.7B | 99 | 9 | 37 | 41.6% |
| MiniCPM5-2B | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| **webbrain-compass-vld-tiny-v5 (Q4 mới)** | 1B | 97 | 7 | 32 | 36.0% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| **MiniCPM-V-4.7-1B (Q4 mới)** | 1B | 97 | 2 | 27 | 30.3% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |
| **lfm3-vld-2b (Q4 mới)** | 2B | 87 | 1 | 32 | 36.0% |

## Thiết lập phần cứng và phương pháp luận

Các lượt chạy được thực hiện cục bộ trên Ubuntu 24.04 với hai GPU **NVIDIA GeForce RTX 5060 Ti** (mỗi GPU 16GB VRAM). MiniCPM-V-4.7-1B chạy trên CUDA2 (cổng 18080) và LFM3-1.7B chạy trên CUDA1 (cổng 18081) đồng thời, tiếp theo là Spark-X2.6-4B, WebBrain-Compass-VLD-Tiny-v5 và LFM3-VLD-2B trên CUDA2.

Backend phục vụ là `llama.cpp` bản build b11960 với tăng tốc CUDA, Flash Attention bật, seed lấy mẫu 3407, Act temperature 0.15, Ask temperature 0.3, top-p 1, top-k 0, min-p 0 và repetition penalty 1. Các mẫu chat Jinja gốc được sử dụng với reasoning/thinking tắt nhằm đánh giá định tuyến cốt lõi của tác nhân.

| Mô hình | Kho GGUF chính thức | Phiên bản được ghim | GGUF SHA-256 |
| --- | --- | --- | --- |
| Spark-X2.6-4B | [XHToken/Spark-X2.6-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.6-4B-GGUF) | `0e8aa39a34063946ce07bbaaff392093b11b6829` | `91cb2811aebb47ac916aa619d27d4cdd7f4143106b7917accb8ead4cd7f5cbd9` |
| LFM3-1.7B | [LiquidAI/LFM3-1.7B-GGUF](https://huggingface.co/LiquidAI/LFM3-1.7B-GGUF) | `bad5729bba61d076fff20d2548e62526665af215` | `3793e1e6e2266919d6e015287221b41100175a98eddaba92e111aed3b05c93c4` |
| MiniCPM-V-4.7-1B | [openbmb/MiniCPM-V-4.7-1B-gguf](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) | `345adbfa02c4a4671e61b7c75502dc9bf24fa93d` | `f18f594747e5317ab490cff9c06339c9cfb89acbe2f02ebc48a4e167bc23576d` |
| webbrain-compass-vld-tiny-v5 | [webbrain-one/webbrain-compass-vld-tiny-v5-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-gguf) | `5e51ae116a813baa3b39763864e6a26e0ff36fb5` | `0c86a9d444fd65b241b5daacb2f8e877637d5d8f6f3645ebcb6eba250027a8f6` |
| lfm3-vld-2b | [webbrain-one/lfm3-vld-2b-gguf](https://huggingface.co/webbrain-one/lfm3-vld-2b-gguf) | `5b541a3b2a448a72a9ac9f9aea4b04787a7590c0` | `84e7ba7b57b38523e1f90c675f614dadf7ae87af19323f2e05f6914cf1296ddc` |

Tải toàn bộ [dữ liệu so sánh](/blog/spark-x26-lfm3-minicpm-v47-tool-routing/comparison.json). Các truy vết thô theo từng trường hợp, nhật ký và kiểm toán bằng chứng được lưu trong `test/llm/analysis/2026-10-29-spark-lfm-minicpm-compact/`.

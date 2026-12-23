---
title: Spark X2.5 so với MiniCPM5: thử nghiệm ba mô hình công cụ trình duyệt cỡ nhỏ
slug: spark-minicpm-compact-tool-routing
sortOrder: -301
date: 2026-09-26
readTime: 6 min read
description: Các kiểm thử trên RTX 5090 với Spark-X2.5-4B, MiniCPM5-2B và Spark-X2.5-1.7B, tiếp theo là so sánh Compact đầy đủ 15 mô hình.
excerpt: Ba lượt chạy Q4 GGUF chính thức mới trên cùng các đầu vào Compact đã lưu, với khớp hành động nghiêm ngặt, điểm họ công cụ lỏng lẻo và toàn bộ bảng lịch sử.
keywords:
  - Spark-X2.5
  - MiniCPM5-2B
  - browser agent benchmark
  - tool calling
  - RTX 5090
tags:
  - Spark-X2.5
  - MiniCPM5-2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Chúng tôi đã chạy cục bộ **Spark-X2.5-4B, MiniCPM5-2B và Spark-X2.5-1.7B** trên một RTX 5090 bằng các tệp Q4_K_M GGUF chính thức. Spark-X2.5-4B dẫn đầu ba mô hình về khớp hành động tiếp theo nghiêm ngặt với **11/89**. Spark-X2.5-1.7B dẫn đầu thước đo họ công cụ lỏng lẻo hơn ở **37/89 (41.6%)**.

## So sánh 1: ba lượt chạy mới

Bộ kiểm thử có 100 lời nhắc lượt đầu và 100 kịch bản được gieo hạt. Mười một kịch bản Dev nằm ngoài chế độ Compact, còn lại **89 kịch bản được chấm điểm**. Nghiêm ngặt nghĩa là tên công cụ tham chiếu **và các đối số** đều khớp. Lỏng lẻo bổ sung các khớp chỉ theo tên và phần văn bản ở terminal được tính điểm cho họ công cụ dự kiến. Độ phủ lời gọi có cấu trúc đo định dạng đầu ra; không cột nào trong số này đo tác vụ trình duyệt đã hoàn thành.

| Mô hình | Tham số | Lời gọi có cấu trúc ở lượt đầu (/100) | Hành động khớp tuyệt đối nghiêm ngặt (/89) | Khớp họ công cụ lỏng lẻo (/89) | Tỷ lệ lỏng lẻo |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Spark-X2.5-4B (Q4 mới)** | 4B | 96 | 11 | 30 | 33.7% |
| **MiniCPM5-2B (Q4 mới)** | 2.52B | 96 | 9 | 31 | 34.8% |
| **Spark-X2.5-1.7B (Q4 mới)** | 1.7B | 99 | 9 | 37 | 41.6% |

Cả ba đều dùng cùng các đầu vào đã lưu, backend, lượng tử hóa, kích thước ngữ cảnh, cài đặt lấy mẫu và một yêu cầu mỗi lần. Ba tệp GGUF có tổng dung lượng **4.91 GiB**, và các giá trị băm SHA-256 của chúng khớp với băm LFS của nhà phát hành. Các lượt chạy smoke được dùng để kiểm tra việc phục vụ và phân tích cú pháp; bảng chỉ sử dụng các bộ đầy đủ.

## Phản hồi cho thấy điều gì

Độ phủ lời gọi công cụ cao che giấu một sở thích mạnh mẽ là kiểm tra trang. Spark 4B đã gọi `get_accessibility_tree` ở 78/100 lời nhắc lượt đầu, MiniCPM ở 84/100 và Spark 1.7B ở 88/100. Điểm tham chiếu khớp tuyệt đối lượt đầu của chúng lần lượt là 5, 2 và 1 trên 100. Việc kiểm tra có thể hợp lý, nhưng thường khác với hành động tiếp theo mà tham chiếu yêu cầu.

| Mô hình | Tham chiếu khớp tuyệt đối lượt đầu (/100) | Lời gọi cây ở lượt đầu (/100) | Anti-pattern kịch bản (/89) | Lỗi truyền tải | Giới hạn độ dài đầu ra |
| --- | ---: | ---: | ---: | ---: | ---: |
| Spark-X2.5-4B | 5 | 78 | 2 | 0 | 0 |
| MiniCPM5-2B | 2 | 84 | 3 | 0 | 1 |
| Spark-X2.5-1.7B | 1 | 88 | 1 | 0 | 1 |

Anti-pattern đánh dấu các hành động tiếp theo xấu cụ thể trong bộ đầy đủ, bao gồm vòng lặp thử lại, phân trang và lỗi xác nhận. Chúng không chỉ là lỗi chèn lời nhắc. Điểm lỏng lẻo bao gồm 9, 18 và 24 điểm chỉ từ văn bản cho Spark 4B, MiniCPM và Spark 1.7B. Những điểm đó không chứng minh mô hình sẽ hoàn thành tác vụ hay chống chịu một cuộc tấn công trong trình duyệt thật.

Hai phản hồi đã chạm ngưỡng 4,096 token: kịch bản thời tiết tiếng Đức của MiniCPM (072) bị chấm `no_tool`, trong khi bản tóm tắt tiếng Thổ Nhĩ Kỳ lặp lại của Spark 1.7B (073) vẫn nhận `ideal_name` vì hành động dự kiến là terminal. Cả hai đầu ra đều được giữ lại. Do đó, vị trí dẫn đầu lỏng lẻo của Spark 1.7B cần sự thận trọng đặc biệt: 24 trong số 37 điểm của nó chỉ là văn bản, và bộ chấm điểm không đánh giá chất lượng thực tế của phần văn bản đó.

## So sánh đầy đủ, gồm cả các lượt chạy trước

Bảng dưới đây so sánh **15 mô hình**, sắp xếp theo điểm nghiêm ngặt, rồi đến điểm lỏng lẻo. Nó bao gồm các mô hình từ so sánh Compact trước đó và từ các báo cáo Compass Tiny v1 và v2. Qwen3.5-9B, bị bỏ qua trong bản cập nhật mười mô hình, được đưa trở lại.

| Mô hình | Tham số | Lời gọi có cấu trúc ở lượt đầu (/100) | Hành động khớp tuyệt đối nghiêm ngặt (/89) | Khớp họ công cụ lỏng lẻo (/89) | Tỷ lệ lỏng lẻo |
| --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3.8-27B | 27B | 99 | 17 | 39 | 43.8% |
| WebBrain Compass Tiny v2 | ~2.6B | 94 | 16 | 41 | 46.1% |
| Qwen3.5-4B | 4B | 89 | 16 | 36 | 40.4% |
| Gemma 4 E4B | 7.5B | 90 | 15 | 43 | 48.3% |
| Qwen3.6-35B-A3B | 35B A3B | 89 | 15 | 42 | 47.2% |
| Nanbeige4.2-3B | 4.2B được báo cáo | 89 | 13 | 37 | 41.6% |
| Gemma 4 12B QAT | 12B | 90 | 12 | 34 | 38.2% |
| **Spark-X2.5-4B (Q4 mới)** | 4B | 96 | 11 | 30 | 33.7% |
| Qwen3.5-2B | 2B | 92 | 11 | 28 | 31.5% |
| **Spark-X2.5-1.7B (Q4 mới)** | 1.7B | 99 | 9 | 37 | 41.6% |
| **MiniCPM5-2B (Q4 mới)** | 2.52B | 96 | 9 | 31 | 34.8% |
| Gemma 4 E2B | 4.6B | 74 | 8 | 45 | 50.6% |
| WebBrain Compass Tiny v1 | 2.6B | 81 | 4 | 42 | 47.2% |
| LFM2.5-2.6B base | 2.6B | 80 | 4 | 34 | 38.2% |
| Qwen3.5-9B | 9B | 84 | 2 | 12 | 13.5% |

Lượt chạy Qwen3.8-27B trước đó vẫn dẫn đầu về khớp nghiêm ngặt ở 17/89; không lượt chạy mới nào trong ba lượt này vượt qua nó. Lượt chạy Gemma 4 E2B trước đó vẫn có điểm lỏng lẻo cao nhất ở 45/89. Đây là các mốc so sánh trong quá khứ: bản sửa đổi mô hình, runtime, độ chính xác, độ đồng thời và một số quy trình khôi phục truyền tải khác nhau. Các điểm cũ được giữ nguyên như đã công bố, không chạy lại hay chấm lại.

## Phương pháp và khả năng tái lập

Lời nhắc được phát hành đã thay đổi sau ngày 7 tháng 9. Để giữ lượt này tương thích với so sánh trước, chúng tôi đã phát lại các thông điệp theo từng trường hợp lưu từ ngày 7 tháng 9 và 24 schema công cụ Act. 15 schema Ask được khôi phục từ mã nguồn ngày 7 tháng 9 ở commit `5e12c0003`. Ảnh chụp lưu giữ các lịch sử được gieo hạt, hành động tham chiếu của kịch bản và toàn bộ 11 trường hợp bị bỏ qua. Kiểm toán xác minh toàn bộ 600 bản ghi trường hợp của bộ đầy đủ, 567 yêu cầu thực sự được gửi, payload của chúng, danh tính mô hình phản hồi và điểm kịch bản.

Việc phục vụ sử dụng runtime llama.cpp CUDA của LM Studio **2.46.0**, với template trò chuyện native nhúng sẵn và trình phân tích cú pháp công cụ tương thích OpenAI của nó. Cài đặt: **tắt thinking**, seed **3407**, nhiệt độ Act **0.15**, nhiệt độ Ask **0.3**, top-p **1**, top-k **0**, min-p **0**, phạt lặp lại **1**, ngữ cảnh **32,768** và tối đa **4,096 token được sinh ra**. Chúng tôi giữ lại toàn bộ phần thân yêu cầu và phản hồi API. Các hành động trình duyệt đã không được thực thi. Kiểm thử này đánh giá một cấu hình định tuyến trình duyệt cố định; nó không phải bản tái hiện các benchmark chế độ suy nghĩ hay lấy mẫu khuyến nghị trên model card.

Hành động tham chiếu do Sonnet viết là một mục tiêu hồi quy, không phải oracle cho mọi chiến lược trình duyệt hợp lý. Đây là một lượt chạy cho mỗi mô hình mới, và các hàng trong quá khứ không phải là so sánh tốc độ có kiểm soát.

| Mô hình | Kho GGUF chính thức | Bản sửa đổi được ghim | SHA-256 của GGUF |
| --- | --- | --- | --- |
| Spark-X2.5-4B | [XHToken/Spark-X2.5-4B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-4B-GGUF) | `9826e0be84e6e6e8b9668abc91421109a1df1e2d` | `adfcfa19a4ed6a5985da8bf565fe15f8e1a7e131d79bae2d19d48d1c40109428` |
| MiniCPM5-2B | [openbmb/MiniCPM5-2B-GGUF](https://huggingface.co/openbmb/MiniCPM5-2B-GGUF) | `2079a22f3beaa4e306449978533478fe0522f4b3` | `ec2d5801640099e97d8d7e8003ad4d81f336e757811f03a26173dddf386602fd` |
| Spark-X2.5-1.7B | [XHToken/Spark-X2.5-1.7B-GGUF](https://huggingface.co/XHToken/Spark-X2.5-1.7B-GGUF) | `1f7fa33b1245c14730da39e125714ad3a327901b` | `902bde2522394954ac17821b3e5fd0df02defbc6944f122253f2580acf0503f4` |

Model card hiện tại của MiniCPM báo cáo 2,516,756,480 tham số tổng cộng; bảng mới làm tròn giá trị này thành 2.52B. Nhãn tham số trong quá khứ được giữ nguyên như đã công bố. Xem model card gốc của [Spark 4B](https://huggingface.co/XHToken/Spark-X2.5-4B), [MiniCPM5-2B](https://huggingface.co/openbmb/MiniCPM5-2B) và [Spark 1.7B](https://huggingface.co/XHToken/Spark-X2.5-1.7B).

Tải xuống [dữ liệu so sánh](/blog/spark-minicpm-compact-tool-routing/comparison.json). Các yêu cầu đã lưu, phản hồi, băm theo từng trường hợp, cài đặt lượt chạy và trình tạo báo cáo nằm dưới `test/llm`. Hãy tái lập phép so sánh đã chuẩn bị bằng:

```powershell
node test/llm/run-spark-minicpm-comparison.mjs
node test/llm/report-spark-minicpm-comparison.mjs
node scripts/build-blog.mjs
```

Trình chạy yêu cầu các tệp GGUF được ghim nằm trong thư mục mô hình của LM Studio; `GGUF_MODEL_ROOT` và `LLAMA_SERVER` ghi đè thư mục mô hình và runtime. Nó từ chối ghi đè các lượt chạy đã hoàn tất; hãy tái lập trong một bản sao làm việc riêng với các thư mục kết quả ghi ngày của lượt này và các tệp siêu dữ liệu lượt chạy được dời sang một bên. Kết quả trước đó đến từ [so sánh mười mô hình](/blog/compact-tool-routing-models-compared), [Compass Tiny v1](/blog/webbrain-compass-tiny-v1) và [Compass Tiny v2](/blog/webbrain-compass-v2).

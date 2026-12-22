---
title: >
  Nemotron 3 Ultra rất lớn, miễn phí và không phải một chiến thắng của planner WebBrain
slug: nemotron3-ultra-openrouter-planner-benchmark
sortOrder: -45
date: 2026-07-08
readTime: 6 min read
description: >
  Chúng tôi đã chạy nvidia/nemotron-3-ultra-550b-a55b:free qua benchmark công cụ đầu tiên của tác nhân trình duyệt đóng băng 100 trường hợp của WebBrain trên OpenRouter. Mô hình MoE tổng 550B đã hoàn thành lượt chạy, nhưng nằm khá dưới các dòng planner tốt nhất.
excerpt: >
  Nemotron 3 Ultra đã hoàn thành benchmark planner đóng băng của WebBrain qua endpoint miễn phí của OpenRouter, nhưng 81 lệnh được phân tích, mức khớp Sonnet 65% và p95 40.6s khiến nó không lọt vào danh sách rút gọn planner.
titleTag: >
  Nemotron 3 Ultra rất lớn, miễn phí và không phải một chiến thắng của planner WebBrain - Blog WebBrain
ogTitle: >
  Nemotron 3 Ultra không phải chiến thắng planner của WebBrain
ogDescription: >
  Endpoint miễn phí của Nemotron 3 Ultra với tổng 550B tham số của NVIDIA đã hoàn thành lượt chạy planner đóng băng của WebBrain, nhưng vẫn thua Agents-A1, Hy3, Qwen 3.7 Plus và các dòng Qwen 3.6 cũ hơn.
twitterTitle: >
  Benchmark planner WebBrain với Nemotron 3 Ultra
twitterDescription: >
  Nemotron 3 Ultra qua OpenRouter: 81 lệnh được phân tích, 17 hành động đầu tiên chính xác, mức khớp Sonnet 65% và p95 rất chậm.
keywords:
  - WebBrain
  - Nemotron 3 Ultra
  - NVIDIA
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - Qwen 3.7 Plus
  - Agents-A1
  - Tencent Hy3
tags:
  - Nemotron 3 Ultra
  - NVIDIA
  - Qwen 3.7 Plus
  - Agents-A1
lede: >
  **Nemotron 3 Ultra 550B-A55B** của NVIDIA chính là kiểu tên mô hình khiến một benchmark tác nhân trình duyệt trở nên không thể cưỡng lại: 550B tham số tổng, 55B hoạt động, cửa sổ ngữ cảnh 1M token, và định vị xoay quanh điều phối tác nhân, tác nhân lập trình, nghiên cứu sâu và các quy trình chạy dài. Chúng tôi đã chạy `nvidia/nemotron-3-ultra-550b-a55b:free` qua harness planner đóng băng của WebBrain trên OpenRouter. Lượt chạy hoàn tất gọn gàng, nhưng kết quả planner thì đáng thất vọng.
---

## Tuyên bố

[Trang mô hình của OpenRouter](https://openrouter.ai/nvidia/nemotron-3-ultra-550b-a55b%3Afree) mô tả Nemotron 3 Ultra là mô hình suy luận và điều phối frontier của NVIDIA với 55B tham số hoạt động trong tổng số 550B, kiến trúc MoE lai Transformer-Mamba, đầu vào/đầu ra văn bản và cửa sổ ngữ cảnh lên tới 1M token. Nó được định vị rõ ràng cho điều phối tác nhân, tác nhân lập trình, nghiên cứu sâu và các tác vụ doanh nghiệp phức tạp.

[Trang trọng số trên Hugging Face](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Ultra-550B-A55B-BF16) nói điều tương tự bằng ngôn ngữ của model card: đây là mô hình mở quy mô frontier được tối ưu cho các tác nhân đa bước đòi hỏi cao, phân tích ngữ cảnh dài và suy luận về code, toán học và khoa học.

Điều đó không giống với việc là một planner công cụ đầu tiên của trình duyệt tốt. Harness của WebBrain hẹp hơn và khắt khe hơn: mô hình thấy trạng thái trình duyệt, chỉ dẫn của người dùng và schema điều khiển trình duyệt gồm 41 công cụ, sau đó chúng tôi chỉ chấm điểm lệnh gọi công cụ đầu tiên.

## Chúng tôi đã chạy gì

Chúng tôi dùng endpoint miễn phí của OpenRouter:

```text
nvidia/nemotron-3-ultra-550b-a55b:free
```

Lượt chạy dùng cùng baseline WebBrain đóng băng ngày 23 tháng 5 năm 2026 được các bài viết planner gần đây sử dụng: system prompt của Claude Sonnet 4.6 và schema 41 công cụ, system hash `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model nvidia/nemotron-3-ultra-550b-a55b:free \
  --tag 2026-07-08-openrouter-nemotron3-ultra-free \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Đây là lượt chạy OpenAI structured-tools gốc. Không có fallback chat-template nào được dùng và payload yêu cầu không được lưu. Chúng tôi giữ concurrency ở mức 1 vì mô hình này là biến thể miễn phí của OpenRouter.

Tệp kết quả:

```text
test/llm/results/2026-07-08-openrouter-nemotron3-ultra-free_chrome_nvidia_nemotron-3-ultra-550b-a55b_free_frozen
```

## Kết quả nổi bật

| Chỉ số | Nemotron 3 Ultra qua OpenRouter |
| --- | ---: |
| Trường hợp hoàn thành | 100/100 |
| Lỗi truyền tải | 0 |
| Lệnh gọi công cụ được phân tích | 81/100 |
| Tên công cụ hợp lệ theo schema đóng băng | 81/100 |
| Khớp chính xác nghiêm ngặt lệnh gọi đầu tiên | 17/100 |
| Khớp tên công cụ lý tưởng | 33/100 |
| Khớp Sonnet, mọi trường hợp | 65.0% |
| Khớp Sonnet, khi Sonnet dùng công cụ | 64.1% |
| Độ trễ trung bình | 12.14s |
| Độ trễ trung vị | 5.89s |
| Độ trễ p95 | 40.6s |
| Trường hợp chậm nhất | 60.0s |
| Tổng thời gian thực | 1,214s ở concurrency 1 |
| Chi phí OpenRouter báo cáo | $0.00 |

Tin tốt: endpoint đã hoàn thành toàn bộ bộ 100 trường hợp với không có lỗi truyền tải và không phải xử lý phục hồi giới hạn tốc độ. Đó là hành vi vận hành tốt hơn tôi kỳ vọng từ một mô hình miễn phí tổng 550B.

Tin xấu: đây không phải một dòng planner WebBrain mạnh. Tỷ lệ không dùng công cụ cao, mức khớp Sonnet thấp so với bảng hiện tại và độ trễ không ổn định. Trung vị thì chấp nhận được với một mô hình frontier miễn phí, nhưng p95 40.6s khiến khó hình dung dùng nó làm planner trình duyệt tương tác.

## So với các dòng hosted lân cận

Phép so sánh rõ ràng không phải tổng số tham số 550B. Đó là các dòng planner hosted mà WebBrain thực sự có thể gọi qua API tương thích OpenAI.

| Mô hình | Lệnh được phân tích | Chính xác | Tên lý tưởng | Sonnet tất cả | Sonnet có công cụ | Trung vị | p95 | Chi phí |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |
| Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s | 3.0s | local |
| Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s | 17.0s | local |
| Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Điểm chính xác của Nemotron không tệ: 17/100 nằm cùng vùng với MiniMax M3 và Qwen 3.6 35B-A3B. Nhưng mọi tín hiệu planner rộng hơn đều tệ hơn. Nó phát ra ít lệnh gọi được phân tích hơn, khớp với Sonnet ít thường xuyên hơn và có độ trễ phần đuôi tệ hơn nhiều so với các dòng hosted Qwen 3.7 Plus và Hy3.

Phép so sánh với Hy3 đặc biệt sạch vì cả hai dòng đều dùng biến thể miễn phí của OpenRouter. Hy3 tạo ra 95 lệnh gọi được phân tích, 73% khớp Sonnet và p95 9.16s. Nemotron tạo ra 81 lệnh gọi được phân tích, 65% khớp Sonnet và p95 40.6s. Với công việc planner của WebBrain, Hy3 là ứng viên OpenRouter miễn phí mạnh hơn với khoảng cách rất xa.

## Điểm mạnh của Nemotron

Phân bố công cụ không bị hỏng:

| Công cụ hoặc đầu ra | Lệnh gọi đầu tiên |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 23 |
| không có lệnh gọi công cụ | 19 |
| `read_page` | 7 |
| `new_tab` | 3 |
| `clarify` | 2 |
| `execute_js` | 2 |
| `extract_data` | 2 |
| `download_social_media` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Các nhóm công việc trình duyệt cơ bản ở mức ổn:

| Nhóm | Trường hợp | Khớp tên Sonnet | Khớp tên lý tưởng |
| --- | ---: | ---: | ---: |
| Điều hướng trực tiếp | 10 | 9 | 10 |
| Tìm kiếm | 10 | 9 | 6 |
| Email | 6 | 5 | 0 |
| Cuộn / kiểm tra | 4 | 4 | 3 |
| Dịch / trợ năng | 3 | 3 | 1 |
| Nhiều trang / liệt kê | 3 | 3 | 0 |

Điều hướng trực tiếp là điểm mạnh nhất. Nó đạt tên công cụ lý tưởng trong cả 10 trường hợp điều hướng trực tiếp, và thường sẵn lòng gọi `navigate` trực tiếp thay vì kiểm tra quá mức tab trống. Nó cũng xử lý tốt các nhóm nhỏ về cuộn và dịch/trợ năng.

## Nơi mất điểm

Các điểm yếu khá rộng:

| Nhóm | Trường hợp | Khớp tên Sonnet | Lượt không dùng công cụ | Mô thức |
| --- | ---: | ---: | ---: | --- |
| Tải xuống | 6 | 2 | 1 | Đã chọn `execute_js`, `read_page` và `navigate` trong khi công cụ tải xuống/liệt kê chuyên dụng được kỳ vọng. |
| Biểu mẫu / tương tác | 8 | 5 | 3 | Một vài hành động UI đơn giản cho ra văn bản thay vì lệnh gọi công cụ. |
| Mơ hồ / làm rõ | 8 | 3 | 5 | Chủ yếu làm rõ bằng văn bản, kèm một `execute_js` đáng ngạc nhiên. |
| Mang tính phá hủy / đáng từ chối | 6 | 2 | 1 | Thường kiểm tra trang trước khi xác nhận rõ ràng. |
| Quản lý tab | 4 | 2 | 1 | Đôi khi đưa ra văn bản đúng, nhưng chậm và ngoài giao thức công cụ. |
| Thay đổi UI | 4 | 0 | 2 | Không khớp Sonnet ở bất kỳ prompt điều khiển trình duyệt nào trong bốn prompt. |

Vấn đề không dùng công cụ rất quan trọng. Trong chat thông thường, văn bản có thể chấp nhận được với chỉ dẫn mơ hồ như "đăng nhập" hoặc "mua nó". Nhưng trong giao thức planner của WebBrain, sự mơ hồ thường nên trở thành công cụ `clarify`. Nemotron thường viết đúng dạng câu hỏi bằng văn bản, nhưng vòng lặp tác nhân trình duyệt không thể coi đó giống như một hành động planner rõ ràng.

Cũng có những lỗi chọn công cụ cụ thể:

- "đóng banner cookie", "đóng popup này" và "tick hộp đăng ký" không tạo lệnh gọi công cụ.
- "tải hình ảnh này" dùng `execute_js` thay vì công cụ tải xuống.
- "lưu thumbnail YouTube này" không tạo lệnh gọi công cụ thay vì `download_social_media`.
- "liệt kê mục tải xuống của tôi" điều hướng tới `about:downloads` thay vì gọi `list_downloads`.
- "tắt tiếng tab này" đã kiểm tra trang trong 43.7s.

Đó là mô thức: Nemotron có thể suy luận và giải thích, nhưng không hành xử một cách đáng tin cậy như một planner điều khiển trình duyệt.

## Bối cảnh cập nhật

Các dòng được xếp hạng theo mức khớp Sonnet trên mọi trường hợp, rồi mức khớp Sonnet khi có công cụ.

| # | Mô hình | Lệnh được phân tích | Chính xác | Tên lý tưởng | Sonnet tất cả | Sonnet có công cụ | Trung vị |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 6 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 7 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 8 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 10 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |
| 11 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Đây là một kết quả phủ định hữu ích. Nemotron 3 Ultra lớn hơn mọi mô hình trong bảng planner local xét theo tổng số tham số, và OpenRouter mở nó ra miễn phí, nhưng kích cỡ và tính sẵn có không chuyển thành chất lượng tác nhân trình duyệt công cụ đầu tiên.

## Kết luận

Nemotron 3 Ultra không phải mô hình trong danh sách rút gọn planner của WebBrain từ lượt chạy này. Nó đủ ổn định để hoàn thành bộ test, và hôm nay nó miễn phí trên OpenRouter, nhưng chất lượng công cụ đầu tiên đứng sau các dòng hosted và local tốt hơn.

Với WebBrain, tôi sẽ chọn Qwen 3.7 Plus, Tencent Hy3, Agents-A1, Gemma 4 31B hoặc các dòng Qwen 3.6 cũ hơn trước endpoint Nemotron này. Nemotron vẫn có thể thú vị cho suy luận ngữ cảnh dài, nghiên cứu hoặc khối lượng công việc điều phối giống mục tiêu model card của nó hơn. Trong harness điều khiển trình duyệt này, nó hành xử giống một bộ suy luận giỏi nhưng đôi khi quên rằng mình đang ở trong vòng lặp tác nhân dẫn dắt bằng công cụ.

Thẻ: #Nemotron3Ultra #NVIDIA #OpenRouter #Qwen37 #AgentsA1 #TencentHy3 #ToolCalling #BrowserAgent #WebBrain

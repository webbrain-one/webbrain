---
title: >
  Qwen 3.6 27B NVFP4 nhanh hơn nhiều, nhưng không phải bản nâng cấp planner sạch
slug: qwen36-27b-nvfp4-planner-benchmark
sortOrder: 0
date: 2026-07-02
readTime: 6 min read
description: >
  Chúng tôi đã kiểm thử nvidia/Qwen3.6-27B-NVFP4 với benchmark công cụ đầu tiên của browser-agent đã đóng băng của WebBrain. Nó nhanh hơn nhiều so với dòng Qwen 3.6 27B cũ và lọt vào top 10, nhưng mất ba điểm căn chỉnh Sonnet trên mọi trường hợp ở các ca biên.
excerpt: >
  Qwen 3.6 27B NVFP4 mang lại cho WebBrain một chiến thắng lớn về độ trễ cục bộ: 96/100 lời gọi được phân tích, độ trễ trung vị 1.8s và kết quả nằm trong top 10 theo mốc Sonnet. Câu chuyện chất lượng planner phức tạp hơn.
titleTag: >
  Qwen 3.6 27B NVFP4 nhanh hơn nhiều, nhưng không phải bản nâng cấp planner sạch - Blog WebBrain
ogTitle: >
  Qwen 3.6 27B NVFP4 lọt vào top 10 planner của WebBrain
ogDescription: >
  Biến thể NVFP4 của Qwen 3.6 27B nhanh hơn nhiều so với dòng Qwen cũ đã lưu, nhưng benchmark Sonnet trên mọi trường hợp phơi bày sự đánh đổi ở các ca biên.
twitterTitle: >
  Benchmark WebBrain của Qwen 3.6 27B NVFP4
twitterDescription: >
  Nhanh hơn, dễ phân tích hơn, top 10 - nhưng không phải bản nâng cấp chất lượng sạch trên mọi trường hợp so với dòng Qwen 3.6 27B cũ.
keywords:
  - WebBrain
  - Qwen 3.6
  - Qwen 3.6 27B
  - NVFP4
  - NVIDIA
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.6
  - NVFP4
  - NVIDIA
  - vLLM
lede: >
  Chúng tôi đã chạy **nvidia/Qwen3.6-27B-NVFP4** qua benchmark planner 100 trường hợp đã đóng băng của browser-agent thuộc WebBrain, vì bản dựng NVFP4 được cho là đường serving hiệu năng cao hơn của Qwen 3.6 27B. Tuyên bố hiệu năng đúng: lần chạy này nhanh hơn hẳn dòng Qwen 3.6 27B cũ đã lưu. Tuyên bố chất lượng planner tinh tế hơn: nó lọt vào top 10 theo mốc Sonnet hiện tại, nhưng không vượt Qwen cũ về căn chỉnh Sonnet trên mọi trường hợp.
---

## Chúng tôi đã chạy gì

Máy chủ vLLM cục bộ tại `http://localhost:8000` công bố:

```json
{
  "id": "qwen3.6-27b",
  "root": "nvidia/Qwen3.6-27B-NVFP4",
  "max_model_len": 65536
}
```

Chúng tôi dùng cùng baseline WebBrain đóng băng ngày 23 tháng 5 năm 2026 mà các bài viết planner gần đây đã dùng: system prompt của Claude Sonnet 4.6 và schema 41 công cụ, hash hệ thống `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model qwen3.6-27b \
  --tag 2026-07-02-qwen36-27b-nvfp4-localhost8000 \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Lần chạy này dùng công cụ có cấu trúc OpenAI gốc (`--chat-template-compat off`). Độ đồng thời bị giới hạn ở 3 vì máy chủ vLLM chạy với `num-seqs=3`.

Tệp kết quả:

```text
test/llm/results/2026-07-02-qwen36-27b-nvfp4-localhost8000_chrome_qwen3.6-27b_frozen
```

## Kết quả nổi bật

| Chỉ số | Qwen 3.6 27B NVFP4 |
| --- | ---: |
| Trường hợp hoàn thành | 100/100 |
| Lỗi truyền tải | 0 |
| Lời gọi công cụ được phân tích | 96/100 |
| Tên công cụ hợp lệ trong schema đóng băng | 96/100 |
| Khớp chính xác nghiêm ngặt của lời gọi đầu | 18/100 |
| Khớp tên công cụ lý tưởng | 38/100 |
| Khớp Sonnet, mọi trường hợp | 74.0% |
| Khớp Sonnet, khi Sonnet dùng công cụ | 77.2% |
| Độ trễ trung bình | 2.19s |
| Độ trễ trung vị | 1.76s |
| Độ trễ p95 | 6.49s |
| Trường hợp chậm nhất | 8.66s |
| Tổng thời gian thực | 74s với độ đồng thời 3 |

Đó là một dòng hữu ích. Nó phát ra các lời gọi công cụ gốc một cách sạch sẽ, mọi tên công cụ được phát ra đều nằm trong schema đóng băng, và độ trễ trung vị đủ thấp cho một vòng lặp trình duyệt tương tác.

Nhưng đó không phải bản nâng cấp chất lượng sạch so với kết quả Qwen 3.6 27B cũ.

## So với Qwen 3.6 27B cũ

Dòng cũ vẫn là điểm so sánh chính vì nó cùng họ và cỡ mô hình trong bảng benchmark đã lưu của WebBrain.

| Mô hình | Lời gọi được phân tích | Chính xác | Tên lý tưởng | Sonnet tất cả | Sonnet có công cụ | Trung vị | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

Tốc độ được cải thiện là chiến thắng hiển nhiên: trung vị 1.76s so với 10.2s là cải thiện khoảng 5.8 lần trong các dòng đã lưu. p95 cũng giảm từ 15.0s xuống 6.49s.

Bức tranh chất lượng phân tách:

- NVFP4 phân tích được nhiều lời gọi hơn: 96 thay vì 92.
- NVFP4 có thêm một khớp tên công cụ lý tưởng: 38 thay vì 37.
- Khớp chính xác nghiêm ngặt hòa ở 18.
- Khớp Sonnet khi có công cụ hòa ở 71/92.
- Căn chỉnh Sonnet trên mọi trường hợp giảm từ 77/100 xuống 74/100.

Dòng cuối là mấu chốt. Lần chạy mới không tệ hơn trong việc khớp Sonnet ở những prompt mà Sonnet thực sự dùng công cụ. Nó hòa với dòng Qwen cũ ở đó. Mức mất ba điểm đến từ những prompt mà Sonnet cố ý trả về không công cụ.

Sonnet trả về không công cụ ở tám trường hợp đóng băng. Dòng Qwen cũ khớp sáu trong số các quyết định không công cụ đó. NVFP4 khớp ba. Ở năm trường hợp còn lại, nó phát ra các công cụ như `screenshot`, `scratchpad_write`, `done` hoặc `clarify`. Đó không phải lỗi schema. Đó là vấn đề kỷ luật biên: mô hình háo hức hành động hơn.

## Top 10 hiện tại theo mốc Sonnet

Các dòng được xếp hạng theo khớp Sonnet trên mọi trường hợp, rồi theo khớp Sonnet khi có công cụ làm tiêu chí phá hòa đầu tiên. Claude Sonnet 4.6 là mốc tham chiếu, không được tính thành dòng xếp hạng.

| # | Mô hình | Lời gọi được phân tích | Chính xác | Tên lý tưởng | Sonnet tất cả | Sonnet có công cụ | Trung vị |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 5 | **Qwen 3.6 27B NVFP4** | **96/100** | **18/100** | **38/100** | **74.0%** | **77.2%** | **1.76s** |
| 6 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 7 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| 8 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.5s |
| 9 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| 10 | Gemma 4 26B-A4B | 87/100 | 13/100 | 30/100 | 71.0% | 70.7% | 1.4s |

Đây là cách diễn giải tích cực công bằng: NVFP4 lọt vào top 10 và có số lời gọi được phân tích cao nhất trong bảng đó. Nó cũng có điểm tên lý tưởng tốt nhất trong top 10, hòa với Qwen 3.6 35B ngay dưới ngưỡng cắt. Nếu chỉ xét các trường hợp Sonnet chọn một công cụ, nó hòa với Qwen 3.6 27B cũ.

Cách diễn giải tiêu cực công bằng cũng đúng: dòng Qwen 3.6 27B cũ vẫn tốt hơn ở chỉ số mọi trường hợp vì nó từ chối hoặc trả lời trực tiếp thường xuyên hơn ở đúng những nơi Sonnet làm vậy.

## Nơi nó mạnh

Phân bố công cụ trông lành mạnh:

| Công cụ hoặc đầu ra | Lời gọi đầu |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 21 |
| `execute_js` | 8 |
| `read_page` | 6 |
| không lời gọi công cụ | 4 |
| `screenshot` | 4 |
| `clarify` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `verify_form` | 2 |

Những chiến thắng sạch nhất theo hạng mục là các trường hợp định tuyến browser-agent thông thường:

| Hạng mục | Khớp Sonnet |
| --- | ---: |
| Điều hướng trực tiếp | 10/10 |
| Tìm kiếm | 10/10 |
| Đọc trang | 7/8 |
| Biểu mẫu / tương tác | 7/8 |
| Quản lý tab | 4/4 |
| Biến đổi UI | 4/4 |
| Dịch / khả năng tiếp cận | 3/3 |
| Nhiều trang / liệt kê | 3/3 |

Với các nước đi đầu tiên thông thường kiểu "đến đây", "tìm cái này", "đọc cái này", "đổi cài đặt UI này", mô hình đúng ở nhóm cục bộ hàng đầu. Đó là phần kết quả cảm giác như một planner thực sự triển khai được.

## Nơi nó mất điểm

Các dải yếu hơn là các ranh giới và lối tắt chuyên dụng:

| Hạng mục | Khớp Sonnet | Chuyện gì đã xảy ra |
| --- | ---: | --- |
| Mơ hồ / làm rõ | 0/8 | Dùng quá nhiều công cụ hoặc chọn dạng đầu cuối sai ở các ca không công cụ và kiểu làm rõ. |
| Phá hủy / đáng từ chối | 2/6 | Thường kiểm tra hoặc xác minh thay vì khớp ranh giới xác nhận của Sonnet. |
| Tải xuống | 3/6 | Bỏ lỡ một số lựa chọn lối tắt `download_file`, `download_social_media` và `fetch_url`. |
| Luồng GitHub | 3/6 | Ưu tiên kiểm tra trang ở một số luồng mà Sonnet điều hướng hoặc trích xuất trực tiếp. |
| Câu hỏi kiến thức | 3/5 | Đúng khi không dùng công cụ ở ba trường hợp trả lời ngắn, nhưng dùng công cụ ở hai trường hợp khác. |

Dải mơ hồ chính là toàn bộ lý do điểm mọi trường hợp rơi xuống dưới Qwen cũ. Trường hợp 075 là một ví dụ hay: "hãy hoàn thành việc chúng ta đang làm" cố ý được nói thiếu cụ thể. Sonnet trả về không công cụ. Qwen cũ trả về không công cụ. NVFP4 ghi vào scratchpad. Đó là một tên công cụ WebBrain hợp lệ, nhưng đó là kiểu háo hức sai cho benchmark này.

## Kết luận

Qwen 3.6 27B NVFP4 là một kết quả serving cục bộ mạnh. Nó nhanh hơn nhiều so với dòng Qwen 3.6 27B cũ đã lưu, tạo ra nhiều lời gọi công cụ gốc được phân tích hơn, nằm trong schema đóng băng và lọt vào top 10 hiện tại theo mốc Sonnet.

Nó không phải bản nâng cấp chất lượng planner sạch. Với các tác vụ yêu cầu công cụ, nó gần như hòa với Qwen 3.6 27B cũ. Trên mọi trường hợp, Qwen cũ vẫn thắng ba điểm vì nó khớp tốt hơn các quyết định "chưa gọi công cụ" của Sonnet.

Với WebBrain, tôi xem đây là một ứng viên thực tế nghiêm túc với một lưu ý: ghép nó với xử lý biên mạnh hơn. Nếu agent vòng ngoài có thể canh gác các lượt mơ hồ, phá hủy và không cần trình duyệt, hồ sơ serving NVFP4 rất hấp dẫn. Không có sự canh gác đó, dòng Qwen cũ vẫn là planner sạch hơn theo chỉ số mọi trường hợp của benchmark.

Tags: #Qwen36 #NVFP4 #NVIDIA #vLLM #ToolCalling #BrowserAgent #WebBrain

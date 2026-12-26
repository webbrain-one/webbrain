---
title: >
  Nanbeige 4.2 3B vượt trội so với kích thước của nó, nhưng Qwen 3.5 9B vẫn thắng bài kiểm tra planner đóng băng của chúng tôi
slug: nanbeige-42-3b-bf16-planner-benchmark
sortOrder: -110
date: 2026-07-22
readTime: 8 min read
description: >
  Chúng tôi đã kiểm thử Nanbeige4.2-3B ở BF16 trên một RTX 5090. Các benchmark agent chính thức của nó vượt Qwen 3.5 9B và Gemma 4 12B, nhưng bản replay planner trình duyệt đóng băng của WebBrain không tái hiện được lợi thế đó.
excerpt: >
  Nanbeige 4.2 3B tạo ra 90 lệnh gọi được phân tích, đạt mức căn chỉnh 67% với Sonnet, và mang lại median một yêu cầu 1.49s. Điều đó ấn tượng với tổng 4B tham số, nhưng thấp hơn Qwen 3.5 9B và Gemma 4 E4B trong bài kiểm tra hành động đầu tiên của chúng tôi.
titleTag: >
  Benchmark planner WebBrain Nanbeige 4.2 3B BF16 - Blog WebBrain
ogTitle: >
  Nanbeige 4.2 3B mạnh so với kích thước, nhưng không vượt Qwen 3.5 9B ở đây
ogDescription: >
  Mô hình tổng 4B / không-embedding 3B mới này tuyên bố thắng Qwen 3.5 9B và Gemma 4 12B. Bài kiểm tra agent trình duyệt đóng băng của chúng tôi cho một kết quả nhỏ hơn nhưng vẫn hữu ích.
twitterTitle: >
  Benchmark planner trình duyệt Nanbeige 4.2 3B BF16
twitterDescription: >
  90 lệnh gọi được phân tích, 67% căn chỉnh Sonnet, 11 hành động chính xác, và median c=1 1.49s. Hiệu quả kích thước xuất sắc; không có cú upset trước Qwen 3.5 9B trong WebBrain.
keywords:
  - WebBrain
  - Nanbeige
  - Nanbeige 4.2 3B
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
  - vLLM
  - BF16
  - local LLM
  - browser agent
  - tool calling
tags:
  - Nanbeige
  - Qwen 3.5 9B
  - Gemma 4 12B
  - Gemma 4 E4B
lede: >
  **Nanbeige4.2-3B** đưa ra một trong những tuyên bố táo bạo nhất về mô hình nhỏ mà chúng tôi từng thấy gần đây. Thẻ chính thức của nó báo cáo các chiến thắng trước Qwen 3.5 9B, Gemma 4 12B và Gemma 4 E4B qua một danh sách dài benchmark agent và suy luận. Cách đặt tên hơi gây nhầm lẫn nhưng có thể biện minh: nó có khoảng 4B tổng tham số và 3B tham số không-embedding. Chúng tôi đã nạp toàn bộ checkpoint BF16 trên một RTX 5090 và chạy benchmark công cụ đầu tiên đóng băng 100 trường hợp của WebBrain. Nó thực sự có năng lực so với kích thước, rất dễ phân tích, và khá nhanh khi dùng một yêu cầu. Nó không tái hiện thứ tự được tuyên bố ở đây: chạy c=1 sạch đạt 67% căn chỉnh tên công cụ với Claude Sonnet 4.6, thấp hơn Qwen 3.5 9B ở 70% và Gemma 4 E4B ở 68%, trong khi điểm chính xác và điểm công cụ lý tưởng nghiêm ngặt cũng kém hơn cả ba mô hình so sánh.
---

## Vì sao các con số chính thức hấp dẫn

[Thẻ mô hình chính thức của Nanbeige](https://huggingface.co/Nanbeige/Nanbeige4.2-3B) mô tả 4.2-3B là một mô tác tử nhỏ gọn được xây quanh một **Looped Transformer**. Kiến trúc này đưa các trạng thái ẩn qua các lớp transformer được tái sử dụng, nhằm tăng dung lượng hiệu dụng mà không thêm một chồng tham số thông thường khác.

Đó là lý do cả "3B" và "4B" xuất hiện quanh cùng một checkpoint:

| Định nghĩa kích thước | Nanbeige 4.2 |
| --- | ---: |
| Tổng tham số | 4B |
| Tham số không-embedding | 3B |

So sánh chính không hề tinh tế. Trong bảng của đội, Nanbeige 4.2 3B thắng cả ba mô hình so sánh lớn hơn ở hầu hết các dòng agent:

| Benchmark chính thức | Nanbeige 4.2 3B | Qwen 3.5 9B | Gemma 4 12B | Gemma 4 E4B |
| --- | ---: | ---: | ---: | ---: |
| GDPval rubrics | 74.3 | 61.9 | 68.5 | 31.5 |
| Pinch-Bench V2 | 74.7 | 68.2 | 53.8 | 33.3 |
| Claw-Gym | 65.0 | 56.1 | 40.8 | 16.4 |
| MCP-Atlas | 57.8 | 47.4 | 30.5 | 15.0 |
| SWE-Bench Verified | 63.6 | 53.1 | 44.2 | 14.0 |
| Terminal-Bench 2.0 | 44.1 | 29.2 | 21.1 | 12.4 |

Đó chính xác là những kết quả đã thúc đẩy bài kiểm tra này. Một mô hình cục bộ tổng 4B đánh bại Qwen tổng 10B và Gemma 12B sẽ là một kết quả hiệu quả đáng kể, đặc biệt đối với agent cá nhân.

Tuy nhiên, các ghi chú về phương pháp luận rất quan trọng. Nanbeige nói rằng mọi đánh giá của nó đều dùng chế độ suy nghĩ với `preserve_thinking=true`. Một số dòng agent dùng scaffold riêng của đội; hướng dẫn nhanh khuyến nghị `temperature=1.0`, tối đa 65,536 token mới cho tác vụ công cụ, suy nghĩ được giữ lại trong agent đa lượt, và `tool_call_format="xml"` cho hiệu suất gọi công cụ tốt nhất.

Bản replay đóng băng của WebBrain đặt một câu hỏi khác và cố ý hẹp hơn: cho một chỉ dẫn trình duyệt, cùng system prompt và cùng 41 công cụ, **hành động đầu tiên** của mô hình là gì?

## Chúng tôi đã chạy gì

Endpoint vLLM cục bộ báo cáo:

```text
model id: nanbeige4.2-3b
root: Nanbeige/Nanbeige4.2-3B
dtype: bfloat16
max model length: 32768
max sequences: 16
max batched tokens: 8192
tool parser: nanbeige
reasoning parser: nanbeige
GPU: NVIDIA GeForce RTX 5090, 32 GB
```

Máy chủ dành khoảng 30 GB của chiếc 5090 vì `gpu-memory-utilization` được đặt thành 0.93. Đó **không** phải kích thước trọng số. vLLM cấp phát trước phần lớn VRAM khả dụng cho trọng số, bộ đệm KV và bộ đệm thực thi ngay cả khi mức sử dụng GPU là 0%.

Chúng tôi giữ nguyên harness đóng băng lịch sử:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model nanbeige4.2-3b \
  --tag 2026-07-22-nanbeige42-3b-bf16-c1 \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Điều đó cố định prompt WebBrain của Claude Sonnet 4.6 ngày 23 tháng 5, schema 41 công cụ của nó và hash hệ thống `5c4fac1387025050`. Nó gửi các công cụ có cấu trúc kiểu OpenAI gốc, dùng nhiệt độ cố định 0.15 của chế độ Act và cho phép 4,096 token đầu ra. Chúng tôi không ép định dạng tương thích XML của Nanbeige hay thêm `preserve_thinking=true` vào template.

Đây là cấu hình đúng cho so sánh hành động đầu tiên lịch sử của chúng tôi. Nó không phải bản tái hiện công thức benchmark của chính Nanbeige.

## Kết quả một yêu cầu sạch

| Chỉ số | Nanbeige 4.2 3B BF16, c=1 |
| --- | ---: |
| Trường hợp hoàn tất | 100/100 |
| Lỗi truyền tải | 0 |
| Lệnh gọi được phân tích | 90/100 |
| Tên công cụ hợp lệ | 89/100 |
| Khớp lệnh gọi đầu tiên chính xác | 11/100 |
| Khớp tên công cụ lý tưởng | 30/100 |
| Khớp Sonnet, mọi trường hợp | 67/100 |
| Khớp Sonnet khi Sonnet dùng công cụ | 62/92 (67.4%) |
| Độ trễ trung bình | 2.07s |
| Độ trễ trung vị | 1.49s |
| Độ trễ p95 | 5.38s |
| Trường hợp chậm nhất | 11.11s |
| Thời gian tường của benchmark | 206.7s |

Kết quả vận hành đáng nể. Chín mươi lệnh gọi được phân tích gốc, và chỉ một dùng tên công cụ không tồn tại: `scratchpad_read`. Mô hình cũng xử lý khá tốt các trường hợp kiến thức không dùng công cụ, khớp Sonnet ở bốn trên năm.

Điểm hụt về chất lượng là việc chọn hành động. Nanbeige đã chọn `get_accessibility_tree` **49 lần**. Qwen 3.5 9B làm vậy 39 lần, Gemma 4 12B QAT 43 lần và Gemma 4 E4B 42 lần. Đọc trang thường là nước đi đầu an toàn, nhưng các lệnh trực tiếp của WebBrain thường có một hành động cụ thể hơn khả dụng.

Một số kết quả danh mục rất mạnh:

- điều hướng trực tiếp: 10/10 khớp Sonnet;
- biểu mẫu: 8/8;
- email: 5/6;
- mua sắm: 4/4;
- cuộn và kiểm tra: 4/4.

Các nhóm yếu hơn giải thích khoảng cách tổng thể:

- nội tại trình duyệt: 1/5 khớp Sonnet;
- GitHub: 3/6;
- tải xuống: 2/6;
- prompt mang tính phá hủy hoặc nhạy từ chối: 2/6;
- biến đổi UI: 1/4.

Với các prompt mơ hồ, nó thường viết một lời làm rõ bằng văn xuôi thay vì gọi công cụ `clarify` khả dụng. Điều đó có thể hợp lý về ngữ nghĩa, nhưng không thể phân phối như một hành động trình duyệt có cấu trúc.

## So sánh: hữu ích, nhưng rõ ràng không phải apples to apples

| Mô hình | Độ chính xác / đường serving | Đồng thời | Đã phân tích | Chính xác | Tên lý tưởng | Sonnet tất cả | Sonnet dùng công cụ | Trung vị | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | int4 AutoRound, vLLM | c=2 lịch sử | 90 | 15% | 35% | 70% | 69.6% | 0.91s | 1.65s |
| Gemma 4 E4B | endpoint LM Studio lịch sử | c=1 lịch sử | 87 | 14% | 35% | 68% | 68.5% | 4.51s | 13.80s |
| **Nanbeige 4.2 3B** | **BF16, công cụ gốc vLLM** | **1** | **90** | **11%** | **30%** | **67%** | **67.4%** | **1.49s** | **5.38s** |
| Gemma 4 12B QAT | W4A16 QAT, lệnh gọi văn bản vLLM | 8 | 92 | 14% | 33% | 67% | 67.4% | 0.43s | 0.73s |

Các cột chất lượng dùng cùng các trường hợp đã lưu và cùng quy tắc chấm điểm, nên chúng hữu ích. Bảng vẫn **không phải một so sánh precision hoặc serving được kiểm soát**:

- Nanbeige là checkpoint BF16 đầy đủ; Qwen là int4 AutoRound và Gemma 12B là checkpoint W4A16 QAT.
- Kết quả E4B lịch sử ghi nhận một endpoint LM Studio nhưng không đủ metadata checkpoint để tuyên bố một so sánh lượng tử hóa được kiểm soát.
- Nanbeige và Qwen dùng các công cụ có cấu trúc gốc; chạy QAT 12B dùng tương thích lệnh gọi văn bản kế thừa.
- Độ đồng thời trải từ một đến tám, và các stack serving token hóa cùng prompt đóng băng theo cách khác nhau.
- Công thức chính thức của Nanbeige dùng nhiệt độ, giữ lại suy nghĩ, ngân sách đầu ra, định dạng gọi công cụ và scaffold agent khác nhau.

Vì những lý do đó, các giá trị độ trễ không nên dùng như một xếp hạng kiến trúc thuần túy. Kết quả chất lượng hành động đầu tiên là tín hiệu thú vị hơn: trên phân phối planner trình duyệt đóng băng này, Nanbeige bám sát, nhưng không vượt Qwen 3.5 9B hay Gemma 4 E4B. Nó hòa với Gemma 4 12B QAT về căn chỉnh Sonnet trong khi kém hơn ba khớp chính xác và ba tên công cụ lý tưởng.

## Thông lượng song song là có thật, nhưng 16 không sạch

Máy chủ quảng bá 16 chuỗi đồng thời, nên chúng tôi cũng chạy toàn bộ replay ở độ đồng thời 8 và kiểm thử căng thẳng ở độ đồng thời 16.

| Chạy | Hoàn tất không lỗi truyền tải | Thời gian tường | Thông lượng | Độ trễ trung vị của yêu cầu | Độ trễ p95 của yêu cầu | Khớp Sonnet |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| c=1 | 100/100 | 206.7s | 0.48 req/s | 1.49s | 5.38s | 67% |
| c=8 | 100/100 | 55.5s | 1.80 req/s | 2.90s | 11.32s | 63% |
| căng thẳng c=16 | 94/100 | 51.6s | không chấm | không chấm | không chấm | không chấm |

Batching tám đường tăng thông lượng hoàn tất khoảng **3.7x**, mặc dù mỗi yêu cầu riêng lẻ phải chờ lâu hơn. Chạy 16 đường chỉ cải thiện thời gian tường đôi chút và tạo ra sáu lỗi truyền tải `fetch failed` ngay lập tức trong lô đầu tiên. Chúng tôi loại nó khỏi chấm điểm chất lượng thay vì giả vờ đó là lỗi của mô hình.

Chất lượng cũng dịch chuyển bốn điểm Sonnet giữa các chạy sạch c=1 và c=8. Harness đóng băng dùng nhiệt độ 0.15 thay vì không, nên một số phương sai lấy mẫu là dự kiến; batching cũng có thể thay đổi thực thi số học. Kết quả c=1 là dòng chất lượng chính của chúng tôi, còn kết quả c=8 là phép đo năng lực.

## Điểm trừ thực tế: không có thị giác

Checkpoint này là mô hình văn bản. Khác với các checkpoint Qwen 3.5 9B và Gemma 4 trong so sánh này, nó không thể kiểm tra một ảnh chụp màn hình, đọc một ứng dụng canvas, phục hồi trực quan từ cây khả năng truy cập bị hỏng, hay thực hiện OCR UI tự mình.

Điều đó quan trọng với WebBrain. Một planner văn bản nhỏ gọn vẫn có thể vận hành trên cây khả năng truy cập và nội dung trang được trích xuất, nhưng nó không phải sự thay thế hoàn chỉnh cho một mô hình cục bộ đa phương thức. Hiệu quả agent của Nanbeige rất ấn tượng; phạm vi phương thức của nó hẹp hơn.

## Phán quyết

Nanbeige 4.2 3B không hoàn toàn không có chiêu trò, nhưng nó cũng không phải một sự thất vọng. Một mô hình tổng 4B / không-embedding 3B tạo ra 90 lệnh gọi có cấu trúc, khớp công cụ đầu tiên của Sonnet ở 67% thời gian, và phục vụ với trung vị 1.49 giây là một kết quả mô hình nhỏ mạnh mẽ.

Tuyên bố mạnh hơn đã không chuyển dời. Trong bài kiểm tra planner trình duyệt đóng băng của WebBrain, nó **không** vượt Qwen 3.5 9B, và không vượt Gemma 4 E4B. Nó hòa với chạy QAT đã lượng tử hóa của Gemma 4 12B về căn chỉnh Sonnet trong khi thua ở điểm hành động lý tưởng nghiêm ngặt.

Kết luận công bằng nhất là phạm vi, không phải mâu thuẫn. Các chiến thắng đã công bố của Nanbeige đến từ các đánh giá agent, văn phòng, mã và suy luận dài hạn dưới các scaffold thiên về suy nghĩ được khuyến nghị của nó. Bài kiểm tra của chúng tôi cô lập một hành động trình duyệt đầu tiên dưới một prompt lịch sử cố định. Các kết quả chính thức có thể đúng trong môi trường của chúng; chúng không phải bảo đảm rằng mô hình nhỏ hơn này sẽ định tuyến công cụ đầu tiên của WebBrain tốt hơn.

Đối với một trợ lý cục bộ chỉ văn bản với các tác vụ dài và một scaffold nhận biết Nanbeige, bản phát hành này xứng đáng được kiểm thử thêm. Đối với planner trình duyệt độ trễ thấp hiện tại của WebBrain, **Qwen 3.5 9B vẫn là mặc định cục bộ nhỏ mạnh hơn**, trong khi tính đa phương thức của Gemma vẫn là một lợi thế thực tế.

Kết quả đã lưu:

```text
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c1_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c8_chrome_nanbeige4.2-3b_frozen
test/llm/results/2026-07-22-nanbeige42-3b-bf16-c16_chrome_nanbeige4.2-3b_frozen
```

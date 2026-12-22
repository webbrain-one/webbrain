---
title: >
  Gemma 4 31B QAT lặng lẽ trở thành planner Gemma cục bộ tốt nhất mà chúng tôi từng thử nghiệm
slug: gemma-4-31b-qat-planner-benchmark
sortOrder: 0
date: 2026-06-20
readTime: 7 min read
description: >
  Chúng tôi đã kiểm thử google/gemma-4-31B-it-qat-w4a16-ct thông qua vLLM trên harness frozen first-tool-call của agent trình duyệt WebBrain. Nó cải thiện so với bản chạy Gemma 4 31B int4 cũ và vượt sát Qwen 3.6 27B về chất lượng hành động đầu tiên khắt khe trong khi chạy nhanh hơn nhiều.
excerpt: >
  Gemma 4 31B QAT không được định thương hiệu như một thế hệ mới, nhưng trong bench planner cục bộ của WebBrain nó hành xử như một bản nâng cấp đáng kể: 95/100 lời gọi được phân tích, 19% khớp chính xác, 37% khớp tên công cụ và độ trễ trung vị 0.55s.
titleTag: >
  Gemma 4 31B QAT lặng lẽ trở thành planner Gemma cục bộ tốt nhất mà chúng tôi từng thử nghiệm - Blog WebBrain
ogTitle: >
  Gemma 4 31B QAT trở thành planner Gemma cục bộ tốt nhất mà chúng tôi từng thử nghiệm
ogDescription: >
  Bản chạy Gemma 4 31B QAT w4a16 cải thiện so với kết quả Gemma 31B int4 cũ và vượt sát Qwen 3.6 27B về chất lượng hành động đầu tiên khắt khe.
twitterTitle: >
  Benchmark planner WebBrain của Gemma 4 31B QAT
twitterDescription: >
  QAT biến Gemma 4 31B thành planner agent trình duyệt cục bộ mạnh hơn và nhanh hơn.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 31B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.6 27B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.6 27B
lede: >
  Chúng tôi đã chạy **google/gemma-4-31B-it-qat-w4a16-ct** qua chính harness frozen first-tool-call của WebBrain mà chúng tôi dùng để so sánh các planner cục bộ. Kết quả nhỏ về thương hiệu nhưng lớn trên thực tế: bản build QAT cải thiện so với kết quả Gemma 4 31B int4 cũ, vượt sát Qwen 3.6 27B về chất lượng hành động đầu tiên khắt khe và đạt điều đó với độ trễ trung vị dưới một giây.
---

## Chúng tôi đã chạy gì

Endpoint là một máy chủ vLLM cục bộ cung cấp:

```text
model id: gemma-4-31b
root: google/gemma-4-31B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Chúng tôi dùng cùng harness planner legacy đã đóng băng như trong bài viết mới nhất về mô hình cục bộ:

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-31b \
  --tag 2026-06-20-vllm-legacy \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Điều đó có nghĩa là 100 prompt agent trình duyệt một lượt, system prompt WebBrain Claude Sonnet 4.6 ngày 23 tháng 5 cùng schema 41 công cụ, tương thích lời gọi văn bản legacy, không có trường `tools` gốc của OpenAI và một request đang hoạt động tại một thời điểm.

Các tệp kết quả nằm ở:

```text
test/llm/results/2026-06-20-vllm-legacy_chrome_gemma-4-31b_frozen
```

## Kết quả

| Chỉ số | Gemma 4 31B QAT w4a16 |
| --- | ---: |
| Trường hợp hoàn tất | 100/100 |
| Lỗi truyền tải | 0 |
| Lời gọi được phân tích | 95/100 |
| Khớp chính xác lời gọi đầu tiên | 19/100 |
| Khớp tên công cụ | 37/100 |
| Độ trễ trung bình | 0.67s |
| Độ trễ trung vị | 0.55s |
| Độ trễ p95 | 1.07s |
| Trường hợp chậm nhất | 5.01s |
| Bộ nhớ GPU quan sát được | ~30.1 GB đã dùng trên RTX 5090 |

Đây là kết quả planner cục bộ tốt nhất thuộc gia đình Gemma mà chúng tôi lưu được cho đến nay.

Bản chạy Gemma 4 31B int4 AutoRound cũ vốn đã hữu ích, nhưng bản build QAT cải thiện mọi chỉ số hành động đầu tiên quan trọng ở đây:

| Mô hình | Lời gọi được phân tích | Chính xác | Tên | Trung vị | p95 |
| --- | ---: | ---: | ---: | ---: | ---: |
| Intel Gemma 4 31B int4 AutoRound | 88/100 | 14% | 34% | 0.63s | 1.46s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s | 1.07s |

Sự cải thiện này không chỉ là dọn dẹp định dạng. Mô hình QAT đã giảm các câu trả lời không dùng công cụ từ 12 xuống 5, tăng các khớp chính xác lời gọi đầu tiên thêm 5 điểm và giảm nhẹ thói quen quá thận trọng `get_accessibility_tree` từ 45 lời gọi xuống 41. Nó vẫn thường xuyên kiểm tra trang, nhưng ít có nguy cơ bị đình trệ trước khi thực hiện một nước đi đầu tiên hữu dụng.

## So sánh với Qwen 3.6 27B

Đây là phần làm cho bản chạy trở nên thú vị vượt ra ngoài gia đình Gemma.

| Mô hình | Lời gọi được phân tích | Chính xác | Tên | Độ trễ trung vị |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Gemma 4 31B QAT w4a16 | 95/100 | 19% | 37% | 0.55s |

Vậy đúng vậy: trong bản replay hành động đầu tiên khắt khe này, Gemma 4 31B QAT vượt sát Qwen 3.6 27B về chất lượng. Đây không phải một chiến thắng áp đảo. Đó là +3 lời gọi được phân tích, +1 điểm chính xác và hòa điểm khớp tên công cụ. Nhưng chênh lệch độ trễ thì hoàn toàn không sít sao: trung vị 0.55s so với 10.2s.

Điều đó mang lại cho nó một hồ sơ rất khác so với đánh đổi thường thấy "mô hình cục bộ lớn hơn thì thông minh hơn nhưng chậm hơn". Ở đây, bản chạy Gemma QAT vừa tốt hơn một chút vừa nhanh hơn hẳn trong cấu hình vLLM này.

Cách đặt tên cũng theo nghĩa đen một cách đáng khen. Đây giống kiểu cải thiện mà người ta có lẽ đã gọi là "Gemma 4.1 31B" nếu nó được phát hành như một bản làm mới checkpoint thông thường. Thay vào đó Google đặt tên theo cơ chế: QAT. Điều đó có lẽ trung thực hơn. Mô hình không tuyên bố là một thế hệ mới; nó là một biến thể định hướng serving nhận biết lượng tử hóa và hành xử như một bản nâng cấp planner thực sự.

Phép loại suy với bước nhảy từ Qwen 3.5 lên Qwen 3.6 rất hữu ích, nhưng có một lưu ý: chúng tôi không có bản chạy Qwen 3.5 27B nào được lưu trong bộ kết quả WebBrain này. Vì vậy đây không phải so sánh trước/sau được đo kiểu Qwen. Đó là một phép loại suy về hành vi: cùng một gia đình nền bỗng trở nên hữu ích hơn cho định tuyến agent vì biến thể được triển khai đã thay đổi ranh giới chất lượng–tốc độ trên thực tế.

## Sonnet 4.6 làm mốc tham chiếu

Bản replay lời gọi đầu tiên lý tưởng khắt khe rất hữu ích, nhưng benchmark WebBrain cũ hơn dùng một mốc tham chiếu khác: coi Claude Sonnet 4.6 là chân lý và hỏi mỗi mô hình thường xuyên chọn cùng công cụ đầu tiên đến mức nào.

Đây là góc nhìn đó được cập nhật với các bản chạy mới hơn. Các hàng tháng 5 gốc đến từ bản xuất Sonnet đã công bố. Các hàng mới hơn được chấm trên cùng 100 lựa chọn tên công cụ của Sonnet từ bản xuất đó, nên bảng này nói về sự căn chỉnh công cụ đầu tiên, không phải sự bằng nhau của đối số.

| # | Mô hình | Khớp tất cả | Khớp khi Sonnet dùng công cụ | Tỷ lệ lời gọi công cụ | Tỷ lệ tên hợp lệ | Trung vị |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100% | 100% | 92% | 92% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 3.1s |
| 4 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 87% | 0.63s |
| 5 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 5.5s |
| 6 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 1.4s |
| 7 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 10.3s |
| 8 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 89% | 0.91s |
| 9 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 4.5s |
| 10 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 2.6s |
| 11 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 0.35s |
| 12 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 75% | 4.0s |
| 13 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 1.9s |
| 14 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 3.2s |
| 15 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 93% | 0.48s |
| 16 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 5.9s |
| 17 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 0.45s |
| 18 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 0.78s |
| 19 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 81% | 5.0s |
| 20 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 1.7s |

Đây là phiên bản mạnh nhất của kết quả QAT. Trong bảng tham chiếu Sonnet, Gemma 4 31B QAT hòa điểm tất-cả-trường-hợp tốt nhất từ benchmark trước đó và thắng tiêu chí phụ trên 92 prompt mà Sonnet thực sự gọi một công cụ. Đó chỉ là một khoảng dẫn nhỏ về chất lượng, nhưng đi kèm khoảng cách độ trễ rất lớn: trung vị 0.55s cho QAT so với 10.2s cho Qwen 3.6 27B.

Các bản chạy mô hình nhỏ và chuyên dụng mới hơn cũng hợp lý hơn qua lăng kính này. DiffusionGemma vẫn là câu chuyện về tốc độ, không phải câu chuyện căn chỉnh Sonnet hàng đầu. Gemma 4 12B Coder và North phân tích rất tốt nhưng kém giống Sonnet hơn ở lựa chọn công cụ đầu tiên. VibeThinker vẫn ở gần đáy, khớp với cảnh báo trong chính model card của nó về gọi công cụ và sử dụng agent tự hành. Molmo2 8B thực chất không phải là planner gọi công cụ dạng văn bản trong harness này.

## Thăm dò thị giác

Thăm dò thị giác cũng đạt.

Trên ảnh chụp màn hình xác minh mật khẩu của Google, Gemma 4 31B QAT đã nhận diện đúng:

- trang xác minh mật khẩu tài khoản Google,
- văn bản tài khoản hiển thị,
- trường mật khẩu và giá trị trống,
- hộp kiểm "Hiện mật khẩu",
- trạng thái lỗi "Nhập mật khẩu".

Thời gian cũng ổn định:

| Chỉ số thăm dò thị giác | Giá trị |
| --- | ---: |
| TTFT | 1.31s |
| Tổng thời gian | 3.50s |
| Token prompt | 595 |
| Token hoàn thành | 152 |

Một điểm hụt nhỏ: mô hình liệt kê "Các trở ngại: Không có" mặc dù một prompt xác thực rõ ràng là trở ngại để tiếp tục. Với WebBrain, đó là kiểu chi tiết mà một tinh chỉnh prompt bổ sung thường có thể siết lại. Phần quan trọng là endpoint đã chấp nhận đầu vào hình ảnh và tạo ra một caption có cấu trúc mà planner dùng được.

## Điều này thay đổi gì

Trong bảng planner cục bộ hiện tại của WebBrain, Gemma 4 31B QAT giờ đây đứng trên bản chạy Gemma 31B int4 cũ và ngay trên Qwen 3.6 27B về chất lượng hành động đầu tiên khắt khe.

Bảng xếp hạng tổng thể vẫn có những bộ định tuyến hành động mạnh hơn. MiniMax M2.7, Sonnet 4.6 và Qwen 3.6 35B-A3B vẫn vượt nó về khớp chính xác hoặc chỉ khớp tên trong các bản chạy đã lưu. Nhưng Gemma 4 31B QAT có sự cân bằng tốt nhất mà chúng tôi từng thấy từ một Gemma cục bộ: khả năng phân tích cao, lựa chọn hành động đầu tiên cạnh tranh, thị giác hoạt động và độ trễ giữ cho vòng lặp trình duyệt có cảm giác tương tác.

Bài học rõ ràng: đây không chỉ là một tệp nhỏ hơn hay một mẹo serving nhanh hơn. Trong harness này, QAT đã biến Gemma 4 31B thành một planner agent trình duyệt tốt hơn.

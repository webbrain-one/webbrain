---
title: >
  Gemma 4 12B QAT đủ nhanh cho WebBrain, nhưng Qwen 3.5 9B vẫn định tuyến tốt hơn một chút
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  Chúng tôi đã kiểm thử google/gemma-4-12B-it-qat-w4a16-ct qua vLLM với bộ công cụ đóng băng first-tool-call của tác nhân trình duyệt WebBrain ở mức concurrency 8, rồi chạy cùng một probe thị giác từng dùng trong các bài viết về mô hình cục bộ trước đó.
excerpt: >
  Gemma 4 12B QAT trở thành một planner WebBrain cục bộ rất nhanh: 92/100 lời gọi được phân tích, 14% khớp chính xác, 33% khớp tên công cụ, trung vị 0.43s mỗi yêu cầu, và một probe thị giác hoạt động nhưng chưa hoàn hảo.
titleTag: >
  Benchmark planner WebBrain của Gemma 4 12B QAT - Blog WebBrain
ogTitle: >
  Gemma 4 12B QAT là planner WebBrain cục bộ nhanh
ogDescription: >
  Lần chạy Gemma 12B QAT vượt kết quả Gemma 4 12B Coder Fable5 Composer 2.5 cũ hơn, nhưng Qwen 3.5 9B vẫn dẫn trước một chút về chất lượng định tuyến.
twitterTitle: >
  Benchmark planner WebBrain của Gemma 4 12B QAT
twitterDescription: >
  92 lời gọi được phân tích, 14 hành động đầu tiên chính xác, trung vị 0.43s và probe thị giác lẫn lộn của Gemma 4 12B QAT trên vLLM.
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  Chúng tôi chạy **google/gemma-4-12B-it-qat-w4a16-ct** qua bộ công cụ planner first-tool-call đóng băng của WebBrain trên máy chủ vLLM cục bộ đang chạy ở cổng 8000. Kết quả là một phân khúc giữa hữu ích: nhanh hơn nhiều so với lần chạy Gemma 4 12B Coder Fable5 Composer 2.5 cũ hơn và mạnh hơn về định tuyến, nhưng vẫn kém Qwen 3.5 9B một bậc về chất lượng hành động đầu tiên khắt khe.
---

## Chúng tôi đã chạy gì

Máy chủ vLLM đang hoạt động báo cáo:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

Lệnh planner là cùng bộ công cụ legacy đóng băng đã dùng trong bài Gemma 4 31B QAT gần đây, với một khác biệt vận hành quan trọng: lần chạy này dùng concurrency 8 vì instance vLLM này hiện được cấu hình cho phép tám yêu cầu song song.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

Điều đó nghĩa là 100 prompt tác nhân trình duyệt một lượt, system prompt WebBrain của Claude Sonnet 4.6 và schema 41 công cụ ngày 23 tháng Năm, tương thích lời gọi văn bản legacy, không có trường `tools` gốc của OpenAI và tối đa tám yêu cầu hoạt động cùng lúc.

Lần chạy lại sạch đã hoàn tất cả 100 trường hợp mà không có lỗi truyền tải trong 7.7 giây thời gian thực. Các số liệu độ trễ bên dưới vẫn là độ trễ phản hồi theo từng trường hợp, không phải thời gian thực chia cho 100.

Tệp kết quả:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## Kết quả

| Chỉ số | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| Trường hợp hoàn thành | 100/100 |
| Lỗi truyền tải | 0 |
| Lời gọi được phân tích | 92/100 |
| Khớp chính xác lời gọi đầu tiên | 14/100 |
| Khớp tên công cụ | 33/100 |
| Độ trễ trung bình | 0.52s |
| Độ trễ trung vị | 0.43s |
| Độ trễ p95 | 0.73s |
| Trường hợp chậm nhất | 2.70s |
| Thời gian thực của benchmark | 7.7s ở concurrency 8 |

Mô hình rất quả quyết: chỉ tám câu trả lời không dùng công cụ và không có yêu cầu nào thất bại trong lần chạy cuối. Nó vẫn mang thói quen quen thuộc của planner cục bộ là đọc trang quá kỹ trước khi hành động: `get_accessibility_tree` là công cụ đầu tiên trong 43 trường hợp.

## Bảng mô hình cục bộ lân cận

Đây là phân khúc so sánh hữu ích nhất cho lần chạy 12B QAT. Bảng dùng cùng cách chấm điểm `idealFirstToolCall` khắt khe như benchmark QAT trước, cộng thêm căn chỉnh tên công cụ theo tham chiếu Sonnet mà bảng xếp hạng cục bộ cũ vẫn dùng.

| Mô hình | Đường serving | Lời gọi được phân tích | Chính xác | Tên | Khớp Sonnet | Sonnet có công cụ | Trung vị | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

Đọc một cách sạch:

- So với **Qwen 3.5 9B**, Gemma 4 12B QAT nhanh hơn và có thêm hai lời gọi được phân tích, nhưng Qwen vẫn thắng về chất lượng hành động khắt khe với cách biệt nhỏ: +1 khớp chính xác, +2 khớp tên công cụ và +3 điểm tham chiếu Sonnet.
- So với **Gemma 4 12B Coder Fable5 Composer 2.5**, mô hình QAT là planner tác nhân trình duyệt tốt hơn: +5 khớp chính xác, +7 khớp tên công cụ, +6 điểm tham chiếu Sonnet và độ trễ trung vị thấp hơn khoảng 4.4 lần.
- So với **Gemma 4 31B QAT**, mô hình 12B rõ ràng là phân khúc nhỏ hơn. Nó nhanh hơn trong lần chạy concurrency-8 này, nhưng mô hình 31B vẫn dẫn trước thực sự về chất lượng: +5 khớp chính xác, +4 khớp tên công cụ và +10 điểm tham chiếu Sonnet.

Vậy checkpoint 12B QAT không phải là gương mặt dẫn đầu mới về định tuyến cục bộ. Nó là planner Gemma cỡ nhỏ tốt hơn.

## Concurrency 8 thay đổi điều gì

Lần chạy này cố tình làm bão hòa. Với `--concurrency 8`, bộ công cụ giữ tối đa tám yêu cầu chat-completion đang bay, đó là lý do toàn bộ lượt phát lại 100 trường hợp kết thúc trong 7.7 giây và lý do mức sử dụng GPU trông cao hơn vòng lặp trình duyệt WebBrain thông thường.

Điều đó hữu ích cho kiểm thử thông lượng, nhưng không phải cách một tab extension tương tác thường vận hành. Về cảm giác sản phẩm, độ trễ trung vị theo trường hợp quan trọng hơn: 0.43s ở đây hoàn toàn đủ để tương tác. Về việc chọn cỡ máy chủ, thời gian thực mới quan trọng: vLLM có thể xử lý lượt phát lại đóng băng rất nhanh khi gộp batch các prompt song song.

## Probe thị giác

Cùng ảnh chụp màn hình xác minh mật khẩu Google cố định được gửi qua `test/vision-probe.mjs`:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

Thời gian:

| Chỉ số probe thị giác | Giá trị |
| --- | ---: |
| TTFT | 1.90s |
| Tổng thời gian | 3.49s |
| Token prompt | 595 |
| Token completion | 176 |

Những điểm đúng:

- trang xác minh mật khẩu của tài khoản Google,
- trường mật khẩu và giá trị trống,
- hộp kiểm "Show password",
- hành động "Try another way" và "Next",
- trạng thái lỗi mật khẩu màu đỏ và chữ "Enter a password".

Những điểm bỏ sót:

- Nó đọc nhầm `esokullu@gmail.com` thành `ewakullu@gmail.com`.
- Nó vẫn ghi `Blockers: None`, dù một trường mật khẩu trống trên màn hình xác minh rõ ràng đang cản trở tiến trình.

Điều đó khiến kết quả thị giác hữu ích cho việc nhận biết trạng thái trang, nhưng chưa đủ sạch cho định tuyến nhạy cảm với định danh. So với lần chạy thị giác trước đó của Qwen 3.5 9B, endpoint Gemma 12B QAT rẻ hơn nhiều về token hình ảnh và nhanh hơn từ đầu đến cuối, nhưng OCR giao diện và phân loại account-chip của Qwen vẫn mạnh hơn. So với Gemma 4 31B QAT, tổng thời gian gần như giống hệt, nhưng mô hình 12B làm mất chuỗi tài khoản.

## Điều này thay đổi gì

Gemma 4 12B QAT bây giờ là kết quả Gemma cục bộ mà tôi sẽ dùng khi mô hình 31B quá lớn và bản build 12B Coder cũ hơn là lựa chọn thay thế. Nó tốt hơn rõ rệt so với lần chạy Coder đó về định tuyến hành động đầu tiên và đủ nhanh để vòng lặp trình duyệt cho cảm giác tức thì.

Nó không chiếm chỗ của Qwen 3.5 9B với tư cách planner cục bộ cỡ nhỏ có hồ sơ định tuyến sạch hơn. Qwen vẫn chọn công cụ đầu tiên tốt hơn một chút trong lượt phát lại đã lưu này. Lý do chọn Gemma 4 12B QAT là tốc độ, sự nhất quán của gia đình Gemma và đường dẫn thị giác ít token hoạt động. Lý do chọn Qwen 3.5 9B là hành vi affordance/OCR tốt hơn và một lợi thế nhỏ nhưng thực về chất lượng hành động đầu tiên.

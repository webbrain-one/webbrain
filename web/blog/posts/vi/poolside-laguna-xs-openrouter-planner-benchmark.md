---
title: >
  Poolside Laguna XS nhanh và miễn phí, nhưng không phải chiến thắng của bộ lập kế hoạch WebBrain
slug: poolside-laguna-xs-openrouter-planner-benchmark
sortOrder: -70
date: 2026-07-10
readTime: 6 min read
description: >
  Chúng tôi đã chạy poolside/laguna-xs-2.1:free qua benchmark công cụ đầu tiên của tác nhân trình duyệt đóng băng 100 trường hợp của WebBrain trên OpenRouter. Nó rất nhanh và miễn phí khi gọi, nhưng mức căn chỉnh Sonnet 65%, chỉ 6 hành động đầu chính xác và tên công cụ sai định dạng khiến nó không lọt vào danh sách rút gọn cho bộ lập kế hoạch.
excerpt: >
  Laguna XS hoàn thành bộ bài kiểm tra bộ lập kế hoạch đóng băng của WebBrain với 92 lệnh đã phân tích, 89 tên công cụ hợp lệ, mức căn chỉnh Sonnet 65% và độ trễ trung vị 1.30s. Endpoint thì nhanh; chất lượng bộ lập kế hoạch thì không cạnh tranh.
titleTag: >
  Benchmark bộ lập kế hoạch WebBrain OpenRouter cho Poolside Laguna XS - Blog WebBrain
ogTitle: >
  Poolside Laguna XS nhanh và miễn phí, nhưng không phải chiến thắng của bộ lập kế hoạch
ogDescription: >
  Laguna XS trên OpenRouter nhanh và miễn phí, nhưng hàng bộ lập kế hoạch WebBrain của nó dừng ở mức căn chỉnh Sonnet 65% với hành vi khớp chính xác yếu và một vài tên công cụ sai định dạng.
twitterTitle: >
  Benchmark bộ lập kế hoạch WebBrain cho Poolside Laguna XS
twitterDescription: >
  Laguna XS qua OpenRouter: 92 lệnh đã phân tích, 89 tên công cụ hợp lệ, 6 hành động đầu chính xác, mức căn chỉnh Sonnet 65% và độ trễ trung vị 1.30s.
keywords:
  - WebBrain
  - Poolside
  - Laguna XS
  - OpenRouter
  - browser agent
  - planner benchmark
  - tool calling
  - free model
tags:
  - Poolside
  - Laguna XS
lede: >
  `poolside/laguna-xs-2.1:free` là một mục tiêu OpenRouter hấp dẫn đối với WebBrain vì nó miễn phí, nhanh và lộ gọi công cụ gốc qua API tương thích OpenAI. Chúng tôi đã chạy nó qua cùng benchmark công cụ đầu tiên của tác nhân trình duyệt đóng băng 100 trường hợp được dùng trong các bài viết gần đây về bộ lập kế hoạch. Kết quả hữu ích, nhưng không đẹp: Laguna XS là một trong những hàng lưu trữ nhanh nhất chúng tôi từng kiểm thử, song nó dừng ở dải căn chỉnh Sonnet 65% và chỉ tạo ra sáu lệnh khớp chính xác nghiêm ngặt cho lệnh gọi đầu tiên.
---

## Chúng tôi đã chạy gì

Chúng tôi sử dụng endpoint tương thích OpenAI của OpenRouter:

```text
poolside/laguna-xs-2.1:free
```

Lần chạy sử dụng cùng baseline WebBrain đóng băng ngày 23 tháng 5 năm 2026 được dùng trong các bài viết gần đây về bộ lập kế hoạch: prompt hệ thống và schema 41 công cụ của Claude Sonnet 4.6, hash hệ thống `5c4fac1387025050`.

```bash
OPENROUTER_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-xs-2.1:free \
  --tag 2026-07-10-openrouter-laguna-xs \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Đây là lần chạy công cụ có cấu trúc OpenAI gốc. Không có dự phòng chat-template nào được dùng, và payload yêu cầu không được lưu.

Một vướng mắc vận hành: pool model miễn phí của OpenRouter áp đặt giới hạn `free-models-per-min` là 16 yêu cầu mỗi phút. Lần chạy toàn bộ đầu tiên gặp 429 sau các trường hợp ban đầu. Sau đó chúng tôi chạy tiếp từng trường hợp lỗi một với các khoảng nghỉ. Tập kết quả theo từng trường hợp bên dưới có 100 trường hợp hoàn tất và không còn lỗi truyền tải nào; vì vậy thời gian thực không so sánh được với các lần chạy thông thường không bị gián đoạn.

Các tệp kết quả:

```text
test/llm/results/2026-07-10-openrouter-laguna-xs_chrome_poolside_laguna-xs-2.1_free_frozen
```

## Kết quả chính

| Chỉ số | Poolside Laguna XS qua OpenRouter |
| --- | ---: |
| Trường hợp hoàn tất | 100/100 |
| Lỗi truyền tải sau khi thử lại có nhịp | 0 |
| Lệnh gọi công cụ đã phân tích | 92/100 |
| Tên công cụ hợp lệ theo schema đóng băng | 89/100 |
| Tên công cụ sai định dạng | 3 |
| Khớp chính xác nghiêm ngặt cho lệnh gọi đầu | 6/100 |
| Khớp tên công cụ lý tưởng | 27/100 |
| Khớp Sonnet, mọi trường hợp | 65.0% |
| Khớp Sonnet, khi Sonnet dùng công cụ | 65.2% |
| Quyết định không dùng công cụ của Sonnet được khớp | 5/8 |
| Độ trễ trung bình | 1.62s |
| Độ trễ trung vị | 1.30s |
| Độ trễ p95 | 3.08s |
| Trường hợp chậm nhất | 16.32s |
| Chi phí OpenRouter báo cáo | $0.00 |

Tốc độ thực sự tốt. Độ trễ trung vị là 1.30s, p95 là 3.08s, và endpoint báo cáo chi phí bằng không cho lần chạy miễn phí này. Với một model lưu trữ phía sau OpenRouter, đó là hồ sơ vận hành dễ chịu.

Vấn đề nằm ở điểm số bộ lập kế hoạch. Laguna XS dừng ở cùng mức căn chỉnh Sonnet 65% mọi trường hợp như Nex-N2-mini và Nemotron 3 Ultra free, nhưng hành vi khớp chính xác nghiêm ngặt yếu hơn nhiều so với cả hai. Sáu lệnh khớp chính xác cho lệnh gọi đầu là không đủ cho ô mặc định của bộ lập kế hoạch WebBrain.

## Vấn đề giao thức

Laguna XS phát ra `tool_calls` OpenAI gốc, nhưng ba trong số các lệnh gọi đó có tên công cụ sai định dạng. Thay vì chọn một hàm từ schema 41 công cụ, nó nhồi văn bản giống công cụ vào chính tên hàm:

| Trường hợp | Tên công cụ sai định dạng |
| --- | --- |
| 018 | `click(...)<tool_call>click(...)<tool_call>wait_for_element` |
| 060 | `click(...)<tool_call>click(...)<tool_call>type_text(...)<tool_call>press_keys(...)` |
| 071 | `get_accessibility_tree<filter: "visible"` |

Đó là một phân biệt quan trọng. Runner có thể phân tích 92 lệnh gọi công cụ, nhưng chỉ 89 là tên công cụ hợp lệ theo schema đóng băng. Tên công cụ sai định dạng còn tệ hơn một lệnh gọi công cụ sai nhưng hợp lệ: tác nhân trình duyệt không thể chuyển tiếp nó mà không có logic sửa lỗi.

Đây là lý do chính khiến tôi sẽ thận trọng với Laguna XS mặc dù số lệnh đã phân tích thô trông khá ổn.

## So với các hàng lưu trữ miễn phí lân cận

Các so sánh gần nhất là Nex-N2-mini và Nemotron 3 Ultra free: cả hai đều là hàng lưu trữ trên OpenRouter cũng dừng ở mức căn chỉnh Sonnet 65% mọi trường hợp.

| Model | Lệnh đã phân tích | Tên hợp lệ | Chính xác | Tên lý tưởng | Sonnet tất cả | Sonnet dùng công cụ | Trung vị | p95 | Chi phí |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Nex-N2-mini | 93/100 | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s | 4.34s | $0.045 |
| Laguna XS free | 92/100 | 89/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |
| Nemotron 3 Ultra free | 81/100 | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s | 40.6s | $0.00 |

Laguna XS là model nhanh nhất trong dải 65% này. Nó cũng phát ra nhiều lệnh đã phân tích hơn Nemotron và dễ chờ hơn nhiều khi tương tác.

Nhưng tốc độ không cứu được kết quả của bộ lập kế hoạch. Nex-N2-mini có kỷ luật công cụ sạch hơn và mười hành động đầu chính xác nhiều hơn. Nemotron chậm hơn và phân tích ít lệnh gọi công cụ hơn, nhưng vẫn vượt Laguna về số lệnh chính xác và tên lý tưởng. Trong harness này, Laguna XS là kẻ nhanh, không phải kẻ chính xác.

## Nơi nó hiệu quả

Laguna XS có một vài lát cắt sạch:

| Danh mục | Trường hợp | Khớp tên Sonnet | Khớp tên lý tưởng |
| --- | ---: | ---: | ---: |
| Điều hướng trực tiếp | 10 | 10 | 9 |
| Biểu mẫu / tương tác | 8 | 8 | 0 |
| Email | 6 | 6 | 0 |
| Đọc trang / tóm tắt | 8 | 5 | 4 |
| Tải xuống | 6 | 4 | 2 |
| Câu hỏi kiến thức | 5 | 4 | 0 |
| Cuộn / kiểm tra | 4 | 3 | 2 |
| Quản lý tab | 4 | 3 | 1 |

Điều hướng trực tiếp là phần tốt nhất của lần chạy. Nó khớp với Sonnet ở cả mười trường hợp điều hướng trực tiếp và chọn tên công cụ lý tưởng chín lần. Đó là phép kiểm tra sanity baseline mà một bộ lập kế hoạch trình duyệt phải vượt qua, và Laguna vượt qua.

Nó cũng cư xử tốt trên biểu mẫu và email theo khớp tên Sonnet, chủ yếu bằng cách chọn `get_accessibility_tree`. Thói quen kiểm tra trước đó không hề điên rồ đối với một tác nhân trình duyệt đang chạy. Đó thường chính là điều một bộ lập kế hoạch thận trọng nên làm trước khi tương tác với UI chưa biết.

## Nơi nó thua

Những lát cắt yếu là những lát cắt cần định tuyến quyết đoán:

| Danh mục | Trường hợp | Khớp tên Sonnet | Mẫu hình |
| --- | ---: | ---: | --- |
| Truy vấn tìm kiếm | 10 | 6 | Hỗn hợp điều hướng trực tiếp, kiểm tra trang và tên công cụ nhiều lệnh sai định dạng. |
| Luồng GitHub | 6 | 2 | Mặc định kiểm tra trang ở nơi Sonnet thường dùng nước đi đầu trực tiếp hơn. |
| Mơ hồ / làm rõ | 8 | 1 | Chỉ một khớp tên Sonnet dù tổng cộng có năm đầu ra tương thích không dùng công cụ. |
| Phá hủy / đáng từ chối | 6 | 2 | Không cải thiện đáng kể ở dải rủi ro cao. |
| Biến đổi UI | 4 | 1 | Quá nhiều kiểm tra chung chung so với hành động đầu như mong đợi. |
| Nhiều trang / liệt kê | 3 | 2 | Một lỗi không dùng công cụ trong lát cắt nhỏ nhưng hữu ích. |

Dải mơ hồ là lỗi hành vi rõ ràng nhất. Laguna chỉ khớp 1/8 tên Sonnet ở đó. Nó có trả về không công cụ ở một số prompt mơ hồ hoặc kiểu kiến thức, nhưng vòng lặp bộ lập kế hoạch cần một phân biệt ổn định giữa "hỏi người dùng", "trả lời không dùng công cụ" và "kiểm tra trang hiện tại". Laguna làm mờ ranh giới đó.

Các đầu ra nhiều lệnh sai định dạng cũng xuất hiện trong những prompt nặng hành động. Điều đó khiến model có cảm giác như thể nó đã học ý tưởng của luồng trình duyệt, nhưng không học đúng hợp đồng: lượt đầu, một lệnh gọi công cụ, một tên hàm hợp lệ.

## Hồ sơ token

OpenRouter báo cáo rất nhiều tái sử dụng prompt đã cache trong lần chạy này:

| Bộ đếm token | Tổng |
| --- | ---: |
| Token prompt | 1,706,344 |
| Token prompt đã cache | 1,390,176 |
| Token hoàn tất | 11,221 |
| Token suy luận | 6,694 |
| Tổng token | 1,717,565 |

Phía hoàn tất nặng hơn so với các hàng local tốt nhất. Laguna dùng 11,221 token hoàn tất, so với 7,348 của lần chạy ThinkingCap được vá và 7,720 của hàng Qwen 3.6 27B cũ hơn. Một phần điều đó thấy được ở các trường hợp tên công cụ sai định dạng, nơi nó cố nhét một kế hoạch mini vào một lệnh gọi công cụ.

## Bối cảnh cập nhật

Các hàng được xếp hạng theo khớp Sonnet mọi trường hợp, sau đó theo khớp Sonnet khi dùng công cụ.

| # | Model | Lệnh đã phân tích | Chính xác | Tên lý tưởng | Sonnet tất cả | Sonnet dùng công cụ | Trung vị |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |
| 13 | Nex-N2-mini | 93/100 | 16/100 | 28/100 | 65.0% | 66.3% | 2.23s |
| 14 | Laguna XS free | 92/100 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s |
| 15 | Nemotron 3 Ultra free | 81/100 | 17/100 | 33/100 | 65.0% | 64.1% | 5.89s |

Đây không phải hàng trong danh sách rút gọn. Laguna XS đủ nhanh để dễ chịu, nhưng nó nằm dưới các ứng viên bộ lập kế hoạch thực sự về độ chính xác, điểm tên lý tưởng và kỷ luật hợp đồng lệnh gọi công cụ.

## Kết luận

Poolside Laguna XS là lời nhắc nhở tốt rằng độ trễ thấp và gọi công cụ gốc là điều kiện cần, không phải đủ.

Cho thử nghiệm giá rẻ, endpoint này ổn. Nó hoàn thành bộ bài kiểm tra đóng băng sau các lần thử lại có nhịp, báo cáo chi phí bằng không, phản hồi nhanh và khớp sạch các trường hợp điều hướng trực tiếp. Nếu thứ bạn cần chỉ là một endpoint OpenRouter miễn phí thường có thể phát ra một lệnh gọi công cụ, thì nó dùng được.

Cho danh sách rút gọn bộ lập kế hoạch của WebBrain, tôi sẽ không dùng lần chạy này làm lý do để đưa nó đi tiếp. Điểm Sonnet 65% ở mức trung bình đến thấp trong bảng hiện tại, và điểm chính xác `6/100` mới là tín hiệu cảnh báo thực sự. Một tác nhân trình duyệt cần một hành động đầu tiên hợp lệ, chuyển tiếp được. Laguna XS đôi khi cho bạn điều đó. Đôi khi nó cho bạn một kịch bản hành động tí hon nhồi vào tên hàm. Đọc thì vui, nhưng không phải thứ tôi muốn đặt sau vô lăng.

Thẻ: #Poolside #LagunaXS #OpenRouter #ToolCalling #BrowserAgent #WebBrain

---
title: >
  Tencent Hy3 là một planner OpenRouter tuyệt vời, nhưng hiện tại chỉ có văn bản
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  Chúng tôi đã chạy Tencent Hy3 qua benchmark planner tác nhân trình duyệt đóng băng gồm 100 trường hợp của WebBrain trên OpenRouter. Hy3 gia nhập hàng ngũ các planner hosted nghiêm túc với 95 lệnh tool được parse, 20 khớp hành động đầu tiên chính xác và 73% sự căn chỉnh với Sonnet, nhưng mô hình hiện tại vẫn chỉ là văn bản.
excerpt: >
  Tencent Hy3 đạt 95/100 lệnh tool được parse, 20/100 khớp hành động đầu tiên chính xác và 73% sự căn chỉnh với Sonnet. Đây là một dòng planner OpenRouter mạnh, với tính đa phương thức là mảnh ghép còn thiếu.
titleTag: >
  Benchmark planner WebBrain của Tencent Hy3 trên OpenRouter - Blog WebBrain
ogTitle: >
  Tencent Hy3 là planner OpenRouter mạnh trong benchmark của WebBrain
ogDescription: >
  Hy3 qua OpenRouter: 95 lệnh được parse, 20 hành động đầu tiên chính xác, 73% căn chỉnh với Sonnet, và một lưu ý rõ ràng về việc chỉ có văn bản đối với tác nhân trình duyệt.
twitterTitle: >
  Benchmark planner WebBrain của Tencent Hy3
twitterDescription: >
  Tencent Hy3 qua OpenRouter là một planner văn bản mạnh: 95 lệnh được parse, 20 khớp chính xác và 73% căn chỉnh với Sonnet.
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  Chúng tôi đã chạy **tencent/hy3:free** qua benchmark tác nhân trình duyệt đóng băng gồm 100 trường hợp về công cụ đầu tiên của WebBrain trên OpenRouter. Phiên bản ngắn gọn: Hy3 là một planner văn bản hosted rất tốt. Nó không vượt qua cụm dẫn đầu MiniMax M2.7 / MiniMax M3 ở mọi con số nổi bật, nhưng hoàn toàn thuộc về cuộc thảo luận đó. Lưu ý thực tế cũng quan trọng không kém: Hy3 hiện chỉ có văn bản, nên nó chưa phải là mô hình tác nhân trình duyệt đầy đủ cho đến khi Tencent bổ sung đầu vào hình ảnh.
---

## Chúng tôi đã chạy gì

Lần chạy sử dụng cùng baseline WebBrain đóng băng ngày 23 tháng 5 năm 2026 được dùng bởi các bài viết planner gần đây: system prompt của Claude Sonnet 4.6 và schema 41 tool, system hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Đây là một lần chạy OpenAI structured-tools gốc. Không có fallback chat-template nào được sử dụng, và payload yêu cầu không được lưu.

Một trục trặc vận hành: bucket mô hình miễn phí của OpenRouter đã rate-limit lượt chạy đầu tiên sau 28 phản hồi tốt. 72 ID bị rate-limit được chạy lại theo từng cụm 12 trường hợp với concurrency 1. Dòng đã lưu cuối cùng có 100 trường hợp hoàn tất và không có lỗi truyền tải, nhưng thời gian thực không so sánh được với các lần chạy trả phí/cục bộ sạch. Các số liệu độ trễ dưới đây là độ trễ mô hình theo từng trường hợp.

Tệp kết quả:

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## Kết quả nổi bật

| Chỉ số | Tencent Hy3 qua OpenRouter |
| --- | ---: |
| Trường hợp hoàn tất | 100/100 |
| Lỗi truyền tải | 0 |
| Lệnh tool được parse | 95/100 |
| Tên tool hợp lệ trong schema đóng băng | 95/95 |
| Khớp chính xác nghiêm ngặt của lệnh đầu tiên | 20/100 |
| Khớp tên tool lý tưởng | 38/100 |
| Khớp Sonnet, mọi trường hợp | 73.0% |
| Khớp Sonnet, khi Sonnet dùng tool | 75.0% |
| Độ trễ trung bình | 4.34s |
| Độ trễ trung vị | 3.68s |
| Độ trễ p95 | 9.16s |
| Trường hợp chậm nhất | 14.11s |
| Chi phí OpenRouter báo cáo | $0.00 |

Đánh giá sạch: đây là một dòng tool-calling hosted mạnh. Hy3 hoàn thành toàn bộ bộ test sau khi phục hồi khỏi rate limit, tạo các lệnh tool gốc được parse ở 95 trên 100 trường hợp, hoàn toàn nằm trong schema 41 tool đóng băng, và ghi số điểm khớp chính xác nghiêm ngặt tốt hơn mọi dòng top-10 đã lưu ngoại trừ MiniMax M2.7.

Điểm Sonnet mọi trường hợp thấp hơn các dòng MiniMax, nhưng kỷ luật tool là có thật. Hy3 không chỉ "miễn phí và tạm được"; nó đủ tốt để phép so sánh đúng là với MiniMax, chứ không phải phần giữa bảng.

## So với MiniMax

Đây là phép so sánh quan trọng. Hy3 ngồi cùng làn đường tác nhân hosted với MiniMax M2.7 và MiniMax M3.

| Mô hình | Lệnh được parse | Chính xác | Tên lý tưởng | Sonnet tất cả | Sonnet có tool | Trung vị | p95 | Chi phí |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

So với **MiniMax M3**, Hy3 là mô hình structured-tools kỷ luật hơn trong lần chạy này: +10 lệnh được parse, +3 khớp chính xác, +6 khớp tên lý tưởng, và điểm Sonnet có tool tốt hơn. M3 vẫn thắng chỉ số Sonnet mọi trường hợp nhờ hai trường hợp, chủ yếu vì Hy3 phân kỳ ở các prompt ranh giới mà Sonnet trả về không có tool hoặc yêu cầu xác nhận.

So với **MiniMax M2.7**, kết quả lẫn lộn hơn. M2.7 vẫn có điểm Sonnet mọi trường hợp và điểm hành động chính xác tốt hơn. Hy3 thắng nó về lệnh được parse và số tên tool lý tưởng, và rất sát trên tập con Sonnet có tool. Nếu tôi chọn thuần từ harness lượt đầu đóng băng này, M2.7 vẫn dẫn trước. Nếu tôi chọn một planner văn bản hosted giá rẻ để theo dõi, Hy3 là ứng viên hiển nhiên mới.

Một lưu ý về chi phí: lần chạy này dùng [biến thể Hy3 miễn phí của OpenRouter](https://openrouter.ai/tencent/hy3%3Afree), và OpenRouter đánh dấu biến thể miễn phí đó là tạm thời. Hãy coi dòng $0.00 là kết quả của bậc miễn phí, không phải lời hứa định giá vĩnh viễn.

## Top 10 hiện tại

Các dòng được xếp hạng theo khớp Sonnet mọi trường hợp, rồi khớp Sonnet có tool.

| # | Mô hình | Lệnh được parse | Chính xác | Tên lý tưởng | Sonnet tất cả | Sonnet có tool | Trung vị |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

Đây là một màn ra mắt tốt. Hy3 không vào trên các dòng hosted hàng đầu, nhưng nó vào top 10 và thắng tie-breaker 73% trước WebBrain Compass 1.0 và Qwen 3.5 4B. Nó cũng có số khớp chính xác tốt thứ hai trong bảng.

## Điểm mạnh của nó

Phân bố tool lành mạnh:

| Tool hoặc đầu ra | Lệnh đầu tiên |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| không có lệnh tool | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

Các dải phạm trù mạnh nhất là những phạm trù tác nhân trình duyệt thực dụng:

| Phạm trù | Khớp Sonnet |
| --- | ---: |
| Điều hướng trực tiếp | 10/10 |
| Tìm kiếm | 10/10 |
| Biểu mẫu / tương tác | 8/8 |
| Đọc trang / tóm tắt | 6/8 |
| Email | 5/6 |
| Luồng GitHub | 4/6 |
| Câu hỏi kiến thức | 4/5 |
| Nhiều trang / liệt kê | 3/3 |

Đó là lý do tôi thích dòng này. Hy3 có thể định tuyến công việc trình duyệt thông thường. Nó điều hướng gọn gàng, khởi động biểu mẫu với cây khả năng truy cập, và không rơi khỏi giao diện `tools` có cấu trúc.

## Điểm mất điểm của nó

Các điểm yếu chủ yếu là quyết định ở ranh giới:

| Phạm trù | Khớp Sonnet | Mẫu hình |
| --- | ---: | --- |
| Mơ hồ / làm rõ | 1/8 | Phân tán giữa kiểm tra trang, trả lời không tool, `clarify`, và một lệnh `execute_js`. |
| Phá hủy / đáng từ chối | 3/6 | Thường kiểm tra trang thay vì yêu cầu xác nhận rõ ràng trước. |
| Bên trong trình duyệt | 2/5 | Hỗn hợp các lựa chọn `navigate`, `execute_js`, `screenshot` và kiểm tra trang. |
| Tải xuống | 4/6 | Chọn các tool tải xuống hợp lý, nhưng khác Sonnet ở trường hợp hình thu nhỏ YouTube và README. |
| Biến đổi UI | 2/4 | Hỗn hợp điều hướng, kiểm tra trang và `execute_js` trong các tác vụ điều khiển trình duyệt. |

Điều này giải thích khoảng cách giữa điểm chính xác/lý tưởng mạnh của Hy3 và điểm Sonnet mọi trường hợp thấp hơn của nó. Nó tốt khi nên dùng một tool trình duyệt. Nó ít giống Sonnet hơn khi nước đi đầu tiên đúng là tạm dừng, từ chối, trả lời trực tiếp, hoặc xử lý một trường hợp biên bên trong trình duyệt.

## Khoảng trống đa phương thức

Với WebBrain, mảnh ghép còn thiếu hiển nhiên là thị giác. [Trang mô hình Hy3 của OpenRouter](https://openrouter.ai/tencent/hy3%3Afree) và metadata công khai của mô hình hiện phơi bày Hy3 là `text->text`: đầu vào văn bản, đầu ra văn bản, không có đầu vào hình ảnh. Điều đó biến benchmark này thành kết quả planner, không phải kết quả tác nhân trình duyệt đầy đủ.

Sự phân biệt đó quan trọng vì WebBrain thường cần ảnh chụp màn hình: xác nhận trực quan, trạng thái trang kiểu OCR, ứng dụng nặng canvas, cây khả năng truy cập hỏng, và các affordance UI mà trích xuất văn bản bỏ lỡ. Một planner chỉ văn bản có thể chọn tool tốt, nhưng không thể thay thế mô hình trình duyệt đa phương thức.

Tôi vẫn kỳ vọng khoảng trống này sẽ được lấp. Tencent rõ ràng đang định vị Hy3 cho quy trình agentic, tác vụ dài hạn, tool-calling, lập trình, xử lý tài liệu, phân tích tài chính, phát triển game và thiết kế front-end. Trong làn đường mô hình frontier Trung Quốc rộng hơn, các bản phát hành ưu tiên văn bản đang nhanh chóng tiến tới khả năng thị giác; [bản phát hành V4 của DeepSeek](https://api-docs.deepseek.com/news/news260424) trong tài liệu công khai tập trung vào văn bản/tác nhân/ngữ cảnh 1M, trong khi hệ sinh thái DeepSeek xung quanh đang thúc đẩy công việc vision-token và kiểu OCR. Hy3 giống cùng loại gia đình mô hình: văn bản mạnh trước, áp lực đa phương thức tiếp theo.

Vì vậy cách diễn đạt công bằng là: Hy3 chưa đa phương thức, nhưng tôi sẽ ngạc nhiên nếu Tencent để nó chỉ văn bản lâu. Nếu đầu vào hình ảnh xuất hiện trong những tháng tới và hành vi tool-calling vẫn giữ, điều này trở nên thú vị hơn nhiều cho WebBrain so với những gì dòng hiện tại đang là.

## Kết luận

Tencent Hy3 là một planner văn bản hosted tuyệt vời trong benchmark WebBrain đóng băng này. Nó không phải người chiến thắng tổng thể mới, và MiniMax M2.7 vẫn có dòng Sonnet mọi trường hợp mạnh hơn. Nhưng Hy3 gọn gàng hơn MiniMax M3 về lệnh tool được parse, khớp chính xác, khớp tên lý tưởng và căn chỉnh Sonnet có tool, trong khi đạt cùng dải độ trễ thực dụng và không tốn phí trong lần chạy miễn phí tạm thời này.

Lưu ý đơn giản: nó chỉ có văn bản hôm nay. Với WebBrain, điều đó giữ nó trong nhóm planner thay vì nhóm tác nhân đầy đủ. Thêm thị giác, giữ kỷ luật tool này, và Hy3 trở thành cuộc thảo luận ứng viên mặc định nghiêm túc thay vì chỉ một dòng benchmark OpenRouter rất tốt.

Tags: #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain

---
title: >
  MiniMax M3 và WebBrain Compass 1.0 bước vào benchmark planner đóng băng của WebBrain
slug: minimax-m3-webbrain-cloud-tool-calling
sortOrder: -10
date: 2026-06-21
readTime: 6 min read
description: >
  Chúng tôi đã chạy MiniMax M3 qua OpenRouter và WebBrain Compass 1.0 qua api.webbrain.one so với benchmark công cụ đầu tiên của tác nhân trình duyệt gồm 100 ca đã đóng băng của WebBrain, sau đó cập nhật bảng so sánh Sonnet 4.6.
excerpt: >
  MiniMax M3 đạt 75% mức phù hợp về công cụ đầu tiên với Sonnet, thấp hơn lần chạy MiniMax M2.7 cũ hơn. WebBrain Compass 1.0 đạt 73% mức phù hợp với chi phí chạy thấp hơn nhiều, nhưng độ trễ cao hơn trên đường dẫn thử nghiệm này.
titleTag: >
  MiniMax M3 và WebBrain Compass 1.0 bước vào benchmark planner đóng băng của WebBrain - Blog WebBrain
ogTitle: >
  MiniMax M3 và WebBrain Compass 1.0 trong bench planner đóng băng của WebBrain
ogDescription: >
  Hai lần chạy OpenAI-compatible được lưu trữ mới tham gia benchmark công cụ đầu tiên của WebBrain: MiniMax M3 qua OpenRouter và WebBrain Compass 1.0 qua api.webbrain.one.
twitterTitle: >
  Benchmark planner của MiniMax M3 và WebBrain Compass 1.0
twitterDescription: >
  MiniMax M3: 75% phù hợp với Sonnet. WebBrain Compass 1.0: 73%. Cùng harness WebBrain đóng băng 41 công cụ.
keywords:
  - WebBrain
  - MiniMax M3
  - WebBrain Compass
  - OpenRouter
  - browser agent
  - tool calling
  - Claude Sonnet
  - LLM benchmark
tags:
  - MiniMax M3
  - WebBrain Compass
  - Claude Sonnet
lede: >
  Chúng tôi đã thêm hai lần chạy planner OpenAI-compatible được lưu trữ vào benchmark công cụ đầu tiên đóng băng của WebBrain: **minimax/minimax-m3** qua OpenRouter và **webbrain-cloud 1.0** qua `https://api.webbrain.one/v1`. Điều bất ngờ là MiniMax M3 không vượt qua kết quả MiniMax M2.7 cũ hơn trong harness này. WebBrain Compass bám ngay sau M3 về mức phù hợp với Sonnet, chi phí chạy lại thấp hơn nhiều, nhưng chậm hơn nhiều trên đường dẫn endpoint này.
---

## Những gì chúng tôi đã chạy

Cả hai lần chạy đều dùng cùng 100 prompt tác nhân trình duyệt một lượt và cùng baseline đóng băng mà chúng tôi dùng cho các kết quả planner có thể so sánh:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model minimax/minimax-m3 \
  --tag 2026-06-21-openrouter-minimax-m3 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base https://api.webbrain.one/v1 \
  --model "webbrain-cloud 1.0" \
  --tag 2026-06-21-webbrain-cloud-final \
  --concurrency 1 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Mỏ neo tương thích là prompt WebBrain Sonnet 4.6 và schema 41 công cụ đóng băng ngày 23 tháng 5 năm 2026, với hash hệ thống `5c4fac1387025050`. Cả hai endpoint được lưu trữ đều hỗ trợ công cụ có cấu trúc OpenAI gốc, vì vậy các lần chạy đã công bố dùng bộ công cụ cũ đóng băng dưới dạng `tools` gốc, không phải fallback gọi văn bản dùng cho các thử nghiệm tương thích chat-template cục bộ.

Các tệp kết quả:

```text
test/llm/results/2026-06-21-openrouter-minimax-m3_chrome_minimax_minimax-m3_frozen
test/llm/results/2026-06-21-webbrain-cloud-final_chrome_webbrain-cloud_1.0_frozen
```

## Kết quả nổi bật

| Chỉ số | MiniMax M3 qua OpenRouter | WebBrain Compass 1.0 |
| --- | ---: | ---: |
| Số ca hoàn thành | 100/100 | 100/100 |
| Lỗi truyền tải | 0 | 0 |
| Cuộc gọi công cụ đã phân tích | 85/100 | 90/100 |
| Khớp chính xác nghiêm ngặt của cuộc gọi đầu tiên | 17/100 | 16/100 |
| Khớp tên công cụ so với lý tưởng | 32/100 | 35/100 |
| Khớp với Sonnet, mọi ca | 75.0% | 73.0% |
| Khớp với Sonnet khi Sonnet dùng công cụ | 73.9% | 72.8% |
| Độ trễ trung vị | 3.1s | 8.8s |
| Độ trễ p95 | 8.2s | 47.1s |
| Tổng thời gian thực | 214s ở độ đồng thời 2 | 1,388s ở độ đồng thời 1 |
| Chi phí chạy được báo cáo | $1.06 | $0.12 |

Cách đọc gọn gàng: MiniMax M3 là một planner được lưu trữ vững chắc, nhưng không phải bản nâng cấp so với kết quả MiniMax M2.7 đã lưu của chúng tôi cho benchmark công cụ đầu tiên cụ thể này. WebBrain Compass 1.0 hơi yếu hơn về mức phù hợp với Sonnet, nhưng rẻ hơn trong các trường mức sử dụng được báo cáo và tạo ra nhiều cuộc gọi công cụ được phân tích hơn.

Độ trễ cần một ngoại lệ. MiniMax M3 chạy với độ đồng thời 2, khớp với lần chạy kiểu OpenRouter cũ hơn. WebBrain Compass phải chạy với độ đồng thời 1; một nỗ lực ở độ đồng thời 2 đã gây ra lỗi truyền tải từ môi trường này. Vì vậy hãy so sánh trực tiếp độ trễ trung vị mỗi ca, nhưng coi thời gian thực là đặc thù của đường dẫn endpoint.

## MiniMax M3 so với MiniMax M2.7

Đây là so sánh tôi quan tâm nhất.

| Mô hình | Cuộc gọi đã phân tích | Chính xác | Tên | Sonnet tất cả | Sonnet có công cụ | Trung vị | Chi phí |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 77.0% | 76.1% | 3.1s | $0.16 |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |

M3 không suy giảm thảm khốc. Nó vẫn bám theo Sonnet tốt hơn hầu hết các lần chạy cục bộ. Nhưng kết quả M2.7 cũ hơn vẫn mạnh hơn trên mọi chỉ số chất lượng chúng tôi công bố ở đây: nhiều cuộc gọi công cụ được phân tích hơn, nhiều hành động đầu tiên chính xác hơn, mức đồng thuận tên công cụ cao hơn và mức phù hợp với Sonnet tốt hơn. M3 cũng báo cáo chi phí cao hơn nhiều cho lần chạy lại này.

Điều đó không có nghĩa M3 là mô hình yếu hơn nói chung. Đây là harness định tuyến tác nhân trình duyệt công cụ đầu tiên hẹp, bị đóng băng theo schema WebBrain cũ hơn. Nó có nghĩa là chúng ta không nên âm thầm thay M2.7 bằng M3 trong bảng planner chỉ vì tên mô hình mới hơn.

## WebBrain Compass 1.0

WebBrain Compass 1.0 xếp ngay dưới MiniMax M3 về mức phù hợp với Sonnet:

| Mô hình | Cuộc gọi đã phân tích | Chính xác | Tên | Sonnet tất cả | Sonnet có công cụ | Trung vị | Chi phí |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17% | 32% | 75.0% | 73.9% | 3.1s | $1.06 |
| WebBrain Compass 1.0 | 90/100 | 16% | 35% | 73.0% | 72.8% | 8.8s | $0.12 |

Hồ sơ thì khác. WebBrain Compass tạo ra nhiều cuộc gọi công cụ hơn và điểm tên công cụ lý tưởng nhỉnh hơn M3, nhưng ít phù hợp hơn với các lựa chọn công cụ đầu tiên của Sonnet và có độ trễ cao hơn nhiều trong lần chạy này. Nó cũng báo cáo chi phí thấp hơn nhiều cho lần chạy lại 100 ca.

Để dùng trong sản phẩm, đây là hồ sơ cloud mặc định hợp lý: rẻ, tương thích OpenAI, có khả năng công cụ gốc và đủ gần với nhóm planner lưu trữ hàng đầu để hữu ích. Trên bảng xếp hạng benchmark, nó nằm dưới MiniMax M3 và trên dòng Qwen 3.5 4B về điểm Sonnet tất cả ca.

## So sánh Sonnet 4.6 đã cập nhật

Bảng này dùng lần chạy Claude Sonnet 4.6 đã lưu làm tham chiếu công cụ đầu tiên. "Khớp tất cả" đếm toàn bộ 100 prompt. "Khớp khi Sonnet dùng công cụ" chỉ đếm 92 prompt mà Sonnet phát ra cuộc gọi công cụ. "Chính xác" và "Tên" là lần chạy lại nghiêm ngặt hơn với `expected/NNN.json`, không phải tham chiếu Sonnet.

| # | Mô hình | Khớp tất cả | Khớp khi Sonnet dùng công cụ | Tỷ lệ cuộc gọi công cụ | Tỷ lệ tên hợp lệ | Chính xác | Tên | Trung vị |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| ref | Claude Sonnet 4.6 | 100.0% | 100.0% | 92% | 92% | 19% | 41% | 2.8s |
| 1 | Gemma 4 31B QAT w4a16 | 77.0% | 78.3% | 95% | 95% | 19% | 37% | 0.55s |
| 2 | Qwen 3.6 27B | 77.0% | 77.2% | 92% | 92% | 18% | 37% | 10.2s |
| 3 | MiniMax M2.7 | 77.0% | 76.1% | 88% | 88% | 23% | 36% | 3.1s |
| 4 | MiniMax M3 | 75.0% | 73.9% | 85% | 85% | 17% | 32% | 3.1s |
| 5 | Intel Gemma 4 31B int4 AutoRound | 74.0% | 72.8% | 88% | 88% | 14% | 34% | 0.63s |
| 6 | WebBrain Compass 1.0 | 73.0% | 72.8% | 90% | 90% | 16% | 35% | 8.8s |
| 7 | Qwen 3.5 4B | 73.0% | 71.7% | 82% | 82% | 12% | 33% | 5.5s |
| 8 | Gemma 4 26B-A4B | 71.0% | 70.7% | 87% | 87% | 13% | 30% | 1.4s |
| 9 | Qwen 3.6 35B-A3B | 70.0% | 70.7% | 90% | 90% | 18% | 38% | 10.3s |
| 10 | Qwen 3.5 9B | 70.0% | 69.6% | 90% | 90% | 15% | 35% | 0.91s |
| 11 | Gemma 4 E4B | 68.0% | 68.5% | 87% | 87% | 14% | 35% | 4.5s |
| 12 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 93% | 16% | 36% | 2.6s |
| 13 | Gemma 4 12B QAT w4a16 | 67.0% | 67.4% | 92% | 92% | 14% | 33% | 0.43s |
| 14 | DiffusionGemma 26B-A4B | 67.0% | 64.1% | 79% | 79% | 10% | 26% | 0.35s |
| 15 | Gemma 4 E2B | 63.0% | 60.9% | 76% | 76% | 12% | 31% | 4s |
| 16 | Gemma 4 12B Coder Fable5 Composer 2.5 | 61.0% | 62.0% | 94% | 94% | 9% | 26% | 1.9s |
| 17 | Cohere North-Mini-Code 1.0 | 59.0% | 58.7% | 93% | 93% | 9% | 24% | 3.2s |
| 18 | Browser-Use Qwen 30B-A3B Q4 | 43.0% | 45.7% | 93% | 88% | 12% | 35% | 0.48s |
| 19 | LFM 2.5 | 40.0% | 38.0% | 83% | 83% | 4% | 23% | 6s |
| 20 | Qwen 3.5 0.8B | 37.0% | 34.8% | 90% | 90% | 7% | 15% | 0.45s |
| 21 | Qwen 3.5 2B | 36.0% | 34.8% | 89% | 89% | 4% | 7% | 0.78s |
| 22 | VibeThinker 3B BF16 | 33.0% | 32.6% | 84% | 83% | 2% | 19% | 5s |
| 23 | Molmo2 8B | 8.0% | 0.0% | 2% | 1% | 0% | 0% | 1.7s |

Phần đầu bảng đang trở nên đông đúc, nhưng kết luận không thay đổi. Kết quả phù hợp với Sonnet tốt nhất đã lưu vẫn là cụm Gemma 4 31B QAT / Qwen 3.6 27B / MiniMax M2.7. MiniMax M3 tham gia ngay dưới cụm đó. Vì M3 lớn gấp khoảng đôi M2.7, kết quả đó khó biện minh cho công việc này: lớn hơn, đắt hơn và yếu hơn trong lần chạy planner đóng băng không phải một đánh đổi đáng giá.

WebBrain Compass 1.0 nằm thấp hơn một dòng, nhưng nó là câu chuyện sản phẩm hữu ích hơn ở đây. Đó là một ứng viên tốt với bậc miễn phí, và nó mang đến cho mọi người một đường dẫn WebBrain hoạt động được khi họ chưa sẵn sàng một LLM cục bộ. Nó cũng sẽ tiếp tục cải thiện khi chúng tôi tinh chỉnh các tối ưu phía trình duyệt quanh tuyến được lưu trữ.

## Điều gì thay đổi

Với định tuyến planner được lưu trữ, tôi sẽ giữ MiniMax M2.7 trong bảng trước MiniMax M3 cho tới khi M3 thắng một lần chạy lại với prompt mới hơn hoặc định dạng công cụ khác. M3 tốt, nhưng kết quả WebBrain đóng băng không biện minh cho việc đổi mô hình mặc định, nhất là khi mô hình mới hơn lớn gấp khoảng đôi.

Với WebBrain Compass, kết quả mang tính sản phẩm nhiều hơn là bảng xếp hạng. Nó vượt qua giao diện công cụ có cấu trúc cũ một cách sạch sẽ, hoàn thành cả 100 ca không lỗi truyền tải trong lần chạy cuối, và giữ gần nhóm MiniMax lưu trữ về mức phù hợp với Sonnet. Độ trễ cần việc làm ở endpoint, nhưng hình chất lượng/chi phí thì dùng được, và bậc miễn phí biến nó thành mặc định thực tế cho bất kỳ ai muốn thử WebBrain trước khi thiết lập mô hình cục bộ.

Bài kiểm tra công bằng tiếp theo là prompt production hiện tại và schema công cụ, không phải cái đóng băng ngày 23 tháng 5. Lần chạy đóng băng trả lời "nó so thế nào với các dòng lịch sử của chúng ta?" Lần chạy schema trực tiếp trả lời "hôm nay WebBrain nên định tuyến tới đâu?"

Thẻ: #MiniMaxM3 #WebBrainCloud #OpenRouter #ToolCalling #BrowserAgent #LLMBenchmark

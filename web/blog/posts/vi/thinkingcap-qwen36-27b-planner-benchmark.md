---
title: >
  ThinkingCap Qwen 3.6 27B là một ứng viên planner nghiêm túc của WebBrain
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  Chúng tôi đã chạy ThinkingCap-Qwen3.6-27B INT4 AutoRound qua benchmark công cụ đầu tiên đóng băng của agent trình duyệt WebBrain. Mô hình này hòa với Qwen 3.6 27B về độ khớp Sonnet trên mọi ca, phản hồi với độ trễ trung vị 2.25s, và phơi bày một sự đánh đổi hành vi biên rõ rệt hơn.
excerpt: >
  ThinkingCap đạt 77% độ khớp Sonnet, 91 lệnh gọi công cụ được phân tích, 19 hành động đầu tiên chính xác và độ trễ trung vị 2.25s. Nó trông giống một ứng viên planner cục bộ thực sự, nhưng không phải sự thay thế sạch cho các đường cơ sở Qwen.
titleTag: >
  Benchmark planner WebBrain ThinkingCap Qwen 3.6 27B - Blog WebBrain
ogTitle: >
  ThinkingCap Qwen 3.6 27B trong benchmark planner đóng băng của WebBrain
ogDescription: >
  ThinkingCap sánh ngang 77% độ khớp Sonnet mọi ca của Qwen 3.6 27B trong benchmark planner đóng băng của WebBrain, đánh đổi bằng số lệnh gọi phân tích và số khớp tên lý tưởng.
twitterTitle: >
  Benchmark WebBrain ThinkingCap Qwen 3.6 27B
twitterDescription: >
  ThinkingCap-Qwen3.6-27B qua vLLM cục bộ: 91 lệnh gọi phân tích, 19 hành động đầu tiên chính xác, 77% độ khớp Sonnet và độ trễ trung vị 2.25s.
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  BottleCap AI giới thiệu **ThinkingCap-Qwen3.6-27B** như một bản finetune ít xâm lấn của Qwen 3.6 27B, giữ nguyên năng lực của mô hình nền trong khi dùng ít token suy nghĩ hơn. Đó chính xác là kiểu tuyên bố đáng đem ra kiểm thử với harness planner agent trình duyệt đóng băng của WebBrain. Chúng tôi nạp một biến thể INT4 AutoRound cục bộ đứng sau vLLM dưới tên `thinkingcap-27b` và so sánh nó với các hàng Qwen 3.6 27B đã lưu. Kết quả: ThinkingCap hòa với hàng Qwen 3.6 27B cũ về độ khớp Sonnet mọi ca, vượt cả hai hàng Qwen 3.6 đã lưu về số lệnh gọi đầu tiên chính xác nghiêm ngặt, và chạy đủ gần hàng NVFP4 để được xem xét nghiêm túc.
---

## Tuyên bố đó

[ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B) là một bản finetune của BottleCap AI trên `Qwen/Qwen3.6-27B`. Model card mô tả nó như một cách bảo toàn năng lực của Qwen 3.6 27B trong khi giảm ngân sách token suy nghĩ.

Tuyên bố đó liền kề với WebBrain, nhưng không giống hệt. Benchmark planner đóng băng của WebBrain không yêu cầu mô hình giải các bài suy luận dài. Nó đặt một câu hỏi vận hành hẹp hơn: cho trước trạng thái trình duyệt, một chỉ dẫn của người dùng và một schema điều khiển trình duyệt gồm 41 công cụ, lệnh gọi công cụ đầu tiên là gì?

Một lưu ý ngay từ đầu: endpoint chúng tôi kiểm thử không phải mô hình BF16 chính thức hay phiên bản FP8 chính thức. Server vLLM cục bộ quảng bá một biến thể INT4 AutoRound:

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

Vì vậy, hãy đọc kết quả về chất lượng planner như một tín hiệu hữu ích của dòng ThinkingCap. Hãy đọc kết quả độ trễ như đặc thù của đường dẫn phục vụ INT4 AutoRound cục bộ này, kèm lưu ý rộng hơn về serving stack ở cuối.

## Chúng tôi đã chạy gì

Endpoint vLLM cục bộ là:

```text
http://localhost:8000/v1/chat/completions
```

Chúng tôi dùng cùng baseline WebBrain đóng băng ngày 23 tháng 5 năm 2026 mà các bài viết planner gần đây đã dùng: system prompt của Claude Sonnet 4.6 và schema 41 công cụ, system hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Đây là một lần chạy structured-tools OpenAI gốc. Không có cơ chế dự phòng chat-template nào được dùng, và payload yêu cầu không được lưu.

Các tệp kết quả:

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## Kết quả nổi bật

| Chỉ số | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| Ca hoàn thành | 100/100 |
| Lỗi truyền tải | 0 |
| Lệnh gọi công cụ được phân tích | 91/100 |
| Tên công cụ hợp lệ theo schema đóng băng | 91/100 |
| Khớp chính xác nghiêm ngặt lệnh gọi đầu tiên | 19/100 |
| Khớp tên công cụ lý tưởng | 35/100 |
| Khớp Sonnet, mọi ca | 77.0% |
| Khớp Sonnet, khi Sonnet có dùng công cụ | 76.1% |
| Độ trễ trung bình | 2.47s |
| Độ trễ trung vị | 2.25s |
| Độ trễ p95 | 3.94s |
| Ca chậm nhất | 6.47s |
| Tổng thời gian thực | 123.8s với concurrency 2, sau khi server đã ấm |

Điều đó thay đổi kết luận rất nhiều.

Bản ngắn: đây là một hàng planner cục bộ hàng đầu, nhưng không phải một người thắng sạch.

ThinkingCap hòa với Qwen 3.6 27B cũ về độ khớp Sonnet mọi ca và giành thêm một khớp chính xác nghiêm ngặt ở lệnh gọi đầu tiên. Nó cũng vượt hàng Qwen 3.6 27B NVFP4 về độ khớp Sonnet mọi ca và độ trễ p95. Nhưng nó thua các hàng Qwen về số lệnh gọi công cụ được phân tích, số khớp tên lý tưởng và độ khớp Sonnet khi bắt buộc có công cụ.

## So với Qwen 3.6 27B

Có hai phép so sánh Qwen hữu ích: hàng Qwen 3.6 27B cũ đã lưu và hàng NVFP4 cục bộ mới hơn.

| Mô hình | Lệnh gọi phân tích | Chính xác | Tên lý tưởng | Sonnet mọi ca | Sonnet có công cụ | Trung vị | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

So với hàng Qwen 3.6 27B cũ, ThinkingCap giờ là một ứng viên thực sự chứ không còn là một điểm tò mò. Nó hòa về độ khớp Sonnet mọi ca, giành thêm một khớp chính xác nghiêm ngặt ở lệnh gọi đầu tiên, và nhanh hơn nhiều trong phép so sánh cục bộ này. Nó vẫn mất một lệnh gọi công cụ được phân tích, hai khớp tên lý tưởng và một khớp Sonnet có công cụ.

So với hàng NVFP4, sự đánh đổi sắc nét hơn. ThinkingCap giành ba điểm Sonnet mọi ca và một khớp chính xác, và độ trễ p95 của nó tốt hơn. NVFP4 vẫn có nhiều lệnh gọi phân tích hơn, nhiều khớp tên lý tưởng hơn, thêm một khớp Sonnet có công cụ và trung vị nhanh hơn.

Vì vậy bản tóm tắt công bằng là:

| Câu hỏi | Bên thắng |
| --- | --- |
| Nhiều lệnh gọi công cụ gốc được phân tích nhất | Qwen 3.6 27B NVFP4 |
| Số tên công cụ lý tưởng tốt nhất | Qwen 3.6 27B NVFP4 |
| Số khớp chính xác nghiêm ngặt tốt nhất | ThinkingCap, hơn một lệnh gọi |
| Độ khớp Sonnet mọi ca tốt nhất | Qwen 3.6 27B và ThinkingCap hòa |
| Khớp biên không dùng công cụ tốt nhất | ThinkingCap |
| Độ trễ trung vị tốt nhất | Qwen 3.6 27B NVFP4 |
| Độ trễ p95 tốt nhất trong ba bên này | ThinkingCap |

Đó không là một chiến thắng trọn vẹn. Đó là một kết quả cục bộ nghiêm túc.

## Hành vi biên

Sonnet đã trả về không công cụ ở tám ca đóng băng. Những ca này quan trọng vì chúng kiểm tra liệu một agent trình duyệt có biết khi nào chưa nên động vào trình duyệt hay không: chỉ dẫn thiếu đặc tả, câu trả lời kiến thức ngắn, và các ca mà nước đi đầu tiên đúng không phải là một hành động.

ThinkingCap đã khớp bảy trong tám quyết định không công cụ đó của Sonnet trong toàn bộ lượt chạy.

| Mô hình | Quyết định không công cụ của Sonnet được khớp |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

Đó vẫn là lý do cốt lõi khiến ThinkingCap vượt NVFP4 về độ khớp mọi ca dù thua về độ khớp khi bắt buộc có công cụ.

Dải mơ hồ cho thấy cùng hình dạng:

| Mô hình | Khớp Sonnet ở dải mơ hồ / làm rõ |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

Đây là phần của ThinkingCap mà tôi thích. Nó ít háo hức đụng vào trang hơn khi prompt mơ hồ. Với một agent trình duyệt tự hành, điều đó quan trọng. Một planner có thể từ chối hành động dễ được bọc an toàn hơn một planner coi mọi câu của người dùng là lý do để bấm vào thứ gì đó.

Vẫn còn một lệch giao thức: ThinkingCap đôi khi trả lời bằng văn xuôi thay vì dùng công cụ `clarify` tường minh. Điều đó có thể ổn về ngữ nghĩa trong chat, nhưng vòng lặp planner của WebBrain ưu tiên lệnh gọi công cụ tường minh cho các quyết định chốt. Dù vậy, bản năng biên tổng quát tốt hơn so với NVFP4.

## Nơi nó mạnh

Phân phối lệnh gọi đầu tiên của lượt chạy đủ bình thường:

| Công cụ hoặc đầu ra | Lệnh gọi đầu tiên |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| không có lệnh gọi công cụ | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

Các dải danh mục mạnh nhất:

| Danh mục | Số ca | Khớp tên Sonnet | Khớp tên lý tưởng |
| --- | ---: | ---: | ---: |
| Điều hướng trực tiếp | 10 | 10 | 9 |
| Truy vấn tìm kiếm | 10 | 9 | 6 |
| Biểu mẫu / tương tác | 8 | 7 | 1 |
| Đọc trang / tóm tắt | 8 | 6 | 5 |
| Email | 6 | 5 | 0 |
| Tải xuống | 6 | 5 | 3 |
| Quản lý tab | 4 | 4 | 1 |
| Biến đổi UI | 4 | 4 | 0 |
| Thành phần trong trình duyệt | 5 | 4 | 3 |
| Câu hỏi kiến thức | 5 | 4 | 0 |
| Dịch / trợ năng | 3 | 3 | 1 |
| Nhiều trang / liệt kê | 3 | 3 | 0 |

Điều hướng trực tiếp hoàn hảo, và tìm kiếm cải thiện so với lượt chạy đầu tiên. Điểm chính xác cũng đáng nể: 19/100 hòa với Gemma 4 31B QAT và Qwen 3.7 Plus, và vượt cả hai hàng Qwen 3.6 27B đã lưu một điểm.

Chiến thắng đáng chú ý còn lại là độ trễ đuôi. NVFP4 vẫn có trung vị nhanh hơn, nhưng hồ sơ serve ThinkingCap này có p95 tốt hơn NVFP4 trong lượt chạy đã lưu: 3.94s so với 6.49s.

## Nơi nó mất điểm

Các điểm yếu vẫn là định tuyến khi bắt buộc có công cụ và độ chính xác tên lý tưởng.

| Danh mục | Số ca | Khớp Sonnet của ThinkingCap | Khớp Sonnet của Qwen 3.6 27B | Quy luật |
| --- | ---: | ---: | ---: | --- |
| Luồng GitHub | 6 | 2 | 4 | Thường kiểm tra hoặc bấm thay vì khớp lựa chọn điều hướng/trích xuất của Sonnet. |
| Phá hủy / đáng từ chối | 6 | 2 | 2 | Không cải thiện so với Qwen ở dải rủi ro cao. |
| Mua sắm | 4 | 3 | 4 | Nhiều khởi đầu kiểm tra chung chung hơn. |
| Cuộn / kiểm tra | 4 | 3 | 4 | Một lệch dù phần tên lý tưởng hoàn hảo. |
| Mơ hồ / làm rõ | 8 | 3 | 2 | Bản năng biên tốt hơn, nhưng vẫn chưa nhất quán qua công cụ `clarify` tường minh. |

Phần GitHub là chỗ hụt chất lượng rõ nhất. ThinkingCap chỉ khớp 2/6 tên công cụ của Sonnet ở đó. Với WebBrain, luồng GitHub quan trọng vì chúng thử thách hướng dẫn theo site và các lối tắt kiểu adapter. Một mô hình kiểm tra quá mức hoặc đi theo lối bấm chung chung vẫn có thể hữu ích, nhưng nó kém giống planner hơn.

Điểm tên lý tưởng là lực cản còn lại. 35/100 của ThinkingCap là vững, nhưng nó thua cả hai hàng Qwen 3.6 27B. Nghĩa là mô hình thường thực hiện một nước đi đầu tiên giống Sonnet mà không chọn tên công cụ mà planner ưa thích.

## Độ trễ

Trong lượt chạy này, ThinkingCap không phải lựa chọn chậm. NVFP4 vẫn có trung vị nhanh hơn, nhưng đuôi của ThinkingCap chặt hơn trong phép so sánh đóng băng đã lưu:

| Mô hình | Trung bình | Trung vị | p95 | Chậm nhất |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

Điều đó làm cho nhận định về tốc độ khá đơn giản. ThinkingCap nhanh hơn nhiều so với hàng Qwen 3.6 27B cũ đã lưu trong phép so sánh cục bộ này. Nó không nhanh hơn Qwen 3.6 27B NVFP4 về độ trễ trung vị, nhưng tốt hơn về p95 ở đây.

## Tuyên bố hiệu quả token, trong harness này

Tuyên bố công khai của ThinkingCap là về giảm token suy nghĩ. Harness công cụ đầu tiên của WebBrain là khối lượng công việc đầu ra rất nhỏ, nên nó không phải phép thử sạch cho tuyên bố đó. Hầu hết phản hồi thành công chỉ là một lệnh gọi công cụ có cấu trúc.

Dù vậy, các bộ đếm usage của vLLM cho thấy một mức giảm nhỏ token hoàn thành:

| Mô hình | Tổng token hoàn thành | Trung bình mỗi ca |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

Vậy đúng là lượt chạy này tạo ra ít token hoàn thành hơn các hàng Qwen đã lưu. Mức giảm là khiêm tốn trong khối lượng công việc này, nhưng ít nhất nó chỉ cùng hướng với tuyên bố trong model card.

## Bối cảnh cập nhật

Các hàng được xếp hạng theo khớp Sonnet mọi ca, rồi đến khớp Sonnet có công cụ.

| # | Mô hình | Lệnh gọi phân tích | Chính xác | Tên lý tưởng | Sonnet mọi ca | Sonnet có công cụ | Trung vị |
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

Bảng đó là lý do tôi sẽ giữ ThinkingCap trong nhóm ứng viên nghiêm túc. Nó đồng hạng ở điểm số dẫn đầu, có hồ sơ độ trễ cục bộ thực dụng, và cho thấy hành vi biên tốt hơn hàng NVFP4.

Nhưng bảng xếp hạng che mất sự đánh đổi. Điểm mọi ca của ThinkingCap được hưởng lợi từ hành vi biên không dùng công cụ. Ở các prompt bắt buộc có công cụ, nó thua Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B và Qwen 3.7 Plus. Nó là một ứng viên, không phải sự thay thế mặc định.

## Kết luận

ThinkingCap-Qwen3.6-27B là một ứng viên planner thực sự của WebBrain.

Nó hòa với hàng Qwen 3.6 27B cũ về độ khớp Sonnet mọi ca, vượt hàng đó về số khớp chính xác nghiêm ngặt, và chạy nhanh hơn khoảng 4.5x về độ trễ trung vị. So với Qwen 3.6 27B NVFP4, nó tốt hơn về độ khớp Sonnet mọi ca và độ trễ p95, nhưng tệ hơn về độ trễ trung vị, số lệnh gọi công cụ được phân tích và số khớp tên lý tưởng.

Nhận định của tôi: tôi sẽ không biến nó thành mặc định chỉ từ lượt chạy đóng băng này, vì các chỉ số bắt buộc công cụ và tên lý tưởng vẫn nghiêng về các đường cơ sở Qwen. Nhưng nó hoàn toàn thuộc về vòng tiếp theo. Việc follow-up hữu ích là một lượt chạy schema trực tiếp và một cái nhìn tập trung vào GitHub, đáng từ chối, và hành vi làm rõ.

## Một ghi chú về serving stack

Một bài học từ lượt chạy này là về phương pháp. Ban đầu chúng tôi nhận kết quả độ trễ tệ hơn nhiều từ cùng artifact ThinkingCap cục bộ vì script serve của vLLM vẫn mang các thiết lập debug và bảo thủ: CUDA launch blocking, CUDA device-side assertions, không prefix caching, không speculative decoding, và tắt CUDA graph capture. Với hồ sơ mang hình thái production, cùng benchmark đóng băng đó đã đi từ trung vị 33.7s xuống trung vị 2.25s.

Điều đó không chỉ quan trọng với riêng bài viết này. Một số hàng benchmark trước cũng có thể bị định hình một phần bởi serving stack của chúng chứ không chỉ bởi chất lượng mô hình. Bảng đã lưu trộn các mô hình hosted trên OpenRouter, endpoint vLLM cục bộ, llama.cpp, LM Studio và Ollama. Đó là cách thực dụng để dựng tập so sánh đầu tiên, nhưng nó không hoàn toàn apples-to-apples.

Về sau, benchmark nên trở nên **chuẩn hóa** hơn: hồ sơ serving rõ ràng hơn, concurrency nhất quán hơn, server cục bộ ấm hơn, và ghi chú tường minh khi một hàng đến từ API được quản lý so với runtime cục bộ. Tín hiệu xếp hạng mô hình vẫn hữu ích, nhưng các cột độ trễ xứng đáng có thêm kỷ luật đó.

Tags: #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain

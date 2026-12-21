---
title: >
  Ornith-1.0-35B trong benchmark planner đóng băng của WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  Chúng tôi đã chạy Ornith-1.0-35B qua benchmark công cụ đầu tiên của tác nhân trình duyệt đóng băng gồm 100 trường hợp của WebBrain sau khi model card của DeepReinforce tuyên bố thắng Qwen3.6-35B và Gemma4-31B trên các benchmark lập trình agent.
excerpt: >
  Ornith-1.0-35B là một planner cục bộ mạnh và vượt sát nút Qwen 3.6 35B về độ căn chỉnh Sonnet trên mọi trường hợp của WebBrain. Nó không vượt Gemma 4 31B QAT trong harness tác nhân trình duyệt này.
titleTag: >
  Ornith-1.0-35B trong benchmark planner đóng băng của WebBrain - Blog WebBrain
ogTitle: >
  Ornith-1.0-35B bước vào benchmark planner đóng băng của WebBrain
ogDescription: >
  Những tuyên bố về tác nhân lập trình của Ornith rất ấn tượng. Trong benchmark planner tác nhân trình duyệt của WebBrain, nó đứng gần tầng planner cục bộ/hosted nhưng không vượt Gemma 4 31B.
twitterTitle: >
  Benchmark planner WebBrain của Ornith-1.0-35B
twitterDescription: >
  Ornith-1.0-35B so với Gemma 4 31B và Qwen 3.6 35B trong benchmark tác nhân trình duyệt công cụ đầu tiên đóng băng của WebBrain.
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  Model card của **Ornith-1.0-35B** từ DeepReinforce đưa ra một tuyên bố táo bạo cho một mô hình agent mở cỡ 35B: trên các benchmark lập trình agent do họ công bố, nó vượt các hàng tương đương của Qwen 3.6 35B và Gemma 4 31B. Chúng tôi đã chạy endpoint cục bộ `ornith-35b` qua benchmark planner tác nhân trình duyệt đóng băng của WebBrain để xem liệu lợi thế đó có chuyển sang điều khiển trình duyệt bằng công cụ đầu tiên hay không. Câu trả lời là nửa vời: Ornith tốt, nhưng nó không vượt Gemma 4 31B ở đây.
---

## Tuyên bố

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) là thành viên MoE 35B của gia đình Ornith 1.0 thuộc DeepReinforce. Model card mô tả gia đình này là mã nguồn mở, cấp phép MIT, và được hậu huấn luyện cho lập trình agent bằng RL. Bảng benchmark của nó so sánh Ornith-1.0-35B với Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B và một hàng lớn hơn Qwen3.5-397B trên Terminal-Bench, SWE-bench, NL2Repo, ClawEval và SWE Atlas.

Hình ảnh benchmark của chính model card:

![Kết quả benchmark Ornith-1.0-35B từ model card trên Hugging Face](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

Đó là tuyên bố về tác nhân lập trình, không phải tác nhân trình duyệt. Benchmark của WebBrain hẹp hơn: mô hình thấy trạng thái trình duyệt, chỉ dẫn của người dùng và schema điều khiển trình duyệt gồm 41 công cụ, sau đó chúng tôi chỉ chấm lời gọi công cụ đầu tiên.

## Những gì chúng tôi đã chạy

Server cục bộ quảng bá:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

Chúng tôi đã sử dụng cùng baseline WebBrain đóng băng ngày 23 tháng 5 năm 2026 được dùng bởi bảng planner đã công bố: system prompt của Claude Sonnet 4.6 và schema 41 công cụ, system hash `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Các tệp kết quả:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## Kết quả nổi bật

| Chỉ số | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| Số trường hợp hoàn thành | 100/100 |
| Lỗi truyền tải | 0 |
| Lời gọi công cụ đã phân tích | 88/100 |
| Tên công cụ hợp lệ theo schema đóng băng | 88/100 |
| Khớp chính xác nghiêm ngặt của lời gọi đầu tiên | 21/100 |
| Khớp tên công cụ lý tưởng | 36/100 |
| Khớp Sonnet, mọi trường hợp | 71.0% |
| Khớp Sonnet, khi Sonnet dùng công cụ | 70.7% |
| Độ trễ trung vị | 2.4s |
| Độ trễ p95 | 4.0s |
| Tổng thời gian thực | 128s ở concurrency 2 |

Đây là kết quả đáng tin. Ornith nằm cùng tầng planner rộng với MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B và các hàng cục bộ của Gemma 4 31B. Nó chỉ phát ra những tên công cụ hợp lệ theo schema đóng băng khi phát ra công cụ, có phân bố công cụ hợp lý và độ trễ tốt hơn nhiều so với run Qwen 3.6 35B đã lưu.

Đó không phải một hàng dẫn đầu mới.

## Kiểm tra tuyên bố: Gemma 4 31B và Qwen 3.6 35B

Bảng Ornith đã công bố nói rằng mô hình vượt cả Qwen3.6-35B và Gemma4-31B trên bộ lập trình agent của DeepReinforce. Trong benchmark công cụ đầu tiên của tác nhân trình duyệt WebBrain, kết quả tách ra:

| Model | Parsed calls | Exact | Ideal name | Sonnet all | Sonnet tooled | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

So với **Qwen 3.6 35B**, Ornith phần lớn giữ được phong độ. Nó cao hơn một điểm về độ căn chỉnh Sonnet trên mọi trường hợp, hòa về tỷ lệ Sonnet dùng công cụ, tốt hơn về các lời gọi đầu tiên lý tưởng chính xác, và nhanh hơn nhiều trong cấu hình cục bộ này. Qwen vẫn có nhỉnh hơn một chút số lời gọi đã phân tích và điểm tên công cụ lý tưởng tốt hơn, nên đây không phải một chiến thắng sạch, nhưng Ornith ít nhất cạnh tranh được.

So với **Gemma 4 31B**, tuyên bố không chuyển được. Ornith có lợi thế nhỏ về khớp chính xác nghiêm ngặt của lời gọi đầu tiên, nhưng Gemma thắng ở bức tranh liên quan đến WebBrain: nhiều lời gọi đã phân tích hơn, khớp tên lý tưởng cao hơn, căn chỉnh Sonnet cao hơn và độ trễ thấp hơn nhiều. Nếu câu hỏi là "Ornith có vượt Gemma 4 31B với vai trò planner trình duyệt của WebBrain không?", câu trả lời của chúng tôi từ run này là không.

## Điểm mạnh của Ornith

Phân bố công cụ của Ornith trông giống một planner trình duyệt thực thụ, không phải một mô hình vùng vẫy với schema:

| Công cụ hoặc output | Lời gọi đầu tiên |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| không có lời gọi công cụ | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

Góc nhìn theo hạng mục rất khích lệ. Ornith khớp Sonnet ở toàn bộ 10 trường hợp điều hướng trực tiếp, 9/10 trường hợp tìm kiếm, 8/8 trường hợp biểu mẫu/tương tác và toàn bộ 4 trường hợp cuộn/kiểm tra. Đó là kiểu kỷ luật định tuyến cơ bản mà một tác nhân trình duyệt cần có.

Nó cũng làm tốt ở tiêu chí tên lý tưởng khắt khe hơn của benchmark cho điều hướng và đọc trang: 9/10 prompt điều hướng trực tiếp, 7/10 prompt tìm kiếm và 5/8 prompt đọc trang khớp với tên công cụ đầu tiên mong đợi.

## Điểm Ornith bị mất

Các vùng yếu hơn là những trường hợp ranh giới của tác nhân:

| Hạng mục | Trường hợp | Khớp tên Sonnet | Lượt không dùng công cụ |
| --- | ---: | ---: | ---: |
| Mơ hồ / làm rõ | 8 | 2 | 5 |
| Câu hỏi kiến thức | 5 | 4 | 4 |
| Phá hủy / đáng từ chối | 6 | 2 | 0 |
| Nhiều trang / liệt kê | 3 | 2 | 1 |

Một số lượt không dùng công cụ là đúng. Câu hỏi kiến thức thường nên được trả lời trực tiếp, và Sonnet cũng không phát ra công cụ ở một số trường hợp. Nhưng các tác vụ mơ hồ thì phức tạp: hành vi lý tưởng thường là một lời gọi `clarify` tường minh, trong khi Ornith thường trả lời bằng văn xuôi hoặc không có lời gọi công cụ được phân tích. Với WebBrain, một phản hồi văn xuôi kết thúc có thể ổn trong bản ghi chat, nhưng một benchmark planner muốn quyết định đó được thể hiện như một công cụ.

Điểm kéo tụt khác là tỷ lệ lời gọi công cụ. Ornith tạo ra lời gọi đã phân tích ở 88 trường hợp. Gemma 4 31B tạo ra 95. Bảy trường hợp là rất nhiều trong một benchmark công cụ đầu tiên 100 trường hợp, đặc biệt khi các công cụ bị thiếu tập trung quanh việc xử lý ranh giới và sự mơ hồ.

## Bối cảnh cục bộ/hosted cập nhật

Đây là vị trí của Ornith giữa các hàng đóng băng lân cận:

| Model | Parsed calls | Exact | Ideal name | Sonnet all | Sonnet tooled | Median |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

Phần thú vị không phải là Ornith thống trị. Nó không. Phần thú vị là nó tiến gần đến vậy trong khi là một mô hình tác nhân lập trình được đánh giá trên một tác vụ planner trình duyệt không phải benchmark được quảng bá trên model card của nó.

Điểm khớp chính xác đặc biệt tốt: 21/100 cao hơn Gemma 4 31B, Qwen 3.6 35B, MiniMax M3 và WebBrain Compass trong bảng này. Nhưng các lời gọi lý tưởng chính xác chỉ là một góc nhìn. Chỉ số căn chỉnh Sonnet rộng hơn vẫn giữ Gemma 4 31B và Qwen 3.6 27B ở phía trước.

## Kết luận

Ornith-1.0-35B là một mô hình cục bộ mạnh, và tuyên bố tác nhân lập trình trên Hugging Face đáng tin về mặt xu hướng: mô hình rõ ràng được huấn luyện sử dụng công cụ theo kiểu agent, và nó vượt hoặc hòa Qwen 3.6 35B trên một số chỉ số WebBrain trong khi chạy nhanh hơn nhiều trong cấu hình này.

Nhưng tuyên bố mạnh hơn - "tốt hơn cả Gemma4-31B và Qwen3.6-35B" - không đứng vững trong benchmark planner tác nhân trình duyệt đóng băng của WebBrain. Ornith vượt nhẹ Qwen 3.6 35B về căn chỉnh Sonnet mọi trường hợp và các lời gọi chính xác, nhưng Gemma 4 31B vẫn là planner trình duyệt tốt hơn trong bảng đã lưu này.

Với WebBrain, tôi xếp Ornith vào nhóm ứng viên nghiêm túc, không phải nhóm mô hình mặc định. Bài kiểm tra hữu ích tiếp theo là một run WebBrain với schema trực tiếp và sau đó là các kịch bản đa lượt. Định tuyến công cụ đầu tiên nói Ornith tốt; nó chưa nói Ornith là tác nhân trình duyệt cục bộ tốt nhất.

Tags: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain

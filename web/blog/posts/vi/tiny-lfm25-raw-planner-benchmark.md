---
title: >
  Các checkpoint thô siêu nhỏ của LFM 2.5 trong benchmark planner đóng băng của WebBrain
slug: tiny-lfm25-raw-planner-benchmark
sortOrder: -20
date: 2026-06-26
readTime: 5 min read
description: >
  Chúng tôi đã chạy hai checkpoint Liquid LFM 2.5 thô siêu nhỏ, 230M và 350M, qua benchmark công cụ đầu tiên đóng băng gồm 100 trường hợp của tác nhân trình duyệt trên WebBrain, tại một endpoint tương thích OpenAI cục bộ.
excerpt: >
  Cả LFM 2.5 230M và 350M đều hoàn thành lượt chạy planner đóng băng của WebBrain mà không có lỗi truyền tải. Các checkpoint thô siêu nhỏ chưa phải là planner trình duyệt tốt, nhưng dạng thức lỗi của chúng là dữ liệu fine-tuning hữu ích.
titleTag: >
  Các checkpoint thô siêu nhỏ của LFM 2.5 trong benchmark planner đóng băng của WebBrain - Blog WebBrain
ogTitle: >
  Các checkpoint thô siêu nhỏ của LFM 2.5 trong benchmark planner của WebBrain
ogDescription: >
  LFM 2.5 230M và 350M trên harness công cụ đầu tiên đóng băng của tác nhân trình duyệt WebBrain: các lượt chạy API sạch, định tuyến planner yếu, tín hiệu fine-tuning hữu ích.
twitterTitle: >
  Benchmark planner LFM 2.5 thô siêu nhỏ
twitterDescription: >
  Hai checkpoint thô siêu nhỏ của LFM 2.5 đã hoàn thành lượt chạy gọi công cụ đóng băng gồm 100 trường hợp của WebBrain. Các con số rất nhỏ, và đó gần như chính là điểm mấu chốt.
keywords:
  - WebBrain
  - LFM 2.5
  - Liquid AI
  - tiny language model
  - browser agent
  - tool calling
  - planner benchmark
  - Qwen 3.5
tags:
  - LFM 2.5
  - Liquid AI
  - Qwen 3.5
lede: >
  Chúng tôi đã chạy hai checkpoint Liquid LFM 2.5 thô siêu nhỏ qua benchmark công cụ đầu tiên đóng băng của tác nhân trình duyệt trên WebBrain: **lfm2.5-230m** và **lfm2.5-350m** được phục vụ cục bộ từ `http://localhost:8000`. Cả hai lượt chạy đều hoàn thành đủ 100 trường hợp mà không có lỗi truyền tải. Các chỉ số chất lượng thấp, nhưng điều đó không đáng ngạc nhiên: đây là những checkpoint thô siêu nhỏ, không phải planner trình duyệt đã được tinh chỉnh bởi WebBrain. Kết quả hữu ích nằm ở dạng thức của các lỗi sai.
---

## Chúng tôi đã chạy gì

Cả hai lượt chạy đều dùng baseline WebBrain đóng băng ngày 23 tháng 5 năm 2026 giống như trong bảng planner đã công bố: system prompt của Claude Sonnet 4.6 và schema 41 công cụ, system hash `5c4fac1387025050`. Endpoint là một máy chủ cục bộ tương thích OpenAI tại `http://localhost:8000`.

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-230m \
  --tag 2026-06-26-lfm25-230m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json

node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model lfm2.5-350m \
  --tag 2026-06-26-lfm25-350m-localhost8000 \
  --concurrency 16 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Một lưu ý về cách đặt tên: máy chủ cục bộ thứ hai quảng bá `lfm2.5-350m` với root `LiquidAI/LFM2.5-350M`, nên đó là nhãn được dùng ở đây.

Các tệp kết quả:

```text
test/llm/results/2026-06-26-lfm25-230m-localhost8000_chrome_lfm2.5-230m_frozen
test/llm/results/2026-06-26-lfm25-350m-localhost8000_chrome_lfm2.5-350m_frozen
```

## Kết quả nổi bật

| Chỉ số | LFM 2.5 230M thô | LFM 2.5 350M thô |
| --- | ---: | ---: |
| Số trường hợp hoàn thành | 100/100 | 100/100 |
| Lỗi truyền tải | 0 | 0 |
| Lời gọi công cụ được phân tích | 100/100 | 86/100 |
| Tên công cụ hợp lệ theo schema đóng băng | 90/100 | 75/100 |
| Khớp chính xác nghiêm ngặt lời gọi đầu tiên | 0/100 | 0/100 |
| Khớp tên công cụ lý tưởng | 4/100 | 4/100 |
| Khớp Sonnet, mọi trường hợp | 19.0% | 25.0% |
| Khớp Sonnet, khi Sonnet dùng công cụ | 20.7% | 22.8% |
| Độ trễ trung vị | 1.0s | 1.1s |
| Độ trễ p95 | 65.5s | 5.3s |
| Tổng thời gian thực tế ở mức đồng thời 16 | 71s | 12s |

Tín hiệu tích cực rõ ràng: cả hai mô hình đều sử dụng được qua đường dẫn API tương thích OpenAI. Không có lỗi request, và lượt chạy 230M phát ra một lời gọi công cụ đã được phân tích ở mọi trường hợp.

Tín hiệu planner yếu hơn nhiều. Không mô hình nào tạo ra khớp chính xác với lời gọi đầu tiên lý tưởng của benchmark. Cả hai chỉ khớp tên công cụ lý tưởng bốn lần. So với tham chiếu công cụ đầu tiên của Sonnet 4.6, checkpoint 350M làm tốt hơn checkpoint 230M, nhưng cả hai đều thấp hơn nhiều so với các mô hình nhỏ đã tinh chỉnh và tuân thủ chỉ dẫn vốn đã có trong bảng.

## Chúng thất bại như thế nào

Checkpoint 230M rất hăng về cú pháp nhưng hẹp về chiến lược. Nó liên tục gọi công cụ, nhưng luôn thu về hướng kiểm tra trang:

| Công cụ | Lời gọi của LFM 2.5 230M |
| --- | ---: |
| `get_accessibility_tree` | 61 |
| `read_page` | 21 |
| `search_url` | 4 |
| `click` | 2 |
| tất cả công cụ đầu tiên khác | 12 |

Đó là lý do nó có 100 lời gọi công cụ được phân tích nhưng chỉ 19% mức khớp với công cụ đầu tiên của Sonnet. Nó thường biết rằng một tác nhân trình duyệt nên dùng công cụ, nhưng chưa biết hành động đầu tiên nào khớp với ý định của người dùng. Các yêu cầu điều hướng trực tiếp, trang nội bộ của trình duyệt và tác vụ tìm kiếm thường biến thành kiểm tra trang chung chung.

Checkpoint 350M đa dạng hơn và gần Sonnet hơn, nhưng kỷ luật schema kém hơn:

| Công cụ hoặc đầu ra | Lời gọi của LFM 2.5 350M |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `read_page` | 15 |
| không có lời gọi công cụ | 14 |
| `read_pdf` | 4 |
| `search_url` | 3 |
| `stop_recording` | 3 |
| tất cả công cụ đầu tiên khác | 18 |

Sự đa dạng đó giúp nó đạt 25% mức khớp công cụ đầu tiên với Sonnet, nhưng cũng tạo ra nhiều tên công cụ không hợp lệ hoặc không thuộc schema đóng băng hơn: `open_link`, `open_chat`, `stop_recording`, `close_popup`, `compose`, `solve_captcha`, và `delete_all_emails` không thuộc schema 41 công cụ đóng băng. Đối với một planner của tác nhân trình duyệt, đó là bài toán fine-tuning trước khi là bài toán suy luận.

## Bối cảnh so với các dòng LFM cũ và Qwen siêu nhỏ

Phép so sánh hữu ích nhất không phải với nhóm dẫn đầu bảng xếp hạng, mà với các mô hình nhỏ hoặc thiên về hiệu suất khác.

| Mô hình | Lời gọi được phân tích | Tên hợp lệ | Tên lý tưởng | Sonnet (mọi ca) | Sonnet (có dùng công cụ) | Trung vị |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| LFM 2.5-8B-A1B | 83/100 | 83/100 | 23/100 | 40.0% | 38.0% | 5.9s |
| Qwen 3.5 0.8B | 90/100 | 90/100 | 15/100 | 37.0% | 34.8% | 0.44s |
| Qwen 3.5 2B | 89/100 | 89/100 | 7/100 | 36.0% | 34.8% | 0.78s |
| LFM 2.5 350M thô | 86/100 | 75/100 | 4/100 | 25.0% | 22.8% | 1.1s |
| LFM 2.5 230M thô | 100/100 | 90/100 | 4/100 | 19.0% | 20.7% | 1.0s |

Lượt chạy LFM 2.5-8B-A1B trước đó vẫn là điểm so sánh Liquid tốt hơn cho việc dùng planner thực tế. Nó khớp với Sonnet ở 40% số trường hợp và có 23 lần khớp tên công cụ lý tưởng. Các checkpoint thô siêu nhỏ không đạt tới mức đó.

Qwen 3.5 0.8B là baseline siêu nhỏ sắc bén hơn. Dù có chưa tới một tỷ tham số, nó vẫn giữ kỷ luật công cụ hợp lệ cao hơn và mức khớp Sonnet tốt hơn hẳn so với bất kỳ lượt chạy LFM thô siêu nhỏ nào. Điều đó không khiến các LFM siêu nhỏ trở nên nhàm chán. Nó cho thấy quy mô thô ở mức 230M hay 350M là chưa đủ cho việc lập kế hoạch trình duyệt nếu không có post-training chuyên biệt cho tác vụ.

## Điều này có ý nghĩa gì

Không nên đọc các lượt chạy này như "LFM tệ về công cụ". Chúng gần hơn với một phép chẩn đoán trước fine-tuning. Benchmark của WebBrain đặt một câu hỏi lập kế hoạch lượt đầu rất cụ thể: cho trạng thái trình duyệt, chỉ dẫn của người dùng và 41 công cụ khả dụng, hãy chọn công cụ đầu tiên cùng các tham số. Không ai kỳ vọng các mô hình thô siêu nhỏ có sẵn chính sách đó.

Những gì chúng cho thấy vẫn đáng khích lệ theo một cách hẹp hơn:

- Đường dẫn phục vụ cục bộ hoạt động trơn tru với runner tương thích OpenAI của WebBrain.
- Mô hình 230M học rất chắc hành vi "phát ra lời gọi công cụ", dù nó lạm dụng việc kiểm tra trang.
- Mô hình 350M có vốn hành động rộng hơn và khớp Sonnet tốt hơn, nhưng cần kiểm soát schema.
- Cả hai lượt chạy đều đủ nhỏ để các thử nghiệm fine-tuning phải rẻ và nhanh.

Với WebBrain, thử nghiệm thú vị tiếp theo không phải là tiếp tục benchmark các checkpoint thô này nguyên trạng. Mà là tinh chỉnh chúng trên các trace planner trình duyệt và chạy lại đúng harness đóng băng đó. Nếu một mô hình 230M hay 350M có thể được huấn luyện để thoát khỏi giá trị mặc định `get_accessibility_tree` và tuân thủ schema một cách đáng tin cậy, nó sẽ trở thành một ứng viên planner trên thiết bị thú vị hơn nhiều.

Kết luận: các LFM thô siêu nhỏ chưa phải planner trình duyệt sẵn sàng. Điều đó không sao cả. Chúng là kiểu mô hình mà bạn fine-tuning thành planner, và lượt chạy này cho chúng ta một bức ảnh "trước" gọn gàng. Mô hình [LFM2.5-230M](https://www.liquid.ai/blog/lfm2-5-230m) mới của Liquid củng cố luận điểm đó: nếu một mô hình 230M có thể đạt hiệu suất ngang checkpoint 350M trong khi nhỏ hơn khoảng 33%, nó nên trở thành mục tiêu LFM siêu nhỏ mặc định cho các thử nghiệm fine-tuning. Tuy nhiên, nếu dùng mô hình thô siêu nhỏ mà không fine-tuning, Qwen 3.5 0.8B vẫn là chuẩn mực de facto cần vượt qua.

Thẻ: #LFM25 #LiquidAI #TinyLanguageModels #ToolCalling #BrowserAgent #WebBrain

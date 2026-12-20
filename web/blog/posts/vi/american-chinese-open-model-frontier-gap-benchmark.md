---
title: >
  Hai khoảng cách AI đang thu hẹp: trọng số mở của Mỹ và các mô hình frontier của Trung Quốc
slug: american-chinese-open-model-frontier-gap-benchmark
sortOrder: -130
date: 2026-08-02
readTime: 22 min read
description: >
  Thử nghiệm planner WebBrain có xếp hạng đồng thuận và nhận thức về chi phí trên mười ba mô hình OpenRouter từ OpenAI, Anthropic, Google, xAI, Poolside, MiniMax, Z.ai, DeepSeek, Thinking Machines, Qwen, Moonshot và Tencent.
excerpt: >
  DeepSeek V4 Flash và Tencent HY3 dẫn đầu đồng thuận hành động đầu tiên không tham chiếu của chúng tôi, trong khi Gemini 3.6 Flash đạt 100/100 lượt gọi hợp lệ và Poolside Laguna XS trở thành một ứng viên trọng số mở Mỹ cực kỳ rẻ. Bản graft Vision NVFP4 đã phát hành của GLM-5.2 thay đổi câu chuyện về phương thức của nó, và Qwen 3.6 27B vẫn là lựa chọn RTX 5090 thực tế của chúng tôi.
titleTag: >
  Kiểm chuẩn trọng số mở và mô hình frontier Mỹ–Trung - Blog WebBrain
ogTitle: >
  Hai khoảng cách AI đang thu hẹp: kiểm chuẩn planner mười ba mô hình của chúng tôi
ogDescription: >
  Mười ba mô hình OpenRouter, 1,300 lượt gọi có thể so sánh, không trọng tài mô hình tham chiếu: chất lượng đồng thuận, độ trễ, phương thức, kiến trúc, số tham số và chi phí kiểm thử thực tế.
twitterTitle: >
  Thử nghiệm planner mười ba mô hình: hai khoảng cách AI đang thu hẹp
twitterDescription: >
  DeepSeek và HY3 dẫn đầu đồng thuận; Gemini vận hành hoàn hảo; Laguna XS củng cố trọng số mở của Mỹ; Qwen 27B vẫn là lựa chọn RTX 5090.
keywords:
  - WebBrain
  - OpenRouter
  - open-weight AI
  - American AI
  - Chinese AI
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
  - MiniMax M3
  - Claude Sonnet 5
  - GPT-5.6
  - Qwen 3.6 27B
  - Gemini 3.6 Flash
  - Grok 4.5
  - Poolside Laguna XS
  - browser agent
  - tool calling
tags:
  - DeepSeek V4
  - Tencent HY3
  - GLM-5.2
  - Kimi K3
lede: >
  **Hai khoảng cách đang thu hẹp cùng lúc.** Các bản phát hành trọng số mở của Mỹ từ Thinking Machines và Poolside cuối cùng cũng khiến cuộc thảo luận về mô hình rẻ, có thể tự host, bớt phiến diện hơn. Ở tầng frontier, các phòng thí nghiệm Trung Quốc đang đưa những mô hình như Kimi K3 và GLM-5.2 đến rất gần vùng vận hành mà Claude, Gemini, Grok và GPT đang chiếm giữ. Chúng tôi đã kiểm thử mười ba route OpenRouter trên cùng một payload WebBrain browser-planner gồm 100 trường hợp, rồi xếp hạng chúng mà không coi Sonnet 5—hay bất kỳ mô hình đơn lẻ nào khác—là trọng tài. Kết quả thật đáng khích lệ, phức tạp và hữu ích hơn nhiều so với một bảng xếp hạng chỉ có một con số: các planner văn bản giá rẻ của Trung Quốc dẫn đầu đồng thuận hành động đầu tiên, Gemini 3.6 Flash cực kỳ sạch, Poolside Laguna XS với tham số active nhỏ là một kết quả giá trị thực sự của Mỹ, Kimi K3 gần bằng độ tin cậy phân phối của Sonnet 5, và Qwen 3.6 27B vẫn là mô hình chúng tôi sẽ đưa vào một workstation RTX 5090 đơn lẻ.
---

## Phiên bản tóm tắt

Chúng tôi đã gửi **1,300 yêu cầu có thể so sánh**—100 yêu cầu cho mỗi mô hình—qua cùng một payload planner Chrome của WebBrain. Toàn bộ mười ba bộ kết quả hoàn tất mà không có lỗi API cuối cùng nào. Thay vì đo “mức độ phù hợp với Claude Sonnet 5”, chúng tôi so sánh hành động đầu tiên được chuẩn hóa của mỗi mô hình với mười hai mô hình còn lại trong từng trường hợp.

Các phát hiện chính:

- **DeepSeek V4 Flash 0731 xếp thứ nhất theo đồng thuận ngang hàng về hành động chính xác**, tiếp theo là Tencent HY3. Cả hai đều là planner chỉ-văn-bản cực kỳ rẻ trên các route mà chúng tôi kiểm thử, vì vậy đây không phải một bảng xếp hạng browser-agent đầy đủ.
- **Claude Sonnet 5 vẫn là dispatcher sạch nhất** theo các phép đo harness đơn giản hơn: 98 hành động hợp lệ về schema và 47 lựa chọn tên công cụ lý tưởng, cả hai đều tốt nhất trong nhóm. Nó cũng tốn $7.22 cho replay này vì không có lần đọc prompt-cache nào được báo cáo.
- **Gemini 3.6 Flash là bất ngờ về mặt vận hành.** Nó đưa ra 100 lượt gọi hợp lệ về schema, xếp thứ tư về đồng thuận ngang hàng chính xác, và giữ median 1.96 giây trong khi chấp nhận văn bản, hình ảnh, video, âm thanh và tệp.
- **Poolside Laguna XS 2.1 là bất ngờ về trọng số mở của Mỹ.** Mô hình văn bản 33B/3B-active xếp thứ bảy, phản hồi với median 1.15 giây và tốn $0.073 cho replay. Độ chính xác tham số vẫn cần cải thiện, nhưng đây không còn là một dòng chỉ để gây chú ý.
- **Kimi K3 vẫn là bằng chứng mạnh nhất cho thấy khoảng cách frontier của Trung Quốc đang thu hẹp.** Nó tạo ra 97 lượt gọi hợp lệ và 44 lựa chọn công cụ lý tưởng, gần với 98 và 47 của Sonnet, đồng thời đồng ý với họ công cụ của Sonnet trong 86 trường hợp. Nó chậm ở đây, và giá niêm yết trên OpenRouter mà chúng tôi kiểm thử không hề rẻ.
- **MiniMax M3 vẫn là generalist giá trị kiểu-Claude cân bằng tốt nhất của chúng tôi**, mặc dù nó không phải mô hình gần Sonnet nhất trong phép đo hành động đầu tiên hẹp này. Nó kết hợp ngữ cảnh 1M, đầu vào hình ảnh và video, MoE 23B-active, độ trễ median 2.85 giây và chi phí replay $0.504.
- **GPT-5.6 cần một kiểm thử hai lượt, không phải sự bác bỏ.** Luna và đặc biệt Terra thường chọn `get_accessibility_tree`, một bước quan sát thận trọng mà harness chỉ tính hành động đầu tiên này phạt. Trải nghiệm thực tế của chúng tôi với GPT-5.6 bên ngoài harness này khá mạnh; chỉ cần xóa các dòng tree vẫn sẽ tạo ra thiên lệch lựa chọn.
- **Qwen 3.6 27B vẫn là lựa chọn single-RTX-5090 của chúng tôi.** Nó là mô hình dense 27B duy nhất trong nhóm này, có thể lượng tử hóa thực tế vào GPU tiêu dùng 32GB, hỗ trợ vision và video, và tránh chi phí API theo token. Dòng OpenRouter hiện tại của nó có những vấn đề về schema, vì vậy triển khai cục bộ vẫn được lợi từ việc xác thực tham số.

Những kết luận đó phụ thuộc vào cách triển khai. Một planner chỉ-văn-bản, một agent đám mây đa phương thức và một agent riêng tư một GPU là những sản phẩm khác nhau. Một thứ hạng toàn cầu che giấu nhiều hơn là tiết lộ.

## Mười ba mô hình thực chất là gì

“Open source” thường được dùng một cách lỏng lẻo trong các thảo luận về mô hình. Chúng tôi dùng **open-weight** cho các checkpoint có thể tải xuống và tách riêng các mô hình đóng được lưu trữ. Số tham số dưới đây lấy từ model card của các phòng thí nghiệm khi được công bố; một dấu gạch ngang nghĩa là nhà phát triển chưa công bố số đáng tin cậy cho chính xác mô hình đó.

| Model | Lab / access | Architecture | Total / active parameters | Inputs on the tested route |
| --- | --- | --- | ---: | --- |
| [GPT-5.6 Luna Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, Mỹ, đóng | Không công bố | — / — | Văn bản, hình ảnh, tệp |
| [MiniMax M3](https://huggingface.co/MiniMaxAI/MiniMax-M3) | MiniMax, Trung Quốc, open-weight | Sparse-attention MoE | 428B / ~23B | Văn bản, hình ảnh, video |
| [Claude Sonnet 5](https://www.anthropic.com/news/claude-sonnet-5) | Anthropic, Mỹ, đóng | Không công bố | — / — | Văn bản, hình ảnh, tệp |
| [Gemini 3.6 Flash](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) | Google, Mỹ, đóng | Không công bố | — / — | Văn bản, hình ảnh, video, âm thanh, tệp |
| [Grok 4.5](https://x.ai/news/grok-4-5) | xAI, Mỹ, đóng | Không công bố | — / — | Văn bản, hình ảnh, tệp |
| [Poolside Laguna XS 2.1](https://huggingface.co/poolside/Laguna-XS-2.1) | Poolside, Mỹ, open-weight | Mixed-attention MoE | 33B / 3B | **Chỉ văn bản** |
| [GLM-5.2](https://huggingface.co/zai-org/GLM-5.2) | Z.ai, Trung Quốc, open-weight | MoE + MLA + DSA | 744B / 40B | **Chỉ văn bản trên route được kiểm thử** |
| [DeepSeek V4 Flash](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) | DeepSeek, Trung Quốc, open-weight | MoE | 284B / 13B | **Chỉ văn bản** |
| [Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/) | Thinking Machines, Mỹ, preview lưu trữ; trọng số chưa phát hành | MoE | 276B / 12B | Văn bản, hình ảnh, âm thanh |
| [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) | Alibaba Qwen, Trung Quốc, open-weight | **Dense** | 27B / 27B | Văn bản, hình ảnh, video |
| [Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) | Moonshot AI, Trung Quốc, open-weight | MoE | 2.8T / 104B | Văn bản và hình ảnh trên route này; checkpoint chính thức là đa phương thức |
| [GPT-5.6 Terra Pro](https://developers.openai.com/api/docs/guides/latest-model) | OpenAI, Mỹ, đóng | Không công bố | — / — | Văn bản, hình ảnh, tệp |
| [Tencent HY3](https://huggingface.co/tencent/Hy3) | Tencent, Trung Quốc, open-weight | MoE | 295B + 3.8B MTP / 21B | **Chỉ văn bản** |

Bảng tham số giải thích vì sao “nhỏ” có thể gây hiểu lầm. Laguna XS chỉ kích hoạt 3B tham số từ một checkpoint 33B. Inkling Small là một MoE tổng 276B dù chỉ kích hoạt 12B tham số. DeepSeek kích hoạt 13B trong 284B, HY3 kích hoạt 21B trong 295B, và MiniMax M3 kích hoạt khoảng 23B trong 428B. Kimi K3 thuộc một lớp hạ tầng khác với 2.8 nghìn tỷ tham số tổng và 104B active. Qwen là ngoại lệ theo hướng ngược lại: toàn bộ 27B tham số dense đều tham gia, nhưng mô hình đầy đủ đủ gọn để việc suy luận cục bộ trên một máy là khả thi sau khi lượng tử hóa.

Nó cũng cho thấy vì sao DeepSeek và HY3 không thể đơn giản được tuyên bố là hai mô hình browser tốt nhất. Các route được kiểm thử của chúng nhận trạng thái trang dạng văn bản và tool schema nhưng không thể xem một ảnh chụp màn hình. Laguna XS cũng chỉ văn bản. Route OpenRouter được kiểm thử của GLM-5.2 chỉ văn bản, mặc dù một checkpoint Vision NVFP4 đã phát hành thay đổi câu chuyện triển khai rộng hơn của nó. Gemini, Grok, MiniMax, Sonnet, Inkling, Qwen, Kimi và các route GPT-5.6 có bề mặt đầu vào rộng hơn. **Benchmark này đã không gửi hình ảnh, video, âm thanh hay tệp tới bất kỳ mô hình nào**, nên tính đa phương thức là bối cảnh sản phẩm chứ không phải một lợi thế được chấm điểm.

## Chúng tôi đã chạy gì

Đây là bộ suite planner **full-tier**, không đóng băng, ở trạng thái của nó tại commit `7182c21f`: 100 trường hợp hành động đầu tiên trên Chrome cho mỗi mô hình, 48 công cụ Act khả dụng, các lượt gọi công cụ có cấu trúc gốc, và không có body yêu cầu nào được lưu. [Bản kiểm toán lại Ling 3.1 ngày 6 tháng 10](/blog/ling31-flash-vs-deepseek-hy3-glm52-laguna-xs) đã sửa số lượng công cụ 41 trước đó; nguồn được ghim xuất 48 công cụ cho các trường hợp chế độ Act này.

```text
cases per model:       100
models:                13
successful requests:   1,300
API errors:            0
retries:               0
concurrency:            3
max output:             4,096 tokens
Act temperature:        0.15
Ask temperature:        0.30
reasoning override:     none
API surface:            OpenRouter Chat Completions
code checkout tested:   7182c21f
```

Commit rất quan trọng. Chúng tôi đã chạy mười mô hình gốc trên commit `7182c21f`, sau đó fast-forward repository từ `origin/main`. Khi thêm Laguna XS, Grok và Gemini, chúng tôi phát hiện nguồn prompt/công cụ Chrome đã thay đổi. Do đó chúng tôi chạy lại ba mô hình đó trong một worktree `7182c21f` tách rời và chỉ sử dụng các thư mục kết quả `-7182` đó trong phép so sánh mười ba mô hình. Các tệp thô lưu giữ metadata của lần chạy; chúng tôi không trộn các mẫu sau khi pull vào bảng xếp hạng.

“Non-frozen” cũng quan trọng. Các bài viết WebBrain trước đây sử dụng baseline đóng băng từ tháng 5 năm 2026 và thường báo cáo mức độ phù hợp với một tham chiếu Sonnet đã lưu. Lần chạy này dùng một code checkout được ghim thay vì snapshot đóng băng trong quá khứ đó. Nó phù hợp để so sánh mười ba lần chạy cùng payload này với nhau, không phải để ghép tỷ lệ của chúng vào các bảng đóng băng cũ hơn.

Cuối cùng, đây là một kiểm thử hành động đầu tiên. Nó hỏi liệu một mô hình có phân phối đúng công cụ mở đầu và các tham số hay không. Nó không cho phép mô hình duyệt trong hai mươi lượt, phục hồi từ một bước quan sát thận trọng, diễn giải một ảnh chụp màn hình, thực thi mã, hay sửa đổi kế hoạch sau khi thấy kết quả công cụ. Đây không phải những chú thích; chúng ảnh hưởng đáng kể đến GPT-5.6, các mô hình đa phương thức và các chuyên gia agent tầm nhìn dài hạn.

## Xếp hạng đồng thuận, không phải xếp hạng theo Sonnet

Với mỗi trường hợp, chúng tôi so sánh một mô hình với từng mô hình khác trong mười hai mô hình còn lại. Điểm chính là tỷ lệ của **1,200 phép so sánh từng cặp** đó mà cả hai mô hình đều chọn cùng một hành động đầy đủ được chuẩn hóa: tên công cụ cộng với các tham số đã chuẩn hóa. Điểm phụ chỉ so sánh tên công cụ.

Đây là đồng thuận leave-one-out. Sonnet đóng góp một phiếu ngang hàng khi một mô hình khác được chấm, giống như mọi mô hình khác, và không thể tự chấm chính nó. Không mô hình nào được đặc quyền làm tham chiếu.

| Rank | Model | Exact-action consensus | Tool-name consensus | Schema-valid / emitted | Ideal tool | Exact ideal | Median | p95 | Replay cost |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | **DeepSeek V4 Flash 0731** | **51.8%** | 79.8% | 90 / 90 | 39 | 18 | 1.56s | 5.24s | **$0.050** |
| 2 | **Tencent HY3** | **48.3%** | 78.3% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| 3 | Claude Sonnet 5 | 44.0% | 74.6% | 98 / 98 | **47** | 17 | 4.06s | 8.28s | $7.222 |
| 4 | **Gemini 3.6 Flash** | **43.5%** | 74.7% | **100 / 100** | 36 | 14 | 1.96s | 3.71s | $1.209 |
| 5 | **GLM-5.2** | **43.3%** | 76.3% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| 6 | MiniMax M3 | 41.6% | 74.8% | 86 / 89 | 33 | 17 | 2.85s | 7.34s | $0.504 |
| 7 | **Poolside Laguna XS 2.1** | **41.3%** | 73.5% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.073 |
| 8 | Kimi K3 | 41.0% | 78.4% | 97 / 97 | 44 | 18 | 7.54s | 26.15s | $1.563 |
| 9 | Qwen 3.6 27B | 38.1% | 74.3% | 83 / 92 | 36 | 17 | 2.23s | 19.36s | $0.670 |
| 10 | xAI Grok 4.5 | 34.8% | **79.7%** | 94 / 94 | 36 | 17 | 2.61s | 4.85s | $2.274 |
| 11 | Inkling Small | 34.8% | 74.2% | 84 / 84 | 32 | 15 | **1.05s** | **2.06s** | $0.243 |
| 12 | GPT-5.6 Luna Pro | 13.5% | 75.2% | 89 / 89 | 32 | 3 | 5.12s | 7.96s | $0.228 |
| 13 | GPT-5.6 Terra Pro | 8.6% | 58.8% | 94 / 94 | 12 | 2 | 4.91s | 7.69s | $2.238 |

Đồng thuận không phải ground truth. Mười hai mô hình có thể chia sẻ cùng một thói quen yếu, và một mô hình thực sự tốt hơn có thể bất đồng vì một lý do chính đáng. Đó là lý do bảng vẫn giữ các cột công cụ lý tưởng và lý tưởng chính xác mang tính xác định của harness. Tuy vậy, đồng thuận là câu trả lời tốt hơn nhiều cho câu hỏi “các mô hình collectively nghĩ gì?” so với việc âm thầm biến Sonnet 5 thành bản hiến pháp.

Tín hiệu đồng thuận không phải nhiễu. Cả mười ba mô hình đã chọn cùng một họ công cụ trong **30 trên 100 trường hợp**. Ít nhất mười trên mười ba đồng ý trong 73 trường hợp. Chỉ một trường hợp có họ công cụ dẫn đầu được hỗ trợ bởi năm mô hình trở xuống, và không trường hợp nào hòa về đa số tương đối. Trung bình plurality là 10.89 mô hình trên mười ba.

Một số thỏa thuận theo cặp về họ công cụ đặc biệt mạnh:

| Pair | Same tool family |
| --- | ---: |
| GLM-5.2 ↔ DeepSeek V4 Flash | 87% |
| Claude Sonnet 5 ↔ Kimi K3 | 86% |
| DeepSeek V4 Flash ↔ Grok 4.5 | 86% |
| Kimi K3 ↔ Tencent HY3 | 85% |
| DeepSeek V4 Flash ↔ Tencent HY3 | 84% |

Đó là kết quả frontier cốt lõi. Kimi K3 và Sonnet 5 độc lập chọn cùng công cụ đầu tiên trong 86 trên 100 prompt. Grok và DeepSeek cũng chọn cùng họ công cụ 86 lần, mặc dù các hành động chính xác được chuẩn hóa của họ chỉ khớp 47 lần. Đồng thuận họ công cụ và độ chính xác tham số là hai năng lực khác nhau.

## DeepSeek và HY3 dẫn đầu; Gemini thay đổi nhóm giữa

DeepSeek V4 Flash là bất ngờ chi phí–hiệu năng sạch nhất. Nó dẫn đầu đồng thuận hành động chính xác, đưa ra 90 lượt gọi hợp lệ, khớp 39 tên công cụ lý tưởng và hoàn tất với median 1.56 giây. Toàn bộ replay 100 lượt gọi có giá năm xu. Giá trị tối đa 39.63 giây của nó là một outlier đuôi đơn lẻ; p95 vẫn ở mức 5.24 giây.

HY3 là kết quả ổn định hơn ở vị trí thứ hai. Nó kém DeepSeek 3.5 điểm đồng thuận, chọn 41 công cụ lý tưởng và không có đầu ra không hợp lệ về schema. Với $0.246 cho replay, nó vẫn đủ rẻ để đặt sau các cơ chế retry hoặc một verifier.

Sonnet tăng lên thứ ba khi ba mô hình ngang hàng mới tham gia pool đồng thuận. Nó vẫn sở hữu dòng phân phối đơn giản mạnh nhất: 98 lượt gọi hợp lệ và 47 lựa chọn công cụ lý tưởng. Gemini 3.6 Flash xếp ngay sau ở vị trí thứ tư với tỷ lệ lượt gọi 100/100 duy nhất trong nhóm, median 1.96 giây và p95 3.71 giây.

GLM-5.2 di chuyển lên thứ năm theo đồng thuận chính xác nhưng giữ số exact-ideal tốt nhất của nhóm ở mức 20. Nó nhanh với median 1.73 giây và có p95 4.44 giây chặt chẽ. Ba lượt gọi thất bại xác thực schema vì bộ lọc accessibility chứa một dấu ngoặc kép lạc—`visible"`—đây là một lỗi sinh nhỏ nhưng có hậu quả sản xuất lớn nếu caller không xác thực tham số.

DeepSeek và HY3 chia sẻ điểm yếu quan trọng: **các route được kiểm thử của chúng chỉ là văn bản**. Chúng có thể lập kế hoạch trên URL, accessibility tree, văn bản trang được trích xuất và trạng thái công cụ trước đó, nhưng không thể đóng vai trò là mô hình duy nhất của WebBrain khi một ứng dụng canvas, một biểu đồ, một accessibility tree hỏng hay một ảnh chụp màn hình chứa thông tin quyết định. Gemini thì có. Route được kiểm thử của GLM thì không, nhưng checkpoint Vision NVFP4 riêng của nó làm cho giới hạn đó ít mang tính cấu trúc hơn vẻ ban đầu.

## Gemini 3.6 Flash và Grok 4.5

[Trang mô hình của Google](https://ai.google.dev/gemini-api/docs/models/gemini-3.6-flash) mô tả Gemini 3.6 Flash là một mô hình production với cửa sổ đầu vào 1,048,576 token, đầu vào văn bản/hình ảnh/video/âm thanh/PDF, function calling, đầu ra có cấu trúc, thinking và computer use ở dạng preview. Mẫu OpenRouter của chúng tôi xác thực phía phân phối một cách sạch sẽ khác thường: 100 lượt gọi được đưa ra, 100 lượt gọi hợp lệ về schema, 36 lựa chọn công cụ lý tưởng, 14 lý tưởng chính xác và không có lỗi API.

Gemini vẫn chọn `get_accessibility_tree` đầu tiên trong 59 trường hợp. Trong 41 trường hợp hành động trực tiếp của nó, nó đã chọn công cụ lý tưởng 36 lần—87.8%. Bốn mươi sáu trong số 59 lượt gọi quan sát của nó khớp với plurality ngang hàng. Hồ sơ đó trông ít giống một router yếu hơn là một mô hình nhanh mà chính sách mặc định ưu tiên làm mới trạng thái trước khi hành động. Một đánh giá hai lượt có thể cải thiện đáng kể chất lượng biểu kiến của nó, giống như chúng tôi kỳ vọng với GPT-5.6.

[Grok 4.5](https://x.ai/news/grok-4-5) thì khác. Nó xếp thứ mười về đồng thuận chính xác nhưng thứ hai về đồng thuận tên công cụ ở mức 79.7%. Nó thường đồng ý về **loại hành động** cần thực hiện, rồi khác nhau ở các tham số. Route tạo ra 94 lượt gọi hợp lệ, 36 tên công cụ lý tưởng, 17 lý tưởng chính xác, median 2.61 giây và chi phí replay $2.274. Bốn mươi lăm trong số 49 lượt gọi accessibility-tree của nó khớp với plurality ngang hàng. Nó là một planner frontier mạch lạc và nhanh, nhưng điểm tham số hành động đầu tiên này không hỗ trợ việc đặt nó gần đỉnh.

## Kimi K3 là kết quả về khoảng cách frontier

[Kimi K3](https://huggingface.co/moonshotai/Kimi-K3) khổng lồ: 2.8T tham số tổng, 104B active, 93 lớp và kiến trúc ngữ cảnh 1M. Route hoàn thành 97 trên 100 trường hợp với các lượt gọi công cụ hợp lệ, chọn công cụ lý tưởng 44 lần và đồng ý với họ công cụ của Sonnet trong 86 trường hợp.

Sonnet vẫn dẫn đầu về các chỉ số phân phối cơ bản—98 lượt gọi hợp lệ và 47 công cụ lý tưởng—và nhanh hơn hơn ba giây ở median trong mẫu này. Median 7.54 giây và p95 26.15 giây của Kimi là chậm nhất trong nhóm. Nhưng khoảng cách chất lượng không còn mang tính giai cấp. Trong tác vụ này, Kimi trông giống một ngang hàng multimodal frontier với hồ sơ serving kém hơn, không phải một tầng mô hình riêng biệt.

Chi phí cần diễn đạt cẩn thận. **Chi phí replay quan sát được** của Kimi là $1.563 so với $7.222 của Sonnet, nhưng điều đó không có nghĩa Kimi có giá niêm yết thấp hơn. Tại thời điểm kiểm thử, OpenRouter niêm yết Kimi ở mức $3/$15 cho mỗi triệu token đầu vào/đầu ra, trong khi Sonnet 5 có giá giới thiệu $2/$10. Lần chạy của Kimi báo cáo 91% token prompt là cache reads; Sonnet không báo cáo gì. Hóa đơn khối lượng công việc nghiêng về Kimi vì route cache đầu vào tool-schema lặp lại, không phải vì giá token niêm yết của nó thấp hơn.

Sự phân biệt đó chính xác là lý do chúng tôi bao gồm cả giá và chi phí quan sát được.

## MiniMax M3: vẫn là generalist giá trị kiểu-Claude cân bằng tốt nhất

Góc nhìn sản phẩm chủ quan của chúng tôi vẫn ủng hộ MiniMax M3 như **generalist giá trị kiểu-Claude** hấp dẫn nhất trong bộ này. Điều đó không giống với việc tuyên bố nó thắng bảng này.

Dữ liệu hành động đầu tiên được đo không biến M3 thành mô hình gần Sonnet 5 nhất. Họ chọn cùng họ công cụ trong 69 trường hợp và cùng hành động được chuẩn hóa trong 49. Kimi, GLM, HY3 và DeepSeek đều có mức đồng thuận họ công cụ với Sonnet cao hơn trong lần chạy này.

Trường hợp của M3 rộng hơn:

- 428B tham số tổng nhưng chỉ khoảng 23B active mỗi token;
- đầu vào văn bản, hình ảnh và video trên route được kiểm thử;
- khoảng một triệu token ngữ cảnh;
- độ trễ median 2.85 giây;
- 89 lượt gọi được đưa ra, 86 hợp lệ về schema;
- chi phí replay quan sát được $0.504.

Ba lỗi schema ngăn một khuyến nghị không điều kiện: một enum `extract_data` không hợp lệ, các option `clarify` có giá trị là object trong khi chuỗi được yêu cầu, và một key `press_keys` không hợp lệ. Những lỗi đó có thể sửa bằng xác thực và retry. Quan trọng hơn, M3 mang lại bề mặt năng lực rộng hơn nhiều so với các dẫn đầu chỉ-văn-bản trong khi chi phí khoảng một phần ba replay quan sát được của Kimi và trả về phản hồi median nhanh gấp 2.6 lần.

Vì vậy cách diễn đạt dựa trên bằng chứng là: **M3 không phải người thắng đồng thuận và không phải mô hình gần Sonnet nhất về hành động đầu tiên, nhưng nó vẫn là sự cân bằng tổng thể tốt nhất của chúng tôi giữa hành vi agent kiểu-Claude, tính đa phương thức, độ trễ, ngữ cảnh và chi phí lưu trữ.** Các trajectory dài hơn, chất lượng văn xuôi, công việc thị giác và hành vi phục hồi đòi hỏi một benchmark khác.

## GPT-5.6 đang thận trọng, không đơn thuần là thất bại

Thứ hạng thô đặt GPT-5.6 Luna và Terra ở đáy. Đó không phải cảm giác của chúng khi được dùng rộng hơn. Trong công việc hằng ngày thực tế của chính chúng tôi, GPT-5.6 hoạt động rất tốt—thường là cực kỳ tốt—khi nó có thể kiểm tra trạng thái, nhận kết quả công cụ và tiếp tục một trajectory. Quan sát đó là giai thoại chứ không phải điểm benchmark, nhưng nó là bối cảnh quan trọng để diễn giải một harness dừng lại chính xác ở yêu cầu đầu tiên của mô hình về việc có thêm trạng thái.

| GPT-5.6 route | `get_accessibility_tree` first | Direct-action cases | Ideal tool among direct actions | Exact ideal among direct actions |
| --- | ---: | ---: | ---: | ---: |
| Luna Pro | 54 | 46 | 32 / 46 (69.6%) | 3 / 46 (6.5%) |
| Terra Pro | 80 | 20 | 12 / 20 (60.0%) | 2 / 20 (10.0%) |

Hành động đầu tiên lý tưởng của bộ suite không bao giờ là `get_accessibility_tree`; nó kỳ vọng mô hình hành động từ trạng thái đã có trong prompt. GPT-5.6 thường vẫn yêu cầu một snapshot accessibility mới. Các mô hình khác cũng thường đồng ý: bước quan sát của Luna khớp plurality ngang hàng trong 43 trên 54 lượt gọi tree của nó. Terra khớp trong 46 trên 80. Gemini khớp trong 46 trên 59, và Grok khớp trong 45 trên 49. Sự thận trọng tree-first không chỉ có ở OpenAI; thiết kế kiểm thử này thưởng một cách có hệ thống cho các mô hình hành động ngay lập tức.

Các con số có cải thiện nếu chúng ta loại bỏ những dòng đó? Về mặt cơ học, có: tỷ lệ công cụ lý tưởng của Luna trở thành 69.6% trong 46 trường hợp mà nó chọn hành động trực tiếp, và của Terra trở thành 60% trong 20. Nhưng đó là **lựa chọn các trường hợp sau khi đã thấy câu trả lời của mô hình**. Nó thưởng cho độ phủ thấp và không cho thấy hai mô hình đó sẽ làm gì sau khi nhận được tree.

Follow-up đúng là một đánh giá hai lượt khoan dung với quan sát:

1. chấp nhận `get_accessibility_tree` như một bước đọc tạm thời;
2. trả về một kết quả tree xác định hoặc thực;
3. chấm điểm hành động tiếp theo, tổng độ trễ, tổng token, và liệu quan sát bổ sung có thay đổi quyết định hay không.

Cũng có một sự không khớp API đáng tiết lộ. [Hướng dẫn reasoning của OpenAI](https://developers.openai.com/api/docs/guides/reasoning) nói rằng các mô hình reasoning đạt trí tuệ và hiệu năng tốt hơn qua Responses API so với Chat Completions, và khuyến nghị truyền các reasoning item qua các function call. Chúng tôi đã kiểm thử các route `openai/gpt-5.6-luna-pro` và `openai/gpt-5.6-terra-pro` tương thích OpenRouter Chat Completions, không dùng override reasoning-effort rõ ràng và dừng ở hành động đầu tiên. Thứ hạng thấp là có thật cho **slot này**; nó không phải bằng chứng rằng GPT-5.6 hoạt động kém trong một agent hoàn chỉnh hay trong stack trực tiếp của OpenAI. Trải nghiệm thực tế của chúng tôi chỉ theo hướng ngược lại.

Luna tuy vậy rất thú vị. OpenAI định vị tầng Luna cho công việc hiệu quả khối lượng lớn, và route OpenRouter của nó chỉ tốn $0.228 cho toàn bộ 100 lượt gọi. Nếu kiểm thử hai lượt chuyển những quan sát thận trọng đó thành hành động tốt, Luna có thể trở thành một trong những planner lưu trữ tiết kiệm nhất trong bộ.

## Độ tin cậy: phân phối API hoàn hảo không phải phân phối công cụ hoàn hảo

Cả mười ba bộ kết quả có thể so sánh đã hoàn thành mọi yêu cầu HTTP mà không có lỗi API cuối cùng. Điều đó sạch sẽ khác thường. Phân phối ở cấp công cụ ít đồng đều hơn.

| Model | No tool emitted | Schema-invalid calls | Main defect |
| --- | ---: | ---: | --- |
| Gemini 3.6 Flash | 0 | 0 | — |
| Claude Sonnet 5 | 2 | 0 | — |
| Kimi K3 | 3 | 0 | — |
| GPT-5.6 Terra Pro | 6 | 0 | — |
| xAI Grok 4.5 | 6 | 0 | — |
| Qwen 3.6 27B | 8 | **9** | Chủ yếu là accessibility `filter` bị đặt trong ngoặc kép hoặc sai định dạng; một key không hợp lệ |
| DeepSeek V4 Flash | 10 | 0 | — |
| Tencent HY3 | 10 | 0 | — |
| GPT-5.6 Luna Pro | 11 | 0 | — |
| MiniMax M3 | 11 | 3 | Các giá trị enum/options/key không hợp lệ |
| GLM-5.2 | 11 | 3 | Dấu ngoặc kép lạc trong accessibility filter |
| Poolside Laguna XS 2.1 | 11 | 1 | Key `press_keys` không hợp lệ |
| Inkling Small | 16 | 0 | — |

“No tool” không phải lỗi API. Nó có nghĩa mô hình trả lời bằng văn xuôi hoặc dừng mà không phân phối một hành động có cấu trúc. Tùy vào prompt, điều đó có thể là hành vi ranh giới hợp lý. Một hành động không hợp lệ về schema thì khác: ý định có thể hiển nhiên với con người, nhưng một agent nghiêm ngặt không thể thực thi nó một cách an toàn.

Chín lỗi xác thực của Qwen là cảnh báo vận hành lớn nhất trong bộ suite. Phần lớn là các biến thể của accessibility filter `visible` bị đặt trong ngoặc kép, gợi ý rằng một bản sửa chữa gọn phía adapter có thể khôi phục phần lớn dòng đó. Cho đến khi bản sửa chữa đó tồn tại, agent nên xác thực, chỉ chuẩn hóa các giá trị không mơ hồ và retry thay vì truyền các tham số sai định dạng cho trình duyệt.

## Chi phí: giá niêm yết và giá khối lượng công việc kể những câu chuyện khác nhau

Đây là các giá niêm yết OpenRouter hiển thị tại thời điểm kiểm thử, tiếp theo là tổng `usage.cost` thực tế trong các phản hồi được lưu. Giá có thể thay đổi, và định tuyến của nhà cung cấp hoặc chính sách cache có thể thay đổi ngay cả khi slug mô hình không đổi.

| Model | Input / output per 1M tokens | Prompt tokens reported cached | Actual 100-call cost |
| --- | ---: | ---: | ---: |
| DeepSeek V4 Flash 0731 | $0.09 / $0.18 | 96.8% | **$0.050** |
| Poolside Laguna XS 2.1 | $0.06 / $0.12 | 98.6% | **$0.073** |
| GPT-5.6 Luna Pro | $0.10 / $0.60 | 80.0% | $0.228 |
| Inkling Small | $0.50 / $1.20 | 98.3% | $0.243 |
| Tencent HY3 | $0.132 / $0.528 | 32.6% | $0.246 |
| MiniMax M3 | $0.30 / $1.20 | 36.3% | $0.504 |
| GLM-5.2 | $0.42 / $1.32 | 91.0% | $0.545 |
| Qwen 3.6 27B | $0.30 / $2.00 | 87.4% | $0.670 |
| Gemini 3.6 Flash | $1.50 / $7.50 | 75.0% | $1.209 |
| Kimi K3 | $3.00 / $15.00 | 91.0% | $1.563 |
| GPT-5.6 Terra Pro | $1.00 / $6.00 | 80.3% | $2.238 |
| xAI Grok 4.5 | $2.00 / $6.00 | 62.9% | $2.274 |
| Claude Sonnet 5 | $2.00 / $10.00 giá giới thiệu | **0%** | **$7.222** |

Mười ba replay có thể so sánh có giá **tổng cộng $17.065**. Riêng Sonnet chiếm 42.3% hóa đơn đó. DeepSeek mang lại điểm đồng thuận chính xác cao nhất với 0.7% chi phí quan sát được của Sonnet, nhưng tỷ lệ đó phụ thuộc nhiều vào tỷ lệ cache-read 96.8% của DeepSeek và con số 0 của Sonnet.

Các bài học chi phí thực tế hẹp hơn:

- DeepSeek rẻ đáng kinh ngạc cho việc lập kế hoạch văn bản với schema lặp lại trên route này.
- Laguna XS gần như ấn tượng tương tự: replay rẻ thứ hai, median 1.15 giây và một dòng đồng thuận thực sự cạnh tranh.
- Giá niêm yết thấp của HY3 hoạt động ngay cả khi không có lợi ích cache lớn được báo cáo.
- Luna là một route ngân sách đáng tin nếu một luồng quan sát hai lượt xác thực hành vi của nó.
- Gemini kết hợp kết quả lượt gọi hợp lệ 100/100 duy nhất với đa phương thức đầu vào đầy đủ ở chi phí khối lượng công việc giữa bảng.
- M3 chiếm một vị trí giữa hữu ích: rẻ, đa phương thức và nhanh hơn Kimi.
- Grok nhanh và mạch lạc ở cấp họ công cụ, nhưng replay $2.274 của nó không mua được đồng thuận hành động chính xác hàng đầu ở đây.
- Hóa đơn quan sát được của Kimi thấp hơn nhiều so với Sonnet, nhưng giá niêm yết của nó cao hơn dưới chính sách giá giới thiệu tạm thời của Sonnet.
- Qwen cục bộ có chi phí phần cứng và điện, nhưng không có hóa đơn token API theo đồng hồ và không có đường dẫn dữ liệu phía nhà cung cấp.

## GLM-5.2 Vision là một chiến thắng hệ sinh thái thực sự

Route `z-ai/glm-5.2` trên OpenRouter trong kiểm thử này chỉ là văn bản. Nhưng [checkpoint GLM-5.2-Vision-NVFP4 của Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) quan trọng hơn một chú đoán phỏng đoán “vision có thể xuất hiện”. Đó là một artifact vision-language đã phát hành, có thể truy vấn, gắn tháp MoonViT-3d của Kimi-K2.6 vào backbone văn bản đóng băng GLM-5.2 thông qua một projector PatchMerger 49.5M tham số mới được huấn luyện. Model card nói rằng cả backbone GLM 744B-tổng/40B-active lẫn vision tower đều không bị sửa đổi.

Đó là một chiến thắng đáng kể cho hệ sinh thái của GLM. Checkpoint có một ví dụ message đa phương thức OpenAI tiêu chuẩn, ngữ cảnh tối đa 1M, giấy phép MIT và các tệp triển khai SGLang/Baseten sẵn sàng. Nó chứng minh rằng một backbone reasoning văn bản mạnh có thể có được thị giác mà không cần huấn luyện lại toàn bộ mô hình.

Việc triển khai vẫn ở quy mô hạ tầng: khoảng **466GB**, chỉ Blackwell, với 8×B200 cho ngữ cảnh 1M hoặc 4×B200 cho 256K. Nó không phải route OpenRouter mà chúng tôi đã chấm, không phải mô hình single-RTX-5090, và chúng tôi chưa chạy benchmark vision của nó. Do đó nó không nhận điểm số nào trong bảng.

DeepSeek V4 Flash và HY3 mất độ rộng sản phẩm so với GLM ở khía cạnh này: các route được kiểm thử của chúng chỉ là văn bản và chúng tôi không có checkpoint vision đã phát hành tương đương để chỉ ra. Phương pháp của GLM gợi ý rằng một bản graft vision backbone đóng băng tương tự có thể khả thi về mặt kỹ thuật đối với chúng. Đó là một suy luận, không phải năng lực đã phát hành. Cho đến khi một checkpoint và một đánh giá tồn tại, GLM sở hữu lợi thế hệ sinh thái này.

## Trọng số mở của Mỹ đã quay lại cuộc thảo luận

Laguna XS 2.1 làm cho tuyên bố trọng số mở của Mỹ cụ thể hơn nhiều. [Model card của Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) mô tả một MoE 33B-tổng, 3B-active với 40 lớp, 256 expert cộng một shared expert, ngữ cảnh 262K, các bản lượng tử hóa có thể tải xuống và hoạt động cục bộ trên một Mac có 36GB RAM. Trong lần chạy cùng payload của chúng tôi, nó xếp thứ bảy về đồng thuận chính xác, tạo ra 88 lượt gọi hợp lệ về schema, phản hồi với median 1.15 giây và có giá $0.073.

Đó là một dòng hiệu quả đáng chú ý. Nó chỉ là một chuyên gia coding text-to-text, chọn công cụ lý tưởng 31 lần và chỉ đạt năm hành động lý tưởng chính xác. Một tham số `press_keys` không hợp lệ về schema. Vì vậy Laguna XS không phải một mô hình browser phổ quát hay nhà vô địch độ chính xác tham số. Tuy nhiên, nó là mô hình trọng số mở gọn nhẹ đầu tiên của Mỹ trong nhóm này đồng thời cạnh tranh, nhanh, khả thi cục bộ và gần như miễn phí để host.

Inkling Small xếp thứ mười một về đồng thuận chính xác, đưa ra 84 lượt gọi công cụ và không phải nhà vô địch điểm số. Ý nghĩa của nó là một bề mặt năng lực khác: một preview trọng số mở 276B-tổng/12B-active với đầu vào văn bản, hình ảnh và âm thanh, độ trễ median 1.05 giây trên route lưu trữ được kiểm thử và chi phí replay $0.243. Thinking Machines nói rằng họ sẽ phát hành toàn bộ trọng số sau khi kiểm thử hoàn tất.

Nó cũng không đứng một mình. [Kiểm thử Inkling full-size](/blog/thinking-machines-inkling-openrouter-planner-benchmark/) trước đây của chúng tôi đã xác thực đầu vào hình ảnh và âm thanh và tìm thấy một mô hình rộng, rất dễ parse. [Kiểm thử Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) của Poolside cho thấy một mô hình coding Mỹ 118B-A8B cực kỳ rẻ, trong khi [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) sửa phần lớn vấn đề no-tool của S ở 225B-A23B.

Các dòng Laguna S và M.1 cũ đến từ bộ suite đóng băng và không được chèn bằng số vào bảng đồng thuận này. Laguna XS thì khác: chúng tôi chạy lại nó trên payload `7182c21f` chính xác được dùng ở đây, nên vị trí thứ bảy của nó có thể so sánh trực tiếp. Sáu tháng trước, cuộc thảo luận về agent trọng số mở giá rẻ bị thống trị bởi Qwen, MiniMax, Tencent, DeepSeek, StepFun và Z.ai. Thinking Machines và Poolside giờ đây cung cấp cho các nhà phát triển Mỹ những lựa chọn có thể tải xuống đáng tin cậy ở nhiều quy mô và với các đánh đổi phương thức khác nhau.

Khoảng cách đang thu hẹp. Nó **chưa được lấp đầy**. Các mô hình trọng số mở của Trung Quốc giữ hai vị trí đầu và sáu trong top chín, trong khi Kimi cung cấp dòng frontier multimodal trọng số mở mạnh nhất. Nhưng Poolside giờ có một mô hình Mỹ $0.073 nằm giữa MiniMax M3 và Kimi K3 về đồng thuận ngang hàng chính xác. Điều đó sẽ khó tưởng tượng trong thị trường agent giá rẻ chỉ vài thế hệ mô hình trước.

## Các mô hình frontier của Trung Quốc đang lấp một khoảng cách khác

Khoảng cách thứ hai là giữa các phòng thí nghiệm Trung Quốc và các API frontier đóng hàng đầu của Mỹ. Kiểm thử này cung cấp ba loại bằng chứng khác nhau:

1. **Kimi K3 gần bằng độ tin cậy phân phối của Sonnet** và đồng ý với công cụ đầu tiên của nó trong 86% các trường hợp trong khi vẫn là trọng số mở và đa phương thức.
2. **GLM-5.2 dẫn đầu mọi mô hình về số exact-ideal**, xếp thứ năm về đồng thuận ngang hàng, và giờ có một con đường vision đã phát hành đáng tin cậy—mặc dù route OpenRouter được kiểm thử ở đây chỉ là văn bản và có ba lỗi schema.
3. **DeepSeek V4 Flash và HY3 biến sự đồng thuận planner mạnh thành suy luận giá rẻ như hàng hóa**, một lần nữa với giới hạn chỉ-văn-bản.

Đó là sự hội tụ, không phải sự tương đương. Sonnet vẫn có số tên công cụ lý tưởng tốt nhất. Gemini là mô hình duy nhất có 100 lượt gọi hợp lệ và xếp thứ tư; Grok nhanh và có 79.7% đồng thuận họ công cụ. GPT-5.6 bị đo thiếu bởi thiết kế một lượt này và hoạt động tốt hơn nhiều trong sử dụng đa bước thực tế của chúng tôi. Vision, âm thanh, trajectory computer-use, phục hồi coding, ranh giới an toàn, văn xuôi đa ngôn ngữ và độ tin cậy nhà cung cấp đều có thể đảo ngược một lựa chọn triển khai.

Tuy vậy, “các mô hình Trung Quốc rẻ hơn nhưng rõ ràng kém hơn một tầng” không còn là mặc định hữu ích. Trong lập kế hoạch hành động đầu tiên, các route trọng số mở hàng đầu của Trung Quốc là những ngang hàng với các đánh đổi về phương thức và serving riêng. Kimi K3 và GLM-5.2 làm cho khoảng cách frontier hẹp hơn một cách rõ rệt; DeepSeek và HY3 làm cho bài toán kinh tế trở nên khó khăn hơn cho mọi đối thủ lưu trữ.

## Chúng tôi sẽ triển khai gì cho từng công việc

| Deployment need | Our pick from this group | Why |
| --- | --- | --- |
| Planner trạng thái văn bản lưu trữ rẻ nhất | **DeepSeek V4 Flash** | Đồng thuận chính xác cao nhất, median 1.56s, replay $0.050 |
| Lựa chọn thay thế chỉ-văn-bản thận trọng | **Tencent HY3** | Hạng đồng thuận thứ hai, 41 công cụ lý tưởng, schema sạch, giá niêm yết thấp |
| Độ tin cậy phân phối đa phương thức đóng | **Claude Sonnet 5** | 98 lượt gọi hợp lệ và 47 lựa chọn công cụ lý tưởng |
| Vòng đa phương thức đóng nhanh | **Gemini 3.6 Flash** | 100 lượt gọi hợp lệ, hạng đồng thuận thứ tư, median 1.96s, các phương thức đầu vào rộng |
| Frontier đa phương thức trọng số mở | **Kimi K3** | 97 lượt gọi hợp lệ, 44 công cụ lý tưởng, 86% đồng thuận công cụ với Sonnet |
| Generalist giá trị kiểu-Claude cân bằng tốt nhất | **MiniMax M3** | Hình ảnh/video, ngữ cảnh 1M, 23B active, độ trễ và chi phí quan sát được tốt |
| Planner văn bản/coding trọng số mở gọn nhẹ của Mỹ | **Poolside Laguna XS 2.1** | 33B/3B active, median 1.15s, replay $0.073, các bản lượng tử hóa cục bộ |
| Vision trọng số mở ở quy mô hạ tầng | **GLM-5.2 Vision NVFP4** | Bản graft vision đã phát hành thực sự, nhưng cần 4–8 GPU B200 và không được chấm ở đây |
| Route preview có khả năng âm thanh | **Inkling Small** | Văn bản, hình ảnh và âm thanh với dấu chân MoE 276B-tổng/12B-active; trọng số chưa phát hành |
| Route khối lượng lớn cần kiểm thử lại trong hai lượt | **GPT-5.6 Luna** | Giá niêm yết rất thấp; các hành động trực tiếp thường hợp lý sau khi loại trừ quan sát thận trọng |
| Một RTX 5090, riêng tư và offline | **Qwen 3.6 27B lượng tử hóa** | Dense 27B, đa phương thức, triển khai cục bộ thực tế ở lớp 32GB |

Dòng cuối xứng đáng được nhấn mạnh. **Qwen 3.6 27B vẫn là mô hình tốt nhất trong bộ này để chạy trên một máy RTX 5090 tiêu dùng.** Kết quả Qwen mới này sử dụng OpenRouter, không phải GPU cục bộ của chúng tôi, nên độ trễ của nó không phải một so sánh phần cứng. Khuyến nghị phần cứng cũng dựa trên [lần chạy planner Qwen 3.6 27B NVFP4 cục bộ](/blog/qwen36-27b-nvfp4-planner-benchmark/) trước đây của chúng tôi, nơi mô hình đạt median 1.76 giây với các công cụ có cấu trúc gốc.

Mô hình không hoàn hảo. Dòng full-suite lưu trữ có chín lượt gọi không hợp lệ về schema, và một mô hình dense 27B cần bản lượng tử hóa lớp 4-bit thay vì BF16 để chừa chỗ hữu ích trên GPU 32GB cho KV cache và concurrency. Nhưng không MoE 284B–2.8T nào trong bảng này là lựa chọn thay thế một card thực tế. Qwen từ bỏ một phần chất lượng frontier lưu trữ để đổi lấy quyền riêng tư, khả dụng offline, chi phí biên dự đoán được, tính đa phương thức và một triển khai mà một cá nhân thực sự có thể sở hữu.

## Kết luận

Benchmark này không tạo ra một người thắng phổ quát. Nó tạo ra một bản đồ thú vị hơn nhiều.

DeepSeek V4 Flash và Tencent HY3 dẫn đầu đồng thuận hành động đầu tiên không tham chiếu, nhưng các route được kiểm thử của chúng chỉ là văn bản. Claude Sonnet 5 vẫn là dẫn đầu về công cụ lý tưởng với chi phí replay quan sát được cao nhất. Gemini 3.6 Flash đứng thứ tư với dòng 100 lượt gọi hợp lệ hoàn hảo và tính đa phương thức rộng. GLM-5.2 đứng thứ năm, dẫn đầu về các hành động lý tưởng chính xác và có được một lợi thế hệ sinh thái lớn từ bản graft Vision NVFP4 đã phát hành của Baseten. Kimi K3 đủ gần Sonnet về hành vi phân phối để làm cho sự hội tụ frontier của Trung Quốc trở nên cụ thể, mặc dù nó chậm hơn và không rẻ theo giá niêm yết. MiniMax M3 vẫn là generalist đa phương thức giá trị kiểu-Claude cân bằng tốt nhất của chúng tôi.

Hành vi tree-first thận trọng của GPT-5.6 đòi hỏi một kiểm thử hai lượt công bằng trước khi bất kỳ ai rút ra kết luận năng lực rộng. Đây không phải nước ngoài giao thiệp: GPT-5.6 hoạt động rất tốt trong sử dụng đa bước thực tế của chúng tôi, và OpenAI rõ ràng khuyến nghị Responses API thay cho Chat Completions để cải thiện trí tuệ và hiệu năng của mô hình reasoning. Kết quả hành động đầu tiên xác định một sự không khớp chính sách harness đáng kiểm thử, không phải một phán quyết về cả dòng mô hình.

Kết luận địa chính trị cũng cần chính xác tương tự. **Các hệ sinh thái trọng số mở của Mỹ và Trung Quốc đang tiến gần nhau hơn** bởi vì Laguna XS giờ xếp thứ bảy như một planner văn bản 33B/3B-active, $0.073 và Inkling cung cấp độ rộng đa phương thức. Hệ sinh thái Trung Quốc vẫn dẫn đầu bảng planner cụ thể này và có frontier đa phương thức trọng số mở mạnh hơn. Đồng thời, **các phòng thí nghiệm Trung Quốc đang thu hẹp khoảng cách mô hình frontier**: Kimi K3 tiếp cận độ tin cậy hành động của Sonnet, trong khi GLM, DeepSeek và Tencent làm cho việc lập kế hoạch mạnh rẻ hơn đáng kể. Dòng thứ tư xuất sắc của Gemini và đồng thuận họ công cụ cao của Grok cho thấy trường đóng của Mỹ không đứng yên.

Với một hệ thống lưu trữ, hãy chọn theo phương thức, độ trễ, hành vi cache và độ tin cậy công cụ—không phải quốc tịch hay một con số benchmark. Với một workstation tiêu dùng, câu trả lời đơn giản hơn: **Qwen 3.6 27B vẫn là mô hình thuyết phục nhất ở đây cho một RTX 5090 đơn lẻ.** Nó không phải route lớn nhất hay điểm cao nhất. Nó là mô hình mà năng lực, phương thức, quyền sở hữu và yêu cầu phần cứng gặp nhau trong một cỗ máy mà người ta thực sự có thể đặt dưới bàn.

## Kết quả thô

Các thư mục kết quả đã commit là:

```text
test/llm/results/2026-08-02-gpt56-luna-full_chrome_openai_gpt-5.6-luna-pro
test/llm/results/2026-08-02-minimax-m3-full_chrome_minimax_minimax-m3
test/llm/results/2026-08-02-claude-sonnet5-full_chrome_anthropic_claude-sonnet-5
test/llm/results/2026-08-02-glm52-full_chrome_z-ai_glm-5.2
test/llm/results/2026-08-02-deepseek-v4-flash-full_chrome_deepseek_deepseek-v4-flash-0731
test/llm/results/2026-08-02-inkling-small-full_chrome_thinkingmachines_inkling-small
test/llm/results/2026-08-02-qwen36-27b-full_chrome_qwen_qwen3.6-27b
test/llm/results/2026-08-02-kimi-k3-full_chrome_moonshotai_kimi-k3
test/llm/results/2026-08-02-gpt56-terra-full_chrome_openai_gpt-5.6-terra-pro
test/llm/results/2026-08-02-tencent-hy3-full_chrome_tencent_hy3
test/llm/results/2026-08-02-laguna-xs-full-7182_chrome_poolside_laguna-xs-2.1
test/llm/results/2026-08-02-grok45-full-7182_chrome_x-ai_grok-4.5
test/llm/results/2026-08-02-gemini36-flash-full-7182_chrome_google_gemini-3.6-flash
```

Xếp hạng không tham chiếu được suy ra, tổng token, các percentile độ trễ và tổng chi phí được lưu trong:

```text
test/llm/results/2026-08-02-full-suite-consensus.json
```

Không có body yêu cầu hay API key nào được lưu trong các tệp đó.

Thẻ: #OpenWeights #OpenRouter #DeepSeekV4 #TencentHY3 #GLM52 #KimiK3 #MiniMaxM3 #ClaudeSonnet5 #GPT56 #Gemini36 #Grok45 #Poolside #LagunaXS #Inkling #Qwen36 #RTX5090 #ToolCalling #BrowserAgent #WebBrain

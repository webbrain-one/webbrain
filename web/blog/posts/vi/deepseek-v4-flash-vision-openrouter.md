---
title: >
  Đã thử nghiệm DeepSeek V4 Flash Vision Exp: một bộ lập kế hoạch tuyệt vời với đôi mắt thực nghiệm
slug: deepseek-v4-flash-vision-openrouter
sortOrder: -280
date: 2026-08-27
readTime: 9 min read
description: >
  Chúng tôi đã kiểm thử DeepSeek V4 Flash Vision Exp trên 200 trường hợp tác nhân trình duyệt của WebBrain. Khả năng lập kế hoạch văn bản của nó vượt Qwen3.8 Flash và GLM-5.3 Flash, nhưng luồng thị giác thực nghiệm của nó tụt hậu so với cả hai.
excerpt: >
  DeepSeek V4 Flash Vision Exp mang lại khả năng định tuyến hành động đầu tiên tốt nhất trong ba mô hình Flash mới của chúng tôi và median bộ lập kế hoạch 2.60 giây. Phần thị giác của nó nhanh, nhưng chỉ 68 trong 100 ảnh chụp màn hình vượt qua rubric nghiêm ngặt.
titleTag: >
  Benchmark DeepSeek V4 Flash Vision Exp trên OpenRouter - Blog WebBrain
ogTitle: >
  DeepSeek V4 Flash Vision Exp: 200 kiểm thử tác nhân trình duyệt
ogDescription: >
  Một MoE tổng 284B, 13B hoạt động thắng trong so sánh lập kế hoạch văn bản của chúng tôi nhưng tụt hậu so với Qwen và GLM về thị giác trình duyệt. Kiến trúc, giá động, độ trễ, chi phí và kết quả thô.
twitterTitle: >
  DeepSeek V4 Flash Vision Exp: bộ lập kế hoạch nhanh, đôi mắt thực nghiệm
twitterDescription: >
  45 kết quả lập kế hoạch chuẩn-hoặc-kết-thúc, 16 định tuyến chính xác và median 2.60s. Thị giác nhanh với median 5.13s nhưng chỉ đạt 68/100 lượt đạt nghiêm ngặt.
keywords:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - AI API pricing
  - WebBrain
tags:
  - DeepSeek V4 Flash Vision Exp
  - DeepSeek V4 Flash 0731
  - AI API pricing
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Luồng đa phương thức thực nghiệm của DeepSeek là một bộ lập kế hoạch trình duyệt tốt hơn cái tên gợi ý—và một mô hình thị giác yếu hơn cái tên có thể hàm ý.** Chúng tôi đã gửi `deepseek/deepseek-v4-flash-vision-exp` qua ngữ liệu lập kế hoạch Chrome 100 trường hợp của WebBrain và 100 ảnh chụp màn hình prompt sản xuất trên OpenRouter. Toàn bộ 200 yêu cầu đã hoàn tất. DeepSeek tạo ra nhiều hành động đầu tiên chuẩn hơn Qwen3.8 Flash hoặc GLM-5.3 Flash, sánh kịp độ trễ lập kế hoạch xuất sắc của Qwen và mang lại p95 tốt nhất. Về ảnh chụp màn hình, nó nhanh nhất trong ba model, nhưng chất lượng nghiêm ngặt rơi xuống **68/100**, kém mười một lượt đạt so với Qwen. Đây là một mô hình văn bản tác nhân mạnh mẽ với đôi mắt thực nghiệm hữu ích—chưa phải mặc định đa phương thức đa dụng tốt nhất.
---

## Phán quyết ngắn gọn

DeepSeek V4 Flash Vision Exp tách rõ thành hai cá tính:

| Vai trò | Kết quả DeepSeek | Vị trí trong ba model Flash |
| --- | ---: | --- |
| Lập kế hoạch văn bản | **45** kết quả tên-lý-tưởng-hoặc-kết-thúc; **16** lý tưởng chính xác | **Tuân thủ định tuyến tốt nhất** |
| Độ trễ bộ lập kế hoạch | median 2.60s; **p95 8.55s** | Gần như hòa với Qwen ở median; độ trễ đuôi tốt nhất |
| Thị giác trình duyệt | 68 lượt đạt nghiêm ngặt; điểm rubric trung bình 89.5% | Thứ ba, sau 79 của Qwen và 76 của GLM |
| Độ trễ thị giác | **median 5.13s; p95 7.60s** | **Nhanh nhất** |
| Chi phí quan sát được | $0.0942 cho toàn bộ 200 lời gọi | Thấp hơn một chút so với Qwen trong lượt chạy của chúng tôi; cao hơn GLM khuyến mãi |

Luồng này hợp lý khi văn bản, lập trình, suy luận hoặc sử dụng công cụ chiếm ưu thế và ảnh chụp màn hình chỉ thỉnh thoảng. Nếu thị giác trình duyệt là một khối lượng công việc hạng nhất, Qwen3.8 Flash vẫn là mặc định một-model mạnh hơn. Nếu các vai trò có thể tách ra, DeepSeek là một bộ lập kế hoạch hấp dẫn khi ghép với một chuyên gia thị giác tốt hơn.

## Điều gì thực sự đứng sau luồng thị giác?

[OpenRouter mô tả DeepSeek V4 Flash Vision Exp](https://openrouter.ai/deepseek/deepseek-v4-flash-vision-exp) là một phiên bản thực nghiệm có hỗ trợ hình ảnh của [DeepSeek V4 Flash 0731](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash-0731). Nó chấp nhận văn bản và hình ảnh, trả về văn bản, mở ra cửa sổ ngữ cảnh 1,048,576 token và hỗ trợ gọi công cụ cùng với mức nỗ lực suy luận `low`, `high` và `max`.

Phần được tài liệu hóa kỹ là xương sống văn bản. Phần gắn kết thị giác chính xác thì chưa được tài liệu hóa công khai. OpenRouter nói rằng luồng này bổ sung khả năng hiểu hình ảnh trong khi giữ nguyên năng lực văn bản của model nền tảng, nhưng cả danh sách của nó lẫn thẻ model 0731 công khai của DeepSeek đều không nêu rõ bộ mã hóa thị giác, bộ chiếu, ngân sách token hình ảnh hay công thức huấn luyện đa phương thức. Những chi tiết đó không nên bị suy ngược từ ngôn ngữ tiếp thị, nên bài viết này coi ngăn xếp thị giác như một hộp đen được đo lường.

### Một model 284B với đường nóng 13B

[Kiến trúc DeepSeek V4](https://huggingface.co/deepseek-ai/DeepSeek-V4-Flash) nền tảng là một hỗn hợp chuyên gia thưa thớt với **284 tỷ tham số lõi và 13 tỷ được kích hoạt trên mỗi token**. Nó khổng lồ về dung lượng lưu trữ nhưng cỡ Flash về tính toán trực tiếp. Điểm kiểm tra instruct lưu trữ trọng số chuyên gia MoE ở FP4 trong khi phần lớn tham số attention, chuẩn hóa và bộ định tuyến vẫn ở FP8.

DeepSeek kết hợp hai cơ chế ngữ cảnh dài:

- **Compressed Sparse Attention (CSA)** truy xuất một tập nhỏ các vị trí liên quan thay vì chú ý dày đặc trên toàn bộ chuỗi.
- **Heavily Compressed Attention (HCA)** duy trì một biểu diễn nhỏ hơn nhiều cho lịch sử rộng hơn.

Báo cáo chính thức nói rằng gia đình V4 đạt ngữ cảnh một triệu token trong khi model Pro của nó dùng 27% FLOPs suy luận một token của DeepSeek V3.2 và 10% KV cache của model đó ở độ dài ấy. Manifold-Constrained Hyper-Connections tăng cường dòng tín hiệu qua các lớp, và ngăn xếp huấn luyện chuyển sang bộ tối ưu Muon. DeepSeek đã tiền huấn luyện V4 trên hơn 32 nghìn tỷ token, nuôi dưỡng các chuyên gia theo miền bằng fine-tuning có giám sát và GRPO, rồi hợp nhất chúng thông qua chưng cất on-policy.

Bản sửa đổi 0731 bổ sung **giải mã phỏng đoán DSpark** vào điểm kiểm tra. Thẻ model của DeepSeek nói rằng thành phần mục tiêu và thành phần nháp được phân phối cùng nhau và có thể đề xuất bảy token phỏng đoán mỗi bước trong vLLM. Điều này cũng giải thích một cặp con số dễ gây bối rối: OpenRouter mô tả lõi là 284B/13B, trong khi siêu dữ liệu Hugging Face cho kho 0731 báo cáo khoảng 304B tham số lưu trữ sau khi gắn mô-đun phỏng đoán. Lời giải thích đó là một suy luận từ cấu trúc điểm kiểm tra đã công bố, không phải một tuyên bố tham số riêng biệt từ DeepSeek.

Đây là điểm kiến trúc quan trọng: DeepSeek V4 Flash không phải một model nhỏ. Nó là một model thưa thớt rất lớn được thiết kế để giữ chỉ một phần nhỏ dung lượng ở trạng thái nóng, nén bộ nhớ ngữ cảnh dài một cách mạnh tay và phỏng đoán trước trong quá trình giải mã.

## Giá của OpenRouter có gắn một chiếc đồng hồ

Vào ngày 27 tháng 8 năm 2026, API model của OpenRouter liệt kê các mức giá chuẩn sau:

| Model | Đầu vào / 1M | Đầu ra / 1M | Đọc cache / 1M | Ngữ cảnh |
| --- | ---: | ---: | ---: | ---: |
| `deepseek/deepseek-v4-flash-vision-exp` | $0.22 | $0.66 | **$0.007** | 1,048,576 |
| `qwen/qwen3.8-flash` | $0.15 | $0.47 | $0.016 | 1,000,000 |
| `z-ai/glm-5.3-flash` | **$0.075 promo** | **$0.25 promo** | $0.015 | 1,310,720 |

DeepSeek không phải luồng rẻ nhất trong nhóm này. Ở mức giá chuẩn, đầu vào không cache của nó đắt hơn Qwen 47% và đầu ra đắt hơn 40%. Chương trình khuyến mãi ra mắt tạm thời của GLM khiến khoảng cách lớn hơn nhiều.

Cũng có một ghi đè theo thời gian trong ngày bất thường. Bản ghi model trực tiếp của OpenRouter nhân đôi DeepSeek Vision Exp lên **$0.44 đầu vào, $1.32 đầu ra và $0.014 đọc cache trên mỗi triệu token** vào các ngày trong tuần từ **01:00–04:00 UTC** và từ **06:00–10:00 UTC**. Cuối tuần và các giờ còn lại trong tuần dùng mức giá chuẩn. Vì vậy một mô hình chi phí sản xuất phải bao gồm lịch UTC, không chỉ giá niêm yết.

Các kiểm thử của chúng tôi chạy ngoài những khung giờ cao điểm đó. OpenRouter báo cáo:

| Khối lượng công việc | Token prompt | Token hoàn thành | Chi phí quan sát được |
| --- | ---: | ---: | ---: |
| 100 lời gọi lập kế hoạch văn bản | 2.587M | 25.2K | $0.0495 |
| 100 lời gọi thị giác sản xuất | 75.1K | 50.7K | $0.0447 |
| **Tổng** | **2.662M** | **76.0K** | **$0.0942** |

Tổng số đó thấp hơn khoảng bốn phần trăm so với lượt chạy Qwen của chúng tôi bất chấp giá niêm yết cao hơn của DeepSeek, chủ yếu vì các nhà cung cấp token hóa và đo lường hình ảnh khác nhau. Nó cao hơn 43% so với hóa đơn khuyến mãi của GLM. Hãy coi các tổng quan sát được là phép đo của luồng và khối lượng công việc, không phải thứ thay thế cho giá token.

## Chúng tôi đã chạy gì

**Benchmark LLM thông thường** dùng ngữ liệu hành động đầu tiên Chrome 100 trường hợp của WebBrain ở bậc Full. Mỗi trường hợp mang prompt hệ thống hiện hành, ngữ cảnh trang và các schema công cụ tương thích OpenAI sản xuất. Runner ghi lại một phản hồi và không thực thi hành động. Chúng tôi dùng cùng nhiệt độ và không ghi đè nỗ lực suy luận như trong so sánh Qwen3.8 Flash và GLM-5.3 Flash.

`idealFirstToolCall` chuẩn được cố ý coi là một gợi ý định tuyến, không phải điểm toàn bộ nhiệm vụ. Một model thận trọng có thể kiểm tra cây khả năng truy cập ở nơi fixture mong đợi một cú nhấp chuột tức thời và vẫn cư xử tốt trong một vòng lặp trực tiếp. Các khớp chính xác hữu ích cho kiểm thử hồi quy, nhưng chúng không tương đương với thành công trình duyệt đầu-cuối.

**Benchmark thị giác** gửi 100 ảnh chụp màn hình trình duyệt qua hợp đồng thị giác sản xuất chính xác của WebBrain: prompt hệ thống cố định sáu phần, nhiệt độ 0, mức tối đa 800 token, các kiểm tra thực tế có trọng số và cổng chặn thực tế quan trọng. Một lượt đạt nghiêm ngặt đòi hỏi cả ngưỡng điểm và mọi thực tế quan trọng.

DeepSeek khuyến nghị nhiệt độ 1.0 và ngân sách suy luận lớn hơn cho các tác vụ tác nhân khó nhất của mình. Chúng tôi cố ý không áp dụng những thiết lập đó: lượt chạy này đo model dưới đường lập kế hoạch nhanh và đường ảnh chụp màn hình bình thường của WebBrain, so sánh tương đương với hai model kia—chứ không phải trần suy luận tối đa của DeepSeek.

Toàn bộ 200 yêu cầu trả về thành công. Không có khóa API hay header ủy quyền nào trong các kết quả đã lưu.

## Lập kế hoạch văn bản: DeepSeek vượt lên dẫn trước

| Model | Lời gọi công cụ | Tên lý tưởng hoặc câu trả lời kết thúc | Lý tưởng chính xác | Cây trước | Median | p95 | Chi phí quan sát được |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 93 + 7 phản hồi văn xuôi | **45** | **16** | **43** | 2.60s | **8.55s** | $0.0495 |
| GLM-5.3 Flash | **100** | 41 | 13 | 48 | 7.24s | 16.49s | **$0.0446 promo** |
| Qwen3.8 Flash | 97 + 3 phản hồi văn xuôi | 36 | 12 | 54 | **2.55s** | 11.54s | $0.0572 |

DeepSeek thắng cả hai cột tuân thủ. Nó chọn tên công cụ mong đợi trong 39 trường hợp và đưa ra câu trả lời văn xuôi kết thúc đúng trong sáu trường hợp `done`, tạo ra 45 kết quả tên-lý-tưởng-hoặc-kết-thúc. Mười sáu lời gọi cũng khớp chính xác với các đối số chuẩn. Tổng số lời gọi có cấu trúc thấp hơn ít đáng lo hơn vẻ bề ngoài: sáu trong bảy phản hồi văn xuôi là câu trả lời kết thúc đúng, trong khi phản hồi thứ bảy hỏi lại phần làm rõ mong đợi bằng văn bản thường thay vì gọi công cụ `clarify`.

Nó cũng đọc cây khả năng truy cập ít phản xạ hơn. DeepSeek chọn `get_accessibility_tree` trước 43 lần, so với 48 của GLM và 54 của Qwen. Điều đó giúp ích cho tuân thủ chuẩn khi một điều hướng trực tiếp hoặc công cụ chuyên biệt đã được biện minh, mặc dù đọc trước vẫn có thể khôn ngoan trong một phiên trình duyệt thật.

Độ trễ là chiến thắng quyết định hơn. Qwen vẫn nhanh hơn 43 mili giây ở median—về chức năng là hòa—nhưng DeepSeek cắt p95 của Qwen ba giây và của GLM gần tám giây. Trên toàn bộ tập hợp, DeepSeek trung bình 3.46 giây mỗi phản hồi.

Kết quả phù hợp với định vị của bản phát hành 0731. DeepSeek đã huấn luyện lại riêng Flash cho công việc tác nhân và phân phối các schema công cụ gốc cùng một mô-đun giải mã phỏng đoán. Trong harness của chúng tôi, những cải tiến đó thể hiện ở cả kỷ luật định tuyến đầu tiên tốt hơn lẫn đuôi độ trễ chặt hơn.

## Thị giác: nhanh nhất, nhưng kém mười một lượt đạt so với Qwen

| Model | Lượt đạt nghiêm ngặt | Điểm rubric trung bình | Median | p95 | Token đầu ra | Chi phí quan sát được |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **DeepSeek V4 Flash Vision Exp** | 68 / 100 | 89.5% | **5.13s** | **7.60s** | 50.7K | $0.0447 |
| GLM-5.3 Flash | 76 / 100 | 93.8% | 5.49s | 8.92s | 45.1K | **$0.0211 promo** / ~$0.042 list |
| Qwen3.8 Flash | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.0411 |

DeepSeek chắc chắn nhanh. Nó vượt GLM ở cả median lẫn p95 và nhanh hơn Qwen rõ rệt. Nhưng khoảng cách chất lượng quá lớn để gạt đi như nhiễu ngưỡng: DeepSeek thua tám lượt đạt nghiêm ngặt trước GLM và mười một trước Qwen, trong khi điểm rubric trung bình của nó thấp hơn Qwen hơn bốn điểm.

Đường cong độ khó làm lộ rõ mô hình:

| Độ khó | DeepSeek | GLM | Qwen |
| --- | ---: | ---: | ---: |
| Dễ | 70% | **80%** | 70% |
| Cơ bản | 75% | 70% | **85%** |
| Trung bình | 75% | **85%** | **85%** |
| Nâng cao | 65% | **80%** | **80%** |
| Thử thách | 55% | 65% | **75%** |

Luồng thực nghiệm trụ vững qua các biểu mẫu, bảng và bảng điều khiển thông thường, rồi suy giảm nhanh hơn khi ảnh chụp màn hình trở nên dày đặc, đa ngôn ngữ, bị che hoặc nặng hiệu chuẩn. Nó vượt cả năm trường hợp ở thông báo toast, biểu ngữ đồng thuận, đọc biểu đồ, bảng dữ liệu và bảng kanban. Nó chỉ đạt 2/5 ở xác thực, lịch và OCR đa ngôn ngữ, 1/5 ở kiểm tra biểu mẫu và 0/5 ở lớp phủ modal.

Một số lỗi đó là chung. Qwen và GLM cũng ghi 0/5 ở lớp phủ modal và 1/5 ở kiểm tra biểu mẫu trong cùng lượt chạy. Luồng thị giác không hỏng riêng ở đó. Mối lo sắc hơn là dải thử thách, nơi Qwen giữ 15 lượt đạt, GLM 13 và DeepSeek 11.

Với 68 lượt đạt nghiêm ngặt, DeepSeek đứng đúng ngang kết quả cũ hơn Qwen3-VL-30B-A3B và kém một so với Qwen3-VL-32B từ [so sánh thị giác ngân sách của chúng tôi](/blog/qwen-budget-vision-openrouter). Đó là điều đáng nể đối với một năng lực thực nghiệm mới được gắn, nhưng nó không thiết lập lại hạng thị giác ngân sách theo cách Qwen3.8 Flash và GLM-5.3 Flash đã làm.

## Cách triển khai đúng

- **Lý do tốt nhất để chọn DeepSeek:** tác nhân trình duyệt nặng văn bản. Nó dẫn đầu định tuyến chuẩn, gần như sánh median của Qwen và có p95 tốt nhất.
- **Mặc định đa phương thức một-model tốt nhất:** Qwen3.8 Flash. Bộ lập kế hoạch của nó phản hồi tương đương ở median và chất lượng thị giác của nó mạnh hơn rõ rệt.
- **Giá trị hiện tại tốt nhất cho ảnh chụp màn hình thường xuyên:** GLM-5.3 Flash khi chiết khấu ra mắt còn hiệu lực. Nó giữ phần lớn chất lượng của Qwen, tiệm cận tốc độ thị giác của DeepSeek và hôm nay rẻ hơn nhiều.
- **Cấu hình tách vai trò tốt nhất:** DeepSeek làm bộ lập kế hoạch chính, còn Qwen hoặc GLM xử lý mô tả ảnh chụp màn hình. WebBrain có thể cấu hình riêng hai vai trò.

DeepSeek V4 Flash Vision Exp vẫn hữu ích như một endpoint một-model khi hình ảnh chỉ thỉnh thoảng và việc đổi nhà cung cấp không mong muốn. Nó nhận hình ảnh, tạo ra một mô tả có cấu trúc nhanh chóng và giữ cho xương sống tác nhân V4 Flash xuất sắc sẵn dùng cho phần còn lại của vòng lặp. Hậu tố `exp` trong ID model đơn giản là nên được xem xét nghiêm túc: ngăn xếp thị giác đo được và hoạt động, nhưng chưa trưởng thành bằng phía văn bản.

## Kết quả thô

```text
test/llm/results/2026-08-27-openrouter-full_chrome_deepseek_deepseek-v4-flash-vision-exp
test/vision/results/2026-08-27-openrouter-full_deepseek_deepseek-v4-flash-vision-exp_production
```

Harness benchmark, ảnh chụp màn hình, rubric và toàn bộ tệp kết quả nằm trong [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) và [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Phân tích có thể so sánh trực tiếp về Qwen3.8 Flash và GLM-5.3 Flash nằm ở [bài viết trước của chúng tôi](/blog/qwen38-flash-vs-glm53-flash).

Thẻ: #DeepSeekV4 #DeepSeekFlash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #WebBrain

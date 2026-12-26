---
title: So sánh Ling 3.0 Flash VL với các mô hình thị giác giá rẻ
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: Ling 3.0 Flash VL ghi 65 trên 100 ảnh chụp màn hình trình duyệt với giá $0.0054 trên OpenRouter, so sánh với sáu mô hình thị giác Qwen giá rẻ dùng cùng ảnh, prompt và rubric đã lưu trữ.
excerpt: Ling rẻ hơn mọi mốc tham chiếu Qwen giá rẻ trong các lần chạy đã lưu của chúng tôi, với 65 lượt đạt khắt khe và độ trễ trung bình 3.57 giây. Lý luận vẫn xuất hiện bất chấp các kwargs tắt, và 22 phản hồi chạm giới hạn đầu ra.
titleTag: So sánh Ling 3.0 Flash VL với các mô hình thị giác giá rẻ - Blog WebBrain
ogTitle: So sánh Ling 3.0 Flash VL với các mô hình thị giác giá rẻ
ogDescription: Bài kiểm tra 100 ảnh chụp màn hình thực sự với sáu mốc tham chiếu Qwen giá rẻ. Cùng đầu vào sản xuất và bộ chấm, kết quả serving có ngày tháng, và bằng chứng OpenRouter thô.
twitterTitle: Ling 3.0 Flash VL đối đầu các mô hình thị giác Qwen giá rẻ
twitterDescription: 65 lượt đạt khắt khe, độ trễ trung bình 3.57 giây, và hóa đơn $0.0054 cho 100 ảnh chụp màn hình. Giá mạnh, kèm các lưu ý về lý luận và định dạng đầu ra.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - budget vision models
  - Qwen3-VL
  - Qwen3.5-35B-A3B
  - OpenRouter
  - screenshot benchmark
  - browser agent
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL hoàn thành bài kiểm tra thị giác trình duyệt 100 ảnh chụp màn hình của chúng tôi với 65 lượt đạt khắt khe, điểm rubric trung bình 88.1%, và hóa đơn được báo cáo chỉ $0.0054.** Độ trễ trung bình 3.57 giây của nó nằm giữa hai mốc tham chiếu thị giác Qwen giá rẻ mạnh nhất: 30B-A3B Instruct ở 2.23 giây và 32B Instruct ở 4.61 giây. Ling là lần chạy rẻ nhất được đo trong so sánh này, nhưng ngân sách đầu ra và định dạng phản hồi của nó cần được lưu ý.

## Lần này là ảnh chụp màn hình thực tế

[So sánh Ling 3.0, Nex và MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) trước đó của chúng tôi kiểm tra các lời gọi planner chỉ văn bản. Ở đây Ling nhận **100 ảnh chụp màn hình 1280×720 thực tế** qua `image_url`, không có cây trợ năng hay văn bản trang được trích xuất. Nhiệm vụ là mô tả viewport hiện tại cho agent lập kế hoạch của WebBrain. Chúng tôi không yêu cầu nó chọn công cụ hay thực hiện hành động trình duyệt.

[Thẻ mô hình của inclusionAI](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) mô tả một mô hình ảnh/video gốc với **124B tổng tham số, 5.5B hoạt động mỗi token**, và ngữ cảnh lên tới 256K. [Tuyến route của OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) hỗ trợ đầu vào thị giác. Số lượng hoạt động nhỏ liên quan đến tính toán mỗi token; nó không biến đây thành mô hình 5.5B để tải cục bộ.

Chúng tôi so sánh nó với sáu mô hình trong [benchmark thị giác Qwen giá rẻ](/blog/qwen-budget-vision-openrouter) của mình. **Chỉ Ling được kiểm tra mới vào ngày 7 tháng 10; các phản hồi Qwen vẫn là những lần chạy ngày 22 tháng 8 của chúng.** Chúng tôi tái sử dụng cùng ảnh, prompt sản xuất, câu hỏi và bộ chấm. Báo cáo kiểm tra mọi hash ảnh, xác minh byte của prompt/bộ chấm/câu hỏi/rubric so với bản sửa đổi Git tháng 8, và tái tạo chính xác toàn bộ **600 điểm case lịch sử**.

Mỗi request sử dụng thông điệp system và user riêng biệt, **temperature 0**, **max_tokens 800**, usage khi streaming, và các kwargs chat-template gốc `enable_thinking: false`, `think: false`, và `thinking: false`. Văn bản user được cố định; không gửi câu hỏi trọng tâm riêng cho từng case. Chúng tôi giữ định tuyến tự động của nhà cung cấp và dùng mức đồng thời hai. Toàn bộ 100 phản hồi Ling đến từ **Novita**, không có lỗi API hay thử lại. Một lượt preflight một ảnh riêng biệt được lưu trữ nhưng bị loại khỏi bảng xếp hạng và hóa đơn 100 case.

## Bảy mô hình, một hợp đồng ảnh chụp màn hình

Prompt sản xuất yêu cầu sáu phần: mục đích trang, chuỗi hiển thị chính xác, trạng thái đầu vào, tín hiệu trạng thái, vật cản, và điều chưa biết. Bộ chấm xác định gốc kết hợp các kiểm tra thực tế có trọng số với điểm cấu trúc phần theo tỷ lệ. Một lượt đạt khắt khe đạt ngưỡng case và vượt qua mọi kiểm tra quan trọng. **Sáu phần hoàn chỉnh được đo riêng biệt, chứ không phải một cổng đạt cứng độc lập.** Đây là các lượt đạt theo rubric, không phải tác vụ trình duyệt hoàn thành hay đánh giá của con người về trí tuệ thị giác tổng quát.

| Mô hình | Ngày chạy | Lượt đạt khắt khe / 100 | Rubric trung bình | Độ trễ trung bình | Token hoàn thành | Chi phí báo cáo / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | 22 tháng 8 | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | 22 tháng 8 | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | 22 tháng 8 | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | 7 tháng 10 | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | 22 tháng 8 | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | 22 tháng 8 | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | 22 tháng 8 | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Ling kết thúc với bốn lượt đạt kém hơn 32B Instruct và ba kém hơn 30B-A3B Instruct, đồng thời đánh bại cả hai biến thể thinking của Qwen về số lượt đạt khắt khe và độ trễ trung bình. So với 32B, cả hai mô hình đều đạt 58 màn hình; Ling một mình đạt bảy và Qwen một mình đạt mười một. So với 30B-A3B Instruct, các con số tương ứng là 58, bảy và mười. Những khoảng cách nhỏ này đến từ một lần chạy mỗi mô hình và các ngày serving khác nhau; chúng không thiết lập một xếp hạng thống kê ổn định.

Bảng sử dụng **tổng `usage.cost` thực tế**, với 100 bản ghi chi phí dạng số mỗi mô hình. Kiểm tra lại các tệp lịch sử cho ra **$0.07214 cho Qwen3.5-35B-A3B**, thay vì $0.099 của bài viết cũ, và **$0.50678 cho cả sáu lần chạy Qwen**. So sánh này dùng những hóa đơn thô tái tạo được đó. Mọi độ trễ trong bảng này đều là trung bình, không phải trung vị.

## Lý luận sống sót qua các kwargs tắt

Hóa đơn của Ling bao phủ **120,800 token prompt** và **51,778 token hoàn thành**, gồm **33,885 token lý luận được báo cáo**. Toàn bộ 100 phản hồi báo cáo usage lý luận bất chấp các kwargs tắt thinking của request. Do đó chúng tôi không thể gọi đây là một lần chạy không-thinking hiệu quả. Thẻ mô hình tài liệu hóa `enable_thinking: false` cho serving trực tiếp, nhưng gửi nó qua tuyến này không loại bỏ được lý luận được báo cáo.

Tuyến trả về **22 phản hồi có `finish_reason: "length"`**. Điều đó quan trọng dưới ngân sách 800 token: cấu hình được đo đôi khi không cung cấp được mô tả cuối gọn gàng mà planner mong đợi. Chúng tôi không nâng trần hay thay đổi điều khiển lý luận cho Ling, vì điều đó sẽ thay đổi giao thức so với các lần chạy Qwen đã lưu. Một lần chạy riêng với điều khiển lý luận đã xác minh hoặc ngân sách lớn hơn có thể đo một cấu hình khác; các kết quả này không dự đoán điểm của nó.

Case **046** làm cho sự khác biệt trở nên rõ ràng. Ảnh chụp màn hình có một toast lỗi tải lên ghi “Upload failed” và “Network connection lost.” Ling xác định những chuỗi đó bên trong một phản hồi phân tích/nháp dài, rồi chạm giới hạn trước khi tạo ra phần tín hiệu trạng thái được yêu cầu. Nó ghi **33.3%** và trượt các kiểm tra toast quan trọng. Nó đã thấy bằng chứng liên quan, nhưng không chuyển tải nó trong phần mà bộ chấm kiểm tra.

Cũng có một hạn chế của bộ chấm. Trong **case 021**, Ling mô tả trang là “Sign-in page” và liệt kê đúng heading và các điều khiển của Atlas. Kiểm tra mục đích đã lưu chấp nhận “sign in” hoặc “login,” nhưng không chấp nhận cách viết có dấu gạch nối, nên nó đánh dấu một lỗi quan trọng. Chúng tôi giữ nguyên rubric tháng 8 cho mọi mô hình và nêu ví dụ này để thấy rõ việc khớp nguyên văn của điểm số. Đây không phải phép đo trực tiếp về tần suất mô hình hiểu một màn hình đăng nhập.

Bộ phân tích phần tìm thấy cả sáu phần được đánh số trong **98 phản hồi**; không đầu ra nào rỗng. Một phân tích đánh số tự nó có thể trông giống cấu trúc đó, nên độ phủ phần đơn thuần không thiết lập định dạng đúng. Việc chấm điểm dùng `content` cuối cùng; các luồng thô mới lưu giữ bằng chứng lý luận riêng biệt. Trường `reasoningChars: 0` trong lịch sử phản ánh quy ước trường luồng của runner cũ, không phải bằng chứng rằng không có lý luận nào xảy ra.

## Nơi các kết quả thị giác khác biệt

Tỷ lệ đạt khắt khe theo độ khó, với 20 ảnh chụp màn hình mỗi dải:

| Dải | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Dễ | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Cơ bản | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Trung cấp | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| Nâng cao | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Thách thức | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Ling giữ vững trên các màn hình nâng cao, rồi rơi xuống mười lượt đạt ở dải thách thức. Các danh mục cho thấy điểm mạnh và điểm yếu cụ thể hơn; mỗi danh mục chỉ có năm case, nên một kết quả làm thay đổi tỷ lệ hai mươi điểm.

| Danh mục | Lượt đạt của Ling / 5 | Lượt đạt Qwen cá nhân tốt nhất / 5 |
| --- | ---: | ---: |
| OCR đa ngôn ngữ | **3** | 2 |
| Lịch | 5 | 5 |
| Đọc biểu đồ | 5 | 5 |
| Xác thực biểu mẫu | 1 | 1 |
| Lớp phủ modal | 0 | 1 |
| Banner đồng thuận | 2 | 5 |
| Che khuất và tương phản | 2 | 5 |

OCR đa ngôn ngữ là lợi thế danh mục rõ ràng nhất của Ling trong ngữ liệu nhỏ này. Nó sánh kịp các kết quả hoàn hảo về lịch, biểu đồ, bảng và kanban, nhưng không giải quyết được các lỗi lớp phủ và xác thực phổ biến của phân khúc giá rẻ. **Toàn bộ mười tám ảnh chụp màn hình thất bại với mọi mô hình Qwen cũng thất bại với Ling.** Bảy lượt đạt độc nhất của nó so với bất kỳ mốc tham chiếu Qwen dẫn đầu nào xảy ra ở nơi khác; thêm Ling không loại bỏ tập lỗi chung đó.

## Rất rẻ, kèm một câu hỏi về cấu hình

Toàn bộ phản hồi Ling dùng các mức giá khuyến mãi ngày 7 tháng 10 được ghi nhận của Novita: **$0.021/M đầu vào, $0.0616/M đầu ra, và $0.0042/M đầu vào đã cache**, được quảng cáo là giảm 72%. Usage báo cáo **20,480 token prompt đã cache**, tức **17.0%** tổng prompt. Vì vậy hóa đơn quan sát được phản ánh cả khuyến mãi lẫn trạng thái cache này. Nó không phải bảo đảm giá trong tương lai hay một bài kiểm tra tốc độ không cache.

Ở hóa đơn được đo, 1,000 ảnh chụp màn hình tương đương sẽ tốn khoảng **$0.054**, giả sử cùng usage token, mức giá và điều kiện cache. Điều đó rẻ hơn khoảng bốn lần so với lần chạy 32B Instruct đã lưu và rẻ hơn 4.5 lần so với 30B-A3B Instruct. Các request thành công của Ling có **trung vị 3.46 giây** và **p95 4.88 giây**, trong khi toàn bảng giữ các giá trị trung bình để so sánh được.

Với hợp đồng sản xuất chính xác này, Qwen3-VL-30B-A3B Instruct vẫn giữ tổ hợp đo được tốt hơn giữa lượt đạt khắt khe và độ trễ. Ling đề nghị hóa đơn thấp hơn đáng kể với các lượt đạt cạnh tranh, nhưng cần chú ý tường minh đến điều khiển lý luận, cắt xén, và xác thực đầu ra. Giá thấp của nó làm cho bước theo dõi đó đáng giá; lần chạy hiện tại đã thiết lập một kết quả thị giác giá rẻ hữu ích mà không tuyên bố cấu hình serving là tối ưu.

## Kết quả thô và khả năng tái tạo

[100 case Ling thô và bản tóm tắt](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) bao gồm văn bản cuối, toàn bộ luồng SSE thô, usage, nhà cung cấp, lý do kết thúc, độ trễ, metadata prompt, và hash ảnh. [Preflight riêng biệt](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production) cũng được commit. Ảnh chụp màn hình vẫn nằm trong ngữ liệu chung; không có thông tin xác thực và header ủy quyền.

[Artefact so sánh và kiểm toán](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) chứa cả bảy dòng, khác biệt lượt đạt theo case, các rubric đã lưu trữ, hash fixture/nguồn, metadata endpoint, và kiểm tra hồi quy lịch sử. Bộ chấm không thay đổi được áp dụng cho toàn bộ 700 ảnh chụp màn hình đã chấm.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Cho một lần chạy trực tiếp mới, đặt `VISION_PROBE_KEY` trong môi trường tiến trình và chọn một tag mới để các phản hồi đã commit giữ nguyên:

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Thẻ: #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain

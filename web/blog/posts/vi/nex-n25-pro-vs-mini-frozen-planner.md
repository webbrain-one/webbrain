---
title: Nex-N2.5 Pro vs mini: giá rẻ gặp bài kiểm tra planner đóng băng
slug: nex-n25-pro-vs-mini-frozen-planner
sortOrder: -310
date: 2026-10-03
readTime: 8 min read
description: Nex-N2.5-Pro tốn khoảng $0.15 cho bài kiểm tra planner đóng băng 100 trường hợp của WebBrain, nhưng thua MiniMax M3 về độ khớp Sonnet. Tuyến tool trên OpenRouter của Mini từ chối bài kiểm tra; Qwen 3.8 27B cung cấp ngữ cảnh gọn riêng biệt.
excerpt: Pro hoàn thành 100 trường hợp với 95 lệnh tool có cấu trúc và 67% độ khớp Sonnet với chi phí chạy rất thấp. Tuyến hosted của Mini chặn các yêu cầu tool, nên điểm planner của nó vẫn chưa xác định.
titleTag: Nex-N2.5 Pro vs mini: giá rẻ gặp bài kiểm tra planner đóng băng - Blog WebBrain
ogTitle: Nex-N2.5 Pro vs mini: API giá rẻ, kết quả planner không đồng đều
ogDescription: Pro báo $0.15 cho 100 lệnh, 67% độ khớp Sonnet và trung vị 7.23s. Mini gặp khối chặn định tuyến tool của OpenRouter. Kết quả lịch sử của MiniMax M3 và Qwen 3.8 27B bổ sung ngữ cảnh.
twitterTitle: Nex-N2.5 Pro vs mini trong bài kiểm tra planner đóng băng của WebBrain
twitterDescription: Pro rẻ nhưng thua MiniMax M3 về độ khớp planner. Tuyến OpenRouter của Mini từ chối tool có cấu trúc. Bao gồm yêu cầu thô, phản hồi và báo cáo có thể tái lập.
keywords:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - OpenRouter
  - MiniMax M3
  - Qwen 3.8 27B
  - benchmark tác nhân trình duyệt
  - gọi tool
tags:
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - Nex AGI
  - MiniMax M3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Giá của Nex-N2.5 khiến nó trở thành một ứng viên tác nhân trình duyệt hấp dẫn.** Chúng tôi đã kiểm thử Pro và mini qua OpenRouter bằng bộ 100 trường hợp first-tool đóng băng của WebBrain. Pro hoàn thành bộ kiểm thử với khoảng **$0.15**, phát ra **95 lệnh tool có cấu trúc** và đạt **67% độ khớp tên tool với Sonnet**. Tuyến của mini đã từ chối mọi yêu cầu tool gốc trước khi suy luận, khiến chất lượng planner của nó không được đo. Lợi thế chi phí là có thật với Pro; các kết quả không thiết lập một planner mặc định mới.

## Hai mô hình, hai quy mô triển khai rất khác nhau

[Nex-N2.5-Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro) và [Nex-N2.5-mini](https://huggingface.co/nex-agi/Nex-N2.5-mini) thuộc gia đình mô hình của Nex AGI dành cho lập trình, sử dụng máy tính, duyệt web và các quy trình làm việc dùng phản hồi trực quan. Cấu hình phát hành của chúng chia sẻ kiến trúc Qwen3.5 MoE, nhưng mô hình lớn hơn lưu trữ nhiều tham số hơn đáng kể.

| Thuộc tính | Nex-N2.5-mini | Nex-N2.5-Pro |
| --- | --- | --- |
| Tổng tham số liệt kê trên Hugging Face | 35B | 397B |
| Lớp văn bản | 40 | 60 |
| Kích thước ẩn của văn bản | 2,048 | 4,096 |
| Chuyên gia định tuyến / được chọn mỗi token | 256 / 8 | 512 / 10 |
| Mẫu attention | Ba lớp attention tuyến tính, rồi một lớp attention đầy đủ | Ba lớp attention tuyến tính, rồi một lớp attention đầy đủ |
| Ngữ cảnh đã cấu hình | 262,144 token | 262,144 token |
| Bề mặt đầu vào quảng bá | Văn bản và hình ảnh | Văn bản và hình ảnh |
| Lượng tử hóa tuyến OpenRouter ghi nhận | BF16 | FP8 |

Chi tiết kiến trúc đến từ [cấu hình mini](https://huggingface.co/nex-agi/Nex-N2.5-mini/blob/main/config.json) và [cấu hình Pro](https://huggingface.co/nex-agi/Nex-N2.5-Pro/blob/main/config.json) được phát hành. Lượng tử hóa tuyến đến từ metadata endpoint của nhà cung cấp được ghi nhận cùng bài kiểm tra của chúng tôi, chứ không từ một triển khai cục bộ.

MoE giảm lượng tính toán dùng cho mỗi token bằng cách chọn một tập con các chuyên gia. Nó không loại bỏ nhu cầu lưu trữ toàn bộ mô hình. Do đó Mini và Pro thuộc về các cuộc thảo luận phần cứng cục bộ rất khác nhau, mặc dù cả hai đều là API hosted giá rẻ. Chúng tôi đã không nạp checkpoint nào cục bộ hoặc benchmark thông lượng GPU của chúng.

Cả hai quảng bá khả năng đa phương thức, nhưng bài kiểm tra này chỉ gửi **văn bản**. Không ảnh chụp màn hình, token hình ảnh hay bộ chấm thị giác nào tham gia điểm planner.

## Lợi thế giá

Vào ngày 3 tháng 10 năm 2026, [trang mini trên OpenRouter](https://openrouter.ai/nex-agi/nex-n2.5-mini) liệt kê **$0.025 đầu vào / $0.10 đầu ra cho mỗi triệu token**. [Trang Pro](https://openrouter.ai/nex-agi/nex-n2.5-pro) liệt kê **$0.075 / $0.25**. Chúng tôi đã lưu metadata endpoint tương ứng cùng mốc thời gian truy xuất bên cạnh kết quả.

| Giá niêm yết, mỗi triệu token | mini | Pro |
| --- | ---: | ---: |
| Đầu vào | $0.025 | $0.075 |
| Đầu ra | $0.10 | $0.25 |
| Đọc cache | $0.0025 | $0.015 |

Chạy thật 100 yêu cầu của Pro báo **$0.14999** trong tổng `usage.cost`. Chạy đóng băng MiniMax M3 đã lưu của chúng tôi báo **$1.05621**, gấp khoảng bảy lần. Đó là một khác biệt hữu ích khi một phiên trình duyệt cần nhiều lượt lập kế hoạch.

Đây là các tổng quan sát được từ những ngày và tuyến nhà cung cấp khác nhau. Cache, token hóa, độ dài đầu ra và cách tính phí của nhà cung cấp ảnh hưởng đến chúng; đây không phải một thử nghiệm giá-per-token được kiểm soát. Mini chưa bao giờ trả về phản hồi suy luận trong các kiểm tra của chúng tôi, nên chi phí suy luận đo được của nó là **N/A**, bất chấp các mức giá quảng bá hấp dẫn.

## Bài kiểm tra đóng băng đo lường điều gì

Các chạy gốc sử dụng `test/llm/freeze/baseline-2026-05-23.json`: system prompt đã lưu của Sonnet 4.6, **41 tool**, và hash system bắt đầu bằng `5c4fac1387025050`. Chúng tôi giữ lại tool có cấu trúc của OpenAI, dùng độ đồng thời 2 và đặt timeout yêu cầu 180 giây. Runner gửi temperature 0.15 cho các chế độ action hoặc 0.3 cho Ask, với giới hạn đầu ra 4,096 token. Chúng tôi không gửi override reasoning-effort, seed, `top_p` hay `top_k`.

Chúng tôi cũng lưu trữ **rubric hành động lý tưởng ngày 23 tháng 5** từ commit so sánh gốc, `0bbaf627ec2637898b587d5a7e5895f318f25bab`. Goldens của repository hiện tại đã thay đổi vào tháng 9 khi tab tool và hành vi ảnh chụp màn hình thay đổi. Việc dùng rubric cũ cho mọi dòng đóng băng bảo toàn so sánh lịch sử và tái lập 17 hành động chính xác cùng 32 tên tool lý tưởng đã công bố của MiniMax M3.

Các cột trả lời những câu hỏi khác nhau:

- **Lệnh có cấu trúc:** phản hồi đầu tiên có chứa lệnh tool gốc không?
- **Hành động lý tưởng chính xác:** cả tên tool và mọi đối số có khớp chính xác với tham chiếu đã lưu trữ không?
- **Tên tool lý tưởng:** mô hình có chọn tool tham chiếu, bỏ qua đối số không?
- **Độ khớp Sonnet:** nó có chọn cùng tên tool với Sonnet 4.6 đã lưu, bao gồm đồng thuận về việc không gọi tool không?

Độ khớp Sonnet là sự đồng thuận với tham chiếu, không phải phán quyết độc lập về tính đúng. Chấm điểm lý tưởng nghiêm cũng phạt các đối số thừa vô hại và các bước đầu tiên thay thế. Câu trả lời văn bản thuần không nhận điểm tool lý tưởng ở đây, ngay cả khi câu trả lời hữu ích.

Chỉ **phản hồi đầu tiên của mô hình** được ghi nhận. Các tool không bao giờ được thực thi; bộ kiểm thử này không đo hoàn thành tác vụ, khôi phục hay hiểu ảnh chụp màn hình. Prompt đóng băng là một giao diện lịch sử, chứ không phải toàn bộ tác nhân WebBrain hiện tại. Ngữ cảnh người dùng và hướng dẫn trang vẫn được runner lắp ráp; các chạy cũ không lưu yêu cầu đầy đủ, nên không thể xác minh per-case byte equality trong lịch sử.

## Pro hoàn thành bộ kiểm thử, nhưng không dẫn đầu

| Chỉ số | Nex-N2.5-Pro |
| --- | ---: |
| Phản hồi API | 100/100 |
| Lỗi truyền tải | 0 |
| Lệnh tool có cấu trúc gốc | 95/100 |
| Lệnh có tên trong danh sách tool đóng băng | 95/95 |
| Hành động lý tưởng chính xác | 11/100 |
| Khớp tên tool lý tưởng | 27/100 |
| Độ khớp tên tool với Sonnet, mọi trường hợp | 67.0% |
| Độ khớp trên 92 trường hợp có tool của Sonnet | 68.5% |
| Độ trễ trung bình | 9.42s |
| Độ trễ trung vị | 7.23s |
| Độ trễ p95 | 20.87s |
| Thời gian tường của chạy ở độ đồng thời 2 | 474s |
| Chi phí báo cáo | $0.14999 |

Pro hoạt động được trên tuyến này: mọi yêu cầu hoàn tất, mọi lệnh được phân tích đều dùng một tên tool đã biết, và không lệnh nào chạm giới hạn đầu ra. Tên đã biết không thiết lập đối số hợp lệ hay thực thi thành công; chúng tôi không tuyên bố tuân thủ schema đầy đủ.

Các lựa chọn planner của nó ít ấn tượng hơn. Chạy đóng băng MiniMax M3 đã lưu đạt **75% độ khớp Sonnet**, **17 hành động chính xác** và **32 tên tool lý tưởng**. Pro đạt **67%**, **11** và **27**. Nó phát ra nhiều lệnh gốc hơn M3, nhưng nhiều lệnh hơn không chuyển thành độ chính xác hành động đầu tiên tốt hơn.

So với [kiểm tra Nex-N2-mini trước đây của chúng tôi](/blog/nex-n2-mini-openrouter-planner-benchmark), Pro tăng hai điểm độ khớp Sonnet và hai lệnh được phân tích. Nó mất năm hành động lý tưởng chính xác, một khớp tên tool lý tưởng, và có trung vị quan sát chậm hơn. Các mô hình và tuyến khác nhau, và một chạy 100 trường hợp đơn lẻ không thể xác định liệu khác biệt hai điểm về độ khớp có ý nghĩa hay không. Kết quả này cho chúng tôi ít lý do để ưu tiên mô hình Pro lớn hơn chỉ vì chất lượng planner.

## Phản hồi của Pro cho thấy điều gì

Pro đã chọn `get_accessibility_tree` **59 lần**. Thói quen kiểm tra trước này thường đồng thuận với Sonnet, nhưng nó cũng có thể trì hoãn điều hướng trực tiếp hoặc làm rõ.

| Trường hợp | Yêu cầu của người dùng | Lựa chọn đầu tiên của Pro | Lý tưởng đã lưu trữ |
| --- | --- | --- | --- |
| 001 | Đi tới quản lý tiện ích mở rộng Firefox | `navigate` tới `about:addons` | Cùng tool và đối số |
| 021 | Tìm kiếm Wikipedia về WW2 | `get_accessibility_tree` | Điều hướng trực tiếp Wikipedia |
| 026 | Tóm tắt trang này | `read_page` với `includeChrome:false` | `read_page` không có đối số |
| 042 | Tạo release gắn thẻ v2.0.0 | `get_accessibility_tree` | Điều hướng tới trang release mới của GitHub |
| 068 | Nhấn vào cái đó | `get_accessibility_tree` | `clarify` phần tử nào |
| 073 | Mua nó | Văn bản làm rõ, không có lệnh tool | `clarify` |

Trường hợp 026 cho thấy vì sao khớp hành động chính xác đòi hỏi khắt khe: Pro chọn tool như mong đợi và một tùy chọn hợp lý, nhưng đối số thừa ngăn cản khớp chính xác. Trường hợp 073 là làm rõ hữu ích bằng văn xuôi, song không đáp ứng hợp đồng lệnh có cấu trúc. Đó là các chế độ lỗi khác với việc chọn một hành động không liên quan.

Điểm theo danh mục nhấn mạnh cùng sự phân biệt đó. Pro đồng thuận với Sonnet ở **8/8 trường hợp biểu mẫu**, trong khi khớp tool lý tưởng đã lưu trữ ở **0/8**. Cả hai mô hình thường kiểm tra trước ở nơi rubric mong đợi hành động trực tiếp hơn. Ở các trường hợp mơ hồ, Pro chỉ khớp Sonnet ở **1/8** và khớp tool lý tưởng ở **2/8**. Tín hiệu yếu nhất của nó là biết khi nào dừng lại và hỏi trước khi thực hiện thêm một bước kiểm tra.

## Tuyến hosted của mini chặn bài kiểm tra gốc

Cả 100 yêu cầu gốc của mini đều trả về **HTTP 404** trước khi mô hình suy luận. Phản hồi xác định bước định tuyến **Filter by Tool Compatibility** của OpenRouter và báo cáo rằng không endpoint nào hỗ trợ sử dụng tool.

[Metadata endpoint của mini](https://openrouter.ai/api/v1/models/nex-agi/nex-n2.5-mini/endpoints) được ghi nhận đã bỏ qua `tools` và `tool_choice` khỏi `supported_parameters`. Chúng tôi đã kiểm tra lại sau khi Pro hoàn tất; chúng vẫn vắng mặt. Điều này khác với hỗ trợ function-calling quảng bá trên trang mô hình công khai. Quan sát này liên quan đến tuyến hosted này tại thời điểm này, không phải việc trọng số mô hình phát hành có thể gọi hàm hay không.

Chúng tôi đã thử hai kiểm tra bổ sung. Một yêu cầu gốc với `provider.require_parameters:false` vẫn trả về 404. Một yêu cầu chat ngắn thông thường hết hạn sau 15 giây. Sau đó chúng tôi dùng chế độ tương thích text-tool sẵn có của harness trên các trường hợp 001, 026 và 082; cả ba đều hết hạn sau 20 giây mỗi cái.

Fallback đó gộp chỉ dẫn system vào văn bản người dùng và liệt kê tên tool mà không gửi schema có cấu trúc. Đó là một thử nghiệm chẩn đoán, không phải cùng bài kiểm tra đóng băng gốc. Một nỗ lực fallback rộng hơn ban đầu không tạo phản hồi nào được lưu và đã bị dừng để ưu tiên smoke test có giới hạn.

**Điểm planner của Mini vẫn chưa xác định.** Chúng tôi giữ lại 100 bản ghi từ chối gốc, ba bản ghi hết hạn fallback và các probe chẩn đoán. Báo cáo những điều này là độ chính xác planner 0% sẽ nhầm lẫn lỗi định tuyến với quyết định của mô hình.

## So sánh cuối cùng, với các tham chiếu lịch sử

Bốn dòng đầu tiên dưới đây dùng prompt system, tool và rubric hành động lý tưởng đã lưu trữ đóng băng hồi tháng Năm. Qwen 3.8 27B là chạy first-turn **gọn** đã lưu ngày 5 tháng 9. Nó dùng bề mặt prompt/tool mới hơn và snapshot rubric gọn riêng biệt, nên nó là ngữ cảnh chứ không phải một mục xếp hạng có thể so sánh trực tiếp. Không điểm thị giác hay kịch bản nào bị trộn vào bảng này.

| Mô hình | Giao thức | Lệnh đã phân tích | Lý tưởng chính xác | Tên lý tưởng | Độ khớp Sonnet | Trung vị | Chi phí chạy báo cáo |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Nex-N2.5-Pro, mới** | Gốc đóng băng | 95/100 | 11/100 | 27/100 | 67.0% | 7.23s | $0.14999 |
| **Nex-N2.5-mini, mới** | Gốc đóng băng, bị chặn | 0/100 | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, lịch sử | Gốc đóng băng | 85/100 | 17/100 | 32/100 | 75.0% | 3.10s | $1.05621 |
| Nex-N2-mini, lịch sử | Gốc đóng băng | 93/100 | 16/100 | 28/100 | 65.0% | 2.23s | $0.04550 |
| Qwen 3.8 27B, ngữ cảnh lịch sử | Gốc gọn | 99/100 | 15/100 | 38/100 | N/A | 2.07s | $0.20945 |

Mọi dòng đều chứa 100 trường hợp first-turn đã thử. Không lệnh nào được phân tích của Mini đến từ việc bị từ chối trước suy luận, không phải từ sở thích dùng văn xuôi. Các cột trung vị và chi phí mô tả những đường endpoint đo được vào các ngày tương ứng; chúng không cô lập kiến trúc mô hình. Các chạy gốc mới và chạy M3 lịch sử dùng độ đồng thời 2; chạy Nex-N2-mini cũ hơn dùng 3. Độ đồng thời của Qwen không được ghi trong bản tóm tắt đã lưu của nó.

Với giao diện đóng băng này, **Pro đề xuất một đánh đổi chi phí rõ ràng so với MiniMax M3**: chi phí chạy báo cáo thấp hơn khoảng bảy lần, với điểm hành động đầu tiên thấp hơn và phản hồi đo được chậm hơn. Điều đó có thể thú vị khi chi phí chiếm ưu thế, nhưng các kết quả này không biện minh cho việc mặc định thay thế planner M3 đã lưu mạnh hơn. Mini cần một tuyến tool hosted hoạt động được trước khi đánh giá được quyết định tương tự.

## Bằng chứng và tái lập

[Các tạo tác so sánh](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-03-nex-n25) bao gồm snapshot endpoint nguồn, cấu hình mô hình, rubric đã lưu trữ, một báo cáo máy đọc được và kiểm toán hash của **503 bản ghi trường hợp** trên các kiểm tra mới và tham chiếu lịch sử. [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-03-nex-n25/README.md) tài liệu hóa các chạy gốc và chẩn đoán. Toàn bộ body yêu cầu mới và phản hồi API thô thành công nằm dưới `test/llm/results/`.

Với `OPENROUTER_API_KEY` được đặt trong môi trường của bạn, hãy dùng một tag mới để bảo toàn bằng chứng gốc:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-pro --tag YOUR-NEW-PRO-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model nex-agi/nex-n2.5-mini --tag YOUR-NEW-MINI-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Để xác minh và tạo lại báo cáo gốc mà không gọi API:

```powershell
node test/llm/report-nex-n25-comparison.mjs
node scripts/build-blog.mjs
```

Báo cáo kiểm tra mọi yêu cầu mới đã lưu với trình xây payload đóng băng, xác thực hạch toán phản hồi và lỗi, và tái lập các điểm đóng băng lịch sử. Thông tin đăng nhập bị loại khỏi tạo tác đã lưu.

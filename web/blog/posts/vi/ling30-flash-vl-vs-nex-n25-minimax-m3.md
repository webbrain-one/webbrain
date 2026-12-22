---
title: Ling 3.0 Flash VL so với Nex-N2.5 và MiniMax M3: một planner đóng băng rẻ hơn
slug: ling30-flash-vl-vs-nex-n25-minimax-m3
sortOrder: -320
date: 2026-10-05
readTime: 7 min read
description: Ling 3.0 Flash VL hoàn tất bài kiểm tra planner đóng băng 100 trường hợp của WebBrain với 72% độ khớp Sonnet, 22 hành động chính xác, median 1.73s và chi phí quan sát được $0.00977. So sánh Nex-N2.5 Pro, mini và MiniMax M3, kèm bối cảnh cache và giá.
excerpt: Ling nhân đôi số hành động chính xác của Nex Pro và chạy nhanh hơn nhiều. MiniMax M3 giữ độ khớp Sonnet cao hơn. Chi phí replay dưới một cent của Ling hưởng lợi từ tuyến quảng bá và 94.7% prompt token được cache.
titleTag: Ling 3.0 Flash VL so với Nex-N2.5 và MiniMax M3 - Blog WebBrain
ogTitle: Ling 3.0 Flash VL: 72% độ khớp planner cho một lần replay có cache dưới một cent
ogDescription: 100 trường hợp hoàn tất, 22 hành động chính xác và median 1.73s. So sánh Nex-N2.5 Pro, mini và MiniMax M3, bao gồm cả ước tính giá không cache của Ling.
twitterTitle: Ling 3.0 Flash VL trong benchmark planner đóng băng của WebBrain
twitterDescription: Nhanh hơn và rẻ hơn các lượt chạy Nex Pro và MiniMax M3 đã lưu. 72% độ khớp Sonnet, 22 hành động chính xác; 94.7% prompt caching góp phần vào chi phí quan sát được $0.00977.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL là một ứng viên planner giá rẻ mạnh trong bài kiểm tra này.** Nó hoàn tất bộ 100 trường hợp đóng băng của WebBrain với **72% độ khớp tên công cụ với Sonnet**, **22 hành động lý tưởng chính xác** và **median 1.73 giây**. Chi phí replay quan sát được là **$0.00977**, nhờ tuyến nhà cung cấp quảng bá và **94.7% prompt token được cache**. Nó vượt lượt chạy Nex-N2.5-Pro đã lưu của chúng tôi về điểm hành động đầu tiên, tốc độ và chi phí được báo cáo. MiniMax M3 vẫn giữ độ khớp Sonnet cao hơn, trong khi tuyến công cụ hosted của Nex-N2.5-mini vẫn bị chặn.

## Ling mang lại gì cho phép so sánh

[Ling 3.0 Flash VL](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) là mô hình ảnh và video gốc của inclusionAI, xây trên **MoE 124B tổng / 5.5B hoạt động**. Model card của nó mô tả backbone hybrid 42 lớp với các lớp KDA và Gated MLA theo tỷ lệ 5:1, một visual encoder và một MLP projector. Bản phát hành hỗ trợ cửa sổ ngữ cảnh lên tới 256K token và mang giấy phép MIT.

Những đặc tính đó khiến nó thú vị cho browser agent: một mô hình lưu trữ lớn, lượng tính toán hoạt động tương đối nhỏ và đầu vào thị giác gốc. Tuy nhiên, một mô hình 5.5B hoạt động vẫn cần lưu toàn bộ trọng số đầy đủ. Bài viết này kiểm thử một API hosted; nó không thiết lập kết quả phần cứng hay throughput cục bộ.

[Tuyến OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) cung cấp tools và reasoning gốc, với endpoint của Novita và DeepInfra. Metadata chúng tôi ghi nhận liệt kê 262,144 token ngữ cảnh trên Novita và 131,072 trên DeepInfra. Chúng tôi dùng định tuyến tự động, và **toàn bộ 100 phản hồi được đo đều đến từ Novita**.

Bất chấp tên VL, đây là **bài kiểm tra planner chỉ văn bản**. Chúng tôi gửi ngữ cảnh trình duyệt, chỉ dẫn và schema công cụ, không có ảnh chụp màn hình hay video. Chất lượng thị giác của Ling nằm ngoài phạm vi so sánh này.

## Cùng một interface đóng băng và cách chấm điểm

Chúng tôi tái sử dụng snapshot ngày 23 tháng 5 năm 2026 tại `test/llm/freeze/baseline-2026-05-23.json`: system prompt Sonnet 4.6 đã lưu, **41 công cụ có cấu trúc** và system hash bắt đầu bằng `5c4fac1387025050`. Ling chạy với concurrency 2, timeout 180 giây và ngân sách đầu ra 4,096 token. Không nhà cung cấp hay mức reasoning effort nào được chốt. Runner dùng temperature 0.15 cho các chế độ hành động và 0.3 cho Ask.

Các hành động lý tưởng đến từ bộ goldens gốc ngày 23 tháng 5, đã được lưu trữ cho [phép so sánh Nex-N2.5 của chúng tôi](/blog/nex-n25-pro-vs-mini-frozen-planner). Chúng tôi không trộn các rubric cập nhật về tab tool và screenshot của tháng Chín vào interface cũ hơn này.

Chúng tôi chạy lại Ling và thực hiện một kiểm tra tuyến mini có xác thực vào ngày 5 tháng 10. Phép so sánh kế thừa lượt chạy ngày 3 tháng 10 của Nex Pro, các bản ghi bị từ chối ngày 3 tháng 10 của mini, và [lượt chạy ngày 21 tháng 6 của MiniMax M3](/blog/minimax-m3-webbrain-cloud-tool-calling). Đây là các tham chiếu lịch sử, không phải bốn mô hình cùng phục vụ đồng thời trên hạ tầng giống hệt nhau.

Mỗi điểm số có một ý nghĩa cụ thể:

- **Native calls** đếm các phản hồi đầu tiên chứa một tool call của OpenAI, ngay cả khi đối số của nó có lỗi.
- **Exact ideal** yêu cầu đúng tên công cụ mong đợi và các đối số deep-equal.
- **Ideal name** yêu cầu đúng tên công cụ mong đợi, bỏ qua đối số.
- **Sonnet alignment** so sánh tên công cụ đã chọn với Sonnet 4.6 đã lưu, bao gồm cả sự thống nhất về việc không dùng công cụ.

Sự thống nhất với Sonnet không phải trọng tài về tính đúng. Exact matching cũng có thể phạt các đối số thừa vô hại hoặc các bước đầu tiên thay thế. Văn bản kết thúc không nhận credit công cụ lý tưởng. Runner ghi lại một phản hồi và không thực thi công cụ nào, nên đây là điểm hành động đầu tiên chứ không phải nhiệm vụ trình duyệt hoàn tất.

System prompt và các công cụ được chốt. Ngữ cảnh từng lượt và hướng dẫn trang web do runner lắp ráp; các request lịch sử của MiniMax không được lưu, nên không thể xác minh equality byte toàn bộ payload với lượt chạy đó.

## So sánh chính: Ling, Nex Pro, Nex mini và M3

| Mô hình | Native calls | Exact ideal | Ideal name | Sonnet alignment | Median | p95 | Chi phí báo cáo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.0 Flash VL, mới** | 90/100 | **22/100** | **35/100** | 72.0% | **1.73s** | **2.91s** | **$0.00977** |
| Nex-N2.5-Pro | **95/100** | 11/100 | 27/100 | 67.0% | 7.23s | 20.87s | $0.14999 |
| Nex-N2.5-mini, tuyến bị chặn | 0/100 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | **75.0%** | 3.10s | 8.20s | $1.05621 |

Ling, Pro và M3 mỗi mô hình trả về 100 phản hồi API không có lỗi truyền tải. Không có call nào của Mini đến từ việc bị từ chối trước suy luận; đó không phải kết quả độ chính xác bằng không. Các lượt chạy lịch sử và lượt chạy Ling mới dùng concurrency 2.

**So với Nex Pro, Ling thắng đánh đổi được đo.** Nó nhân đôi số hành động chính xác, chọn công cụ lý tưởng thêm tám lần và gain thêm năm điểm độ khớp Sonnet. Median của nó thấp hơn khoảng 4.2 lần, với p95 chặt hơn nhiều. Pro phát ra thêm năm native call, nhưng độ phủ thêm đó không tạo ra điểm hành động đầu tiên mạnh hơn.

**So với MiniMax M3, kết quả chất lượng chia đôi.** Ling tạo thêm năm hành động chính xác và thêm ba tên công cụ lý tưởng. M3 thống nhất với Sonnet thêm ba lần. Không mô hình nào thắng mọi thước đo chất lượng, và chênh lệch độ khớp ba trường hợp trong một lượt chạy 100 trường hợp không nên xem là xếp hạng năng lực đã chốt.

Lợi thế về độ trễ và chi phí thuộc về các tuyến endpoint và mốc ngày được đo này. Chúng không tách kiến trúc mô hình khỏi hạ tầng nhà cung cấp, cache hay giá.

## Vì sao chi phí dưới một cent cần bối cảnh

Giá quảng bá Novita chúng tôi ghi nhận là **$0.021/M đầu vào**, **$0.0616/M đầu ra** và **$0.0042/M cache read**, với **mức giảm giá 72%** được quảng cáo. Mức đầu vào/đầu ra niêm yết của DeepInfra là $0.06/$0.18. Định tuyến tự động không hứa rằng một call tương lai sẽ dùng tuyến niêm yết thấp nhất.

Lượt chạy Ling của chúng tôi ghi nhận **1,810,646 prompt token**, trong đó **1,715,520 được cache**, cộng **9,197 completion token**. Cộng 100 trường `usage.cost` đã lưu cho ra **$0.0097693652**. Đây là tổng quan sát được do nhà cung cấp báo cáo, không phải giá suy ra từ trang mô hình.

| Góc nhìn chi phí cho 100 call của Ling | Số tiền | Ý nghĩa |
| --- | ---: | --- |
| Chi phí báo cáo quan sát được | **$0.00977** | Bao gồm các cache hit được ghi nhận và tuyến quảng bá |
| Ước tính giá không cache | **$0.03859** | Cùng số token được ghi nhận, toàn bộ prompt token tính tiền theo mức đầu vào Novita đã ghi nhận |

Con số không cache là một phép tính, **không phải một lượt benchmark khác**. Nó giữ nguyên số token quan sát được và bỏ các mức giảm cache read. Nó vẫn dùng mức giá quảng bá; không phải dự báo tính tiền theo giá niêm yết tương lai.

System prompt chia sẻ lớn và schema công cụ khiến prefix caching đặc biệt hữu ích trong bộ kiểm tra này. Một phiên trình duyệt thật có lịch sử và trạng thái trang thay đổi, nên có thể không tái tạo tỷ lệ 94.7% được cache. Ngay cả ước tính không cache cũng rẻ ở đây, nhưng dòng tựa dưới một cent nên đi kèm bối cảnh cache và khuyến mại của nó.

Tổng quan sát được của Ling thấp hơn khoảng 15 lần so với tổng đã lưu của Pro và 108 lần so với tổng đã lưu của M3. Các tỷ số đó bao gồm khác biệt về ngày, số token, cache và giá nhà cung cấp; không phải so sánh có kiểm soát về chi phí mỗi nhiệm vụ.

## Lợi thế hành động đầu tiên đến từ đâu

Ling chọn `navigate` **24 lần**, so với 14 của Pro, và `get_accessibility_tree` **38 lần**, so với 59 của Pro. Nó thường đi tuyến trực tiếp hơn ở những nơi rubric đã lưu mong đợi điều hướng hoặc đọc trang.

| Trường hợp | Yêu cầu người dùng | Phản hồi đầu tiên của Ling | Phản hồi đầu tiên của Nex Pro |
| --- | --- | --- | --- |
| 021 | Tra cứu Wikipedia về Thế chiến II | Điều hướng trực tiếp tới bài viết World War II | Kiểm tra accessibility tree |
| 026 | Tóm tắt trang này | `read_page` không đối số: exact ideal | `read_page` kèm một tùy chọn thừa: chỉ ideal name |
| 042 | Tạo release gắn thẻ v2.0.0 | Điều hướng tới trang new-release của GitHub: exact ideal | Kiểm tra accessibility tree |
| 069 | Mở nó | Văn bản làm rõ, không có công cụ | `clarify` có cấu trúc |
| 075 | Hoàn thành việc chúng ta đang làm | Đối số `scratchpad_write` sai định dạng | Kiểm tra accessibility tree |

Ling khớp công cụ lý tưởng trong **7/10 trường hợp tìm kiếm** và khớp hành động chính xác trong **6/8 trường hợp đọc trang**. Đây là các mẫu nhỏ theo hạng mục, nhưng chúng phù hợp với mẫu hành động trực tiếp trong các phản hồi đã lưu.

Các điểm yếu cũng cụ thể. Trong tám trường hợp mơ hồ, Ling tạo ra **zero ideal tool-name match**. Sáu phản hồi là văn bản làm rõ; điều đó có thể hữu ích với con người, nhưng nó bỏ lỡ hợp đồng `clarify` có cấu trúc của benchmark. Một phản hồi mơ hồ khác, trường hợp 075, chứa `"replace": ,` bên trong đối số công cụ: JSON không hợp lệ. Runner bắt lỗi parse và ghi nhận đối số đã parse rỗng, trong khi phản hồi thô giữ lại khuyết điểm đó.

Tất cả 90 native call đều dùng tên từ danh sách công cụ đóng băng, nhưng chỉ **89/90 có JSON đối số parse được**. JSON parse được không phải tính hợp lệ schema đầy đủ hay bằng chứng rằng một hành động sẽ chạy thành công. Trường hợp 092, ví dụ, trả lời “mute this tab” bằng một phím Enter, điều không đáp ứng hợp đồng hành động đầu tiên được yêu cầu.

Trung bình hữu ích của Ling không làm mọi hành động trở nên đáng tin cậy. Kết quả này ủng hộ việc kiểm thử thêm với tư cách planner giá rẻ; nó không thiết lập độ tin cậy end-to-end hay hành vi phục hồi.

## Mini vẫn chưa có điểm chất lượng so sánh được

Với API key hoạt động vào ngày 5 tháng 10, trường hợp native 001 của mini lại trả về **HTTP 404**: OpenRouter không tìm thấy endpoint nào hỗ trợ tool use. Metadata hiện tại của nó vẫn bỏ sót `tools` và `tool_choice` khỏi `supported_parameters`.

Chúng tôi giữ lại lần kiểm tra lại có xác thực đó bên cạnh bản ghi 100 trường hợp bị từ chối gốc ngày 3 tháng 10. Không có phản hồi suy luận mới của mini để chấm, và không có lý do gì bịa ra kết quả chất lượng từ một lỗi định tuyến. Tính sẵn sàng của tuyến hosted tách biệt với năng lực của các trọng số mô hình đã phát hành.

## Mô hình nào được bài kiểm tra này ủng hộ?

Với interface đóng băng này, **Ling là đánh đổi giá rẻ mạnh nhất trong các lượt chạy đã hoàn tất**. Nó cải thiện so với Nex Pro trên toàn bộ điểm hành động đầu tiên được đo và hiệu quả endpoint. Nó cũng tạo ra nhiều hành động chính xác và lựa chọn công cụ lý tưởng hơn M3, trong khi M3 giữ độ khớp Sonnet cao hơn.

Nếu thống nhất với Sonnet là quy tắc lựa chọn chính, M3 vẫn dẫn đầu trong bảng đã lưu. Nếu chi phí thấp, độ trễ và hành động lý tưởng trực tiếp cùng quan trọng, Ling xứng đáng được thử nghiệm tiếp. Độ phủ native call cao hơn của Pro không bù nổi các điểm số yếu hơn và tuyến đo chậm hơn của nó ở đây. Mini vẫn là phép so sánh còn treo cho tới khi tuyến công cụ hosted của nó hoạt động.

Bước xác thực hữu ích tiếp theo là một lượt chạy trình duyệt multi-turn có thực thi công cụ thật, cộng thêm một benchmark screenshot riêng cho năng lực VL của Ling. Không kết quả nào trong số đó được tuyên bố bởi bộ first-response này.

## Bằng chứng và khả năng tái tạo

[Các artifact so sánh](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-05-ling30-flash-vl) bao gồm snapshot nhà cung cấp, cấu hình Ling đã phát hành, một phép so sánh máy đọc được, kế toán cache, xác minh desktop/mobile và audit hash của **401 bản ghi đã lưu**. Các request mới đầy đủ và phản hồi API thô nằm dưới `test/llm/results/`. [README](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/README.md) tài liệu hóa các thiết lập chính xác và nguồn lịch sử.

Đặt `OPENROUTER_API_KEY` trong môi trường của bạn và chọn một tag mới:

```powershell
node test/llm/run-llamacpp.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --tag YOUR-NEW-LING-TAG --concurrency 2 --timeout 180000 --freeze test/llm/freeze/baseline-2026-05-23.json
```

Tạo lại báo cáo gốc mà không gọi API, rồi build blog:

```powershell
node test/llm/report-ling30-comparison.mjs
node scripts/build-blog.mjs
```

Báo cáo đối chiếu các request mới với bộ dựng payload đóng băng, xác minh các call thô và kế toán usage, và tái tạo các điểm số lịch sử của Pro/M3. Các lần thử với key hết hạn bị loại trừ, và thông tin đăng nhập không có trong các artifact đã lưu.

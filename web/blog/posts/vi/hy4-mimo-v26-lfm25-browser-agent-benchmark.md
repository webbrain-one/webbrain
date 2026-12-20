---
title: HY4, MiMo V2.6 và Liquid LFM2.5: 600 bài kiểm tra tác nhân trình duyệt
slug: hy4-mimo-v26-lfm25-browser-agent-benchmark
sortOrder: -350
date: 2026-10-14
readTime: 9 min read
description: Bốn bộ lập kế hoạch OpenRouter mới và hai loạt chạy ảnh chụp màn hình: HY4 Preview, MiMo V2.6 Pro và Flash, cùng Liquid LFM2.5. Đầu vào được cố định, đồng thuận mười bảy mô hình, độ trễ và chi phí được đo lường, và kết quả thô được lưu trong kho.
excerpt: MiMo Pro dẫn đầu bốn bộ lập kế hoạch mới về đồng thuận và lựa chọn công cụ lý tưởng. Flash đạt 81 lượt vượt qua ảnh chụp màn hình với trung vị lập kế hoạch 1,20 giây và hóa đơn lập kế hoạch một xu. HY4 và Liquid tụt lại về sự trùng khớp hành động chính xác.
titleTag: HY4, MiMo V2.6 và Liquid LFM2.5: 600 bài kiểm tra tác nhân trình duyệt - Blog WebBrain
ogTitle: HY4, MiMo V2.6 và Liquid LFM2.5: 600 bài kiểm tra tác nhân trình duyệt
ogDescription: 400 trường hợp lập kế hoạch và 200 ảnh chụp màn hình, không có lỗi API. Cùng các đầu vào được lưu trữ, các tham chiếu lịch sử có ngày, hóa đơn sử dụng thực tế và toàn bộ bằng chứng thô.
twitterTitle: HY4 so với MiMo V2.6 so với Liquid LFM2.5 trong WebBrain
twitterDescription: Đồng thuận bộ lập kế hoạch mười bảy mô hình cộng kết quả ảnh chụp màn hình MiMo so với Qwen3.8 và GLM-5.3 Flash. Chất lượng hành động đầu tiên, thị giác, độ trễ và chi phí được đo riêng biệt.
keywords:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
  - OpenRouter
  - browser agent benchmark
  - tool calling
  - vision model
  - open weights
tags:
  - Tencent HY4 Preview
  - MiMo V2.6 Pro
  - MiMo V2.6 Flash
  - Liquid LFM2.5-24B-A2B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**MiMo-V2.6-Flash là kết quả ngân sách rõ ràng nhất trong lô mới này:** 81 lượt vượt qua ảnh chụp màn hình nghiêm ngặt, một **trung vị lập kế hoạch 1.20s**, và một **hóa đơn $0.0110 cho 100 yêu cầu lập kế hoạch**. Chúng tôi đã kiểm thử nó cùng với Tencent HY4 Preview, MiMo-V2.6-Pro và Liquid LFM2.5-24B-A2B: **400 trường hợp lập kế hoạch hành động đầu tiên mới và 200 ảnh chụp màn hình mới**, tất cả hoàn thành mà không có lỗi API hay lần thử lại nào. Các điểm mạnh khác nhau của chúng trở nên hợp lý hơn khi lập kế hoạch, thị giác, độ trễ phục vụ và chi phí được giữ ở các cột riêng biệt.

**Pro dẫn đầu các bộ lập kế hoạch mới về đồng thuận và số công cụ lý tưởng; Flash thắng sự đánh đổi đã đo giữa ngân sách và ảnh chụp màn hình.** HY4 phát ra nhiều lệnh gọi đầu tiên hợp lệ theo schema nhất trong nhóm mới, trong khi Liquid gửi lệnh nhanh từ một mô hình nhỏ hơn nhiều. Cả hai đều tụt sau cặp MiMo về sự trùng khớp hành động chính xác, nên không mô hình nào trở thành sự thay thế tự động cho các bộ lập kế hoạch lịch sử mạnh hơn trong kiểm thử này.

## Bốn mô hình rất khác nhau

Bài viết này mở rộng [kiểm thử bộ lập kế hoạch frontier Mỹ và Trung Quốc](/blog/american-chinese-open-model-frontier-gap-benchmark) và [so sánh Qwen3.8 Flash với GLM-5.3 Flash](/blog/qwen38-flash-vs-glm53-flash) của chúng tôi. Cả bốn tuyến OpenRouter mới đều hỗ trợ công cụ gốc; chỉ cặp MiMo chấp nhận ảnh chụp màn hình.

| Mô hình | Tổng số / tham số hoạt động được công bố | Đầu vào trên tuyến được yêu cầu | Ngữ cảnh công bố |
| --- | --- | --- | ---: |
| Tencent HY4 Preview | 770B / 49B khung chính | Văn bản | 1,048,576 |
| MiMo-V2.6-Pro | 1.02T / 42B | Văn bản, hình ảnh, video, âm thanh | Lên đến 1,050,000 |
| MiMo-V2.6-Flash | 309B / 15B | Văn bản, hình ảnh, video, âm thanh | Lên đến 1,050,000 |
| Liquid LFM2.5-24B-A2B | 24B / khoảng 2B | Văn bản | 128,000 trên tuyến này |

Thẻ [HY4 của Tencent](https://huggingface.co/tencent/Hy4-preview) mô tả một MoE 78 lớp với cơ chế attention thưa có cổng và tái sử dụng chỉ mục xuyên lớp. Các số đếm khung chính của nó loại trừ một lớp dự đoán đa token 10B tách biệt. Tencent cũng đánh dấu suy luận quá mức và xác minh quá mức là những hạn chế của bản preview. Một kiểm thử hành động đầu tiên có thể đánh giá lệnh gửi mở đầu của nó, nhưng không thể xác định nó hoàn thành bao nhiêu công việc trong một phiên dài.

Các thẻ [MiMo Pro](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Pro-RL) và [MiMo Flash](https://huggingface.co/XiaomiMiMo/MiMo-V2.6-Flash-RL) mô tả các khung ngôn ngữ thưa, các thành phần hình ảnh/âm thanh gốc và học tăng cường trên các miền tác nhân và harness. Pro có dung lượng lưu trữ lớn hơn nhiều. Điều đó không hàm ý rằng nó phải thắng một kiểm thử mô tả ảnh chụp màn hình bị ràng buộc hay phản hồi nhanh hơn thông qua một nhà cung cấp cụ thể.

[Bản phát hành ngày 13 tháng 10 của Liquid](https://www.liquid.ai/blog/lfm2-5-24b-a2b) là một mô hình trọng số mở nhỏ hơn dành cho tác nhân cục bộ. Nó kết hợp tích chập ngắn có cổng, attention truy vấn theo nhóm và các chuyên gia thưa; khác với người tiền nhiệm, nó chỉ dành cho suy luận. Liquid quảng cáo ngữ cảnh 131,072 cho checkpoint, trong khi endpoint OpenRouter này liệt kê 128,000. Chúng tôi đã kiểm thử tuyến được lưu trữ của nó, nên các phép đo này không phải kết quả tốc độ hay bộ nhớ của thiết bị cục bộ. Các số đếm hoạt động mô tả công việc trên mỗi token, không phải tổng trọng số cần tải.

## Khớp các đầu vào trước khi so sánh điểm số

Cả bốn bộ lập kế hoạch phát lại nguồn full-tier tháng Tám **`7182c21f`**: **100 trường hợp Chrome Act, 48 công cụ gốc, temperature 0.15 và max_tokens 4,096**. Chúng tôi không áp dụng ghi đè reasoning-effort, gập prompt hay cú pháp tương thích. Chỉ ID mô hình được yêu cầu thay đổi. Các tệp mới lưu cả yêu cầu và phản hồi API thô.

Kiểm toán ngoại tuyến trước tiên tái tạo đồng thuận, số lệnh gọi hợp lệ theo schema, công cụ lý tưởng và số đếm lý tưởng chính xác của cả mười ba mô hình gốc từ **1,300 phản hồi lịch sử**. Sau đó chúng tôi thêm bốn loạt chạy mới hoàn chỉnh này và chấm lại toàn bộ **bể mười bảy mô hình**, với mười sáu mô hình ngang hàng và **1,600 phép so sánh trên mỗi mô hình**. Các tỷ lệ mười ba mô hình cũ không được sao chép nguyên trạng vào bảng mới.

Đồng thuận chính xác so sánh công cụ được đề xuất đầu tiên và các đối số của nó sau khi sắp xếp đệ quy các khóa của object. Các giá trị, giá trị mặc định và đối số bổ sung vẫn có ý nghĩa. Đồng thuận công cụ bỏ qua các đối số. Tính hợp lệ theo schema và hành động lý tưởng chuẩn được lưu trữ là các kiểm tra riêng biệt. Các phản hồi không có công cụ có thể trùng khớp với nhau; đồng thuận đo sự trùng khớp, không phải sự thật nền. Không có công cụ trình duyệt nào được thực thi.

**Chỉ bốn bộ lập kế hoạch mới và hai loạt chạy ảnh chụp màn hình MiMo là suy luận ngày 14 tháng 10.** Các mô hình ngang hàng lập kế hoạch giữ kết quả ngày 2 tháng Tám, các tham chiếu ảnh chụp màn hình Qwen/GLM giữ kết quả ngày 27 tháng Tám, và hàng ảnh chụp màn hình của Ling tái sử dụng loạt chạy ngày 7 tháng Mười. Cơ sở hạ tầng, giá, bộ nhớ đệm và ngày phục vụ của chúng khác nhau. Các phần thân lập kế hoạch cũ đã được lược bỏ; việc tái dựng nguồn xác minh payload theo ý định khớp nhau mà không chứng minh sự bằng nhau nguyên trạng đầy đủ của lịch sử. Các mốc thời gian UTC thô bắt đầu từ ngày 13 tháng Mười; ngày kiểm thử cục bộ là ngày 14 tháng Mười tại Istanbul.

## Chất lượng, tốc độ của bộ lập kế hoạch và hóa đơn thực tế

Các thứ hạng bên dưới đến từ cả mười bảy mô hình; bảng hiển thị bốn tuyến mới và năm tham chiếu lịch sử hữu ích. Bể đầy đủ vẫn nằm trong báo cáo đã lưu.

| Hạng | Mô hình | Đồng thuận chính xác | Đồng thuận công cụ | Hợp lệ / phát ra | Công cụ lý tưởng | Lý tưởng chính xác | Trung vị | p95 | Chi phí / 100 |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | DeepSeek V4 Flash 0731 | 50.9% | 79.6% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.0504 |
| 2 | Tencent HY3 | 47.4% | 77.8% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.2459 |
| 3 | MiMo-V2.6-Pro | 43.6% | 78.6% | 95 / 95 | 44 | 16 | 6.12s | 46.68s | $0.1246 |
| 6 | GLM-5.2 | 42.8% | 75.9% | 86 / 89 | 39 | 20 | 1.73s | 4.44s | $0.5452 |
| 7 | MiMo-V2.6-Flash | 41.9% | 73.0% | 96 / 97 | 37 | 17 | 1.20s | 4.26s | $0.0110 |
| 9 | MiniMax M3 | 40.6% | 74.6% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.5038 |
| 10 | Poolside Laguna XS 2.1 | 39.6% | 73.2% | 88 / 89 | 31 | 5 | 1.15s | 2.15s | $0.0729 |
| 14 | Tencent HY4 Preview | 27.5% | 78.6% | 98 / 98 | 36 | 16 | 5.81s | 11.64s | $0.2961 |
| 15 | Liquid LFM2.5-24B-A2B | 24.9% | 68.2% | 94 / 95 | 23 | 6 | 1.83s | 6.68s | $0.0829 |

HY4 phát ra **98 lệnh gọi đầu tiên gốc**, trong đó **98** đáp ứng schema được lưu trữ, và đạt **36 tên công cụ lý tưởng**. Trung vị 5.81s và hóa đơn $0.2961 của nó thuộc về tuyến Tencent đã kiểm thử. Mô hình nhỏ hơn của HY3 giữ kết quả có ngày riêng; việc chấm lại mười bảy mô hình chung làm cho các cột trùng khớp của chúng có thể so sánh mà không hàm ý các điều kiện phục vụ giống hệt nhau.

**Đồng thuận chính xác 27.5%** của HY4 thấp hơn nhiều so với 47.4% của HY3, mặc dù **đồng thuận công cụ 78.6%** của nó hơi vượt 77.8% của HY3. Nó thường chọn cùng một họ công cụ rộng với các đối số khác nhau. Kết quả này cung cấp bằng chứng gửi lệnh sạch, nhưng không xác định một bản nâng cấp bộ lập kế hoạch từ HY3 hay ủng hộ tuyên bố về chất lượng suy luận tác vụ dài.

MiMo Pro xếp **thứ ba trong bể mười bảy mô hình đầy đủ**, và dẫn đầu bốn mô hình mới với **đồng thuận chính xác 43.6%, 44 công cụ lý tưởng và 95 lệnh gọi đầu tiên hợp lệ**. Vị trí của nó chỉ nhỉnh hơn một chút so với điểm trùng khớp của Sonnet, nên thứ hạng không phải bằng chứng về lợi thế năng lực rộng. **p95 46.68s** của nó là một hạn chế phục vụ đáng kể đối với một bộ lập kế hoạch tương tác. Trong trường hợp 070, người dùng chỉ nói “log in” trên một trang New Tab trống. Pro hỏi trang web nào để sử dụng, khớp với họ công cụ lý tưởng; câu hỏi dài hơn, các lựa chọn và lời giải thích của nó bỏ lỡ chuỗi đối số chính xác của rubric. Đó là sự làm rõ hữu ích, ngay cả khi nó không trùng khớp với một mô hình ngang hàng đọc trang trống trước. Cả sự không trùng khớp lẫn độ trễ đều không tự xác định nguyên nhân nền.

Flash phát ra **97 lệnh gọi đầu tiên gốc**, với **96 hợp lệ theo schema**, ở hóa đơn và trung vị thấp nhất của loạt chạy mới. Liquid phát ra **95 lệnh gọi đầu tiên gốc**, với **94 hợp lệ**, và phản hồi ở **trung vị 1.83s**. Đường dẫn hoạt động siêu nhỏ của Liquid làm cho kết quả được lưu trữ của nó thú vị, nhưng Flash vừa nhanh hơn vừa rẻ hơn trong các loạt chạy này; giá lưu trữ không chỉ phụ thuộc vào số tham số hoạt động.

Liquid cũng tụt lại về sự tuân thủ định tuyến: **23 công cụ lý tưởng, sáu lý tưởng chính xác và đồng thuận chính xác 24.9%**. Nó đọc cây khả năng truy cập trước trong 56 trường hợp. Điều đó có thể là một bước quan sát hữu ích, nhưng bộ kiểm thử này không thực thi nó hay kiểm tra liệu mô hình có phục hồi để hoàn thành tác vụ hay không. Độ phủ gốc cao không xóa được các kết quả trùng khớp và hành động lý tưởng thấp hơn.

Hai lỗi lệnh gọi đầu tiên cụ thể vẫn còn: **trường hợp Flash 058** phát ra `extract_data({headings: ""})` mà không có trường `type` bắt buộc; **trường hợp Liquid 092** phát ra `press_keys({key: "m"})`, ngoài enum key đã gửi. Chúng tôi đánh dấu cả hai không hợp lệ và giữ nguyên các phản hồi gốc. Các lệnh gọi đầu tiên của HY4 và Pro không có lỗi schema trong loạt chạy này. Function calling gốc vẫn được hưởng lợi từ việc xác thực đối số trước khi thực thi.

Cũng có các câu trả lời văn xuôi hợp lệ. Trường hợp 082 hỏi thủ đô của Pháp; một câu trả lời “Paris” đúng mà không có công cụ làm giảm độ phủ lệnh gọi gốc và bỏ lỡ hành động `done` chuẩn. Chúng tôi không chuyển các câu trả lời như vậy thành lệnh gọi công cụ để cải thiện điểm số. Các loạt chạy mới có **2, 5, 3 và 5 phản hồi không có công cụ**, tương ứng, theo thứ tự HY4/Pro/Flash/Liquid. Không cái nào là lỗi API.

Các phản hồi nhiều lệnh gọi đòi hỏi sự cẩn trọng tương tự: **6, 3, 11 và 1 phản hồi** chứa nhiều lệnh gọi gốc. Kiểm thử chuẩn so sánh và xác thực chỉ lệnh gọi **đầu tiên** của chúng. Các lệnh gọi khác vẫn nằm trong bằng chứng thô và không được thực thi hay chấm điểm. Tính hợp lệ của lệnh gọi đầu tiên không phải tuyên bố rằng mọi hành động được đề xuất trong một phản hồi đều hợp lệ.

## Thị giác: Flash dẫn đầu nhóm nhỏ này

Cả hai tuyến MiMo nhận **100 ảnh chụp màn hình 1280×720 thực tế**, prompt sáu phần sản xuất gốc, văn bản người dùng cố định, temperature **0** và tối đa **800 token**. Các kwargs vô hiệu hóa suy luận gốc được giữ lại, không có ghi đè suy luận bổ sung hay ghim nhà cung cấp. HY4 và Liquid không nhận hình ảnh và vẫn chưa được chấm về thị giác.

Báo cáo kiểm tra sự tương đương image/prompt/question/rubric/scorer và tái tạo toàn bộ **300 điểm Qwen/GLM/Ling đã lưu**. Một lượt vượt qua nghiêm ngặt kết hợp đủ bằng chứng substring có trọng số với ngưỡng của trường hợp và cổng kiểm tra quan trọng. Sáu phần được đánh số là một phép đo phủ riêng, không phải yêu cầu vượt qua cứng độc lập. Việc khớp nguyên văn có thể từ chối một từ đồng nghĩa được công nhận, và điểm số không phải thước đo con người về trí thông minh thị giác tổng quát.

| Mô hình | Lượt vượt qua nghiêm ngặt / 100 | Rubric trung bình | Trung vị | p95 | Chi phí / 100 |
| --- | ---: | ---: | ---: | ---: | ---: |
| MiMo-V2.6-Flash | 81 | 94.3% | 1.91s | 4.59s | $0.0214 |
| Qwen3.8 Flash | 79 | 94.8% | 8.49s | 13.43s | $0.0411 |
| MiMo-V2.6-Pro | 77 | 94.0% | 5.73s | 11.59s | $0.0645 |
| GLM-5.3 Flash | 76 | 93.8% | 5.49s | 8.92s | $0.0211 |
| Ling 3.0 Flash VL | 65 | 88.1% | 3.46s | 4.88s | $0.0054 |

**81 lượt vượt qua** của Flash dẫn đầu năm hàng, so với **77** của Pro. Trung vị ảnh chụp màn hình của nó là **1.91s**, so với **5.73s** của Pro, và hóa đơn $0.0214 của nó vào khoảng một phần ba $0.0645 của Pro. Qwen và GLM vẫn là các tham chiếu có ngày; hóa đơn cũ của GLM phản ánh khuyến mại ra mắt tháng Tám của nó, không phải tuyên bố rằng mức giá đó vẫn khả dụng hôm nay. Các khoảng cách vượt qua nhỏ từ mỗi loạt chạy đơn lẻ không xác định một thứ hạng thống kê ổn định.

**Ling 3.0 Flash VL là một tham chiếu thị giác lịch sử tương thích.** [Kiểm thử ảnh chụp màn hình ngày 7 tháng Mười](/blog/ling30-flash-vl-compared-with-budget-vision-models) của nó sử dụng cùng 100 hash hình ảnh, prompt system/user, temperature 0, tối đa 800 token, các kwargs vô hiệu hóa suy luận và scorer không thay đổi. 65 lượt vượt qua của nó có giá $0.0054, vào khoảng một phần tư hóa đơn của Flash, với trung vị 3,46 giây. Hóa đơn đó phản ánh khuyến mại có ngày và trạng thái bộ nhớ đệm của Novita. Kiểm thử bộ lập kế hoạch văn bản trước đó của Ling sử dụng giao thức 41 công cụ của tháng Năm, nên nó không tham gia xếp hạng bộ lập kế hoạch mười bảy mô hình ở trên. Không có suy luận Ling mới nào được chạy cho bổ sung này.

Qwen vẫn có **điểm rubric có trọng số trung bình cao nhất, 94.8%**, so với 94.3% của Flash. Cả Flash và Qwen đều vượt qua 75 ảnh chụp màn hình; chỉ Flash vượt qua sáu và chỉ Qwen vượt qua bốn. Flash và Pro cũng chia sẻ 75 lượt vượt qua, với sáu chỉ Flash và hai chỉ Pro. Các lượt vượt qua ngưỡng nghiêm ngặt và bằng chứng trung bình phục hồi mô tả các khía cạnh khác nhau của cùng các phản hồi.

Tỷ lệ vượt qua nghiêm ngặt theo độ khó, hai mươi hình ảnh mỗi dải:

| Dải | MiMo-V2.6-Flash | Qwen3.8 Flash | MiMo-V2.6-Pro | GLM-5.3 Flash | Ling 3.0 VL |
| --- | ---: | ---: | ---: | ---: | ---: |
| Dễ | 85% | 70% | 85% | 80% | 70% |
| Cơ bản | 75% | 85% | 80% | 70% | 70% |
| Trung cấp | 90% | 85% | 80% | 85% | 65% |
| Nâng cao | 75% | 80% | 65% | 80% | 70% |
| Thử thách | 80% | 75% | 75% | 65% | 50% |

Flash ghi **4/5 về OCR đa ngôn ngữ**, so với **2/5** của Pro. Nó cũng xử lý cả năm trường hợp checkout, email, biểu đồ, ảnh và bản đồ. Pro thắng so sánh lịch 4/5 so với 3/5 và che phủ/tương phản 5/5 so với 4/5. Mỗi danh mục chỉ có năm trường hợp, nên một ảnh chụp màn hình thay đổi tỷ lệ của nó hai mươi điểm.

Các thất bại chung vẫn quan trọng: **cả hai mô hình MiMo đều ghi 0/5 về lớp phủ modal và 1/5 về xác thực biểu mẫu**, giống như cả Qwen3.8 và GLM-5.3 đã làm trong các loạt chạy đã lưu của chúng. Số lượt vượt qua tổng thể cao hơn của Flash không loại bỏ những điểm yếu hợp đồng cụ thể này.

Tất cả đầu ra ảnh chụp màn hình mới đều không rỗng và có sáu phần được phân tích. **Không loạt chạy MiMo nào chạm trần token.** Pro báo cáo **1,438 token suy luận** trong usage completion mặc dù các kwargs vô hiệu hóa; Flash báo cáo không. Loạt chạy đã lưu của Ling báo cáo **33,885 token suy luận và 22 phản hồi bị giới hạn độ dài**, với 98 đầu ra sáu phần được phân tích, dưới ngân sách đó. Tuyến của nó cũng không loại bỏ suy luận được báo cáo; do đó điểm số đo cấu hình được cung cấp, không phải trần của mô hình với các điều khiển suy luận khác. Các lý do kết thúc lịch sử của Qwen/GLM không được ghi lại, nên số đếm bị cắt của chúng vẫn chưa rõ. Các luồng thô MiMo và Ling bảo toàn bằng chứng suy luận; các trường `reasoningChars: 0` lịch sử là một quy ước parser cũ.

## Ngữ cảnh bộ nhớ đệm, nhà cung cấp và ngân sách

Việc sử dụng token của bộ lập kế hoạch giải thích tại sao giá niêm yết đơn thuần bỏ lỡ phần lớn hóa đơn:

| Bộ lập kế hoạch | Token prompt | Token completion | Token suy luận trong completion | Tỷ lệ prompt được cache |
| --- | ---: | ---: | ---: | ---: |
| Tencent HY4 Preview | 2,317,050 | 12,780 | 9,158 | 89.1% |
| MiMo-V2.6-Pro | 2,334,035 | 13,593 | 9,517 | 89.5% |
| MiMo-V2.6-Flash | 2,333,851 | 3,159 | 0 | 98.2% |
| Liquid LFM2.5-24B-A2B | 2,412,778 | 30,106 | 28,066 | 97.6% |

System prompt và các công cụ lặp lại trên các trường hợp, mang cho mọi mô hình việc tái sử dụng cache được báo cáo đáng kể. Tuyến Makora của Flash liệt kê giá đọc cache đặc biệt thấp; chiết khấu đọc cache của Liquid nhỏ hơn nhiều so với tỷ lệ đầu vào của nó, và suy luận của nó cũng đóng góp vào token completion. Điều này giúp giải thích tại sao mô hình Liquid nhỏ hơn lại tốn kém hơn trong phát lại được lưu trữ. Một loạt chạy không cache trong tương lai, một nhà cung cấp khác, hoặc đầu ra dài hơn sẽ có một hóa đơn khác.

100 phản hồi lập kế hoạch của HY4 xác định Tencent. Flash sử dụng Makora cho cả hai bộ; Liquid sử dụng nhà cung cấp riêng. Các phản hồi lập kế hoạch của Pro sử dụng DeepInfra và Novita, trong khi tất cả ảnh chụp màn hình của Pro sử dụng DeepInfra. Các tuyến được chọn tự động. Endpoint Tencent được ghi lại của HY4 cũng có giá theo thời điểm trong ngày; chúng tôi sử dụng phí được API báo cáo thay vì áp một tỷ giá tiêu đề đơn lẻ cho mọi token.

Sáu runner độc lập thực thi đồng thời, với ba yêu cầu trên mỗi mô hình lập kế hoạch và hai trên mỗi mô hình thị giác. Độ trễ trung vị sử dụng trung bình của hai yêu cầu thành công ở giữa; p95 là phân vị 95 theo hạng gần nhất. Cả hai bao gồm thời gian mạng, nhà cung cấp và sinh. Chúng không phải các phép đo tính toán mô hình biệt lập hay thông lượng không cache.

Tất cả độ trễ tham chiếu được tính lại với cùng quy trình đó. Một trung vị có thể khác đôi chút so với một bài viết trước đó đã chọn quan sát ở giữa thấp hơn, chẳng hạn trung vị ảnh chụp màn hình của Qwen là 8.49 giây ở đây so với 8.42 giây trong bài gốc.

Chiến dịch ngày 14 tháng Mười ghi lại **606 yêu cầu Chat Completions: 600 trường hợp được chấm cộng sáu preflight riêng biệt**, với không lỗi API và không thử lại. Các loạt chạy được chấm có giá tổng cộng **$0.6005**; bao gồm preflight, hóa đơn quan sát được là **$0.6335**. Không phản hồi mới nào trong 600 phản hồi đó kết thúc với giới hạn độ dài. Các loạt chạy tham chiếu lịch sử được tái sử dụng bị loại khỏi hóa đơn chiến dịch này. API key và authorization header bị loại khỏi bằng chứng.

Với khối lượng công việc này, **Flash là mặc định ngân sách mới mạnh nhất đáng tìm hiểu**: rẻ, gửi lệnh đầu tiên nhanh, số lượt vượt qua ảnh chụp màn hình cao nhất ở đây và đầu vào đa phương thức rộng. HY4 và Pro vẫn xứng đáng được đánh giá qua các lựa chọn công cụ lý tưởng và tính hợp lệ của đối số, thay vì bị giảm xuống một thứ hạng đồng thuận đơn lẻ. Liquid là thành viên hướng tới tác nhân cục bộ của nhóm, với một kết quả gửi lệnh được lưu trữ hữu ích; đánh giá lợi thế trên thiết bị của nó đòi hỏi một loạt chạy cục bộ thực tế. Các kết luận này liên quan đến hành động mở đầu và hợp đồng ảnh chụp màn hình được đo lường, không phải hoàn thành tác vụ dài hạn.

## Kết quả thô và tái tạo

[Thư mục phân tích](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-14-hy4-mimo26-lfm25) chứa báo cáo mười bảy mô hình, hash trường hợp, các hành động lý tưởng được lưu trữ, các hồi quy lịch sử, khác biệt vượt qua từng cặp, metadata nhà cung cấp, thời gian chiến dịch và nhật ký của cả sáu runner. [Kết quả lập kế hoạch thô](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results) sử dụng tag `2026-10-14-openrouter-hy4-mimo26-lfm25-full-7182`; [kết quả thị giác MiMo thô](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results) sử dụng `2026-10-14-openrouter-mimo26-vision`. Các thư mục preflight riêng biệt được commit cùng với chúng.

Mọi trường hợp lập kế hoạch mới lưu toàn bộ yêu cầu và phản hồi API. Mọi trường hợp thị giác mới lưu SSE thô, văn bản cuối cùng, usage, nhà cung cấp, lý do kết thúc, độ trễ, metadata prompt và hash hình ảnh; các PNG chung vẫn nằm trong corpus. Tất cả 600 kết quả trường hợp mới và sáu preflight đi kèm bài viết này. [100 trường hợp thị giác Ling thô](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) đã được commit; bản cập nhật này kiểm tra lại và tái sử dụng chúng.

```powershell
node test/llm/report-hy4-mimo26-lfm25.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

README phân tích ghi lại các thiết lập trực tiếp và các lệnh tái dựng. Orchestrator từ chối ghi đè bằng chứng đã lưu; hãy chọn các tag mới cho suy luận trong tương lai. Hồi quy lịch sử và tạo báo cáo không đòi hỏi API key.

Thẻ: #HY4 #MiMoV26 #LiquidAI #LFM25 #OpenRouter #BrowserAgent #ToolCalling #Vision #WebBrain

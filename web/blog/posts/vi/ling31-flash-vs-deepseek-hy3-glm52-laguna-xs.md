---
title: Ling 3.1 Flash với DeepSeek, HY3, GLM-5.2 và Laguna XS: suy luận miễn phí, chi phí thử lại đắt đỏ
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: Ling 3.1 Flash hoàn thành 100 trường hợp planner được ghim với 80.7% đồng thuận họ công cụ, 32.8% đồng thuận chính xác, 92 lệnh gọi hợp lệ và chi phí được báo cáo bằng không, sau quá trình phục hồi giới hạn tần suất Novita mở rộng.
excerpt: Ling dẫn đầu về thống nhất họ công cụ và vượt bốn tham chiếu chỉ-văn-bản về số công cụ lý tưởng, nhưng tụt hậu về đồng thuận hành động chính xác. Route Novita miễn phí của nó đòi hỏi 298 phản hồi giới hạn tần suất trong suốt benchmark và chiến dịch chẩn đoán.
titleTag: Ling 3.1 Flash với DeepSeek, HY3, GLM-5.2 và Laguna XS: suy luận miễn phí, chi phí thử lại đắt đỏ - Blog WebBrain
ogTitle: Ling 3.1 Flash trong benchmark planner chỉ-văn-bản của WebBrain
ogDescription: Một bài kiểm tra gọi công cụ full-tier được ghim với DeepSeek V4 Flash, Tencent HY3, GLM-5.2 và Laguna XS 2.1, kèm phạm vi phủ sóng, độ trễ và chi phí được đo lường.
twitterTitle: Ling 3.1 Flash với bốn planner trình duyệt chỉ-văn-bản
twitterDescription: Cùng các đầu vào planner được ghim, các peer lịch sử và bằng chứng OpenRouter thô. Sự thống nhất hành động đầu tiên và tính hợp lệ của tham số được đo riêng biệt.
keywords:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
  - GLM-5.2
  - Poolside Laguna XS 2.1
  - Ling 3.0 Flash VL
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.1 Flash hoàn thành tất cả 100 trường hợp planner với chi phí suy luận được báo cáo bằng không, nhưng việc nhận được các phản hồi đó rất khó khăn.** Nó dẫn đầu pool mười bốn mô hình đã mở rộng về **đồng thuận họ công cụ ở mức 80.7%**, tạo ra **92 lệnh gọi hợp lệ schema**, và chọn **42 công cụ lý tưởng**. **Đồng thuận hành động chính xác 32.8%** của nó tụt hậu so với cả bốn tham chiếu chỉ-văn-bản, và các yêu cầu thành công của nó có **trung vị 3.19 giây**. Lần chạy đầu tiên chỉ trả về 15 phản hồi; cần phải thử lại mở rộng để hoàn thành. Đây là một kết quả planner văn bản hữu ích với một giới hạn phục vụ nghiêm trọng trên route miễn phí được kiểm thử.

## Một route mới chỉ-văn-bản

[OpenRouter liệt kê Ling 3.1 Flash](https://openrouter.ai/inclusionai/ling-3.1-flash) là **MoE suy luận hybrid 560B-tổng / 25B-active** của inclusionAI, phát hành ngày 2 tháng 10. Route chấp nhận văn bản và trả về văn bản, với **262,144 token ngữ cảnh** và gọi hàm gốc. Endpoint Novita được chụp ngày 6 tháng 10 của nó liệt kê **giá token đầu vào và đầu ra bằng không**. Nó hỗ trợ `tools` và `tool_choice`, nhưng không hỗ trợ `response_format`.

Điều đó biến nó thành một ứng viên thú vị cho một planner trình duyệt làm việc từ cây khả năng tiếp cận và văn bản được trích xuất. Route này không thể chấp nhận ảnh chụp màn hình. Số 25B active mô tả compute trên mỗi token; mô hình 560B đầy đủ vẫn cần dung lượng lưu trữ và bộ nhớ đáng kể.

Phép so sánh của chúng tôi tập trung vào bốn route chỉ-văn-bản trong [benchmark mô hình mở Mỹ và Trung Quốc](/blog/american-chinese-open-model-frontier-gap-benchmark): **DeepSeek V4 Flash 0731, Tencent HY3, GLM-5.2 và Poolside Laguna XS 2.1**. MiniMax M3 vẫn là một tham chiếu bổ sung hữu ích cho một agent rộng hơn, mặc dù route được kiểm thử của nó cũng chấp nhận đầu vào hình ảnh. Mọi yêu cầu trong bộ planner này đều chứa văn bản; không mô hình nào nhận ảnh chụp màn hình hoặc video.

## Tái dựng bài kiểm thử khớp

Xếp hạng chính sử dụng **checkout full-tier tháng 8 `7182c21f`**. Chúng tôi cũng đưa các mô hình từ [phép so sánh Ling 3.0 Flash VL](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) của chúng tôi vào một bảng lịch sử riêng bên dưới. Bài kiểm thử đó sử dụng giao diện đóng băng tháng 5, nên các tỷ lệ phần trăm của nó không đi vào xếp hạng tháng 8 hay pool đồng thuận mười bốn mô hình.

Các lần chạy tháng 8 đã bỏ qua phần thân yêu cầu. Chúng tôi đã tái dựng tất cả 100 thông điệp và schema công cụ của chúng từ payload builder được ghim chính xác, các adapter trang, định nghĩa công cụ và các câu hỏi, sau đó lưu một snapshot replay. Chúng tôi cũng lưu trữ các rubric hành động lý tưởng từ checkout đó. Các tệp trường hợp thô mới của Ling lưu giữ cả yêu cầu và phản hồi API. Sự bằng nhau toàn bộ byte của các yêu cầu lịch sử không thể được chứng minh vì các phần thân đó chưa bao giờ được lưu.

**Chỉ Ling là một lần chạy mới ngày 6 tháng 10.** Các mô hình so sánh giữ nguyên kết quả ngày 2 tháng 8 của chúng. Đây là các đầu vào tái dựng khớp nhau qua các ngày phục vụ khác nhau, với cơ sở hạ tầng, trạng thái cache và giá có thể khác nhau.

Kiểm toán nguồn đã tìm thấy **48 công cụ Act**, sửa lại số đếm 41 của bài viết cũ. Tất cả 100 câu hỏi là các trường hợp chế độ Act, nên mọi yêu cầu mới sử dụng **temperature 0.15** và **ngân sách đầu ra 4,096 token**. Chúng tôi gửi các công cụ có cấu trúc gốc qua OpenRouter Chat Completions, không có ghi đè reasoning-effort hay một prompt tương thích. Timeout mỗi yêu cầu là 180 giây.

Bài kiểm thử chụp một phản hồi và không thực thi công cụ nào. Một mô hình có thể chọn một quan sát hợp lý trước khi hành động và vẫn bỏ lỡ bước đầu tiên chuẩn của rubric. Đây là một phép so sánh planner hành động đầu tiên, không phải thước đo các tác vụ trình duyệt hoàn thành, suy luận hình ảnh hay phục hồi trong một phiên dài.

## Ý nghĩa của từng điểm

**Đồng thuận hành động chính xác** so sánh tên công cụ đầu tiên và các tham số với các mô hình khác trên cùng trường hợp. Chuẩn hóa sắp xếp các khóa đối tượng một cách đệ quy; nó bảo toàn giá trị tham số, thứ tự mảng, các tham số bổ sung và các giá trị mặc định tường minh. Hai phản hồi không-công cụ đồng thuận với nhau. Một yêu cầu thất bại không cung cấp hành động mô hình nào.

**Đồng thuận tên công cụ** bỏ các tham số và chỉ so sánh họ công cụ mở đầu. **Công cụ lý tưởng** và **lý tưởng chính xác** sử dụng rubric xác định được lưu trữ, độc lập với pool peer. Các phản hồi văn xuôi không nhận được điểm công cụ lý tưởng nào. **Hợp lệ schema / đã phát** kiểm tra xem công cụ có tồn tại và các tham số của nó có thỏa mãn JSON Schema được lưu trữ hay không; chỉ gửi một lệnh gọi không thiết lập tính hợp lệ.

Trước khi đưa Ling vào, chúng tôi đã tái tạo các tỷ lệ đồng thuận hành động chính xác và tên công cụ của tất cả mười ba mô hình gốc cùng các số đếm đã phát, hợp lệ, tên lý tưởng và lý tưởng chính xác của chúng từ 1,300 tệp trường hợp đã lưu. Đồng thuận đo sự thống nhất chứ không phải tính đúng đắn: một thói quen được chia sẻ rộng rãi vẫn có thể là một bước đầu tiên yếu.

## Phép so sánh: lựa chọn công cụ mạnh, thống nhất chính xác yếu hơn

Chúng tôi đã thêm Ling vào pool peer mười ba mô hình gốc và tính lại mọi hàng. Mỗi mô hình bây giờ có **mười ba peer khác và 1,300 phép so sánh**, thay vì mười hai peer và 1,200 như ban đầu. Tất cả mười bốn mô hình vẫn là peer, bao gồm những mô hình ngoài bảng chỉ-văn-bản. Do đó, các tỷ lệ đồng thuận cập nhật này khác với bài viết cũ. Các trung vị cũng được tính lại một cách nhất quán thành trung bình của hai quan sát ở giữa; p95 sử dụng phương pháp hạng gần nhất.

| Mô hình | Đồng thuận chính xác | Đồng thuận công cụ | Hợp lệ / đã phát | Công cụ lý tưởng | Lý tưởng chính xác | Trung vị | p95 | Chi phí báo cáo |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash, mới** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3, tham chiếu đa phương thức | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

Mỗi hàng có 100 phản hồi suy luận. 93 lệnh gọi đã phát của Ling đều là gốc; bảy phản hồi không chứa lệnh gọi công cụ nào được phân tích. Không cái nào đạt giới hạn token đầu ra. Chi phí tổng hợp các trường `usage.cost` cấp phản hồi đã lưu; Ling có một bản ghi chi phí cho mọi phản hồi. MiniMax được hiển thị như một tham chiếu bổ sung, chứ không phải một trong bốn route chỉ-văn-bản.

**Ling xếp thứ mười hai trong mười bốn theo đồng thuận chính xác, trong khi dẫn đầu đồng thuận họ công cụ.** Các kết quả đó có thể cùng tồn tại. Nó thường chọn họ hành động mà các peer của nó chọn, rồi cung cấp các tham số khác. Nó cũng có số công cụ lý tưởng cao nhất trong năm route chỉ-văn-bản này, mặc dù dẫn trước HY3 một trường hợp là quá nhỏ để ủng hộ một tuyên bố năng lực rộng. GLM giữ kết quả lý tưởng chính xác mạnh hơn ở 20 so với 15 của Ling.

Các kết quả từng cặp giúp dễ thấy sự khác biệt hơn:

| Ling so với | Cùng họ công cụ, /100 | Cùng hành động chính xác, /100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

Một nguồn bất đồng quan trọng là độ sâu cây khả năng tiếp cận. Ling mở đầu bằng `get_accessibility_tree` ở 43 trường hợp. Nó chỉ sử dụng `filter: "visible"` ở tám trong số các lệnh gọi đó, trong khi mười chín lệnh cũng chỉ định `maxDepth: 10` và các lệnh khác chọn độ sâu hoặc bộ lọc khác. Các tham số hợp lệ bổ sung có thể làm giảm sự thống nhất chính xác mà không làm một lệnh gọi trở nên không an toàn. Điểm đo toàn bộ hành động được đề xuất, bao gồm các lựa chọn này.

Có một lỗi schema thực sự: **trường hợp 092 phát `press_keys({key: "m"})`**, nhưng `m` nằm ngoài enum khóa trong định nghĩa công cụ đã gửi. Chúng tôi giữ lại phản hồi thô và đánh dấu lệnh gọi đó không hợp lệ. 92 lệnh gọi đã phát còn lại thỏa mãn schema được lưu trữ. Điều này ủng hộ việc xác thực tham số trong một agent ngay cả khi phạm vi phủ sóng phân phối gốc cao.

## Tính sẵn sàng: 100 phản hồi cần 398 yêu cầu được ghi nhận

Khóa mới đã xác thực thành công. Các lỗi của OpenRouter xác định **pool chia sẻ upstream** của Novita bị giới hạn tần suất tạm thời. Một probe văn bản tối thiểu và một kiểm tra kết nối mới cũng trả về HTTP 429, nên vấn đề vượt ra ngoài một câu hỏi trình duyệt cụ thể.

Lần chạy bộ đầu tiên sử dụng độ đồng thời ba và tùy chọn trì hoãn sau trường hợp 10 giây danh định của runner. Chúng tôi đã lưu trữ tất cả 100 kết quả, sau đó tiếp tục các trường hợp thất bại với **backoff 30 giây và tối đa mười lần thử lại mỗi trường hợp**. Vòng phục hồi đầu tiên đưa phạm vi phủ sóng lên 91 trường hợp. Một lần chạy cuối cùng đã phục hồi chín trường hợp còn lại. Mỗi trường hợp giữ phép suy luận thành công đầu tiên của nó; các lần thử lại nhắm vào các yêu cầu bị từ chối.

| Giai đoạn chiến dịch | Yêu cầu HTTP | Phản hồi suy luận | Phản hồi HTTP 429 |
| --- | ---: | ---: | ---: |
| Lần chạy bộ đầu tiên | 100 | **15** | **85** |
| Toàn bộ benchmark cộng chẩn đoán tính sẵn sàng | **398** | **100** | **298** |

Trong số 398 yêu cầu được ghi nhận, **390 thuộc các lần chạy benchmark và tám thuộc chẩn đoán tính sẵn sàng**. Ba lần chạy benchmark được tính giờ tổng cộng **41.2 phút**, bao gồm trì hoãn của runner và backoff thử lại, nhưng loại trừ thiết lập, chẩn đoán và các khoảng trống giữa các tiến trình. Trung vị 3.19 giây của bảng chỉ đo các nỗ lực HTTP cuối cùng thành công, bao gồm thời gian mạng và thời gian tạo. Nó không mô tả thời gian một caller chờ qua các thất bại lặp đi lặp lại.

Đây là giới hạn thực tế lớn nhất trong kết quả. Giá token miễn phí giúp một thử nghiệm hàng loạt, nhưng một agent trình duyệt vẫn cần các phản hồi kịp thời. Các lần chạy so sánh lịch sử đã hoàn thành mà không có lỗi API hay thử lại vào ngày kiểm thử của chúng. Đó là một quan sát qua các ngày và cơ sở hạ tầng khác nhau, chứ không phải một xếp hạng độ tin cậy vĩnh viễn của các mô hình.

## Chi phí bằng không vẫn cần ngữ cảnh phục vụ và cache

100 phản hồi của Ling báo cáo **2,444,290 prompt token**, **19,095 completion token**, và **14,888 reasoning token** trong usage completion. API báo cáo **2,308,288 prompt token đã cache**, hay **94.4%** tổng prompt. Tất cả phản hồi xác định Novita là nhà cung cấp, và `usage.cost` tổng của chúng là **$0**.

Route được chụp liệt kê giá prompt và completion bằng không vào ngày 6 tháng 10. Do đó, kết quả giá miễn phí đến từ các giá endpoint được cung cấp, trong khi tỷ lệ cache lớn được báo cáo vẫn liên quan đến độ trễ. Nó không thiết lập một phép đo tốc độ không-cache hay một bảo đảm giá tương lai. Các hóa đơn lịch sử trong phép so sánh cũng phản ánh các điều kiện cache và giá tháng 8 của chính chúng.

Trong số các tham chiếu, DeepSeek vẫn rẻ ở năm xu cho replay 100 phản hồi đã lưu của nó và có đồng thuận chính xác mạnh hơn với trung vị thấp hơn. Laguna XS nhanh nhất ở 1.15 giây và tốn bảy xu trong lần chạy đã lưu của nó. Ling chọn nhiều công cụ lý tưởng hơn và phát nhiều lệnh gọi hợp lệ schema hơn cả hai, nhưng sự thống nhất hành động chính xác của nó thấp hơn và route được kiểm thử của nó đòi hỏi phục hồi thử lại đáng kể. HY3 chậm hơn ở trung vị, trong khi GLM tạo ra nhiều hành động lý tưởng chính xác hơn.

Kết quả cho Ling một lý do rõ ràng để được kiểm thử thêm: **lựa chọn họ công cụ tốt và phân phối gốc rộng trong một hóa đơn token quan sát bằng không**. Nó cũng đặt ra một câu hỏi triển khai rõ ràng: liệu một route với công suất ổn định hơn có bảo toàn hành vi đó hay không. Lần chạy pool chia sẻ miễn phí này cung cấp bằng chứng planner đáng khích lệ, nhưng tính sẵn sàng lần chạy đầu của nó quá yếu để khuyến nghị nó như endpoint agent trình duyệt đồng bộ duy nhất.

## Ling 3.0 Flash VL, Nex và lần chạy MiniMax trước đó

**Cập nhật ngày 7 tháng 10:** đây là các kết quả đã lưu từ phép so sánh Ling/Nex trước đó, được thêm vào đây cho những người đọc đánh giá cả hai thế hệ. Chúng sử dụng **100 trường hợp planner chỉ-văn-bản, prompt đóng băng ngày 23 tháng 5, 41 công cụ và các rubric hành động lý tưởng tháng 5 đã lưu trữ**. Không có ảnh chụp màn hình nào được gửi, kể cả tới Ling 3.0 Flash VL. Cột thống nhất tham chiếu của chúng so sánh tên công cụ với **một mô hình, Claude Sonnet 4.6**, chứ không phải đồng thuận từng cặp mười bốn mô hình ở trên.

| Mô hình | Ngày chạy | Lệnh gọi gốc / 100 | Lý tưởng chính xác / 100 | Công cụ lý tưởng / 100 | Căn chỉnh tên công cụ Sonnet | Trung vị | Chi phí báo cáo / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | 5 tháng 10 | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | 3 tháng 10 | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | 3 tháng 10 | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, lần chạy đóng băng tháng 5 | 21 tháng 6 | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

Trong giao thức tháng 5 này, Ling 3.0 VL cho nhiều hành động lý tưởng chính xác và tên công cụ lý tưởng hơn Nex Pro hoặc MiniMax, với trung vị và hóa đơn quan sát thấp nhất. Nex Pro phát nhiều lệnh gọi gốc hơn, trong khi MiniMax căn chỉnh thường xuyên hơn với lựa chọn công cụ của Sonnet. Hóa đơn của Ling bao gồm caching prompt đáng kể và các giá khuyến mãi của Novita; nó không phải một so sánh giá không-cache.

Route của Nex mini đã từ chối **tất cả 100 yêu cầu bằng HTTP 404 trước suy luận** vì nó không thể chấp nhận các công cụ có cấu trúc. Một kiểm tra ngày 5 tháng 10 đã xác thực tái tạo sự từ chối. Chất lượng, độ trễ suy luận và hóa đơn của nó vẫn **chưa được chấm điểm**, thay vì tính các lỗi định tuyến đó là câu trả lời mô hình không chính xác.

Các số đếm lệnh gọi gốc trong bảng cũ hơn này là phạm vi phủ sóng phân phối, không phải các số đếm hợp lệ schema trong bảng tháng 8: Ling 3.0 có một JSON tham số sai định dạng đã lưu trong 90 lệnh gọi gốc của nó. Hai hàng MiniMax đại diện cho các lần chạy có ngày khác nhau và các giao diện khác nhau. Do đó, so sánh trực tiếp 15 hành động lý tưởng chính xác của Ling 3.1 với 22 của Ling 3.0 sẽ không thiết lập một sự thoái hóa giữa các thế hệ mô hình.

[Báo cáo so sánh tháng 5 và xuất xứ lần chạy thô](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) tái tạo bảng này. Thảo luận đầy đủ về giao thức vẫn nằm trong [bài viết Ling 3.0, Nex và MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3).

## Bằng chứng và tái tạo

Các [trường hợp Ling thô](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) và [tạo tác phân tích](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash) đi kèm bài viết này. Các đầu vào đầy đủ được lưu trong `test/llm/freeze/full-replay-7182c21f.json`. Tập lệnh chuẩn bị tái dựng chúng từ revision Git được ghim và ghi lại các hash SHA-256 cho các tệp nguồn, câu hỏi và rubric.

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

Sau khi đặt `OPENROUTER_API_KEY` trong môi trường tiến trình, runner có thể replay các đầu vào đó. README phân tích ghi lại cấu hình nhịp độ và thử lại của lần chạy trực tiếp. Các thông tin xác thực API vắng mặt trong các yêu cầu và báo cáo đã lưu.

```text
Raw Ling cases and summary:
test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash/

Comparison, provenance, rubrics, endpoint metadata, and availability evidence:
test/llm/analysis/2026-10-06-ling31-flash/

Offline report generator:
test/llm/report-ling31-comparison.mjs
```

```powershell
node test/llm/report-ling31-comparison.mjs
node scripts/build-blog.mjs
```

Thẻ: #Ling31Flash #Ling30FlashVL #NexN25 #inclusionAI #DeepSeekV4 #TencentHY3 #GLM52 #Poolside #LagunaXS #MiniMaxM3 #OpenRouter #ToolCalling #BrowserAgent #WebBrain

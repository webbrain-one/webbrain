---
title: >
  Qwen3.8 Flash vs GLM-5.3 Flash: phân khúc mô hình đa phương thức giá rẻ vừa được định nghĩa lại
slug: qwen38-flash-vs-glm53-flash
sortOrder: -270
date: 2026-08-27
readTime: 9 min read
description: >
  Chúng tôi đã kiểm thử Qwen3.8 Flash và GLM-5.3 Flash trên 400 trường hợp browser-agent của WebBrain. Cả hai đều là MoE đa phương thức khổng lồ với đường active nhỏ, ngữ cảnh một triệu token và giá niêm yết gần như tương đương. Qwen thắng về thị giác; GLM thắng về chi phí nhờ khuyến mại ra mắt tạm thời.
excerpt: >
  Qwen3.8 Flash đạt 79 lượt pass nghiêm ngặt về thị giác và median planner 2.55 giây. GLM-5.3 Flash đạt 76 lượt pass thị giác, tuân theo tuyến đầu tiên chuẩn thường xuyên hơn, và chỉ rẻ bằng một nửa khi chương trình khuyến mại ra mắt 50% còn hiệu lực.
titleTag: >
  Qwen3.8 Flash vs GLM-5.3 Flash benchmark trình duyệt - Blog WebBrain
ogTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: 400 bài kiểm thử browser-agent
ogDescription: >
  Hai MoE đa phương thức mới, 400 trường hợp WebBrain, không có lỗi cuối cùng nào. Qwen thắng về chất lượng thị giác và tốc độ văn bản; GLM thắng về chi phí khuyến mại và độ trễ thị giác.
twitterTitle: >
  Qwen3.8 Flash vs GLM-5.3 Flash: phân khúc giá rẻ vừa được định nghĩa lại
twitterDescription: >
  Qwen: 79/100 thị giác và median planner 2.55s. GLM: 76/100 thị giác và lợi thế giá 50% tạm thời. Kiến trúc, giá cả và toàn bộ kết quả WebBrain.
keywords:
  - Qwen3.8 Flash
  - GLM-5.3 Flash
  - OpenRouter
  - multimodal model benchmark
  - browser agent
  - mixture of experts
  - vision language model
  - tool calling
  - cheap AI API
  - WebBrain
tags:
  - Qwen 3.8 Flash
  - GLM-5.3 Flash
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Hai bản phát hành ra mắt chỉ cách nhau vài giờ khiến danh sách multimodal giá rẻ cũ trông như đồ cổ.** Qwen3.8 Flash và GLM-5.3 Flash không phải là những mô hình nhỏ. Chúng là những hệ thống thưa khổng lồ chỉ thực thi một phần nhỏ trọng số của mình cho mỗi token, chấp nhận văn bản, hình ảnh và video, và cung cấp cửa sổ ngữ cảnh cỡ một triệu token. Trên OpenRouter, giá token thông thường của chúng gần như giống hệt nhau. Chúng tôi đã gửi cả hai qua bộ 100 trường hợp text planner và bộ 100 trường hợp vision production của WebBrain: **400 kết quả trường hợp cuối cùng, không có lỗi**. Qwen thắng về chất lượng thị giác và tốc độ văn bản. GLM làm theo gợi ý hành động đầu tiên chuẩn của chúng tôi thường xuyên hơn, trả lời ảnh chụp màn hình nhanh hơn và chỉ rẻ hơn vì giá ra mắt của nó tạm thời được giảm một nửa.
---

## Phán quyết ngắn gọn

Đây đều là những backend một mô hình đáng tin cậy cho một browser agent. Không cái nào cư xử như một checkpoint rẻ tiền.

| Mô hình | Bộ lập kế hoạch văn bản | Thị giác trình duyệt | Lý do tốt nhất để chọn |
| --- | --- | --- | --- |
| **Qwen3.8 Flash** | 97 lệnh gọi tool + 3 câu trả lời văn bản cuối; median 2.55s | **79 lượt pass nghiêm ngặt**, **94.8%** rubric trung bình | Thị giác tổng thể tốt hơn và lập kế hoạch văn bản nhanh hơn nhiều |
| **GLM-5.3 Flash** | **100 lệnh gọi tool**; nhiều tuyến đầu tiên chuẩn hơn | 76 lượt pass nghiêm ngặt, rubric trung bình 93.8%; **median 5.49s** | Ảnh chụp màn hình nhanh hơn và giá khuyến mại ngoại lệ |

Từ quan trọng về giá là **khuyến mại**. Vào ngày 27 tháng 8 năm 2026, [OpenRouter đã niêm yết GLM-5.3 Flash](https://openrouter.ai/z-ai/glm-5.3-flash) ở mức **$0.075 mỗi triệu token đầu vào và $0.25 mỗi triệu token đầu ra**. Đó là mức giảm giá 50% tạm thời kéo dài đến ngày 9 tháng 9 năm 2026. Giá niêm yết dự kiến của nó là $0.15/$0.50, gần giống với [Qwen3.8 Flash](https://openrouter.ai/qwen/qwen3.8-flash) ở mức $0.16/$0.47.

Vì vậy GLM về cơ bản không phải là mô hình giá nửa so với Qwen. Nó là một mô hình có giá tương đương hiện đang dán nhãn khuyến mại ra mắt giảm nửa giá.

## Hai cách khác nhau để khiến một mô hình khổng lồ trở nên rẻ

"Flash" từng ngụ ý một checkpoint dày đặc nhỏ hoặc một mô hình anh em được chưng cất quyết liệt. Hai bản phát hành này chọn con đường thú vị hơn: giữ một hồ năng lực lớn, sau đó làm cho tính toán active trên mỗi token nhỏ hơn nhiều.

| Mô hình | Kiến trúc ngôn ngữ công bố | Active trên mỗi token | Số lớp | Thiết kế ngữ cảnh dài | Ngữ cảnh OpenRouter |
| --- | --- | ---: | ---: | --- | ---: |
| Qwen3.8 Flash | Mô hình chính 125B, cộng với 51B nhúng n-gram và một head dự đoán đa token 4B | **6B** | 48 | Gated DeltaNet + Qwen Sparse Attention | 1,000,000 |
| GLM-5.3 Flash | MoE thưa 320B | **18B** | 45 | linear attention + sparse attention + IndexPool | 1,310,720 được quảng cáo; tuyến provider đạt tối đa gần 1M |

Những con số tổng đó cần bối cảnh. "6B active" không có nghĩa Qwen là một bản tải về 6B, và "18B active" không biến GLM thành checkpoint 18B cỡ người dùng phổ thông. Trọng số vẫn rất lớn. Thứ trở nên nhỏ là **đường nóng**: các tham số và công việc attention được chạm tới khi tạo mỗi token. Đó là điều khiến suy luận được hosted trở nên rẻ và khiến triển khai cục bộ bất thường—offload năng lực lạnh trong khi giữ đường active nhanh—trở nên thú vị.

### Qwen: 6B active, với bộ nhớ được đưa ra khỏi đường nóng

Tuyến production `qwen/qwen3.8-flash` dựa trên bản phát hành mở [Qwen3.8-Flash-Next](https://huggingface.co/Qwen/Qwen3.8-Flash-Next), với các tính năng production như ngữ cảnh 1M mặc định và tools tích hợp sẵn. Qwen gọi Flash-Next là bản xem trước sớm của kiến trúc đứng sau Qwen4.

48 lớp của nó lặp lại mẫu 3:1: ba lớp Gated DeltaNet tiếp theo là một lớp Qwen Sparse Attention, với các khối MoE sau cả hai. DeltaNet nén lịch sử đang chạy vào một state có kích thước cố định; sparse attention định kỳ truy xuất thông tin chính xác từ ngữ cảnh rộng hơn. Chỉ 6B trong số 125B tham số mô hình chính được kích hoạt trên mỗi token.

Ý tưởng kỳ lạ hơn là **bảng nhúng n-gram 51B tham số** bổ sung. Qwen lưu các mẫu cụm từ ngắn hữu ích trong một cấu trúc tra cứu lớn, rẻ để index và dễ offload hơn phép tính transformer thông thường. Năng lực tăng lên mà không buộc mọi tham số phải đi qua bộ tăng tốc ở mỗi token. Đây không phải là mô hình nhỏ. Đây là mô hình lớn được thiết kế để phần lớn kích thước của nó im lặng về mặt tính toán.

### GLM: đường active lớn hơn, nhưng số lớp bằng một nửa tổ tiên của nó

[GLM-5.3 Flash](https://huggingface.co/zai-org/GLM-5.3-Flash) là mô hình đa phương thức gốc đầu tiên trong gia đình GLM-5. Nó có 320B tham số tổng, 18B active trên mỗi token và 45 lớp. Z.ai so sánh điều đó với 355B tổng, 32B active và 92 lớp của GLM-4.5: năng lực lưu trữ tương tự, gần một nửa tham số active và độ sâu xấp xỉ một nửa.

GLM cũng trộn linear và sparse attention. Linear attention duy trì state cục bộ với chi phí thấp; sparse attention truy xuất ngược lại cho ngữ cảnh toàn cục. IndexPool giảm bộ nhớ và độ trễ của chính sparse indexer bằng cách gộp các key của nó, trong khi Manifold-Constrained Hyper-Connections mở rộng đường residual mà không phải trả giá scaling thông thường. [Z.ai báo cáo](https://z.ai/blog/glm-5.3-flash) ít hơn 3× tính toán attention và KV cache trung bình nhỏ hơn 4.4× so với GLM-5.3 đầy đủ.

Cả hai kiến trúc đều đi đến cùng một đề xuất sản phẩm: giữ đủ năng lực tổng cho công việc coding, agent và thị giác hiện đại, nhưng ngừng trả giá mô hình dày đặc để sử dụng nó.

## Giá OpenRouter: gần như ngang nhau sau khuyến mại

OpenRouter tính giá mỗi triệu token vào ngày 27 tháng 8:

| Mô hình | Đầu vào hiện tại | Đầu ra hiện tại | Cache read hiện tại | Đầu vào niêm yết thông thường | Đầu ra niêm yết thông thường |
| --- | ---: | ---: | ---: | ---: | ---: |
| `z-ai/glm-5.3-flash` | **$0.075** | **$0.25** | $0.015 | $0.15 | $0.50 |
| `qwen/qwen3.8-flash` | $0.16 | $0.47 | $0.016 | $0.16 | $0.47 |

Ở giá niêm yết, đầu vào của GLM rẻ hơn sáu phần trăm và đầu ra đắt hơn sáu phần trăm. Với hầu hết khối lượng công việc thực tế, đó là cùng một dải giá. Khoảng cách hai-một hiện tại là một khuyến mại ra mắt, không phải định luật kiến trúc; các quyết định ngân sách dựa trên cột giảm giá nên kèm theo một ngày hết hạn.

Các lần chạy của chúng tôi cũng cho thấy lý do giá niêm yết không phải toàn bộ hóa đơn. Cả hai lần chạy văn bản báo cáo hơn 2.4M cached prompt token vì system prompt và tool schemas của WebBrain được lặp đi lặp lại. Qwen phát ra ít token completion cho text planner hơn, trong khi hai lần chạy vision phát ra gần như chính xác cùng số lượng. Khối lượng công việc cụ thể quyết định giá niêm yết gần giống nhau nào rẻ hơn.

## Chúng tôi đã chạy gì

Cả hai model ID đều được phục vụ qua cùng một tài khoản OpenRouter vào ngày 27 tháng 8 năm 2026.

**Lần chạy LLM thường lệ** sử dụng corpus 100 trường hợp Chrome first-action của WebBrain ở Full tier: prompts Act/Ask hiện tại, tool schemas OpenAI-compatible gốc, temperature 0.15 và không có override reasoning-effort. Nó ghi lại một phản hồi và không thực thi tool. Giá trị chuẩn `idealFirstToolCall` là một gợi ý routing xác định, không phải điểm thành công end-to-end đầy đủ; một mô hình đọc accessibility tree trước khi click một cách an toàn có thể bỏ lỡ gợi ý và vẫn hoàn thành tác vụ live đúng.

**Lần chạy vision** sử dụng 100 ảnh chụp màn hình trình duyệt của WebBrain và khế ước vision production chính xác: prompt sáu phần đã phát hành, temperature 0, tối đa 800 token, các kiểm tra thực tế có trọng số và gating thực tế quan trọng. Một lượt pass nghiêm ngặt đòi hỏi cả bằng chứng có trọng số đủ và mọi thực tế quan trọng.

Hai yêu cầu văn bản Qwen và hai yêu cầu vision Qwen gặp giới hạn tốc độ 429 tạm thời từ upstream. Cả bốn đều thành công khi thử lại. Mọi tệp kết quả cuối cùng đều hoàn chỉnh và không có API key nào được lưu trong kết quả.

Chúng tôi không bao gồm bộ 100 trường hợp multi-turn recovery riêng trong lần chạy này.

## Thị giác: Qwen thắng ba lượt, GLM thắng đồng hồ

| Mô hình | Lượt pass nghiêm ngặt | Rubric trung bình | Median | p95 | Output tokens | Chi phí quan sát được |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79 / 100** | **94.8%** | 8.42s | 13.43s | 45.3K | $0.041 |
| **GLM-5.3 Flash** | 76 / 100 | 93.8% | **5.49s** | **8.92s** | 45.1K | **$0.021 promo** / niêm yết ~$0.042 |

Khoảng cách chất lượng của Qwen là thật nhưng hẹp: ba lượt pass nghiêm ngặt và chưa tới một điểm rubric. Khoảng cách độ trễ của GLM lớn hơn. Nó trả lời một ảnh chụp màn hình sớm hơn khoảng ba giây ở mức median và giữ p95 dưới mức median của Qwen cộng nửa giây.

Đường cong độ khó cho thấy sự khác biệt ba lượt pass đến từ đâu:

| Dải độ khó | Qwen3.8 Flash | GLM-5.3 Flash |
| --- | ---: | ---: |
| Dễ | 70% | **80%** |
| Cơ bản | **85%** | 70% |
| Trung cấp | 85% | 85% |
| Nâng cao | 80% | 80% |
| Thử thách | **75%** | 65% |

Qwen mạnh hơn ở đầu khó và tốt hơn hẳn trên các màn hình xác thực: 5/5 lượt pass nghiêm ngặt so với 2/5 của GLM. GLM thắng hiểu ảnh 5/5 so với 4/5, OCR đa ngôn ngữ 3/5 so với 2/5 và kết quả tìm kiếm 5/5 so với 4/5.

Phần chồng lấn của chúng rất gợi mở. Cả hai pass 72 trường hợp. Chỉ Qwen pass bảy; chỉ GLM pass bốn; cả hai fail 17. Các điểm mù chung là những điểm mù đã tồn tại qua nhiều thế hệ mô hình: **cả hai ghi 0/5 trên modal overlay và 1/5 trên form validation**. Nhiều tham số hơn và attention mới hơn không tự động sửa một lỗi inline nhỏ gắn với trường sai hoặc một hộp thoại mà blocker của nó phải được mô tả chính xác.

## Text planning: Qwen nhanh hơn, GLM làm theo gợi ý thường xuyên hơn

| Mô hình | Lệnh gọi tool | Tên lý tưởng hoặc câu trả lời cuối | Chính xác lý tưởng | Tree trước | Median | p95 | Chi phí quan sát được |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **GLM-5.3 Flash** | **100** | **41** | **13** | 48 | 7.24s | 16.49s | **$0.045 promo** / niêm yết ~$0.089 |
| **Qwen3.8 Flash** | 97 + 3 văn bản cuối | 36 | 12 | 54 | **2.55s** | **11.54s** | $0.057 |

Ba phản hồi văn bản của Qwen là các câu hỏi kiến thức mà hành động cuối mong đợi là `done`; nếu coi chúng là câu trả lời cuối chấp nhận được thì nó có 36 kết quả ideal-name-or-terminal. GLM phát ra một tool có cấu trúc trong mọi trường hợp và đạt 41 tên tool chuẩn.

Các tổng chính xác thấp cần cùng sự thận trọng như mọi bài viết first-action chúng tôi xuất bản. Nhiều lỗi là khác biệt tham số vô hại như dấu gạch chéo cuối, giới hạn đọc tường minh, hoặc mã hóa URL tương đương. Quan trọng hơn, cả hai mô hình thường chọn `get_accessibility_tree` trong khi gợi ý xác định mong đợi một click ngay lập tức. GLM làm điều đó 48 lần và Qwen 54 lần. Trong một vòng lặp trình duyệt live, đọc trước khi hành động thường là khôn ngoan; harness này đo sự tuân thủ dispatch, không phải hoàn thành tác vụ cuối cùng.

Sự khác biệt vận hành rõ ràng hơn là tốc độ. Median 2.55 giây của Qwen là xuất sắc cho một mô hình đa phương thức 6B active mang toàn bộ prompt và tool set của WebBrain. GLM chậm hơn gấp đôi về văn bản, mặc dù nó nhanh hơn đáng kể trên tuyến ảnh chụp màn hình chúng tôi đã kiểm thử. Việc lập lịch của provider, tiền xử lý vision, hành vi cache và kiến trúc mô hình đều đóng góp; "Flash" không phải là một lớp độ trễ phổ quát.

## Danh sách Qwen giá rẻ cũ đã lỗi thời

Năm ngày trước, [so sánh ngân sách sáu mô hình Qwen](/blog/qwen-budget-vision-openrouter) của chúng tôi kết thúc với Qwen3-VL-32B Instruct ở 69 lượt pass nghiêm ngặt và Qwen3-VL-30B-A3B Instruct ở 68. Đó là những kết quả tốt. Chúng đã bị vượt qua bởi hai mô hình đa dụng cũng xử lý lập kế hoạch văn bản nghiêm túc, ngữ cảnh một triệu token, đầu vào hình ảnh và đầu vào video.

| Mô hình | Lượt pass vision | Rubric trung bình | Độ trễ trung bình | Chi phí / 100 trường hợp vision |
| --- | ---: | ---: | ---: | ---: |
| **Qwen3.8 Flash** | **79** | **94.8%** | 8.8s | $0.041 |
| **GLM-5.3 Flash** | 76 | 93.8% | 5.9s | **$0.021 promo** / niêm yết ~$0.042 |
| Muse Glimmer 30B | 73 | 93.3% | 16.1s | $0.098 |
| Qwen3-VL-32B Instruct | 69 | 91.9% | 4.6s | $0.022 |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2s** | $0.024 |

Ở giá khuyến mại hiện tại của GLM, mô hình 320B-A18B mới hơn **rẻ hơn mỗi token so với mọi tuyến Qwen trong bảng ngân sách cũ đó**, đồng thời vượt điểm pass nghiêm ngặt tốt nhất của chúng bảy lượt. Qwen3.8 Flash đắt hơn khoảng hai cent cho mỗi 100 ảnh chụp màn hình so với các chuyên gia instruct cũ, nhưng mua thêm mười lượt pass so với dẫn đầu 32B và thay thế một quyết định mua hàng chỉ-vision bằng một mô hình đa phương thức đa dụng hiện đại.

Không còn lý do tốt để trước tiên chọn các tuyến Qwen3-VL ngân sách cổ lỗ trên OpenRouter. Các ngoại lệ hẹp và đo được: Qwen3-VL-30B-A3B vẫn là người thắng độ trễ ở 2.2 giây, và Qwen3-VL-32B vẫn là lựa chọn hai cent tuyệt đối. Nếu những mili giây hoặc những cent cuối cùng đó là ràng buộc then chốt, hãy giữ chúng. Với một triển khai browser-agent đa dụng mới, thế hệ Flash hiện tại cho bạn bề mặt năng lực lớn hơn và thị giác tốt hơn đáng kể mà không rời khỏi phân khúc ngân sách.

## Bạn nên gọi mô hình nào?

- **Mặc định hosted một mô hình tốt nhất:** Qwen3.8 Flash. Nó thắng chất lượng thị giác nghiêm ngặt, có sàn trường hợp thử thách mạnh hơn và median text planner của nó chưa bằng một nửa của GLM.
- **Giá trị tốt nhất trong thời gian khuyến mại ra mắt:** GLM-5.3 Flash. Nó hơi thua về chất lượng thị giác nhưng nhanh hơn trên ảnh chụp màn hình, phát ra một tool trong mọi trường hợp planner và hiện tại có giá bằng một nửa giá niêm yết dự kiến.
- **Lựa chọn sau khuyến mại tốt nhất:** coi chúng gần như ngang nhau về giá token. Chọn Qwen cho tỷ lệ hit thị giác và độ trễ văn bản; chọn GLM cho độ trễ ảnh chụp màn hình và sự tuân thủ tuyến đầu tiên chuẩn tốt hơn một chút.
- **Thiết lập WebBrain chia đôi tốt nhất hiện nay:** Qwen là text planner nhanh hơn; GLM là sub-call vision nhanh hơn. WebBrain có thể cấu hình các vai trò đó riêng biệt nếu độ trễ quan trọng hơn việc dùng một model ID ở mọi nơi.

Bài học lớn hơn là về kiến trúc. Chỉ số mô hình nhỏ hữu ích không còn là con số trong tên mô hình. Qwen mang hơn một trăm tỷ tham số mô hình chính trong khi kích hoạt sáu tỷ. GLM lưu 320 tỷ trong khi kích hoạt mười tám. Cả hai có thể giỏi hơn nhiều so với các checkpoint ngân sách 8B và 30B của ngày hôm qua mà không buộc mỗi token được tạo đi qua toàn bộ mô hình.

Phân khúc ngân sách không chỉ tốt hơn một chút. Nó trở nên lớn hơn nhiều, hiện đại hơn nhiều và—trong trường hợp tạm thời của GLM—thậm chí rẻ hơn.

## Kết quả thô

```text
test/llm/results/2026-08-27-openrouter-full_chrome_qwen_qwen3.8-flash
test/llm/results/2026-08-27-openrouter-full_chrome_z-ai_glm-5.3-flash
test/vision/results/2026-08-27-openrouter-full_qwen_qwen3.8-flash_production
test/vision/results/2026-08-27-openrouter-full_z-ai_glm-5.3-flash_production
```

Harness benchmark, ảnh chụp màn hình, rubric và các tệp kết quả nằm trong [`test/llm`](https://github.com/webbrain-one/webbrain/tree/main/test/llm) và [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Tags: #Qwen38Flash #GLM53Flash #OpenRouter #MultimodalAI #MixtureOfExperts #VisionLanguageModel #ToolCalling #BrowserAgent #LocalAI #WebBrain

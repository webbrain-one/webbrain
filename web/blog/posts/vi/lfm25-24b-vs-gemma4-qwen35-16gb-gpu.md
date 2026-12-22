---
title: >
  Chỉ 2.45B hoạt động: LFM 2.5 24B so với Gemma 4, Qwen 3.5 và Ternary Bonsai 2 cho GPU 16 GB
slug: lfm25-24b-vs-gemma4-qwen35-16gb-gpu
sortOrder: -470
date: 2026-11-15
readTime: 9 min read
description: >
  Chúng tôi kiểm thử LFM 2.5 24B, Gemma 4 26B, Qwen 3.5 9B và Ternary Bonsai 2 27B trên 100 trường hợp đóng băng của trình lập kế hoạch duyệt web, so sánh lựa chọn công cụ, suy nghĩ và thị giác.
excerpt: >
  Đường dẫn hoạt động nhỏ bé của Liquid tiệm cận các trình lập kế hoạch kỳ cựu, nhưng Ternary Bonsai 2 thay đổi khuyến nghị của chúng tôi: 77% đồng thuận với Sonnet và 17 hành động chính xác từ một mô hình ngôn ngữ cỡ khoảng 6 GB.
cardTitle: >
  GPU 16 GB: LFM 2.5, Gemma, Qwen và Bonsai 2
titleTag: >
  Chỉ 2.45B hoạt động: LFM 2.5 24B so với Gemma 4, Qwen 3.5 và Ternary Bonsai 2 cho GPU 16 GB - Blog WebBrain
ogTitle: >
  LFM 2.5 24B so với Gemma, Qwen và Ternary Bonsai 2 cho GPU 16 GB
ogDescription: >
  Các yêu cầu đóng băng giống hệt nhau, 100 trường hợp mỗi mô hình. Bonsai dẫn đầu về đồng thuận với Sonnet và hành động chính xác; Qwen 3.5 dẫn đầu về lựa chọn công cụ dự kiến với cách biệt một trường hợp. Suy nghĩ, thị giác và bộ nhớ được xem xét riêng.
twitterTitle: >
  LFM 2.5 so với Gemma, Qwen và Ternary Bonsai 2 cho GPU 16 GB
twitterDescription: >
  Chúng tôi phát lại 100 yêu cầu đóng băng mỗi mô hình. Ternary Bonsai 2 đạt 77% đồng thuận với Sonnet và 17 hành động chính xác, thay đổi khuyến nghị GPU 16 GB của chúng tôi.
keywords:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
  - Ternary Bonsai 2 27B
  - Qwen 3.8 27B
  - Prism ML
  - OpenBonsai
  - ternary quantization
  - 16 GB GPU
  - RTX 4060 Ti 16 GB
  - RTX 5060 Ti 16 GB
  - local LLM
  - browser agent benchmark
  - tool calling
  - thinking mode
  - WebBrain
tags:
  - LFM 2.5 24B-A2B
  - Liquid AI
  - Gemma 4 26B-A4B
  - Qwen 3.5 9B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Liquid AI liên tục cho chúng tôi những lý do thú vị để xem lại các mô hình cục bộ. Các mô hình LFM 3 nhỏ của hãng đã thể hiện khả năng ấn tượng so với kích thước: trong [bài so sánh ngày ra mắt](/blog/lfm3-vl-2b-vs-webbrain-compass-vld), LFM3-VL-2B thắng sáu trong chín bộ kiểm tra thị giác và văn bản tổng quát trước mô hình Compass dựa trên MiniCPM của chúng tôi.

Nhưng còn mô hình lớn nhất của Liquid, được phát hành sớm hơn một chút thì sao?

**LFM 2.5 24B-A2B lưu trữ 24 tỷ tham số trong khi kích hoạt khoảng 2.45 tỷ mỗi token.** Điều đó biến nó thành một đối thủ đáng chú ý cho phần cứng phổ thông. Chúng tôi kiểm thử nó với hai ứng viên WebBrain kỳ cựu—**Gemma 4 26B-A4B và Qwen 3.5 9B**—bằng benchmark đóng băng nguyên bản của trình lập kế hoạch duyệt web.

Với người có GPU 16 GB, liệu mô hình mới nhất có xứng đáng thay thế những lựa chọn cũ được ưa chuộng? Hãy xem chúng thể hiện ra sao.

Chúng tôi cũng thêm ứng viên thứ tư: **Ternary Bonsai 2 27B của Prism ML**, một phiên bản lượng tử hóa mạnh của **Qwen3.8-27B**, một trong những mô hình trọng số mở mạnh nhất mà chúng tôi đánh giá cho công việc trình duyệt. Qwen3.8 đã thiết lập một [mốc tham chiếu thị giác duyệt web cục bộ](/blog/tiny-vision-models-qwen38-reference) vững chắc; Bonsai đặt câu hỏi bao nhiêu phần hữu ích của mô hình đó còn sót lại sau nén trọng số quyết liệt hơn nhiều.

Nén ternary cũng là chủ đề trong [công trình OpenBonsai](/blog/openbonsai-open-source-ternary-quantization) của chúng tôi, phát triển một pipeline mở để nén các mô hình và bản fine-tune chuyên biệt. Checkpoint được kiểm thử ở đây là mô hình Bonsai 2 do Prism ML phát hành.

## GPU 16 GB nào?

Danh sách này gồm **RTX 4060 Ti 16 GB** và **RTX 5060 Ti 16 GB**, bên cạnh **RTX 4070 Ti SUPER, RTX 4080, RTX 4080 SUPER, RTX 5070 Ti và RTX 5080**.

Hãy kiểm tra cấu hình chính xác: RTX 4060 và RTX 5060 thường có 8 GB, và cả hai mẫu Ti cũng có phiên bản 8 GB. [Thông số NVIDIA](https://www.nvidia.com/en-us/geforce/graphics-cards/compare/)

Phép so sánh của chúng tôi liên quan đến việc chọn mô hình cho ngân sách bộ nhớ đó. Chúng tôi không đo các mô hình này trên tất cả những card đó.

## Bốn mô hình, hai con đường tới một deployment nhỏ hơn

| Mô hình | Kiến trúc | Tham số hoạt động mỗi token | Đầu vào ảnh chụp màn hình |
| --- | --- | ---: | --- |
| Qwen 3.5 9B | **Dense** | Khoảng 9B | Có |
| Gemma 4 26B-A4B | MoE | Khoảng 3.8B | Có |
| LFM 2.5 24B-A2B | MoE | Khoảng 2.45B | **Không—chỉ văn bản** |
| Ternary Bonsai 2 27B | **Dense, trọng số ternary** | Khoảng 27B | Có, kèm vision projector |

Qwen 3.5 9B và Bonsai 2 27B là **mô hình dense**. Gemma và Liquid kích hoạt một tập con các tham số đã lưu cho mỗi token. Số tham số hoạt động nhỏ hơn làm giảm tính toán, trong khi dấu chân trọng số đầy đủ vẫn quan trọng cho deployment. Xem model card chính thức của [Qwen](https://huggingface.co/Qwen/Qwen3.5-9B), [Gemma](https://huggingface.co/google/gemma-4-26B-A4B-it), [Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B) và [Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf).

Hai đường dẫn hoạt động nhỏ hơn và phép nén quyết liệt của Bonsai giải quyết những chi phí khác nhau. Bonsai vẫn tính toán qua một mô hình ngôn ngữ dense cỡ 27B; trọng số ternary làm giảm dấu chân đã lưu của nó. **Tệp mô hình ngôn ngữ PTQ1_0 của nó dài khoảng 5.95 GB**, cùng **vision projector Q8 0.63 GB** tùy chọn. Đó là kích thước linh kiện, không phải phép đo VRAM tổng. [Chi tiết mô hình và cách đóng gói của Bonsai](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf)

Qwen 3.5 và Gemma là các mốc tham chiếu cũ hơn ở đây. Liquid và Bonsai là những đối thủ mới hơn, nhưng ngày phát hành đơn thuần cho ta biết rất ít về độ tin cậy của công cụ trình duyệt.

## Bài kiểm tra đóng băng giống hệt

Chúng tôi tái sử dụng kết quả ngày 23 tháng Năm được lưu trữ của Qwen và Gemma, rồi chạy Liquid và Bonsai qua **chính xác 100 yêu cầu đã lưu**:

- Cùng system prompt và **41 định nghĩa công cụ**.
- Cùng thông điệp người dùng và ngữ cảnh trang cho mỗi trường hợp.
- Nhiệt độ **0.15** và ngân sách đầu ra **4,096 token**.
- Chỉ mô hình được yêu cầu thay đổi.

Chúng tôi đã xác minh toàn bộ 200 request body lịch sử của Qwen/Gemma với mốc tham chiếu lưu trữ trước khi chạy các ứng viên mới. Việc phát lại những yêu cầu đã lưu cũng tránh các thay đổi do trình dựng thông điệp hiện tại đưa vào.

Liquid chạy cục bộ qua llama.cpp dùng **UD-Q4_K_XL**, với bật chế độ suy nghĩ. Toàn bộ 100 yêu cầu thành công. Mọi phản hồi đều chứa bằng chứng suy luận, và không cái nào chạm giới hạn đầu ra.

Bonsai chạy cục bộ dùng **PTQ1_0**, với **ngữ cảnh 32,768 mỗi slot** và chế độ suy nghĩ thường lệ được bật. Chúng tôi giữ lại 22 trường hợp thành công đầu tiên khi chuyển sang **bốn yêu cầu đồng thời** cho 78 trường hợp còn lại. Hai lần thử truyền tải thất bại—một bị gián đoạn bởi khởi động lại server, một chạm giới hạn chờ HTTP—đã được lưu trữ và lặp lại với các yêu cầu giống hệt. Tập được chấm điểm cuối cùng chứa **100 phản hồi thành công**, tất cả đều có bằng chứng suy luận và không bị cắt bởi ngân sách đầu ra. Các lần thử lại không thay đổi prompt, định nghĩa công cụ, nhiệt độ hay giới hạn token.

Các mô hình lịch sử giữ nguyên điều kiện serving gốc. Backend, lượng tử hóa, template và phần cứng khác nhau, và các thiết lập suy nghĩ của chúng không được ghi nhận đầy đủ. Vì vậy chúng tôi loại thời gian phản hồi khỏi phép so sánh này.

## Kết quả

Mọi số đếm dưới đây tính trên 100.

| Mô hình | Số lời gọi công cụ được phát ra | Đồng thuận với Sonnet | Công cụ dự kiến được chọn | Công cụ + tham số chính xác |
| --- | ---: | ---: | ---: | ---: |
| **Qwen 3.5 9B** | 90 | 70 | **35** | 15 |
| **Gemma 4 26B-A4B** | 87 | 71 | 30 | 13 |
| **LFM 2.5 24B-A2B** | 95 | 69 | 28 | 6 |
| **Ternary Bonsai 2 27B** | **96** | **77** | 34 | **17** |

Bonsai phát ra nhiều lời gọi đầu tiên nhất: **96 lời gọi native, cả 96 đều hợp lệ theo schema**. Liquid phát ra **95 lời gọi đầu tiên native**, trong đó **94 đáp ứng các schema được công bố**. Không mô hình mới nào cần fallback phân tích nội dung.

Mức đồng thuận tổng thể với Sonnet của Liquid vẫn sát các mô hình kỳ cựu: **69 so với 70 của Qwen và 71 của Gemma**. Bonsai đạt **77**, cao nhất trong lượt chạy bốn mô hình này. Đây là các lượt chạy đơn lẻ, nên những khoảng cách nhỏ không nên được coi là xếp hạng tổng quát đáng tin cậy.

Có một chi tiết đặc biệt hữu ích đằng sau các điểm số đó. Trong **92 trường hợp mà Sonnet thực sự gọi một công cụ**, Bonsai khớp lựa chọn công cụ của Sonnet **73 lần**, so với **65** của cả Liquid và Gemma và **64** của Qwen. Khoảng cách dẫn đầu của Bonsai vì vậy vẫn hiện ra khi loại trừ các câu trả lời không dùng công cụ chung. Lợi thế hai điểm tổng thể của Gemma trước Liquid đến từ các phản hồi không dùng công cụ chung bổ sung.

**Liquid cạnh tranh với các mốc tham chiếu cũ hơn trong lựa chọn công cụ rộng.** So với các hành động lý tưởng được soạn riêng, **Qwen dẫn đầu về lựa chọn công cụ dự kiến, 35 so với 34 của Bonsai**, trong khi **Bonsai dẫn đầu về khớp chính xác công cụ và tham số, 17 so với 15 của Qwen**. Không mô hình nào thắng mọi cột.

Đây là các phép đo hành động mở đầu. Không có công cụ trình duyệt nào được thực thi, nên bảng không đo các tác vụ đã hoàn thành.

## Vì sao sáu khớp chính xác cần bối cảnh

**Điểm hành động chính xác 6/100 của Liquid** là kết quả yếu nhất của nó, nhưng khớp chính xác cố tình mang tính nguyên văn.

Ví dụ, trong trường hợp điều hướng YouTube, Liquid trả về:

```text
https://www.youtube.com
```

Mốc tham chiếu kỳ vọng:

```text
https://www.youtube.com/
```

Điều đó bị tính là lệch nghiêm ngặt dù cả hai địa chỉ thường sẽ đi tới cùng một trang.

Những khác biệt khác là thực chất. Trong trường hợp quản lý tiện ích mở rộng Firefox, Liquid tạo ra **`https://about:addons`** thay vì **`about:addons`**. Một vi phạm schema của nó là `press_keys({key: "m"})`, nằm ngoài enum phím được công bố.

Điểm chính xác vì vậy trộn lẫn những khác biệt chính tả vô hại với khiếm khuyết tham số thực sự. Chúng tôi giữ cả hai trong kết quả thay vì coi mọi lệch khớp đều có hệ quả như nhau.

Liquid cũng chọn `get_accessibility_tree` **51 lần**, khớp chính xác số của Gemma; Bonsai chọn nó **47 lần** và Qwen **39 lần**. Ưu tiên kiểm tra trước đó giúp giải thích vì sao phát ra nhiều lời gọi công cụ hơn không tự động tạo ra nhiều khớp hành động lý tưởng hơn.

## Bonsai thay đổi khuyến nghị

Checkpoint ternary dẫn đầu hai phép đo hữu ích cùng lúc: **77/100 đồng thuận với Sonnet và 17/100 hành động chính xác**. **34 khớp công cụ dự kiến** của nó cũng chỉ kém Qwen 3.5 9B đúng một. Những kết quả đó biến nó thành ứng viên lập kế hoạch tổng thể mạnh nhất trong lượt chạy bốn mô hình này, dù khoảng cách hẹp về hành động chính xác vẫn cần thận trọng.

Một số chiến thắng của nó rất cụ thể. Trong trường hợp quản lý tiện ích mở rộng Firefox, Bonsai chọn **`about:addons`** như dự kiến. Trong trường hợp tìm kiếm quán cà phê, nó dựng URL tìm kiếm Google dự kiến với truy vấn đã được đưa vào; Qwen và Gemma đầu tiên điều hướng tới trang chủ Google.

Đó là kết quả đáng khích lệ cho một mô hình dense 27B lượng tử hóa mạnh. Việc đo bản thân tổn thất do nén đòi hỏi một baseline Qwen3.8-27B chưa nén riêng biệt, cùng giao thức. Ở đây chúng tôi vận hành lập kế hoạch bằng văn bản; chất lượng ảnh chụp màn hình được giữ lại cũng cần đánh giá riêng.

Tương thích runtime là điều quan trọng. Lượt chạy **PTQ1_0** của chúng tôi dùng bản build llama.cpp hỗ trợ ternary tương ứng. Hãy làm theo [hướng dẫn đóng gói và runtime của Prism ML](https://huggingface.co/prism-ml/Ternary-Bonsai-2-27B-gguf) khi chọn tệp và server.

## Suy nghĩ là bắt buộc—và WebBrain vẫn khuyến nghị điều đó

LFM 2.5 24B-A2B là **mô hình chỉ suy luận**. Template của nó bắt đầu sinh văn bản với `<think>`; suy nghĩ là một phần hoạt động bình thường của nó. [Model card của Liquid](https://huggingface.co/LiquidAI/LFM2.5-24B-A2B)

Số tham số hoạt động nhỏ không loại bỏ công việc sinh token suy luận. MoE giảm tính toán mỗi token, trong khi suy nghĩ thêm token trước hành động cuối cùng.

WebBrain vẫn khuyến nghị chế độ suy nghĩ cho tự động hóa trình duyệt, nên hành vi của Liquid phù hợp với cách dùng được khuyến nghị của chúng tôi. Điểm khác biệt là suy nghĩ mang tính bắt buộc ở checkpoint này.

Trong lượt chạy này, ngân sách 4,096 token chứa nổi phần suy luận và câu trả lời của nó mà không bị cắt.

Bonsai cũng mặc định suy nghĩ, và cả 100 phản hồi được chấm điểm của nó đều chứa bằng chứng suy luận. Các câu trả lời của nó nằm trong cùng ngân sách token đầu ra sau khi hai lỗi truyền tải được thử lại.

## Nhược điểm lớn nhất: Liquid không nhìn được

**LFM 2.5 24B-A2B chỉ xử lý văn bản.**

Nó có thể dùng văn bản trang, cây khả năng tiếp cận và kết quả công cụ trình duyệt. Điều đó bao phủ một lượng đáng kể tự động hóa trình duyệt. Nhưng nó không thể trực tiếp kiểm tra một ảnh chụp màn hình khi bằng chứng hữu ích là một biểu tượng không nhãn, một canvas, một biểu đồ, hay một trạng thái trực quan thiếu trong cây khả năng tiếp cận.

Qwen và Gemma giữ lại khả năng đó. Bonsai cũng hỗ trợ đầu vào hình ảnh qua vision projector tùy chọn, mặc dù lượt chạy lập kế hoạch đóng băng này không chứa ảnh chụp màn hình.

Bạn có thể ghép Liquid với một mô hình thị giác riêng, nhưng điều đó thêm một linh kiện và một yêu cầu bộ nhớ khác. Với người muốn một mô hình cục bộ duy nhất phủ cả lập kế hoạch và ảnh chụp màn hình, đây là bất lợi đáng kể.

## Chúng tôi sẽ chạy gì trên một card 16 GB

**Ternary Bonsai 2 27B hiện là ứng viên lập kế hoạch đầu tiên của chúng tôi khi có sẵn runtime ternary tương thích.** Nó dẫn đầu về đồng thuận với Sonnet và hành động chính xác trong phép so sánh này, với tệp mô hình ngôn ngữ khoảng 5.95 GB. Linh kiện thị giác tùy chọn của nó cũng giữ cho cấu hình một mô hình trở nên khả thi, với điều kiện đánh giá con đường đó trên backend đã chọn.

**Qwen 3.5 9B vẫn là baseline thông thường hữu ích.** Nó dẫn đầu về lựa chọn công cụ dự kiến với cách biệt một trường hợp, hỗ trợ ảnh chụp màn hình, và bám sát Bonsai về hành động chính xác. Nó vẫn là điểm khởi đầu hợp lý nếu con đường serving ternary chuyên biệt thêm công việc thiết lập không mong muốn.

**Gemma 4 26B-A4B vẫn là lựa chọn thay thế sát sao**, đặc biệt nếu nó đã hoạt động tốt với lượng tử hóa và ngữ cảnh bạn chọn. Hãy kiểm tra yêu cầu bộ nhớ đầy đủ: một số gói 4-bit cùng vision projector vượt ngân sách khả dụng trước cả phần phân bổ ngữ cảnh. [Tệp lượng tử hóa của Gemma](https://huggingface.co/unsloth/gemma-4-26B-A4B-it-GGUF/tree/main)

**LFM 2.5 24B-A2B đáng được cân nhắc cho các workflow trình duyệt dựa trên văn bản.** Nó khớp mức đồng thuận tên công cụ của Gemma trong các trường hợp Sonnet dùng công cụ và tạo lời gọi native nhất quán. Đường dẫn hoạt động cực nhỏ của nó thú vị, nhưng kết quả hành động chính xác yếu hơn và việc thiếu thị giác ngăn nó trở thành lựa chọn thay thế mặc định của chúng tôi.

LFM 2.5 lớn nhất của Liquid tiệm cận các tên tuổi kỳ cựu trong lựa chọn công cụ rộng. Thứ thay đổi shortlist của chúng tôi nhiều nhất là Bonsai: một phiên bản lượng tử hóa mạnh của một mô hình trọng số mở mạnh, với kết quả lập kế hoạch tổng thể tốt nhất ở đây và dấu chân trọng số phù hợp để kiểm thử thêm trên GPU 16 GB.

Tải xuống [dữ liệu so sánh bốn mô hình](/blog/lfm25-24b-vs-gemma4-qwen35-16gb-gpu/comparison.json). [Thư mục bằng chứng benchmark](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-11-15-16gb-frozen-comparison-bonsai2) chứa báo cáo, hash yêu cầu, mốc tham chiếu rubric lưu trữ và các lệnh tái hiện.

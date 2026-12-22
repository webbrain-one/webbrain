---
title: >
  Qwen 3.6 27B so với Laguna XS 2.1 Vision: LLM cục bộ nào tốt hơn?
slug: qwen36-27b-vs-laguna-xs-21-vision
sortOrder: -160
date: 2026-08-05
readTime: 11 min read
description: >
  Qwen 3.6 27B và Laguna XS 2.1 đi theo những con đường hoàn toàn khác nhau để đạt tới AI đa phương thức cục bộ. Chúng tôi so sánh kiến trúc, kết quả planner trên WebBrain, những đánh đổi phần cứng và checkpoint thị giác mới đang thử nghiệm của Laguna.
excerpt: >
  Qwen vẫn là mô hình đa phương thức cục bộ an toàn và sẵn sàng chạy, nhưng cầu nối thị giác MoonViT mới của Laguna XS 2.1 biến MoE 3B-active của Poolside thành một đối thủ đáng gờm—và đưa các mô hình open-weight của Mỹ và Trung Quốc tiến rất gần đến thế đối đầu trực tiếp.
titleTag: >
  Qwen 3.6 27B so với Laguna XS 2.1 Vision - Blog WebBrain
ogTitle: >
  Qwen 3.6 27B so với Laguna XS 2.1 Vision: mô hình cục bộ nào thắng?
ogDescription: >
  Đa phương thức gốc dày đặc so với MoE 3B-active có cầu nối thị giác MoonViT mới: kiến trúc, dữ liệu benchmark WebBrain và phán quyết triển khai cục bộ.
twitterTitle: >
  Qwen 3.6 27B so với Laguna XS 2.1 Vision
twitterDescription: >
  Qwen vẫn là VLM cục bộ an toàn hơn hiện nay. Cầu nối thị giác mới của Laguna biến MoE 3B-active của Mỹ thành một đối thủ đáng gờm.
keywords:
  - WebBrain
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
  - local LLM
  - local VLM
  - NVFP4
  - MoonViT
  - mixture of experts
  - open-weight AI
  - browser agent
tags:
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
lede: >
  **Cho đến nay, Qwen 3.6 27B là câu trả lời dễ dàng.** Nó dày đặc, đa phương thức gốc, có thể lượng tử hóa một cách thực tế cho RTX 5090, và đã được phục vụ thành công trong bài kiểm tra planner cục bộ của chúng tôi. Laguna XS 2.1 nhanh hơn và rẻ hơn trong phép so sánh hosted mới hơn của chúng tôi, nhưng mô hình upstream chỉ có văn bản. [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) mới làm thay đổi hình thái của quyết định đó: Laguna giờ đây là một ứng viên đa phương thức cục bộ thực sự, mặc dù gói thị giác của nó vẫn đang thử nghiệm và chưa phải là bản phát hành phục vụ drop-in.
---

## Câu trả lời ngắn gọn

Nếu bạn muốn một mô hình cục bộ đã được chứng minh cho văn bản, ảnh chụp màn hình và video **ngay hôm nay**, hãy chọn [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B). Nó có tích hợp đa phương thức gốc, hướng dẫn phục vụ trưởng thành, và một con đường NVFP4 thực dụng cho RTX 5090 32GB.

Nếu bạn quan tâm nhất đến tốc độ, hiệu quả agent, và tiềm năng của một mô hình lập trình open-weight của Mỹ nay đã có thể được trao khả năng nhìn, [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) bỗng trở thành một ứng viên mạnh. Kiến trúc MoE của nó là một lợi thế lớn: mô hình lưu trữ 33B tham số nhưng chỉ kích hoạt 3B mỗi token, nên nó có thể dùng ít compute trên mỗi token hơn nhiều so với Qwen dày đặc. Benchmark văn bản cùng payload của chúng tôi đã đặt Laguna ở trên về đồng thuận ngang hàng hành động chính xác, độ trễ trung vị và chi phí replay hosted.

Nhưng đây không phải là một benchmark thị giác mới. Hàng Laguna mà chúng tôi đo là **phi-thị-giác**: tuyến OpenRouter được kiểm thử chỉ chấp nhận văn bản, và bộ bài kiểm tra không gửi hình ảnh nào tới bất kỳ mô hình nào. Checkpoint mới thay đổi bề mặt năng lực của Laguna, không phải các điểm số lịch sử. Suy luận hình ảnh end-to-end và sự tương đương NVFP4 cho gói thị giác cũng vẫn còn đang chờ.

Phán quyết của chúng tôi do đó là:

- **Mô hình đa phương thức cục bộ sẵn dùng tốt nhất:** Qwen 3.6 27B.
- **Kiến trúc tốt nhất cho tiềm năng tốc độ thuần:** Laguna XS 2.1 Vision.
- **Ứng viên thắng tiềm năng sau khi phục vụ và kiểm chứng agent thị giác:** thực sự còn bỏ ngỏ.

## Hai kiến trúc hoàn toàn khác biệt

Hai mô hình này chiếm một chỗ tương tự trong cuộc thảo luận về triển khai cục bộ, nhưng chúng không chi tiêu compute theo cùng cách.

| | Qwen 3.6 27B | Laguna XS 2.1 Vision NVFP4 |
| --- | --- | --- |
| Nền tảng ngôn ngữ | Transformer lai dày đặc | Transformer hỗn hợp chuyên gia (Mixture-of-Experts) |
| Tổng số / tham số hoạt động | 27B / 27B | 33B / 3B mỗi token |
| Độ sâu ngôn ngữ | 64 lớp | 40 lớp |
| Kích thước ẩn | 5,120 | 2,048 |
| Trộn tuần tự | Ba lớp attention tuyến tính Gated DeltaNet cho mỗi lớp attention đầy đủ | Ba lớp attention cửa sổ trượt 512 token cho mỗi lớp attention toàn cục |
| Bố cục chuyên gia | Không có; mọi tham số ngôn ngữ đều thuộc mô hình dày đặc | 256 chuyên gia được định tuyến cộng một chuyên gia chia sẻ; tám chuyên gia được định tuyến được chọn cho mỗi token |
| Ngữ cảnh gốc | 262,144 token | 262,144 token |
| Con đường thị giác | Bộ mã hóa thị giác Qwen tích hợp 27 lớp, 1,152 chiều | Tháp MoonViT đóng băng 27 lớp, 1,152 chiều từ Kimi K2.6 cộng bộ chiếu PatchMerger đã được huấn luyện |
| Cầu nối thị giác–ngôn ngữ | Tích hợp vào kiến trúc sinh có điều kiện đã phát hành của Qwen | 30,679,808 tham số BF16 mới được huấn luyện ánh xạ các đặc trưng thị giác 4,608 chiều đã hợp nhất vào không gian token 2,048 chiều của Laguna |
| Bề mặt đầu vào đã phát hành | Văn bản, hình ảnh và video | Gói thử nghiệm hình ảnh–văn bản; tích hợp phục vụ và xác thực hình ảnh cuối cùng còn đang chờ |
| Hình thái giấy phép | Apache 2.0 | Nền tảng theo OpenMDW-1.1 cộng điều khoản MIT sửa đổi Kimi K2.6 cho tháp thị giác |

[Thẻ mô hình Qwen](https://huggingface.co/Qwen/Qwen3.6-27B) mô tả một mô hình ngôn ngữ dày đặc 27B với 64 lớp. Mẫu lặp lại của nó là ba lớp Gated DeltaNet tiếp theo một lớp attention đầy đủ có cổng. Kiến trúc lai đó cắt giảm chi phí xử lý chuỗi dài mà không định tuyến các token qua các chuyên gia feed-forward khác nhau. Mỗi token vẫn sử dụng nền tảng dày đặc 27B.

Khả năng đa phương thức của Qwen là một phần của kiến trúc mô hình đã phát hành. Bộ mã hóa thị giác 27 lớp của nó sử dụng các trạng thái ẩn 1,152 chiều, các patch 16 pixel, hợp nhất không gian 2x2 và đầu ra 5,120 chiều khớp với nền tảng ngôn ngữ. ID token hình ảnh và video, hành vi của processor và các ví dụ phục vụ đã được nối sẵn vào checkpoint.

[Laguna XS 2.1 của Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) tấn công hiệu quả từ hướng ngược lại. Nó lưu trữ tổng cộng 33B tham số nhưng chỉ kích hoạt 3B mỗi token. Ba mươi trong số 40 lớp của nó sử dụng cửa sổ trượt 512 token; mười lớp sử dụng attention toàn cục. 256 chuyên gia được định tuyến của nó mang lại cho mô hình nhiều chuyên biệt hóa được lưu trữ hơn nhiều so với những gì compute hoạt động gợi ý.

**Thiết kế MoE đó là một điểm cộng, đặc biệt về tốc độ.** Qwen phải chạy nền tảng dày đặc 27B của nó cho mỗi token; Laguna định tuyến mỗi token qua một tập hợp nhỏ các chuyên gia và chỉ kích hoạt 3B tham số. Với một engine phục vụ có định tuyến và kernel MoE hiệu quả, Laguna lẽ ra cần ít compute mô hình ngôn ngữ hơn đáng kể cho mỗi token được tạo và có thể mang lại độ trễ thấp hơn hoặc thông lượng cao hơn. Phép đo hosted của chúng tôi nhất quán với lợi thế kiến trúc đó: Laguna đạt trung vị 1.15 giây so với 2.23 giây của Qwen, với p95 chặt hơn nhiều.

Các con số độ trễ đó đến từ những tuyến cloud, không phải cùng một GPU vật lý. Theo quan điểm của chúng tôi, chênh lệch có thể còn lớn hơn trên một RTX 5090 duy nhất khi Laguna có runtime cục bộ được tối ưu: Qwen phải thực thi một mô hình ngôn ngữ dày đặc 27B cho mỗi token được tạo, trong khi bộ định tuyến của Laguna kích hoạt khoảng 3B. Một phép đối đầu trực tiếp cục bộ cũng sẽ loại bỏ các khác biệt về lập lịch, batching, mạng và tuyến của nhà cung cấp cloud. Đó là kỳ vọng về kiến trúc, không phải kết quả chúng tôi đã đo; gói Laguna Vision vẫn cần con đường phục vụ 5090 end-to-end của nó.

Checkpoint thị giác WebBrain mới giữ nguyên (đóng băng) nền tảng Laguna đó. Nó cũng đóng băng một tháp MoonViT 27 lớp từ [Kimi K2.6 của Moonshot AI](https://huggingface.co/moonshotai/Kimi-K2.6). Thành phần duy nhất mới được huấn luyện là một bộ chiếu 30.68M tham số: chuẩn hóa lớp, hợp nhất patch 2x2, rồi hai phép biến đổi tuyến tính với GELU để biến các đặc trưng MoonViT thành token Laguna. Bộ chiếu được huấn luyện trên 100,000 ví dụ, với tối đa 512 token hình ảnh đã hợp nhất bên trong các chuỗi huấn luyện 2,048 token.

Sự phân biệt đó quan trọng. Qwen là một bản phát hành đa phương thức tích hợp. Laguna Vision là một mảnh ghép mô-đun: nền tảng văn bản Mỹ hiệu quả, một tháp thị giác Trung Quốc, và một cầu nối gọn nhẹ do WebBrain huấn luyện giữa chúng.

## Benchmark WebBrain thực sự nói gì

Bài [benchmark frontier mô hình mở Mỹ–Trung Quốc](/blog/american-chinese-open-model-frontier-gap-benchmark) của chúng tôi đã gửi cùng 100 trường hợp hành động đầu tiên WebBrain tới mười ba tuyến OpenRouter. Điểm chính so sánh hành động đã chuẩn hóa của mỗi mô hình với tất cả mười hai mô hình ngang hàng; không có mô hình tham chiếu đơn lẻ nào đóng vai trò trọng tài.

Dưới đây là các hàng Qwen và Laguna có thể so sánh trực tiếp:

| Chỉ số | Laguna XS 2.1 | Qwen 3.6 27B |
| --- | ---: | ---: |
| Đồng thuận ngang hàng về hành động chính xác | **41.3%** | 38.1% |
| Đồng thuận ngang hàng về tên công cụ | 73.5% | **74.3%** |
| Cuộc gọi hợp lệ schema / được phát ra | **88 / 89** | 83 / 92 |
| Lựa chọn tên công cụ lý tưởng | 31 | **36** |
| Hành động lý tưởng chính xác | 5 | **17** |
| Độ trễ trung vị | **1.15s** | 2.23s |
| Độ trễ p95 | **2.15s** | 19.36s |
| Chi phí phát lại 100 cuộc gọi quan sát được | **$0.073** | $0.670 |
| Đầu vào trên tuyến được kiểm thử | **Chỉ văn bản** | Văn bản, hình ảnh, video |

Đây là một phán quyết không đồng thuận.

Laguna nhanh hơn, rẻ hơn, đáng tin cậy hơn về schema và cao hơn ba bậc về đồng thuận hành động chính xác: thứ bảy so với thứ chín. Qwen chọn công cụ lý tưởng của benchmark thường xuyên hơn và tạo ra nhiều hành động lý tưởng chính xác hơn. Qwen cũng có chín cuộc gọi không hợp lệ schema, phần lớn là các bộ lọc accessibility sai định dạng, trong khi Laguna có một đối số `press_keys` không hợp lệ.

Bảng đó thực tế có thể đánh giá thấp lợi thế tốc độ cục bộ của Laguna. Nó so sánh hai tuyến cloud được host độc lập, nên không thể tách biệt kiến trúc khỏi hạ tầng nhà cung cấp. Trên phần cứng RTX 5090 giống hệt nhau với các kernel NVFP4 trưởng thành như nhau, chúng tôi kỳ vọng MoE 3B-active của Laguna sẽ tách xa hơn khỏi 27B dày đặc của Qwen về tốc độ tạo token. Điều kiện cần thiết đi kèm cũng quan trọng không kém: con đường cục bộ của Qwen đã hoạt động, trong khi phép đo đó của Laguna chưa được chạy.

Bài kiểm tra Laguna với tham chiếu Sonnet đóng băng trước đây của chúng tôi tiêu cực hơn: 65% sự căn chỉnh Sonnet trên tất cả các trường hợp, sáu hành động đầu tiên chính xác và ba tên công cụ sai định dạng. Phán quyết đó công bằng cho tuyến và harness đó, nhưng nó chưa bao giờ là một kết quả thị giác. Mô hình Laguna upstream là text-to-text, endpoint không phơi bày đầu vào hình ảnh, và bài kiểm tra hành động đầu tiên không đo khả năng hiểu ảnh chụp màn hình. Lần chạy lại mười ba mô hình mới hơn cũng vẫn chỉ là văn bản đối với Laguna, nhưng kết quả đồng thuận ngang hàng của nó cho thấy mô hình cạnh tranh hơn so với những gì cách khung một tham chiếu ban đầu gợi ý.

Vì vậy cách đọc công bằng không phải là “Laguna đánh bại Qwen.” Mà là thế này: **nền tảng văn bản của Laguna đã có đủ chất lượng và hiệu quả planner để có mặt trong cuộc thảo luận, trong khi Qwen giữ gói đa phương thức trưởng thành và chính xác hơn.** Thêm một con đường thị giác loại bỏ điểm trừ cấu trúc lớn nhất của Laguna.

## Vì sao checkpoint thị giác thay đổi mọi thứ

Một agent trình duyệt không thể chỉ sống bằng văn bản. Cây accessibility và văn bản trang được trích xuất bỏ lỡ các canvas, biểu đồ, trạng thái lỗi trực quan, các control được chọn, quan hệ bố cục, và các giao diện có ngữ nghĩa kém. Một tuyến Laguna chỉ văn bản có thể là một planner hiệu quả, nhưng không thể là mô hình cục bộ duy nhất của WebBrain.

[Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) thay đổi phương trình sản phẩm đó. Kho lưu trữ giờ đây chứa:

- nền tảng Poolside Laguna XS 2.1 NVFP4 được ghim chính xác;
- một tháp thị giác MoonViT đóng băng 416.9M tham số;
- bộ chiếu PatchMerger hoàn chỉnh 30.68M tham số được huấn luyện trên 100,000 ví dụ;
- dấu vết và nguồn gốc có thể đọc bằng máy cho các artifact đã đóng gói.

Về mặt kiến trúc, cây cầu còn thiếu giờ đây đã tồn tại. Laguna không còn bị loại khỏi danh sách rút gọn mô hình cục bộ đa phương thức chỉ vì checkpoint upstream không thể nhìn.

Điều đó **không** có nghĩa công việc đã hoàn tất. Thẻ mô hình cố ý chưa công bố lệnh phục vụ nào. Cấu hình đa phương thức, tích hợp processor và phục vụ, sự tương đương NVFP4, nạp trên một GPU, và xác thực suy luận hình ảnh cuối cùng vẫn còn bỏ ngỏ. Công thức phục vụ mục tiêu hiện là cấu hình Blackwell RTX PRO 6000 96GB, không phải con đường workstation Qwen 32GB đã được chứng minh. OCR chi tiết mịn, các control nhỏ, GUI grounding và hiệu chỉnh ảo giác cũng cần đánh giá rộng hơn.

Vì vậy “thay đổi mọi thứ” có nghĩa là **Laguna đã đi từ chưa hoàn thiện về cấu trúc sang khả thi về mặt kỹ thuật như một mô hình trình duyệt đầy đủ**. Nó không có nghĩa một checkpoint phát triển chưa được xác thực đã đánh bại Qwen.

## Bạn nên chạy mô hình nào?

| Ưu tiên của bạn | Lựa chọn tốt hơn hiện nay | Lý do |
| --- | --- | --- |
| Một mô hình đa phương thức riêng tư trên RTX 5090 | **Qwen 3.6 27B NVFP4** | Con đường phục vụ cục bộ đã được chứng minh, hỗ trợ hình ảnh/video gốc, và trung vị 1.76s trong lần chạy planner cục bộ trước của chúng tôi |
| Tốc độ token kỳ vọng cao nhất trên cùng RTX 5090 | **Laguna XS 2.1 Vision, khi được tối ưu hóa** | Chỉ 3B tham số ngôn ngữ hoạt động mỗi token; có khả năng nới rộng dẫn trước về tốc độ trên cloud, nhưng chưa được đo cục bộ |
| Compute hoạt động thấp nhất cho văn bản và lập trình | **Laguna XS 2.1** | Chỉ 3B trong 33B tham số hoạt động mỗi token; các bản lượng tử hóa upstream và con đường Mac 36GB được tài liệu hóa |
| Thị giác trình duyệt cục bộ thử nghiệm trên phần cứng Blackwell lớn hơn | **Laguna XS 2.1 Vision NVFP4** | Nền tảng agent hiệu quả cộng thị giác MoonViT, nếu bạn có thể giúp hoàn thiện và xác thực tích hợp phục vụ |
| Hiểu thị giác và video trưởng thành | **Qwen 3.6 27B** | Đa phương thức là gốc, được tài liệu hóa và được Qwen benchmark trên các tác vụ hình ảnh, không gian, tài liệu, agent thị giác và video |
| Hiệu quả văn bản hosted WebBrain đo được tốt nhất | **Laguna XS 2.1** | Đồng thuận hành động chính xác cao hơn, độ trễ trung vị và p95 thấp hơn, và chi phí phát lại quan sát được thấp hơn trong lần chạy cùng payload |
| Độ chính xác hành động lý tưởng WebBrain tốt nhất giữa hai mô hình | **Qwen 3.6 27B** | 36 tên công cụ lý tưởng và 17 hành động lý tưởng chính xác so với 31 và 5 của Laguna |

Sự phân biệt về phần cứng rất quan trọng. MoE 3B-active không có nghĩa chỉ cần lưu trữ 3B tham số. Laguna vẫn mang một nền tảng 33B, và tháp thị giác, bộ chiếu, KV cache, engine phục vụ và độ dài ngữ cảnh đều tiêu tốn bộ nhớ. Nhưng khi gói đã thường trú, số tham số hoạt động thấp là một lợi thế thực sự về compute và tốc độ. Lượng tử hóa và thiết kế runtime nhận thức MoE quyết định bao nhiêu phần của lợi thế lý thuyết đó xuất hiện trên một máy cụ thể.

## Open-weight của Mỹ và Trung Quốc gần như đối đầu trực tiếp

Bức tranh địa chính trị đã thay đổi nhanh chóng. Trong benchmark mười ba mô hình của chúng tôi, các mô hình open-weight Trung Quốc vẫn giữ hai vị trí đầu và sáu trong top chín. Qwen vẫn là khuyến nghị RTX-5090 đơn lẻ tốt nhất của chúng tôi vì nó kết hợp quyền sở hữu, đa phương thức và triển khai thực tế tốt hơn bất cứ thứ gì khác trong bộ.

Laguna XS 2.1 đã thu hẹp phía Mỹ của khoảng cách ngay cả trước khi có thị giác: một mô hình 33B/3B-active xếp thứ bảy, phản hồi trong 1.15 giây ở trung vị và tốn bảy xu cho lần phát lại. Việc trao cho nền tảng đó một con đường đáng tin cậy tới hiểu biết thị giác biến mô hình của Poolside thành một đối thủ thực sự thay vì một chuyên gia chỉ văn bản khéo léo.

Các mô hình open-weight của Mỹ và Trung Quốc giờ đây gần như đối đầu trực tiếp trong cuộc thảo luận về agent cục bộ: Qwen dẫn đầu về sự trưởng thành đa phương thức tích hợp và độ sẵn sàng GPU tiêu dùng; Laguna thách thức về hiệu quả compute hoạt động, độ trễ, chi phí hosted và chuyên biệt hóa agent. Nếu gói thị giác Laguna vượt qua các cổng phục vụ và chất lượng thị giác còn lại, lựa chọn sẽ phụ thuộc vào khối lượng công việc và phần cứng thay vì một khoảng cách năng lực tuyệt đối.

Cũng có một phức hợp hữu ích: bản thân Laguna Vision vượt qua ranh giới quốc gia. Poolside cung cấp nền tảng ngôn ngữ Mỹ, Moonshot cung cấp tháp MoonViT Trung Quốc, và WebBrain cung cấp bộ chiếu và đóng gói. Tiến bộ open-weight đang trở nên vừa cạnh tranh vừa hợp tác cùng lúc.

## Kết luận

**Qwen 3.6 27B vẫn tốt hơn cho hầu hết mọi người hiện nay.** Đó là mô hình nên chọn khi bạn muốn một VLM cục bộ tích hợp, đã được kiểm thử trên GPU lớp 32GB và không thể dành thời gian hoàn thiện một stack phục vụ.

**Laguna XS 2.1 giờ đây là một đối thủ thực sự mạnh.** Kiến trúc MoE của nó không chỉ là một chiêu trò kích thước: việc kích hoạt 3B thay vì 27B tham số ngôn ngữ mang lại cho nó một con đường thực sự để đánh bại Qwen về độ trễ và thông lượng. Hàng planner cùng payload của nó đã nhanh hơn và rẻ hơn so với Qwen, và bộ chiếu MoonViT mới loại bỏ lý do lớn nhất khiến trước đây chúng tôi không thể khuyến nghị nó như một mô hình trình duyệt hoàn chỉnh.

Bài kiểm tra quyết định tiếp theo không còn là một lần phát lại hành động đầu tiên chỉ văn bản nữa. Đó là một benchmark agent thị giác có kiểm soát, end-to-end trên gói NVFP4 hoàn chỉnh: ảnh chụp màn hình, OCR, biểu đồ, trình soạn thảo phong phú, spatial grounding, tính hợp lệ của tool-call, độ trễ và bộ nhớ trên phần cứng cục bộ thực sự. Cho đến lúc đó, Qwen thắng quyết định triển khai—nhưng Laguna đã khiến cuộc đua trở nên thực sự.

Thẻ: #Qwen36 #LagunaXS #Poolside #MoonViT #NVFP4 #LocalLLM #LocalVLM #OpenWeights #BrowserAgent #WebBrain

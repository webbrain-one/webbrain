---
title: >
  Từ 16K đến 50K ảnh chụp màn hình trình duyệt: Fine-Tuning LFM2.5-VL-450M
slug: fine-tuning-lfm25-vl-450m-for-browser-tasks
sortOrder: -230
date: 2026-08-22
readTime: 10 min read
description: >
  Cách WebBrain biến mô hình ngôn ngữ thị giác 450M của Liquid AI thành một chuyên gia trình duyệt bằng bộ dữ liệu đầu tiên gồm 16,646 mẫu đã được rà soát, bộ dữ liệu thứ hai nhắm mục tiêu gồm 50,000 mẫu, LoRA và một bài kiểm tra giữ lại gồm 100 trường hợp.
excerpt: >
  Mô hình 450M thô khởi đầu gần như bằng không với hợp đồng trình duyệt nghiêm ngặt của WebBrain. Hai vòng dữ liệu đã đưa nó lên 44/100 trong gói WebGPU được triển khai—vượt qua một lần chạy LFM 3B và nằm cùng dải với các mô hình Qwen và Gemma lớn hơn nhiều.
titleTag: >
  Fine-Tuning LFM2.5-VL-450M cho Tác vụ Trình duyệt - Blog WebBrain
ogTitle: >
  Từ 16K đến 50K ảnh chụp màn hình: xây dựng WebBrain VL 2 450M
ogDescription: >
  Một ghi chép có thể tái lập về dữ liệu, huấn luyện LoRA, xác thực, xuất ONNX và benchmark trình duyệt đằng sau mô hình thị giác WebGPU 450M của WebBrain.
twitterTitle: >
  Câu chuyện fine-tuning đằng sau WebBrain VL 2 450M
twitterDescription: >
  Mô hình nền: gần như không có lượt đạt nghiêm ngặt. Bộ dữ liệu đầu tiên: 30/100. Bộ dữ liệu 50K: 36/100 với PyTorch và 44/100 trong gói WebGPU được triển khai.
keywords:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - fine-tuning
  - LoRA
  - browser screenshots
  - GUI dataset
  - WebGPU
  - ONNX
  - teacher distillation
tags:
  - WebBrain VL 2 450M
  - LFM2.5-VL-450M
  - Liquid AI
  - LoRA
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Kết quả benchmark đầu tiên đủ tệ để trở nên hữu ích.** LFM2.5-VL-450M mua sẵn có thể khôi phục các mảnh trạng thái trình duyệt, nhưng gần như không bao giờ đáp ứng đúng hợp đồng ảnh chụp màn hình sáu phần của WebBrain. Chúng tôi giữ mô hình nhỏ và thay đổi dữ liệu. Vòng huấn luyện đầu tiên xoay quanh mục tiêu 20K tạo ra 16,646 mẫu được chấp nhận. Vòng thứ hai mở rộng ngữ liệu lên đúng 50,000 ảnh chụp màn hình và nhắm vào các lỗi còn lại. Kết quả được triển khai hiện đạt 44 trong cùng 100 trường hợp giữ lại—và chạy ngay trong trình duyệt qua WebGPU.
---

## Vì sao bắt đầu với LFM2.5-VL-450M?

Cách hiển nhiên để nâng cao chất lượng thị giác là dùng mô hình lớn hơn. Với cơ chế dự phòng cục bộ của WebBrain, câu trả lời đó chưa đầy đủ. Mô hình phải tải xuống trong một phần mở rộng, nằm cạnh khối lượng công việc chính của trình duyệt, giữ ảnh chụp màn hình trên thiết bị và chạy trên các triển khai WebGPU phổ thông.

[LFM2.5-VL-450M của Liquid AI](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) cho chúng tôi một hình khởi đầu hữu ích: một checkpoint đa phương thức thực sự nhỏ, một kiến trúc có thể xuất để suy luận trong trình duyệt, và một dòng mô hình được thiết kế để tinh chỉnh. Checkpoint thô vốn chưa tốt với hợp đồng phản hồi cụ thể của chúng tôi. Đó chính là thử nghiệm.

Mục tiêu được cố ý thu hẹp. Cho trước một viewport trình duyệt 1280×720, tạo ra sáu phần cho một tác tử tự động hóa trình duyệt:

1. mục đích trang và tác vụ hiện tại;
2. văn bản hiển thị chính xác;
3. các điều khiển và trường nhập có thể thao tác;
4. tín hiệu trạng thái, lựa chọn, đang tải hoặc xác thực;
5. các vật cản như modal, lớp đồng ý và thử thách bảo mật;
6. những điều chưa biết, văn bản không đọc được và độ bất định.

Mục tiêu không phải dạy một mô hình 450M toàn bộ thị giác máy tính. Mà là làm cho nó tốt hơn nhiều ở đúng một lời gọi sản xuất này.

## Cổng đánh giá không thay đổi

Chúng tôi đóng băng một bộ 100 trường hợp trước khi chọn checkpoint cuối cùng. Nó bao gồm màn hình xác thực, kết quả tìm kiếm, thanh toán, xác thực biểu mẫu, modal, thông báo toast, trạng thái đang tải, banner đồng ý, bảng điều khiển, biểu đồ, bảng, email, kanban, lịch, bản đồ, ảnh, OCR đa ngôn ngữ, che khuất, thử thách bảo mật và hiệu chuẩn độ bất định.

[Bộ trường hợp này được công khai trên GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Ảnh huấn luyện và xác thực đã được kiểm tra trùng lặp chính xác và trùng lặp cảm nhận với 100 trường hợp đó. Benchmark chỉ được chạy sau khi chọn checkpoint; nó không được dùng làm loss huấn luyện hoặc oracle dừng sớm.

Sự tách biệt đó quan trọng. Nếu không, “44/100” có thể chỉ có nghĩa là mô hình đã học thuộc bài kiểm tra phát hành của chúng tôi.

## Vòng một: mục tiêu 20K, 16,646 mẫu được chấp nhận

Ngữ liệu đầu tiên được lên kế hoạch là một bộ dữ liệu GUI trình duyệt khoảng 20K. Kiểm tra giấy phép, khử trùng lặp, xác thực cấu trúc và rà soát nhãn để lại **16,646 hàng được chấp nhận**:

| Nguồn | Hàng được chấp nhận | Vai trò |
| --- | ---: | --- |
| HuggingFaceM4/WebSight | 9,561 | Bố cục và văn bản trang web rộng |
| Farama Foundation MiniWoB++ | 4,592 | Tác vụ và điều khiển trình duyệt gọn |
| docling-project/ScreenParse | 2,493 | Phân tích màn hình và cấu trúc GUI |
| **Tổng** | **16,646** | Ngữ liệu huấn luyện đóng băng đầu tiên |

Mỗi ảnh chụp màn hình được ghép với system prompt sản xuất của WebBrain và một phản hồi của giáo viên gồm sáu phần. Phản hồi quan trọng không kém hình ảnh: một mô hình có thể nhận ra màn hình đăng nhập nhưng vẫn trượt WebBrain nếu nó bịa nhãn, bỏ sót vật cản hoặc phớt lờ các phần bắt buộc.

Lần fine-tune LoRA đầu tiên này đã đưa kết quả của dòng phát hành từ **0/100 lượt đạt nghiêm ngặt và rubric trung bình 4.17%** lên **30/100 và 70.06%** dưới cùng đường đánh giá PyTorch/Transformers. Điều đó chưa sẵn sàng cho sản xuất, nhưng chứng minh nền nhỏ có năng lực đặc thù tác vụ đáng kể.

## Vòng hai: giữ những hàng hữu ích, nhắm vào các lỗi

Ngữ liệu 50K không vứt bỏ vòng một. Nó giữ lại 16,646 mẫu đã rà soát và thêm **33,354 ảnh chụp màn hình GUI trình duyệt nhắm mục tiêu**, tạo ra đúng 50,000 hàng duy nhất:

| Thành phần | Hàng |
| --- | ---: |
| Ngữ liệu vòng một đã rà soát | 16,646 |
| Ngữ liệu tổng hợp GUI trình duyệt nhắm mục tiêu | 33,354 |
| **Tổng** | **50,000** |

“Tổng hợp” ở đây không có nghĩa là một trình tạo ảnh vẽ các trang web ước lượng. Chúng tôi tạo ra các giao diện trình duyệt HTML/CSS được kiểm soát và kết xuất chúng thành ảnh chụp màn hình trong một trình duyệt thật. Điều đó cho chúng tôi biết chính xác các nhãn, trạng thái, vật cản, điều khiển bị vô hiệu, lớp phủ, độ tương phản và chuỗi đa ngôn ngữ trong mỗi cảnh.

Tỷ lệ nhắm mục tiêu tập trung vào các chế độ lỗi mà vòng một phơi bày: 8,000 mẫu OCR đa ngôn ngữ, 4,500 biểu mẫu, 3,500 trạng thái modal và đồng ý, 3,500 bảng, 2,500 cảnh xác thực, 2,500 trạng thái đang tải, 2,500 bảng điều khiển, 2,500 lịch, 1,500 mẫu che khuất và tương phản, cùng các quan sát trình duyệt chung.

Nhãn giáo viên được tạo chủ yếu bởi `qwen/qwen3.6-35b-a3b`, với 366 nhãn được chấp nhận từ một biến thể Q4 cục bộ. Bộ lọc cấu trúc và grounding đã loại bỏ các đầu ra sai dạng, nhưng nhãn giáo viên vẫn có thể chứa lỗi OCR hoặc ảo giác; trang mô tả bộ dữ liệu nói rõ điều đó.

Phân chia cuối cùng chứa **46,879 hàng huấn luyện và 3,121 hàng xác thực**, được nhóm theo tác vụ/trang web và khử trùng lặp theo danh tính ảnh.

[Bộ dữ liệu 50K được công bố trên Hugging Face](https://huggingface.co/datasets/webbrain-one/webbrain-vl-2-450M-dataset), với xuất xứ theo hàng, siêu dữ liệu phân chia, định danh giáo viên và kiểm tra rò rỉ được ghi trong trang mô tả bộ dữ liệu.

## Huấn luyện chưa tới một phần trăm mô hình

Vòng hai sử dụng fine-tuning LoRA có giám sát trên một RTX 4090 với 24 GB VRAM:

| Thiết lập | Giá trị |
| --- | --- |
| Checkpoint nền | LiquidAI/LFM2.5-VL-450M |
| Tổng tham số | 452,847,616 |
| Tham số LoRA huấn luyện được | 4,128,768, khoảng 0.91% |
| Cấu hình LoRA | rank 16, alpha 32, dropout 0.05 |
| Batch size hiệu dụng | 16 |
| Độ chính xác | BF16 |
| Độ dài huấn luyện | một epoch, 2,929 bước |
| VRAM đỉnh | 23,272 MiB |

Loss xác thực tiếp tục cải thiện đến cuối. Bộ đánh giá hậu huấn luyện tất định đo được 0.326301 ở bước 2,500 và 0.324976 ở bước 2,929, nên chúng tôi chọn checkpoint cuối cùng thay vì dừng sớm.

Chỉ adapter là nhỏ. Sau khi gộp, mô hình phát hành vẫn thuộc cùng lớp 453M tham số như nền của nó; thêm nhiều mẫu huấn luyện làm thay đổi trọng số, không phải số tham số.

## Điều gì thay đổi qua hai vòng

So sánh dòng mô hình sạch nhất dùng cùng bộ đánh giá PyTorch/Transformers:

| Checkpoint | Mẫu huấn luyện | Lượt đạt nghiêm ngặt | Rubric trung bình | Lỗi |
| --- | ---: | ---: | ---: | ---: |
| LFM2.5-VL-450M mua sẵn | 0 | 0/100 | 4.17% | 0 |
| WebBrain V1 | 16,646 | 30/100 | 70.06% | 0 |
| **WebBrain V2** | **50,000** | **36/100** | **74.99%** | **0** |

Vòng dữ liệu đầu tiên tạo ra bước nhảy vọt. Vòng thứ hai tạo ra cải thiện nhỏ hơn nhưng vẫn thực sự trên cùng bộ giữ lại: thêm sáu lượt đạt toàn phần và 4.93 điểm rubric trung bình. Đó là đường cong fine-tuning quen thuộc. Khi một mô hình nhỏ đã học được tác vụ tổng quát và ngữ pháp đầu ra, dữ liệu thêm chủ yếu cải thiện các trường hợp biên khó, chứ không tái tạo bước nhảy đầu tiên.

[benchmark mô hình siêu nhỏ](/blog/tiny-vision-models-qwen38-reference/) trước đó báo cáo checkpoint 450M thô ở 1/100 và 21.6% qua MLX. Đó là stack suy luận và giải mã khác với hàng PyTorch của dòng phát hành ở trên, nên chúng tôi không trừ số này cho số kia. Cả hai phép đo đều kể cùng một câu chuyện thực tế: mô hình chưa fine-tune thấp hơn nhiều so với các checkpoint đặc thù trình duyệt.

## Kết quả triển khai trên WebGPU

Huấn luyện thành công là chưa đủ nếu việc xuất sang trình duyệt sụp đổ. Chúng tôi gộp adapter, xuất mô hình sang ONNX, giữ embeddings và bộ mã hóa thị giác ở FP16 để bảo toàn chi tiết văn bản nhỏ và GUI, rồi lượng tử hóa bộ giải mã đã gộp xuống Q4 đối xứng.

Gói triển khai đã vượt qua một smoke test Transformers.js/WebGPU thật và tạo ra kết quả cổng phát hành này:

| Triển khai | Lượt đạt nghiêm ngặt | Rubric trung bình | Hoàn đủ sáu phần | Lỗi |
| --- | ---: | ---: | ---: | ---: |
| WebBrain V2, PyTorch | 36/100 | 74.99% | — | 0 |
| **WebBrain V2, ONNX Q4/FP16** | **44/100** | **76.24%** | **87/100** | **0** |

![Kết quả lượt đạt nghiêm ngặt cho webbrain-vl-2, ba kích cỡ Qwen 3.5, gemma4-e4b và lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Hàng WebGPU được triển khai được hiển thị cùng các kết quả benchmark mô hình gọn mà chúng tôi dùng trong phần so sánh mở rộng.*

Lượng tử hóa thường không hứa chất lượng cao hơn. Việc sinh tự hồi quy có thể dịch chuyển theo định dạng số, kernel runtime và hành vi giải mã, và trong bộ này những dịch chuyển đó tình cờ vượt qua nhiều ngưỡng nghiêm ngặt hơn. Chúng tôi công bố cả hai hàng thay vì giả vờ rằng một runtime là thuộc tính phổ quát của checkpoint.

[Mô hình đã gộp](https://huggingface.co/webbrain-one/webbrain-vl-2-450M) và [gói ONNX sẵn sàng WebGPU](https://huggingface.co/webbrain-one/webbrain-vl-2-450M-onnx) đều có trên Hugging Face.

## Một chuyên gia 450M so với các mô hình lớn hơn nhiều

Mô hình 450M đã fine-tune làm được điều mà kích cỡ thô không dự đoán nổi. Kết quả 44/100 được triển khai nằm trong cùng dải lượt đạt nghiêm ngặt với Qwen 3.5 2B ở 39/100 và Gemma 4 E4B ở 41/100. Qwen và Gemma vẫn giữ điểm rubric trung bình cao hơn, nên khẳng định đúng là sự ngang tài đặc thù tác vụ, không phải ưu thế phổ quát.

![Biểu đồ phân tán hiệu năng theo tham số cho webbrain-vl-2, Qwen 3.5, gemma4-e4b và lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Với tham số trên trục X và lượt đạt nghiêm ngặt trên trục Y, mô hình 450M đặc thù trình duyệt nằm riêng ở góc trên bên trái. Gemma E4B được hiển thị ở lớp hiệu dụng 4B của nó.*

Kết quả so với LFM2.5-VL-3B còn ấn tượng hơn. Lần chạy 3B trên MLX đạt 0/100 lượt đạt nghiêm ngặt và trung bình 7.76% vì nó liên tục phớt lờ hợp đồng sáu phần đánh số bắt buộc. WebBrain V2 tuân thủ hợp đồng đó đáng tin cậy hơn nhiều và đạt 44/100 dù chỉ có khoảng một phần bảy số tham số.

Điều đó **không** chứng minh 450M là mô hình thị giác mạnh hơn nói chung so với LFM 3B. Nó chứng minh một điều hữu ích hơn cho kỹ thuật sản phẩm: dưới prompt quan sát trình duyệt và bộ chấm điểm chính xác của WebBrain, chuyên gia nhỏ hơn hiệu quả hơn nhiều so với checkpoint mua sẵn lớn hơn.

Xin dành lời khen cho Liquid AI. Một lần fine-tune chỉ có thể bộc lộ năng lực và khả năng thích ứng vốn có trong nền tảng. LFM2.5-VL-450M cho chúng tôi đủ cả hai để xây một chuyên gia trình duyệt hữu ích mà không biến phần mở rộng thành một thiết bị suy luận nhiều gigabyte.

## Một stack WebBrain rẻ hơn nhiều

WebBrain có thể tách lập kế hoạch và thị giác thay vì trả tiền cho một API đa phương thức ở mọi lượt:

1. Chạy vòng văn bản-và-công cụ chính qua một bộ lập kế hoạch giá rẻ như [Poolside Laguna S 2.1 trên OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark/).
2. Định tuyến thiểu số các lời gọi thực sự cần điểm ảnh tới WebBrain VL 2 450M chạy cục bộ qua WebGPU.
3. Tiếp tục củng cố các quan sát tác động cao bằng DOM, khả năng truy cập và trạng thái gốc của trình duyệt.

Bài toán kinh tế rất hấp dẫn. Bản chạy lại bộ lập kế hoạch Laguna S lập luận cao 100 trường hợp mà chúng tôi lưu báo cáo **$0.0227**, trong khi một bản chạy lại bộ lập kế hoạch GPT-5.6 Luna Pro 100 trường hợp riêng biệt báo cáo **$0.228**—gấp khoảng mười lần. Các lần chạy đó dùng phiên bản benchmark khác nhau và không nên xem là so sánh tính phí có kiểm soát, nhưng chúng cho thấy quy mô của mức ngân sách giá rẻ đang có. Giá và hành vi cache của OpenRouter cũng có thể thay đổi.

Phía thị giác cục bộ không cộng thêm hóa đơn token ảnh từ xa sau khi tải mô hình. Điều đó khiến việc chạy WebBrain với một API chỉ văn bản giá rẻ và cơ chế dự phòng ảnh chụp màn hình cục bộ riêng tư trở nên khả thi, với chi phí bộ lập kế hoạch quan sát được thấp hơn khoảng một bậc độ lớn so với một tuyến được lưu trữ vốn đã tiết kiệm như Luna, mà không từ bỏ hoàn toàn khả năng khôi phục thị giác.

Nếu bạn có thể chạy một mô hình đa phương thức cục bộ mạnh hoặc thích một API thị giác hàng đầu, những lựa chọn đó vẫn tuyệt vời. Vấn đề là chúng không còn là cách hợp lý duy nhất để trao cho một tác tử trình duyệt đôi mắt.

## Thử nghiệm đã dạy chúng tôi điều gì

Nhiều tham số hơn là một prior đa dụng mạnh mẽ. Dữ liệu tốt hơn là một prior đặc thù sản phẩm mạnh mẽ.

Mô hình 450M mua sẵn chưa đủ tốt cho hợp đồng ảnh chụp màn hình của WebBrain. 16,646 mẫu được chấp nhận đầu tiên đã dạy nó tác vụ. Ngữ liệu 50K mở rộng các trạng thái trình duyệt khó và cải thiện kết quả giữ lại một lần nữa. Việc xuất ONNX đã bảo toàn—và trong lần chạy phát hành này còn cải thiện nhẹ—hành vi trong runtime mà người dùng thực sự sẽ chạy.

Đó là sức mạnh của fine-tuning: không làm 450M bằng 4B ở mọi mặt, mà làm 450M giỏi khác thường ở đúng công việc mà hệ thống của bạn cần.

Thẻ: #WebBrain #LFM25VL #LiquidAI #FineTuning #LoRA #WebGPU #ONNX #BrowserVision #LocalAI #TeacherDistillation

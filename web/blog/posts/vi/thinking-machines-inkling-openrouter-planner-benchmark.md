---
title: >
  Inkling đưa sự trở lại open-weight của Mỹ thực sự trở nên đa phương thức
slug: thinking-machines-inkling-openrouter-planner-benchmark
sortOrder: -120
date: 2026-07-23
readTime: 10 min read
description: >
  Chúng tôi đã kiểm thử Thinking Machines Inkling qua OpenRouter trên benchmark planner trình duyệt đóng băng 100 trường hợp của WebBrain, sau đó kiểm tra khả năng hiểu hình ảnh và âm thanh của nó.
excerpt: >
  Inkling tạo ra 96 lời gọi hợp lệ và chọn công cụ lý tưởng 45 lần, đồng thời đạt mức căn chỉnh 73% với Sonnet. Suy luận tối đa không giúp ích—nhưng đầu vào hình ảnh và âm thanh hoạt động khiến bản phát hành open-weight 975B của Mỹ này hoàn thiện một cách khác thường.
titleTag: >
  Benchmark planner OpenRouter của Thinking Machines Inkling - Blog WebBrain
ogTitle: >
  Inkling đưa sự trở lại open-weight của Mỹ trở nên đa phương thức
ogDescription: >
  96 lời gọi hợp lệ, 45 lựa chọn công cụ lý tưởng, 73% căn chỉnh Sonnet, cùng các phép thử hình ảnh và âm thanh thành công. Bài kiểm thử OpenRouter độc lập của chúng tôi về Thinking Machines Inkling.
twitterTitle: >
  Thinking Machines Inkling: planner đóng băng, thị giác và kiểm thử âm thanh
twitterDescription: >
  96 lời gọi hợp lệ, 45 lựa chọn công cụ lý tưởng và 73% căn chỉnh Sonnet. Suy luận tối đa không cải thiện kết quả, nhưng độ rộng phương thức của Inkling mới là câu chuyện thật.
keywords:
  - WebBrain
  - Thinking Machines
  - Inkling
  - OpenRouter
  - open-weight model
  - American AI
  - multimodal AI
  - audio model
  - browser agent
  - tool calling
  - Poolside Laguna
tags:
  - Thinking Machines
  - Inkling
  - Poolside Laguna
lede: >
  **Thinking Machines Inkling** là một kiểu bản phát hành open-weight của Mỹ khác biệt: 975B tham số tổng, 41B tham số hoạt động, giấy phép Apache 2.0 thoáng, và đầu vào gốc của văn bản, hình ảnh, âm thanh. Tại thời điểm ra mắt, nó có vẻ là mô hình open-weight lớn nhất của Mỹ xét theo tổng số tham số, mặc dù nhãn đó phụ thuộc vào cách định nghĩa "của Mỹ" và "mở". Chúng tôi đã chạy tuyến OpenRouter qua benchmark hành động đầu tiên đóng băng 100 trường hợp của WebBrain, lặp lại với suy luận tối đa, và thêm các phép thử nhỏ về hình ảnh và âm thanh. Kết quả không phải một nhà vô địch điểm planner mới. Nó là thứ thú vị hơn: một mô hình rộng, dễ phân tích, thường tiếp cận đúng họ công cụ, xử lý cả ba phương thức đầu vào được quảng cáo, và khiến sự hồi sinh open-weight gần đây của Mỹ ít mang tính lý thuyết hơn nhiều.
---

## Thinking Machines đã phát hành gì

[Thẻ mô hình của Inkling](https://thinkingmachines.ai/model-card/inkling/) mô tả một mô hình hỗn hợp chuyên gia thưa gồm 66 lớp với **975B tham số tổng và 41B tham số hoạt động**. Mỗi lớp kích hoạt sáu trong 256 chuyên gia được định tuyến cộng hai chuyên gia chia sẻ, với sự kết hợp hybrid giữa attention cục bộ và toàn cục.

| Thông số Inkling | Giá trị chính thức |
| --- | ---: |
| Tham số tổng / hoạt động | 975B / 41B |
| Dữ liệu huấn luyện | 45T token |
| Phương thức đầu vào | Văn bản, hình ảnh, âm thanh |
| Phương thức đầu ra | Văn bản |
| Độ dài ngữ cảnh chính thức | Tối đa 1M token |
| Giấy phép | Apache 2.0 |
| Yêu cầu triển khai BF16 | Ít nhất 2TB VRAM |
| Yêu cầu triển khai NVFP4 | Ít nhất 600GB VRAM |

Hỗn hợp tiền huấn luyện 45T token cũng bao gồm video, mặc dù giao diện được phát hành chấp nhận văn bản, hình ảnh và âm thanh thay vì video. Trên OpenRouter, tuyến khả dụng phơi bày **524,288 token** ngữ cảnh, không phải con số một triệu token đầy đủ.

Đây là điểm phân biệt quan trọng so với nhiều bản phát hành mở gần đây. Inkling không chỉ là một mô hình văn bản với bộ thích ứng thị giác nằm trên lộ trình. [Bài viết ra mắt của Thinking Machines](https://thinkingmachines.ai/news/introducing-inkling/) và API trực tiếp phơi bày đầu vào hình ảnh và âm thanh ngay hôm nay. Đầu ra âm thanh không được hỗ trợ; Inkling lắng nghe và trả lời bằng văn bản.

## Hồ sơ benchmark chính thức rất rộng

Thinking Machines nói rõ rằng Inkling **không phải mô hình mạnh nhất trên mọi benchmark**. Tuyên bố của họ là độ rộng: suy luận, lập trình, sử dụng máy tính, sử dụng công cụ, thị giác, âm thanh, và khả năng fine-tune trong một checkpoint open-weight duy nhất.

Một số kết quả độc lập được chọn từ thẻ mô hình chính thức:

| Đánh giá chính thức | Inkling |
| --- | ---: |
| Humanity's Last Exam, văn bản | 29.7 |
| Humanity's Last Exam, công cụ | 46.0 |
| SWE-bench Verified | 77.6 |
| SWE-bench Pro Public | 54.3 |
| Terminal-Bench 2.1 | 63.8 |
| MCP Atlas | 74.1 |
| Toolathlon | 45.5 |
| IFBench | 79.8 |
| MMMU Pro | 73.5 |
| MMAU âm thanh | 77.2 |
| VoiceBench | 91.4 |

Những con số đó đủ mạnh để biện minh cho một kiểm thử agent độc lập, nhưng không nên nhầm lẫn chúng với kết quả của chúng tôi. Thinking Machines đánh giá với `effort=0.99` và `temperature=1.0`; các quỹ đạo lập trình có thể dùng tới 256K token. WebBrain đóng băng một bài toán hành động đầu tiên ngắn hơn và xác định hơn nhiều.

## Chúng tôi đã kiểm thử gì

Chúng tôi đã sử dụng chính xác model id trên OpenRouter:

```text
thinkingmachines/inkling
```

Tuyến này quảng cáo đầu vào văn bản, hình ảnh và âm thanh, các công cụ có cấu trúc, điều khiển suy luận, và cửa sổ ngữ cảnh 524,288 token. Tại thời điểm kiểm thử, [OpenRouter liệt kê](https://openrouter.ai/thinkingmachines/inkling) một nhà cung cấp ở mức:

```text
input:      $1.00 per million tokens
output:     $4.05 per million tokens
cache read: $0.17 per million tokens
```

Bản phát lại đóng băng của WebBrain chứa 100 chỉ dẫn trình duyệt, 41 công cụ khả dụng, và cùng một system prompt đã dùng trong các kiểm thử mô hình cục bộ gần đây của chúng tôi. Mọi mô hình phải chọn hành động đầu tiên; nó không có một quỹ đạo duyệt web đầy đủ để phục hồi từ một mở đầu yếu.

Chúng tôi giữ nguyên các giá trị mặc định của harness:

```text
temperature: 0.15
max output:  4,096 tokens
concurrency: 4
reference:   Claude Sonnet 4.6
freeze:      baseline-2026-05-23.json
system hash: 5c4fac1387025050
```

Đây cố ý không phải bản tái tạo scaffold chính thức của Thinking Machines. Nó trả lời một câu hỏi sản phẩm hẹp hơn: **mô hình được lưu trữ có thể chuyển giao một cách đáng tin cậy hành động trình duyệt đầu tiên của WebBrain không?**

## Kết quả đóng băng: hợp lệ và thường đúng họ công cụ

| Chỉ số | Suy luận mặc định | Suy luận tối đa |
| --- | ---: | ---: |
| Yêu cầu hoàn thành | 100 / 100 | 100 / 100 |
| Lỗi API | 0 | 0 |
| Lời gọi được phân tích | 96 | 95 |
| Lời gọi hợp lệ theo schema | 96 | 95 |
| Hành động lý tưởng chính xác | 16 | 18 |
| Tên công cụ lý tưởng | **45** | 42 |
| Khớp tên công cụ với Sonnet, mọi trường hợp | **73%** | 72% |
| Khớp Sonnet, các trường hợp dùng công cụ | **75.0%** | 72.8% |
| Độ trễ trung vị | 1.27s | **1.23s** |
| Độ trễ P95 | 3.78s | **2.85s** |
| Thời gian thực, concurrency 4 | 38.68s | 38.50s |
| Khoản phí quan sát trên tài khoản | $0.282 | $0.307 |

Lần chạy mặc định cho kết quả tốt hơn. Suy luận tối đa thêm hai khớp chính xác, nhưng mất một lời gọi được phân tích, ba khớp tên công cụ lý tưởng, một khớp Sonnet, và 2.2 điểm phần trăm trên tập hợp con dùng công cụ. Nó cũng tạo ra một giá trị ngoại lệ tệ nhất 7.84 giây.

Đáng nói hơn, mức sử dụng suy luận được báo cáo gần như không thay đổi: khoảng 4.55K token trong toàn bộ lần chạy mặc định và 4.57K với `reasoning_effort=max`. Với các tác vụ chuyển giao ngắn này, cài đặt nỗ lực tối đa của OpenRouter không tạo ra một lượt suy nghĩ sâu hơn có ý nghĩa—hoặc Inkling đơn giản không cần điều đó. Dù thế nào, **tăng cường suy nghĩ không phải là nâng cấp tự động ở đây**.

## Tại sao 45 công cụ lý tưởng mà chỉ 16 hành động chính xác?

Chỉ số nghiêm ngặt nhất của chúng tôi so sánh toàn bộ hành động đầu tiên, bao gồm cả các tham số của nó. Inkling thường chọn đúng công cụ dự định trong khi chọn URL, truy vấn, hoặc hình dạng tham số khác. Điều đó tạo ra một điểm trúng tên công cụ hữu ích mà không có điểm trúng hành động chính xác.

Phân phối mặc định của mô hình cũng cho thấy một thiên kiến thực dụng:

```text
get_accessibility_tree  40
navigate                22
clarify                 11
read_page                5
execute_javascript       5
no tool                  4
other tools             13
```

Đó là một prior hợp lý của agent duyệt web. Inkling thường xuyên kiểm tra cây accessibility trước khi hành động và sử dụng công cụ chuyên dụng `clarify` khi một yêu cầu chưa được xác định đủ rõ.

Các trường hợp mơ hồ phơi bày lý do một điểm số nổi bật không thể kể toàn bộ câu chuyện. Inkling chọn tên công cụ lý tưởng của chúng tôi trong bảy trên tám prompt mơ hồ, nhưng chỉ khớp tên công cụ Sonnet trong lịch sử ở hai trường hợp. Trong nhiều trường hợp đó, việc hỏi rõ người dùng thông tin còn thiếu là hành vi sản phẩm được ưa thích hơn ngay cả khi nó khác với vết tham chiếu.

Vì vậy kết luận của chúng tôi thuận lợi hơn con số 73% đơn thuần: **Inkling rất dễ chuyển giao**. Các lỗi hành động đầu tiên còn lại của nó thường là bất đồng về tham số và chính sách hơn là cú pháp công cụ bị hỏng.

## Một phép thử ngữ cảnh cố ý hẹp

Người dùng yêu cầu chúng tôi không biến điều này thành một cuộc đua mô hình rộng khác. Do đó chúng tôi chỉ đưa vào hai tham chiếu cục bộ liên quan: ThinkingCap, một biến thể INT4 của Qwen 3.6 27B, và Gemma 4 31B QAT.

| Chỉ số đóng băng | Inkling qua OpenRouter | ThinkingCap 27B INT4 | Gemma 4 31B QAT |
| --- | ---: | ---: | ---: |
| Phân tích / hợp lệ | **96 / 96** | 91 / 91 | 95 / 95 |
| Hành động lý tưởng chính xác | 16 | **19** | **19** |
| Tên công cụ lý tưởng | **45** | 35 | 37 |
| Khớp Sonnet, mọi trường hợp | 73% | **77%** | **77%** |
| Khớp Sonnet, trường hợp công cụ | 75.0% | 76.1% | **78.3%** |
| Độ trễ trung vị | 1.27s | 2.25s | **0.55s** |

Bảng này **không phải so sánh cùng điều kiện**. Inkling là một tuyến OpenRouter từ xa do nhà cung cấp quản lý ở concurrency bốn. ThinkingCap và Gemma chạy cục bộ với các mức lượng tử hóa khác nhau, ở các mức concurrency khác nhau, thông qua vLLM; lần chạy cũ hơn của Gemma cũng dùng đường dẫn gọi văn bản kế thừa thay vì công cụ có cấu trúc gốc.

Bài học hữu ích hạn chế nhưng rõ ràng. Inkling không vượt qua cả hai tham chiếu cục bộ về căn chỉnh Sonnet hay hành động chính xác. Nó dẫn đầu cả hai về số lời gọi hợp lệ và lựa chọn công cụ lý tưởng. Lợi thế của nó không phải một cú quét benchmark sạch—mà là chuyển giao có cấu trúc đáng tin cậy kết hợp với phạm vi phương thức và ngữ cảnh rộng hơn nhiều.

## Thị giác và âm thanh hoạt động ngay hôm nay

Chúng tôi đã thêm hai phép thử năng lực nhỏ bên ngoài bộ kiểm thử chỉ-văn-bản đóng băng. Đây là các smoke test, không phải benchmark thay thế.

### Phép thử hình ảnh

Chúng tôi gửi một ảnh chụp màn hình của trang nhập mật khẩu và yêu cầu Inkling mô tả trang và xác định trạng thái chặn. Nó trích xuất đúng định danh tài khoản, nhận ra trường mật khẩu trống, đọc lỗi xác thực, xác định hộp kiểm và các điều khiển điều hướng, và kết luận rằng xác thực mật khẩu đang chặn tiến trình.

Phản hồi bắt đầu sau 7.59 giây và hoàn tất trong 9.98 giây. Tuyến này báo cáo chi phí khoảng **$0.0062** cho yêu cầu hình ảnh.

### Phép thử âm thanh

Chúng tôi tổng hợp một thông điệp nonce nói ngắn chứa một đối tượng và một mã bốn chữ số, gửi trực tiếp tệp WAV tới OpenRouter, và yêu cầu một câu trả lời cứng nhắc gồm một dòng. Inkling trả về:

```text
OBJECT=lantern; CODE=7429
```

Mã chính xác và đối tượng đều đúng. Tổng độ trễ là 1.85 giây, với chi phí được báo cáo dưới **$0.0005**. Đây chỉ là một phép thử phiên âm-và-chỉ dẫn sạch, nhưng nó xác minh rằng tuyến production chấp nhận và hiểu âm thanh thay vì chỉ quảng cáo điều đó.

Âm thanh là một yếu tố khác biệt thực sự ở đây. Cả điểm planner đóng băng lẫn số tham số của chúng tôi đều không nắm bắt được giá trị của việc một mô hình open-weight có thể kiểm tra một trang, nghe một đoạn âm, suy luận, và gọi công cụ mà không phải chuyển giao tác vụ qua nhiều mô hình chuyên biệt.

## Bức tranh open-weight của Mỹ đã thay đổi

Trong một thời gian dài, các mô hình mở chi phí thấp và hữu ích cục bộ tốt nhất trong kiểm thử của chúng tôi đến chủ yếu từ các phòng thí nghiệm Trung Quốc. Các bản phát hành Mỹ gần đây cuối cùng đang khiến phát biểu đó bớt tuyệt đối.

Các mô hình tập trung lập trình của Poolside là tín hiệu mạnh đầu tiên. [Bài kiểm thử Laguna S 2.1](/blog/poolside-laguna-s-openrouter-planner-benchmark/) của chúng tôi đã tìm thấy một tuyến 118B-A8B cực kỳ rẻ với hành vi planner đáng tin. [Laguna M.1](/blog/poolside-laguna-m1-openrouter-planner-benchmark/) đã mở rộng công thức đó lên 225B tổng và 23B tham số hoạt động. [Bài kiểm thử Laguna XS](/blog/poolside-laguna-xs-openrouter-planner-benchmark/) trước đó của chúng tôi ít ấn tượng hơn nhiều, nên đây không phải một bài thể hiện lòng tự hào: các kết quả vẫn phải vượt qua những kiểm thử độc lập.

Inkling kéo dài xu hướng theo một hướng khác. Poolside nhỏ gọn khi chạy, ưu tiên lập trình, và chỉ văn bản. Thinking Machines đã phát hành một mô hình đa năng lớn hơn rất nhiều với khả năng hiểu hình ảnh và âm thanh. Nó quá lớn để triển khai trên workstation thông thường, nhưng cũng là mô hình open-weight hoàn thiện nhất của Mỹ mà chúng tôi từng kiểm thử.

## Những điểm yếu đáng kể

Độ rộng của Inkling không làm các đánh đổi biến mất:

- **Triển khai cục bộ ở quy mô hạ tầng.** Ít nhất 2TB VRAM cho BF16 hoặc 600GB cho NVFP4 đặt nó vượt xa một máy tính để bàn, kể cả RTX 5090.
- **OpenRouter chỉ có một tuyến nhà cung cấp.** Điều đó làm giảm dự phòng định tuyến và khiến trải nghiệm lưu trữ phụ thuộc vào một backend duy nhất.
- **Âm thanh chỉ ở chiều đầu vào.** Nó hiểu giọng nói và âm thanh, nhưng không tạo ra âm thanh.
- **Giới hạn một triệu token chính thức không phải giới hạn lưu trữ.** OpenRouter phơi bày 524,288 token trong quá trình kiểm thử của chúng tôi.
- **Suy luận tối đa không cải thiện kết quả đóng băng.** Cài đặt mặc định mạnh hơn và rẻ hơn một chút.
- **Đây không phải điểm hành động đầu tiên tốt nhất trong kho lưu trữ của chúng tôi.** Lập luận của Inkling nằm ở sự hoàn thiện và chuyển giao công cụ đáng tin cậy, không phải ngôi vô địch benchmark.

Giá cả hấp dẫn so với các mô hình lưu trữ frontier, nhưng không thuộc hạng siêu rẻ của Poolside. Việc sử dụng đầu ra nặng ở $4.05 mỗi triệu token có thể cộng dồn. Các prompt đóng băng của chúng tôi hưởng lợi từ nhiều lần đọc cache phía nhà cung cấp; mức chênh lệch tín dụng tài khoản thực tế là $0.282 cho mặc định và $0.307 cho suy luận tối đa.

## Phán quyết

Inkling vượt qua phép thử quan trọng nhất đối với một mô hình tham vọng như vậy: độ rộng của nó là thật.

Nó hoàn thành mọi yêu cầu mà không có lỗi API, tạo ra 96 lời gọi có cấu trúc hợp lệ, chọn công cụ lý tưởng của chúng tôi thường xuyên hơn hai tham chiếu cục bộ hẹp, hiểu một ảnh chụp màn hình UI thật, và giải mã đúng một chỉ dẫn âm thanh tổng hợp. Tăng nỗ lực suy luận đã không giúp ích, và mức căn chỉnh 73% với Sonnet không biến nó thành planner WebBrain tốt nhất.

Đó vẫn là một màn ra mắt mạnh mẽ. Sự kết hợp giữa trọng số Apache 2.0, 41B tham số hoạt động, ngữ cảnh lưu trữ nửa triệu token, thị giác, âm thanh, và sử dụng công cụ vững chắc là điều hiếm thấy. Sau các bản phát hành Laguna mạnh hơn của Poolside, Inkling là bằng chứng tiếp theo cho thấy AI open-weight của Mỹ không còn vắng mặt trong cuộc trò chuyện về các mô hình nghiêm túc.

Các thư mục kết quả đóng băng:

```text
test/llm/results/2026-07-23-inkling-openrouter-default_chrome_thinkingmachines_inkling_frozen
test/llm/results/2026-07-23-inkling-openrouter-max_chrome_thinkingmachines_inkling_frozen
```

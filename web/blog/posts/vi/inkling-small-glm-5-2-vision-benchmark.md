---
title: >
  Hai cách để ban cho một model mở đôi mắt: Inkling Small vs GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  Chúng tôi đã chạy cùng một probe thị giác UI WebBrain đóng băng trên Thinking Machines Inkling Small qua OpenRouter và trên một bản hybrid GLM-5.2 Vision đầy đủ chạy ở bốn GPU RTX PRO 6000 Blackwell tại RunPod.
excerpt: >
  Cả hai model đều đọc đủ 12 chuỗi mục tiêu và tìm ra blocker đăng nhập thực sự. Inkling Small nhanh hơn và chính xác hơn với các tín hiệu focus và trạng thái lỗi; bản dẫn xuất GLM-5.2 Vision tự host đã chứng minh rằng một mảnh ghép thị giác của bên thứ ba có thể khiến backbone 744B-class thuần văn bản thực sự hữu ích trên ảnh chụp màn hình.
titleTag: >
  Benchmark UI Inkling Small vs GLM-5.2 Vision - Blog WebBrain
ogTitle: >
  Inkling Small vs GLM-5.2 Vision: cùng một bài kiểm tra UI đóng băng
ogDescription: >
  Đa phương thức gốc gặp một mảnh ghép thị giác mở: một ảnh chụp màn hình, một prompt đóng băng, OpenRouter vs bốn GPU RTX PRO 6000 Blackwell.
twitterTitle: >
  Inkling Small vs GLM-5.2 Vision trên cùng một ảnh chụp màn hình UI
twitterDescription: >
  Cả hai đạt 12/12 trên các chuỗi hiển thị. Inkling thắng ở các chi tiết trạng thái hình ảnh; mảnh ghép thị giác bên thứ ba của GLM vẫn vượt qua bài kiểm tra agent trình duyệt cốt lõi.
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **Đây là so sánh giữa hai con đường rất khác nhau tới đa phương thức.** Thinking Machines đã huấn luyện Inkling Small như một model văn bản-hình ảnh-âm thanh gốc: một MoE 276B tham số với 12B hoạt động. Bản phát hành GLM-5.2 gốc chỉ thuần văn bản, nhưng trọng số mở cho phép Baseten gắn tháp thị giác MoonViT của Kimi K2.6 thông qua một projector nhỏ đã được huấn luyện; một checkpoint cộng đồng sau đó nén đủ model đầy để phục vụ trên bốn GPU RTX PRO 6000 Blackwell 96 GB. Chúng tôi gửi cho cả hai đúng cùng một ảnh chụp màn hình đăng nhập Google, cùng system prompt, cùng tin nhắn người dùng, cùng temperature và cùng giới hạn đầu ra. Cả hai đều đọc trang. Inkling Small tạo ra mô tả trạng thái trình duyệt tốt hơn, còn GLM-5.2 Vision mang lại kết quả có ý nghĩa sinh thái hơn: mảnh ghép mở thực sự hoạt động.
---

## Bản tóm tắt

Ảnh chụp màn hình chứa một thử thách mật khẩu Google với mười hai chuỗi mục tiêu, một chip tài khoản, một trường mật khẩu trống, một viền xác thực màu đỏ, một biểu tượng cảnh báo màu đỏ, một nút `Next` trông như đã bật, và một chevron nhỏ khiến chip tài khoản có thể tương tác.

Cả hai model:

- đã đọc đủ **12/12 chuỗi mục tiêu**, bao gồm địa chỉ email;
- xác định mục đích của trang;
- đọc chính xác thông báo xác thực `Enter a password`;
- nhận ra biểu tượng cảnh báo;
- suy ra rằng mật khẩu trống mới là blocker thực sự;
- không bịa ra văn bản hiển thị nào;
- bỏ lỡ affordance dropdown của chip tài khoản; và
- trả lời `Unknowns: None`, mặc dù mỗi model đều bỏ lỡ ít nhất một chi tiết đáng kể.

Inkling Small làm tốt hơn ở phần trạng thái hình ảnh còn lại. Nó báo cáo viền input màu đỏ và coi trường mật khẩu được focus một cách đúng đắn. GLM bỏ qua viền và đánh dấu trường là không được focus. Inkling cũng trả kết quả sớm hơn nhiều trên route host mà chúng tôi kiểm thử.

| Chỉ số trên ảnh chụp màn hình đóng băng | Inkling Small | Hybrid GLM-5.2 Vision |
| --- | --- | --- |
| Chuỗi hiển thị | **12 / 12** | **12 / 12** |
| OCR email | Đúng | Đúng |
| Chip tài khoản được nhận là dropdown | Bỏ lỡ | Bỏ lỡ; gọi nó là trường email |
| Giá trị mật khẩu | Trống đúng | Trống đúng |
| Trạng thái focus của mật khẩu | **Đúng** | Sai |
| Trạng thái lỗi màu đỏ | **Viền + biểu tượng + văn bản chính xác** | Biểu tượng + văn bản chính xác; bỏ lỡ viền |
| Blocker thực sự | Đúng | Đúng |
| Văn bản hiển thị bịa | 0 | 0 |
| Bất định trung thực | Thất bại: `None` | Thất bại: `None` |
| Thời gian tới token đầu tiên | **3.60s** | 15.64s |
| Tổng thời gian phản hồi | **5.13s** | 21.63s |

Đó là một chiến thắng của Inkling Small trên fixture này. Nó không phải bảng xếp hạng thị giác phổ quát, và cột độ trễ đặc biệt không so sánh được: Inkling chạy qua một route OpenRouter do provider quản lý, trong khi GLM chạy trên deployment RunPod chuyên dụng một lần của chúng tôi. Kết quả hữu ích là hình dạng năng lực, không phải vương miện tốc độ tổng hợp giữa host và tự host.

## Chúng tôi thực sự đã kiểm thử gì

### Inkling Small: đa phương thức gốc

[Thinking Machines mô tả Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small) như một **MoE tổng 276B, hoạt động 12B** được huấn luyện với công thức tương tự và cùng stack post-training có khả năng mở rộng như Inkling 975B. Bản preview chính thức báo cáo kết quả cho các tác vụ văn bản, thị giác và âm thanh. Kiến trúc Inkling rộng hơn không có encoder theo nghĩa thông thường của các tháp chuyên biệt: các patch hình ảnh và biểu diễn âm thanh đi vào một mô hình tự hồi quy chung thay vì được bắt vít vào một model văn bản đã hoàn thiện.

Chúng tôi đã kiểm thử đúng model id trên OpenRouter:

```text
thinkingmachines/inkling-small
```

[OpenRouter liệt kê route](https://openrouter.ai/thinkingmachines/inkling-small) với 276B tổng / 12B hoạt động tham số và cửa sổ ngữ cảnh 524K. Đây là kiểm thử route host; không phải deployment trọng số tự host.

### GLM-5.2 Vision: các thành phần mở được ghép sau huấn luyện

Con đường của GLM gần như là điều ngược lại về mặt kiến trúc.

[Bản phát hành GLM-5.2-Vision của Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) bắt đầu với **backbone văn bản GLM-5.2 tổng 744B / hoạt động 40B**, đóng băng nó, đóng băng tháp thị giác MoonViT 27 lớp từ Kimi K2.6, và chỉ huấn luyện một **projector PatchMerger 49.5M tham số** ở giữa. Kết quả chấp nhận hình ảnh mặc dù checkpoint Z.ai GLM-5.2 upstream chỉ thuần văn bản.

Đầu tiên chúng tôi thử dùng bản phát hành NVFP4 thuần đó. Deployment 256K đã xác thực của nó yêu cầu bốn GPU B200, và bản build FP8 đầy đủ yêu cầu tám B200 hoặc tám H200. Topology đó không khả dụng với chúng tôi khi chạy bài kiểm thử.

Thay vào đó, chúng tôi dùng checkpoint cộng đồng đã công bố:

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[Model card của nó](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision) mô tả toàn bộ assembly 753B với đủ 256 expert nguyên vẹn. Nó lưu 64 expert ưu tiên cao nhất mỗi lớp ở NVFP4, 192 expert còn lại ở định dạng NF3 tùy biến, và các lớp non-expert ở BF16 phục vụ như MXFP8. Checkpoint dài khoảng 342 GB và có công thức bốn card đã xác thực cho GPU SM120 96 GB.

Sự phân biệt đó đủ quan trọng để nói thẳng:

> Kết quả của chúng tôi là cho **hybrid MXFP8 + NVFP4 + NF3 cộng đồng**, không phải checkpoint thuần-NVFP4 chính thức của Baseten.

Tháp thị giác và projector đến từ bản phát hành Baseten, nhưng numeric của trọng số văn bản và runtime phục vụ khác nhau. Một lần chạy B200 thuần-NVFP4 sau này có thể tạo ra độ trễ khác và, có khả năng, các câu trả lời khác.

## Probe đóng băng

Chúng tôi tái sử dụng `test/vision-probe.mjs` và fixture chính xác từ các vòng thị giác trước của mình:

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

Prompt buộc sáu mục ngắn:

1. mục đích trang;
2. các chuỗi hiển thị chính xác;
3. các input cùng trạng thái giá trị/focus/vô hiệu hóa;
4. các tín hiệu trạng thái như lỗi và overlay;
5. các blocker; và
6. các điều không biết một cách trung thực.

Cả hai request đều dùng:

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

Phạm vi này hẹp hơn MMMU, CharXiv hay một benchmark computer-use đầy đủ. Nó đặt ra một câu hỏi sản phẩm mà các bộ đó không hỏi: **model có thể biến một ảnh chụp màn hình trình duyệt thành mô tả trạng thái ngắn gọn, đúng nghĩa đen mà một agent lập kế hoạch cần không?**

## Hai câu trả lời

Các dòng quan trọng của Inkling Small là:

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

Đó là chuỗi trạng thái hình ảnh quan trọng: giá trị trống, focus, viền đỏ, biểu tượng cảnh báo, thông báo chính xác, blocker.

GLM-5.2 Vision viết:

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

GLM nắm được trạng thái ngữ nghĩa nhưng mất hai chi tiết hình ảnh. Input được hiển thị với nhãn nổi đang hoạt động và viền focus/lỗi màu đỏ, nên `focused: no` là nhận định sai. Phản hồi cũng bỏ hẳn viền đỏ. Quan sát về `Next` của nó tuy nhiên hữu ích: nút trông đã bật về mặt hình ảnh, nhưng bấm vào không thể tiến lên khi mật khẩu còn trống.

Không model nào hiểu định danh tài khoản là một dropdown. Inkling gọi nó là một pill tài khoản; GLM gọi nó là trường email. Cả hai đều đọc `esokullu@gmail.com` hoàn hảo, nhưng không model nào chuyển chevron nhỏ hướng xuống thành một affordance có thể tương tác. Với một agent trình duyệt, OCR và nhận diện affordance là hai năng lực tách biệt. Đọc nhãn không cho planner biết rằng bấm vào nó sẽ mở phần chọn tài khoản.

## Vì sao việc GLM lỡ một phần vẫn là một chiến thắng thực sự

Sẽ thật dễ để quy điều này về "Inkling thắng 5,1 giây so với 21,6 giây." Như vậy bỏ lỡ phần thú vị.

Inkling Small được huấn luyện để hiểu hình ảnh. GLM-5.2 thì không. Năng lực thị giác của nó tồn tại vì nhiều thành phần được phát hành độc lập có thể ghép lại:

1. Z.ai phát hành trọng số văn bản GLM-5.2.
2. Moonshot phát hành tháp thị giác MoonViT mạnh cùng Kimi K2.6.
3. Baseten huấn luyện và phát hành một projector nhỏ nối hai model đóng băng.
4. Một maintainer cộng đồng đóng gói lại toàn bộ model thành checkpoint hybrid bốn GPU và cung cấp runtime tùy biến.

Hệ cuối cùng đã đọc mọi chuỗi, diễn giải lỗi xác thực, và xác định đúng blocker ngay trong probe WebBrain đóng băng đầu tiên. Nó làm điều đó mà không phải huấn luyện lại chung backbone ngôn ngữ khổng lồ và encoder thị giác.

Đó là một lập luận mạnh cho trọng số mở như một tính chất của hệ sinh thái, không chỉ là một ô tích tải xuống. Route OpenRouter gốc của GLM-5.2 vẫn thuần văn bản, nhưng gia đình model không còn bị giới hạn thực tế vào văn bản đối với những operator sẵn lòng triển khai bản dẫn xuất. Cùng con đường tổng quát đó cuối cùng có thể mang lại cho các bản phát hành thuần văn bản từ DeepSeek hay Tencent một thị giác hữu ích, mặc dù "gắn một tháp và huấn luyện một projector" không phải bảo đảm chất lượng. Alignment, tokenization, dữ liệu, huấn luyện projector, kernel suy luận và đánh giá vẫn quan trọng.

## Inkling Small chứng minh điều gì

Inkling Small là kết quả sản phẩm sạch hơn.

Nó có chưa tới một nửa số tham số hoạt động của GLM và khoảng một phần ba tổng số tham số, vậy mà vẫn giữ được cách đọc trạng thái hình ảnh mạnh hơn trên trang này. Điều đó không chứng minh nhỏ thắng lớn; nó cho thấy vì sao số tham số là một proxy tồi khi con đường huấn luyện đa phương thức khác nhau. Huấn luyện hình ảnh gốc cho Inkling cách đọc tốt hơn về focus và các tín hiệu xác thực mã hóa bằng màu so với chính mảnh ghép GLM làm sau đó này.

Điều này cũng củng cố câu chuyện trọng số mở của Mỹ. Các bản phát hành Laguna gần đây của Poolside đã làm cho model mở Mỹ đáng tin cậy hơn nhiều trong lập kế hoạch văn bản giá rẻ. Thinking Machines giờ đang bổ sung năng lực hình ảnh và âm thanh gốc ở cấp độ tổng quát rộng hơn nhiều. Inkling Small vẫn khổng lồ theo chuẩn phần cứng tiêu dùng, nhưng 12B hoạt động là một mục tiêu phục vụ có ý nghĩa, và bảng benchmark chính thức đặt nó ở vị trí đáng ngạc nhiên là gần với Inkling đầy đủ trong một số đánh giá lập luận và đa phương thức.

Vẫn còn các điểm cần thận trọng. Chúng tôi kiểm thử route preview host, không phải trọng số cục bộ. Một ảnh chụp màn hình không thể thiết lập độ bền OCR, lập luận về biểu đồ, hiệu năng UI đa ngôn ngữ, hay hành vi dưới các phần cắt ảnh. Model cũng bỏ lỡ chevron tài khoản và thất bại trong chỉ dẫn bất định của prompt.

## Ghi chú triển khai từ lần chạy GLM

Phía tự host không phải một endpoint quản lý một lệnh. Chúng tôi triển khai trên **RunPod Secure Cloud** dùng bốn GPU NVIDIA RTX PRO 6000 Blackwell Server Edition, mỗi cái 96 GB.

Lần boot đầu tiên bao gồm:

- tải về 213 tệp checkpoint, khoảng 342 GB;
- cài plugin `glm52_vision` nhỏ từ repository checkpoint;
- nạp khoảng 84,93 GiB trọng số mỗi GPU;
- tạo một pool KV FP8 508.955 token ở độ dài model tối đa 250K; và
- biên dịch và làm nóng các kernel tùy biến NF3, MXFP8, sparse-attention và collective.

Image thị giác GHCR dựng sẵn của publisher từ chối các pull ẩn danh trong lần chạy của chúng tôi. Vì vậy chúng tôi dùng runtime base công khai `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` và cài plugin thị giác của repository vào bên trong Pod. Khi endpoint đã khỏe mạnh, nó phơi ra một API `/v1/chat/completions` chuẩn tương thích OpenAI.

Chúng tôi lưu kết quả cục bộ, dừng workload GPU, và xóa Pod benchmark cùng volume 500 GB của nó. Đây là một deployment chuyên dụng một lần, nên chúng tôi cố ý không trình bày hóa đơn thiết lập của nó như thể đó là giá model mỗi request so sánh được.

## Lỗi lặp lại: sự đầy đủ tự tin

Cả hai câu trả lời đều kết thúc bằng:

```text
6) Unknowns: None.
```

Nhưng không câu trả lời nào đầy đủ. Cả hai đều bỏ lỡ chevron của chip email, và GLM còn bỏ lỡ viền đỏ và trạng thái focus. Đây chính xác là lý do prompt thị giác của WebBrain yêu cầu unknowns: một agent lập kế hoạch nên biết khi nào một diễn giải hình ảnh là không chắc chắn.

Các model thay vào đó coi `Unknowns` như một ô cần đóng lại. Hành vi đó nguy hiểm hơn một lỗi OCR đơn giản vì nó không cho planner downstream lý do nào để đối chiếu DOM hay cây accessibility. Vì vậy một agent production nên tiếp tục hợp nhất thị giác với các lượt đọc trang có cấu trúc thay vì coi một caption ảnh chụp màn hình tự tin là sự thật nền.

## Phán quyết

**Inkling Small thắng ảnh chụp màn hình đóng băng này.** Nó sánh kịp recall văn bản hiển thị hoàn hảo của GLM, nắm được nhiều hơn cách xử lý lỗi, đúng về trạng thái focus, và trả kết quả nhanh hơn nhiều trên route chúng tôi kiểm thử.

**GLM-5.2 Vision vẫn vượt qua bài kiểm tra hệ quả.** Một bản dẫn xuất mở của bên thứ ba đã trao cho một backbone 744B-class thuần văn bản khả năng hiểu ảnh chụp màn hình hoạt động được. Hybrid cộng đồng không chính xác về hình ảnh bằng Inkling Small ở đây, nhưng đủ chính xác để giúp một planner trình duyệt: văn bản chính xác, mục đích trang đúng, lỗi đúng, blocker đúng, không nhãn bịa.

Kết luận rộng hơn đáng khích lệ cho cả hai phía của hệ sinh thái model mở. Các bản phát hành Mỹ đang trở nên thực sự cạnh tranh và đa phương thức gốc. Các backbone mở Trung Quốc ngày càng đủ mạnh — và đủ mở — để trở thành nền tảng cho những năng lực mà route API gốc của chúng không phơi ra. Khoảng cách đang thu hẹp, nhưng con đường thì quan trọng: huấn luyện đa phương thức gốc đã tạo ra câu trả lời tốt hơn hôm nay; phép ghép mở mới làm cho câu trả lời đáng ngạc nhiên đó có thể tồn tại.

Các tạo tác thô:

- [Kết quả Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Đánh giá Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [Kết quả GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [Đánh giá GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [Ghi chép triển khai GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>Giới hạn phương pháp.</strong> Một ảnh chụp màn hình là một probe, không phải benchmark thị giác tổng quát. Nó hữu ích vì fixture đồng thời kiểm tra OCR chính xác, trạng thái biểu mẫu, xác thực mã hóa màu, các blocker ngữ nghĩa và một chevron nhỏ có thể tương tác. Một trang khác có thể đảo ngược một xếp hạng hẹp. Kết quả ủng hộ việc định tuyến và các kiểm thử tiếp theo; nó không thiết lập một hệ thống phân cấp đa phương thức phổ quát.
</div>

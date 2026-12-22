---
title: >
  Vòng 3: Xiaomi MiMo V2.5 bước vào shootout thị giác — và gia nhập câu lạc bộ "Unknowns: None"
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  Vòng benchmark mô hình thị giác thứ ba cho agent trình duyệt. MiMo-V2.5 của Xiaomi — mô hình được xem là "triển vọng" trong ghi chú nghiên cứu của chúng tôi — ngồi vào cùng probe với cùng màn hình đăng nhập Google. OCR mạnh, token hình ảnh đắt, không có độ bất định được hiệu chuẩn.
excerpt: >
  Phần tiếp theo mang tính thực nghiệm của bài suy đoán về MiMo tuần trước. Cùng probe, cùng màn hình đăng nhập Google, cùng prompt. MiMo ở IQ3_S xử lý rất tốt OCR và trích xuất trạng thái ở đẳng cấp của Qwen 3.6 — nhưng cùng Nemotron và Gemma viết "Unknowns: None" thay vì đánh dấu sự mơ hồ của viền đỏ. Chi phí token ngang với nhóm đắt nhất; độ trễ thuộc một đẳng cấp khác. Cộng thêm một nâng cấp probe để các mô hình suy luận lớn không còn vướng timeout headers mặc định của fetch.
titleTag: >
  Vòng 3: Xiaomi MiMo V2.5 bước vào shootout thị giác — và gia nhập câu lạc bộ "Unknowns: None" - Blog WebBrain
ogTitle: >
  Vòng 3: Xiaomi MiMo V2.5 đối đầu shootout thị giác — flagship omni-modal có soán ngôi Qwen 3.6?
ogDescription: >
  MiMo-V2.5 ở IQ3_S làm rất tốt OCR và trích xuất trạng thái nhưng gia nhập câu lạc bộ 'Unknowns: None' cùng Nemotron và Gemma. Chi phí token ngang Qwen 27B-dense — nhóm đắt nhất. Bài suy đoán gặp các con số thực nghiệm.
twitterTitle: >
  Vòng 3: Xiaomi MiMo V2.5 bước vào shootout thị giác
twitterDescription: >
  OCR mạnh, yếu về độ bất định, đắt về token. Phần tiếp theo thực nghiệm của bài suy đoán về MiMo.
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  Một tuần trước, chúng tôi đã viết [ghi chú nghiên cứu về MiMo V2.5 của Xiaomi](/blog/mimo-v25-pro-vs-flash) và gọi đây là ứng viên triển vọng cho WebBrain — multimodal ngay từ thiết kế, ngữ cảnh dài, benchmark của hãng rất mạnh. Bài viết này là phần tiếp theo thực nghiệm: cùng probe như [vòng 2](/blog/vision-shootout-round-2), cùng màn hình đăng nhập Google, cùng prompt. Suy đoán đã đứng vững trên hầu hết các trục. Trên đúng trục mà agent trình duyệt coi trọng nhất, MiMo lại gia nhập câu lạc bộ sai.
---

## Thiết lập, một lần nữa

Vẫn là `test/vision-probe.mjs` trong repo, vẫn là prompt chú thích có cấu trúc 6 phần đi kèm với sub-call thị giác của WebBrain, vẫn là bức ảnh đó (màn hình đăng nhập Google với trường mật khẩu đang được focus, viền lỗi màu đỏ, và chip email kèm chevron dropdown). MiMo-V2.5 được nạp ở **IQ3_S** trên `llama.cpp` (`localhost:8080`), tổng 308B tham số ở ~3.0 bpw — mức lượng tử hóa nhỏ nhất hợp lý vừa khít trên cỗ máy chúng tôi dùng để kiểm thử. Chạy với `chat_template_kwargs.enable_thinking: false` VÀ `think: false` VÀ `thinking: false`; MiMo tuân thủ một trong số đó và không phát ra token suy luận trong suốt lời gọi thị giác.

## Một khúc quanh: nâng cấp probe

Lần thử đầu tiên: `UND_ERR_HEADERS_TIMEOUT`. `fetch` của Node (undici) chỉ chờ tối đa 5 phút cho các header phản hồi trước khi bỏ cuộc. Với một mô hình 308B-IQ3_S có prefill multimodal, riêng việc đánh giá prompt đã có thể vượt qua ngưỡng đó — server không phát header cho tới token sinh đầu tiên, mà token sinh đầu tiên thì chỉ xuất hiện sau khi nhúng ảnh cộng thêm vài nghìn token prefill trên một bản lượng tử hóa bị nghẽn băng thông bộ nhớ.

Sửa trong hai dòng: bỏ `fetch` và dùng thẳng `node:http`, vốn không có timeout header mặc định. Tiện thể khi đã chỉnh ở đó, probe còn có thêm output streaming (để bạn thấy token lần lượt xuất hiện thay vì ngồi nhìn một process treo), tách riêng việc bắt `reasoning_content` (MiMo và họ DeepSeek-R1 phát các delta suy luận trên kênh riêng, tách khỏi output hiển thị), và một bảng `timings` cho thấy số token/giây của prompt-eval và predict khi server cung cấp. Probe trong repo giờ xử lý tự động toàn bộ những điều này — không cần cờ, không cần mổ xẻ.

Đây đúng là loại việc mà bài vòng 2 đã đánh dấu là việc của tương lai: *"Hành vi X bao nhiêu phần thuộc về mô hình và bao nhiêu phần thuộc về engine / bản lượng tử hóa?"* Probe phải trung thực về cả hai. Giờ thì nó trung thực.

## Những gì MiMo làm đúng

OCR và trích xuất trạng thái rơi vào đẳng cấp của Qwen 3.6, và đó chính là đẳng cấp đáng để rơi vào:

- **Toàn bộ 12 chuỗi nhìn thấy được**, nguyên văn, kể cả `esokullu@gmail.com` không lệch một ký tự nào. Độ trung thực ngang Qwen 3.5/3.6 — tốt hơn rõ rệt so với các lỗi OCR kiểu `esokullullu` của Gemma.
- **Trạng thái lỗi màu đỏ**: nêu ra cùng lúc viền, biểu tượng dấu chấm than và thông điệp "Enter a password" — bộ ba trực quan đầy đủ, không chỉ một phần.
- **Người cản đường ngữ nghĩa được suy ra**: "password field is empty and showing an error state... requires a password to proceed." Cách đặt vấn đề đúng cho một planner.
- **Mục đích trang**: "Google account password verification page." Một dòng, chính xác. Không văn hoa.

## MiMo đứng ở đâu trong bảng

### Chi phí token hình ảnh: ngang với nhóm đắt nhất

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — gần như ngang Qwen 27B-dense

Bộ mã hóa thị giác của MiMo (một patch tokenizer phái sinh từ Qwen2.5-VL ở độ phân giải này) rơi vào cùng khoảng đắt đỏ như Qwen 27B-dense. Gấp ~9.7 lần con số 574 của Gemma, cao hơn Nemotron ~53%. Nếu bạn trả tiền theo từng token hình ảnh ở một endpoint được host sẵn, MiMo và họ Qwen-dense là những lựa chọn đắt nhất trên bảng này.

### Độ trễ: bị nghẽn bởi bản lượng tử hóa

Với KV cache hoàn toàn nguội, TTFB chỉ-văn-bản là 93 giây cho một prompt 27 token — đó là sàn trên phần cứng này khi chạy 308B ở IQ3_S, và đó là tiếng nói của mô hình/bản lượng tử hóa chứ không phải engine. Khi prompt đã được cache (`cached_tokens: 5553` trên tổng 5557 ở lượt chạy nóng), lời gọi thị giác trả về 209 token hoàn tất trong 61 giây. Độ trễ thị giác khi cache nguội không được đo sạch vì lần thử đầu bị timeout, nhưng ngoại suy từ tốc độ đánh giá prompt và kích thước prompt, hãy chờ cái gì đó trên hai phút cho multimodal nguội — thừa sức để vướng timeout header mặc định của `fetch`, và đó chính xác là điều đã xảy ra.

Để so sánh, Qwen 3.6-35B-A3B mất 5.3s đầu-cuối trên cùng phần cứng ở vòng 2. MiMo ở IQ3_S thuộc một đẳng cấp độ trễ khác.

### Phân loại affordance: bỏ sót dropdown

Chip email — `esokullu@gmail.com` kèm một chevron nhỏ — về mặt cấu trúc là một dropdown. MiMo bắt đúng văn bản ở §2 nhưng không phân loại chip đó thành input ở §3:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

Cùng một lỗi bỏ sót như Gemma, Qwen 27B-dense và Qwen 3.6-A3B (chỉ nhắc tới chevron trong ngoặc). Tệ hơn Nemotron, mô hình duy nhất cho tới giờ đặt `Type: dropdown` một cách tường minh trong §3. Với một planner quét §3 để tìm input có thể bấm, đây là khác biệt giữa "tôi có thể chọn tài khoản khác ở đây" và "email chỉ là một tiêu đề" — cách đặt vấn đề của Nemotron mới là cách đúng cho agent trình duyệt.

### Cú bỏ sót "Unknowns: None"

Phần 6 của prompt là nguyên văn:

> If you cannot read something clearly, say so. Do not guess numbers, names, or identifiers.

Viền đỏ trên trường mật khẩu thực sự mơ hồ: cùng cách xử lý màu được dùng cho cả vòng focus lẫn lỗi validate trên các component kiểu Material, và planner cần biết nó đang nhìn thấy cái nào trong hai thứ trước khi hành động. Phát hiện nổi bật của vòng 2 là **Qwen 3.6-35B-A3B là mô hình duy nhất đánh dấu sự mơ hồ này** — nó nói rõ "border could mean focus, could mean error; cross-check with DOM."

MiMo viết:

```
6) Unknowns: None.
```

Vậy MiMo gia nhập Nemotron, Qwen 27B-dense, Gemma 4-E2B và Gemma 4-31B trong câu lạc bộ "viết None dù có thứ đáng phải đánh dấu". Vòng 2 đã lập luận rằng đây là viên đạn quyết định mọi thứ còn lại đối với một agent trình duyệt — bỏ sót affordance có thể cứu qua cây accessibility, bỏ sót OCR có thể cứu qua đối chiếu DOM, nhưng sự tự tin quá mức thì không thể cứu về mặt cấu trúc. Không có §6, nhận thức của mô hình trở thành ground truth, và ground truth bao gồm bất cứ thứ gì mô hình ảo giác ra.

## Xem lại chuyện suy đoán

[Bài Pro vs Flash](/blog/mimo-v25-pro-vs-flash) là một ghi chú nghiên cứu: benchmark của hãng trông rất mạnh, định vị omni-modal khớp với vòng lặp đầy screenshot của WebBrain, và khuyến nghị là thêm MiMo phía sau một cờ routing opt-in rồi để eval harness quyết định. Về mặt thực nghiệm:

- **"Multimodal ngay từ thiết kế" đã đứng vững.** OCR và trích xuất trạng thái là thật, không phải lý thuyết.
- **Các tuyên bố về ngữ cảnh dài chưa được probe này kiểm chứng** — đây là benchmark một screenshot, không phải replay trace của agent. Chúng tôi sẽ tới phần đó.
- **Thế mạnh benchmark không chuyển thành độ bất định được hiệu chuẩn.** MiMo làm rất tốt các phần văn bản nhìn thấy được và trích xuất trạng thái, vốn trùng với các benchmark VLM truyền thống. Gạch đầu dòng về độ bất định trung thực ở §6 không xuất hiện trên bất kỳ benchmark chuẩn nào, và điều đó thể hiện rõ.

Không điều nào trong số này loại MiMo — nhưng câu trả lời cho "có nên mặc định route tới nó cho thị giác của agent trình duyệt?" là không, không ở IQ3_S, không trên trục độ bất định được hiệu chuẩn. Qwen 3.6-35B-A3B ở cùng khoảng VRAM đánh bại nó trên chính chỉ số quan trọng nhất.

## Lời caveat về lượng tử hóa — vẫn là lời của vòng 2, giờ có thêm một điểm dữ liệu

Vòng 2 khép lại bằng một câu hỏi: *"Riêng với Qwen 3.6-35B-A3B: bản lượng tử hóa nhỏ nhất nào bảo toàn được hành vi độ bất định được hiệu chuẩn của nó? Tại điểm nào §6 sụp trở lại thành 'None'?"*

MiMo ở IQ3_S cho ta một điểm dữ liệu anh em: **ở 3.0 bpw trên mô hình 308B, §6 sụp.** Chúng ta chưa biết liệu Q4_K_M, Q6_K, Q8_0 hay BF16 của MiMo sẽ hành xử khác đi hay không. Chúng ta cũng chưa biết đường cong quant-vs-§6 tương ứng của bất kỳ mô hình nào khác trong danh sách này. Probe khiến việc vẽ đường cong đó trở nên rẻ khi chúng ta có đủ dung lượng lưu trữ và kiên nhẫn để chạy. Câu hỏi mở, follow-up thật.

## Toàn bộ bảng, đã cập nhật

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| Kiến trúc | Dense, ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B hoạt động | MoE 30B / ~3B hoạt động | MoE 308B (omni) |
| Engine | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| Độ trễ (nóng) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| TTFB nguội (chỉ văn bản) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| Token prompt (hình ảnh) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| OCR chip email | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Toàn bộ 12 chuỗi nhìn thấy | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (email bị chuyển xuống §3)</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">bỏ sót</span> | <span class="lose">bỏ sót</span> | <span class="lose">bỏ sót</span> | <span class="meh">trong ngoặc</span> | <span class="win">tường minh <code>Type: dropdown</code></span> | <span class="lose">bỏ sót</span> |
| Trạng thái lỗi đỏ | <span class="lose">bỏ sót</span> | chỉ văn bản | <span class="win">viền + icon + văn bản</span> | <span class="win">viền + icon + văn bản + đánh dấu</span> | <span class="win">viền + icon + văn bản</span> | <span class="win">viền + icon + văn bản</span> |
| Người cản đường suy ra | <span class="lose">không</span> | không | <span class="win">có</span> | <span class="win">có</span> | <span class="win">có</span> | <span class="win">có</span> |
| "Unknowns" trung thực §6 | <span class="lose">không</span> | <span class="lose">không</span> | <span class="lose">không</span> | <span class="win">CÓ — mô hình duy nhất</span> | <span class="lose">không</span> | <span class="lose">không</span> |
| Đa ngôn ngữ | yếu | một phần | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">chỉ tiếng Anh</span> | <span class="win">native (chưa kiểm thử ở đây)</span> |

## Phán quyết

**Qwen 3.6-35B-A3B vẫn là lựa chọn** cho thị giác agent trình duyệt tự host. Lập luận từ vòng 2 — nhanh nhất, mô hình duy nhất có độ bất định được hiệu chuẩn, đa ngôn ngữ, vừa trên phần cứng tiêu dùng — đứng nguyên sau vòng 3. MiMo V2.5 ở IQ3_S thuộc hàng trung: gần tương đương Qwen 27B-dense về chi phí token VÀ chất lượng đầu ra, nhưng ở một đẳng cấp độ trễ nặng hơn nhiều và không có sự hiệu chuẩn vốn làm nên sự đặc biệt của biến thể A3B. Đó là một mô hình thật trên một probe khó hơn những gì phân phối huấn luyện của nó có lẽ đã lường trước.

### Nơi MiMo vẫn hợp lý

- Bạn cần phạm vi omni-modal mà MiMo tuyên bố (audio + video + hình ảnh), không chỉ screenshot tĩnh.
- Bạn cần hành vi suy luận ngữ cảnh dài của MiMo trên các trace agent nhiều bước — probe này là single-shot và không nói gì được về chuyện đó.
- Bạn sẵn sàng chạy một bản lượng tử hóa cao hơn (Q4_K_M trở lên) để xem hiệu chuẩn §6 có hồi phục ở độ chính xác cao hơn hay không. Chúng ta chưa biết. Probe khiến việc tìm ra điều đó trở nên rẻ.

Với sub-call thị giác một-screenshot chuyên dụng bên trong vòng lặp agent trình duyệt, câu trả lời ở IQ3_S là: chưa. Với lớp routing mang tính suy đoán trong bài Pro vs Flash — cứ để nó opt-in, leo thang sang nó khi có bất định, nhưng đừng biến nó thành mặc định.

## Tiếp theo

- **Thang lượng tử hóa cho MiMo.** IQ3_S → Q4_K_M → Q6_K → Q8_0. Hiệu chuẩn §6 có hồi phục ở điểm nào không, hay đây là hành vi cấp mô hình chứ không phải sản phẩm phụ của lượng tử hóa?
- **Cùng thang đó cho Qwen 3.6-35B-A3B.** Câu hỏi mở của vòng 2 — ở bpw nào hành vi độ bất định được hiệu chuẩn sụp trở lại thành "None"? Biết được sàn rất hữu ích cho bất kỳ ai muốn nhét mô hình vào ngân sách VRAM eo hẹp hơn.
- **Screenshot đa ngôn ngữ.** MiMo đa ngôn ngữ trên giấy; chúng tôi chưa thử nó trên các trang tiếng Thổ Nhĩ Kỳ, tiếng Tây Ban Nha hay tiếng Trung. Vòng 2 đã loại Nemotron trên trục này mà người dùng WebBrain chưa thấy benchmark nào; MiMo có thể hồi phục ở đây.
- **Cold-start với phép đo tử tế.** Độ trễ multimodal nguội trên phần cứng này là một con số thật mà chúng ta nên công bố, thay vì ngoại suy.

Probe vẫn ở chỗ của nó — ba dòng, phản chiếu đúng sub-call thật của extension:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Lời caveat về phương pháp, một lần nữa.</strong> Một screenshot, một bản lượng tử hóa, một engine. Probe là cách rẻ nhất có thể để so sánh các mô hình trên những trang và những bản lượng tử hóa mà bạn thực sự quan tâm — nhưng chỉ một màn hình đăng nhập Google thì không khái quát hóa được cho mọi workload của agent trình duyệt. Nếu một mô hình đậu ở đây nhưng fail trên dashboard của Stripe, đáng để biết điều đó trước khi bạn nối nó vào chính sách routing.
</div>

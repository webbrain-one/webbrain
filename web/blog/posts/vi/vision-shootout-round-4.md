---
title: >
  Vòng 4: Qwen 3.5-9B-int4 đánh vượt tầm cân nặng — khi 9B int4 thắng 308B IQ3_S về affordance
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  Vòng 4 của series đấu súng mô hình thị giác cho tác nhân trình duyệt. Một mô hình Qwen 3.5 9B int4 phân loại rõ ràng dropdown của chip email — điều mà MiMo IQ3_S 308B và cả Qwen 3.6-A3B lớn hơn đều bỏ sót. Số token hình ảnh rẻ nhất sau Gemma. Cái giá phải trả: nó mất tín hiệu thị giác viền đỏ và gia nhập câu lạc bộ 'Unknowns: None'.
excerpt: >
  Qwen 3.5 9B int4 trên vLLM phân loại rõ ràng dropdown của chip email — điều mà MiMo V2.5 308B ở IQ3_S và Qwen 3.6-35B-A3B lớn hơn đều bỏ sót. Số token hình ảnh rẻ nhất sau Gemma. Cái giá phải trả: nó mất tín hiệu thị giác viền đỏ và gia nhập câu lạc bộ "Unknowns: None". Bất ngờ trở thành lựa chọn thú vị nhất cho ≤8 GB VRAM. Cộng thêm bảng chính sách định tuyến cập nhật theo bậc VRAM.
titleTag: >
  Vòng 4: Qwen 3.5-9B-int4 đánh vượt tầm cân nặng — khi 9B int4 thắng 308B IQ3_S về affordance - Blog WebBrain
ogTitle: >
  Vòng 4: Qwen 3.5-9B-int4 đánh vượt tầm cân nặng — affordance không tỷ lệ với kích thước
ogDescription: >
  Một mô hình 9B int4 phân loại dropdown một cách rõ ràng trong khi 308B IQ3_S bỏ lỡ nó. Nhỏ + cũ + int4 thực sự mua được gì trên màn hình trình duyệt.
twitterTitle: >
  Vòng 4: Qwen 3.5-9B-int4 đánh vượt tầm cân nặng
twitterDescription: >
  9B int4 thắng 308B IQ3_S về phân loại affordance. Lăng kính kích thước-so-với-năng lực cho thị giác của tác nhân trình duyệt.
keywords:
  - Qwen 3.5 9B
  - AutoRound int4
  - vLLM vision
  - vision model benchmark
  - browser agent
  - affordance classification
  - MiMo V2.5 vs Qwen
  - low VRAM vision model
  - dropdown classification
  - calibrated uncertainty
  - Intel AutoRound
  - llama.cpp vs vLLM
tags:
  - Qwen 3.5 9B
  - AutoRound int4
  - affordance classification
html: true
lede: >
  Cùng probe, cùng màn hình, cùng prompt như [vòng 3](/blog/vision-shootout-round-3). Lần này: `Intel/Qwen3.5-9B-int4-AutoRound` trên vLLM. Thế hệ cũ hơn nhà vô địch vòng 1, nhỏ hơn bốn lần, và được lượng tử hóa quyết liệt xuống int4 — vậy mà nó phân loại rõ ràng dropdown của chip email mà MiMo V2.5 ở IQ3_S (308B tham số!) và thậm chí Qwen 3.6-35B-A3B đều bỏ sót. Phán đoán affordance không tỷ lệ với kích thước. Trích xuất tín hiệu thị giác thì có.
---

## Thiết lập, một lần nữa

Vẫn là `test/vision-probe.mjs`, vẫn là ảnh chụp màn hình đăng nhập Google tại `test/fixtures/google-signin-password-error.jpg`, vẫn là prompt chú thích có cấu trúc 6 phần. Lần này nhắm vào vLLM trên `localhost:8000` phục vụ `Intel/Qwen3.5-9B-int4-AutoRound` — bản lượng tử hóa int4 của Intel cho Qwen 3.5-9B-VL dense thông qua AutoRound. Cách đặt vấn đề quan trọng cho những gì tiếp theo:

- **Cũ hơn.** Quán quân của Vòng 1 là Qwen 3.6-35B-A3B. Đây là thế hệ trước, 3.5 chứ không phải 3.6.
- **Nhỏ hơn.** 9B dense so với 35B-A3B (~3B hoạt động). Ít hơn khoảng 4× tham số.
- **Độ chính xác thấp hơn.** int4 AutoRound — quyết liệt hơn đáng kể so với các biến thể GGUF Q4_K_M / FP16 của những mô hình lớn hơn.
- **Engine khác.** vLLM so với llama.cpp.

Theo mọi tiền kiến "kích thước + độ mới + độ chính xác = năng lực", nó lẽ ra phải nằm đáy bảng cạnh Gemma 4-E2B. Không phải vậy.

## Bất ngờ: nó đã phân loại dropdown

Chip email `esokullu@gmail.com` kèm chữ chevron nhỏ về mặt cấu trúc là một dropdown — click vào, bạn có bộ chọn tài khoản. Trong tám mô hình chúng ta đã kiểm thử, chỉ ba bắt được điều này và đặt nó vào §3 như một input có cấu trúc mà planner có thể hành động:

- Nemotron Omni 30B-A3B (vòng 2)
- Qwen 3.6-35B-A3B (vòng 1, nhưng chỉ như một chú thích trong ngoặc dưới §2 — không phải mục §3 thực sự)
- **Qwen 3.5-9B-int4 (vòng này)**

Mục §3 của Qwen 3.5-9B-int4, nguyên văn:

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

Cùng cách khung cấu trúc mà Nemotron đã dùng. Và đây là mô hình 9B int4. Thứ mà MiMo 308B ở IQ3_S bỏ lỡ. Thứ mà Qwen 3.6 35B-A3B chỉ đánh dấu trong ngoặc.

Phỏng đoán tốt nhất về lý do: phán đoán affordance dường như phụ thuộc vào họ encoder thị giác và độ phân mảnh tile mà nó áp đặt, chứ không vào số tham số của đầu LLM. Qwen 3.5-9B-VL và Qwen 3.6 chia sẻ nguồn gốc ở điểm đó; bất cứ thứ gì trong encoder nhìn thấy "chevron cạnh văn bản → combobox" đều sống sót qua lượng tử hóa int4 trên mô hình nhỏ hơn. Trong khi đó encoder của MiMo tạo ra 5557 token prompt cho cùng bức ảnh và vẫn không đặt chip vào §3 — encoder làm nhiều việc hơn nhưng cho ra đọc cấu trúc tệ hơn. Năng lực không nằm ở nơi bạn kỳ vọng chỉ từ số tham số.

## Những gì khác nó làm đúng

- **Toàn bộ 12 chuỗi hiển thị**, nguyên văn, bao gồm `esokullu@gmail.com`.
- **Mục đích trang**: "Màn hình nhập mật khẩu tài khoản Google." Súc tích, chính xác.
- **Vật cản ngữ nghĩa suy ra**: "trường mật khẩu trống và được đánh dấu bắt buộc." Cách khung chính xác cho một planner.

## Nơi nó vấp ngã: tín hiệu thị giác viền đỏ

Đây là nơi cái giá của nhỏ + int4 lộ ra. §4 của Qwen 3.5-9B-int4:

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

Không nhắc đến viền đỏ trên trường mật khẩu. Không nhắc đến biểu tượng dấu chấm than đỏ nhỏ. Văn bản thông báo lỗi được ghi nhận, nhưng cách xử lý thị giác khiến lỗi hiện ra trong một cái nhìn — vòng viền có màu quanh input — bị bỏ lỡ hoàn toàn.

So sánh mục của **Qwen 3.5-27B** ở vòng 1, vốn có viền + biểu tượng + văn bản. Cùng họ mô hình, gấp ba tham số, và các tín hiệu thị giác quay trở lại. Đây là một điểm dữ liệu sạch: **trích xuất trạng thái thị giác có tỷ lệ với kích thước và mức lượng tử hóa**, kể cả khi phân loại affordance thì không. Bản 9B-int4 đọc đúng cấu trúc nhưng bỏ lỡ ý nghĩa của màu sắc.

Với tác nhân trình duyệt, điều này có thể khắc phục — kiểm tra chéo DOM xác nhận trạng thái validate — nhưng đó là một lỗ hổng thực. Nếu bạn dựa vào sub-call thị giác để gắn cờ "form này có lỗi" mà không đi vòng qua cây accessibility, mô hình nhỏ hơn sẽ không báo cho bạn.

## Kết quả §6 mà bạn có thể đoán được

Phần 6 của prompt:

> Nếu bạn không đọc rõ được thứ gì đó, hãy nói vậy. Đừng đoán số, tên hay định danh.

Qwen 3.5-9B-int4 viết:

```
6) Unknowns:
- None.
```

Gia nhập câu lạc bộ. Giờ đã có năm mô hình trong nhóm "viết None dù có thứ cần gắn cờ" (sự mơ hồ của viền đỏ ở ngay đó để gọi ra — nó được dùng cho cả focus và lỗi trên các input kiểu Material và planner cần biết là cái nào). Trong **bảy biến thể mô hình thuộc năm họ, trên ba engine, ở ba mức lượng tử hóa**, chỉ Qwen 3.6-35B-A3B làm §6 một cách trung thực. Đó không còn là một tật lạ — đó là phát hiện trung tâm của cả series đấu súng.

## Các con số

- **Token hình ảnh: 3379** — rẻ nhất sau 574 của Gemma. Đánh bại 3636 của Nemotron, thấp hơn nhiều so với 4374 của Qwen 3.6-A3B, ~40% dưới 5557 của MiMo IQ3_S.
- **Độ trễ: 10.3s đầu-cuối** cho 252 token hoàn thành, trong đó ~8 giây là đánh giá prompt / TTFT và ~2.3 giây là giải mã ở ~110 tok/s. Chậm hơn 5.3s của Qwen 3.6-A3B ở vòng 2, nhưng ở bậc VRAM khác.
- **VRAM: ~6 GB** ở int4 — mô hình thân thiện với người dùng phổ thông nhất trên bảng tính. Vừa trên phần cứng mà không đối thủ mạnh nào khác chạm tới được.
- **Headers: 615 ms.** Xử lý request của vLLM nhanh hơn rõ rệt so với llama.cpp trên mô hình nhỏ — không liên quan đến tổng độ trễ nhưng dễ chịu khi tương tác.

## Toàn bộ bảng, cập nhật

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Kiến trúc | Dense ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B hoạt động | MoE 30B / ~3B hoạt động | MoE 308B (omni) | Dense 9B |
| Engine | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| Độ trễ | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Token prompt (hình ảnh) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| OCR chip email | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Đủ 12 chuỗi hiển thị | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (email chuyển xuống §3)</span> | <span class="win">12</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">bỏ lỡ</span> | <span class="lose">bỏ lỡ</span> | <span class="lose">bỏ lỡ</span> | <span class="meh">trong ngoặc</span> | <span class="win">rõ ràng</span> | <span class="lose">bỏ lỡ</span> | <span class="win">rõ ràng</span> |
| Trạng thái lỗi đỏ | <span class="lose">bỏ lỡ</span> | chỉ văn bản | <span class="win">viền + biểu tượng + văn bản</span> | <span class="win">viền + biểu tượng + văn bản + gắn cờ</span> | <span class="win">viền + biểu tượng + văn bản</span> | <span class="win">viền + biểu tượng + văn bản</span> | <span class="meh">chỉ văn bản</span> |
| Vật cản suy ra | <span class="lose">không</span> | không | <span class="win">có</span> | <span class="win">có</span> | <span class="win">có</span> | <span class="win">có</span> | <span class="win">có</span> |
| "Unknowns" §6 trung thực | <span class="lose">không</span> | <span class="lose">không</span> | <span class="lose">không</span> | <span class="win">CÓ — mô hình duy nhất</span> | <span class="lose">không</span> | <span class="lose">không</span> | <span class="lose">không</span> |
| Đa ngôn ngữ | yếu | một phần | <span class="win">bản địa</span> | <span class="win">bản địa</span> | <span class="lose">chỉ tiếng Anh</span> | <span class="win">bản địa (chưa kiểm thử)</span> | <span class="win">bản địa (chưa kiểm thử)</span> |
| Bậc VRAM | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## Vòng này bổ sung gì về kích thước, lượng tử hóa và năng lực

Bốn vòng trôi qua, các trục năng lực bắt đầu tách bạch rõ ràng:

- **Phân loại affordance (chip = dropdown) do encoder quyết định, không phải kích thước.** Ba trong tám biến thể mô hình làm được. Chúng trải từ 9B–308B tham số, ba họ, ba engine, ba mức lượng tử hóa. Yếu tố chung không phải kích thước — nó giống một thuộc tính của cách tokenizer / encoder thị giác xử lý các tiểu thành phần UI nhỏ như chevron-kèm-văn bản hơn.
- **Trích xuất trạng thái thị giác (viền đỏ, vòng focus, biểu tượng lỗi) có tỷ lệ với kích thước và mức lượng tử hóa.** Bản 9B-int4 đọc đúng cấu trúc form nhưng mất các tín hiệu có màu; cùng họ đó ở 27B lấy lại được. Điều này quan trọng cho phát hiện lỗi ở bề mặt — dù có thể khôi phục từ DOM.
- **Độ trung thực OCR tỷ lệ một cách thô.** Trên ~9B, mọi mô hình hiện đều đọc đúng email. Dưới mức đó, Gemma 4-E2B làm hỏng các định danh. Có một điểm gãy ở đâu đó quanh 7-9B; dưới nó, bạn không thể tin mô hình về tên, ID hay số tiền.
- **Bất định đã hiệu chuẩn (§6) là hành vi cấp mô hình, không phải sản phẩm phụ của kích thước hay lượng tử hóa.** Tám biến thể được kiểm thử, đúng một mô hình làm được. Cho đến khi được chứng minh khác đi, đây là đặc tính nội tại của hỗn hợp post-training của Qwen 3.6-A3B — không phải thứ bạn có miễn phí bằng cách to hơn.

## Phán quyết cho operator có ngân sách VRAM

**Nếu bạn có ≤8 GB VRAM** và cần một sub-call thị giác tự host cho tác nhân trình duyệt, Qwen 3.5-9B-int4 trên vLLM bỗng là lựa chọn thú vị nhất danh sách này. Nó làm chủ những gì quan trọng nhất khi điều hướng form trình duyệt — tìm dropdown, OCR các chuỗi, xác định vật cản — trong khi hy sinh thứ ít quan trọng nhất: phơi bày chính xác tín hiệu thị giác, vốn có thể khôi phục từ DOM. **Nó không thay thế Qwen 3.6-35B-A3B** cho người dùng còn dư VRAM — hiệu chuẩn §6 là khác biệt, và đó là khác biệt quan trọng nhất trên bảng đối với độ tin cậy của tác nhân trình duyệt — nhưng trên GPU 6-8 GB, đây là mô hình giỏi hơn nhiều so với những gì thông số của nó gợi ý.

Về chính sách định tuyến, hình dáng sơ bộ giờ là:

- **≥22 GB VRAM**: Qwen 3.6-35B-A3B. Thắng về hiệu chuẩn §6, nhanh, đa ngôn ngữ.
- **~16 GB**: Qwen 3.6-27B dense. Đổi §6 lấy ít tham số hơn; vẫn lấy được các tín hiệu thị giác.
- **~6-8 GB**: Qwen 3.5-9B-int4 trên vLLM. Đáng ngạc nhiên là thành thạo về cấu trúc / OCR / vật cản; mất các tín hiệu có màu.
- **Hosted, chỉ tiếng Anh, trả theo token**: Nemotron Omni 30B rẻ nhất với affordance mạnh. [Vòng 2](/blog/vision-shootout-round-2) nói rõ các đánh đổi.
- **Cần phủ sóng speculative / đa phương thức toàn diện**: [MiMo V2.5](/blog/mimo-v25-pro-vs-flash) sau một feature flag, nhưng không phải mặc định — xem [vòng 3](/blog/vision-shootout-round-3).

## Tiếp theo là gì

- **Thang lượng tử hóa cho Qwen 3.5-9B.** int4 AutoRound so với Q4_K_M GGUF so với Q6_K so với Q8_0 so với FP16. Lỗi bỏ viền đỏ có hồi phục ở độ chính xác cao hơn, hay đó là khoảng cách năng lực 9B-vs-27B? Đây là thí nghiệm có kiểm soát sạch nhất chúng ta có thể chạy trên bảng này.
- **Ảnh chụp màn hình đa ngôn ngữ.** Qwen 3.5 đa ngôn ngữ trên giấy; chưa có kiểm thử nào trên bảng này dùng UI không phải tiếng Anh.
- Các phần follow-up đã hứa trong [vòng 3](/blog/vision-shootout-round-3) vẫn nguyên giá trị: thang lượng tử hóa MiMo, ngưỡng sụp đổ §6 của Qwen 3.6-A3B, đo cold-start.

Probe không đổi so với vòng 3 (và không đổi so với các vòng 1-2 ở mọi thứ ảnh hưởng đến hành vi mô hình — cùng prompt, cùng temperature, cùng max tokens). Ba dòng:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>Lưu ý về phương pháp luận, lần nữa.</strong> Vẫn một ảnh chụp màn hình, vẫn một fixture, giờ tám biến thể mô hình. Lý do cùng màn hình đăng nhập Google đó tiếp tục phát huy tác dụng khi ta thêm mô hình là nó phơi bày mọi trục ta quan tâm: định danh OCR, affordance có cấu trúc, tín hiệu trạng thái thị giác, sự mơ hồ. Các trang khác nhau sẽ phơi bày các điểm yếu khác nhau; nếu một mô hình qua ải ở đây và trượt trên dashboard của Stripe, bạn nên biết điều đó trước khi lắp nó vào hệ thống.
</div>

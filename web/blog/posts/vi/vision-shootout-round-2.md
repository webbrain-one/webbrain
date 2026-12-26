---
title: >
  Vòng 2: Nemotron Omni 30B vs Qwen 3.6 — image token rẻ hơn có vượt qua được độ bất định được hiệu chuẩn?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  Vòng thứ hai kiểm chuẩn model thị giác cho browser agent. Nemotron Omni 30B-A3B-Reasoning của NVIDIA và Qwen 3.6-27B dense đều góp mặt — và một trong hai rẻ hơn 17% tính theo mỗi ảnh. Chúng tôi đo lường những gì thay đổi với khối lượng công việc browser agent thực tế, và những gì không.
excerpt: >
  Vòng thứ hai kiểm chuẩn model thị giác cho browser agent. Nemotron Omni 30B-A3B-Reasoning của NVIDIA rẻ hơn 17% mỗi ảnh và phân loại input tốt hơn Qwen 3.6-35B-A3B — nhưng thua về độ bất định được hiệu chuẩn, và chỉ hỗ trợ tiếng Anh. Cộng thêm trận đối đầu trực tiếp với Qwen 3.6-27B dense, giải thích vì sao MoE là kiến trúc đúng cho vision tự triển khai.
titleTag: >
  Vòng 2: Nemotron Omni 30B vs Qwen 3.6 — image token rẻ hơn có vượt qua được độ bất định được hiệu chuẩn? - Blog WebBrain
ogTitle: >
  Vòng 2: Nemotron Omni 30B vs Qwen 3.6 — trận đấu vision cho browser agent
ogDescription: >
  Nemotron Omni 30B của NVIDIA rẻ hơn 17% mỗi ảnh và phân loại input tốt hơn — nhưng thua trên trục quan trọng nhất đối với một browser agent. Thêm: model nào thắng cho người dùng không dùng tiếng Anh.
twitterTitle: >
  Vòng 2: trận đấu vision Nemotron Omni 30B vs Qwen 3.6
twitterDescription: >
  Image token rẻ hơn so với độ bất định được hiệu chuẩn — và một chi tiết đa ngôn ngữ quyết định người thắng.
keywords:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
  - vision model benchmark
  - browser agent
  - MoE vision model
  - calibrated uncertainty
  - vision encoder cost
  - NVFP4
  - llama.cpp
  - vLLM
  - A3B reasoning model
tags:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
html: true
lede: >
  Tuần trước chúng tôi đã chạy một [cuộc đấu vision-model bốn phía](/blog/vision-model-shootout) và Qwen 3.6 35B-A3B đã bước ra với chiến thắng. Hai ứng viên mới đã xuất hiện kể từ đó: **Nemotron Omni 30B-A3B-Reasoning** của NVIDIA, và **Qwen 3.6-27B** dense cho một phép so sánh apples-to-MoE trong cùng dòng model. Nemotron có hai chiến thắng thực sự trước Qwen — và một trục thứ ba nơi nó thua nặng. Cộng thêm một chi tiết đa ngôn ngữ quyết định vòng đấu cho phần lớn người đọc mà không cần chúng tôi chạm vào benchmark.
---

## Thiết lập, một lần nữa

Cùng probe (`test/vision-probe.mjs` trong repo), cùng prompt (caption có cấu trúc 6 phần mà lời gọi vision phụ của WebBrain sử dụng), cùng hình ảnh (màn hình đăng nhập Google với trường password đang focus, viền lỗi màu đỏ, và một email chip nhỏ có affordance dropdown). Probe gửi đúng system prompt, user message và tham số mà lời gọi vision phụ của extension chúng tôi gửi, tới bất kỳ endpoint nào tương thích OpenAI.

Nếu bạn bỏ lỡ vòng 1: chúng tôi đã kiểm tra Gemma 4-E2B, Gemma 4-31B, Qwen 3.5-27B, và Qwen 3.6-35B-A3B. Phát hiện chính là biến thể MoE của Qwen 3.6 đã vượt qua bản dense 27B trên mọi trục — cùng VRAM, chất lượng tốt hơn, độ trễ thấp hơn. [Vòng 1 tại đây](/blog/vision-model-shootout). Bài viết này bổ sung hai model vào đó.

## Chuyển hướng một chút về suppression reasoning, rồi tới các con số

First test trên Nemotron: **18.4 giây**. Với một 30B-A3B có 195 completion token, con số đó là sai. Probe đặt `chat_template_kwargs.enable_thinking: false` — cổng theo kiểu Qwen — nhưng Nemotron thay vào đó dùng `think: false`, nên cờ của chúng tôi đã bị bỏ qua. Model đã reasoning âm thầm trước khi xuất caption có cấu trúc.

Việc thêm cả hai khóa (`enable_thinking: false` VÀ `think: false` — server bỏ qua kwargs không biết, nên gói cả hai đều vô hại) đã kéo nó xuống còn **12.0 giây**. Chúng tôi cũng thử `/no_think` làm prefix của system prompt theo tài liệu của NVIDIA; điều đó gần như không tạo thêm khác biệt so với kwarg. Probe trong repo giờ gửi cả ba khóa (`enable_thinking`, `think`, `thinking` cho dòng DeepSeek) để các reasoning model trong tương lai có nhiều khả năng hoạt động đúng mà không cần phẫu thuật thủ công.

Khi cổng đã được đặt đúng, phép so sánh không còn là chuyện chờ đợi mà bắt đầu là chuyện chất lượng caption. Đó là nơi nó trở nên thú vị.

## Hai điều Nemotron làm tốt hơn

### 1. Nó rẻ hơn 17% mỗi ảnh so với Qwen 3.6-A3B

Cùng screenshot, số prompt token:

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374** (+20% so với Nemotron)
- Qwen 3.6-27B dense: **5570** (+53% so với Nemotron)

Hoàn toàn khác họ vision encoder — Nemotron-3-Nano có ngân sách tile chặt hơn Qwen2.5-VL. Không quan trọng nếu bạn chạy cục bộ trên một 5090 (bạn trả bằng thời gian eval prompt, không phải tiền). Rất quan trọng nếu bạn trỏ vision model chuyên dụng tới một endpoint trả phí — Nemotron rẻ hơn 17–53% so với các biến thể Qwen cho chính xác cùng input.

### 2. Nó thực sự phân loại email chip là một dropdown

Email chip của ảnh test — `esokullu@gmail.com` với một chevron nhỏ bên cạnh — về mặt trực giác là một dropdown affordance. Click vào nó, bạn sẽ có một account picker. Nó không phải heading, link, button, tab, hay menu item, mặc dù nội dung chính của nó là text.

Nemotron đã phân loại nó đúng cách:

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Qwen 3.6-A3B có ghi nhận affordance tương tự, nhưng như *metadata trong ngoặc đơn* dưới "visible text" thay vì như một input có cấu trúc:

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

Đối với một planning model phải quyết định giữa `click({text: "esokullu@gmail.com"})` (cách khung của Qwen → "click the visible text" → không có hành vi xác định) và `click_ax({ref_id: "..."})` trên vai trò combobox (cách khung của Nemotron → click để bật/tắt một picker), cách đọc của Nemotron là cách đúng. Nó mã hóa affordance trực tiếp ở nơi planner tìm các phần tử có thể thao tác.

Tuy nhiên, có một cái giá thực sự cho điều này: bằng cách phân loại chip là một input, Nemotron *về mặt kỹ thuật đã vi phạm mục 2 của prompt* ("liệt kê CHÍNH XÁC các chuỗi trên buttons, links, headings, tabs, và menu items"). Nó đã bỏ email khỏi danh sách visible text vì nó quyết định chip không thuộc bất kỳ loại nào trong số đó. Cách đọc có thể bảo vệ được — nhưng nếu code downstream làm phép kiểm `.includes("@")` trên §2 để tìm địa chỉ email, Nemotron sẽ bỏ lỡ một cách âm thầm. Việc bạn gọi đây là một chiến thắng hay không phụ thuộc vào việc bạn tin prompt hay tin model.

## Điều duy nhất Nemotron làm tệ hơn — và vì sao nó quan trọng

Mục 6 của vision prompt yêu cầu một danh sách "Unknowns" — text mà model không đọc rõ được, trạng thái mơ hồ, bất cứ điều gì nó không chắc. Hướng dẫn nguyên văn:

> Nếu bạn không thể đọc rõ một thứ gì đó, hãy nói vậy. Đừng đoán các con số, tên, hay identifier.

Trên mọi model chúng tôi đã kiểm tra, đây là gạch đầu dòng nhận được ít sự tôn trọng nhất. Hầu hết các model mặc định viết "None" ngay cả khi chúng có lý do rõ ràng để không chắc. Phát hiện chính của vòng 1 là **Qwen 3.6-35B-A3B là model duy nhất thực sự sử dụng mục 6 một cách trung thực** — nó đã gắn cờ viền đỏ của trường password là mơ hồ (có thể nghĩa là focus, có thể nghĩa là lỗi), và lưu ý rằng cách diễn giải đó nên được đối chiếu với DOM.

Nemotron cũng viết "Unknowns: None" — mặc dù nó có cùng sự mơ hồ về viền đỏ để gắn cờ. Qwen 3.6-27B dense cũng vậy.

Với một browser agent, đây là gạch đầu dòng quyết định mọi thứ còn lại. Một phân loại affordance sai có thể khôi phục được — planner có `get_accessibility_tree` để đối chiếu liệu một thứ có thực sự là combobox hay không. Một lỗi đọc sai OCR cũng khôi phục được — `verify_form` đọc DOM, không đọc pixel. Nhưng **sự tự tin quá mức thì không khôi phục được.** Nếu vision model cam kết "đây là chỉ báo focus, không phải lỗi" và planner lấy đó làm ground truth, bạn sẽ hành động dựa trên một trạng thái bị hallucination mà không có tín hiệu nào rằng có điều gì đó sai. Mục "Unknowns" là lối thoát của planner — không có nó, nhận thức của model trở thành ground truth.

Vì vậy, mặc dù Nemotron có image token rẻ hơn VÀ phân loại affordance tốt hơn, nó thua trên trục mà browser agent đánh giá cao nhất. Hai chiến thắng, một thất bại — nhưng thất bại mang tính cấu trúc, còn các chiến thắng chỉ là nice-to-have.

## Điểm yếu của Nemotron quyết định vòng đấu cho phần lớn người đọc

**Nemotron Omni 30B chỉ hỗ trợ tiếng Anh.**

Người dùng WebBrain nói tiếng Tây Ban Nha, tiếng Pháp, tiếng Thổ Nhĩ Kỳ, tiếng Trung, tiếng Đức, tiếng Ả Rập, tiếng Nhật, tiếng Hàn, tiếng Nga — bất kỳ ai chạy agent trên các trang bằng ngôn ngữ của họ — sẽ nhận về caption không dùng được từ Nemotron. Text của trang trả về bị lỗi, dịch một nửa, hoặc được chuyển tự. Dòng Qwen 3.x được thiết kế đa ngôn ngữ và xử lý text trang không phải tiếng Anh một cách gốc.

Với một agent tiếng Anh trên các trang tiếng Anh dùng vision endpoint trả phí, mức giảm 17% token của Nemotron là một lập luận thực sự. Với tất cả những người còn lại, nó không phải một lựa chọn thực sự, bất kể rẻ đến mức nào mỗi ảnh.

## Bảng đầy đủ

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| Kiến trúc | Dense, ~2B hiệu dụng | Dense 31B | Dense 27B | MoE 35B / ~3B hoạt động | MoE 30B / ~3B hoạt động, reasoning |
| Engine đã kiểm tra | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| Độ trễ | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (sau khi sửa reasoning) |
| Prompt tokens (ảnh) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| Email chip OCR | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Toàn bộ 12 chuỗi hiển thị | <span class="lose">5 trong 12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 trong §2 (email chuyển sang §3 dưới dạng input)</span> |
| Phân loại affordance (email chip = dropdown) | <span class="lose">bỏ lỡ</span> | <span class="lose">bỏ lỡ</span> | <span class="lose">bỏ lỡ</span> | <span class="meh">ghi chú trong ngoặc</span> | <span class="win">rõ ràng <code>Type: dropdown</code></span> |
| Trạng thái lỗi màu đỏ được nêu | <span class="lose">bỏ lỡ</span> | chỉ text | <span class="win">viền + icon + text</span> | <span class="win">viền + icon + text + cờ mơ hồ</span> | <span class="win">viền + icon + text</span> |
| Semantic blocker suy ra | <span class="lose">không</span> | không | <span class="win">có</span> | <span class="win">có</span> | <span class="win">có</span> |
| Mục "Unknowns" trung thực | <span class="lose">không</span> | <span class="lose">không</span> | <span class="lose">không</span> | <span class="win">CÓ — model duy nhất làm được</span> | <span class="lose">không</span> |
| Đa ngôn ngữ | yếu | một phần | <span class="win">gốc</span> | <span class="win">gốc</span> | <span class="lose">chỉ tiếng Anh</span> |

## Đối đầu trực tiếp: Qwen 3.6-35B-A3B vs Nemotron Omni 30B-A3B

Với hai MoE A3B thực sự cạnh tranh cho vị trí vision model chuyên dụng:

| Trục | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| Độ trung thực OCR (email, v.v.) | hòa | hòa — cả hai đều đúng |
| Trích xuất trạng thái (viền đỏ, lỗi, focus) | hòa | hòa |
| Phân loại affordance (email chip = dropdown?) | chú thích trong ngoặc | <span class="win">rõ ràng <code>Type: dropdown</code> trong §3 ← Nemotron dẫn trước</span> |
| Độ bất định được hiệu chuẩn (§6 Unknowns) | <span class="win">✓ gắn cờ mơ hồ viền đỏ ← Qwen dẫn trước</span> | ❌ "None" |
| Chi phí image token | 4374 | <span class="win">3636 (-17%) ← Nemotron dẫn trước</span> |
| Độ trễ (sau khi sửa reasoning) | <span class="win">5.3s ← Qwen dẫn trước</span> | 12.0s |
| Text trang đa ngôn ngữ | <span class="win">gốc ← Qwen dẫn trước</span> | Chỉ tiếng Anh |

## Phán quyết cho thiết bị tiêu dùng

**Qwen 3.6-35B-A3B vẫn là lựa chọn**, và vòng 2 làm lập luận mạnh hơn, không yếu đi:

- **Nó nhanh hơn.** 5.3s so với 12s của Nemotron, ngay cả sau khi sửa cổng reasoning của Nemotron.
- **Nó nhanh hơn cả người anh em dense của chính nó.** Qwen 3.6-27B dense là 5.9s — chậm hơn bản 35B-A3B lớn hơn nhờ MoE chỉ kích hoạt ~3B tham số mỗi token. Cùng phân khúc VRAM khi cả hai được lượng tử hóa tương đương, nhưng MoE thắng về chi phí suy luận.
- **Nó là model duy nhất gắn cờ sự không chắc chắn**, điều mà browser agent đánh giá cao hơn mọi nice-to-have của Nemotron.
- **Nó đa ngôn ngữ.** WebBrain có người dùng nói tiếng Tây Ban Nha, tiếng Thổ Nhĩ Kỳ, tiếng Pháp, tiếng Trung — trần chỉ-tiếng-Anh của Nemotron loại nó khỏi bất kỳ ai trong số họ, bất kể rẻ đến mức nào mỗi ảnh.

Reasoning + thị giác + nhanh hơn bản dense 27B + đa ngôn ngữ là một tổ hợp đáng chú ý trên một model 35B-A3B duy nhất vừa với phần cứng tiêu dùng. Chiếc 5090 chúng tôi kiểm tra chạy model này một cách thoải mái; một chiếc 4090 với đúng lượng tử hóa cũng vậy. Cho vision của browser agent tự triển khai, đây là model cần đánh bại.

### Nơi Nemotron vẫn hợp lý

Nếu bạn thỏa mãn tất cả những điều sau:

- Bạn vận hành bằng tiếng Anh trên các trang tiếng Anh hoàn toàn.
- Bạn trả cho một vision API trả phí theo image token (mức giảm 17% thực sự hiện trên hóa đơn).
- Bạn sẵn sàng từ bỏ lối thoát độ bất định được hiệu chuẩn.
- Bạn có thể thiết kế quanh xu hướng của Nemotron đẩy các phần tử tương tác ra khỏi §2 sang §3.

Khi đó Nemotron là một lập luận thực sự. Nếu không, nó là một điểm dữ liệu thú vị — không phải mặc định.

## Gemma 4 đứng ở đâu

Vòng 1 vốn đã không tử tế với Gemma. Vòng 2 không thay đổi điều đó — cả Gemma 4-E2B và Gemma 4-31B đều rõ ràng tụt hậu so với mọi biến thể Qwen và Nemotron trên các metric quan trọng với một browser agent. Sức hấp dẫn chính của Gemma là số image token 574 (rẻ hơn rất nhiều so với dải 3636–5570 của Qwen / Nemotron), nhưng OCR liên tục làm hỏng các identifier (`esokullu` → `esokullullu`, `emreillu`, v.v.) và mục 6 luôn là "None". Với một browser agent cần hành động dựa trên những gì nó đọc, đó không phải một sự đánh đổi — đó là điều không thể chấp nhận. Gemma ổn cho việc phát hiện mục đích trang ở mức rất tổng quan nếu bạn không cần độ chính xác về tên, ID, hay số tiền. Với một agent thực sự xử lý form hay màn hình đăng nhập, không biến thể nào cạnh tranh được.

## Tiếp theo

Chúng tôi sẽ tiếp tục chạy probe này trên các model mới khi chúng xuất hiện — tập trung cụ thể vào những gì vừa với GPU tiêu dùng (8–32 GB VRAM) ở độ trễ sử dụng được. Khoảng cách giữa Gemma và phần còn lại giờ đã đủ rộng nên có lẽ chúng tôi sẽ ngừng đưa Gemma vào các bảng chính trừ khi có điều gì đó lớn thay đổi ở đó.

Chiều kích khác mà chúng tôi muốn làm rõ: **tác động của lượng tử hóa và inference engine.** Một vài câu hỏi chúng tôi chưa trả lời rõ:

- Cùng một model trên llama.cpp vs vLLM vs LM Studio có tạo ra chất lượng caption như nhau ở cùng số prompt token không? Hay các engine tiền xử lý ảnh khác nhau và làm lệch chi phí?
- Bao nhiêu phần của lỗi `esokullullu` ở Gemma là do model và bao nhiêu là do lượng tử hóa? Q8 có sửa được không? FP16 có sửa được không?
- Cụ thể với Qwen 3.6-35B-A3B: mức lượng tử hóa nhỏ nhất nào bảo toàn hành vi độ bất định được hiệu chuẩn của nó? Tại điểm nào §6 sụp trở lại thành "None"?
- NVFP4 có thực sự nhanh hơn int4 AutoRound trên 5090, hay nó hòa / chậm hơn trong thực tế?

Đó là các bài viết tiếp theo. Probe giữ nguyên vị trí — nhỏ, tái lập được, cùng prompt mỗi lần. Nếu bạn muốn tự chạy so sánh, chỉ cần ba dòng:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Caveat về phương pháp.</strong> Một screenshot là một điểm dữ liệu — cùng caveat như vòng 1. Các trang khác nhau sẽ phơi bày các điểm yếu khác nhau của model. Probe là cách rẻ nhất có thể để so sánh model trên bất kỳ trang nào bạn thực sự quan tâm; nếu một model ứng viên vượt qua trên màn hình đăng nhập Google nhưng thất bại trên dashboard Stripe, điều đó đáng biết trước khi bạn tích hợp nó. Hãy chạy nó trên các màn hình của bạn trước khi cam kết.
</div>

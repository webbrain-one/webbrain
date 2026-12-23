---
title: >
  Bốn mô hình thị giác, một ảnh chụp màn hình: mô hình nào thực sự đáng chạy cục bộ cho một agent trình duyệt?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  Chúng tôi đã benchmark Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B và Qwen3.6-35B-A3B trên cùng một ảnh chụp màn hình trình duyệt bằng đúng prompt vision-sub-call của WebBrain. Đây là những gì các con số cho thấy và lý do một model đã thay đổi khuyến nghị mặc định của chúng tôi.
excerpt: >
  Chúng tôi đưa cùng trang đăng nhập Google qua Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B và Qwen3.6-35B-A3B bằng đúng system prompt đi kèm vision sub-call của WebBrain. Khoảng cách về độ chính xác OCR, độ trễ và chi phí token rộng hơn bạn tưởng — và một model đã lặng lẽ thay đổi quan điểm của chúng tôi về việc nên chọn kiến trúc nào.
titleTag: >
  Bốn mô hình thị giác, một ảnh chụp màn hình - Blog WebBrain
ogTitle: >
  Bốn mô hình thị giác, một ảnh chụp màn hình — benchmark của WebBrain
ogDescription: >
  Gemma 4-E2B so với Gemma 4-31B so với Qwen3.5-27B so với Qwen3.6-35B-A3B trên cùng một ảnh chụp màn hình trình duyệt, cùng một prompt. OCR, độ trễ và chi phí token — điều gì thực sự quan trọng với một agent trình duyệt.
twitterTitle: >
  Bốn mô hình thị giác, một ảnh chụp màn hình — benchmark của WebBrain
twitterDescription: >
  Gemma 4 so với Qwen3.5 so với Qwen3.6-A3B trên prompt thị giác của một agent trình duyệt.
keywords:
  - vision model benchmark
  - open source browser agent
  - Qwen3.6
  - Gemma 4
  - llama.cpp vision
  - local vision model
  - Qwen3.5 27B
  - browser automation OCR
tags:
  - Qwen 3.6
  - Gemma 4
  - Qwen 3.5 27B
html: true
lede: >
  Chúng tôi đưa cùng trang đăng nhập Google qua bốn mô hình thị giác open-weight bằng đúng system prompt đi kèm vision sub-call của WebBrain. Khoảng cách về độ chính xác OCR, độ trễ và chi phí token rộng hơn bạn tưởng — và một model đã lặng lẽ thay đổi quan điểm của chúng tôi về việc nên chọn kiến trúc nào.
---

## Vì sao điều này quan trọng (và chúng tôi thực sự đang đo cái gì)

WebBrain chạy hoàn toàn bên trong trình duyệt của bạn và hỗ trợ cấu hình thị giác *split-provider*: planner nhanh của bạn (GPT-4o-mini, Sonnet, một Qwen cục bộ, bất cứ thứ gì) xử lý các tool call, và một mô hình thị giác riêng đọc ảnh chụp màn hình thành văn bản có cấu trúc súc tích được đưa ngược vào ngữ cảnh của planner. Cách đó rẻ hơn, độ trễ thấp hơn và — quan trọng — cho phép bạn chạy thị giác cục bộ trên phần cứng của mình trong khi vẫn giữ planner trên một mô hình đám mây thông minh hơn.

Nhưng nó chỉ hoạt động nếu mô hình thị giác thực sự *nhìn thấy* trang. Đối với một agent trình duyệt, điều đó có nghĩa ba thứ, theo thứ tự quan trọng:

1. **OCR nguyên văn** — nó có trích chính xác chữ trên nút/link không? Vì `click({text: "Next"})` chỉ kích hoạt nếu caption ghi "Next", chứ không phải "next step" hay "continue button".
2. **Tín hiệu trạng thái** — nó có phát hiện viền đỏ, nút bị vô hiệu, văn bản lỗi, modal, CAPTCHA không?
3. **Độ bất định được hiệu chuẩn** — nếu không đọc rõ được thứ gì đó, nó có nói vậy, hay nó bị ảo giác?

System prompt của vision sub-call chúng tôi yêu cầu một caption có cấu trúc gồm 6 mục bao phủ đúng những mối quan tâm này. Chúng tôi đã dựng một probe CLI nhỏ (`test/vision-probe.mjs` trong repo) gửi cùng prompt + cùng ảnh + cùng tham số mà extension sử dụng, để bạn có thể so sánh các mô hình một cách công bằng trên chính ảnh chụp màn hình của mình.

<div class="callout">
<strong>Ảnh kiểm thử.</strong> Màn hình nhập mật khẩu của Google cho một tài khoản Gmail thật, với trường mật khẩu để trống — nên trang hiện viền lỗi màu đỏ, một icon, thông báo <em>"Enter a password"</em>, và liên kết "Try another way". Đó là một màn hình thực tế, dày đặc thông tin: 12 chuỗi hiển thị khác nhau, một input đang được focus, một checkbox, một trạng thái lỗi, và một chip email nhỏ kèm affordance dropdown. Dễ tạo caption cho nó, khó tạo một caption không bỏ sót hay ảo giác.
</div>

## Bốn ứng viên

- **Gemma 4-E2B-It** — mô hình 2B tham số hiệu dụng của Google, lựa chọn thị giác nhỏ nhất khả thi.
- **Gemma 4-31B-It** — cùng dòng, 31B tham số đặc, lượng hóa thông lượng cao.
- **Qwen3.5-27B** — đa phương thức đặc 27B của Alibaba.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts: 35B tổng, ~3B được kích hoạt mỗi token.

Cả bốn được phục vụ cục bộ qua llama.cpp, cùng endpoint, cùng họ lượng hóa. Đúng cùng prompt, cùng temperature (0), cùng max_tokens (800), cùng `chat_template_kwargs.enable_thinking: false`.

## Kết quả

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| Độ trễ | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| Token hoàn tất | 187 | 183 | 262 | 311 |
| Token prompt (ảnh) | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| OCR chip email | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">chính xác</span> | <span class="win">chính xác</span> |
| Đủ 12 chuỗi hiển thị | <span class="lose">5 trên 12</span> | <span class="win">12 trên 12</span> | <span class="win">12 trên 12</span> | <span class="win">12 trên 12</span> |
| Trạng thái lỗi đỏ được nêu | <span class="lose">không</span> | chỉ văn bản | văn bản + icon | <span class="win">viền + icon + văn bản</span> |
| Suy ra một blocker ngữ nghĩa | không | không | có (1) | <span class="win">có (2)</span> |
| Mục Unknowns trung thực | không | không | không | <span class="win">có</span> |

## Các con số nói lên điều gì

### Gemma 4-E2B không phải mô hình thị giác cho công việc này

Nó nhanh — 1.5 giây — và rẻ — 574 token prompt mỗi ảnh — nhưng nó ảo giác email (`emreillu@gmail.com` thay vì `esokullu@gmail.com`), bịa ra một nút "I agree" không tồn tại, bỏ lỡ phần lớn văn bản hiển thị, và gọi màn hình đăng nhập toàn trang là "modal dialog". Đó không phải khiếm khuyết OCR; đó là những lỗi đầu độc planner. Một agent trình duyệt được nạp caption này sẽ lập luận về một màn hình không tồn tại.

### Gemma 4-31B dùng được nhưng có một điểm yếu hẹp

Liệt kê đủ 12 chuỗi, xác định đúng trường và lỗi, không bịa nhãn. Nhưng nó liên tục đọc sai chip email — một lần thành `ecookullu@gmail.com`, một lần thành `esokullullu@gmail.com`. Những lỗi khác nhau, cùng một vấn đề cấu trúc: phông chữ nhỏ của chip cộng với bong bóng avatar kề bên cộng với mũi tên dropdown dường như làm nhiễu lượt OCR, và mô hình không đánh dấu sự bất định ở mục 6. Với hầu hết tác vụ hành động (nhấn nút, gõ vào trường) điều này ổn, vì `verify_form` dựa trên DOM vốn là ground truth. Nhưng nếu planner đọc lại caption đó cho bạn (*"Tôi đã đăng nhập cho bạn dưới dạng ecookullu@gmail.com"*) hoặc dùng nó để đối chiếu một trường nó vừa gõ, bạn có một vấn đề hỏng dữ liệu âm thầm. Giá gia nhập: chỉ 574 token ảnh và chưa tới 5 giây.

### Qwen3.5-27B vững nhưng bị chính người kế nhiệm đè bẹp

Email đúng, 12 trên 12 chuỗi, phân tách lỗi chính xác, thậm chí suy ra rằng nút *Next* nhiều khả năng sẽ gửi thất bại. Đánh đổi: 4374 token ảnh (gấp 7.6 lần mức của Gemma do độ phân giải tile của bộ mã hóa thị giác Qwen) và 7.9 giây độ trễ. Chất lượng tốt, nhưng ta sẽ thấy ngay vì sao có lẽ bạn muốn A3B hơn.

### Qwen3.6-35B-A3B là người thắng thầm lặng

Đây là mô hình đã thay đổi quan điểm của chúng tôi. Kiến trúc MoE (35B tổng tham số, ~3B được kích hoạt mỗi token) mang lại:

- **Nhanh hơn bản 27B đặc** — 5.3s so với 7.9s — vì forward pass chỉ chạm tới các chuyên gia đang hoạt động.
- **Chất lượng caption tốt hơn bản 27B đặc**, không phải tệ hơn. Nó là mô hình *duy nhất* trong trận đấu này đã: nhận ra affordance mũi tên dropdown trên chip email, mô tả sự mơ hồ của viền đỏ giữa "trường đang được focus" và "trường đang gặp lỗi" thay vì cam kết một cách đọc, thực sự dùng mục 6 (*Unknowns*) đúng như prompt chúng tôi yêu cầu — để đánh dấu những thứ không thể xác minh chỉ từ pixel — thay vì bịa chuyện và tuyên bố "None".
- **Cùng chi phí token prompt như bản 27B đặc** (4374 token ảnh), vì mã hóa thị giác diễn ra trước stack ngôn ngữ.

Điểm thứ ba quan trọng hơn vẻ ngoài của nó. "Sự bất định trung thực" là gạch đầu dòng trong prompt thị giác của chúng tôi bị tôn trọng ít nhất trên mọi mô hình từng thử. Nhận được một caption nói *"Liệu trường mật khẩu hiện có đang được focus (được biểu thị trực quan bằng viền đỏ, nhưng chưa xác minh qua DOM)"* chính xác là điều planner muốn — giờ nó có thể quyết định đọc lại DOM thay vì hành động theo một nhận thức sai. Mọi mô hình khác hoặc bỏ qua mục 6 hoặc viết "None" ngay cả khi có lý do hiển nhiên để không chắc.

## Bài học MoE cho thị giác cục bộ

Nếu bạn vẫn chọn mô hình thị giác theo số tham số đặc — "27B nhỏ hơn 35B nên chạy sẽ rẻ hơn" — trận đấu này nhắc bạn rằng MoE lật đổ heuristic đó. Với mức VRAM gần như nhau (lượng hóa 4-bit cùng họ nằm trong khoảng 18–22 GB cho cả hai), biến thể A3B vượt trội bản 27B đặc trên *mọi* trục: độ trễ, chất lượng caption và độ bất định được hiệu chuẩn. Bạn trả cho 35B tham số lúc nạp và nhận độ trễ tương đương ~3B mỗi token lúc suy luận.

Ảnh chụp màn hình của agent trình duyệt bắn ra thường xuyên — một lần sau mỗi tool call thay đổi trạng thái trong chế độ `state_change` của WebBrain — nên độ trễ mỗi ảnh cộng dồn rất nhanh. Năm giây cho mỗi auto-screenshot so với tám giây là khác biệt UX đáng kể trong một tác vụ 10 bước.

## Điều này thay đổi gì trong WebBrain

Không gì trong code, nhưng có gì đó trong cấu hình khuyến nghị. Nếu bạn đang thiết lập mô hình thị giác chuyên dụng trong **Settings → Models → Vision**:

- **Nếu bạn có đủ VRAM (~20 GB cho một bản lượng hóa tử tế):** Qwen3.6-35B-A3B là khuyến nghị mặc định mới.
- **Nếu bạn bị giới hạn VRAM hoặc nhạy cảm với độ trễ:** Gemma 4-31B ở mức 574 token prompt mỗi ảnh rất hấp dẫn, nhưng có lẽ bạn muốn siết chặt cách diễn đạt mục 6 của prompt — nâng nó từ *"say so"* thành một chỉ dẫn rõ ràng "nếu bất kỳ văn bản nào là tên người dùng, email, số tiền đô la, ngày tháng hoặc ID và bạn chỉ cần hơi không chắc về dù chỉ một ký tự, hãy liệt kê nó trong Unknowns nguyên văn và bỏ nó khỏi mục 2" — để chế độ lỗi OCR định danh của nó tự đánh dấu thay vì bịa chuyện.
- **Đừng dùng Qwen3.5-27B trừ khi bạn không chạy được A3B.** Cùng chi phí, chất lượng tệ hơn, chậm hơn.
- **Gemma 4-E2B không phải lựa chọn nghiêm túc** cho công việc này. Dùng nó cho speculative decoding, không dùng để hiểu trang.

## Cách tái hiện điều này

Probe là `test/vision-probe.mjs` trong repo. Nó gửi cùng system prompt, văn bản người dùng và tham số mà extension sử dụng, tới bất kỳ endpoint tương thích OpenAI nào:

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Chỉ nó vào ảnh chụp màn hình của chính bạn. Nếu caption diễn giải lại chữ trên nút, bịa nhãn, hoặc viết "Unknowns: None" cho một ảnh đầy chữ nhỏ, bạn vừa tái hiện chính xác thứ mà planner sẽ phải làm việc cùng. Đó là phép thử.

<div class="callout">
<strong>Lưu ý.</strong> Một ảnh chụp màn hình là một điểm dữ liệu. Điểm yếu OCR email ở Gemma có thể đặc thù cho việc đọc glyph (chip có kiểu chữ nhỏ nghiêng nhẹ và một bong bóng avatar chen chúc quanh nó). Những điểm yếu khác sẽ lộ ra trên các màn hình khác. Phương pháp — cùng prompt, cùng tham số, cùng ảnh — mới là thứ chuyển giao được. Hãy chạy nó trên các trang mà <em>bạn</em> thực sự muốn agent xử lý trước khi cam kết với một mô hình.
</div>

---
title: >
  13 LLM, 100 tác vụ trình duyệt, hai đường cơ sở: mô hình nào thực sự chọn đúng công cụ?
slug: llm-tool-calling-benchmark
sortOrder: 20
date: 2026-05-23
readTime: 8 min read
description: >
  Chúng tôi đã benchmark 13 LLM cục bộ và qua API trên 100 tác vụ gọi công cụ của browser agent thực tế, đối chiếu với cả bỏ phiếu đồng thuận và Claude Sonnet 4.6. Mô hình thắng cuộc phụ thuộc vào câu hỏi bạn đặt ra.
excerpt: >
  Chúng tôi đã benchmark 13 mô hình cục bộ và qua API trên 100 tác vụ gọi công cụ của browser agent thực tế, đối chiếu với cả bỏ phiếu đồng thuận và Claude Sonnet 4.6. Quán quân đồng thuận (Qwen 3.6-35B-A3B ở mức 94%) không phải là quán quân khớp Sonnet (Qwen 3.6-27B ở mức 77%) — và khoảng cách đó cho bạn biết điều gì đó hữu ích về ý nghĩa của “đúng” trong việc gọi công cụ.
titleTag: >
  13 LLM, 100 Tác Vụ Trình Duyệt, Hai Đường Cơ Sở: Mô Hình Nào Thực Sự Chọn Đúng Công Cụ? - Blog WebBrain
ogTitle: >
  13 LLM, 100 Tác Vụ Trình Duyệt: Mô Hình Nào Chọn Đúng Công Cụ?
ogDescription: >
  Benchmark 13 mô hình trên các tác vụ browser agent thực tế, đối chiếu với bỏ phiếu đồng thuận và Claude Sonnet 4.6. Quán quân đồng thuận không phải quán quân khớp Sonnet.
twitterTitle: >
  13 LLM, 100 Tác Vụ Trình Duyệt: Mô Hình Nào Chọn Đúng Công Cụ?
twitterDescription: >
  Quán quân đồng thuận ≠ quán quân khớp Sonnet. Bao gồm toàn bộ dữ liệu và trình khám phá tương tác.
keywords:
  - LLM benchmark
  - tool calling
  - browser agent
  - Qwen 3.6
  - Claude Sonnet
  - consensus voting
  - WebBrain
  - self-hosted LLM
  - MoE
  - Gemma 4
tags:
  - Qwen 3.6
  - Claude Sonnet
  - Gemma 4
html: true
lede: >
  Các bài blog trước của chúng tôi tập trung vào thị giác — mô hình nào đọc ảnh chụp màn hình tốt nhất. Bài này nói về nửa còn lại của một browser agent: **sử dụng công cụ và suy luận**. Chúng tôi đã chạy 13 mô hình qua 100 prompt WebBrain thực tế và chấm điểm theo hai cách: đối chiếu với đồng thuận đa số và đối chiếu với Claude Sonnet 4.6. Quán quân đồng thuận không phải quán quân khớp Sonnet — và khoảng cách đó cho bạn biết điều gì đó hữu ích về ý nghĩa của “đúng” trong việc gọi công cụ.
---

## Thiết lập

WebBrain định tuyến tự động hóa trình duyệt thông qua các lệnh gọi công cụ — `click`, `type`, `scroll`, `navigate`, vân vân. LLM lập kế hoạch nhìn thấy mô tả trang và prompt của người dùng, rồi chọn một công cụ cùng các tham số của nó. Chúng tôi thu thập 100 prompt tiêu biểu từ các phiên thực tế và chạy chúng qua 13 mô hình, phần lớn tự triển khai trên phần cứng cục bộ qua llama.cpp và vLLM, cùng một mô hình API (MiniMax M2.7 qua OpenRouter).

Mỗi mô hình nhận cùng một system prompt, cùng một ngữ cảnh trang và cùng một chỉ dẫn người dùng. Chúng tôi ghi lại lựa chọn công cụ đầu tiên, độ trễ, số token và chi phí.

## Hai cách chấm điểm

Không có ground truth được gán nhãn thủ công cho 100 prompt này. Thay vào đó chúng tôi dùng hai tín hiệu tham chiếu:

- **Bỏ phiếu đồng thuận** — với mỗi prompt, lấy công cụ mà đa số trong cả 13 mô hình chọn. Sau đó chấm mỗi mô hình theo tần suất nó đồng thuận với đa số.
- **Khớp Sonnet 4.6** — dùng Claude Sonnet 4.6 (qua API) làm tham chiếu mạnh. Chấm mỗi mô hình theo tần suất lựa chọn của nó khớp với lựa chọn của Sonnet.

Không cách nào hoàn hảo. Đồng thuận thưởng cho sự phổ biến, không phải sự đúng đắn — nếu phần lớn các mô hình cùng mắc một lỗi, đồng thuận sẽ sai. Sonnet là mô hình mạnh nhưng không phải bất khả tri, và nó có thể có những sở thích phong cách khác với các lựa chọn thay thế cũng hợp lệ không kém. Dùng cả hai đường cơ sở phơi bày những mô hình *vững chắc* (đồng thuận với đám đông) so với những mô hình *liên kết với tham chiếu mạnh* (đi theo phán đoán của Sonnet).

## Kết quả: bảng xếp hạng đồng thuận

| # | Mô hình | Mức đồng thuận | Tỷ lệ gọi công cụ | Tỷ lệ công cụ hợp lệ |
| --- | --- | --- | --- | --- |
| 1 | **Qwen 3.6-35B-A3B** | 94.2% | 93% | 93% |
| 2 | Qwen 3.6-27B | 87.0% | 87% | 87% |
| 3 | Intel Gemma 4-31B-it-int4 | 87.3% | 87% | 87% |
| 4 | Qwen 3.5-4B | 85.8% | 85% | 85% |
| 5 | MiniMax M2.7 | 84.1% | 90% | 90% |
| 6 | Gemma 4-26B-A4B | 81.7% | 89% | 89% |
| 7 | Gemma 4-E2B | 81.5% | 85% | 84% |
| 8 | Gemma 4-E4B | 80.5% | 85% | 85% |
| 9 | Qwen 3.5-9B | 80.0% | 82% | 82% |
| 10 | Browser-Use Qwen 30B-A3B | 78.2% | 84% | 84% |
| 11 | Nemotron Omni 30B | 52.8% | 76% | 75% |
| 12 | Qwen 3.5-0.8B | 48.8% | 88% | 88% |
| 13 | Qwen 3.5-2B | 43.0% | 82% | 82% |

**Cả hai mô hình Qwen 3.6 đều xuất sắc ở đây.** Bản MoE 35B-A3B thống trị đồng thuận ở mức 94%, và bản dense 27B bám sát ngay sau ở mức 87%. Kiến trúc MoE quan trọng cho triển khai: tổng 35B nhưng chỉ 3B hoạt động, nghĩa là nó chạy trên phần cứng khiêm tốn trong khi vẫn huy động một pool tham số lớn hơn nhiều. Bản lượng tử hóa int4 Gemma 4 của Intel cũng lọt vào nhóm dẫn đầu. Dưới mức đó, phần lớn các mô hình tập trung trong khoảng 78–86%. Các mô hình sub-4B (0.8B và 2B) sụp đổ — chúng vẫn *thực hiện* lệnh gọi công cụ với tỷ lệ cao, nhưng chọn sai công cụ gần một nửa số lần.

## Kết quả: khớp Sonnet 4.6

| # | Mô hình | Mức khớp (tất cả) | Mức khớp (chỉ công cụ) | Tỷ lệ gọi công cụ |
| --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">tham chiếu</span> | 100% | 100% | 92% |
| 1 | **Qwen 3.6-27B** | 77.0% | 77.2% | 90% |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 90% |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 87% |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 85% |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 89% |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 93% |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 82% |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 85% |
| 9 | Nemotron Omni 30B | 66.0% | 66.3% | 76% |
| 10 | Gemma 4-E2B | 60.0% | 59.7% | 85% |
| 11 | Browser-Use Qwen 30B-A3B | 59.0% | 58.7% | 84% |
| 12 | Qwen 3.5-0.8B | 53.0% | 52.2% | 88% |

Ở đây bảng xếp hạng xáo trộn. **Qwen 3.6-27B** (mô hình dense, không phải MoE) chiếm vị trí đầu với 77% khớp, đồng hạng với MiniMax — khiến 27B chính xác hơn trong hai mô hình Qwen khi đo với một tham chiếu frontier. Quán quân đồng thuận, Qwen 3.6-35B-A3B, rơi xuống vị trí thứ 6 với 70%.

## Khoảng cách thú vị

Cùng một mô hình có thể đứng thứ nhất về đồng thuận và thứ sáu về khớp Sonnet. Chuyện gì đang xảy ra?

Qwen 3.6-35B-A3B là mô hình mà các mô hình khác đồng thuận nhiều nhất — nó là neo của đồng thuận. Nhưng Sonnet 4.6 thường đưa ra những lựa chọn *khác* mà bản MoE 35B không theo. Bản dense 27B bám theo Sonnet sát hơn, có thể vì Sonnet cũng là mô hình dense và chúng chia sẻ các mẫu suy luận tương tự cho những trường hợp mơ hồ.

<div class="callout">
<strong>Điều này có ý nghĩa gì trong thực tế:</strong> nếu bạn đang xây dựng một browser agent tự triển khai và muốn mô hình đưa ra những lựa chọn an toàn, dễ đoán nhất, Qwen 3.6-35B-A3B là lựa chọn tốt nhất của bạn — đó là mô hình mà tất cả những mô hình khác đồng thuận. Nếu bạn muốn mô hình có phán đoán giống một mô hình API frontier nhất, bản dense Qwen 3.6-27B gần với suy luận của Sonnet hơn. Cả hai đều là chiến lược hợp lệ. Hãy chọn dựa trên việc bạn coi trọng sự an toàn của đồng thuận hay sự liên kết với frontier.
</div>

## Các phát hiện khác

### Các mô hình Qwen sub-4B chưa sẵn sàng cho gọi công cụ

Cả Qwen 3.5-0.8B và 3.5-2B đều duy trì tỷ lệ gọi công cụ trên 82% — chúng *cố gắng* gọi công cụ. Nhưng chúng chọn sai công cụ trong 43–53% số lần. Tỷ lệ gọi công cụ cao với độ chính xác thấp còn tệ hơn từ chối gọi, vì agent hành động một cách tự tin với hành động sai.

### Gemma 4 nhanh như chớp

Các mô hình Gemma 4 là quán quân độ trễ trên mọi phương diện. Thời gian phản hồi trung vị nằm quanh 450–630 ms trên llama.cpp — nhanh nhất trong toàn bộ bài kiểm tra. Các mô hình Qwen chậm hơn rõ rệt, với bản dense 27B ở ~10.3 giây là chậm nhất từ trước đến nay. Chúng tôi không áp dụng bất kỳ tối ưu suy luận nào (giải mã phỏng đoán, gộp batch liên tục, tinh chỉnh lượng tử hóa) cho các mô hình Qwen, nên còn dư địa để thu hẹp khoảng cách đó. Nhưng ngay khi xuất xưởng, nếu bạn cần định tuyến công cụ dưới một giây, Gemma 4 là câu trả lời.

### MiniMax M2.7: mạnh nhưng có đánh đổi

MiniMax M2.7 đồng hạng nhất về khớp Sonnet ở mức 77% và ghi điểm tốt về đồng thuận. Đây thực sự là một mô hình gọi công cụ tốt. Nhưng nó không có khả năng thị giác, và nó là mô hình lớn hơn nhiều về tham số — bạn không thể tự triển khai nó trên phần cứng tiêu dùng. Với một browser agent cần cả định tuyến công cụ *và* hiểu ảnh chụp màn hình, MiniMax chỉ đảm nhiệm được một trong hai vai trò đó. Nó tốn $0.16 cho toàn bộ 100 prompt qua OpenRouter, rẻ đối với một API nhưng đắt hơn vô hạn so với các mô hình tự triển khai $0.

### Nemotron Omni 30B vững vàng

Nemotron Omni 30B-A3B của NVIDIA không đứng đầu bảng xếp hạng nào ở đây, nhưng nó là lựa chọn tầm trung đáng tin cậy với 53% đồng thuận và 66% khớp Sonnet. Tỷ lệ gọi công cụ thấp hơn của nó (76%) nghĩa là nó thận trọng hơn trong định tuyến — đôi khi nó từ chối chọn công cụ thay vì đoán sai. Với các trường hợp sử dụng mà dương tính giả đắt đỏ, sự thận trọng đó có giá trị.

### Qwen 3.5-4B: bất ngờ lớn nhất trong benchmark

Đây là kết quả thực sự khiến chúng tôi bất ngờ. Chỉ với 4B tham số, Qwen 3.5-4B đạt 86% đồng thuận và 73% khớp Sonnet — cạnh tranh được với các mô hình gấp 7 lần kích thước của nó. Nó vượt Qwen 9B ở cả hai chỉ số. Nó đánh bại mọi biến thể Gemma 4 về đồng thuận. Thậm chí nó nhỉnh hơn MiniMax về khớp Sonnet. Với lượng VRAM nó sử dụng (≤8 GB), chất lượng gọi công cụ thật đáng kinh ngạc. Nếu bạn đang xây dựng browser agent trên phần cứng hạn chế, mô hình nhỏ xíu này xứng đáng được cân nhắc nghiêm túc.

### Sub-2B: Gemma 4-E2B là tốt nhất trong nhóm nhỏ

Ở hạng cân nhỏ nhất (dưới 2B tham số), Gemma 4-E2B vượt rõ cả Qwen 3.5-0.8B lẫn 3.5-2B. Nó đạt 82% đồng thuận trong khi hai mô hình sub-2B của Qwen chỉ đạt 43–49%. E2B cũng có độ trễ nhanh nhất trong toàn bộ benchmark. Nó chưa đủ chính xác để tin cậy không giám sát, nhưng nếu bạn cần một mô hình nhỏ cho lọc sơ bộ hoặc định tuyến phỏng đoán trên phần cứng cực kỳ hạn chế, Gemma 4-E2B là lựa chọn sub-2B duy nhất đáng cân nhắc.

## Khám phá dữ liệu thô

Toàn bộ dữ liệu benchmark đều mở. Kho chứa cả bảng tính và một trình khám phá HTML tương tác cho phép bạn đi sâu vào khác biệt từng tác vụ:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis)

Các tệp được bao gồm:

- `llm_browser_agent_vs_consensus.xlsx` — benchmark đồng thuận đầy đủ với phân tách theo từng tác vụ
- `llm_browser_agent_vs_sonnet.xlsx` — so sánh với Sonnet 4.6 kèm phân tách theo từng tác vụ
- `llm_browser_agent_vs_sonnet_simple.html` — bảng xếp hạng tương tác và ma trận từng tác vụ (mở cục bộ trong trình duyệt)

## Chúng tôi đang làm gì với điều này

WebBrain đã dùng Qwen 3.6-35B-A3B làm bộ lập kế hoạch mặc định cho các triển khai tự lưu trữ. Benchmark này xác nhận lựa chọn đó cho định tuyến an toàn theo đồng thuận. Chúng tôi cũng đang khám phá cách tiếp cận lai: dùng MoE để định tuyến nhanh với các prompt rõ ràng, và dùng phương án dự phòng là bản dense 27B (hoặc gọi API tới Sonnet) cho những trường hợp mơ hồ mà phán đoán frontier quan trọng hơn tốc độ.

Dữ liệu theo từng tác vụ cũng tiết lộ những nhóm prompt cụ thể mà mọi mô hình cục bộ đều lệch khỏi Sonnet — đây là các ứng viên để cải thiện system prompt hoặc ví dụ few-shot trong pipeline gọi công cụ.

Tags: #LLM #Benchmark #ToolCalling #BrowserAgent

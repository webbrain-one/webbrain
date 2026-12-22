---
title: >
  Liquid LFM 2.5-8B-A1B trong tool calling trên trình duyệt: MoE on-device mới phù hợp ở đâu
slug: liquid-lfm25-tool-calling
sortOrder: 10
date: 2026-05-31
readTime: 7 min read
description: >
  Chúng tôi đã thêm LFM 2.5-8B-A1B của Liquid AI (MoE 8.3B tổng / 1.5B hoạt động) vào benchmark tool-calling của agent trình duyệt. So với Claude Sonnet 4.6, nó vượt cả hai Qwen nhỏ nhưng thua Gemma 4-E2B. Ngoài ra: một lỗi trôi lược đồ công cụ làm thay đổi cách chúng tôi chấm điểm mọi thứ, và vì sao sự bất đối xứng giấy phép (vách doanh thu 10 triệu USD của LFM so với Apache 2.0 thuần của Gemma 4) nghiêng quyết định chưng cất về phía Gemma.
excerpt: >
  LFM 2.5-8B-A1B vừa ra mắt của Liquid AI (MoE thưa 8.3B tổng / 1.5B hoạt động) gia nhập benchmark agent trình duyệt của chúng tôi. Nó vượt cả hai Qwen nhỏ và chạy trong tầm với của Gemma 4-E2B khi đối đầu Claude Sonnet 4.6 — nhưng cho vị trí chưng cất mô hình nhỏ, Apache 2.0 thuần vẫn thắng giấy phép có vách doanh thu 10 triệu USD của LFM. Thêm nữa: một lỗi trôi lược đồ công cụ chúng tôi phát hiện và bản vá đóng băng đã được tung ra.
titleTag: >
  Liquid LFM 2.5-8B-A1B trong tool calling trên trình duyệt: một MoE on-device gặp WebBrain - Blog WebBrain
ogTitle: >
  Liquid LFM 2.5-8B-A1B trong tool calling trên trình duyệt: nó phù hợp ở đâu
ogDescription: >
  MoE on-device 8B/1.5B hoạt động của Liquid AI trong benchmark agent trình duyệt của chúng tôi — và lỗi phương pháp luận mà nó phơi bày.
twitterTitle: >
  Liquid LFM 2.5-8B-A1B trong tool calling trên trình duyệt: nó phù hợp ở đâu
twitterDescription: >
  Một MoE on-device 8B/1.5B hoạt động so với Sonnet 4.6. Thêm nữa: một lỗi trôi lược đồ công cụ hồi tố thay đổi cách chúng tôi chấm điểm mọi benchmark tương lai.
keywords:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
  - MoE
  - tool calling
  - browser agent
  - Claude Sonnet 4.6
  - WebBrain
  - Liquid Foundation Model
  - sparse mixture of experts
tags:
  - LFM 2.5
  - LFM2.5-8B-A1B
  - Liquid AI
  - on-device LLM
html: true
lede: >
  Chúng tôi đã thêm **LFM 2.5-8B-A1B** của Liquid AI — mô hình Mixture-of-Experts thưa on-device vừa phát hành của họ — vào benchmark tool-calling của agent trình duyệt. So với Claude Sonnet 4.6, nó vượt cả hai Qwen nhỏ (0.8B và 2B) và nằm trong tầm với của Gemma 4-E2B, dù chỉ kích hoạt 1.5B tham số mỗi token. Cùng lượt chạy đó cũng phơi bày một lỗi phương pháp luận hồi tố thay đổi cách chúng tôi chấm điểm mọi benchmark tương lai: khi lược đồ công cụ của WebBrain trôi giữa các lượt chạy, điểm "vs Sonnet" trở nên bất công. Chúng tôi đã sửa bằng cách đóng băng lược đồ.
---

## LFM 2.5-8B-A1B là gì?

Liquid AI đã tung ra [LFM 2.5-8B-A1B](https://www.liquid.ai/blog/lfm2-5-8b-a1b) vào ngày 28 tháng 5 năm 2026 — chỉ vài ngày trước benchmark này. Đó là một MoE thưa lai được xây cho triển khai on-device: **8.3B tham số tổng, 1.5B hoạt động mỗi token** (chữ "A1B" trong tên báo hiệu khoảng 1B hoạt động). Kiến trúc ghép backbone LFM2 của Liquid (24 lớp: 18 khối "LIV" tích chập ngắn có cổng và 6 khối attention grouped-query) với các FFN MoE thưa theo từng lớp từ lớp 3 trở đi — 32 chuyên gia mỗi lớp với định tuyến top-4 qua cổng sigmoid chuẩn hóa. Cửa sổ ngữ cảnh là 131.072 token. Tiền huấn luyện: 38T token, cộng hậu huấn luyện RL quy mô lớn nhắm trực tiếp vào tuân thủ chỉ dẫn, dùng công cụ, toán và suy luận kiến thức.

Phòng lab này tách ra từ nghiên cứu mạng nơ-ron lỏng của MIT và xây dòng LFM quanh hiệu quả ở edge — điện thoại, laptop, NPU — thay vì chạy theo độ chính xác quy mô frontier. Biến thể 8B-A1B cũng rõ ràng là một mô hình *suy luận*: nó tạo chuỗi suy nghĩ tường minh trước câu trả lời cuối. Chi tiết đó hóa ra quan trọng cho cách mô hình hành xử trong các tác vụ trình duyệt. Trọng số mở nằm trên [Hugging Face](https://huggingface.co/LiquidAI). Chúng tôi kiểm thử qua gói Ollama `maternion/lfm2.5` trên `localhost:11434` — cùng harness như phần còn lại của benchmark.

Điều thu hút sự chú ý của chúng tôi: Liquid AI tuyên bố dòng 2.5 dẫn đầu các mô hình nhỏ cùng cỡ trên IFEval và IFBench, và họ nhấn mạnh việc dùng công cụ như một mục tiêu huấn luyện RL hạng nhất. Tool calling trên trình duyệt là phép thử khắc nghiệt hơn — mô hình phải chọn đúng công cụ từ một lược đồ lớn và truyền đối số hợp lệ. Chúng tôi muốn xem tuyên bố huấn luyện dùng công cụ có đứng vững khi lược đồ là các công cụ WebBrain thật.

## Lỗi chúng tôi phát hiện (và điều đã thay đổi)

Lượt chạy LFM 2.5 đầu tiên trông rất tệ — khớp 34% với Sonnet, xếp chót trong 14 mô hình. Chúng tôi sắp viết bài thì nhận ra điều đáng ngờ: system prompt và danh sách công cụ mà LFM 2.5 thấy không phải là những thứ Sonnet đã thấy một tuần trước.

Lược đồ công cụ của WebBrain nằm trong `src/chrome/src/agent/tools.js` và tiến hóa giữa các bản phát hành. Giữa lượt chạy baseline ngày 23 tháng 5 (do Sonnet định nghĩa) và lượt chạy LFM ngày 30 tháng 5, hai công cụ đã bị gỡ (`execute_js`, `download_file`) và ba công cụ được thêm (`drag_drop`, `hover`, `wait_for_stable`). System prompt cũng đã thay đổi. Vì vậy 8 trong 100 lựa chọn của Sonnet là những công cụ mà LFM 2.5 thậm chí không có quyền truy cập. Chấm điểm "khớp với Sonnet" trên một lược đồ khác là không hợp lệ.

Chúng tôi sửa bằng cách thêm chế độ **baseline đóng băng** vào runner của benchmark: một snapshot của system prompt và mảng công cụ từ lượt chạy của Sonnet, được phát lại nguyên văn cho mọi so sánh. Runner giờ chấp nhận `--freeze freeze/baseline-2026-05-23.json` và ghim lược đồ. Chạy lại LFM 2.5 dưới baseline đóng băng:

```
node test/llm/run-llamacpp.mjs \
  --freeze freeze/baseline-2026-05-23.json \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

<div class="callout">
<strong>Việc đóng băng không phải chuyện hình thức.</strong> Thêm nó đã nâng LFM 2.5 từ <strong>34% lên 40%</strong> khớp với Sonnet. Sáu điểm phần trăm quay lại chỉ nhờ cho mô hình cùng danh sách công cụ và system prompt mà bản tham chiếu đã thấy. Đó là độ lớn của sai số phương pháp luận mà chúng tôi từng mắc trước đây, và nó sẽ bị ngấm vào mọi so sánh tương lai. Mọi benchmark chúng tôi công bố từ giờ đều dùng baseline đóng băng.
</div>

## LFM 2.5 so sánh thế nào

Dưới baseline đóng băng, LFM 2.5 đạt 40% khớp với Sonnet, 38% ở chỉ số nghiêm ngặt hơn "khớp khi Sonnet chọn một công cụ" (loại trừ 8 trường hợp Sonnet không trả công cụ), và 83% tỷ lệ gọi công cụ. Đây là vị trí của nó trên bảng xếp hạng:

| # | Mô hình | Khớp vs Sonnet | Khớp (chỉ công cụ) | Tỷ lệ gọi công cụ | Hạng |
| --- | --- | --- | --- | --- | --- |
| — | **Claude Sonnet 4.6** <span class="badge badge-good">tham chiếu</span> | 100% | 100% | 92% | API |
| 1 | Qwen 3.6-27B | 77.0% | 77.2% | 92% | 27B đặc |
| 2 | MiniMax M2.7 | 77.0% | 76.1% | 88% | API |
| 3 | Intel Gemma 4-31B-it-int4 | 74.0% | 72.8% | 88% | 31B int4 |
| 4 | Qwen 3.5-4B | 73.0% | 71.7% | 82% | 4B đặc |
| 5 | Gemma 4-26B-A4B | 71.0% | 70.7% | 87% | 26B / 4B-hoạt động |
| 6 | Qwen 3.6-35B-A3B | 70.0% | 70.7% | 90% | 35B / 3B-hoạt động |
| 7 | Qwen 3.5-9B | 70.0% | 69.6% | 90% | 9B đặc |
| 8 | Gemma 4-E4B | 68.0% | 68.5% | 87% | 4.5B hiệu dụng |
| 9 | Nemotron Omni 30B | 67.0% | 68.5% | 93% | 30B |
| 10 | Gemma 4-E2B | 63.0% | 60.9% | 76% | 2.3B hiệu dụng |
| 11 | Browser-Use 30B-A3B | 43.0% | 45.7% | 93% | 30B / 3B-hoạt động |
| 12 | **Liquid LFM 2.5-8B-A1B** <span class="badge badge-new">mới</span> | 40.0% | 38.0% | 83% | **8.3B / 1.5B-hoạt động** |
| 13 | Qwen 3.5-0.8B | 37.0% | 34.8% | 90% | 0.8B đặc |
| 14 | Qwen 3.5-2B | 36.0% | 34.8% | 89% | 2B đặc |

## Phép so sánh đúng: theo compute hoạt động / hiệu dụng

Hạng thô (12/14) gây hiểu lầm vì cột "tổng tham số" đang làm những việc rất khác nhau giữa các mô hình này. LFM 2.5-8B-A1B có 8.3B trọng số lưu trữ nhưng chỉ 1.5B bắn ra mỗi token. Dòng E của Gemma 4 dùng MatFormer + Per-Layer Embeddings nên "2.3B hiệu dụng" thực sự là chi phí runtime dù footprint lưu trữ lớn hơn. Các mô hình nhỏ Qwen 3.5 là đặc thuần. Phép so sánh trung thực là theo *tham số hoạt động hoặc hiệu dụng lúc suy luận*:

| Mô hình | Hoạt động / hiệu dụng | Lưu trữ | Khớp vs Sonnet | Tỷ lệ gọi công cụ |
| --- | --- | --- | --- | --- |
| Gemma 4-E2B | 2.3B hiệu dụng | ~5.1B | 63.0% | 76% |
| Qwen 3.5-2B (đặc) | 2.0B | 2.0B | 36.0% | 89% |
| **Liquid LFM 2.5-8B-A1B** | 1.5B hoạt động | 8.3B | 40.0% | 83% |
| Qwen 3.5-0.8B (đặc) | 0.8B | 0.8B | 37.0% | 90% |

Trong dải 1–2.5B tham số hoạt động, Gemma 4-E2B vẫn là nhà vô địch agent trình duyệt rõ ràng ở 63% — không gì trong hạng trọng số này đến gần. LFM 2.5 đứng thứ hai trong nhóm ở 40%, vượt cả hai Qwen nhỏ 3–4 điểm với compute hoạt động tương đương. Đáng lưu ý: LFM 2.5 có footprint *lưu trữ* cao nhất trong nhóm này (8.3 GB trọng số ở fp16, hay khoảng 4.6 GB ở int4), nên nó nhỏ khi chạy nhưng không nhỏ trên đĩa — đánh đổi của MoE.

Tuyên bố của Liquid AI rằng dòng 2.5 được tinh chỉnh cho dùng công cụ được dữ liệu ủng hộ một phần. Tỷ lệ gọi công cụ ở 83% nằm giữa các Qwen nhỏ "tự tin về công cụ nhưng sai" (89–90%) và mức 92% chừng mực hơn của Sonnet. Mô hình đã học cách *với lấy* công cụ ở đúng tỷ lệ. Chỗ nó hụt là ở việc *chọn* công cụ — chọn đúng công cụ cho một tác vụ điều khiển DOM cụ thể. Chúng tôi nghi ngờ một phần do huấn luyện thuần suy luận: một mô hình CoT-first đốt token để cân nhắc trước khi hành động, điều có thể trông như "không gọi công cụ" trên benchmark one-shot ngay cả khi quyết định nền lẽ ra đã đúng ở lượt thứ hai.

## Chỗ LFM 2.5 bất đồng với Sonnet

Nhìn phân rã theo từng tác vụ, độ lệch có tính hệ thống, không ngẫu nhiên. LFM 2.5 có thiên kiến ưa thích công cụ rõ ràng so với Sonnet:

- **Dùng ít `get_accessibility_tree`:** 18 lựa chọn vs 32 của Sonnet. Cây khả năng tiếp cận là công cụ chuẩn "xem cấu trúc trang trước khi hành động", và Sonnet với tới nó nhiều hơn bất kỳ công cụ nào khác.
- **Dùng ít `navigate`:** 14 vs 23 của Sonnet. LFM 2.5 đôi khi chuyển sang `new_tab` hoặc `research_url` trong khi Sonnet chỉ đơn giản điều hướng tab hiện tại.
- **Dùng quá `read_page` và `research_url`:** 13 + 9 vs 5 + 0 của Sonnet. Sonnet không bao giờ chọn `research_url` trong 100 trường hợp này. LFM 2.5 với tới các công cụ đọc nội dung như phản ứng mặc định.
- **Trả về không-công cụ thường xuyên hơn:** 17 trường hợp LFM 2.5 chỉ xuất văn bản, vs 8 của Sonnet. Mười ba trong số đó trùng với các trường hợp Sonnet chọn một công cụ thật.

Điều này đọc ít giống "mô hình không thể suy luận về hành động trình duyệt" và giống "mô hình có một lý thuyết khác về việc nên làm gì trước." Bản năng của nó là đọc nội dung trước khi tác động lên nó; bản năng của Sonnet là kiểm tra cấu trúc trang trước. Cả hai đều là chiến lược mạch lạc. Chúng chỉ khác nhau.

## Chỗ LFM 2.5 phù hợp cho WebBrain

Với 1.5B tham số hoạt động mỗi token, LFM 2.5-8B-A1B nằm trong một ngách hữu ích cho suy luận on-device: chi phí runtime tương đương Gemma 4-E2B (2.3B hiệu dụng), trọng số mở, được thiết kế ngay từ ngày đầu cho laptop và NPU, và được tinh chỉnh cho dùng công cụ. Chúng tôi đã [viết trước đây](/blog/llm-tool-calling-benchmark) về việc muốn đưa suy luận trong trình duyệt vào các bản WebBrain sắp tới qua WebGPU, và bài toán chọn mô hình cho con đường đó về cơ bản khác với câu hỏi "mô hình tốt nhất trên GPU mạnh". Bạn muốn thứ có *compute mỗi token* luôn thấp, nằm vừa trong ngân sách bộ nhớ trình duyệt khả dụng, và suy giảm êm khi máy của người dùng đang tải nặng. Qua lăng kính đó, một MoE chỉ kích hoạt 1.5B mỗi lần chính xác là kiến trúc bạn muốn — bạn trả một lần chi phí nạp trọng số, rồi chạy rẻ.

Cho định tuyến công cụ thuần trên các tác vụ trình duyệt hôm nay, Gemma 4-E2B vẫn là lựa chọn mô hình nhỏ ở 63%. LFM 2.5 là á quân trong hạng compute của nó ở 40%, và mô hình còn rất mới — đây là phép đo WebBrain đầu tiên chúng tôi có về nó. Trọng tâm của Liquid AI vào triển khai on-device cũng có nghĩa câu chuyện suy luận (lượng tử hóa, đường NPU di động, độ trễ xác định) được họ coi trọng hơn các lab nhắm serving quy mô cloud. Điều đó quan trọng với use case của chúng tôi.

Hai việc cụ thể chúng tôi sẽ thử tiếp: (1) điều chỉnh system prompt của WebBrain để đẩy việc chọn công cụ theo hướng kiểm-tra-trước thay vì đọc-trước — riêng thay đổi đó có thể lấy lại vài điểm mà không cần huấn luyện lại gì cả; (2) chạy lại với vòng lặp agent đa lượt thay vì chấm điểm single-shot, vì một mô hình suy luận CoT có lẽ bị đánh giá thấp bởi cách đánh giá "cuộc gọi công cụ đầu tiên".

## Kết luận: vẫn là Gemma 4-E2B cho chưng cất

Với bất kỳ ai chọn một mô hình nhỏ để *xây dựng trên đó* — chưng cất, fine-tune, đưa vào extension hay app — quyết định hiện tại không hề sát sao. Gemma 4-E2B là lựa chọn tốt hơn, và không chỉ vì khoảng cách 23 điểm về tool calling trên trình duyệt (63% vs 40% so với Sonnet).

Giấy phép cũng quan trọng. Gemma 4 phát hành theo [Apache 2.0 thuần](https://ai.google.dev/gemma/terms) — một thay đổi thực sự so với các thế hệ Gemma trước, vốn mang giấy phép hạn chế tùy chỉnh. Không ngưỡng doanh thu, không điều kiện sử dụng, không nghĩa vụ phải quay lại đàm phán lại. Bạn có thể fine-tune Gemma 4, phân phối lại dẫn xuất một cách thương mại, và thậm chí cạnh tranh với chính sản phẩm của Google mà không cần hỏi ai.

LFM 2.5 phát hành theo [LFM Open License v1.0](https://www.liquid.ai/lfm-license), phái sinh từ Apache-2.0 nhưng thêm một điều khoản hệ trọng: sử dụng thương mại miễn phí *chừng nào doanh thu hằng năm của bạn dưới 10 triệu USD*. Vượt ngưỡng và quyền thương mại chấm dứt — bạn phải liên hệ `sales@liquid.ai` để lấy giấy phép trả phí. Điều này hoàn toàn hợp lý từ phía Liquid. Họ không có ngân sách nghiên cứu-dẫn-đầu-thua-lỗ của Google, và sàn 10 triệu USD được hiệu chỉnh để cho người nghiệp dư, nhà nghiên cứu và startup chưa có doanh thu dùng mô hình tự do trong khi kiếm tiền từ phần đuôi enterprise. Đó là mô hình kinh doanh hợp lý cho một lab trẻ.

Nhưng nếu bạn là một startup hay dự án mã nguồn mở đang quyết định chưng cất mô hình nào lên đích phần cứng của riêng mình, vách 10 triệu USD đó là bài toán của con-người-tương-lai đáng để suy nghĩ. Nếu dự án của bạn thành công và vượt ngưỡng sau ba năm nữa, bạn sẽ ở thế phải đàm phán lại giữa chừng hoặc viết lại stack trên một nền khác. Gemma 4 không có rủi ro đó — giấy phép bạn bắt đầu là giấy phép bạn giữ.

Vậy: LFM 2.5 là một kiến trúc on-device thú vị từ một lab đáng theo dõi, và chúng tôi sẽ kiểm thử lại dòng này khi nó tiến hóa. Cho vị trí mô hình nhỏ của WebBrain hôm nay, chúng tôi vẫn đi với Gemma 4-E2B.

## Khả năng tái lập

Baseline đóng băng (system prompt + mảng công cụ từ lượt chạy ngày 23 tháng 5 của Sonnet, 41 công cụ, hash hệ thống `5c4fac1387025050`) và bản vá runner nằm trong repo. Để tái lập kết quả LFM 2.5 này trên instance Ollama của chính bạn:

```
ollama pull maternion/lfm2.5
export WB_FREEZE_BASELINE=test/llm/freeze/baseline-2026-05-23.json
node test/llm/run-llamacpp.mjs \
  --base http://localhost:11434/v1 \
  --model maternion/lfm2.5
```

Bạn nên thấy một banner như:

```
▸ FROZEN baseline loaded: test/llm/freeze/baseline-2026-05-23.json
  source: anthropic/claude-sonnet-4.6 @ 2026-05-23T18-47-31-246Z
  tools=41, systemBytes=35242, systemHash=5c4fac1387025050…
```

Nếu bạn không thấy banner đó, lượt chạy đang ở trên lược đồ sống (trôi) và các con số không so sánh được.

Toàn bộ dữ liệu và trình khám phá tương tác:

- [github.com/webbrain-one/webbrain/tree/main/test/llm/analysis](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis) — các bảng tính và ma trận HTML theo tác vụ
- [freeze/baseline-2026-05-23.json](https://github.com/webbrain-one/webbrain/blob/main/test/llm/freeze/baseline-2026-05-23.json) — snapshot mà runner ghim vào

Tags: #LFM2.5 #LiquidAI #SmallLanguageModel #ToolCalling #BrowserAgent #OnDeviceAI

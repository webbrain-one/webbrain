---
title: >
  Sáu mô hình thị giác Qwen giá rẻ, so sánh: 600 yêu cầu, 54 xu trên OpenRouter
slug: qwen-budget-vision-openrouter
sortOrder: -250
date: 2026-08-22
readTime: 7 min read
description: >
  Chúng tôi đã chạy mọi mô hình thị giác Qwen dưới một đô hiện hành trên OpenRouter qua benchmark thị giác trình duyệt 100 trường hợp của WebBrain. Qwen3-VL-32B Instruct thắng về chất lượng, bản MoE 30B-A3B sánh ngang với tốc độ gấp đôi, và các biến thể thinking tính phí gấp bốn đến năm lần token đầu ra cho mức cải thiện không đáng kể.
excerpt: >
  Bản Dense 32B Instruct giành vương miện chất lượng với 69 lượt đạt nghiêm ngặt. Bản MoE 30B-A3B chỉ kém một lượt với một nửa độ trễ. Cả hai biến thể thinking tốn gấp 4-5 lần token đầu ra và không vượt qua các bản instruct anh em của chúng — trừ ở 8B, nơi thinking mang lại 13 lượt đạt.
titleTag: >
  Sáu Mô Hình Thị Giác Qwen Giá Rẻ Được So Sánh Trên OpenRouter - Blog WebBrain
ogTitle: >
  Sáu mô hình thị giác Qwen giá rẻ được so sánh trên OpenRouter
ogDescription: >
  600 yêu cầu hình ảnh, không lỗi, tổng cộng 54 xu. Nơi các mô hình thị giác rẻ của Qwen thực sự khác biệt: độ trễ, mức đốt token đầu ra, và một vách đá dựng đứng dưới mốc 30B.
twitterTitle: >
  Sáu mô hình thị giác Qwen giá rẻ được so sánh trên OpenRouter
twitterDescription: >
  Qwen3-VL-32B Instruct thắng benchmark trình duyệt 100 trường hợp của chúng tôi với $0.02 mỗi lượt chạy đầy đủ. Các biến thể thinking tính phí gấp 4-5 lần token. Bảng đầy đủ ở bên trong.
keywords:
  - Qwen3-VL
  - OpenRouter
  - vision model benchmark
  - browser agent
  - qwen3.5-35b-a3b
  - Qwen3-VL-32B Instruct
  - Qwen3-VL-30B-A3B
  - reasoning models
  - vision language model
  - WebBrain
tags:
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Bạn không cần một API đắt đỏ để trang bị mắt cho một agent trình duyệt.** Chúng tôi đã đưa cả sáu mô hình có khả năng thị giác dưới một đô của Qwen trên OpenRouter qua [benchmark thị giác trình duyệt 100 trường hợp của chúng tôi](https://github.com/webbrain-one/webbrain/tree/main/test/vision) — cùng ảnh chụp màn hình, cùng prompt sản xuất sáu phần, cùng rubric nghiêm ngặt mà chúng tôi dùng để đánh giá hệ thống thị giác của chính WebBrain. Toàn bộ 600 yêu cầu hoàn tất mà không một lỗi nào, và toàn bộ đợt quét chỉ tốn **$0.53**. Bản dense Qwen3-VL-32B Instruct thắng về chất lượng. Người anh em MoE của nó sánh ngang với tốc độ gấp đôi. Và hai biến thể "thinking" tính phí gấp bốn đến năm lần token đầu ra cho mức cải thiện đếm trên đầu ngón tay.
---

## Đội hình mô hình

Sáu model ID, tất cả được phục vụ qua cùng một tài khoản OpenRouter vào ngày 22 tháng 8, 2026. Giá là giá niêm yết của OpenRouter cho mỗi một triệu token:

| Mô hình | Kiến trúc | Đầu vào / 1M tok | Đầu ra / 1M tok |
| --- | --- | ---: | ---: |
| `qwen/qwen3-vl-8b-instruct` | VL dense, 8B | $0.117 | $0.455 |
| `qwen/qwen3-vl-8b-thinking` | VL dense, 8B + reasoning | $0.18 | $2.10 |
| `qwen/qwen3-vl-30b-a3b-instruct` | VL MoE, ~3B hoạt động | $0.13 | $0.52 |
| `qwen/qwen3-vl-30b-a3b-thinking` | VL MoE, ~3B hoạt động + reasoning | $0.20 | $2.40 |
| `qwen/qwen3-vl-32b-instruct` | VL dense, 32B | $0.104 | $0.416 |
| `qwen/qwen3.5-35b-a3b` | MoE đa dụng (văn bản+hình ảnh+video) | $0.25 | $1.25 |

Hãy chú ý những gì vắng mặt trong bảng đó: bất kỳ mô hình đắt tiền nào. Dòng đắt nhất tốn một phần tư xu cho 1K token đầu vào. Đây là phân khúc giá rẻ, và câu hỏi là bao nhiêu năng lực còn sống sót ở đây.

## Kết quả

Mọi mô hình đều xem cả 100 trường hợp với hợp đồng ảnh chụp màn hình sản xuất của WebBrain: temperature 0, tối đa 800 token, sáu phần bắt buộc, chấm điểm rubric nghiêm ngặt so với các dữ kiện mong đợi. Một lượt đạt nghiêm ngặt nghĩa là hợp đồng đầy đủ cộng các dữ kiện có trọng số của trường hợp được khôi phục mà không có mâu thuẫn nghiêm trọng.

| Mô hình | Lượt đạt nghiêm ngặt | Rubric trung bình | Độ trễ trung bình | Token đầu ra | Chi phí / lượt chạy 100 trường hợp |
| --- | ---: | ---: | ---: | ---: | ---: |
| **Qwen3-VL-32B Instruct** | **69** | **91.9%** | 4.6 s | 22.2K | **$0.022** |
| Qwen3-VL-30B-A3B Instruct | 68 | 91.3% | **2.2 s** | 17.1K | $0.024 |
| Qwen3.5-35B-A3B | 67 | 90.8% | 5.2 s | 55.4K | $0.099 |
| Qwen3-VL-30B-A3B Thinking | 62 | 88.9% | 6.3 s | 68.5K | $0.188 |
| Qwen3-VL-8B Thinking | 61 | 86.7% | 6.4 s | 75.5K | $0.180 |
| Qwen3-VL-8B Instruct | 48 | 84.0% | 2.1 s | 14.9K | $0.021 |

Ba điều nổi bật.

**Vị trí đầu tiên là một trận hòa đội lốt.** Bản dense 32B ghi nhiều hơn bản MoE 30B-A3B đúng một lượt đạt nghiêm ngặt và nửa điểm rubric. Nhưng bản MoE trả lời trong 2.2 giây trong khi mô hình dense cần tới 4.6. Với một agent trình duyệt tương tác theo dõi ảnh chụp màn hình của chính nó, độ trễ cộng dồn qua từng bước của một tác vụ; chúng tôi sẽ chọn bản MoE cho các vòng lặp sản xuất và mô hình dense khi bạn muốn độ chính xác tối đa mỗi yêu cầu.

**Bản đa dụng không thắng các bản chuyên dụng.** Qwen3.5-35B-A3B là lựa chọn mang hình dáng flagship — lớp ngữ cảnh lớn hơn, đầu vào video, thế hệ mới nhất. Trên màn hình trình duyệt nó về thứ ba, sau cả hai người anh em VL chuyên dụng, trong khi đốt gấp 2-4 lần token đầu ra của chúng. Nếu khối công việc của bạn là ảnh chụp màn hình, các dòng tinh chỉnh VL đơn giản là tốt hơn và rẻ hơn.

**Bản 8B instruct là một sản phẩm khác.** Với 48 lượt đạt nghiêm ngặt, nó kém nhóm dẫn đầu hai mươi điểm, và hình dạng đường cong thất bại của nó quan trọng hơn con số trung bình mà chúng ta sẽ xem bên dưới.

## Tiền nhiều hơn mua được gì

Tỷ lệ lượt đạt nghiêm ngặt theo dải độ khó (mỗi dải 20 trường hợp):

| Dải | 8B Inst | 8B Think | 30B MoE Inst | 30B MoE Think | 32B Inst | 35B A3B |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Dễ | 60% | 65% | 70% | 65% | 70% | 80% |
| Cơ bản | 65% | 70% | 80% | 80% | 75% | 70% |
| Trung bình | 50% | 65% | 70% | 65% | 80% | 60% |
| Nâng cao | 35% | 55% | 60% | 50% | 65% | 70% |
| Thách thức | 30% | 50% | 60% | 50% | 55% | 55% |

Bản 8B instruct rơi tự do đúng chỗ một agent trình duyệt cần trợ giúp nhất: lớp phủ phức tạp, điều khiển bị che, trạng thái mơ hồ. Mọi mô hình từ 30B trở lên giữ mức sàn xấp xỉ 55-70% trên cả năm dải. Dưới 30B, chỉ biến thể thinking giữ được hình dạng đó.

## Thinking: đáng giá ở 8B, không đáng ở 30B

Đây là thí nghiệm sạch nhất trong bộ, vì cả hai cỡ đều đi kèm cặp checkpoint instruct/thinking:

- **Ở 8B:** thinking cộng thêm **+13 lượt đạt nghiêm ngặt** (61 so với 48). Nếu bạn bị kẹt với mô hình nhỏ, checkpoint reasoning thực sự cứu các trường hợp khó — dải nâng cao nhảy từ 35% lên 55%.
- **Ở 30B:** thinking *mất* sáu lượt đạt (62 so với 68). Bất kể các token thêm mua được gì, chúng cũng mua cả chứng nghĩ nhiều trên màn hình dễ.

Đằng nào bạn cũng phải trả giá: các biến thể thinking phát ra **gấp 4-5 lần token hoàn thành** so với anh em instruct của chúng (75.5K so với 14.9K ở 8B; 68.5K so với 17.1K ở 30B), chạy chậm hơn khoảng ba lần, và tốn gấp khoảng tám lần mỗi lượt chạy theo giá niêm yết.

Một lưu ý đo lường cho bất kỳ ai muốn lặp lại thí nghiệm này: harness của chúng tôi ghi nhận `reasoning_content` kiểu OpenAI, trong khi OpenRouter truyền reasoning dưới trường `reasoning` riêng của nó, nên phần văn bản reasoning chúng tôi thu được rỗng dù mức sử dụng token cho thấy rõ reasoning đã diễn ra và bị tính phí. Điểm số được tính trên nội dung cuối cùng, điều này công bằng — nhưng hãy coi các trường "reasoning chars" trong kết quả đã commit của chúng tôi bằng không theo quy ước, không phải theo quan sát.

## Nơi tất cả đều gãy

Tỷ lệ lượt đạt nghiêm ngặt theo danh mục phơi bày những điểm mù chung mà bao nhiêu tham số trong phân khúc này cũng không sửa được:

| Danh mục | Tốt nhất trong sáu | Tệ nhất trong sáu |
| --- | ---: | ---: |
| form-validation | 20% (hai mô hình) | 0% (bốn mô hình) |
| modal-overlay | 20% (hai mô hình) | 0% (bốn mô hình) |
| multilingual-OCR | 40% (bản đa dụng 35B) | 0% (ba mô hình) |
| calendar | 100% | 20% (8B Instruct) |
| checkout | 80% | 20% (8B Instruct) |
| consent-banner | 100% | 0% (8B Instruct) |

Xác thực biểu mẫu và lớp phủ modal đều khắc nghiệt trên toàn bảng — đây chính xác là những trạng thái mà một agent tự động hóa cần thị giác đáng tin cậy nhất, và toàn bộ phân khúc giá rẻ hầu như bỏ lỡ chúng. Trong khi đó, thông báo toast, bảng dữ liệu và đọc biểu đồ là những chiến thắng dễ dàng ở mức 100% gần như mọi nơi.

Mười tám trong số 100 trường hợp thất bại với **cả sáu mô hình**. Đó là mức sàn trung thực của phân khúc giá này hôm nay, và là một danh sách mục tiêu hữu ích cho các bản fine-tune như [mô hình chuyên trình duyệt 450M của chúng tôi](/blog/tiny-vision-models-compared-ii).

Một câu chuyện để đời: ở trường hợp 001 — một màn hình đăng nhập bình thường — mô hình *duy nhất* đạt điểm tuyệt đối là bản 8B Instruct, kẻ thể hiện tồi tệ nhất tổng thể. Mọi người anh em lớn hơn đều đánh mất chi tiết. Mô hình nhỏ thì thiếu tin cậy; còn xếp hạng cũng vậy.

## Nên gọi mô hình nào

- **Agent trình duyệt trong sản xuất:** Qwen3-VL-30B-A3B Instruct — độ chính xác bách phân vị 90 ở trung vị 2.2 s và ~$0.24 cho mỗi nghìn ảnh chụp màn hình.
- **Độ chính xác tối đa mỗi yêu cầu:** Qwen3-VL-32B Instruct, hơn một lượt đạt, chậm gấp đôi.
- **Bị kẹt dưới 10B:** cứ chọn biến thể thinking mà không áy náy — đó là mô hình nhỏ duy nhất ở đây không sụp đổ trên các trang khó.
- **Bỏ qua cho công việc thị giác:** Qwen3.5-35B-A3B (mô hình tốt, sai công cụ) và cả hai biến thể thinking từ 30B trở lên (trả nhiều hơn để điểm thấp hơn).

Harness hoàn chỉnh — ảnh chụp màn hình, các dữ kiện mong đợi, mã chấm điểm, và cả sáu thư mục kết quả đã commit — nằm ở [`test/vision`](https://github.com/webbrain-one/webbrain/tree/main/test/vision) trên GitHub.

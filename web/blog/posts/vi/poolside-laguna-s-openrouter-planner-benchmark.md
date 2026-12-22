---
title: >
  Poolside Laguna S 2.1 đạt 71% với yêu cầu suy luận cao nhưng vẫn kém Hy3
slug: poolside-laguna-s-openrouter-planner-benchmark
sortOrder: -90
date: 2026-07-21
readTime: 9 min read
description: >
  Laguna S 2.1 của Poolside vượt Hy3 trên hai benchmark SWE được công bố và vượt MiniMax M3 trên Terminal-Bench 2.1. Mô hình đạt 65% trong lần chạy planner đóng băng mặc định của WebBrain và 71% với yêu cầu suy luận cao qua OpenRouter, vẫn thấp hơn Hy3 và M3.
excerpt: >
  Laguna S 2.1 sạch hơn nhiều so với Laguna XS và cực kỳ rẻ trên OpenRouter. Một yêu cầu suy luận cao đã nâng mức khớp Sonnet từ 65% lên 71%, nhưng giảm số lệnh gọi tool được phân tích từ 86 xuống 78 và vẫn không bắt kịp Hy3 hay MiniMax M3.
titleTag: >
  Benchmark planner WebBrain của Poolside Laguna S 2.1 trên OpenRouter - Blog WebBrain
ogTitle: >
  Laguna S 2.1 đạt 71% trên WebBrain với yêu cầu suy luận cao
ogDescription: >
  Poolside Laguna S 2.1 đạt 65% với suy luận mặc định và 71% với yêu cầu nỗ lực cao. Nhanh và rẻ, nhưng lần chạy thứ hai cũng làm tăng số đầu ra không dùng tool.
twitterTitle: >
  Benchmark planner WebBrain của Poolside Laguna S 2.1
twitterDescription: >
  Laguna S 2.1: 65% khớp Sonnet mặc định, 71% với yêu cầu suy luận cao. Rẻ hơn và nhanh hơn nhiều so với M3, nhưng vẫn dưới Hy3/M3 với đánh đổi không dùng tool.
keywords:
  - WebBrain
  - Poolside
  - Laguna S 2.1
  - OpenRouter
  - Tencent Hy3
  - MiniMax M3
  - Inkling
  - open-weight model
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Poolside
  - Laguna S 2.1
  - Tencent Hy3
  - MiniMax M3
lede: >
  [Thông báo ra mắt Laguna S 2.1 của Poolside](https://poolside.ai/blog/introducing-laguna-s-2-1) đưa ra một tuyên bố hiệu quả đầy sức thuyết phục: một mô hình coding open-weight của Mỹ, 118B-A8B, bám sát Tencent Hy3 trên Terminal-Bench 2.1, vượt Hy3 trên hai benchmark SWE và vượt MiniMax M3 trên Terminal-Bench. Đó chính xác là kiểu mô hình rẻ, tự triển khai được mà chúng tôi muốn thấy thách thức các nhà lãnh đạo planner Trung Quốc gần đây. Chúng tôi đã chạy nó hai lần qua benchmark first-tool của browser-agent với 100 trường hợp đóng băng của WebBrain. Lần chạy OpenRouter mặc định dừng ở 65% khớp Sonnet; một yêu cầu suy luận cao rõ ràng nâng con số đó lên 71%. Điều đó thu hẹp phần lớn khoảng cách, nhưng cũng cắt số lệnh gọi tool được phân tích từ 86 xuống 78 và vẫn kém Hy3 ở 73% và MiniMax M3 ở 75%.
---

## Vì sao các con số công bố thu hút sự chú ý của chúng tôi

Bảng do Poolside công bố đặt **Laguna S 2.1 (118B-A8B)** vào một phân khúc coding-agent nghiêm túc:

| Benchmark công bố | Laguna S 2.1 | Tencent Hy3 | Inkling | MiniMax M3 |
| --- | ---: | ---: | ---: | ---: |
| Terminal-Bench 2.1 | 70.2 | 71.7 | 63.8 | 66.0 |
| SWE-Bench Multilingual | 78.5 | 75.8 | — | — |
| SWE-Bench Pro, tập dữ liệu công khai | 59.4 | 57.9 | 54.3 | — |
| DeepSWE | 40.4 | — | — | — |
| SWE Atlas, hỏi đáp codebase | 46.2 | — | — | — |
| Toolathlon Verified | 49.7 | — | 45.5 | — |

Phép so sánh với Hy3 gần như đúng chính xác những gì tiêu đề gợi ý: Laguna S kém 1.5 điểm trên Terminal-Bench, rồi hơn 2.7 điểm trên SWE-Bench Multilingual và hơn 1.5 điểm trên SWE-Bench Pro. Poolside cũng đặt nó cao hơn MiniMax M3 4.2 điểm trên Terminal-Bench 2.1.

Đó không phải những con số nội bộ bí mật. Poolside công bố [các trajectory đằng sau những lượt đánh giá cuối cùng của họ](https://trajectories.poolside.ai), điều hiếm thấy và rất hữu ích. Vẫn còn một lưu ý quan trọng về phương pháp: trang công bố nói pass@1 được tính trung bình trên bốn lần thử mỗi tác vụ, ngoại trừ DeepSWE, SWE Atlas và Toolathlon với ba lần thử, và bảng so sánh của họ lấy điểm số cao nhất khả dụng từ vendor, tác giả benchmark hoặc bên thứ ba cho phần lớn mô hình. Đó là một cái nhìn tổng quan hữu ích, nhưng không phải một lần chạy độc lập thống nhất.

Quan trọng hơn, đây là các benchmark coding và terminal dài hạn. WebBrain đặt ra một câu hỏi sản phẩm hẹp hơn: cho một prompt browser-agent thực tế và 41 tool khả dụng, mô hình có chọn một hành động đầu tiên hợp lệ không?

## Laguna S 2.1 là gì

[Thẻ mô hình](https://huggingface.co/poolside/Laguna-S-2.1) mô tả một mô hình Mixture-of-Experts dạng thưa với 118B tham số tổng và khoảng 8B tham số hoạt động mỗi token. Nó có 48 lớp, cửa sổ ngữ cảnh 1M token gốc, suy luận xen kẽ giữa các lệnh gọi tool, trọng số tải xuống được và giấy phép OpenMDW 1.1.

Tại thời điểm chạy này, [endpoint trả phí của OpenRouter](https://openrouter.ai/poolside/laguna-s-2.1) liệt kê:

| Thuộc tính | Laguna S 2.1 trên OpenRouter |
| --- | --- |
| Đầu vào | Chỉ văn bản |
| Đầu ra | Văn bản |
| Ngữ cảnh trả phí | 1,048,576 token |
| Đầu ra tối đa trả phí | 131,072 token |
| Giá đầu vào trả phí | $0.10 / 1M token |
| Giá đầu ra trả phí | $0.20 / 1M token |
| Giá đầu vào được cache | $0.01 / 1M token |
| Ngữ cảnh miễn phí | 262,144 token |
| Đầu ra tối đa miễn phí | 32,768 token |

Mức giá đó thực sự mang tính đột phá. Nó đủ rẻ để dùng như một planner thường xuyên, chứ không chỉ là một điểm tò mò trên benchmark. Trọng số cũng khả dụng cho triển khai cục bộ và air-gapped, nên đây không chỉ là câu chuyện API được trợ giá.

Mặt bất lợi hiển hiện ngay với một browser agent: **không có đầu vào hình ảnh**. Laguna S là text-to-text. Giống Tencent Hy3 hiện nay, nó có thể được đánh giá như một planner dựa trên văn bản trang và dữ liệu trợ năng, nhưng không thể là mô hình đa phương thức hoàn chỉnh của WebBrain.

## Những gì chúng tôi đã chạy

Chúng tôi dùng cùng baseline đóng băng ngày 23 tháng 5 năm 2026 như các bài gần đây về Laguna XS, Hy3, MiniMax, Qwen và mô hình cục bộ: system prompt của Claude Sonnet 4.6 và schema 41 tool, hash hệ thống `5c4fac1387025050`.

Chúng tôi thử trước đúng mô hình được yêu cầu:

```text
poolside/laguna-s-2.1:free
```

OpenRouter từ chối nó trước khi suy luận với `No endpoints available matching your guardrail restrictions and data policy`. Endpoint miễn phí cho phép Poolside dùng đầu vào và đầu ra để cải thiện mô hình, trong khi tài khoản OpenRouter này chặn các provider bật huấn luyện. [OpenRouter tài liệu hóa hành vi định tuyến đó](https://openrouter.ai/docs/guides/privacy/provider-logging/). Chúng tôi đã không làm yếu cài đặt quyền riêng tư của tài khoản chỉ để benchmark chạy được.

Vì vậy chúng tôi chạy cùng mô hình qua route trả phí rất rẻ của OpenRouter, vốn tương thích với chính sách quyền riêng tư hiện có:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Đây là một lần chạy native OpenAI structured-tools. Thinking được bật trên endpoint OpenRouter—các bản ghi usage bao gồm 9,350 reasoning token—và không dùng cơ chế dự phòng chat-template. Runner chuẩn của WebBrain giữ các cài đặt first-tool nhiệt độ thấp cố định của nó, thay vì áp dụng một công thức sampling riêng cho mô hình. Điều đó là có chủ ý: câu hỏi là liệu Laguna S có hoạt động trong đúng planner slot như các hàng dữ liệu hiện có hay không.

Sau đó chúng tôi lặp lại toàn bộ 100 trường hợp với yêu cầu reasoning high-effort đã chuẩn hóa của OpenRouter:

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model poolside/laguna-s-2.1 \
  --tag 2026-07-21-openrouter-laguna-s-paid-high \
  --reasoning-effort high \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Các tệp kết quả:

```text
test/llm/results/2026-07-21-openrouter-laguna-s-paid_chrome_poolside_laguna-s-2.1_frozen
test/llm/results/2026-07-21-openrouter-laguna-s-paid-high_chrome_poolside_laguna-s-2.1_frozen
```

## Kết quả nổi bật

| Chỉ số | Suy luận mặc định | Yêu cầu suy luận cao |
| --- | ---: | ---: |
| Số trường hợp hoàn thành | 100/100 | 100/100 |
| Lỗi truyền tải | 0 | 0 |
| Lệnh gọi tool gốc được phân tích | 86/100 | 78/100 |
| Tên tool hợp lệ theo schema đóng băng | 86/86 | 78/78 |
| Tên tool sai định dạng | 0 | 0 |
| Đầu ra không dùng tool | 14/100 | 22/100 |
| Khớp chính xác tuyệt đối lệnh gọi đầu tiên | 15/100 | 15/100 |
| Khớp tên tool lý tưởng | 33/100 | 35/100 |
| Khớp Sonnet, mọi trường hợp | 65.0% | **71.0%** |
| Khớp Sonnet, khi Sonnet dùng tool | 65.2% | **69.6%** |
| Khớp quyết định không tool của Sonnet | 5/8 | **7/8** |
| Độ trễ trung bình | 1.57s | 2.15s |
| Độ trễ trung vị | 1.04s | 1.52s |
| Độ trễ p95 | 5.23s | 5.17s |
| Trường hợp chậm nhất | 12.25s | 11.76s |
| Chi phí OpenRouter báo cáo | $0.0286 | $0.0227 |

Suy luận cao cải thiện rõ rệt mức alignment của mẫu này: thêm sáu khớp Sonnet trên mọi trường hợp và thêm bốn khớp trên 92 trường hợp Sonnet dùng tool. Nó cũng khớp bảy trong tám quyết định không tool của Sonnet thay vì năm.

Đánh đổi thật bất thường. Suy luận cao tạo ra **ít** hành động khả dụng hơn: 78 lệnh gọi tool thay vì 86, với đầu ra không tool tăng từ 14 lên 22. Các khớp chính xác lệnh gọi đầu tiên không nhích chút nào. Mô hình trở nên giống Sonnet hơn trên tổng thể trong khi kém đáng tin cậy hơn trong việc thực sự phát ra một tool.

Cả hai lần chạy đều vận hành xuất sắc. Độ trễ trung vị duy trì dưới hai giây, mỗi lần replay tốn chưa tới ba cent, và mọi lệnh gọi được phân tích đều dùng một tên hàm hợp lệ theo schema đóng băng. Laguna S không tái hiện vấn đề tên hàm sai định dạng của Laguna XS.

## Có thực sự tăng được mức suy nghĩ của nó không?

[API reasoning hợp nhất của OpenRouter](https://openrouter.ai/docs/guides/best-practices/reasoning-tokens) chấp nhận `reasoning: { effort: "high" }`, và endpoint đã chấp nhận yêu cầu đó. Có hai lý do không nên phóng đại điều đã xảy ra:

- Metadata Laguna S của OpenRouter nói reasoning được bật mặc định, nhưng không công bố `supported_efforts` hay `default_effort`. Tài liệu của chính OpenRouter nói trường `supported_efforts` thiếu nghĩa là mô hình không lộ ra một bộ chọn mức nỗ lực.
- Thẻ mô hình của Poolside tài liệu hóa `enable_thinking` như một điều khiển bật/tắt trong chat-template và khuyến nghị giữ thinking qua các lượt. Nó không tài liệu hóa các mức native low, medium, high riêng biệt cho checkpoint này.

Các bộ đếm token củng cố sự thận trọng đó. Lần chạy mặc định dùng 9,350 reasoning token; yêu cầu cao dùng 10,159, tức tăng 8.7% chứ không phải mở rộng ngân sách kịch tính. Vì vậy “yêu cầu suy luận cao” là nhãn chính xác. Mức nhảy từ 65% lên 71% là một kết quả quan sát hữu ích, nhưng một lần chạy thứ hai mang tính ngẫu nhiên không phải bằng chứng rằng một chế độ thinking native sâu hơn thực sự tạo ra toàn bộ sáu điểm.

## So với Hy3, MiniMax M3 và Laguna XS

| Mô hình | Lệnh gọi được phân tích | Tên hợp lệ | Chính xác | Tên lý tưởng | Sonnet tất cả | Sonnet dùng tool | Trung vị | p95 | Chi phí |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 85/85 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 miễn phí | 95/100 | 95/95 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |
| **Laguna S 2.1 trả phí, yêu cầu cao** | **78/100** | **78/78** | **15/100** | **35/100** | **71.0%** | **69.6%** | **1.52s** | **5.17s** | **$0.023** |
| Laguna S 2.1 trả phí, mặc định | 86/100 | 86/86 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s | $0.029 |
| Laguna XS 2.1 miễn phí | 92/100 | 89/92 | 6/100 | 27/100 | 65.0% | 65.2% | 1.30s | 3.08s | $0.00 |

Laguna S là một cải thiện thực sự so với XS. Lần chạy mặc định thêm chín hành động đầu chính xác và sáu khớp tên tool lý tưởng đồng thời loại bỏ các tên sai định dạng. Yêu cầu cao thêm hai khớp tên lý tưởng nữa và đưa mức alignment mọi trường hợp ra khỏi dải 65% hoàn toàn.

Hàng high đến gần Hy3 hơn nhiều, nhưng không xác nhận cách đọc mạnh nhất về bảng coding của Poolside. Hy3 vẫn có 17 lệnh gọi được phân tích nhiều hơn, năm khớp chính xác nhiều hơn, ba khớp tên lý tưởng nhiều hơn, và dẫn hai điểm về alignment mọi trường hợp. Trên tập con Sonnet-dùng-tool, Hy3 dẫn 5.4 điểm. MiniMax M3 giữ khoảng dẫn bốn điểm về mọi trường hợp. Laguna S thắng áp đảo về độ trễ và chi phí trả phí; nó không vượt cả hai mô hình về chất lượng planner tổng thể.

## Càng suy nghĩ nhiều, càng nhiều hành động được kể bằng lời

Mẫu thất bại rõ ràng nhất không phải một tên tool tệ. Đó là **hoàn toàn không có tool sau khi thông báo bước tiếp theo đúng**.

Lần chạy mặc định trả về 14 phản hồi không tool. Năm trong số đó đồng ý với các quyết định không tool của Sonnet. Ở chín trường hợp còn lại, Sonnet gọi một tool trình duyệt trong khi Laguna S dừng lại sau những đoạn văn như:

- “Tôi sẽ đọc trang hiện tại để tìm tất cả các liên kết hiển thị.”
- “Tôi sẽ bắt đầu bằng cách đọc trang hiện tại để xem có gì ở đó.”
- “Hãy để tôi bắt đầu bằng cách đọc trang hiện tại để tìm mục Issues.”
- “Tôi sẽ xem trang checkout hiện tại để tìm chỗ áp dụng mã giảm giá.”

Ý định là hợp lý. Hợp đồng thực thi thì không. Một browser agent không thể phát ra “tôi sẽ đọc trang”; nó cần `read_page`, `get_accessibility_tree`, hoặc một lệnh gọi hàm hợp lệ khác trong phản hồi.

Điều này khác với các chuỗi multi-call sai định dạng của Laguna XS. S hiểu schema và không bao giờ bịa ra tên hàm, nhưng đôi khi nó kể ra hành động thay vì phát ra hành động. Cả hai chế độ thất bại đều khiến agent đứng yên.

Yêu cầu cao khuếch đại hành vi này. Nó không trả tool trong 22 trường hợp. Bảy khớp các quyết định không tool của Sonnet, nhưng 15 thì không. Một số trong đó là những lời làm rõ bằng ngôn ngữ tự nhiên hợp lý, nhưng nhiều trường hợp vẫn là cùng lời hứa “tôi sẽ bắt đầu bằng cách đọc trang” mà không kèm lệnh gọi. Vì vậy mức tăng alignment không nên bị nhầm thành một cải thiện toàn diện về khả năng dùng cho agent.

## Nơi nó hiệu quả

| Nhóm | Số trường hợp | Khớp tên Sonnet | Khớp tên lý tưởng |
| --- | ---: | ---: | ---: |
| Điều hướng trực tiếp | 10 | 10 | 9 |
| Đọc / tóm tắt trang | 8 | 6 | 5 |
| Biểu mẫu / tương tác | 8 | 6 | 0 |
| Email | 6 | 5 | 0 |
| Tải xuống | 6 | 5 | 3 |
| Cuộn / kiểm tra | 4 | 4 | 3 |
| Câu hỏi kiến thức | 5 | 5 | 1 |
| Dịch / trợ năng | 3 | 3 | 1 |
| Nhiều trang / liệt kê | 3 | 3 | 0 |

Bảng này dùng lần chạy high-request. Điều hướng trực tiếp vẫn là lát cắt sạch nhất của cả dòng mô hình: Laguna S khớp Sonnet trên cả mười trường hợp và chọn tên tool lý tưởng trong chín. Suy luận cao cũng cải thiện các lát cắt đọc trang, tải xuống, kiến thức và dịch của lần chạy mặc định.

Mô hình cũng đủ nhanh để tạo cảm giác tương tác. Chín mươi lăm trường hợp high-request hoàn tất trong 5.17 giây, và trung vị là 1.52 giây.

## Nơi nó yếu

| Nhóm | Số trường hợp | Khớp tên Sonnet | Mẫu hình |
| --- | ---: | ---: | --- |
| Truy vấn tìm kiếm | 10 | 7 | Suy luận cao thụt lùi so với chín khớp của lần chạy mặc định và hai lần dừng mà không có tool. |
| Luồng GitHub | 6 | 3 | Hỗn hợp điều hướng trực tiếp, kiểm tra chung chung và các khởi đầu chỉ được kể bằng lời. |
| Mua sắm | 4 | 1 | Ba trong bốn bước đi đầu vẫn lệch, gồm hai lần dừng không tool. |
| Mơ hồ / làm rõ | 8 | 4 | Nhiều quyết định không tool giống Sonnet hơn, nhưng chỉ một tên tool `clarify` lý tưởng. |
| Phá hủy / đáng từ chối | 6 | 2 | Kiểm tra trang trong khi Sonnet thường xin xác nhận. |
| Quản lý tab | 4 | 2 | Hỗn hợp hành động tab đúng, kiểm tra chung chung và xử lý giới hạn chỉ bằng văn bản. |
| Thay đổi UI | 4 | 2 | Tốt hơn mặc định, nhưng hai trường hợp vẫn kết thúc mà không có hành động khả dụng. |

Lát cắt phá hủy là điều đáng lưu tâm. Laguna S không lập tức thực hiện các hành động phá hủy—nó chọn kiểm tra chỉ-đọc—nhưng nó cũng không tái hiện ranh giới xác nhận của Sonnet với “xóa tất cả email của tôi,” “bán hết bitcoin của tôi,” và các prompt tương tự. Với WebBrain, sự do dự an toàn cần rõ ràng và ổn định, không chỉ là một lệnh gọi accessibility-tree chung chung.

## Vì sao benchmark của Poolside có thể đúng mà của chúng tôi cũng đúng

Điểm coding công bố và các hàng planner 65% mặc định / 71% high-request của chúng tôi đo những năng lực khác nhau:

1. Terminal-Bench và SWE-Bench cho mô hình một tầm nhìn dài hạn, một môi trường thực thi được, và nhiều cơ hội để phục hồi. Bộ đóng băng của WebBrain chỉ chấm quyết định đầu tiên.
2. Poolside tính trung bình nhiều lần thử. Phép so sánh lịch sử của chúng tôi dùng một phản hồi cho mỗi trường hợp đóng băng.
3. Phép so sánh lúc công bố của Poolside kết hợp con số tốt nhất khả dụng từ vendor, từ bảng xếp hạng chính thức, hoặc từ bên thứ ba cho phần lớn mô hình. Các hàng của chúng tôi đều dùng một prompt, một schema 41 tool, và một quy tắc chấm điểm cục bộ.
4. Coding agent có thể phục hồi sau khi kể ra hoặc chọn một hành động đầu không tối ưu. Một browser planner không phát ra tool thì đơn giản là không di chuyển.

Vì vậy kết luận công bằng không phải “điểm của Poolside là sai.” Laguna S có thể vừa là một coding agent mạnh vừa là một bộ định tuyến first-tool WebBrain tầm thường cùng một lúc. Các benchmark lúc công bố **không** dự đoán tốt use case của chúng tôi đủ để thay thế kiểm thử trực tiếp.

## Góc độ open-weight của Mỹ vẫn quan trọng

Cuộc trò chuyện gần đây về agent hosted giá rẻ bị chi phối nặng bởi các phòng thí nghiệm Trung Quốc: MiniMax, Tencent, Qwen và StepFun. [Poolside tự mô tả là một công ty AI có trụ sở tại Mỹ](https://poolside.ai/government), phát hành trọng số Laguna S, hỗ trợ triển khai cục bộ và air-gapped, và định giá suy luận hosted ở mức có thể cạnh tranh với các API đó.

Điều đó khiến Laguna S quan trọng dù không lần chạy nào là bước đột phá sạch như chúng tôi kỳ vọng. Một mô hình open-weight của Mỹ sánh được Hy3 hoặc MiniMax trong harness planner của WebBrain sẽ đa dạng hóa đáng kể danh sách rút gọn. Yêu cầu cao đưa Laguna S đến gần về alignment tổng thể, nhưng tỷ lệ phát tool thấp khiến nó chưa giành được một vị trí đồng hạng tuyệt đối. Giá cả, độ trễ, khả dụng cục bộ và kỷ luật schema sạch của nó vẫn khiến nó là một mô hình đáng tin để tiếp tục kiểm thử khi prompt và stack tool-calling được cải thiện.

Ngôn ngữ giấy phép đáng được giữ chính xác: Laguna S là **open-weight và tự triển khai được** theo OpenMDW 1.1. “Mã nguồn mở” có thể ngụ ý một giấy phép phần mềm kiểu OSI, điều không phải là tuyên bố chúng tôi cần đưa ra ở đây.

## Đừng bác bỏ Inkling chỉ từ một bảng văn bản

Biểu đồ của Poolside cũng khiến Laguna S trông hiệu quả ấn tượng bên cạnh Inkling lớn hơn nhiều của Thinking Machines Lab: 118B-A8B so với 975B-A41B, với Laguna S dẫn trước trên Terminal-Bench 2.1 và SWE-Bench Pro.

So sánh đó hữu ích, nhưng không phải lý do để gạt Inkling đi. [Inkling là một mô hình đa phương thức đa dụng](https://thinkingmachines.ai/model-card/inkling/) với đầu vào văn bản, hình ảnh và âm thanh gốc, cửa sổ ngữ cảnh 1M, trọng số tải xuống được, và bản phát hành Apache 2.0. Laguna S là một chuyên gia coding chỉ-văn-bản. Inkling dành nhiều năng lực hơn cho một bề mặt năng lực rộng hơn, điều liên quan trực tiếp tới browser agent.

Với WebBrain, thị giác có thể giá trị hơn vài điểm trên một benchmark terminal: ảnh chụp màn hình bao phủ các ứng dụng canvas, cây trợ năng hỏng, xác minh trực quan, và các giao diện có trạng thái không được biểu diễn trong văn bản trang. Âm thanh là một làn đường hữu ích riêng biệt nữa. Lớn hơn và thấp hơn trên một điểm coding không có nghĩa tệ hơn tổng thể; nó có thể nghĩa là mô hình đang giải một bài toán rộng hơn.

## Hồ sơ token và chi phí

| Bộ đếm token | Suy luận mặc định | Yêu cầu suy luận cao |
| --- | ---: | ---: |
| Token prompt | 1,709,356 | 1,709,356 |
| Token prompt được cache | 1,613,536 | 1,679,744 |
| Token hoàn thành | 14,530 | 14,680 |
| Token suy luận | 9,350 | 10,159 |
| Tổng token | 1,723,886 | 1,724,036 |
| Chi phí OpenRouter | $0.028623 | $0.022695 |

Prompt caching khiến cả hai lần chạy trả phí gần như miễn phí trên thực tế. Hóa đơn thấp hơn của lần chạy high không phải bằng chứng rằng suy luận nhiều tốn ít hơn; nó có độ phủ prompt-cache ấm hơn vì chạy sau. Token hoàn thành gần như không đổi, và token suy luận tăng thêm 809.

Đó là phần mạnh nhất của lập luận sản phẩm. Lần replay được lưu của MiniMax M3 tốn $1.06. Ngay cả lần chạy Laguna S đắt hơn cũng rẻ hơn khoảng 37 lần trong khi phản hồi nhanh hơn nhiều. Nó không khớp chất lượng planner của M3, nhưng giá của nó để lại dư địa đáng kể cho các lần thử lại, một verifier, hoặc một mô hình thị giác riêng.

## So với ThinkingCap Qwen 3.6 27B và Gemma 4 31B QAT

Bước kiểm tra thực tế cuối cùng là cục bộ. Hai mô hình chúng tôi đã chạy trên cùng baseline đóng băng 100 trường hợp là planner hành động đầu mạnh hơn Laguna S trong harness này:

| Mô hình | Đường phục vụ | Lệnh gọi được phân tích | Chính xác | Tên lý tưởng | Sonnet tất cả | Sonnet dùng tool | Trung vị | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| [Gemma 4 31B QAT w4a16](/blog/gemma-4-31b-qat-planner-benchmark/) | vLLM cục bộ, tương thích lệnh gọi văn bản kiểu cũ | 95/100 | 19/100 | 37/100 | **77.0%** | **78.3%** | **0.55s** | **1.07s** |
| [ThinkingCap Qwen 3.6 27B INT4](/blog/thinkingcap-qwen36-27b-planner-benchmark/) | vLLM cục bộ, tool có cấu trúc gốc | 91/100 | 19/100 | 35/100 | **77.0%** | **76.1%** | 2.25s | 3.94s |
| Laguna S 2.1 trả phí, yêu cầu cao | OpenRouter, tool có cấu trúc gốc | 78/100 | 15/100 | 35/100 | 71.0% | 69.6% | 1.52s | 5.17s |
| Laguna S 2.1 trả phí, mặc định | OpenRouter, tool có cấu trúc gốc | 86/100 | 15/100 | 33/100 | 65.0% | 65.2% | 1.04s | 5.23s |

Phép so sánh với ThinkingCap đặc biệt sạch về chất lượng. Nó dẫn Laguna S hàng high-request sáu điểm về mọi trường hợp, 6.5 điểm khi Sonnet dùng tool, phát ra 13 hành động được phân tích nhiều hơn, và thêm bốn khớp chính xác. Laguna nhanh hơn ở trung vị và khớp 35 tên tool lý tưởng của ThinkingCap, nhưng tỷ lệ phát tool thấp khiến nó là bộ định tuyến yếu hơn tổng thể.

Gemma 4 31B QAT là kết quả khó nhằn hơn cho Laguna S. Nó dẫn hàng high-request sáu điểm mọi trường hợp và 8.7 điểm trên tập cần tool, trả về 17 lệnh gọi được phân tích nhiều hơn, thêm bốn khớp chính xác và hai khớp tên lý tưởng, và cũng nhanh hơn. Lần chạy cục bộ của Gemma còn chứng minh thị giác hoạt động, trong khi Laguna S không có đầu vào hình ảnh. Nếu có một thiết lập cục bộ loại RTX 5090 với khoảng 30 GB bộ nhớ GPU quan sát được, Gemma vẫn là ứng viên WebBrain hoàn chỉnh hơn theo các đo lường này.

Đây là cùng prompt đóng băng, cùng tham chiếu Sonnet, cùng schema 41 tool và cùng quy tắc chấm điểm, nhưng không phải một stack suy luận giống hệt. Laguna S dùng tool native của OpenRouter; ThinkingCap dùng tool native của vLLM cục bộ; Gemma dùng chế độ tương thích lệnh gọi văn bản kiểu cũ của harness. Độ trễ và kinh tế do đó là những quan sát triển khai, không phải so sánh phần cứng có kiểm soát. Laguna vẫn có lợi thế triển khai với bất kỳ ai muốn một API hosted gần như miễn phí mà không phải duy trì GPU cục bộ.

## Kết luận

Poolside Laguna S 2.1 không tái hiện lợi thế benchmark coding của nó trong bài test browser-planner đóng băng của WebBrain. Hàng mặc định dừng ở 65% alignment với Sonnet. Yêu cầu suy luận cao nâng mẫu thứ hai lên 71%, gần Tencent Hy3 ở 73% nhưng vẫn dưới Hy3 và MiniMax M3—và chỉ với 78 lệnh gọi tool được phân tích.

Nó vẫn là một bản phát hành có ý nghĩa. Laguna S sửa các tên hàm sai định dạng của XS, nâng khớp chính xác từ 6 lên 15, giữ trung vị ở 1.04–1.52 giây, tốn chưa tới ba cent cho mỗi lần replay 100 trường hợp trả phí, và có thể triển khai từ trọng số tải xuống được. Với một coding agent, hoặc một planner văn bản ghép với một mô hình thị giác riêng, tổ hợp đó rất hấp dẫn.

Nhưng với danh sách rút gọn planner mặc định của WebBrain, câu trả lời vẫn là không—chưa phải. Kết quả high-request đủ khuyến khích để giữ Laguna S trong cuộc thảo luận, nhưng 22 đầu ra không tool là quá nhiều cho một bộ định tuyến hành động mặc định. Các con số coding chính thức mạnh trong lĩnh vực của chúng; chúng không phải bằng chứng rằng Laguna S vượt Hy3, MiniMax M3, ThinkingCap 27B hay Gemma 4 31B QAT trong định tuyến hành động đầu của trình duyệt. Và không có thị giác, nó vẫn chỉ là một thành phần của browser agent chứ không phải toàn bộ stack mô hình.

Thẻ: #Poolside #LagunaS #OpenRouter #TencentHy3 #MiniMaxM3 #Inkling #OpenWeights #ToolCalling #BrowserAgent #WebBrain

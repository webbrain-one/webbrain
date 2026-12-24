---
title: >
  SmolSwarm-9B: công thức mở của Hugging Face để huấn luyện mô hình làm đồng đội trong bầy đàn
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Hugging Face đã phát hành SmolSwarm-9B vào ngày 15 tháng 12 năm 2026: một bản fine-tune 9B của Qwen3.5 được huấn luyện trên chính các phiên hợp tác đa agent thành công của nó, đi kèm công thức mở hoàn toàn, trọng số Apache 2.0 và các bản quant GGUF từ 5,68 GB. Bốn agent đánh bại mười sáu agent ở cùng ngân sách toán học với lượng token ít hơn 4,7 lần.
excerpt: >
  SmolSwarm-9B không phải một bộ lập kế hoạch lớn hơn — đó là mô hình đồng đội 9B được fine-tune trên 4.119 bản ghi hợp tác của chính mình. Trên AoPS-400, bốn agent đạt 76,0% trong khi bốn agent gốc đạt 67,7%, và mức tăng tiếp tục giữ vững ở đội hình 8 và 16. Apache 2.0, tập dữ liệu mở, mã huấn luyện mở và GGUF Q4_K_M 5,68 GB giúp nó rất rẻ để thử nghiệm như một đơn vị xác minh song song.
titleTag: >
  Phân tích kiến trúc SmolSwarm-9B - Blog WebBrain
ogTitle: >
  SmolSwarm-9B: công thức mở cho mô hình đồng đội trong bầy đàn
ogDescription: >
  Kiến trúc, công thức tự chưng cất, benchmark hợp tác và kích thước quant GGUF cho mô hình đồng đội đa agent 9B của Hugging Face.
twitterTitle: >
  SmolSwarm-9B: mô hình đồng đội 9B, GGUF 5,68 GB
twitterDescription: >
  Qwen3.5-9B được fine-tune trên chính bản ghi bầy đàn của nó. Không bộ điều phối, bảng tin dùng chung, 76,0% Team@4 trên AoPS-400. Apache 2.0.
keywords:
  - SmolSwarm
  - SmolSwarm-9B
  - multi-agent
  - agent swarm
  - Hugging Face
  - Qwen3.5
  - self-distillation
  - message board
  - Legion
  - GGUF
  - local LLM
tags:
  - Hugging Face
  - multi-agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Hugging Face đã phát hành [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) vào giữa tháng 12 năm 2026, và đây là một trong số ít các bản phát hành trọng số mở gần đây thú vị nhờ lý do cấu trúc chứ không phải quy mô thuần túy. Nó không phải là một bộ lập kế hoạch to hơn. Nó là một mô hình 9B được fine-tune để làm tốt một việc cụ thể: trở thành đồng đội trong một bầy đàn gồm các bản sao của chính mình. Trọng số theo giấy phép Apache 2.0, dữ liệu và công thức huấn luyện mở hoàn toàn, và [kho GGUF](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) chính thức bắt đầu từ 5,68 GB — đủ nhỏ để chạy bốn agent trên một card 16 GB duy nhất.

## SmolSwarm-9B thực sự là gì

Tóm tắt ngắn từ [thẻ mô hình](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B): nhiều agent cùng nhận một bài toán và làm việc song song trên một bảng tin chung. Chúng đăng kế hoạch và kết quả từng phần, kiểm tra chéo bài làm của nhau bằng mã nguồn, và giữ nguyên đáp án của mình trừ khi có ai đó chỉ ra lỗi cụ thể. Không hề có bộ điều phối — các agent tự tổ chức trên bảng tin thông qua ba công cụ (`message_board.post`, `message_board.read`, `message_board.wait`) bên trong một sandbox có shell và trình thông dịch Python.

Phần huấn luyện mới là điểm đáng chú ý. Đây là **tự chưng cất không cần mô hình thầy mạnh hơn**:

- Qwen3.5-9B bản gốc được chạy theo đội bốn thành viên trên 4.703 bài toán thi đấu.
- Nhóm nghiên cứu chỉ giữ lại các bản ghi mà cả đội tìm ra đáp án đúng **và** các agent thực sự cộng tác (đăng kế hoạch, kiểm tra chéo, chỉnh sửa sau khi đọc bảng tin).
- Kết quả là tập dữ liệu [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math): 4.119 bản ghi đã lọc trên 1.953 bài toán, tổng cộng 102,4 triệu token, trong đó 52,6 triệu token là token tính hàm mất mát của trợ lý.
- SFT toàn bộ tham số trên Qwen3.5-9B trong 3 epoch (387 bước, LR đỉnh 1e-5), chỉ tính hàm mất mát trên lượt nói của chính agent để mô hình không bao giờ học theo bài đăng của đồng đội. Cấu hình huấn luyện được công khai tại [kho smol-swarm](https://github.com/huggingface/smol-swarm).

Không cần minh họa từ con người, không cần mô hình thầy lớn hơn, không dùng RL. Chỉ lọc chính các lượt chạy nhóm thành công của mình rồi fine-tune lại trên đó.

## Kiến trúc

SmolSwarm-9B giữ nguyên kiến trúc [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B) không thay đổi:

| Thuộc tính | Giá trị |
| --- | --- |
| Tham số | ~9B (đặc) |
| Nền tảng | Qwen/Qwen3.5-9B |
| Cơ chế chú ý | Lai: chú ý tuyến tính Gated DeltaNet xen kẽ chú ý đầy đủ có cổng theo tỷ lệ 3:1 |
| Thị giác | Giữ nguyên bộ mã hóa thị giác Qwen3.5 gốc |
| Ngữ cảnh | Nhận 262.144 token; mẫu huấn luyện tối đa 131.072 |
| Suy luận | Huấn luyện và đánh giá với `enable_thinking=False` |
| Mặc định lấy mẫu | temperature 1.0, top-p 1.0, top-k 40 (từ `generation_config.json`) |
| Giấy phép | Apache 2.0 |

Hai chi tiết triển khai đáng lưu ý. Thứ nhất, checkpoint đi kèm một **chat template bảo toàn tiền tố** (prefix-preserving): các lượt trước đó được kết xuất y hệt như cũ, nên một quỹ đạo agent nhiều lượt dài có thể tái sử dụng KV cache từ lượt này sang lượt khác — liên quan trực tiếp đến các vòng lặp bầy đàn nơi bảng tin dài ra sau mỗi lượt. Thứ hai, mô hình được huấn luyện gọi công cụ thông qua bộ khung Qwen3, và Hugging Face phục vụ nó trên vLLM với `--tool-call-parser qwen3_coder` cùng `--max-model-len 262144`.

## Các con số về hợp tác

Từ đánh giá trên thẻ mô hình (tất cả đều chạy trong cùng bộ kiểm thử nội bộ, cùng giao thức cho bản gốc và bản fine-tune):

| Cấu hình | AoPS-400 Team@4 | Ghi chú |
| --- | --- | --- |
| 4 agent Qwen3.5-9B gốc | 67.7% | Đội tham chiếu |
| 4 agent SmolSwarm-9B | **76.0%** | Cấu hình đã huấn luyện |
| 1 agent, cùng tổng ngân sách token | 65.0% | Mốc nền tuần tự |
| 4 agent SmolSwarm so với 16 agent gốc | ngang bằng | Với **lượng token đầu ra ít hơn 4,7 lần** |

Tuyên bố về khả năng tổng quát hóa là điểm đáng theo dõi: họ chỉ huấn luyện với đội bốn thành viên, nhưng mức cải thiện vẫn giữ nguyên cho đội 8 và 16 trên AoPS, đồng thời lan tỏa sang SmallMath-600 — một benchmark mà nó chưa từng được huấn luyện (85,2% so với 80,5% của đội gốc). Độ trễ đường găng nhanh hơn khoảng 2,5 lần so với ngân sách chạy tuần tự một agent.

Thẻ mô hình cũng thẳng thắn một cách hiếm thấy về những gì mô hình này không làm được:

- **Chỉ chuyên toán.** Toàn bộ dữ liệu huấn luyện là toán thi đấu. Công thức được thiết kế để chuyển sang kỹ thuật phần mềm, nhưng nó chưa được huấn luyện hay đánh giá ở mảng đó.
- **Không suy luận đơn lẻ tốt hơn.** Với ngân sách cỡ một đội, một agent SmolSwarm không giỏi hơn một agent gốc (65,0% so với 65,5% trên AoPS-400). Lợi ích đến từ sự hợp tác, không phải từ mô hình mạnh hơn.
- **Gắn chặt với bộ khung.** Nó học cách hợp tác bên trong một thiết lập cụ thể (bảng tin chung, sandbox, chỉ dẫn `team.md`, danh sách kiểm tra khi thức dậy). Các prompt hoặc định dạng công cụ khác có thể hoạt động khác đi.
- **Sự hợp tác chưa hoàn hảo.** Các agent hiếm khi gọi đích danh từng đồng đội, và nhóm tác giả chưa đo tần suất chúng đồng thuận mà không kiểm tra lại.

**Chưa có benchmark độc lập nào từ bên thứ ba** — mọi con số trên đều lấy từ bộ đánh giá nội bộ và thẻ mô hình của Hugging Face. [Bài blog HF](https://huggingface.co/blog/smolswarm) và [kho smol-swarm](https://github.com/huggingface/smol-swarm) công bố cùng số liệu đó.

## Các bản lượng tử hóa và mức độ tương thích cục bộ

Kho GGUF chính thức liệt kê mọi bản quant cùng dung lượng trên đĩa:

| Tệp | Kích thước |
| --- | --- |
| Q4_K_M | 5.68 GB |
| Q5_K_M | 6.58 GB |
| Q6_K | 7.46 GB |
| Q8_0 | 9.53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5.97 – 12.97 GB |
| BF16 | 17.92 GB |
| mmproj-BF16 (thị giác) | 0.92 GB |

Dòng lệnh khởi chạy llama.cpp của thẻ mô hình chạy `Q8_0` với `-ngl 999 -fa on`, KV cache lượng tử hóa (`-ctk q8_0 -ctv q8_0`), `-c 262144`, và `-np 4` — bốn khe song song cho bốn agent trong bầy. Trên một card 16 GB, Q4_K_M hoặc Q5_K_M chừa đủ chỗ cho bốn ngữ cảnh; Q8_0 vừa một hoặc hai ngữ cảnh. Đây là một mô hình mà mô thức bầy đàn trở nên vừa túi tiền ở cục bộ: toàn bộ ý nghĩa nằm ở việc chạy nhiều agent, và 5,68 GB mỗi agent biến chuyện đó thành bài toán trên một GPU đơn lẻ.

Mô hình **chưa có trên OpenRouter** (đã xác minh qua OpenRouter models API ngày 22 tháng 12 năm 2026), nên chạy cục bộ hoặc tự host vLLM là hai lựa chọn duy nhất.

## Vì sao điều này quan trọng với WebBrain

Công việc về bộ lập kế hoạch của WebBrain chủ yếu xoay quanh một mô hình mạnh đưa ra một hành động tiếp theo chính xác. SmolSwarm chỉ ra một trục khác: **xác minh song song giá rẻ**. Bốn agent 9B kiểm tra chéo một kế hoạch trên bảng tin chung mang lại hồ sơ lỗi khác với một bộ lập kế hoạch 35B — dư thừa tính toán nhiều hơn, ít điểm lỗi đơn lẻ trong suy luận hơn, và hóa đơn token giảm xuống khi cả đội hội tụ (con số 4,7 lần).

Ba bài học rút ra cụ thể:

1. **Công thức có tính chuyển giao cao hơn trọng số.** Một đồng đội 9B chỉ biết toán không phải ứng viên cho bộ lập kế hoạch WebBrain, nhưng "lọc các bản ghi đa agent thành công của chính bạn rồi SFT lên đó" là một vòng lặp huấn luyện mà chúng tôi hoàn toàn có thể chạy trên các dấu vết agent của mình — lược đồ dữ liệu, quy tắc lọc và cấu hình đều công khai.
2. **Template bảo toàn tiền tố là hạ tầng bị đánh giá thấp.** Nếu WebBrain có lúc chạy bầy đàn nhiều lượt theo kiểu bảng tin, việc tái sử dụng KV-cache giữa các lượt chính là ranh giới giữa khả thi về chi phí và không.
3. **Mục tự thú trung thực chính là chuẩn mực.** "Không suy luận đơn lẻ tốt hơn", "gắn chặt với bộ khung", "hãy tự xác minh độc lập các kết quả quan trọng" — thẻ mô hình này nói thẳng cho bạn biết các con số thực sự có ý nghĩa gì, rõ ràng hơn hẳn phần lớn các bản phát hành hiện nay.

Trạng thái: đáng theo dõi, chưa đáng áp dụng hôm nay. Nếu Hugging Face hoặc bất kỳ ai mở rộng công thức này ra ngoài toán học — kho mã nguồn cho biết kỹ thuật phần mềm là miền tiếp theo — một mô hình đồng đội 9B ở mức giá này sẽ trở thành viên gạch nghiêm túc cho các hệ thống agent song song. Cho đến lúc đó, đây là một công thức để nghiên cứu và một mô hình để cất sẵn trên kệ.

## Nguồn tham khảo

- Thẻ mô hình: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- Kho GGUF: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- Dữ liệu huấn luyện: https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- Mã nguồn + công thức: https://github.com/huggingface/smol-swarm
- Bài blog HF: https://huggingface.co/blog/smolswarm
- Framework bầy đàn: https://github.com/huggingface/legion
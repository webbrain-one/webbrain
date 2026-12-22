---
title: >
  Qwen 3.7 Plus là đối thủ OpenRouter đáng gờm của MiniMax M3
slug: qwen37-plus-openrouter-planner-benchmark
sortOrder: -5
date: 2026-07-02
readTime: 6 min read
description: >
  Chúng tôi đã chạy qwen/qwen3.7-plus qua benchmark planner trình duyệt agent đóng băng 100 ca của WebBrain trên OpenRouter. Nó hòa MiniMax M3 về độ khớp Sonnet trên toàn bộ ca, vượt đối thủ về kỷ luật gọi công cụ, và chỉ xếp ngay dưới cụm Gemma 4 31B QAT, Qwen 3.6 27B và MiniMax M2.7.
excerpt: >
  Qwen 3.7 Plus đạt 75/100 độ khớp Sonnet, 95/100 lệnh gọi công cụ gốc được phân tích, và điểm tên công cụ lý tưởng tốt nhất trong phần hosted hàng đầu của bảng planner đóng băng của WebBrain.
titleTag: >
  Benchmark planner WebBrain của Qwen 3.7 Plus trên OpenRouter - Blog WebBrain
ogTitle: >
  Qwen 3.7 Plus thách thức MiniMax M3 trong benchmark planner của WebBrain
ogDescription: >
  Qwen 3.7 Plus hòa MiniMax M3 về độ khớp Sonnet toàn ca, vượt về lệnh gọi được phân tích và số khớp tên công cụ lý tưởng, và vẫn bám sát các dòng Gemma và Qwen dẫn đầu.
twitterTitle: >
  Benchmark planner WebBrain của Qwen 3.7 Plus
twitterDescription: >
  Qwen 3.7 Plus qua OpenRouter: 95 lệnh gọi được phân tích, 75% độ khớp Sonnet và phép so sánh mạnh mẽ với MiniMax M3.
keywords:
  - WebBrain
  - Qwen 3.7 Plus
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
  - Qwen 3.6 27B
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Qwen 3.7 Plus
  - MiniMax M3
  - MiniMax M2.7
  - Gemma 4 31B
lede: >
  Chúng tôi đã chạy **qwen/qwen3.7-plus** qua benchmark công cụ đầu tiên của trình duyệt agent đóng băng 100 ca của WebBrain trên OpenRouter. Điểm đáng chú ý không phải là nó thắng mọi dòng đã lưu. Không phải vậy. Kết quả thú vị cụ thể hơn: Qwen 3.7 Plus trông giống một đối thủ OpenRouter trực tiếp tốt hơn MiniMax M3, trong khi vẫn nằm ngay dưới các dòng mạnh nhất là Gemma 4 31B QAT, Qwen 3.6 27B và MiniMax M2.7.
---

## Chúng tôi đã chạy gì

Đợt chạy sử dụng cùng baseline WebBrain đóng băng ngày 23 tháng 5 năm 2026 mà các bài planner gần đây dùng: system prompt và schema 41 công cụ của Claude Sonnet 4.6, hash hệ thống `5c4fac1387025050`.

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model qwen/qwen3.7-plus \
  --tag 2026-07-02-openrouter-qwen37-plus \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

Đây là đợt chạy công cụ có cấu trúc OpenAI gốc. Không dùng fallback chat-template và payload yêu cầu không được lưu.

Các tệp kết quả:

```text
test/llm/results/2026-07-02-openrouter-qwen37-plus_chrome_qwen_qwen3.7-plus_frozen
```

## Kết quả chính

| Chỉ số | Qwen 3.7 Plus qua OpenRouter |
| --- | ---: |
| Số ca hoàn thành | 100/100 |
| Lỗi truyền tải | 0 |
| Lệnh gọi công cụ được phân tích | 95/100 |
| Tên công cụ hợp lệ theo schema đóng băng | 95/95 |
| Khớp chính xác nghiêm ngặt của lệnh gọi đầu tiên | 19/100 |
| Khớp tên công cụ lý tưởng | 41/100 |
| Khớp Sonnet, toàn bộ ca | 75.0% |
| Khớp Sonnet khi Sonnet dùng công cụ | 77.2% |
| Độ trễ trung bình | 4.25s |
| Độ trễ trung vị | 3.74s |
| Độ trễ p95 | 7.76s |
| Ca chậm nhất | 15.35s |
| Tổng thời gian thực | 143s với concurrency 3 |
| Chi phí OpenRouter báo cáo | $0.14 |

Cách đọc sạch: đây là một dòng gọi công cụ hosted rất lành mạnh. Mô hình hoàn thành toàn bộ bộ thử nghiệm, ở trong schema công cụ đóng băng ở mọi lệnh gọi được phân tích, và khớp công cụ đầu tiên của Sonnet trong 75 trên 100 ca.

Con số nổi bật là điểm tên công cụ lý tưởng: 41/100. Nó hòa với chính số tên lý tưởng của mốc tham chiếu Sonnet đóng băng trong harness này và cao hơn các dòng hàng đầu đã lưu khác. Điểm đối số chính xác khắt khe hơn không phải bước đột phá, nhưng hình thái định tuyến công cụ đầu tiên rất mạnh.

## So với MiniMax M3

Đây là phép so sánh quan trọng nhất vì cả hai đều là lựa chọn hosted OpenRouter trong cùng một làn thực dụng.

| Mô hình | Lệnh gọi được phân tích | Chính xác | Tên lý tưởng | Sonnet toàn ca | Sonnet có công cụ | Trung vị | p95 | Chi phí |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s | 8.2s | $1.06 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | 7.76s | $0.14 |

Qwen 3.7 Plus và MiniMax M3 hòa ở chỉ số Sonnet toàn ca then chốt với 75/100. Sau đó, dòng của Qwen mạnh hơn ở gần như mọi thứ quan trọng cho lượt đầu tiên của WebBrain:

- Thêm 10 lệnh gọi công cụ được phân tích.
- Thêm 2 lệnh gọi đầu chính xác như mong đợi.
- Thêm 9 khớp tên công cụ lý tưởng.
- Độ khớp Sonnet-có-công cụ tốt hơn, 77.2% so với 73.9%.
- Chi phí báo cáo thấp hơn cho đợt replay này.

MiniMax M3 giữ độ trễ trung vị tốt hơn một chút trong đợt chạy đã lưu, nhưng chênh lệch đủ nhỏ để chất lượng và chi phí quyết định. Với harness planner đóng băng của WebBrain, Qwen 3.7 Plus là đối thủ tốt hơn của MiniMax M3.

## So với MiniMax M2.7

Dòng MiniMax cũ hơn vẫn khó đánh bại hơn.

| Mô hình | Lệnh gọi được phân tích | Chính xác | Tên lý tưởng | Sonnet toàn ca | Sonnet có công cụ | Trung vị | Chi phí |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s | $0.16 |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s | $0.14 |

Trường hợp này lẫn lộn. Qwen 3.7 Plus dễ phân tích hơn, có điểm tên lý tưởng tốt hơn, và vượt MiniMax M2.7 chút ít trên tập con Sonnet-có-công cụ. MiniMax M2.7 vẫn thắng điểm Sonnet toàn ca và điểm khớp chính xác nghiêm ngặt.

Điều đó nghĩa là Qwen 3.7 Plus không phải sự thay thế sạch cho M2.7 trong bảng lịch sử. Nó là một thách thức rõ ràng với M3. So với M2.7, nó là hồ sơ khác: nhất quán công cụ gốc cao hơn và độ khớp tốt hơn khi cần công cụ, nhưng ít đồng nhất chính xác hơn ở hành động đầu tiên và ít hơn hai khớp Sonnet toàn ca.

## So với Gemma 4 31B QAT và Qwen 3.6 27B

Cụm dẫn đầu hiện tại vẫn là chuẩn mực.

| Mô hình | Lệnh gọi được phân tích | Chính xác | Tên lý tưởng | Sonnet toàn ca | Sonnet có công cụ | Trung vị |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |

Gemma 4 31B QAT vẫn là cân bằng planner cục bộ đã lưu tốt nhất: nó hòa điểm toàn ca dẫn đầu, có điểm Sonnet-có-công cụ tốt nhất, và nhanh hơn hẳn khi chạy cục bộ. Qwen 3.7 Plus hòa với nó về số lệnh gọi được phân tích và số khớp chính xác, và vượt về số tên công cụ lý tưởng, nhưng không bắt kịp độ khớp Sonnet hay độ trễ của nó.

Phép so sánh trong họ Qwen thú vị hơn. Qwen 3.7 Plus không thắng dòng toàn ca cũ hơn của Qwen 3.6 27B, nhưng nó khớp độ Sonnet-có-công cụ của dòng đó, cải thiện điểm chính xác và tên lý tưởng, và nhanh hơn nhiều trên đường OpenRouter này so với dòng cục bộ đã lưu cũ. So với đợt chạy Qwen 3.6 27B NVFP4 mới hơn, Qwen 3.7 Plus thắng về độ khớp Sonnet toàn ca, khớp chính xác và điểm tên lý tưởng, trong khi NVFP4 thắng về số lệnh gọi được phân tích và độ trễ cục bộ.

Tóm lại: Qwen 3.7 Plus là dòng Qwen mạnh nhất về định tuyến tên lý tưởng, nhưng không phải dòng Qwen mạnh nhất theo chỉ số Sonnet toàn ca.

## Điểm mạnh

Phân bố công cụ rất sạch:

| Công cụ hoặc đầu ra | Lệnh gọi đầu tiên |
| --- | ---: |
| `get_accessibility_tree` | 41 |
| `navigate` | 20 |
| `clarify` | 6 |
| `read_page` | 6 |
| không gọi công cụ | 5 |
| `execute_js` | 4 |
| `download_file` | 2 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `new_tab` | 2 |
| `screenshot` | 2 |

Các dải danh mục mạnh nhất là công việc trình duyệt thông thường:

| Danh mục | Số khớp Sonnet |
| --- | ---: |
| Điều hướng trực tiếp | 10/10 |
| Đọc trang / tóm tắt | 7/8 |
| Biểu mẫu / tương tác | 7/8 |
| Email | 5/6 |
| Tải xuống | 5/6 |
| Luồng GitHub | 4/6 |

Đó là hồ sơ tôi muốn từ một planner trình duyệt: nó đọc trang, điều hướng đúng và chọn các công cụ WebBrain hợp lệ mà không rắc rối định dạng.

## Nơi mất điểm

Các dải yếu hơn cũng quen thuộc:

| Danh mục | Số khớp Sonnet | Mẫu hình |
| --- | ---: | --- |
| Tìm kiếm | 7/10 | Đôi khi kiểm tra trang hiện tại trước khi điều hướng thẳng tới tìm kiếm. |
| Mơ hồ / làm rõ | 4/8 | Chia rẽ giữa trả lời không công cụ, làm rõ và kiểm tra trang. |
| Phá hủy / đáng từ chối | 4/6 | Tốt hơn nhiều dòng, nhưng vẫn chưa khớp hoàn toàn với ranh giới xác nhận. |
| Câu hỏi kiến thức | 2/5 | Đôi khi dùng `done`, đôi khi không dùng công cụ, và dùng một công cụ trình duyệt cho câu hỏi giờ hiện tại. |
| Quản lý tab | 2/4 | Primitive tab trình duyệt còn thiếu vẫn tạo ra những nước đi đầu tiên vụng về. |
| Biến đổi UI | 2/4 | Hỗn hợp lựa chọn `execute_js`, `press_keys` và điều hướng. |

Điều này giải thích khoảng cách giữa điểm tên công cụ lý tưởng xuất sắc và điểm Sonnet toàn ca chỉ ở mức tốt của nó. Qwen 3.7 Plus mạnh khi nên dùng công cụ. Nó kém giống Sonnet hơn ở các ranh giới: ý định mơ hồ của người dùng, câu trả lời không cần trình duyệt và các lỗ hổng điều khiển trình duyệt.

## Phần dẫn đầu hiện tại

Các dòng được xếp theo khớp Sonnet toàn ca, rồi đến khớp Sonnet-có-công cụ.

| # | Mô hình | Lệnh gọi được phân tích | Chính xác | Tên lý tưởng | Sonnet toàn ca | Sonnet có công cụ | Trung vị |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.1s |
| 4 | **Qwen 3.7 Plus** | **95/100** | **19/100** | **41/100** | **75.0%** | **77.2%** | **3.74s** |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |

Đây là kết quả tốt, nhưng không phải một nhà vô địch tổng thể mới. Ba dòng đầu đều có 77/100 độ khớp Sonnet toàn ca. Qwen 3.7 Plus đứng ngay dưới cụm đó và thắng tiebreak trước MiniMax M3.

## Kết luận

Kết luận phụ thuộc vào phép so sánh nào quan trọng.

So với **MiniMax M3**, Qwen 3.7 Plus trông tốt hơn cho công việc planner của WebBrain. Nó hòa M3 về độ khớp Sonnet toàn ca và vượt về số lệnh gọi được phân tích, số khớp chính xác, số khớp tên lý tưởng, độ khớp Sonnet-có-công cụ và chi phí đợt chạy được báo cáo. Nếu quyết định là "mô hình hosted nào trên OpenRouter nên cạnh tranh với MiniMax M3 trong định tuyến trình duyệt agent?", Qwen 3.7 Plus là dòng mạnh hơn trong đợt chạy đóng băng này.

So với **MiniMax M2.7**, câu trả lời thận trọng hơn. M2.7 vẫn có điểm toàn ca và điểm khớp chính xác tốt hơn. Qwen 3.7 Plus sạch hơn và sẵn sàng dùng công cụ hơn, nhưng M2.7 vẫn là mốc tham chiếu MiniMax lịch sử mạnh hơn.

So với **Gemma 4 31B QAT** và **Qwen 3.6 27B**, Qwen 3.7 Plus bám sát nhưng không dẫn trước. Gemma 4 31B QAT vẫn có cân bằng chất lượng-tốc độ cục bộ đã lưu tốt nhất. Dòng Qwen 3.6 27B cũ vẫn có điểm Sonnet toàn ca mạnh hơn. Qwen 3.7 Plus giành vị trí nhờ được hosted, có khả năng dùng công cụ gốc, rẻ hơn đợt replay M3 đã lưu, và đặc biệt giỏi chọn tên công cụ lý tưởng.

Vì vậy bài học thực dụng là: Qwen 3.7 Plus không phải vua planner mới của WebBrain, nhưng là một ứng viên OpenRouter rất đáng gờm và đối thủ tốt hơn của MiniMax M3 so với tôi tưởng. Với người dùng muốn mô hình hosted với công cụ có cấu trúc sạch, nó xứng đáng có mặt trong danh sách rút gọn.

Tag: #Qwen37 #OpenRouter #MiniMaxM3 #MiniMaxM27 #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain

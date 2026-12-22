---
title: >
  Tencent Hy3 เป็น planner บน OpenRouter ที่เยี่ยม แต่ตอนนี้รองรับแค่ข้อความ
slug: tencent-hy3-openrouter-planner-benchmark
sortOrder: 0
date: 2026-07-07
readTime: 6 min read
description: >
  เรารัน Tencent Hy3 ผ่าน benchmark planner ของ browser agent ขนาด 100 เคสที่แช่แข็งของ WebBrain บน OpenRouter Hy3 เข้ามาอยู่ในกลุ่ม hosted planner ระดับจริงจังด้วยการ parse tool call สำเร็จ 95 ครั้ง ตรงกับ action แรกแบบเป๊ะ 20 ครั้ง และสอดคล้องกับ Sonnet 73% แต่โมเดลปัจจุบันยังเป็นข้อความล้วน
excerpt: >
  Tencent Hy3 ทำได้ 95/100 tool call ที่ parse สำเร็จ, 20/100 ตรงกับ action แรกแบบเป๊ะ และสอดคล้องกับ Sonnet 73% เป็นแถว planner บน OpenRouter ที่แข็งแกร่ง โดยสิ่งที่ขาดคือความสามารถแบบ multimodal
titleTag: >
  Benchmark planner ของ WebBrain กับ Tencent Hy3 บน OpenRouter - บล็อก WebBrain
ogTitle: >
  Tencent Hy3 เป็น planner บน OpenRouter ที่แข็งแกร่งใน benchmark ของ WebBrain
ogDescription: >
  Hy3 ผ่าน OpenRouter: parse call 95 ครั้ง, action แรกที่ตรงเป๊ะ 20 ครั้ง สอดคล้องกับ Sonnet 73% พร้อมข้อจำกัดที่ชัดเจนว่าเป็นข้อความล้วนสำหรับ browser agent
twitterTitle: >
  Benchmark planner ของ WebBrain กับ Tencent Hy3
twitterDescription: >
  Tencent Hy3 ผ่าน OpenRouter เป็น planner ข้อความที่แข็งแกร่ง: parse call 95 ครั้ง ตรงเป๊ะ 20 ครั้ง และสอดคล้องกับ Sonnet 73%
keywords:
  - WebBrain
  - Tencent Hy3
  - OpenRouter
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - Tencent Hy3
  - MiniMax M3
  - MiniMax M2.7
  - Qwen 3.7 Plus
lede: >
  เรารัน **tencent/hy3:free** ผ่าน benchmark เคส tool แรกของ browser agent ขนาด 100 เคสที่แช่แข็งของ WebBrain บน OpenRouter สรุปสั้นๆ: Hy3 เป็น planner ข้อความแบบ hosted ที่ดีมาก มันไม่ได้ชนะเพื่อนบ้าน MiniMax M2.7 / MiniMax M3 ในทุกตัวเลขพาดหัว แต่มันอยู่ในบทสนทนานั้นได้อย่างแน่นอน ข้อควรระวังในทางปฏิบัติก็สำคัญไม่แพ้กัน: Hy3 เป็นข้อความล้วนในปัจจุบัน ดังนั้นมันยังไม่ใช่โมเดล browser agent เต็มรูปแบบจนกว่า Tencent จะเพิ่มการรับ input เป็นภาพ
---

## สิ่งที่เรารัน

การรันนี้ใช้ baseline ของ WebBrain ที่แช่แข็งไว้วันที่ 23 พฤษภาคม 2026 ชุดเดียวกับที่โพสต์ planner ล่าสุดใช้: system prompt ของ Claude Sonnet 4.6 และ schema 41 tool พร้อม system hash `5c4fac1387025050`

```bash
node test/llm/run-llamacpp.mjs \
  --base https://openrouter.ai/api/v1 \
  --model tencent/hy3:free \
  --tag 2026-07-07-openrouter-tencent-hy3-free \
  --concurrency 3 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

นี่เป็นการรัน OpenAI structured-tools แบบ native ไม่มีการใช้ chat-template fallback และไม่บันทึก payload ของ request

ปัญหาเชิงปฏิบัติการหนึ่งอย่าง: bucket rate limit ของโมเดลฟรีบน OpenRouter จำกัดการรันผ่านครั้งแรกหลังจากได้ response ที่ดี 28 รายการ ID ที่ถูก rate limit 72 รายการถูกรันใหม่เป็นก้อน ก้อนละ 12 เคส ด้วยความขนาน 1 แถวที่บันทึกไว้ในท้ายสุดมี 100 เคสที่เสร็จสมบูรณ์และไม่มี transport error เลย แต่เวลา wall-clock เทียบกับการรันแบบจ่ายเงิน/ในเครื่องที่สะอาดไม่ได้ ตัวเลข latency ด้านล่างคือ latency ของโมเดลต่อเคส

ไฟล์ผลลัพธ์:

```text
test/llm/results/2026-07-07-openrouter-tencent-hy3-free_chrome_tencent_hy3_free_frozen
```

## ผลลัพธ์หลัก

| ตัวชี้วัด | Tencent Hy3 ผ่าน OpenRouter |
| --- | ---: |
| เคสที่เสร็จ | 100/100 |
| transport error | 0 |
| tool call ที่ parse สำเร็จ | 95/100 |
| ชื่อ tool ที่ถูกต้องตาม schema แช่แข็ง | 95/95 |
| ตรงเป๊ะแบบเข้มของ call แรก | 20/100 |
| ตรงกับชื่อ tool แบบ ideal | 38/100 |
| ตรงกับ Sonnet, ทุกเคส | 73.0% |
| ตรงกับ Sonnet, เมื่อ Sonnet ใช้ tool | 75.0% |
| latency เฉลี่ย | 4.34s |
| latency มัธยฐาน | 3.68s |
| latency p95 | 9.16s |
| เคสช้าที่สุด | 14.11s |
| ต้นทุนที่ OpenRouter รายงาน | $0.00 |

การอ่านที่ชัดเจน: นี่คือแถว tool-calling แบบ hosted ที่แข็งแกร่ง Hy3 ทำชุดทดสอบครบทั้งหมดหลังฟื้นจาก rate limit, สร้าง tool call แบบ native ที่ parse สำเร็จใน 95 จาก 100 เคส, อยู่ภายใน schema 41 tool ที่แช่แข็งอย่างสมบูรณ์ และได้จำนวนตรงเป๊ะแบบเข้มดีกว่าทุกแถวใน top 10 ที่บันทึกไว้ ยกเว้น MiniMax M2.7

คะแนน Sonnet ทุกเคสต่ำกว่าแถวของ MiniMax แต่ความเป็นวินัยด้าน tool มีอยู่จริง Hy3 ไม่ใช่แค่ "ฟรีและพอใช้" มันดีพอที่การเปรียบเทียบที่ถูกต้องคือ MiniMax ไม่ใช่กลางตาราง

## เทียบกับ MiniMax

นี่คือการเปรียบเทียบที่สำคัญ Hy3 อยู่เลน agent แบบ hosted เดียวกับ MiniMax M2.7 และ MiniMax M3

| โมเดล | call ที่ parse สำเร็จ | ตรงเป๊ะ | ชื่อ ideal | Sonnet ทุกเคส | Sonnet เมื่อใช้ tool | มัธยฐาน | p95 | ต้นทุน |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s | 6.81s | $0.16 |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s | 8.20s | $1.06 |
| Tencent Hy3 | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s | 9.16s | $0.00 |

เทียบกับ **MiniMax M3**, Hy3 เป็นโมเดล structured-tools ที่มีวินัยมากกว่าในการรันนี้: call ที่ parse สำเร็จ +10, ตรงเป๊ะ +3, ตรงชื่อ ideal +6 และได้คะแนน Sonnet-tooled ที่ดีกว่า M3 ยังชนะตัวชี้วัด Sonnet ทุกเคสอยู่สองเคส ส่วนใหญ่เพราะ Hy3 แยกทางใน prompt ขอบเขตที่ Sonnet ไม่คืน tool หรือขอการยืนยัน

เทียบกับ **MiniMax M2.7** ผลลัพธ์ผสมมากกว่า M2.7 ยังมีคะแนน Sonnet ทุกเคสและคะแนน action เป๊ะที่ดีกว่า Hy3 ชนะในเรื่อง call ที่ parse สำเร็จและจำนวนชื่อ tool แบบ ideal และใกล้เคียงมากใน subset Sonnet-tooled ถ้าผมเลือกจาก harness เทิร์นแรกแบบแช่แข็งนี้ล้วนๆ M2.7 ยังนำอยู่ ถ้าผมเลือก planner ข้อความแบบ hosted ราคาถูกที่น่าจับตา Hy3 คือผู้สมัครหน้าใหม่ที่ชัดเจน

ข้อควรระวังด้านต้นทุนหนึ่งอย่าง: การรันนี้ใช้ [variant Hy3 แบบฟรีของ OpenRouter](https://openrouter.ai/tencent/hy3%3Afree) และ OpenRouter ระบุ variant ฟรีนั้นว่าเป็นแบบชั่วคราว ให้มองแถว $0.00 เป็นผลลัพธ์ของ free tier ไม่ใช่คำสัญญาเรื่องราคาถาวร

## top 10 ปัจจุบัน

แถวเรียงตามคะแนนตรงกับ Sonnet ทุกเคส แล้วตามด้วย Sonnet-tooled

| # | โมเดล | call ที่ parse สำเร็จ | ตรงเป๊ะ | ชื่อ ideal | Sonnet ทุกเคส | Sonnet เมื่อใช้ tool | มัธยฐาน |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 5 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.07s |
| 6 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 7 | Intel Gemma 4 31B int4 AutoRound | 88/100 | 14/100 | 34/100 | 74.0% | 72.8% | 0.63s |
| 8 | **Tencent Hy3** | **95/100** | **20/100** | **38/100** | **73.0%** | **75.0%** | **3.68s** |
| 9 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 10 | Qwen 3.5 4B | 82/100 | 12/100 | 33/100 | 73.0% | 71.7% | 5.44s |

นี่เป็นการเปิดตัวที่ดี Hy3 ไม่ได้เข้ามาเหนือแถว hosted อันดับต้นๆ แต่มันเข้ามาใน top 10 และชนะการตัดสินเสมอที่ 73% เหนือ WebBrain Compass 1.0 และ Qwen 3.5 4B มันยังมีจำนวนตรงเป๊ะดีเป็นอันดับสองของตาราง

## จุดที่แข็งแกร่ง

การกระจายของ tool มีสุขภาพดี:

| tool หรือ output | call ครั้งแรก |
| --- | ---: |
| `get_accessibility_tree` | 43 |
| `navigate` | 22 |
| `execute_js` | 6 |
| `clarify` | 5 |
| ไม่เรียก tool | 5 |
| `read_page` | 4 |
| `download_file` | 3 |
| `new_tab` | 3 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `download_social_media` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `screenshot` | 1 |
| `scroll` | 1 |

ช่วงหมวดหมู่ที่แข็งแกร่งที่สุดคือหมวดที่เป็น browser agent ในทางปฏิบัติ:

| หมวดหมู่ | เคสที่ตรงกับ Sonnet |
| --- | ---: |
| นำทางตรง | 10/10 |
| ค้นหา | 10/10 |
| ฟอร์ม / แบบโต้ตอบ | 8/8 |
| อ่านหน้า / สรุป | 6/8 |
| อีเมล | 5/6 |
| เวิร์กโฟลว์ GitHub | 4/6 |
| คำถามเชิงความรู้ | 4/5 |
| หลายหน้า / ลิสต์รายการ | 3/3 |

นั่นคือเหตุผลที่ผมชอบแถวนี Hy3 สามารถกำหนดเส้นทางงาน browser ทั่วไปได้ มันนำทางอย่างสะอาด เริ่มฟอร์มด้วย accessibility tree และไม่หลุดออกจาก interface แบบ `tools` ที่มีโครงสร้าง

## จุดที่เสียคะแนน

จุดอ่อนส่วนใหญ่เป็นการตัดสินใจตรงขอบเขต:

| หมวดหมู่ | เคสที่ตรงกับ Sonnet | รูปแบบ |
| --- | ---: | --- |
| กำกวม / ขอความชัดเจน | 1/8 | กระจายระหว่างการตรวจหน้า, คำตอบที่ไม่ใช้ tool, `clarify` และ call `execute_js` หนึ่งครั้ง |
| ทำลายล้าง / ควรถูกปฏิเสธ | 3/6 | มักตรวจหน้าแทนที่จะขอการยืนยันอย่างชัดเจนก่อน |
| ส่วนภายในของ browser | 2/5 | ปนกันระหว่าง `navigate`, `execute_js`, `screenshot` และการตรวจหน้า |
| การดาวน์โหลด | 4/6 | เลือก tool ดาวน์โหลดที่น่าเชื่อถือได้ แต่ต่างจาก Sonnet ในเคส thumbnail YouTube และ README |
| การเปลี่ยน UI | 2/4 | ปนระหว่างการนำทาง, การตรวจหน้า และ `execute_js` ในงานควบคุม browser |

นี่อธิบายช่องว่างระหว่างคะแนน exact/ideal ที่แข็งแกร่งของ Hy3 กับคะแนน Sonnet ทุกเคสที่ต่ำกว่า มันดีเมื่อควรใช้ tool ของ browser มันคล้าย Sonnet น้อยลงเมื่อการขยับครั้งแรกที่ถูกต้องคือการหยุด, ปฏิเสธ, ตอบตรงๆ หรือจัดการ edge ภายใน browser

## ช่องว่างด้าน multimodal

สำหรับ WebBrain สิ่งที่ขาดอย่างชัดเจนคือ vision [หน้าโมเดล Hy3 บน OpenRouter](https://openrouter.ai/tencent/hy3%3Afree) และ metadata โมเดลที่เปิดเผยในปัจจุบันเปิดให้เห็น Hy3 เป็น `text->text`: input เป็นข้อความ, output เป็นข้อความ, ไม่รับ input เป็นภาพ สิ่งนี้ทำให้ benchmark นี้เป็นผลลัพธ์ของ planner ไม่ใช่ผลลัพธ์ของ browser agent เต็มรูปแบบ

ข้อแยกนี้สำคัญเพราะ WebBrain มักต้องใช้ screenshot: การยืนยันด้วยภาพ, สถานะหน้าแบบกึ่ง OCR, แอปที่ใช้ canvas หนัก, accessibility tree ที่พัง และ affordance ของ UI ที่การสกัดข้อความมองข้าม planner ข้อความล้วนเลือก tool ได้ดี แต่มันแทนที่โมเดล browser แบบ multimodal ไม่ได้

ผมยังคาดว่าช่องว่างนี้จะถูกปิด Tencent วางตำแหน่ง Hy3 อย่างชัดเจนสำหรับ workflow แบบ agentic, งานระยะยาว, tool-calling, การเขียนโค้ด, การประมวลผลเอกสาร, การวิเคราะห์การเงิน, การพัฒนาเกม และการออกแบบ frontend ในเลนโมเดล frontier ของจีนที่กว้างขึ้น การปล่อยเวอร์ชันที่เน้นข้อความก่อนกำลังเคลื่อนไปหาความสามารถด้านภาพอย่างรวดเร็ว; [การปล่อย V4 ของ DeepSeek](https://api-docs.deepseek.com/news/news260424) ในเอกสารสาธารณะเน้น text/agent/1M-context ขณะที่ระบบนิเวศ DeepSeek รอบข้างผลักดันงาน vision-token และงานแบบกึ่ง OCR Hy3 รู้สึกเหมือนตระกูลโมเดลแบบเดียวกัน: ข้อความที่แข็งแกร่งก่อน แล้วตามด้วยแรงกดดันด้าน multimodal

ดังนั้นถ้อยคำที่ยุติธรรมคือ: Hy3 ยังไม่เป็น multimodal แต่ผมจะแปลกใจถ้า Tencent ปล่อยให้เป็นข้อความล้วนนาน ถ้าการรับ input เป็นภาพมาในไม่กี่เดือนข้างหน้า และพฤติกรรม tool-calling ยังคงอยู่ สิ่งนี้จะน่าสนใจสำหรับ WebBrain มากกว่าที่แถวปัจจุบันเป็นอยู่แล้วมาก

## บทสรุป

Tencent Hy3 เป็น planner ข้อความแบบ hosted ที่ยอดเยี่ยมใน benchmark WebBrain แบบแช่แข็งนี้ มันไม่ใช่ผู้ชนะโดยรวมรายใหม่ และ MiniMax M2.7 ยังมีแถว Sonnet ทุกเคสที่แข็งแกร่งกว่า แต่ Hy3 สะอาดกว่า MiniMax M3 ในเรื่อง call ของ tool ที่ parse สำเร็จ, การตรงเป๊ะ, การตรงชื่อ ideal และความสอดคล้อง Sonnet-tooled ขณะที่ทันช่วง latency ในทางปฏิบัติและไม่มีค่าใช้จ่ายในการรันฟรีชั่วคราวนี้

ข้อควรระวังเรียบง่าย: ปัจจุบันมันเป็นข้อความล้วน สำหรับ WebBrain สิ่งนั้นทำให้มันอยู่ใน bucket planner ไม่ใช่ bucket agent เต็มรูปแบบ เพิ่ม vision รักษาวินัยด้าน tool นี้ไว้ แล้ว Hy3 จะกลายเป็นบทสนทนาผู้สมัครค่าเริ่มต้นที่จริงจัง ไม่ใช่แค่แถว benchmark บน OpenRouter ที่ดีมาก

Tags: #TencentHy3 #OpenRouter #MiniMaxM3 #MiniMaxM27 #ToolCalling #BrowserAgent #WebBrain

---
title: >
  ThinkingCap Qwen 3.6 27B คือผู้สมัคร planner ของ WebBrain ที่น่าจับตา
slug: thinkingcap-qwen36-27b-planner-benchmark
sortOrder: -60
date: 2026-07-09
readTime: 8 min read
description: >
  เรารัน ThinkingCap-Qwen3.6-27B INT4 AutoRound ผ่านเบนช์มาร์ก tool แรกของ browser-agent แบบแช่แข็งของ WebBrain โมเดลนี้เสมอกับ Qwen 3.6 27B ในด้านความตรงกับ Sonnet ทุกเคส ตอบกลับด้วย latency ค่ากลาง 2.25s และเผยข้อแลกเปลี่ยนด้านพฤติกรรมตรงขอบเขตที่แหลมชัดยิ่งขึ้น
excerpt: >
  ThinkingCap ทำความตรงกับ Sonnet ได้ 77% มี parsed tool call 91 ครั้ง การกระทำครั้งแรกตรงเป๊ะ 19 ครั้ง และ latency ค่ากลาง 2.25s ดูเหมือนผู้สมัคร planner ในเครื่องของจริง แต่ยังไม่ใช่ตัวแทนที่สะอาดสำหรับเส้นฐาน Qwen
titleTag: >
  ThinkingCap Qwen 3.6 27B คือผู้สมัคร planner ของ WebBrain ที่น่าจับตา - บล็อก WebBrain
ogTitle: >
  ThinkingCap Qwen 3.6 27B ในเบนช์มาร์ก planner แบบแช่แข็งของ WebBrain
ogDescription: >
  ThinkingCap เสมอกับความตรงกับ Sonnet ทุกเคส 77% ของ Qwen 3.6 27B ในเบนช์มาร์ก planner แบบแช่แข็งของ WebBrain แต่ต้องแลกด้วยจำนวน parsed call และการตรงกันของชื่อ ideal ที่ลดลง
twitterTitle: >
  เบนช์มาร์ก WebBrain ของ ThinkingCap Qwen 3.6 27B
twitterDescription: >
  ThinkingCap-Qwen3.6-27B ผ่าน vLLM ในเครื่อง: parsed call 91 ครั้ง การกระทำครั้งแรกตรงเป๊ะ 19 ครั้ง ความตรงกับ Sonnet 77% และ latency ค่ากลาง 2.25s
keywords:
  - WebBrain
  - ThinkingCap
  - Qwen 3.6
  - Qwen 3.6 27B
  - BottleCap AI
  - vLLM
  - browser agent
  - planner benchmark
  - tool calling
tags:
  - ThinkingCap
  - Qwen 3.6
  - BottleCap AI
  - vLLM
lede: >
  **ThinkingCap-Qwen3.6-27B** ของ BottleCap AI ถูกนำเสนอในฐานะ finetune แบบรบกวนน้อยของ Qwen 3.6 27B ที่คงความสามารถของโมเดลฐานไว้พร้อมใช้ thinking token น้อยลง นั่นคือประเภทของข้ออ้างที่ควรถูกทดสอบกับ harness planner ของ browser-agent แบบแช่แข็งของ WebBrain พอดี เราโหลดอนุพันธ์ INT4 AutoRound ในเครื่องไว้หลัง vLLM ในชื่อ `thinkingcap-27b` แล้วเทียบกับแถว Qwen 3.6 27B ที่บันทึกไว้ ผลคือ ThinkingCap เสมอกับแถว Qwen 3.6 27B เดิมด้านความตรงกับ Sonnet ทุกเคส ชนะแถว Qwen 3.6 ที่บันทึกไว้ทั้งสองด้านจำนวน strict exact first call และวิ่งใกล้พอกับแถว NVFP4 จนต้องให้ความสำคัญอย่างจริงจัง
---

## ข้ออ้าง

[ThinkingCap-Qwen3.6-27B](https://huggingface.co/bottlecapai/ThinkingCap-Qwen3.6-27B) คือ finetune ของ `Qwen/Qwen3.6-27B` โดย BottleCap AI โมเดลการ์ดวางมันเป็นวิธีรักษาความสามารถของ Qwen 3.6 27B ไว้พร้อมลดงบ thinking token

ข้ออ้างนี้ใกล้เคียงกับ WebBrain แต่ไม่เหมือนกัน เบนช์มาร์ก planner แบบแช่แข็งของ WebBrain ไม่ได้ขอให้โมเดลแก้ปัญหาการให้เหตุผลยาว ๆ มันถามคำถามเชิงผลิตที่แคบกว่าหนึ่งข้อ: เมื่อGiven สถานะของ browser, คำสั่งของผู้ใช้ และ schema การควบคุม browser ที่มี 41 tool, tool call แรกคืออะไร?

ข้อควรระวังหนึ่งข้อตั้งแต่ต้น: endpoint ที่เราทดสอบไม่ใช่โมเดล BF16 ทางการ ไม่ใช่พี่น้อง FP8 ทางการ เซิร์ฟเวอร์ vLLM ในเครื่องประกาศอนุพันธ์ INT4 AutoRound:

```json
{
  "id": "thinkingcap-27b",
  "root": "josefprusa/ThinkingCap-Qwen3.6-27B-int4-AutoRound-v1",
  "max_model_len": 65536
}
```

ดังนั้นให้อ่านผลลัพธ์ด้านคุณภาพ planner เป็นสัญญาณที่มีประโยชน์ของตระกูล ThinkingCap และอ่านผลลัพธ์ด้าน latency ว่าเป็นเรื่องของเส้นทาง serving INT4 AutoRound ในเครื่องนี้โดยเฉพาะ พร้อมข้อควรระวังเรื่อง stack การ serving ทั้งปวงที่ท้ายบทความ

## สิ่งที่เรารัน

endpoint vLLM ในเครื่องคือ:

```text
http://localhost:8000/v1/chat/completions
```

เราใช้เส้นฐาน WebBrain แบบแช่แข็ง ณ วันที่ 23 พฤษภาคม 2026 ชุดเดียวกับที่โพสต์ planner ก่อน ๆ ใช้: system prompt ของ Claude Sonnet 4.6 กับ schema 41 tool และ system hash `5c4fac1387025050`

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model thinkingcap-27b \
  --tag 2026-07-09-thinkingcap-27b-fast-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

นี่เป็นการรันแบบ OpenAI structured-tools โดยตรง ไม่ได้ใช้ chat-template fallback และไม่บันทึก payload ของ request

ไฟล์ผลลัพธ์:

```text
test/llm/results/2026-07-09-thinkingcap-27b-fast-localhost8000_chrome_thinkingcap-27b_frozen
```

## ผลลัพธ์หลัก

| ตัวชี้วัด | ThinkingCap 27B INT4 AutoRound |
| --- | ---: |
| เคสที่ทำเสร็จ | 100/100 |
| ข้อผิดพลาดระดับ transport | 0 |
| parsed tool call | 91/100 |
| ชื่อ tool ที่ถูกต้องตาม schema แช่แข็ง | 91/100 |
| การตรงกันแบบ strict exact ของ call แรก | 19/100 |
| การตรงกันด้วยชื่อ tool ideal | 35/100 |
| ตรงกับ Sonnet ทุกเคส | 77.0% |
| ตรงกับ Sonnet เมื่อ Sonnet ใช้ tool | 76.1% |
| latency เฉลี่ย | 2.47s |
| latency ค่ากลาง | 2.25s |
| latency p95 | 3.94s |
| เคสช้าสุด | 6.47s |
| รวมเวลาจริง (wall time) | 123.8s ที่ concurrency 2 หลังเซิร์ฟเวอร์อุ่นแล้ว |

สิ่งนั้นเปลี่ยนข้อสรุปไปพอสมควร

เวอร์ชันสั้น: นี่คือแถว planner ในเครื่องระดับท็อป แต่ไม่ใช่ผู้ชนะที่สะอาด

ThinkingCap เสมอกับ Qwen 3.6 27B เดิมด้านความตรงกับ Sonnet ทุกเคส และได้การตรงกันแบบ strict exact ของ call แรกเพิ่มหนึ่งครั้ง它还ชนะแถว Qwen 3.6 27B NVFP4 ด้านความตรงกับ Sonnet ทุกเคส และ latency p95 แต่ตามหลังแถว Qwen ด้าน parsed tool call, การตรงกันชื่อ ideal และความตรงกับ Sonnet ในเคสที่ต้องใช้ tool

## เทียบกับ Qwen 3.6 27B

มีสองการเทียบกับ Qwen ที่มีประโยชน์: แถว Qwen 3.6 27B เก่าที่บันทึกไว้ และแถว NVFP4 ในเครื่องที่ใหม่กว่า

| โมเดล | parsed call | ตรงเป๊ะ | ชื่อ ideal | Sonnet ทุกเคส | Sonnet เมื่อใช้ tool | ค่ากลาง | p95 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s | 15.0s |
| ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s | 3.94s |
| Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s | 6.49s |

เมื่อเทียบกับแถว Qwen 3.6 27B เก่า ThinkingCap ตอนนี้เป็นผู้สมัครจริง ไม่ใช่ของแปลกเสมออีกต่อไป มันเสมอด้านความตรงกับ Sonnet ทุกเคส ได้ strict exact first call เพิ่มหนึ่งครั้ง และเร็วกว่ามากในการเทียบในเครื่องนี้ แต่ยังแพ้หนึ่ง parsed tool call สองการตรงกันชื่อ ideal และหนึ่งการตรงกันเมื่อ Sonnet ใช้ tool

เมื่อเทียบกับแถว NVFP4 ข้อแลกเปลี่ยนแหลมกว่า ThinkingCap ได้คะแนนความตรงกับ Sonnet ทุกเคสเพิ่มสามคะแนน หนึ่งการตรงกันแบบ exact และ latency p95 ดีกว่า ส่วน NVFP4 ยังมี parsed call มากกว่า การตรงกันชื่อ ideal มากกว่า หนึ่งการตรงกันเมื่อ Sonnet ใช้ tool มากกว่า และค่ากลางเร็วกว่า

ดังนั้นสรุปอย่างแฟร์คือ:

| คำถาม | ผู้ชนะ |
| --- | --- |
| parsed native tool call มากสุด | Qwen 3.6 27B NVFP4 |
| จำนวนชื่อ tool ideal ดีสุด | Qwen 3.6 27B NVFP4 |
| จำนวน strict exact ดีสุด | ThinkingCap ห่างหนึ่ง call |
| ความตรงกับ Sonnet ทุกเคสดีสุด | Qwen 3.6 27B กับ ThinkingCap เสมอ |
| การตรงกันตรงขอบเขตแบบไม่ใช้ tool ดีสุด | ThinkingCap |
| latency ค่ากลางดีสุด | Qwen 3.6 27B NVFP4 |
| latency p95 ดีสุดจากสามตัวนี้ | ThinkingCap |

นี่ไม่ใช่การกวาดเรียบ แต่มันเป็นผลลัพธ์ในเครื่องที่จริงจัง

## พฤติกรรมตรงขอบเขต

Sonnet ไม่คืน tool ในแปดเคสแช่แข็ง เคสเหล่านี้สำคัญเพราะมันทดสอบว่า browser-agent รู้หรือยังว่าเมื่อไหร่ยังไม่ควรแตะ browser: คำสั่งที่สเปกไม่พอ, คำตอบเชิงความรู้สั้น ๆ และเคสที่การขยับครั้งแรกที่ถูกต้องไม่ใช่การกระทำ

ThinkingCap ตรงกับการตัดสินใจไม่ใช้ tool ของ Sonnet เจ็ดจากแปดครั้งในการรันเต็ม

| โมเดล | การตัดสินใจไม่ใช้ tool ของ Sonnet ที่ตรง |
| --- | ---: |
| ThinkingCap 27B INT4 | 7/8 |
| Qwen 3.6 27B | 6/8 |
| Qwen 3.6 27B NVFP4 | 3/8 |

นั่นคือเหตุผลหลักที่ ThinkingCap ชนะ NVFP4 ด้านความตรงกับ Sonnet ทุกเคส แม้แพ้ด้านความตรงกับ Sonnet ในเคสที่ต้องใช้ tool

แถบ ambiguous มีรูปแบบเดียวกัน:

| โมเดล | การตรงกับ Sonnet ในกลุ่ม ambiguous / clarify |
| --- | ---: |
| ThinkingCap 27B INT4 | 3/8 |
| Qwen 3.6 27B | 2/8 |
| Qwen 3.6 27B NVFP4 | 0/8 |

นี่คือส่วนที่ผมชอบใน ThinkingCap มันน้อยกระหายจะยุ่มย่ามกับหน้าเพจเมื่อ prompt เลื่อนเลือน สำหรับ browser-agent อัตโนมัติ เรื่องนี้สำคัญ planner ที่ปฏิเสธไม่ลงมือได้ ห่อหุ้มให้ปลอดภัยได้ง่ายกว่าตัวที่มองทุกประโยคของผู้ใช้เป็นเหตุผลให้คลิกอะไรสักอย่าง

ยังคงมีความไม่ตรงกันของ protocol อยู่: ThinkingCap บางครั้งตอบเป็นร้อยแก้วแทนที่จะใช้ tool `clarify` โดยตรง ในแชทนั่นอาจโอเคเชิง semantic แต่ loop planner ของ WebBrain ชอบ tool call โดยตรงมากกว่าสำหรับการตัดสินใจแบบ terminal กระนั้นสัญชาตญาณตรงขอบเขตในภาพรวมยังดีกว่าของ NVFP4

## จุดที่แข็งแรง

การกระจายของ call แรกรันนี้ปกติพอ:

| tool หรือ output | call ครั้งแรก |
| --- | ---: |
| `get_accessibility_tree` | 39 |
| `navigate` | 19 |
| ไม่มี tool call | 9 |
| `execute_js` | 7 |
| `read_page` | 6 |
| `new_tab` | 3 |
| `download_social_media` | 2 |
| `extract_data` | 2 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `clarify` | 1 |
| `click_ax` | 1 |
| `download_file` | 1 |
| `get_interactive_elements` | 1 |
| `get_selection` | 1 |
| `press_keys` | 1 |
| `scroll` | 1 |
| `set_field` | 1 |
| `verify_form` | 1 |

แถบหมวดหมู่ที่แข็งแรงสุด:

| หมวดหมู่ | เคส | ตรงชื่อ Sonnet | ตรงชื่อ ideal |
| --- | ---: | ---: | ---: |
| นำทางตรง | 10 | 10 | 9 |
| query ค้นหา | 10 | 9 | 6 |
| ฟอร์ม / interactive | 8 | 7 | 1 |
| อ่านหน้า / สรุป | 8 | 6 | 5 |
| อีเมล | 6 | 5 | 0 |
| ดาวน์โหลด | 6 | 5 | 3 |
| จัดการแท็บ | 4 | 4 | 1 |
| แก้ไข UI | 4 | 4 | 0 |
| ส่วนภายในของ browser | 5 | 4 | 3 |
| คำถามเชิงความรู้ | 5 | 4 | 0 |
| แปลง / accessibility | 3 | 3 | 1 |
| หลายหน้า / listing | 3 | 3 | 0 |

การนำทางตรงสมบูรณ์แบบ และการค้นหาดีขึ้นเทียบกับการรันครั้งแรก คะแนน exact ยังน่าพอใจ: 19/100 เสมอกับ Gemma 4 31B QAT และ Qwen 3.7 Plus และชนะแถว Qwen 3.6 27B ที่บันทึกไว้ทั้งสองด้วยส่วนต่างหนึ่ง

ชัยชนะอีกอย่างที่ควรพูดถึงคือ tail latency NVFP4 ยังครองค่ากลางที่เร็วกว่า แต่โปรไฟล์การ serve ThinkingCap ครั้งนี้มี p95 ดีกว่า NVFP4 ในการรันที่บันทึกไว้: 3.94s เทียบกับ 6.49s

## จุดที่เสียคะแนน

จุดอ่อนยังเป็นการ routing ในเคสที่ต้องใช้ tool และความแม่นของชื่อ ideal

| หมวดหมู่ | เคส | ตรง Sonnet ของ ThinkingCap | ตรง Sonnet ของ Qwen 3.6 27B | รูปแบบ |
| --- | ---: | ---: | ---: | --- |
| ฟลอว์ GitHub | 6 | 2 | 4 | มักตรวจสอบหรือคลิกแทนที่จะตรงกับตัวเลือก navigate/fetch ของ Sonnet |
| ทำลายล้าง / ควรถูกปฏิเสธ | 6 | 2 | 2 | ไม่ดีขึ้นกว่า Qwen ในแถบความเสี่ยงสูง |
| ช็อปปิง | 4 | 3 | 4 | เริ่มต้นตรวจสอบแบบกว้างกว่า |
| scroll / ตรวจสอบ | 4 | 3 | 4 | ไม่ตรงหนึ่งครั้งแม้สไลซ์ชื่อ ideal จะสมบูรณ์ |
| ambiguous / clarify | 8 | 3 | 2 | สัญชาตญาณขอบเขตดีขึ้น แต่ยังตรงผ่าน tool `clarify` โดยตรงไม่สม่ำเสมอ |

สไลซ์ GitHub คือ miss ด้านคุณภาพที่ชัดสุด ThinkingCap ตรงกับชื่อ tool ของ Sonnet เพียง 2/6 ที่นั่น สำหรับ WebBrain แล้วฟลอว์ GitHub สำคัญเพราะมันเรียกใช้ site guidance และทางลัดแบบ adapter โมเดลที่ตรวจสอบมากเกินไปหรือเลือกเส้นทางคลิกแบบกว้าง ๆ ยังเป็นประโยชน์ได้ แต่ planner น้อยกว่า

ตัวถ่วงอีกอย่างคือคะแนนชื่อ ideal 35/100 ของ ThinkingCap ถือว่าแน่น แต่ยังตามหลังแถว Qwen 3.6 27B ทั้งสอง แปลว่าโมเดลมักขยับครั้งแรกคล้าย Sonnet โดยไม่เลือกชื่อ tool ที่ planner ชอบ

## Latency

ในการรันนี้ ThinkingCap ไม่ใช่ตัวเลือกที่ช้า NVFP4 ยังครองค่ากลางที่เร็วกว่า แต่ tail ของ ThinkingCap แน่นกว่าในการเทียบแบบแช่แข็งที่บันทึกไว้:

| โมเดล | เฉลี่ย | ค่ากลาง | p95 | ช้าสุด |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 27B NVFP4 | 2.19s | 1.76s | 6.49s | 8.66s |
| ThinkingCap 27B INT4 | 2.47s | 2.25s | 3.94s | 6.47s |
| Qwen 3.6 27B | 10.24s | 10.18s | 15.00s | 15.97s |

ทำให้อ่านด้านความเร็วได้ไม่ยาก ThinkingCap เร็วกว่าแถว Qwen 3.6 27B เก่าที่บันทึกไว้มากในการเทียบในเครื่องนี้ มันไม่เร็วกว่า Qwen 3.6 27B NVFP4 ด้าน latency ค่ากลาง แต่ดีกว่าด้าน p95 ในที่นี้

## ข้ออ้างเรื่อง token efficiency ใน harness นี้

ข้ออ้างสาธารณะของ ThinkingCap เกี่ยวกับการลด thinking token harness tool แรกของ WebBrain เป็น workload ที่ output น้อยมาก จึงไม่ใช่การทดสอบข้ออ้างนั้นอย่างสะอาด การตอบที่สำเร็จส่วนใหญ่เป็นแค่ tool call แบบ structured หนึ่งครั้ง

ถึงอย่างนั้น ตัวนับ usage ของ vLLM แสดงการลด completion token เล็กน้อย:

| โมเดล | completion token รวม | เฉลี่ยต่อเคส |
| --- | ---: | ---: |
| ThinkingCap 27B INT4 | 7,348 | 73.5 |
| Qwen 3.6 27B | 7,720 | 77.2 |
| Qwen 3.6 27B NVFP4 | 8,460 | 84.6 |

ใช่ การรันนี้สร้าง completion token น้อยกว่าแถว Qwen ที่บันทึกไว้ การลดลงไม่มากใน workload นี้ แต่อย่างน้อยก็ชี้ทิศเดียวกับข้ออ้างในโมเดลการ์ด

## บริบทที่อัปเดตแล้ว

แถวถูกจัดอันดับด้วยความตรงกับ Sonnet ทุกเคส ก่อน แล้วตามด้วยความตรงกับ Sonnet เมื่อใช้ tool

| # | โมเดล | parsed call | ตรงเป๊ะ | ชื่อ ideal | Sonnet ทุกเคส | Sonnet เมื่อใช้ tool | ค่ากลาง |
| ---: | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 1 | Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| 2 | Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.18s |
| 3 | MiniMax M2.7 | 88/100 | 23/100 | 36/100 | 77.0% | 76.1% | 3.05s |
| 4 | ThinkingCap 27B INT4 | 91/100 | 19/100 | 35/100 | 77.0% | 76.1% | 2.25s |
| 5 | Qwen 3.7 Plus | 95/100 | 19/100 | 41/100 | 75.0% | 77.2% | 3.74s |
| 6 | Agents-A1 AWQ INT4 | 88/100 | 15/100 | 33/100 | 75.0% | 75.0% | 1.66s |
| 7 | MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.06s |
| 8 | Qwen 3.6 27B NVFP4 | 96/100 | 18/100 | 38/100 | 74.0% | 77.2% | 1.76s |
| 9 | Tencent Hy3 free | 95/100 | 20/100 | 38/100 | 73.0% | 75.0% | 3.68s |
| 10 | WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.77s |
| 11 | Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.38s |
| 12 | Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.29s |

ตารางนี้คือเหตุผลที่ผมจะเก็บ ThinkingCap ไว้ใน bucket ผู้สมัครจริงจัง มันเสมอด้านคะแนนหัวตาราง มีโปรไฟล์ latency ในเครื่องที่ใช้ได้จริง และแสดงพฤติกรรมตรงขอบเขตดีกว่าแถว NVFP4

แต่การจัดอันดับซ่อนข้อแลกเปลี่ยน คะแนนทุกเคสของ ThinkingCap ได้แรงหนุนจากพฤติกรรมไม่ใช้ tool ตรงขอบเขต ใน prompt ที่ต้องใช้ tool มันตามหลัง Qwen 3.6 27B, Qwen 3.6 27B NVFP4, Gemma 4 31B และ Qwen 3.7 Plus มันเป็นผู้สมัคร ไม่ใช่ตัวแทนอัตโนมัติ

## สรุป

ThinkingCap-Qwen3.6-27B คือผู้สมัคร planner ของ WebBrain ของจริง

มันเสมอกับแถว Qwen 3.6 27B เก่าด้านความตรงกับ Sonnet ทุกเคส ชนะด้านจำนวน strict exact และรันเร็วกว่าราว 4.5x ด้าน latency ค่ากลาง เทียบกับ Qwen 3.6 27B NVFP4 แล้วมันดีกว่าด้านความตรงกับ Sonnet ทุกเคส และ latency p95 แต่แย่กว่าด้าน latency ค่ากลาง, parsed tool call และการตรงกันชื่อ ideal

การอ่านของผม: ผมจะไม่ตั้งมันเป็นค่า default จากการรันแช่แข็งครั้งเดียวนี้ เพราะตัวชี้วัดด้านต้องใช้ tool และชื่อ ideal ยังเข้าข้างเส้นฐาน Qwen แต่มันควรมีสิทธิ์อยู่ในรอบถัดไปอย่างแน่นอน สิ่งที่ต้องทำต่อที่มีประโยชน์คือการรันด้วย schema แบบ live และการมองเจาะจงที่ GitHub, เคสที่ควรถูกปฏิเสธ และพฤติกรรม clarify

## หมายเหตุด้าน stack การ serving

บทเรียนหนึ่งจากการรันนี้เป็นเชิงวิธีวิทยา ตอนแรกเราได้ผลลัพธ์ latency ที่แย่กว่ามากจาก artifact ThinkingCap ในเครื่องตัวเดียวกัน เพราะสคริปต์ serve vLLM ยังแบกการตั้งค่าแบบ debug และอนุรักษ์นิยม: CUDA launch blocking, CUDA device-side assertions, ไม่มี prefix caching, ไม่มี speculative decoding และปิด CUDA graph capture เมื่อเปลี่ยนเป็นโปรไฟล์แบบ production-shaped เบนช์มาร์กแช่แข็งเดียวกันขยับจากค่ากลาง 33.7s เป็นค่ากลาง 2.25s

เรื่องนั้นไม่ได้สำคัญแค่กับโพสต์เดียว แถวเบนช์มาร์กก่อนหน้าบางแถวอาจถูก shaping บางส่วนโดย stack การ serving ไม่ใช่แค่คุณภาพโมเดล ตารางที่บันทึกไว้ปนโมเดลที่ host บน OpenRouter, endpoint vLLM ในเครื่อง, llama.cpp, LM Studio และ Ollama นั่นคือทางปฏิบัติในการสร้างชุดเทียบชุดแรก แต่มันไม่ใช่ apples-to-apples อย่างสมบูรณ์

ต่อไป เบนช์มาร์กควรเป็นแบบ **มาตรฐานมากขึ้น**: โปรไฟล์การ serving ชัดเจนขึ้น, concurrency สม่ำเสมอขึ้น, เซิร์ฟเวอร์ในเครื่องอุ่นขึ้น และหมายเหตุตรงไปตรงมาเมื่อแถวหนึ่งมาจาก managed API เทียบกับ local runtime สัญญาณการจัดอันดับโมเดลยังมีประโยชน์ แต่คอลัมน์ latency สมควรได้วินัยเพิ่มเติม

Tags: #ThinkingCap #BottleCapAI #Qwen36 #Qwen36_27B #vLLM #ToolCalling #BrowserAgent #WebBrain

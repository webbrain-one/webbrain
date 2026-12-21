---
title: >
  Gemma 4 12B QAT เร็วพอสำหรับ WebBrain แต่ Qwen 3.5 9B ยังเลือกเส้นทางได้ดีกว่าเล็กน้อย
slug: gemma-4-12b-qat-planner-benchmark
sortOrder: -5
date: 2026-06-20
readTime: 6 min read
description: >
  เราทดสอบ google/gemma-4-12B-it-qat-w4a16-ct ผ่าน vLLM กับชุดทดสอบ browser-agent แบบ first-tool-call ที่แช่แข็งของ WebBrain ที่ concurrency 8 จากนั้นรัน vision probe แบบเดียวกับที่เคยใช้ในโพสต์โมเดลท้องถิ่นก่อนหน้า
excerpt: >
  Gemma 4 12B QAT กลายเป็น planner WebBrain ในเครื่องที่เร็วมาก: วิเคราะห์ call ได้ 92/100, ตรงเป๊ะ 14%, ตรงชื่อ tool 33%, ค่ามัธยฐาน 0.43s ต่อคำขอ และมี vision probe ที่ใช้งานได้แม้ยังไม่สมบูรณ์
titleTag: >
  benchmark planner WebBrain ของ Gemma 4 12B QAT - บล็อก WebBrain
ogTitle: >
  Gemma 4 12B QAT เป็น planner WebBrain ในเครื่องที่รวดเร็ว
ogDescription: >
  การรัน Gemma 12B QAT ชนะผลลัพธ์ของ Gemma 4 12B Coder Fable5 Composer 2.5 รุ่นเก่า แต่ Qwen 3.5 9B ยังนำเล็กน้อยด้านคุณภาพการเลือกเส้นทาง
twitterTitle: >
  benchmark planner WebBrain ของ Gemma 4 12B QAT
twitterDescription: >
  92 call ที่วิเคราะห์ได้, 14 แอ็กชันแรกที่ตรงเป๊ะ, ค่ามัธยฐาน 0.43s และ vision probe ปนกันของ Gemma 4 12B QAT บน vLLM
keywords:
  - WebBrain
  - Gemma 4
  - Gemma 4 12B
  - QAT
  - vLLM
  - local LLM
  - browser agent
  - tool calling
  - Qwen 3.5 9B
tags:
  - Gemma 4
  - QAT
  - Qwen 3.5 9B
lede: >
  เรารัน **google/gemma-4-12B-it-qat-w4a16-ct** ผ่านชุดทดสอบ planner แบบ first-tool-call ที่แช่แข็งของ WebBrain บนเซิร์ฟเวอร์ vLLM ในเครื่องที่กำลังรันอยู่ที่พอร์ต 8000 ผลลัพธ์อยู่ในระดับกลางที่มีประโยชน์: เร็วกว่าการรัน Gemma 4 12B Coder Fable5 Composer 2.5 รุ่นเก่ามากและเก่งเรื่องการเลือกเส้นทางกว่า แต่ยังตามหลัง Qwen 3.5 9B เล็กน้อยด้านคุณภาพแอ็กชันแรกที่เข้มงวด
---

## สิ่งที่เรารัน

เซิร์ฟเวอร์ vLLM ที่ใช้งานจริงรายงาน:

```text
model id: gemma-4-12b
root: google/gemma-4-12B-it-qat-w4a16-ct
max context reported by vLLM: 65536
```

คำสั่ง planner คือชุดทดสอบ legacy ที่แช่แข็งแบบเดียวกับที่ใช้ในโพสต์ Gemma 4 31B QAT เมื่อไม่นานนี้ โดยต่างกันในเชิงปฏิบัติการหนึ่งจุดสำคัญ: การรันนี้ใช้ concurrency 8 เพราะ vLLM อินสแตนซ์นี้ถูกตั้งค่าให้รองรับคำขอขนานได้แปดรายการ

```bash
node test/llm/run-llamacpp.mjs \
  --base http://127.0.0.1:8000 \
  --model gemma-4-12b \
  --tag 2026-06-20-vllm-12b-qat \
  --concurrency 8 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating
```

นั่นหมายถึง prompt browser-agent แบบ single-turn 100 รายการ, system prompt ของ WebBrain บน Claude Sonnet 4.6 และ schema 41-tool ฉบับวันที่ 23 พฤษภาคม, ความเข้ากันได้กับ text-call แบบ legacy, ไม่มี field `tools` ของ OpenAI แบบ native และมีคำขอทำงานพร้อมกันได้สูงสุดแปดรายการ

การรันซ้ำที่สะอาดผ่านครบทั้ง 100 เคสโดยไม่มีข้อผิดพลาดด้าน transport ภายในเวลา 7.7 วินาที ตัวเลข latency ด้านล่างคือ latency การตอบสนองต่อเคส ไม่ใช่เวลาจริงหารด้วย 100

ไฟล์ผลลัพธ์:

```text
test/llm/results/2026-06-20-vllm-12b-qat_chrome_gemma-4-12b_frozen
```

## ผลลัพธ์

| ตัวชี้วัด | Gemma 4 12B QAT w4a16 |
| --- | ---: |
| เคสที่ทำเสร็จ | 100/100 |
| ข้อผิดพลาด transport | 0 |
| call ที่วิเคราะห์ได้ | 92/100 |
| ตรงเป๊ะในการ call แรก | 14/100 |
| ตรงชื่อ tool | 33/100 |
| latency เฉลี่ย | 0.52s |
| latency ค่ามัธยฐาน | 0.43s |
| latency p95 | 0.73s |
| เคสช้าสุด | 2.70s |
| เวลาจริงของ benchmark | 7.7s ที่ concurrency 8 |

โมเดลนี้ตัดสินใจเด็ดขาด: มีคำตอบแบบไม่ใช้ tool เพียงแปดครั้ง และไม่มีคำขอล้มเหลวในการรันครั้งสุดท้าย แต่ก็ยังมีนิสัยของ planner ในเครื่องที่คุ้นเคย คืออ่านหน้าจามากเกินไปก่อนลงมือ: `get_accessibility_tree` เป็น tool ตัวแรกใน 43 เคส

## ตารางโมเดลท้องถิ่นที่อยู่ใกล้เคียง

นี่คือระดับเปรียบเทียบที่เป็นประโยชน์ที่สุดสำหรับการรัน 12B QAT ตารางใช้การให้คะแนน `idealFirstToolCall` แบบเข้มงวดแบบเดียวกับ benchmark QAT ก่อนหน้า บวกกับการจัดแนวชื่อ tool ตามอ้างอิงของ Sonnet ที่ใช้บน leaderboard ท้องถิ่นรุ่นเก่า

| โมเดล | เส้นทาง serving | call ที่วิเคราะห์ได้ | ตรงเป๊ะ | ชื่อ | ตรงกับ Sonnet | Sonnet ใช้ tool | มัธยฐาน | p95 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | vLLM QAT | 95/100 | 19% | 37% | 77.0% | 78.3% | 0.55s | 1.07s |
| Qwen 3.5 9B | vLLM int4 AutoRound | 90/100 | 15% | 35% | 70.0% | 69.6% | 0.91s | 1.65s |
| Gemma 4 12B QAT w4a16 | vLLM QAT, c=8 | 92/100 | 14% | 33% | 67.0% | 67.4% | 0.43s | 0.73s |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `llama.cpp Q4_K_M` | 94/100 | 9% | 26% | 61.0% | 62.0% | 1.91s | 2.81s |

อ่านแบบสะอาด:

- เทียบกับ **Qwen 3.5 9B**, Gemma 4 12B QAT เร็วกว่าและมี call ที่วิเคราะห์ได้มากกว่าสองรายการ แต่ Qwen ยังชนะด้านคุณภาพแอ็กชันที่เข้มงวดด้วยส่วนต่างเล็กน้อย: ตรงเป๊ะ +1, ตรงชื่อ tool +2 และคะแนนอ้างอิง Sonnet +3
- เทียบกับ **Gemma 4 12B Coder Fable5 Composer 2.5**, โมเดล QAT เป็น planner browser-agent ที่ดีกว่า: ตรงเป๊ะ +5, ตรงชื่อ tool +7, คะแนนอ้างอิง Sonnet +6 และ latency มัธยฐานต่ำกว่าราว 4.4 เท่า
- เทียบกับ **Gemma 4 31B QAT**, โมเดล 12B เล็กกว่าอย่างชัดเจน มันเร็วกว่าการรัน concurrency-8 นี้ แต่โมเดล 31B ยังนำด้านคุณภาพอย่างแท้จริง: ตรงเป๊ะ +5, ตรงชื่อ tool +4 และคะแนนอ้างอิง Sonnet +10

ดังนั้น checkpoint 12B QAT ไม่ใช่ผู้นำด้านการเลือกเส้นทางในเครื่องตัวใหม่ มันคือ planner Gemma ขนาดเล็กที่ดีกว่า

## concurrency 8 เปลี่ยนอะไรบ้าง

การรันนี้ถูกทำให้เต็มอย่างจงใจ ด้วย `--concurrency 8` ชุดทดสอบจะคงคำขอ chat-completion ที่กำลังดำเนินการไว้สูงสุดแปดรายการ นั่นคือเหตุผลที่ replay ทั้ง 100 เคสจบใน 7.7 วินาที และเหตุผลที่การใช้ GPU ดูสูงกว่า loop browser WebBrain ปกติ

สิ่งนี้มีประโยชน์สำหรับการทดสอบ throughput แต่ไม่ใช่ลักษณะของส่วนขยายหนึ่งแท็บแบบโต้ตอบทั่วไป สำหรับความรู้สึกของผลิตภัณฑ์ latency มัธยฐานต่อเคสสำคัญกว่า: 0.43s ที่นี่ใช้งานแบบโต้ตอบได้สบาย ส่วนการกำหนดขนาดเซิร์ฟเวอร์ เวลาจริงคือสิ่งสำคัญ: vLLM รีplay แบบแช่แข็งได้รวดเร็วมากเมื่อ batch prompt แบบขนาน

## vision probe

ส่งภาพหน้าจอการยืนยันรหัสผ่าน Google ภาพเดิมผ่าน `test/vision-probe.mjs`:

```bash
node test/vision-probe.mjs \
  test/fixtures/google-signin-password-error.jpg \
  http://127.0.0.1:8000 \
  gemma-4-12b
```

เวลา:

| ตัวชี้วัด vision probe | ค่า |
| --- | ---: |
| TTFT | 1.90s |
| เวลาทั้งหมด | 3.49s |
| token ของ prompt | 595 |
| token ของ completion | 176 |

สิ่งที่ตอบถูก:

- หน้ายืนยันรหัสผ่านของบัญชี Google,
- ช่องกรอกรหัสผ่านและค่าที่ว่างเปล่า,
- ช่องทำเครื่องหมาย "Show password",
- ปุ่ม "Try another way" และ "Next",
- สถานะ error รหัสผ่านสีแดงและข้อความ "Enter a password"

สิ่งที่พลาด:

- อ่าน `esokullu@gmail.com` ผิดเป็น `ewakullu@gmail.com`
- ยังเขียน `Blockers: None` ทั้งที่ช่องรหัสผ่านว่างบนหน้ายืนยันนั้นขัดขวางความคืบหน้าอย่างชัดเจน

ผล vision จึงใช้ได้ดีสำหรับการรู้สถานะหน้า แต่ยังไม่สะอาดพอสำหรับการเลือกเส้นทางที่อ่อนไหวต่อ identifier เมื่อเทียบกับการรัน vision ของ Qwen 3.5 9B ก่อนหน้า endpoint Gemma 12B QAT ใช้ image token ถูกกว่ามากและเร็วกว่าแบบปลายจนปลาย แต่ OCR ของ UI และการจัดหมวด account-chip ของ Qwen ยังเก่งกว่า เมื่อเทียบกับ Gemma 4 31B QAT เวลาทั้งหมดใกล้เคียงกันมาก แต่โมเดล 12B สูญเสีย string ของบัญชี

## สิ่งนี้เปลี่ยนอะไร

Gemma 4 12B QAT คือผลลัพธ์ Gemma ในเครื่องที่ผมจะใช้เมื่อโมเดล 31B ใหญ่เกินไปและ build 12B Coder รุ่นเก่าเป็นอีกตัวเลือก มันดีกว่าการรัน Coder นั้นอย่างชัดเจนในการเลือกเส้นทางแอ็กชันแรก และเร็วพอที่ loop browser ควรให้ความรู้สึกทันที

มันไม่ได้แทนที่ Qwen 3.5 9B ในฐานะ planner ขนาดเล็กในเครื่องที่มีโปรไฟล์การเลือกเส้นทางสะอาดกว่า Qwen ยังเลือก tool แรกได้ดีกว่าเล็กน้อยใน replay ที่บันทึกไว้ชุดนี้ เหตุผลที่เลือก Gemma 4 12B QAT คือความเร็ว ความสม่ำเสมอของตระกูล Gemma และเส้นทาง vision แบบ low token ที่ทำงานได้ เหตุผลที่เลือก Qwen 3.5 9B คือพฤติกรรม affordance/OCR ที่ดีกว่า และความได้เปรียบเล็กแต่จริงด้านคุณภาพแอ็กชันแรก

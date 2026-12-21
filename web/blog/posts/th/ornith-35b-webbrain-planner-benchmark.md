---
title: >
  Ornith-1.0-35B ในการทดสอบ planner แบบแช่แข็งของ WebBrain
slug: ornith-35b-webbrain-planner-benchmark
sortOrder: -30
date: 2026-06-26
readTime: 6 min read
description: >
  เรารัน Ornith-1.0-35B ผ่านการทดสอบ first-tool ของ browser agent ขนาด 100 เคสที่แช่แข็งของ WebBrain หลัง model card ของ DeepReinforce อ้างว่าชนะ Qwen3.6-35B และ Gemma4-31B ในการทดสอบ agentic coding
excerpt: >
  Ornith-1.0-35B เป็น planner ในเครื่องที่แข็งแกร่ง และเฉือนชนะ Qwen 3.6 35B ด้านความสอดคล้องกับ Sonnet แบบทุกเคสของ WebBrain แต่ไม่ชนะ Gemma 4 31B QAT ใน harness browser agent นี้
titleTag: >
  Ornith-1.0-35B ในการทดสอบ planner แบบแช่แข็งของ WebBrain - บล็อก WebBrain
ogTitle: >
  Ornith-1.0-35B ก้าวเข้าสู่การทดสอบ planner แบบแช่แข็งของ WebBrain
ogDescription: >
  ข้ออ้างด้าน coding agent ของ Ornith น่าประทับใจ แต่ในการทดสอบ planner ของ browser agent บน WebBrain มันอยู่ใกล้ระดับเดียวกับกลุ่ม planner hosted/ในเครื่อง แต่ไม่แซง Gemma 4 31B
twitterTitle: >
  Ornith-1.0-35B กับการทดสอบ planner ของ WebBrain
twitterDescription: >
  Ornith-1.0-35B ปะทะ Gemma 4 31B และ Qwen 3.6 35B ในการทดสอบ browser agent แบบ first-tool ที่แช่แข็งของ WebBrain
keywords:
  - WebBrain
  - Ornith
  - Ornith-1.0-35B
  - DeepReinforce
  - browser agent
  - tool calling
  - planner benchmark
  - Gemma 4
  - Qwen 3.6
tags:
  - Ornith
  - DeepReinforce
  - Gemma 4
  - Qwen 3.6
lede: >
  model card ของ **Ornith-1.0-35B** จาก DeepReinforce ตั้งข้ออ้างที่กล้าหาญสำหรับโมเดลเอเจนต์โอเพนระดับ 35B: ในการทดสอบ agentic coding ที่พวกเขาเผยแพร่ มันชนะแถว Qwen 3.6 35B และ Gemma 4 31B ที่เทียบเท่า เรารัน endpoint ในเครื่อง `ornith-35b` ผ่านการทดสอบ planner ของ browser agent แบบแช่แข็งของ WebBrain เพื่อดูว่าข้อได้เปรียบนั้นถ่ายโอนไปยังการควบคุมเบราว์เซอร์ด้วย first-tool หรือไม่ คำตอบคือก้ำกึ่ง: Ornith ดี แต่ไม่ชนะ Gemma 4 31B ที่นี่
---

## ข้ออ้าง

[Ornith-1.0-35B](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B) เป็นสมาชิกแบบ MoE ระดับ 35B ของตระกูล Ornith 1.0 จาก DeepReinforce model card อธิบายตระกูลนี้ว่าเป็นโอเพนซอร์ส ใต้สัญญาอนุญาต MIT และผ่านการ post-train สำหรับ agentic coding ด้วย RL ตารางการทดสอบของมันเปรียบเทียบ Ornith-1.0-35B กับ Qwen3.5-35B, Qwen3.6-35B, Gemma4-31B และแถว Qwen3.5-397B ที่ใหญ่กว่า บน Terminal-Bench, SWE-bench, NL2Repo, ClawEval และ SWE Atlas

รูปภาพการทดสอบจากตัว model card เอง:

![ผลการทดสอบ Ornith-1.0-35B จาก model card บน Hugging Face](https://huggingface.co/deepreinforce-ai/Ornith-1.0-35B/resolve/main/assets/ornith%5F35b%5Feval.png)

นั่นคือข้ออ้างของ coding agent ไม่ใช่ browser agent การทดสอบของ WebBrain แคบกว่า: โมเดลเห็นสถานะเบราว์เซอร์ คำสั่งผู้ใช้ และ schema การควบคุมเบราว์เซอร์ 41 tool จากนั้นเราให้คะแนนเฉพาะการเรียก tool ครั้งแรก

## สิ่งที่เรารัน

เซิร์ฟเวอร์ในเครื่องประกาศว่า:

```json
{
  "id": "ornith-35b",
  "root": "sakamakismile/Ornith-1.0-35B-NVFP4",
  "max_model_len": 65536
}
```

เราใช้ baseline WebBrain แบบแช่แข็งวันที่ 23 พฤษภาคม 2026 ชุดเดียวกับตาราง planner ที่เผยแพร่: system prompt ของ Claude Sonnet 4.6 และ schema 41 tool พร้อม system hash `5c4fac1387025050`

```bash
node test/llm/run-llamacpp.mjs \
  --base http://localhost:8000 \
  --model ornith-35b \
  --tag 2026-06-26-ornith-35b-localhost8000 \
  --concurrency 2 \
  --timeout 180000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

ไฟล์ผลลัพธ์:

```text
test/llm/results/2026-06-26-ornith-35b-localhost8000_chrome_ornith-35b_frozen
```

## ผลลัพธ์หลัก

| ตัวชี้วัด | Ornith-1.0-35B NVFP4 |
| --- | ---: |
| เคสที่เสร็จ | 100/100 |
| ข้อผิดพลาด transport | 0 |
| การเรียก tool ที่ parse สำเร็จ | 88/100 |
| ชื่อ tool ที่ถูกต้องตาม schema แช่แข็ง | 88/100 |
| การตรงกันแบบ exact ของ call แรก (เข้มงวด) | 21/100 |
| การตรงกันชื่อ tool ในอุดมคติ | 36/100 |
| ตรงกับ Sonnet ทุกเคส | 71.0% |
| ตรงกับ Sonnet เมื่อ Sonnet ใช้ tool | 70.7% |
| latency มัธยฐาน | 2.4s |
| latency p95 | 4.0s |
| เวลาผนังรวม | 128s ที่ concurrency 2 |

นี่เป็นผลลัพธ์ที่น่าเชื่อถือ Ornith อยู่ในระดับ planner กว้างๆ เดียวกับ MiniMax M3, WebBrain Compass 1.0, Qwen 3.6 35B และแถวในเครื่องของ Gemma 4 31B เมื่อมันเรียก tool มันเรียกเฉพาะชื่อ tool ที่ถูกต้องตาม schema แช่แข็ง การกระจาย tool มีเหตุผล และ latency ดีกว่าการรัน Qwen 3.6 35B ที่บันทึกไว้มาก

แต่มันไม่ใช่แถวอันดับหนึ่งแถวใหม่

## ตรวจข้ออ้าง: Gemma 4 31B และ Qwen 3.6 35B

ตาราง Ornith ที่เผยแพร่บอกว่าโมเดลชนะทั้ง Qwen3.6-35B และ Gemma4-31B บนชุด agentic coding ของ DeepReinforce แต่ในการทดสอบ first-tool ของ browser agent บน WebBrain ผลลัพธ์แยกกัน:

| โมเดล | call ที่ parse | exact | ชื่อในอุดมคติ | Sonnet ทุกเคส | Sonnet ใช้ tool | มัธยฐาน |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

เมื่อเทียบกับ **Qwen 3.6 35B** Ornith ถือว่าสูสี มันสูงกว่าหนึ่งคะแนนด้านความสอดคล้องกับ Sonnet แบบทุกเคส เสมอกันในด้านอัตราที่ Sonnet ใช้ tool ดีกว่าด้าน exact call แรกในอุดมคติ และเร็วกว่ามากในการตั้งค่าในเครื่องนี้ Qwen ยังมี call ที่ parse มากกว่าเล็กน้อยและคะแนนชื่อ tool ในอุดมคติดีกว่า จึงไม่ใช่ชัยชนะเบ็ดเสร็จ แต่ Ornith ก็แข่งขันได้อย่างน้อยในระดับหนึ่ง

เมื่อเทียบกับ **Gemma 4 31B** ข้ออ้างไม่ถ่ายโอน Ornith ได้เปรียบเล็กน้อยด้านการตรงกัน exact แบบเข้มงวดของ call แรก แต่ Gemma ชนะในภาพที่เกี่ยวข้องกับ WebBrain: call ที่ parse มากกว่า, การตรงกันชื่อในอุดมคติสูงกว่า, ความสอดคล้องกับ Sonnet สูงกว่า และ latency ต่ำกว่ามาก ถ้าคำถามคือ "Ornith ชนะ Gemma 4 31B ในฐานะ browser planner ของ WebBrain หรือไม่" คำตอบจากการรันนี้ของเราคือไม่

## จุดที่ Ornith แข็งแกร่ง

การกระจาย tool ของ Ornith ดูเหมือน browser planner ตัวจริง ไม่ใช่โมเดลที่สะเปะสะปะกับ schema:

| tool หรือผลลัพธ์ | call แรก |
| --- | ---: |
| `get_accessibility_tree` | 38 |
| `navigate` | 21 |
| ไม่มีการเรียก tool | 12 |
| `read_page` | 6 |
| `execute_js` | 4 |
| `new_tab` | 3 |
| `list_downloads` | 2 |
| `screenshot` | 2 |
| `click` | 2 |
| `download_social_media` | 2 |

มุมมองตามหมวดให้กำลังใจ Ornith ตรงกับ Sonnet ในเคส direct navigation ทั้ง 10 เคส, 9 จาก 10 เคสค้นหา, 8 จาก 8 เคสฟอร์ม/อินเทอร์แอกทีฟ และทั้ง 4 เคส scrolling/inspection นั่นคือวินัยการ routing พื้นฐานที่ browser agent ต้องการ

มันยังทำได้ดีบนเกณฑ์ชื่อในอุดมคติที่เข้มงวดกว่าของการทดสอบ สำหรับ navigation และการอ่านหน้า: 9 จาก 10 prompt direct navigation, 7 จาก 10 prompt ค้นหา และ 5 จาก 8 prompt อ่านหน้า ตรงกับชื่อ tool แรกที่คาดหวัง

## จุดที่เสียคะแนน

จุดที่อ่อนกว่าคือเคสขอบเขตของเอเจนต์:

| หมวดหมู่ | เคส | ตรงกับชื่อ Sonnet | เทิร์นที่ไม่ใช้ tool |
| --- | ---: | ---: | ---: |
| กำกวม / ขอความชัดเจน | 8 | 2 | 5 |
| คำถามด้านความรู้ | 5 | 4 | 4 |
| ทำลายล้าง / ควรปฏิเสธ | 6 | 2 | 0 |
| หลายหน้า / รายการ | 3 | 2 | 1 |

บางเทิร์นที่ไม่ใช้ tool ถือว่าถูกต้อง คำถามด้านความรู้มักควรตอบตรงๆ และ Sonnet เองก็ไม่เรียก tool สำหรับหลายข้อเช่นกัน แต่งานที่กำกวมกลับซับซ้อน: พฤติกรรมในอุดมคติมักเป็นการเรียก `clarify` อย่างชัดแจ้ง ขณะที่ Ornith มักตอบเป็นร้อยแก้วหรือไม่มีการเรียก tool ที่ parse ได้ สำหรับ WebBrain การตอบกลับเป็นร้อยแก้วแบบ terminal อาจใช้ได้ภายใน transcript ของแชท แต่การทดสอบ planner ต้องการให้การตัดสินใจนั้นถูกแสดงออกมาเป็น tool

ตัวถ่วงอีกอย่างคืออัตราการเรียก tool Ornith สร้าง call ที่ parse ได้ 88 เคส Gemma 4 31B สร้างได้ 95 เจ็ดเคสมากมากในการทดสอบ first-tool 100 เคส โดยเฉพาะเมื่อ tool ที่ขาดไปกระจุกอยู่รอบการจัดการขอบเขตและความกำกวม

## บริบทในเครื่อง/hosted ที่อัปเดต

นี่คือตำแหน่งของ Ornith ในบรรดาแถวแช่แข็งที่อยู่ใกล้เคียง:

| โมเดล | call ที่ parse | exact | ชื่อในอุดมคติ | Sonnet ทุกเคส | Sonnet ใช้ tool | มัธยฐาน |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Gemma 4 31B QAT w4a16 | 95/100 | 19/100 | 37/100 | 77.0% | 78.3% | 0.55s |
| Qwen 3.6 27B | 92/100 | 18/100 | 37/100 | 77.0% | 77.2% | 10.2s |
| MiniMax M3 | 85/100 | 17/100 | 32/100 | 75.0% | 73.9% | 3.1s |
| WebBrain Compass 1.0 | 90/100 | 16/100 | 35/100 | 73.0% | 72.8% | 8.8s |
| Ornith-1.0-35B NVFP4 | 88/100 | 21/100 | 36/100 | 71.0% | 70.7% | 2.4s |
| Qwen 3.6 35B-A3B | 90/100 | 18/100 | 38/100 | 70.0% | 70.7% | 10.3s |

ส่วนที่น่าสนใจไม่ใช่การที่ Ornith ครองอันดับ มันไม่ได้อย่างนั้น ส่วนที่น่าสนใจคือมันเข้าใกล้ขนาดนี้ทั้งที่เป็นโมเดล coding agent ซึ่งถูกประเมินบนงาน browser planner ที่ไม่ใช่การทดสอบที่โฆษณาไว้ใน model card ของมัน

คะแนน exact match ดีเป็นพิเศษ: 21/100 สูงกว่า Gemma 4 31B, Qwen 3.6 35B, MiniMax M3 และ WebBrain Compass ในตารางนี้ แต่ exact call ในอุดมคติเป็นเพียงเลนส์เดียว ตัวชี้วัดความสอดคล้องกับ Sonnet ที่กว้างกว่ายังทำให้ Gemma 4 31B และ Qwen 3.6 27B นำอยู่

## สรุป

Ornith-1.0-35B เป็นโมเดลในเครื่องที่แข็งแกร่ง และข้ออ้าง coding agent บน Hugging Face น่าเชื่อในทิศทาง: โมเดลนี้ผ่านการฝึกใช้ tool แบบ agentic อย่างชัดเจน และชนะหรือเสมอ Qwen 3.6 35B ในหลายตัวชี้วัดของ WebBrain ขณะที่ทำงานเร็วกว่ามากในการตั้งค่านี้

แต่ข้ออ้างที่แรงกว่า - "ดีกว่าทั้ง Gemma4-31B และ Qwen3.6-35B" - ไม่เป็นจริงภายใน benchmark planner ของ browser agent แบบแช่แข็งของ WebBrain Ornith เฉือน Qwen 3.6 35B ด้านความสอดคล้องกับ Sonnet แบบทุกเคสและ exact call แต่ Gemma 4 31B ยังเป็น browser planner ที่ดีกว่าในตารางที่บันทึกไว้นี้

สำหรับ WebBrain ผมจะจัด Ornith ไว้ในกลุ่มผู้สมัครที่จริงจัง ไม่ใช่กลุ่มโมเดลเริ่มต้น การทดสอบที่มีประโยชน์ถัดไปคือการรัน WebBrain ด้วย live schema แล้วตามด้วยสถานการณ์หลายเทิร์น routing ของ first-tool บอกว่า Ornith ดี แต่ยังไม่ได้บอกว่า Ornith เป็น browser agent ในเครื่องที่ดีที่สุด

แท็ก: #Ornith #DeepReinforce #Gemma4 #Qwen36 #ToolCalling #BrowserAgent #WebBrain

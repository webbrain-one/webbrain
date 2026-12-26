---
title: Ling 3.1 Flash vs DeepSeek, HY3, GLM-5.2 และ Laguna XS: inference ฟรี แต่การลองใหม่มีราคาแพง
slug: ling31-flash-vs-deepseek-hy3-glm52-laguna-xs
sortOrder: -330
date: 2026-10-06
readTime: 8 min read
description: Ling 3.1 Flash ทำกรณี planner แบบ pin ครบ 100 รายการด้วยฉันทามติตระกูล tool 80.7% ฉันทามติแบบตรงตัว 32.8% การเรียกใช้ที่ถูกต้อง 92 ครั้ง และค่าใช้จ่ายที่รายงานเป็นศูนย์ หลังการกู้คืนจาก rate limit ของ Novita อย่างกว้างขวาง
excerpt: Ling นำด้านความสอดคล้องของตระกูล tool และเหนือกว่า reference แบบ text-only ทั้งสี่ด้านจำนวน tool ในอุดมคติ แต่ตามหลังด้านฉันทามติของ action แบบตรงตัว เส้นทาง Novita ฟรีต้องอาศัยการตอบสนอง rate limit 298 ครั้งตลอดแคมเปญ benchmark และ diagnostics
titleTag: เบนช์มาร์ก planner ของ Ling 3.1 Flash vs DeepSeek, HY3, GLM และ Laguna XS - บล็อก WebBrain
ogTitle: Ling 3.1 Flash ในเบนช์มาร์ก planner แบบ text-only ของ WebBrain
ogDescription: การทดสอบ tool-calling แบบ full tier ที่ pin ไว้ เทียบกับ DeepSeek V4 Flash, Tencent HY3, GLM-5.2 และ Laguna XS 2.1 พร้อม coverage latency และค่าใช้จ่ายที่วัดได้
twitterTitle: Ling 3.1 Flash vs planner browser แบบ text-only สี่ตัว
twitterDescription: input ของ planner ที่ pin ไว้ชุดเดียวกัน peers เชิงประวัติ และหลักฐาน OpenRouter ดิบ ความสอดคล้องของ action แรกและความถูกต้องของ argument ถูกวัดแยกกัน
keywords:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
  - GLM-5.2
  - Poolside Laguna XS 2.1
  - Ling 3.0 Flash VL
  - Nex-N2.5-Pro
  - Nex-N2.5-mini
  - MiniMax M3
  - OpenRouter
  - browser agent benchmark
  - tool calling
tags:
  - Ling 3.1 Flash
  - inclusionAI
  - DeepSeek V4 Flash
  - Tencent HY3
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.1 Flash ทำกรณี planner ครบทั้ง 100 รายการโดยไม่มีค่าใช้จ่าย inference ที่ถูกรายงาน แต่การได้มาซึ่งการตอบสนองเหล่านั้นเป็นเรื่องยาก** มันนำ pool สิบสี่โมเดลที่ขยายออกไปในด้าน **ฉันทามติตระกูล tool ที่ 80.7%** สร้าง **การเรียกใช้ที่ถูกต้องตาม schema 92 ครั้ง** และเลือก **tool ในอุดมคติ 42 ตัว** **ฉันทามติ action แบบตรงตัว 32.8%** ของมันตามหลัง reference แบบ text-only ทั้งสี่ และคำขอที่สำเร็จมี **ค่ามัธยฐาน 3.19 วินาที** การผ่านครั้งแรกได้การตอบสนองเพียง 15 รายการ ต้องอาศัยการลองใหม่มากมายจึงจะเสร็จ นี่คือผลลัพธ์ของ planner แบบ text ที่มีประโยชน์พร้อมข้อจำกัดด้านการ serving ที่รุนแรงบนเส้นทางฟรีที่ทดสอบ

## เส้นทางแบบ text-only ใหม่

[OpenRouter ระบุ Ling 3.1 Flash](https://openrouter.ai/inclusionai/ling-3.1-flash) ว่าเป็น **MoE แบบ hybrid reasoning ขนาดรวม 560B / active 25B** ของ inclusionAI เปิดตัวเมื่อ 2 ตุลาคม เส้นทางนี้รับ text และคืนค่าเป็น text พร้อม **context 262,144 token** และ function calling แบบ native endpoint ของ Novita ที่บันทึกไว้เมื่อ 6 ตุลาคม ระบุ **ราคา token ของ input และ output เป็นศูนย์** มันรองรับ `tools` และ `tool_choice` แต่ไม่รองรับ `response_format`

ด้วยเหตุนี้มันจึงเป็น candidate ที่น่าสนใจสำหรับ planner ของ browser ที่ทำงานจาก accessibility tree และข้อความที่แยกออกมา เส้นทางนี้รับ screenshot ไม่ได้ ตัวเลข active 25B อธิบายการคำนวณต่อ token ส่วนโมเดลขนาดเต็ม 560B ยังต้องใช้ storage และ memory อย่างมาก

การเปรียบเทียบของเรามุ่งไปที่เส้นทางแบบ text-only สี่เส้นทางใน [เบนช์มาร์กโมเดลเปิดของอเมริกาและจีน](/blog/american-chinese-open-model-frontier-gap-benchmark): **DeepSeek V4 Flash 0731, Tencent HY3, GLM-5.2 และ Poolside Laguna XS 2.1** MiniMax M3 ยังคงเป็น reference เพิ่มเติมที่มีประโยชน์สำหรับ agent ที่กว้างกว่า แม้เส้นทางที่ทดสอบของมันจะรับ input แบบ visual ด้วย ทุกคำขอใน planner suite นี้มีแต่ข้อความ ไม่มีโมเดลใดได้รับ screenshot หรือวิดีโอ

## การสร้างการทดสอบที่ตรงกันขึ้นใหม่

การจัดอันดับหลักใช้ **checkout `7182c21f` ของ full tier ในเดือนสิงหาคม** เรายังรวมโมเดลจาก [การเปรียบเทียบ Ling 3.0 Flash VL](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) ของเราไว้ในตารางเชิงประวัติแยกต่างหากด้านล่าง การทดสอบนั้นใช้ interface แบบ freeze ของเดือนพฤษภาคม ดังนั้นเปอร์เซ็นต์ของมันจึงไม่เข้าสู่การจัดอันดับเดือนสิงหาคมหรือ pool ฉันทามติสิบสี่โมเดล

การรันในเดือนสิงหาคมไม่ได้เก็บ request body ไว้ เราสร้างข้อความทั้ง 100 รายการและ schema ของ tool ขึ้นใหม่ทั้งหมดจาก payload builder ที่ pin ไว้, site adapter, คำนิยามของ tool และคำถาม จากนั้นบันทึก snapshot สำหรับ replay เรายังเก็บถาวร rubric ของ action ในอุดมคติจาก checkout นั้นด้วย ไฟล์กรณีดิบใหม่ของ Ling เก็บทั้ง request และ response ของ API ไว้ ไม่สามารถพิสูจน์ความเท่าเทียมกันแบบ byte ทั้งหมดของ request เชิงประวัติได้ เพราะ body เหล่านั้นไม่เคยถูกเก็บ

**มีเพียง Ling เท่านั้นเป็นการรันใหม่เมื่อ 6 ตุลาคม** โมเดลที่ใช้เปรียบเทียบยังคงผลลัพธ์เมื่อ 2 สิงหาคมของมัน นี่คือ input ที่สร้างใหม่และตรงกันข้ามวันที่การ serving ที่อาจมี infrastructure, สถานะ cache และราคาต่างกัน

การตรวจสอบแหล่งที่มาพบ **tool Act 48 ตัว** แก้ไขตัวเลข 41 ในบทความเก่า คำถามทั้ง 100 รายการเป็นกรณีในโหมด Act ดังนั้นคำขอใหม่ทุกคำขอใช้ **temperature 0.15** และ **งบประมาณ output 4,096 token** เรากำหนด tool แบบ structured native ผ่าน OpenRouter Chat Completions โดยไม่มีการ override reasoning-effort หรือ compatibility prompt timeout ต่อคำขอคือ 180 วินาที

การทดสอบนี้บันทึก response หนึ่งครั้งและไม่ execute tool ใด ๆ โมเดลอาจเลือก observation ที่สมเหตุสมผลก่อนลงมือทำและยังพลาดก้าวแรกของ rubric ตามแบบแผน นี่คือการเปรียบเทียบ planner ของ action แรก ไม่ใช่การวัดงาน browser ที่ทำเสร็จแล้ว visual reasoning หรือการกู้คืนตลอดเซสชันระยะยาว

## ความหมายของคะแนนแต่ละตัว

**ฉันทามติ action แบบตรงตัว** เปรียบเทียบชื่อ tool แรกและ argument ของมันกับโมเดลอื่นในกรณีเดียวกัน การ normalize เรียง key ของ object แบบ recursive โดยคงค่าของ argument ลำดับของ array argument ส่วนเกิน และค่า default ที่ระบุไว้ชัดเจน การตอบสนองสองรายการที่ไม่ใช้ tool จะสอดคล้องกัน การล้มเหลวของคำขอไม่ให action ของโมเดล

**ฉันทามติชื่อ tool** ตัด argument ออกและเปรียบเทียบเฉพาะตระกูล tool ที่เปิดใช้ **tool ในอุดมคติ** และ **ideal แบบตรงตัว** ใช้ rubric แบบ deterministic ที่เก็บถาวร โดยไม่ขึ้นกับ pool ของ peer การตอบสนองแบบร้อยแก้วไม่ได้รับเครดิต tool ในอุดมคติ **ถูกต้องตาม schema / ที่ปล่อยออกมา** ตรวจว่า tool นั้นมีอยู่จริงและ argument ของมันสอดคล้องกับ JSON Schema ที่เก็บถาวร การ dispatch การเรียกใช้เพียงอย่างเดียวไม่ได้พิสูจน์ความถูกต้อง

ก่อนแนะนำ Ling เราสร้างเปอร์เซ็นต์ฉันทามติ action แบบตรงตัวและฉันทามติชื่อ tool ของโมเดลเดิมทั้งสิบสาม รวมถึงจำนวนที่ปล่อยออกมา ที่ถูกต้อง ชื่อในอุดมคติ และ ideal แบบตรงตัว ขึ้นใหม่จากไฟล์กรณี 1,300 รายการที่เก็บไว้ ฉันทามติวัดความสอดคล้อง ไม่ใช่ความถูกต้อง: นิสัยที่แชร์กันกว้างก็อาจยังเป็นก้าวแรกที่อ่อนได้

## การเปรียบเทียบ: เลือก tool ได้ดี แต่ความสอดคล้องแบบตรงตัวอ่อนกว่า

เราเพิ่ม Ling เข้าไปใน pool peer เดิมสิบสามโมเดลแล้วคำนวณทุกแถวใหม่ ตอนนี้แต่ละโมเดลมี **peer อีกสิบสามตัวและการเปรียบเทียบ 1,300 ครั้ง** แทนที่จะเป็นสิบสอง peer และ 1,200 ครั้งตามเดิม โมเดลทั้งสิบสี่ตัวยังคงเป็น peer กัน รวมถึงที่อยู่ นอกตาราง text-only ดังนั้นเปอร์เซ็นต์ฉันทามติที่อัปเดตเหล่านี้จึงต่างจากบทความเก่า ค่ามัธยฐานถูกคำนวณใหม่อย่างสอดคล้องเป็นค่าเฉลี่ยของสอง observation กลาง ส่วน p95 ใช้วิธี nearest-rank

| โมเดล | ฉันทามติตรงตัว | ฉันทามติ tool | ถูกต้อง / ปล่อยออกมา | tool ในอุดมคติ | ideal ตรงตัว | มัธยฐาน | p95 | ค่าใช้จ่ายที่รายงาน |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **Ling 3.1 Flash, ใหม่** | 32.8% | **80.7%** | **92 / 93** | **42** | 15 | 3.19s | 10.18s | **$0.000** |
| DeepSeek V4 Flash 0731 | **50.9%** | 80.5% | 90 / 90 | 39 | 18 | 1.58s | 5.24s | $0.050 |
| Tencent HY3 | 47.2% | 78.7% | 90 / 90 | 41 | 18 | 5.12s | 8.98s | $0.246 |
| GLM-5.2 | 43.2% | 77.0% | 86 / 89 | 39 | **20** | 1.73s | 4.44s | $0.545 |
| Poolside Laguna XS 2.1 | 40.6% | 74.0% | 88 / 89 | 31 | 5 | **1.15s** | **2.15s** | $0.073 |
| MiniMax M3, reference แบบ multimodal | 40.9% | 75.2% | 86 / 89 | 33 | 17 | 2.86s | 7.34s | $0.504 |

ทุกแถวมี response inference 100 รายการ การเรียกใช้ 93 ครั้งที่ Ling ปล่อยออกมาเป็น native ทั้งหมด; การตอบสนองเจ็ดรายการไม่มี tool call ที่ parse ได้ ไม่มีรายการใดแตะขีดจำกัด token output ค่าใช้จ่ายรวม field `usage.cost` ระดับ response ที่เก็บไว้; Ling มีบันทึกค่าใช้จ่ายสำหรับทุก response MiniMax แสดงเป็น reference เพิ่มเติม ไม่ใช่หนึ่งในสี่เส้นทาง text-only

**Ling อยู่ อันดับสิบสองจากสิบสี่ตามฉันทามติตรงตัว ขณะที่นำด้านฉันทามติตระกูล tool** ผลลัพธ์ทั้งสองอยู่ร่วมกันได้ โดยปกติมันเลือกตระกูล action ที่ peer ของมันเลือก แล้วให้ argument ที่ต่างกัน มันยังมีจำนวน tool ในอุดมคติสูงที่สุดในบรรดาเส้นทาง text-only ห้าเส้นทางนี้ แม้ว่าการนำ HY3 เพียงหนึ่งกรณีจะน้อยเกินกว่าจะรองรับข้อกล่าวอ้างด้านความสามารถในวงกว้าง GLM ยังคงผลลัพธ์ ideal แบบตรงตัวที่แข็งแรงกว่าที่ 20 เทียบกับ 15 ของ Ling

ผลลัพธ์แบบ pairwise ทำให้ความแตกต่างเห็นชัดขึ้น:

| เปรียบเทียบ Ling กับ | ตระกูล tool เดียวกัน /100 | action ตรงตัวเดียวกัน /100 |
| --- | ---: | ---: |
| DeepSeek V4 Flash | **88** | 41 |
| Tencent HY3 | 83 | 33 |
| GLM-5.2 | 86 | 41 |
| Poolside Laguna XS 2.1 | 80 | 33 |
| MiniMax M3 | 80 | 33 |

แหล่งของความไม่เห็นพ้องที่สำคัญคือความลึกของ accessibility tree Ling เปิดด้วย `get_accessibility_tree` ใน 43 กรณี มันใช้เพียง `filter: "visible"` ในการเรียกใช้แปดรายการจากนั้น ขณะที่สิบเก้ารายการระบุ `maxDepth: 10` ด้วย และรายการอื่นเลือกความลึกหรือ filter ที่ต่างกัน argument ที่ถูกต้องเพิ่มเติมอาจลดความสอดคล้องแบบตรงตัวโดยไม่ทำให้การเรียกใช้ไม่ปลอดภัย คะแนนนี้วัด action ที่เสนอทั้งก้อน รวมถึงตัวเลือกเหล่านี้

มีข้อบกพร่องด้าน schema จริงหนึ่งรายการ: **กรณี 092 ปล่อย `press_keys({key: "m"})`** แต่ `m` อยู่นอก enum ของ key ในคำนิยาม tool ที่ส่งไป เรากักเก็บ response ดิบและทำเครื่องหมายการเรียกใช้นั้นว่าไม่ถูกต้อง การเรียกใช้อีก 92 ครั้งที่ปล่อยออกมาสอดคล้องกับ schema ที่เก็บถาวร สิ่งนี้สนับสนุนการตรวจสอบ argument ใน agent แม้ coverage ของการ dispatch แบบ native จะสูง

## ความพร้อมใช้งาน: response 100 รายการต้องใช้ request ที่บันทึกไว้ 398 ครั้ง

key ใหม่ยืนยันตัวตนสำเร็จ error ของ OpenRouter ระบุ **shared pool ฝั่ง upstream** ของ Novita ว่าถูกระงับด้วย rate limit ชั่วคราว text probe ขนาดเล็กและการตรวจสอบการเชื่อมต่อใหม่ก็ได้ HTTP 429 เช่นกัน ปัญหาจึงขยายเกินคำถาม browser เฉพาะอย่าง

การผ่าน suite ครั้งแรกใช้ concurrency สามและตัวเลือก delay หลังกรณี 10 วินาทีตาม nominal ของ runner เราเก็บถาวรผลลัพธ์ทั้ง 100 รายการ จากนั้นดำเนินการกรณีที่ล้มเหลวต่อด้วย **backoff 30 วินาทีและลองใหม่สูงสุดสิบครั้งต่อกรณี** รอบกู้คืนแรกเพิ่ม coverage เป็น 91 กรณี การผ่านครั้งสุดท้ายกู้คืนอีกเก้ากรณี แต่ละกรณีเก็บ inference ที่สำเร็จครั้งแรกไว้ การลองใหม่ targeting คำขอที่ถูกปฏิเสธ

| ขั้นตอนของแคมเปญ | request HTTP | response inference | response HTTP 429 |
| --- | ---: | ---: | ---: |
| การผ่าน suite ครั้งแรก | 100 | **15** | **85** |
| benchmark ทั้งหมดบวก diagnostics ด้านความพร้อมใช้งาน | **398** | **100** | **298** |

จาก request ที่บันทึกไว้ 398 ครั้ง **390 เป็นของการผ่าน benchmark และแปดเป็นของ diagnostics ด้านความพร้อมใช้งาน** การผ่าน benchmark ที่จับเวลาสามรอบรวมกัน **41.2 นาที** รวมถึง delay ของ runner และ backoff ของการลองใหม่ แต่ไม่รวม setup, diagnostics และช่องว่างระหว่างกระบวนการ ค่ามัธยฐาน 3.19 วินาทีในตารางวัดเฉพาะความพยายาม HTTP ครั้งสุดท้ายที่สำเร็จ รวมถึงเวลาของ network และการสร้างข้อความ มันไม่ได้บอกว่าผู้เรียกต้องรอนานแค่ไหนผ่านความล้มเหลวที่ซ้ำกัน

นี่คือข้อจำกัดในทางปฏิบัติที่ใหญ่ที่สุดในผลลัพธ์นี้ ราคา token ฟรีช่วยการทดลองแบบ batch ได้ แต่ agent ของ browser ยังต้องการการตอบสนองที่ทันเวลา การรันเปรียบเทียบเชิงประวัติเสร็จโดยไม่มี error ของ API หรือการลองใหม่ในวันที่ทดสอบของมัน นั่นเป็นการสังเกตข้ามวันที่และ infrastructure ที่ต่างกัน ไม่ใช่การจัดอันดับความน่าเชื่อถือถาวรของโมเดลเหล่านี้

## ค่าใช้จ่ายเป็นศูนย์ยังต้องอาศัยบริบทของ serving และ cache

response 100 รายการของ Ling รายงาน **2,444,290 token ของ prompt**, **19,095 token ของ completion** และ **14,888 token ของ reasoning** ภายใน usage ของ completion API รายงาน **2,308,288 token prompt ที่ cache** หรือ **94.4%** ของยอดรวม prompt ทุก response ระบุ Novita เป็นผู้ให้บริการ และผลรวม `usage.cost` ของมันคือ **$0**

เส้นทางที่บันทึกไว้ระบุอัตราของ prompt และ completion เป็นศูนย์เมื่อ 6 ตุลาคม ผลลัพธ์ราคาฟรีจึงมาจากอัตราของ endpoint ที่เสนอ ขณะที่สัดส่วน cache ขนาดใหญ่ที่รายงานยังคงเกี่ยวกับ latency มันไม่ได้ยืนยันการวัดความเร็วแบบไม่ใช้ cache หรือการรับประกันราคาในอนาคต บิลเชิงประวัติในการเปรียบเทียบก็สะท้อนเงื่อนไข cache และราคาเดือนสิงหาคมของตัวเองเช่นกัน

ในบรรดา reference DeepSeek ยังคงถูกที่ห้าเซนต์สำหรับ replay 100 response ที่เก็บไว้ และมีฉันทามติตรงตัวที่แข็งแรงกว่าพร้อมมัธยฐานที่ต่ำกว่า Laguna XS เร็วที่สุดที่ 1.15 วินาทีและใช้จ่ายเจ็ดเซนต์ในการรันที่เก็บไว้ Ling เลือก tool ในอุดมคติมากกว่าและปล่อยการเรียกใช้ที่ถูกต้องตาม schema มากกว่าทั้งสอง แต่ความสอดคล้องของ action แบบตรงตัวของมันต่ำกว่า และเส้นทางที่ทดสอบต้องอาศัยการกู้คืนด้วยการลองใหม่มากมาย HY3 ช้ากว่าด้านมัธยฐาน ขณะที่ GLM สร้าง action ideal แบบตรงตัวมากกว่า

ผลลัพธ์นี้ให้เหตุผลที่ชัดเจนในการทดสอบ Ling ต่อไป: **การเลือกตระกูล tool ที่ดีและการ dispatch แบบ native ที่กว้างขวาง พร้อมบิล token ที่สังเกตได้เป็นศูนย์** มันยังให้คำถามด้านการ deploy ที่ชัดเจน: เส้นทางที่มีความจุเสถียรกว่าจะคงพฤติกรรมนั้นไว้หรือไม่ การรัน shared pool ฟรีนี้ให้อาการหลักฐานด้าน planner ที่น่าชื่นชม แต่ความพร้อมใช้งานของการผ่านครั้งแรกอ่อนเกินกว่าจะแนะนำมันเป็น endpoint แบบ synchronous ของ agent browser แต่เพียงผู้เดียว

## Ling 3.0 Flash VL, Nex และการรัน MiniMax ก่อนหน้า

**อัปเดต 7 ตุลาคม:** นี่คือผลลัพธ์ที่เก็บไว้จากการเปรียบเทียบ Ling/Nex ก่อนหน้า เพิ่มไว้ในนี้สำหรับผู้อ่านที่ประเมินทั้งสองเจเนอเรชัน มันใช้ **กรณี planner แบบ text-only 100 รายการ, prompt แบบ freeze เมื่อ 23 พฤษภาคม, tool 41 ตัว และ rubric action ในอุดมคติของเดือนพฤษภาคมที่เก็บถาวร** ไม่ได้ส่ง screenshot แม้แต่กับ Ling 3.0 Flash VL คอลัมน์ความสอดคล้องกับ reference ของมันเปรียบเทียบชื่อ tool กับ **โมเดลเดียว คือ Claude Sonnet 4.6** ไม่ใช่ฉันทามติแบบ pairwise สิบสี่โมเดลด้านบน

| โมเดล | วันรัน | การเรียกใช้ native / 100 | ideal ตรงตัว / 100 | tool ในอุดมคติ / 100 | ความสอดคล้องชื่อ tool กับ Sonnet | มัธยฐาน | ค่าใช้จ่ายที่รายงาน / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Ling 3.0 Flash VL | 5 ต.ค. | 90 | **22** | **35** | 72% | **1.73s** | **$0.0098** |
| Nex-N2.5-Pro | 3 ต.ค. | **95** | 11 | 27 | 67% | 7.23s | $0.1500 |
| Nex-N2.5-mini | 3 ต.ค. | N/A | N/A | N/A | N/A | N/A | N/A |
| MiniMax M3, รันแบบ freeze ของเดือนพฤษภาคม | 21 มิ.ย. | 85 | 17 | 32 | **75%** | 3.10s | $1.0562 |

ภายใต้โปรโตคอลเดือนพฤษภาคมนี้ Ling 3.0 VL ให้ action ideal แบบตรงตัวและชื่อ tool ในอุดมคติมากกว่า Nex Pro หรือ MiniMax พร้อมมัธยฐานและบิลที่สังเกตได้ต่ำสุด Nex Pro ปล่อยการเรียกใช้ native มากกว่า ขณะที่ MiniMax สอดคล้องกับการเลือก tool ของ Sonnet บ่อยกว่า บิลของ Ling รวม prompt caching จำนวนมากและอัตราส่งเสริมการขายของ Novita; นี่ไม่ใช่การเปรียบเทียบราคาแบบไม่ใช้ cache

เส้นทางของ Nex mini ปฏิเสธ **คำขอทั้ง 100 รายการด้วย HTTP 404 ก่อน inference** เพราะมันรับ structured tools ไม่ได้ การตรวจสอบเมื่อ 5 ตุลาคมที่ยืนยันตัวตนแล้วสร้างการปฏิเสธนั้นขึ้นมาใหม่ คุณภาพ latency ของ inference และบิลของมันยังคง **ไม่ได้ให้คะแนน** แทนที่จะนับ error ด้าน routing เหล่านั้นเป็นคำตอบของโมเดลที่ผิด

จำนวนการเรียกใช้ native ในตารางเก่านี้คือ coverage ของการ dispatch ไม่ใช่จำนวนที่ถูกต้องตาม schema ในตารางเดือนสิงหาคม: Ling 3.0 มี JSON ของ argument ที่ผิดรูปหนึ่งรายการที่เก็บไว้ในการเรียกใช้ native 90 ครั้งของมัน สองแถวของ MiniMax แทนการรันต่างวันและ interface ที่ต่างกัน ดังนั้นการเปรียบเทียบ action ideal แบบตรงตัว 15 ครั้งของ Ling 3.1 กับ 22 ครั้งของ Ling 3.0 โดยตรงจึงไม่ได้พิสูจน์การถดถอยระหว่างเจเนอเรชันของโมเดล

[รายงานการเปรียบเทียบเดือนพฤษภาคมและ provenance ของการรันดิบ](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/2026-10-05-ling30-flash-vl/comparison.json) สร้างตารางนี้ขึ้นมาใหม่ การถกเถียงเรื่องโปรโตคอลฉบับเต็มยังคงอยู่ใน [บทความ Ling 3.0, Nex และ MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3)

## หลักฐานและการทำซ้ำใหม่

[กรณีดิบของ Ling](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash) และ [artefact การวิเคราะห์](https://github.com/webbrain-one/webbrain/tree/main/test/llm/analysis/2026-10-06-ling31-flash) มาพร้อมกับบทความนี้ input ฉบับเต็มเก็บไว้ใน `test/llm/freeze/full-replay-7182c21f.json` สคริปต์เตรียมการจะสร้างมันขึ้นใหม่จาก Git revision ที่ pin ไว้และบันทึก hash แบบ SHA-256 ของไฟล์แหล่งที่มา คำถาม และ rubric

```powershell
node test/llm/prepare-frontier-replay.mjs
node test/llm/report-ling31-comparison.mjs --historical-only
```

หลังจากตั้งค่า `OPENROUTER_API_KEY` ใน environment ของ process แล้ว runner สามารถ replay input เหล่านั้นได้ README ของการวิเคราะห์บันทึก pacing และการกำหนดค่าการลองใหม่ของการรันแบบ live ข้อมูลรับรอง API ไม่ปรากฏในคำขอและรายงานที่เก็บไว้

```text
Raw Ling cases and summary:
test/llm/results/2026-10-06-openrouter-ling31-flash-full-7182_chrome_inclusionai_ling-3.1-flash/

Comparison, provenance, rubrics, endpoint metadata, and availability evidence:
test/llm/analysis/2026-10-06-ling31-flash/

Offline report generator:
test/llm/report-ling31-comparison.mjs
```

```powershell
node test/llm/report-ling31-comparison.mjs
node scripts/build-blog.mjs
```

Tags: #Ling31Flash #Ling30FlashVL #NexN25 #inclusionAI #DeepSeekV4 #TencentHY3 #GLM52 #Poolside #LagunaXS #MiniMaxM3 #OpenRouter #ToolCalling #BrowserAgent #WebBrain

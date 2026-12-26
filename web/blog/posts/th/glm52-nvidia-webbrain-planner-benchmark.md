---
title: >
  GLM-5.2 ยังไม่ใช่จุดอ้างอิง planner ใหม่ของ WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  เราทดสอบ z-ai/glm-5.2 ผ่านชุดทดสอบ first-tool planner ของ browser agent ทั้งแบบ frozen, full, mid และ compact ของ WebBrain บน NVIDIA มันควรเป็น candidate โมเดลเปิด frontier ที่แข็งแกร่งกว่าจุดอ้างอิง Sonnet เวอร์ชันเก่า แต่ผลลัพธ์ planner ที่แคบนี้ระมัดระวังกว่า
excerpt: >
  GLM-5.2 ทำงานชุดทดสอบ planner ของ WebBrain ขนาด 100 เคสครบทั้งสี่ชุดโดยไม่มี transport error หลังจากรันต่อจากที่หยุดไว้ แถว frozen อยู่ที่ความสอดคล้องกับ Sonnet 69%, การเรียกครั้งแรกตรงเป๊ะ 21 ครั้ง และชื่อเครื่องมือตรงแบบในอุดมคติ 36 ครั้ง
titleTag: >
  GLM-5.2 ยังไม่ใช่จุดอ้างอิง planner ใหม่ของ WebBrain - บล็อก WebBrain
ogTitle: >
  GLM-5.2 ยังไม่ใช่จุดอ้างอิง planner ใหม่ของ WebBrain
ogDescription: >
  z-ai/glm-5.2 ทำงานชุดทดสอบ planner แบบ frozen, full, mid และ compact ของ WebBrain บน NVIDIA จนครบ แต่ผลลัพธ์ first-tool ของมันยังไม่ได้ทำให้มันเป็นจุดอ้างอิงใหม่ของ WebBrain
twitterTitle: >
  benchmark planner ของ WebBrain ด้วย GLM-5.2
twitterDescription: >
  GLM-5.2 ผ่าน NVIDIA: ผลลัพธ์ first-tool planner ของ WebBrain แบบ frozen/full/mid/compact โดยมีความสอดคล้องกับ Sonnet ในชุด frozen 69% และไม่มีการกล่าวอ้างเรื่องความเร็วการให้บริการ
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` คือ candidate โมเดลเปิดระดับ frontier แบบที่ควรทำให้ WebBrain ให้ความสนใจ เราทดสอบมันผ่านชุด planner แบบ frozen ของ WebBrain และ tier prompt ปัจจุบันทั้ง Full, Mid และ Compact โดยใช้ endpoint แบบ OpenAI-compatible chat-completions ของ NVIDIA ความคาดหวังก่อนหน้านี้ค่อนข้างสูง: โมเดลคลาสแบบนี้ควรดีกว่าจุดอ้างอิง Sonnet เวอร์ชันเก่าในบริบททั่วไปหลายด้าน แต่ใน harness first-tool browser planner ของ WebBrain แล้ว ผลลัพธ์มีประโยชน์แต่ยังไม่ถึงขั้นเป็นจุดอ้างอิง
---

## ทำไมการรันนี้จึงสำคัญ

[เอกสารอ้างอิง API ของ NVIDIA ระบุ `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) ว่าเป็น Large Language Model ที่ใช้งานได้ผ่าน chat-completions API ของ NVIDIA สิ่งนี้ทำให้มันเป็นเป้าหมายที่ง่ายสำหรับการตรวจสอบ planner ของ WebBrain: runner เดิม เลนส์การให้คะแนน first-tool เดิม แต่เป็นโมเดลที่ควรอยู่ใกล้ frontier มากกว่า snapshot ของ Sonnet เวอร์ชันเก่าที่เราใช้เป็นเส้นอ้างอิงที่เสถียร

ประโยคสุดท้ายนั้นสำคัญ เรา **ไม่ได้** อ่านค่า "Sonnet match" ว่าเป็นคะแนนสติปัญญาสากล ในบทความเหล่านี้ มันหมายถึงสิ่งที่แคบกว่า: โมเดลเลือกชื่อเครื่องมือแรกเดียวกับแถว Claude Sonnet 4.6 ที่บันทึกไว้จากวันที่ 23 พฤษภาคม 2026 หรือไม่ แถว Sonnet นั้นมีประโยชน์เพราะมันให้ behavior trace ของ browser agent ที่จับต้องได้และตายตัว มันไม่ใช่ของศักดิ์สิทธิ์

คำถามตรงนี้เรียบง่าย: GLM-5.2 สามารถกลายเป็นจุดอ้างอิง planner ที่ดีกว่าของ WebBrain ได้ไหม หรืออย่างน้อยแทนที่ baseline รูปทรง Sonnet เดิมได้อย่างชัดเจนหรือไม่

ไม่ใช่จากการรันนี้

## สิ่งที่เรารัน

การรันแบบ frozen ใช้ baseline WebBrain วันที่ 23 พฤษภาคม 2026 เดิมที่บทความ planner ล่าสุดใช้: system prompt และ schema เครื่องมือ 41 ตัวของ Claude Sonnet 4.6 พร้อม system hash `5c4fac1387025050`

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

จากนั้นเรารัน tier prompt ปัจจุบันของ WebBrain Act พร้อม tool schema ปัจจุบัน:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

นี่คือการรันแบบ native OpenAI structured-tools ไม่มีการใช้ chat-template fallback และไม่ได้บันทึก request payload

หมายเหตุด้านการปฏิบัติงานหนึ่งข้อ: เราใช้ free tier ของ NVIDIA ดังนั้นชุดเต็มจึงใช้เวลานานและต้องมีการรันต่อ (resumed passes) ผมจะไม่ใช้การรันนี้เพื่อกล่าวอ้างเรื่องประสิทธิภาพการให้บริการ

ไฟล์ผลลัพธ์ใน repo:

| ชุดทดสอบ | ไดเรกทอรีผลลัพธ์ |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## ผลลัพธ์

| ชุดทดสอบ | เคส | วิเคราะห์สำเร็จ / ถูกต้อง | การเรียกครั้งแรกตรงเป๊ะ | ชื่อเครื่องมือในอุดมคติ | ตรงกับ Sonnet | ตรงกับ Sonnet เมื่อ Sonnet ใช้เครื่องมือ |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Frozen | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Full | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Mid | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compact | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

ส่วนที่แข็งแรงที่สุดของผลลัพธ์คือความน่าเชื่อถือ: ชุดทดสอบทั้งสี่ที่รวมไว้เสร็จครบที่ 100/100 เคส และการเรียกเครื่องมือแรกทุกครั้งที่วิเคราะห์สำเร็จล้วนใช้ชื่อเครื่องมือที่ถูกต้องตาม schema ของชุดทดสอบนั้น

การอ่านด้านคุณภาพ planner ผสมผสานกว่า แถว frozen คือการเปรียบเทียบแบบ apple-to-apple ที่สะอาดที่สุดเทียบกับ trace ของ Sonnet เดิม และอยู่ที่ความสอดคล้องชื่อ Sonnet 69/100 ซึ่งนับว่าน่าพอใจ แต่ไม่พอที่จะให้ GLM-5.2 เป็นสมอตัวใหม่ของการทดสอบนี้ ส่วน tier ปัจจุบันทั้ง Full, Mid และ Compact ล้วนอยู่ในช่วงใกล้เคียงกัน ซึ่งมีประโยชน์เพราะบ่งชี้ว่าผลลัพธ์ไม่ใช่เพียง artifact ของ prompt แบบ frozen

คะแนนแบบตรงเป๊ะและชื่อในอุดมคติก็ระมัดระวังเช่นกัน GLM-5.2 เลือกเครื่องมือเบราว์เซอร์ที่สมเหตุสมผลได้ แต่ไม่ได้นำไปสู่การกระทำแรกตามแบบแผนของ WebBrain อย่างสม่ำเสมอในเคสแบบ frozen เหล่านี้

## สรุป

การอ่านของผมคือ: GLM-5.2 ยังเป็นโมเดลสำคัญที่ควรรักษาไว้ในเมทริกซ์ของ WebBrain แต่ผลลัพธ์นี้ไม่ได้แทนที่จุดอ้างอิง Sonnet เดิม มันควรแข็งแกร่งกว่า snapshot ของ Sonnet เก่านั้นในแง่ความสามารถโดยรวมของโมเดล harness นี้เพียงตั้งคำถามที่ต่างออกไปและแคบกว่า

การเปรียบเทียบถัดไปที่ดีกว่าน่าจะไม่ใช่แถว Sonnet เก่าอีกแถว แต่คือชุด frontier ถัดไป: ChatGPT 5.6 Sol, Claude Fable 5 และระบบระดับท็อปใหม่อื่น ๆ เมื่อมันใช้งานได้อย่างจริงจังผ่านชุดทดสอบเดียวกัน เราอาจรัน GLM-5.2 ใหม่ นอกเหนือจาก free tier ซึ่งข้อจำกัดด้านการปฏิบัติงานจะสะอาดกว่า

สำหรับตอนนี้ ข้อสรุปแบบอนุรักษ์นิยมคือ:

> GLM-5.2 เป็น candidate planner ของ WebBrain อย่างจริงจัง แต่ยังไม่ใช่จุดอ้างอิง planner ใหม่ของ WebBrain

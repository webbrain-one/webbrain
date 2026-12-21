---
title: >
  GLM-5.2 ยังไม่ใช่ตัวอ้างอิง planner ใหม่ของ WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  เรายิง z-ai/glm-5.2 ผ่านชุดทดสอบ planner แบบ first-tool ของ browser-agent ใน WebBrain ทั้งแบบ frozen, full, mid และ compact บน NVIDIA โมเดลนี้ควรเป็นตัวเลือกโมเดลเปิดระดับ frontier ที่แข็งแกร่งกว่าตัวอ้างอิง Sonnet เดิม แต่ผลลัพธ์เชิง planner แบบแคบนี้ระมัดระวังกว่า
excerpt: >
  GLM-5.2 รันชุดทดสอบ planner WebBrain ชุดละ 100 เคสครบทั้งสี่ชุดโดยไม่มีข้อผิดพลาดด้าน transport หลังจากรันต่อจากที่หยุดไว้ แถว frozen อยู่ที่ความสอดคล้องกับ Sonnet 69% first call ตรงเป๊ะ 21 ครั้ง และชื่อ tool ตรงตามอุดมคติ 36 ครั้ง
titleTag: >
  GLM-5.2 ยังไม่ใช่ตัวอ้างอิง planner ใหม่ของ WebBrain - บล็อก WebBrain
ogTitle: >
  GLM-5.2 ยังไม่ใช่ตัวอ้างอิง planner ใหม่ของ WebBrain
ogDescription: >
  z-ai/glm-5.2 รันชุดทดสอบ planner แบบ frozen, full, mid และ compact ของ WebBrain บน NVIDIA จนครบ แต่ผลลัพธ์ first-tool ของมันยังไม่ได้ทำให้มันเป็นจุดอ้างอิงใหม่ของ WebBrain
twitterTitle: >
  ผลเทสต์ planner ของ WebBrain สำหรับ GLM-5.2
twitterDescription: >
  GLM-5.2 ผ่าน NVIDIA: ผลลัพธ์ planner first-tool ของ WebBrain แบบ frozen/full/mid/compact พร้อมความสอดคล้องกับ Sonnet แบบ frozen 69% และไม่มีการอ้างความเร็วการเสิร์ฟ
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
  `z-ai/glm-5.2` คือตัวเลือกโมเดลเปิดระดับ frontier ที่ควรทำให้ WebBrain ให้ความสำคัญ เรายิงมันผ่านชุด planner แบบ frozen ของ WebBrain และระดับ prompt Full, Mid และ Compact ปัจจุบัน โดยใช้ endpoint chat-completions ที่เข้ากันได้กับ OpenAI ของ NVIDIA ความคาดหวังเดิมค่อนข้างสูง: โมเดลระดับนี้ควรดีกว่าตัวอ้างอิง Sonnet เดิมในบริบททั่วไปหลายด้าน แต่ใน harness planner first-tool ของ browser-agent ใน WebBrain แล้ว ผลลัพธ์มีประโยชน์แต่ยังไม่ได้กำหนดมาตรฐานใหม่
---

## ทำไมรันนี้ถึงสำคัญ

[เอกสารอ้างอิง API ของ NVIDIA](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) ระบุ `z-ai/glm-5.2` ว่าเป็น Large Language Model ที่พร้อมใช้งานผ่าน API chat-completions ของบริษัท สิ่งนี้ทำให้มันเป็นเป้าหมายที่สะดวกสำหรับการตรวจสอบ planner ของ WebBrain: ใช้ runner เดิม เลนส์ให้คะแนน first-tool เดิม แต่เป็นโมเดลที่ควรอยู่ใกล้ frontier มากกว่า snapshot Sonnet เดิมที่เราใช้เป็นเส้นอ้างอิงที่เสถียร

ประโยคสุดท้ายนี้สำคัญ เรา **ไม่ได้** ตีความ "Sonnet match" ว่าเป็นคะแนนความฉลาดสากล ในโพสต์เหล่านี้ มันมีความหมายที่แคบกว่า: โมเดลเลือกชื่อ tool แรกเดียวกันกับแถว Claude Sonnet 4.6 ที่บันทึกไว้จากวันที่ 23 พฤษภาคม 2026 หรือไม่ แถว Sonnet นั้นมีประโยชน์เพราะให้ trace พฤติกรรม browser-agent ที่แท้จริงและตายตัว มันไม่ใช่ของศักดิ์สิทธิ์

คำถามตรงนี้เรียบง่าย: GLM-5.2 กลายเป็นจุดอ้างอิง planner ที่ดีกว่าของ WebBrain ได้ไหม หรืออย่างน้อยแทนที่ baseline เดิมที่เป็น Sonnet ได้อย่างชัดเจนหรือไม่

จากรันนี้ ยังไม่ได้

## สิ่งที่เรารัน

รันแบบ frozen ใช้ baseline WebBrain วันที่ 23 พฤษภาคม 2026 ชุดเดียวกับโพสต์ planner ล่าสุด: system prompt ของ Claude Sonnet 4.6 และ schema 41 tool พร้อม system hash `5c4fac1387025050`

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

จากนั้นเรารันระดับ prompt WebBrain Act ปัจจุบันด้วย schema tool ปัจจุบัน:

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

นี่คือการรัน OpenAI structured-tools แบบ native ไม่มีการใช้ chat-template fallback และไม่บันทึก request payload

หมายเหตุเชิงปฏิบัติการหนึ่งข้อ: เราใช้ free tier ของ NVIDIA ชุดเต็มจึงใช้เวลานานและต้องมีการรันต่อหลายรอบ ผมจะไม่ใช้รันนี้เพื่ออ้างสมรรถนะการเสิร์ฟ

ไฟล์ผลลัพธ์ใน repo:

| ชุดทดสอบ | ไดเรกทอรีผลลัพธ์ |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## ผลลัพธ์

ส่วนที่สมบูรณ์ที่สุดของผลลัพธ์คือความน่าเชื่อถือ: ทั้งสี่ชุดที่รวมอยู่รันครบ 100/100 เคส และทุก first tool call ที่ parse ได้ใช้ชื่อ tool ที่ถูกต้องตาม schema ของชุดนั้น

การอ่านเชิงคุณภาพ planner ผสมผสานมากกว่า แถว frozen เป็นการเปรียบเทียบแบบ apple-to-apple ที่สะอาดที่สุดเทียบกับ trace Sonnet เดิม และอยู่ที่ความสอดคล้องชื่อกับ Sonnet 69/100 ซึ่งนับว่าน่าพอใจ แต่ไม่พอที่จะทำให้ GLM-5.2 เป็นจุดยึดใหม่ของ benchmark นี้ ระดับ Full, Mid และ Compact ปัจจุบันล้วนอยู่ในช่วงใกล้เคียงกัน ซึ่งมีประโยชน์เพราะบ่งชี้ว่าผลลัพธ์ไม่ใช่แค่ artifact ของ prompt แบบ frozen

คะแนน exact และ ideal-name ก็ระมัดระวังเช่นกัน GLM-5.2 เลือก browser tool ที่สมเหตุสมผลได้ แต่ไม่ลงรอยกับ first action ตามมาตรฐานของ WebBrain อย่างสม่ำเสมอในเคสแบบ frozen เหล่านี้

## การอ่านผล

มุมมองของผมคือ: GLM-5.2 ยังเป็นโมเดลสำคัญที่ควรรักษาไว้ใน matrix ของ WebBrain แต่ผลลัพธ์นี้ไม่ได้แทนที่ตัวอ้างอิง Sonnet เดิม มันควรแข็งแกร่งกว่า snapshot Sonnet เดิมในแง่ความสามารถโดยรวมของโมเดล; harness นี้แค่ตั้งคำถามที่ต่างออกไปและแคบกว่า

การเปรียบเทียบถัดไปที่ดีกว่าน่าจะไม่ใช่อีกแถว Sonnet เดิมอื่น แต่เป็นชุด frontier ถัดไป: ChatGPT 5.6 Sol, Claude Fable 5 และระบบระดับท็อปใหม่ ๆ เมื่อสามารถรันผ่านชุดทดสอบเดียวกันได้จริง เราอาจรัน GLM-5.2 ใหม่ภายนอก free tier ซึ่งข้อจำกัดเชิงปฏิบัติการสะอาดกว่า

สำหรับตอนนี้ ข้อสรุปแบบอนุรักษ์นิยมคือ:

> GLM-5.2 เป็นผู้สมัคร planner ของ WebBrain ที่จริงจัง แต่ยังไม่เป็นจุดอ้างอิง planner ใหม่ของ WebBrain

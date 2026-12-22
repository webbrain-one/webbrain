---
title: >
  EXL3 คือรูปแบบการควอนไทซ์ที่ดีที่สุดสำหรับ AI ในเครื่อง ณ ตอนนี้ — โดยเฉพาะบน Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (รูปแบบ trellis ตระกูล QTIP ของ turboderp) คือการควอนไทซ์บิตต่ำที่ดีที่สุดสำหรับ AI ในเครื่องบนฮาร์ดแวร์ Blackwell lite ตอนนี้ทำงานเร็วขึ้นราว 3 เท่าผ่าน SparkInfer ซึ่งเป็น fork ของ vLLM — รวมถึงบนจำนวน GPU คี่และ DGX Spark ด้วย
excerpt: >
  EXL3 รักษาคุณภาพต่อบิตได้ดีกว่า GGUF หรือ EXL2 แปลงได้ในต้นทุนต่ำ และ GEMM แบบ trellis ของมันเข้ากับฮาร์ดแวร์ Blackwell sm_120/sm_121 ได้อย่างลงตัว SparkInfer (fork ของ vLLM) รวมมันเข้ามาแบบ native และเราได้ throughput ราว 3 เท่าของ ExLlamaV3 — พร้อมการขนานแบบ tensor/expert ที่สมเหตุสมผลแม้บนจำนวนการ์ดคี่
cardTitle: >
  EXL3 คือสคีมาการควอนไทซ์ที่ดีที่สุดสำหรับ AI ในเครื่อง ณ ตอนนี้
titleTag: >
  EXL3 คือรูปแบบการควอนไทซ์ที่ดีที่สุดสำหรับ AI ในเครื่อง ณ ตอนนี้ — โดยเฉพาะบน Blackwell lite - บล็อก WebBrain
ogTitle: >
  EXL3 คือสคีมาการควอนไทซ์ที่ดีที่สุดสำหรับ AI ในเครื่อง ณ ตอนนี้
ogDescription: >
  การควอนไทซ์แบบ trellis ตระกูล QTIP แบบ native ใน fork vLLM ของ SparkInfer: throughput ราว 3 เท่าของ ExLlamaV3, bpw ทศนิยม, TP บนจำนวนการ์ดคี่, รองรับ DGX Spark รวมถึงโมเดลการ์ด EXL3 ของ turboderp
twitterTitle: >
  EXL3 คือสคีมาการควอนไทซ์ที่ดีที่สุดสำหรับ AI ในเครื่อง ณ ตอนนี้
twitterDescription: >
  SparkInfer + EXL3 = ความเร็วราว 3 เท่าของ ExLlamaV3 บน Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000) ใช้ได้กับจำนวนการ์ดคี่ trellis เหนือกว่าทุกอย่างที่ bpw ต่ำ
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  ช่วงหลายเดือนที่ผ่านมาเรารันโมเดลในเครื่องทุกวิถีทางเท่าที่นึกออก — GGUF, EXL2, NVFP4, ควอนต์ตระกูล IQ — และข้อสรุปเริ่มชัดเจน: EXL3 ของ turboderp คือสคีมาการควอนไทซ์ที่ดีที่สุดสำหรับ AI ในเครื่อง ณ ตอนนี้ และช่องว่างกว้างที่สุดบนฮาร์ดแวร์ Blackwell lite (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000) สิ่งที่เปลี่ยนไปเมื่อไม่นานนี้คือมันไม่ได้ถูกขังอยู่ใน engine เดียวอีกต่อไป: SparkInfer fork ของ vLLM รวมมันเข้ามาแบบ native และเรนเดอร์เช็กพอยต์ EXL3 ด้วย throughput ราว 3 เท่าจากที่เคยได้บน ExLlamaV3
---

## ทำไม EXL3 ถึงชนะทุกอย่างที่บิตเรตต่ำ

EXL3 คือสายพันธุ์ที่ถูกรัดให้กระชับของ **QTIP** จาก Cornell RelaxML ขณะที่ i-quant ของ GGUF และ EXL2 ใช้กลเม็ดการปัดเศษแบบต่อบล็อก EXL3 เข้ารหัสเวกเตอร์น้ำหนักมิติสูงลงใน *โครงสร้าง trellis แบบ tail-biting ที่เหมาะสมที่สุด* โดยใช้ codebook เชิงกระบวนวิธีและ Viterbi kernel แบบฟิวชัน ในทางปฏิบัตินั่นหมายถึงสองเรื่อง:

1. **คุณภาพต่อบิตมากกว่า** ที่ 3–4 bpw EXL3 ยังคงความสอดคล้องของโมเดลในจุดที่ฟอร์แมตเก่าเริ่มพังทลาย ใน repo ของ turboderp มี Llama-3.1-70B-EXL3 ที่ยังสอดคล้องที่ **1.6 bpw** — ถ้าใช้ head ที่ 3 bpw และแคช 4096 token ทั้งโมเดล 70B จะอยู่ใต้ VRAM 16 GB
2. **บิตเรตทศนิยม** `convert.py -b 4.25` — คุณกำหนดบิตเรตที่เติมการ์ดของคุณได้พอดี ไม่ต้องเจอปัญหา "4 บิตขาดไป 2 GB, 5 บิตใส่ไม่พอ" อีก

เศรษฐศาสตร์ของการแปลงก็เป็นส่วนสำคัญของเรื่อง README เปรียบเทียบกับ **AQLM**: การควอนไทซ์โมเดล 70B ด้วย AQLM ใช้เวลา ~720 GPU-hour บน A100 (ราว $850 ในเวลานั้น) EXL3 คำนวณ Hessian ไปพร้อมกันด้วย Viterbi kernel แบบฟิวชัน และทำทั้งการแปลงใน **ขั้นตอนเดียว** — สองสามนาทีสำหรับโมเดลเล็ก สองสามชั่วโมงสำหรับ 70B+ บน RTX 4090 ตัวเดียว นั่นคือเหตุผลที่ฟอร์แมตนี้มีคลังโมเดลที่ควอนไทซ์ไว้ล่วงหน้าจริง ๆ ไม่ใช่แค่ repo โชว์ของสองสามตัว

ต่างจาก EXL2 (ที่เปลี่ยนชื่อ tensor เพื่อให้เข้ากับโลกทรง Llama) EXL3 คงโครงสร้างไฟล์ HF เดิมไว้ ซึ่งเป็นสิ่งที่ทำให้มันถูกหย่อนเข้าไปใน serving engine จริง ๆ ได้พอดี

## SparkInfer: EXL3 หลุดออกจาก sandbox ผู้ใช้เดียวของ ExLlama

ตัว ExLlamaV3 เองได้รับความเร็วเพิ่มมหาศาลในปีนี้ — kernel ของ v1.0.0 เพิ่ม throughput ราวเท่าตัว (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s) เมื่อใช้การรองรับ draft ของ DFlash มันแตะ 140+ tok/s บน RTX PRO 6000 ตัวเดียวในเทรซแบบ agent/coding

แต่ ExLlama เป็นไลบรารีแบบ single-process — การทำงานพร้อมกันแย่ และงอแงกับการ serve นั่นคือเหตุผลที่การรวมกับ SparkInfer มีความสำคัญ **SparkInfer คือ fork ของ vLLM แบบ native สำหรับ Blackwell** (จากกลุ่ม Local Inference Lab / Bittensor) พร้อมชุด CUDA kernel ของตัวเอง ("B12X") มันเล็งเป้าหมายที่ตระกูล Blackwell ระดับ consumer/edge โดยเฉพาะ — `sm_120` (RTX ซีรีส์ 50) และ `sm_121` (DGX Spark) — และระบุชัดว่า*ไม่ใช่* datacenter และ backend EXL3 Trellis ของมัน ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) โหลดเช็กพอยต์ EXL3 แบบ native — รวมถึง payload MoE แบบ rank-sliced ของ GLM/DeepSeek — โดย**ไม่ต้อง repack หรือ requantize** เพียงรันด้วย `--quantization exl3`

ผลลัพธ์จากเครื่องของเรา (4x RTX PRO 6000, TP4, CUDA 13.2, speculative decoding แบบ MTP):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 ที่ 3.0–3.5 bpw</strong> — ~48.9 tok/s single stream ในการรวมครั้งแรก ๆ, <strong>121 tok/s single stream เมื่อใช้ MTP3</strong> ใน SparkInfer เวอร์ชันปัจจุบัน, 297 tok/s ที่ C4, 436 tok/s รวมที่ C8</li>
        <li>prefill 8K: ~3,200–3,700 tok/s</li>
        <li>คอนเทกซ์ 251K token พร้อม KV แบบ fp8/NVFP4 บนสี่การ์ด โดย KV ยังเล็กกว่าบิลด์ GGUF ของโมเดลเดียวกันมาก</li>
</ul>
</div>

นั่นคือราว **3 เท่า** ของ throughput ต่อเนื่องที่เราได้จากเช็กพอยต์ EXL3 เดียวกันบน ExLlamaV3 ชัยชนะมาจากตัว kernel แบบ native ของ Blackwell เอง — SparkInfer อ้างว่า decode เร็วกว่า llama.cpp +86% บน RTX 5090 (512 tok/s ที่คอนเทกซ์ 128 บน Qwen3.6-35B-A3B) — บวกกับการ batching ระดับ vLLM บนฟอร์แมตที่เคยได้แค่ single stream

## Blackwell lite คือบ้านตามธรรมชาติของ EXL3

"Blackwell lite" คือตระกูล sm_120/sm_121 — จีพียูที่ตั้งบนโต๊ะของคุณ ไม่ใช่ในแร็ค:

- **RTX 5090** (32 GB) — ราชันย์แห่ง decode ที่คอนเทกซ์ 128; SparkInfer วัดได้ 512 tok/s บนตัวนี้
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — เวิร์กสเตชัน 40/96 GB; PRO 6000 คือจุดลงตัวสำหรับโมเดลระดับ DGX ที่บ้านโดยไม่ต้องทนเสียงดังของ DGX
- **DGX Spark (GB10)** — unified memory 128 GB, sm_121 EXL3 คือสิ่งที่ทำให้โมเดล MoE ระดับ DeepSeek ใส่ลงไปในเครื่องเดียวได้จริง: บิลด์ EXL3 ของ DeepSeek V4 Flash ขับเคลื่อน MoE 284B ที่อยู่ประจำการเต็มรูปแบบที่คอนเทกซ์ 262K token บน Spark *ตัวเดียว* (~38–49 tok/s, prefill ~1,055 tok/s)

จีพียู datacenter ตัวแรงแทบไม่มีความหมายตรงนี้ — นี่คือเครื่องที่คุณภาพต่อบิตแสดงออกมาเป็น "ใส่ได้ vs ใส่ไม่ได้" อย่างชัดเจนที่สุด

## จำนวนการ์ดคี่ใช้งานได้ในที่สุด

Tensor parallel ของ vLLM แบบสแตนดาร์ดต้องการให้จำนวน head ของโมเดลหารลงตัวด้วยจำนวนจีพียู และ `--tensor-parallel-size 3` ไม่ถูกรองรับในหลายโมเดล การแบ่งแบบ tensor- และ expert-parallel ยืดหยุ่นของ ExLlamaV3 จัดการกับ setup จำนวนคี่ได้ตั้งแต่แรก (การจัดวางต่อเลเยอร์ ต่อ expert พร้อมขีดจำกัดการขนานต่อเลเยอร์) และ SparkInfer สืบทอดความยืดหยุ่นนั้นมาพร้อม scheduler ของ vLLM อยู่ด้านบน

เครื่อง 3-GPU ของเรา (5090 + PRO 4000 สองตัว — ใช่ ของจริง) ทำงานลื่นไหล มี log สาธารณะของ **GLM-5.2 (753B) ที่ serve แบบ TP=3 บน DGX Spark สามเครื่อง** ที่ decode 15–16 tok/s พร้อมคอนเทกซ์ 215K — ขนาดโมเดลที่เกินเอื้อมอย่างสิ้นเชิงบนคอนฟิกจำนวนคู่ใด ๆ ที่คุณจ่ายไหว ขนาดการ์ดผสมกันก็ได้เช่นกัน เพราะเช็กพอยต์แบบ rank-sliced ของ EXL3 ไม่สนใจว่า VRAM จะเท่ากันไหม; สิ่งที่คุณขนานคือ expert และ channel ไม่ใช่ memory pool

## โมเดลการ์ดของ turboderp คุ้มค่าคลิก

[บัญชี Hugging Face](https://huggingface.co/turboderp) ของ turboderp ตอนนี้โฮสต์ **148 โมเดล** พร้อม [คอลเลกชันโมเดล EXL3](https://hf.co/collections/turboderp/exl3-models) ที่ดูแลอย่างต่อเนื่อง การ์ดที่นั่นดีอย่างผิดปกติ: แต่ละใบมีเอกสารเรื่องตัวแปร bpw ตัวเลือก KV-cache และว่า runtime ไหนเป็นคนทดสอบจริง ตัวเด่น ๆ ตอนนี้:

| โมเดล | ทำไมน่าสนใจ |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | ม้างานของชุมชน (~574 ดาวน์โหลด) ที่ 4.15 bpw มันถูกเร่งด้วย speculative decoding ของ DFlash — 177+ tok/s บนเทรซ coding, PRO 6000 ตัวเดียว |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 experts ที่ ~3 bpw ใส่ลง DGX Spark ได้ และการ์ดมีโปรไฟล์สำหรับ Spark มาให้ |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | โมเดลคิดเล็กที่ทำมาอย่างถูกทาง — ตัวที่เราใช้บนเส้นทาง local ของ WebBrain สำหรับงาน agent ราคาถูก |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | โมเดลพี่น้องของตัวข้างบน จุได้มากกว่าต่อ VRAM |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | MoE แบบเปิดของ OpenAI, ~3 bpw; 120B ในช่วง GB หลักสิบ |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | คลาสน้ำหนักเดียวกัน แต่แลกเปลี่ยนคนละแบบ; ดีสำหรับแร็ค 3×24GB |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / ตัวแปร assistant | ใหม่เอี่ยม (อายุไม่กี่ชั่วโมง) — โมเดลสร้างสรรค์ 30B ใน EXL3 แบบ native |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | เฉพาะทางสาย coder; คุณภาพ coding ต่อ GB ที่ ~2.5–3 bpw ยอดเยี่ยม |

## วิธีรันจริง ๆ

- **ผู้ใช้เดียว, หนึ่งจีพียู:** ใช้ ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) ต่อไป — ติดตั้ง ชี้ไปที่โฟลเดอร์โมเดล จบ
- **Serving / หลายผู้ใช้ / หลายจีพียู:** ใช้ fork vLLM ของ SparkInfer คาดว่าจะต้อง build จากซอร์ส (CUDA 13.x สำหรับ Blackwell) แล้วใส่ `--quantization exl3`, ตั้ง `--tensor-parallel-size` ตามจำนวนการ์ด (คี่ได้), เพิ่ม `--kv-cache-dtype fp8` บนเวิร์กสเตชัน หรือ NVFP4 บน GB10
- **DGX Spark:** ทำตามสูตรที่ปักหมุดไว้ (เช่น [สูตร DeepSeek V4 Flash + SparkInfer](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — เส้นทาง attention ของ sm_121 และการโหลด EXL3 เดินสายมาให้แล้ว และการตั้งค่า KV-cache สำคัญกว่าบน x86

## สรุป

GGUF ยังเป็นค่าเริ่มต้นที่ปลอดภัยถ้าคุณต้องการพอร์ตาบิลิตี้บน CPU/Apple/AMD และ NVFP4 ก็มีที่ทางของมันบน Blackwell ระดับ datacenter แต่ถ้าคุณเป็นเจ้าของเครื่อง การ์ดเป็น NVIDIA และคุณแคร์เรื่อง **คุณภาพต่อบิตต่อดอลลาร์** แล้ว EXL3 คือฟอร์แมต และ Blackwell lite + SparkInfer คือสแตก ณ ตอนนี้ ~3 เท่าของ ExLlamaV3 บนไฟล์เดียวกัน, การทำงานพร้อมกันแบบ serving จริง ๆ, จำนวนการ์ดคี่ต้อนรับได้, และคลังโมเดลที่แปลงไว้แล้วจากเจ้าของฟอร์แมตโดยตรง นี่คือชุด AI ในเครื่องที่ดีที่สุดที่ผมรู้จักในวันนี้

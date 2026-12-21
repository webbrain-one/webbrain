---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: โมเดล 27B เพียงหนึ่งเดียวสำหรับ Vision ในเครื่อง, Tool Calling และการตัดสินใจแบบมีชนิด
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  เราปล่อย Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0): โมเดล 27B แบบรวมที่ผสาน vision แบบ multimodal, tool calling, การตัดสินใจแบบมีชนิด pplx-decider, MTP และ Heretic ARA abliteration สำหรับการ infer แบบในเครื่องบน GPU เดียว
excerpt: >
  แทนที่จะต้องดูแลโมเดล vision, โมเดลการตัดสินใจ และโมเดลไม่เซ็นเซอร์ที่แยกกันบนฮาร์ดแวร์ในเครื่อง Qwen3.8-27B-Perplexing-Pegasus-Heretic รวบรวมทั้งหมดไว้ในการเดียวเป็น checkpoint 27B ที่พอดีกับ GPU 16GB หรือ 24GB
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: โมเดลเอเจนต์ในเครื่องแบบรวม - บล็อก WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: โมเดลเอเจนต์ในเครื่องแบบรวมด้าน Vision + การตัดสินใจ
ogDescription: >
  การเผยแพร่แบบ Apache-2.0 ในรูปแบบ GGUF, AutoRound INT4, NVFP4/FP8 และ BF16 มาพร้อม vision แบบ multimodal, tool calling, การอ่านค่า pplx-decider, MTP และโปรบการปฏิเสธ 0/8 พร้อมความสอดคล้องของการตัดสินใจแบบมีชนิด 100%
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: โมเดล 27B เดียวสำหรับเอเจนต์เบราว์เซอร์ในเครื่อง
twitterDescription: >
  vision แบบ multimodal, thinking, tool calling, การตัดสินใจแบบมีชนิด pplx-decider, MTP และ Heretic ARA abliteration ใน checkpoint 27B เดียวสำหรับ GPU 16GB–24GB, Intel Arc XPU และ Blackwell
keywords:
  - Qwen3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen3.8-27B
  - pplx-decider
  - Heretic ARA
  - Multi-Token Prediction
  - local LLM
  - browser agent
  - WebBrain
  - GGUF
  - AutoRound INT4
  - NVFP4
  - vLLM
  - llama.cpp
  - Intel Arc Pro B70
  - NVIDIA Blackwell
tags:
  - Qwen 3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen 3.8 27B
  - Heretic ARA
  - Multi-Token Prediction
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

การรันเอเจนต์เบราว์เซอร์อัตโนมัติในเครื่องง่ายขึ้นมากแล้ว

เมื่อเราสร้างและทดสอบ WebBrain บน LLM ในเครื่อง ประสิทธิภาพสูงสุดของเอเจนต์มักมาจากการจับคู่โมเดลแยกกันสองถึงสามโมเดลแบบขนาน:

- **LLM ที่รองรับ vision** สำหรับมองเห็นและให้เหตุผลเกี่ยวกับ UI และสถานะของเบราว์เซอร์
- **โมเดลตัดสินใจเร็วแบบ Jev / แบบมีชนิด** สำหรับ routing และ scoring แบบมีโครงสร้าง
- **alignment แบบไม่เซ็นเซอร์ (abliterated)** เพื่อให้เวิร์กโฟลว์เอเจนต์ในโลกจริงไม่ติดขัดจากการปฏิเสธแบบ false-positive

บนฮาร์ดแวร์ในเครื่อง การดูแลโมเดล 20B+ หลายโมเดลพร้อมกันส่งผลรุนแรงมากต่อ VRAM และ latency

เราจึงสร้างและเผยแพร่ชุดโมเดลแบบรวมหนึ่งชุดที่เข้ามาแทน stack หลายโมเดลบน GPU ผู้บริโภคตัวเดียว: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**

## สิ่งที่บรรจุอยู่ใน checkpoint 27B เดียว

- **Vision + Chat + Thinking (`<think>`) + Tool Calling แบบ multimodal:** สร้างบน **Qwen3.8-27B** รองรับการทำความเข้าใจภาพหน้าจอ, reasoning trace และการเรียก tool แบบ native ในโมเดลเดียว
- **การอ่านค่าการตัดสินใจแบบมีชนิด Perplexity `pplx-decider`:** คงหัว `decision/` ไว้เคียงข้าง `lm_head` ที่สมบูรณ์ สำหรับ routing และ scoring แบบมีโครงสร้าง
- **Heretic ARA abliteration:** ทำได้ **0/8 โปรบการปฏิเสธจาก benchmark** พร้อมคง **ความสอดคล้องของการตัดสินใจแบบมีชนิด 100% (30/30)** เทียบกับโมเดล Pegasus ดั้งเดิม
- **Multi-Token Prediction (MTP):** tensor `mtp.*` ทั้ง 15 ตัวถูกคงไว้ โดย `blk.64` ถูกเก็บไว้ที่ `Q8_0` ใน GGUF แบบ IQ/3-bit
- **พอดีกับ GPU เดียวในเครื่อง:** รันได้บน **VRAM 16GB** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) หรือ **VRAM 24GB** (`Q4_K_M` + `mmproj`)

## รีโพ Hugging Face พร้อมใช้งานตามฮาร์ดแวร์สี่รีโพ (Apache-2.0)

เราเผยแพร่การเปิดเผยซอร์สโค้ตเต็มรูปแบบภายใต้ **Apache-2.0** ในรีโพ Hugging Face สี่รีโพภายใต้ WebBrain:

| รูปแบบ / เป้าหมาย | Runtime & ฮาร์ดแวร์ | รีโพซิทอรี |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (GPU 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU & NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` พร้อม MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **น้ำหนัก BF16 พื้นฐาน** | อ้างอิงความละเอียดเต็มและ quantization ต่อท้าย | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## คำขอบคุณ

ขอขอบคุณทีม **Alibaba Qwen**, **Perplexity** และ **AveLabs (AvecdrA)** บน Hugging Face สำหรับโมเดลรากฐานที่งานนี้ต่อยอดขึ้นมา

หากคุณกำลังสร้างเวิร์กโฟลว์ WebBrain หรือ stack เอเจนต์ vision + การตัดสินใจในเครื่องแบบใดก็ตาม ลองใช้งานดูแล้วบอกเราว่าคุณรันบนฮาร์ดแวร์อะไร

แท็ก: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell

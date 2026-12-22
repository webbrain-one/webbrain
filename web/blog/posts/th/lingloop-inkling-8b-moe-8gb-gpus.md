---
title: >
  LingLoop: MoE 8B ที่ได้แรงบันดาลใจจาก Inkling ซึ่งชนะโมเดล ternary 27B ในการเรียกใช้ tool
slug: lingloop-inkling-8b-moe-8gb-gpus
sortOrder: 100
date: 2026-12-03
readTime: 7 min read
description: >
  เรา loop เลเยอร์ core ของ Ling-3.0-tiny แบบเดียวกับที่ Thinking Machines loop Inkling 2 Mini, ฝึก adapter 12.63M พารามิเตอร์โดยแช่แข็ง basis ไว้ และได้ WebBrain-LingLoop-8B-A1.3B ในการรันแบบ quantized ที่เทียบกันของเรา build Q4_K_M ขนาด 5.62 GB ทำได้ 59.38% บนค่าเฉลี่ย BFCL จากตัวอย่างของเรา เทียบกับ 57.50% ของ Bonsai 2.5 27B แบบ ternary ขนาด 5.99 GB
excerpt: >
  LingLoop ใช้ basis MoE hybrid 8B ที่แช่แข็ง แล้วรัน 16 เลเยอร์ core ของมันสองครั้งผ่าน adapter ข้าม-pass ขนาดเล็กที่ฝึกมา ผลลัพธ์ได้ 61.25% บนค่าเฉลี่ย tool calling BFCL จากตัวอย่างของเรา — สูงกว่า basis 10.63 คะแนน — และในการรันแบบ quantized ที่เทียบกัน build Q4_K_M ขนาด 5.62 GB ชนะ Bonsai 2.5 27B แบบ ternary ขนาด 5.99 GB (59.38% vs 57.50%)
titleTag: >
  LingLoop: MoE 8B ที่ได้แรงบันดาลใจจาก Inkling ซึ่งชนะโมเดล ternary 27B ในการเรียกใช้ tool - บล็อก WebBrain
ogTitle: >
  LingLoop: MoE 8B ที่ได้แรงบันดาลใจจาก Inkling สำหรับ GPU 8 GB
ogDescription: >
  ความลึกแบบ loop บน basis MoE 8B ที่แช่แข็ง: +10.63 คะแนนเหนือ basis บน BFCL จากตัวอย่าง และการรัน Q4_K_M ที่เทียบกันซึ่งชนะ Bonsai 2.5 27B แบบ ternary ขนาด 5.99 GB
twitterTitle: >
  LingLoop: MoE 8B แบบ loop, active 1.3B, พอดีกับ 8 GB
twitterDescription: >
  basis แช่แข็ง + adapter loop 12.63M พารามิเตอร์ 61.25% บน BFCL จากตัวอย่าง; ชนะ Bonsai 2.5 27B แบบ ternary ในการรัน Q4_K_M ที่เทียบกัน
keywords:
  - LingLoop
  - WebBrain
  - Inkling
  - looped transformer
  - mixture of experts
  - MoE
  - tool calling
  - BFCL
  - llama.cpp
  - 8 GB GPU
  - local LLM
  - Bonsai
tags:
  - LingLoop
  - Inkling
  - Bonsai
html: true
lede: >
  เราเอา [`inclusionAI/Ling-3.0-tiny`](https://huggingface.co/inclusionAI/Ling-3.0-tiny) มาทำให้ 16 เลเยอร์ core ของมันรันสองครั้งแบบเดียวกับที่ [Inkling 2 Mini](/blog/thinking-machines-inkling-openrouter-planner-benchmark) loop เลเยอร์ตรงกลางของมัน แล้วฝึก **adapter 12.63M พารามิเตอร์** โดยแช่แข็งน้ำหนักของ basis ไว้ ผลลัพธ์คือ [WebBrain-LingLoop-8B-A1.3B](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B): พารามิเตอร์รวมราว 8B, active 1.3B ต่อ token, ประมาณ 5.3 GB เมื่อ quantize, และ **59.38% บนค่าเฉลี่ย tool calling BFCL จากตัวอย่างของเราในการรันแบบ quantized ที่เทียบกัน** — นำหน้า Bonsai 2.5 27B แบบ ternary ขนาด 5.99 GB ที่ 57.50% เราโพสต์รายละเอียดทั้งหมดไว้ที่ [r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/)
---

## LingLoop คืออะไร

LingLoop เป็นโมเดล looped-depth ตัวแรกของเรา ไอเดียมาจาก Inkling 2 Mini ของ Thinking Machines ซึ่งเป็น looped transformer ที่ 12 เลเยอร์ตรงกลางทำงานสามครั้งต่อ forward pass ซึ่งเราเคย benchmark ไว้บน harness planner OpenRouter ของเรา Inkling 2 Mini มีขนาดใหญ่ — รวม 26.4B, active 5.4B, ประมาณ 20 GB ใน mixed precision — จึงไม่พอดีกับคลาส GPU 8 GB ที่ WebBrain ตั้งเป้าไว้

LingLoop นำไอเดียเชิงโครงสร้างเดียวกันมาใช้กับ basis ขนาดเล็กที่เปิดอยู่แล้ว: Ling-3.0-tiny โมเดล hybrid mixture-of-experts 24 เลเยอร์ที่มี 128 experts (8 active ต่อ token) น้ำหนักของ basis ถูกแช่แข็งไว้ เราฝึกเพียง adapter ข้าม-pass ขนาดเล็กที่ทำให้ pass ครั้งที่สองของเลเยอร์ที่ loop อ่าน state จาก pass แรกได้ พารามิเตอร์ที่ฝึกได้ราว 12.63M คือสิ่งที่ทำงานนี้

ตัวเลือกการออกแบบนั้นคือหัวใจทั้งหมดของเรื่อง Looped depth มักถูกนำเสนอเป็นการเปลี่ยนสถาปัตยกรรม — คุณต้อง train ใหม่หรือ implement ใหม่ แต่ที่นี่มันเป็นส่วนเสริม: checkpoint ของ basis ไม่เปลี่ยน, adapter มีขนาดเล็ก, และ pass ครั้งที่สองรันผ่าน virtual layers ที่แยกจากกันแทน physical layers ดังนั้น pass แรกจะตรงกับ pass แรกของโมเดลเดิมแบบ bit-for-bit

## วิธีทำงานของ loop

24 เลเยอร์ของ Ling-3.0-tiny จัดเป็นหกบล็อก `[3 KDA + 1 MLA]` — attention layer KDA สามตัวบวก MLA layer หนึ่งตัวต่อบล็อก การจัดวางของ LingLoop คือ:

- **Prelude, เลเยอร์ 0..3:** รันหนึ่งครั้ง
- **Core, เลเยอร์ 4..19:** รันสองครั้ง
- **Coda, เลเยอร์ 20..23:** รันหนึ่งครั้ง

Pass 0 ใช้ physical slots `4..19` Pass 1 รัน logical layers 16 ตัวเดิมอีกครั้ง แต่ผ่าน **virtual slots ที่แยกจากกัน `24..39`** — ชุดน้ำหนักแยกสำหรับ recurrent state ทำให้ pass ครั้งที่สองเขียนทับ pass แรกไม่ได้

ระหว่างสอง pass จะแลกเปลี่ยน state ผ่าน adapter ที่ฝึกแล้ว:

```
h' = h - tanh(W_f · r(h, m)) * h + tanh(W_g · r(h, m)) * m
```

พารามิเตอร์ 12.63M ที่เพิ่มเข้ามาคือ depth-attention readers และ zero-init gates แบบ rank-64 ในการแลกเปลี่ยนนั้น Zero-init หมายความว่าตอนเริ่มฝึก adapter จะใกล้เคียงกับ identity pass ซึ่งช่วยคงพฤติกรรมของ basis ที่แช่แข็งไว้ ขณะที่ loop เรียนรู้ที่จะใช้ประโยชน์จากการ traversed ครั้งที่สอง

โมเดลยังคงเป็นเครื่อง 8B พารามิเตอร์ที่มีราว 1.3B active ต่อ token การรัน 2x ผ่านเลเยอร์ core ใช้ compute ไม่ใช่ capacity — ซึ่งเป็นการแลกเปลี่ยนพอดีที่ build แบบ quantized ขนาด 5.3 GB จะจ่ายไหวบน GPU 8 GB

เราลองไอเดียเดียวกันกับ basis ที่ใหญ่กว่าก่อน: [WebBrain-RingLoop-16B-A1.4B](https://huggingface.co/webbrain-one/WebBrain-RingLoop-16B-A1.4B-GGUF) loop เลเยอร์ 5..14 ของ Ring-mini-2.0 โดยเพิ่มพารามิเตอร์ 10.5M LingLoop คือน้องที่เล็กกว่า นำไปใช้กับ basis KDA/MLA แบบ hybrid:

| | RingLoop-16B-A1.4B | LingLoop-8B-A1.3B |
| --- | --- | --- |
| Basis | Ring-mini-2.0 | Ling-3.0-tiny |
| รวม / active | 16.4B / 1.4B | ~8B / 1.3B |
| Physical layers | 20 | 24 |
| เลเยอร์ที่ loop | `5..14` | `4..19` |
| จำนวน pass | 2 | 2 |
| Virtual slots | `20..29` | `24..39` |
| พารามิเตอร์ที่เพิ่ม | 10.5M | 12.63M |
| สถาปัตยกรรม GGUF | `bailingmoe2_loop` | `bailingmoe3_loop` |

## การเรียกใช้ tool: +10.63 คะแนนเหนือ basis

benchmark คือการประเมิน tool calling แบบ BFCL บนตัวอย่างของเรา: 80 เคส single-turn แบบ Python AST และ 20 เคส multi-turn แบบ simulator โมเดลทั้งหกด้านล่างรันเคสเดียวกัน เราประเมิน LingLoop จาก checkpoint แบบ safetensors, Inkling-2-Mini เป็น GGUF IQ4_NL และ baselines อื่นเป็น GGUF Q4_K_M โดยค่าเฉลี่ยให้น้ำหนักทั้งสอง suite เท่ากัน

| โมเดล | ค่าเฉลี่ย BFCL สอง suite |
| --- | --: |
| Qwen3.8-27B | 67.50% |
| **WebBrain-LingLoop-8B-A1.3B** | **61.25%** |
| Qwen3.6-35B-A3B | 53.13% |
| Ling-3.0-tiny | 50.63% |
| Inkling-2-Mini | 40.63% |
| SenseNova-Loop-9B | 11.88% |

โมเดลที่ loop ชนะ MoE Qwen3.6 ที่มี 35B active และ Inkling 2 Mini อย่างขาดลอย และตามหลัง Qwen3.8 แบบ dense 27B เพียง 6.25 คะแนน ทั้งที่มีพารามิเตอร์ active ต่อ token ราวหนึ่งในสาม

การแยกคะแนนคือส่วนที่น่าสนใจ เมื่อเทียบกับ basis Ling-3.0-tiny:

- Single-turn: **73/80 → 74/80** — basis เข้าใกล้เพดานของมันอยู่แล้วใน tool call แบบครั้งเดียว loop จึงแทบไม่ได้อะไรเพิ่มตรงนั้น
- Multi-turn: **2/20 → 6/20** — loop เพิ่มอัตราการทำให้สำเร็จแบบหลายรอบขึ้นสามเท่า

pattern นั้นคือเหตุผลสนับสนุน looped depth ในบริบทของ agent: tool call ครั้งเดียวเป็นโจทย์ที่โมเดล MoE ขนาดเล็กแก้ได้แล้ว แต่การใช้ tool แบบหลายรอบคือจุดที่โมเดลคลาส 8 GB พังทลาย และการรัน pass ที่สองผ่านเลเยอร์ core เป็นวิธีราคาถูกในการให้โมเดลมีโอกาสครั้งที่สองที่จะรักษาเส้นเรื่องของบทสนทนากับ tool แบบหลายขั้นตอน

## การรัน 8 GB ที่เทียบกัน: LingLoop Q4_K_M กับ Bonsai 2.5 27B

สำหรับการเรียกใช้ tool ที่ขนาดน้ำหนักนี้ เรานำ LingLoop ไปเทียบกับตัวเลือก ternary quantized ที่ดีที่สุดในปัจจุบัน: [Ternary Bonsai 2.5 27B PTQ1_0](https://huggingface.co/prism-ml/Ternary-Bonsai-2.5-27B-GGUF) ซึ่งเราเคยเขียนถึงตอนที่มัน open-source GGUF ทั้งสอง build รันเคสเดียวกันโดย prompt, token cap และการให้คะแนนตรงกัน ขนาดไฟล์เป็น GB แบบทศนิยม

| benchmark ที่เทียบกัน | LingLoop Q4_K_M (5.62 GB) | Bonsai PTQ1_0 (5.99 GB) |
| --- | --: | --: |
| BFCL single-turn | **75/80 (93.75%)** | 72/80 (90.00%) |
| BFCL multi-turn | 5/20 (25.00%) | 5/20 (25.00%) |
| IFEval strict | **77/120 (64.17%)** | 73/120 (60.83%) |

LingLoop เอาชนะใน margin ของ single-turn และ IFEval และเสมอกันใน multi-turn บนค่าเฉลี่ยจากตัวอย่างของเรา: **59.38% vs 57.50%** — โมเดล 8B ที่มีพารามิเตอร์ active 1.3B ทำคะแนนสูงกว่าโมเดล ternary 27B ที่มีขนาดใหญ่กว่า 0.37 GB ใน workload การเรียกใช้ tool ที่ browser agent เป็นหรือตายด้วยมัน

ข้อควรระวังสองข้ออย่างตรงไปตรงมา multi-turn ยังอยู่ที่ 25% สำหรับทั้งสองโมเดล ซึ่งต่ำในเชิงสัมบูรณ์ loop เพิ่มมันเป็นสองเท่าสำหรับ LingLoop เมื่อเทียบกับ basis แต่โมเดลทั้งคลาสยังไม่เก่งกับการสนทนากับ tool แบบต่อเนื่อง และทั้งสองตัวเลขมาจาก subset ที่เราสุ่มตัวอย่าง ไม่ใช่ suite BFCL เต็ม

## สิ่งที่ไม่ใช่ LingLoop

ขอบเขตบางประการที่ควรบอกตั้งแต่ต้น เพราะเราระบุไว้ใน model card ด้วย:

- **ข้อความเท่านั้น** LingLoop เป็นโมเดลข้อความ ถ้าคุณต้องการโมเดล local ที่ดูหน้าเว็บได้ด้วย นั่นคืออีกโพสต์หนึ่ง
- **ต้องใช้ build llama.cpp เฉพาะ** สถาปัตยกรรม GGUF คือ `bailingmoe3_loop` ซึ่งยังไม่มีใน llama.cpp มาตรฐาน ใช้ build ที่รองรับตระกูล `bailingmoe_loop` — การตรวจสอบของเราทำให้ `test-llama-archs -a loop` ผ่านสีเขียวบน `bailingmoe2_loop`, `bailingmoe3_loop` และ `inkling2_loop`
- **build แบบ quantized ยังเป็นการทดลอง** checkpoint BF16 และแบบ quantized ทำซ้ำโมเดล single-pass ได้ใกล้เคียง — PPL บน prompt เทียบเท่า 58 token คือ 4.326 (Python), 4.424 (GGUF BF16), 4.300 (Q6_K), 4.290 (Q4_K_M) — แต่ขอแนะนำให้มีการประเมินอิสระก่อนนำไปสร้างเส้นทาง production

แต่จุดขายหลักคือการพอดีกับ 8 GB: build Q4_K_M รันบน GPU เดียว 8 GB ด้วยการ offload เต็มรูปแบบ

## เริ่มต้นใช้งาน

ดาวน์โหลด (ขนาดเป็น GB ทศนิยม จาก [หน้าโมเดล](https://huggingface.co/webbrain-one/WebBrain-LingLoop-8B-A1.3B)):

| ไฟล์ | ประเภท | ขนาด |
| --- | --- | --: |
| `WebBrain-LingLoop-8B-A1.3B.gguf` | BF16 | ~15.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q6_K.gguf` | Q6_K | ~6.9 GB |
| `WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf` | Q4_K_M | ~5.3 GB |

เริ่มต้นอย่างรวดเร็วด้วย build llama.cpp ที่รองรับ `bailingmoe3_loop`:

```bash
./llama-completion --no-conversation \
  -m WebBrain-LingLoop-8B-A1.3B-Q4_K_M.gguf \
  -p "Question: What is 17 times 23? Answer:" \
  -n 32 --temp 0 -ngl 99 --device CUDA0
```

เส้นทาง completion นั้นคือสิ่งที่ให้คำตอบจากการตรวจสอบของเรา (`391` สำหรับ 17 × 23) ใช้ `--single-turn` แทน `--no-conversation` เพื่อใช้ chat template ของ Ling basis; บนเส้นทาง chat โมเดลอาจพิมพ์ chain-of-thought สั้น ๆ ก่อนคำตอบสุดท้าย

## การอภิปรายในชุมชน และสิ่งที่เราจับตา

[เธรด r/LocalLLaMA](https://www.reddit.com/r/LocalLLaMA/comments/1ybm0lc/lingloop_an_inklinginspired_8b_moe_for_8_gb_gpus/) คือที่ที่รายละเอียดและคำถามอยู่ สองสิ่งที่เราจับตาอย่างใกล้ชิดที่สุด:

1. **การ upstream สถาปัตยกรรม loop** `bailingmoe3_loop` ทำงานได้ใน build llama.cpp ของเรา แต่โมเดลยังใช้งานได้ง่ายไม่ได้จนกว่าสถาปัตยกรรม MoE แบบ loop จะเข้าสู่ build มาตรฐานหรือ build ที่ใช้กันอย่างแพร่หลาย ทุก build ใน ecosystem ที่รองรับมันทำให้การเปิดตัวเป็นจริงสำหรับคนมากขึ้น
2. **multi-turn คือ frontier ตัวจริง** 25% multi-turn บนการรัน 8 GB ที่เทียบกันเป็นตัวเลขดีที่สุดที่เราทำได้ในระดับขนาดนี้ แต่มันยังแย่ในเชิงสัมบูรณ์ loop เพิ่มมันเป็นสามเท่าจาก basis ซึ่งบอกว่าทิศทางถูกต้อง ขนาดของช่องว่างที่เหลือบอกว่างานในการฝึก agent บนโมเดลขนาดเล็กยังเหลืออีกมาก

และถ้าเรื่องราว 8 GB ยังยืนอยู่ สิ่งที่ต่อยอดอย่างชัดเจนคือ RingLoop ที่ 16B สำหรับคลาส 12–16 GB — loop เดิม basis ใหญ่กว่า และมีบน Hugging Face อยู่แล้ว

## สรุป

LingLoop คือการเดิมพันเล็ก ๆ กับไอเดียใหญ่: ว่า looped depth เป็นอัปเกรดแบบ additive ที่ราคาถูกสำหรับ basis MoE ขนาดเล็กที่เปิดกว้าง มากกว่าการเขียนสถาปัตยกรรมใหม่ทั้งหมด โมเดล 8B ที่แช่แข็งบวกพารามิเตอร์ที่ฝึกได้ 12.63M ทำคะแนน BFCL จากตัวอย่างเพิ่มขึ้น 10.63 คะแนนเหนือ basis, ชนะ MoE ที่มี 35B active และโมเดล ternary 27B ในการรันแบบ quantized ที่เทียบกัน และพอดีกับ GPU เดียว 8 GB

มันเป็นข้อความล้วน ต้องใช้ build llama.cpp เฉพาะ และคะแนน multi-turn ต่ำในเชิงสัมบูรณ์ แต่ที่ 5.3 GB ตอนนี้มันเป็นโมเดล tool calling ที่แข็งแรงที่สุดที่เราสามารถชี้ให้ WebBrain บน GPU เล็กใช้ได้ — และมันเป็นของเรา เราจึงพัฒนาต่อได้

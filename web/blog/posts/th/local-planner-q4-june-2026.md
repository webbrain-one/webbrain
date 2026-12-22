---
title: >
  DiffusionGemma ทำค่ากลาง 0.35 วินาที ในการทดสอบ local planner bench ของ WebBrain
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code และ VibeThinker-3B ใน harness first-tool-call ของ browser agent ที่ถูก freeze ไว้ของ WebBrain
excerpt: >
  Gemma 4 12B Coder, North Mini Code และ DiffusionGemma ล้วนรันจบ bench tool-call แบบ legacy ที่ถูก freeze ไว้ ผ่านเส้นทาง serving ที่ต่างกัน DiffusionGemma คือความประหลาดใจด้านความเร็วเมื่อรันด้วย vLLM และยังผ่าน vision probe ด้วย แต่การสร้างแบบ diffusion ของมันยังต้องทำงานด้านความเชื่อถือได้ที่เฉพาะกับ WebBrain อีกมาก VibeThinker ยืนยันคำเตือนใน model card ของตัวเอง: มันไม่ใช่โมเดล tool-calling สำหรับ browser agent
titleTag: >
  DiffusionGemma ทำค่ากลาง 0.35 วินาที ในการทดสอบ local planner bench ของ WebBrain - บล็อก WebBrain
ogTitle: >
  DiffusionGemma ทำค่ากลาง 0.35 วินาที ในการทดสอบ local planner bench ของ WebBrain
ogDescription: >
  Gemma 4 12B Coder, North Mini Code และ DiffusionGemma รันจบ local planner run ที่ถูก freeze ไว้ของ WebBrain; DiffusionGemma เร็วแต่ยังเชื่อถือได้ไม่พอสำหรับ WebBrain และ VibeThinker ไม่ใช่โมเดล agent แบบ tool-calling
twitterTitle: >
  DiffusionGemma ทำค่ากลาง 0.35 วินาที ในการทดสอบ local planner bench ของ WebBrain
twitterDescription: >
  การทดสอบ serving แบบโลคอลเชิงปฏิบัติกับ candidate planner ของ browser agent ใหม่ 4 ตัวสำหรับ WebBrain
keywords:
  - WebBrain
  - local LLM
  - browser agent
  - tool calling
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
  - llama.cpp
  - vLLM
tags:
  - Gemma 4 12B Coder
  - North-Mini-Code
  - DiffusionGemma
  - VibeThinker-3B
html: true
lede: >
  เรานำ candidate แบบโลคอลใหม่สี่ตัวเข้าสู่ bench ของ WebBrain: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it** และ **VibeThinker-3B** ผลในทางปฏิบัติคือ Gemma และ North รันจบ first-tool-call run แบบ legacy ที่ถูก freeze ไว้บน Q4 ทั้งคู่, DiffusionGemma ใช้เส้นทาง llama.cpp server ธรรมดาไม่ได้ แต่รันผ่าน harness ได้ด้วย vLLM ในความเร็วสูงมาก และ VibeThinker สอดคล้องกับคำเตือนของมันเอง: มันไม่ได้ถูกฝึกมาเพื่อ tool-calling หรือ agent อัตโนมัติ DiffusionGemma มีแนวโน้มดี แต่ยังไม่ใช่สิ่งที่ผมจะใส่ในเส้นทาง default ของ WebBrain
---

## สิ่งที่เรารัน

นี่ไม่ใช่การรันเพื่อจัดอันดับ แต่เป็นการตรวจสอบความจริงของการ serving แบบโลคอล: โมเดลเหล่านี้สามารถยืนอยู่เบื้องหลัง WebBrain ในฐานะ planner สำหรับ action แรกของ browser ได้หรือไม่?

สำหรับการรันที่เปรียบเทียบกันได้ เราใช้ harness first-tool-call ที่ถูก freeze ไว้:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

ความหมายคือ:

- prompt browser agent แบบ single-turn 100 ข้อ
- system prompt ของ WebBrain จาก Claude Sonnet 4.6 ฉบับ 23 พฤษภาคม และ schema 41 tool ถูก freeze ไว้
- ความเข้ากันได้กับ text-call แบบ legacy: ไม่ส่ง field `tools` แบบ native ของ OpenAI
- มีคำขอที่ทำงานอยู่หนึ่งคำขอในที
- ใช้ GGUF `Q4_K_M` ในจุดที่มีเส้นทาง GGUF และรันได้

ตัวเลขแบบเข้มด้านล่างให้คะแนนเฉพาะ action แรกของโมเดลเท่านั้น **Exact** หมายความว่าทั้งชื่อ tool และ arg ตรงกับ first call ที่คาดหวัง **Name** หมายความว่าชื่อ tool ตรงแต่ arg ต่างกัน **Parsed calls** วัดความเชื่อถือได้ของ format ไม่ใช่ความถูกต้อง

## ผลลัพธ์

| โมเดล | เส้นทาง serving | call ที่ parse ได้ | Exact | Name | ค่ากลาง | p95 | VRAM ที่สังเกตได้ | สถานะ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | รันแบบข้อความเรียบร้อย |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | รันเรียบร้อยพร้อม workaround ของ parser |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB ถูกจองไว้ | เร็วมาก; vision probe ใช้งานได้ |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB ถูกจองไว้ | ได้คะแนน แต่ไม่แนะนำ |

ข้อควรระวังสองเรื่องเกี่ยวกับ VRAM:

- ตัวเลขของ llama.cpp คือค่าที่อ่านได้จากเดสก์ท็อปจริงบน RTX 5090 ไม่ใช่การวัดในห้องปฏิบัติการแบบแยกส่วน ตัวเลขเหล่านี้รวม context 32k, offload ไป GPU ทั้งหมด, flash attention เท่าที่มี, q4 KV และหนึ่ง slot
- ตัวเลขของ vLLM ไม่ใช่ความต้องการหน่วยความจำขั้นต่ำของโมเดล endpoint ของ DiffusionGemma จอง RTX 5090 แทบทั้งใบ ส่วน server ของ VibeThinker ตั้งค่าไว้ที่ context 64k และ 8 sequence พร้อมกัน

## Gemma 4 12B Coder

โมเดล: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

ไฟล์โลคอล:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma เป็นการรันบน llama.cpp ที่เรียบร้อยที่สุดในชุดนี้

| ตัวชี้วัด | ค่า |
| --- | ---: |
| เคสที่รันจบ | 100/100 |
| ข้อผิดพลาด transport | 0 |
| call ที่ parse ได้ | 94/100 |
| ตรงเป๊ะทั้ง first call | 9/100 |
| ตรงชื่อ tool | 26/100 |
| latency เฉลี่ย | 2.34s |
| latency ค่ากลาง | 1.91s |
| latency p95 | 2.81s |
| เคสที่ช้าที่สุด | 40.5s |
| VRAM ที่สังเกตได้ | ~8.8-9.0 GB |

จุดที่ดีคือความเชื่อถือได้ของ format ภายใต้เส้นทาง legacy ที่ถูก freeze ไว้ Gemma สร้าง call ที่ parse ได้ใน 94 เคสโดยไม่มีข้อผิดพลาด transport และยังเร็วอีกด้วย: คำขอส่วนใหญ่ใช้เวลาประมาณสองวินาที

จุดอ่อนคือการเลือก action แรก โมเดลเรียก `get_accessibility_tree` ถึง 57 ครั้งจาก 100 ครั้ง ซึ่งในการใช้งาน browser จริงมักเป็นพฤติกรรมที่ปลอดภัย แต่ benchmark นี้ถามหา action แรกที่คาดหวัง เมื่อผู้ใช้สั่งชัดเจนให้ไปที่ใดสักแห่ง ค้นหาอะไรสักอย่าง หรือเปิดหน้าที่รู้จักดี การ "ตรวจสอบ tab ว่างปัจจุบัน" มักจะ conservative เกินไป

เรายังรัน `test/vision-probe.mjs` กับ server เดียวกัน probe ล้มเหลวด้วยข้อความ:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

ดังนั้น GGUF ตัวนี้ในการตั้งค่าปัจจุบันเป็นได้แค่ candidate planner แบบข้อความเท่านั้น

## North Mini Code

โมเดล: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), GGUF Q4 จาก [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

ไฟล์โลคอล:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North โหลดสำเร็จบน build llama.cpp เวอร์ชันปัจจุบันที่เตรียมไว้:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

แต่ smoke test ครั้งแรกเจอปัญหาที่ชั้น serving เมื่อใช้ template แบบ native North สร้าง action ที่สมเหตุสมผล:

```json
[
  {
    "tool_call_id": "0",
    "tool_name": "navigate",
    "parameters": {
      "url": "about:addons"
    }
  }
]
```

endpoint แบบ OpenAI ของ llama.cpp ปฏิเสธมันก่อนจะส่ง response ปกติกลับมา:

```text
The model produced output that does not match the expected peg-native format
```

เพื่อการรันที่เปรียบเทียบกันได้ เราเริ่ม server ใหม่ด้วย `--skip-chat-parsing` และเพิ่มตัวดึง raw-action แบบแคบสำหรับ JSON สไตล์ North/Cohere ใน runner prompt ยังคงเป็น prompt legacy ที่ freeze ไว้แบบเดิม และไม่ส่ง structured OpenAI tools

| ตัวชี้วัด | ค่า |
| --- | ---: |
| เคสที่รันจบ | 100/100 |
| ข้อผิดพลาด transport | 0 |
| call ที่ parse ได้ | 93/100 |
| ตรงเป๊ะทั้ง first call | 9/100 |
| ตรงชื่อ tool | 24/100 |
| latency เฉลี่ย | 3.30s |
| latency ค่ากลาง | 3.19s |
| latency p95 | 4.02s |
| เคสที่ช้าที่สุด | 5.16s |
| VRAM ที่สังเกตได้ | ~19.5 GB |

North ช้ากว่าและหนักกว่า Gemma มาก แต่ก็เสถียรกว่าที่ความล้มเหลวของ template ครั้งแรกทำให้คิด เหมือนกับ Gemma มันชอบ `get_accessibility_tree` เป็นอย่างมาก: 59 จาก 93 call ที่ parse ได้ใช้ tool นี้ และมี 7 คำตอบที่ไม่เรียก tool ใดเลย

vision probe ล้มเหลวแบบเดียวกับ Gemma:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

ดังนั้น North ในการรันโลคอลครั้งนี้ก็เป็นแบบข้อความล้วนเช่นกัน

## DiffusionGemma

โมเดล: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), endpoint ของ vLLM rooted ไว้ที่ `nvidia/diffusiongemma-26B-A4B-it-NVFP4` เรายังทดสอบ GGUF Q4 จาก [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) สำหรับความเข้ากันได้กับ llama.cpp แบบโลคอล

ไฟล์โลคอล:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma คือความประหลาดใจที่เป็นพาดหัว

ความคาดหวังก่อนเริ่มง่ายมาก: ถ้าโมเดลรักษาคุณภาพ action ได้ใกล้เคียงกับ Gemma 4 26B-A4B ขณะที่รันเร็วกว่ามาก มันจะเปลี่ยนสมดุล tradeoff ของ agent แบบโลคอล และนั่นคือสิ่งที่เกิดขึ้นเป็นส่วนใหญ่ มันไม่ได้ชนะการรัน Gemma 26B เดิมในด้านคุณภาพ action แบบเข้ม แต่ก็ใกล้เคียงพอจนน่าสนใจ และเร็วขึ้นอย่างมหาศาลเมื่อ server vLLM อุ่นเครื่องแล้ว

| ตัวชี้วัด | ค่า |
| --- | ---: |
| เคสที่รันจบ | 100/100 |
| ข้อผิดพลาด transport | 0 |
| call ที่ parse ได้ | 79/100 |
| ตรงเป๊ะทั้ง first call | 10/100 |
| ตรงชื่อ tool | 26/100 |
| latency เฉลี่ย | 0.38s |
| latency ค่ากลาง | 0.35s |
| latency p95 | 0.65s |
| เคสที่ช้าที่สุด | 0.88s |
| VRAM ที่สังเกตได้ | ~32.0 GB ที่ vLLM จองไว้ |

smoke หนึ่งเคสครั้งแรกใช้เวลา 8.8s และเลือก `about:extensions` แทน `about:addons` ที่ Firefox คาดหวัง หลังจากนั้นเมื่อ warm แล้ว การรันครบ 100 เคสจบในเวลารวม 37.8s โดยเคสส่วนใหญ่อยู่ระหว่าง 200ms ถึง 650ms นั่นคือส่วนที่หวือหวา: มันประพฤติตัวเหมือนโมเดลโลคอลขนาดใหญ่ แต่เส้นทาง vLLM ที่ warm แล้วให้ความรู้สึกใกล้เคียง router น้ำหนักเบามากกว่า

คุณภาพนั้นปนกันมากกว่า เมื่อเทียบกับรัน Gemma 4 26B-A4B ที่เก็บไว้ก่อนหน้า DiffusionGemma มี:

- คะแนน exact ดีกว่า Gemma 4 12B Coder และ North Mini Code เล็กน้อย,
- คะแนนตรงชื่อ tool เท่ากับ Gemma 4 12B Coder ที่ 26%,
- parse ได้น้อยกว่า Gemma 26B โดยมี 21 คำตอบที่ไม่เรียก tool,
- latency ดีกว่าการรันโลคอลคลาสใหญ่ทุกรันในตารางนี้มาก

ข้อควรระวังนั้นสำคัญ: DiffusionGemma ยังให้ความรู้สึกเชื่อถือได้ไม่พอสำหรับ planner ค่า default ของ WebBrain ในการใช้งานแบบโต้ตอบ บางครั้งมันประพฤติตัวราวกับว่า action เกิดขึ้นแล้วทั้งที่ยังไม่ได้ทำจริง สมมติฐานที่เราใช้ทำงานคือเส้นทาง generation แบบ diffusion เป็นส่วนหนึ่งของโหมดความล้มเหลวนั้น: มันมีความเป็น stepwise-deterministic น้อยกว่า planner แบบ autoregressive ปกติ และการ automation browser จะลงโทษ state drift แบบนั้นอย่างรวดเร็ว ความเร็วมีจริง แต่การ calibrate action-state ยังต้องทำงานอีกมาก

ความประหลาดใจอีกเรื่องคือ vision ไม่เหมือนกับ GGUF Q4 ของ Gemma 4 12B Coder และ North, endpoint vLLM ของ DiffusionGemma รับ screenshot จาก `vision-probe.mjs` แล้วสร้าง caption แบบ structured ที่มีประโยชน์สำหรับหน้า error รหัสผ่านของ Google มันระบุถูกต้องทั้งจุดประสงค์ของหน้า ข้อความที่มองเห็น input รหัสผ่านที่กำลัง focus และสถานะ error "Enter a password" นั่นทำให้มันมากกว่าแค่ของเล่น planner แบบข้อความ

ยังมีการแยกส่วนของ serving ที่ต้องรับรู้ `llama-server` และ `llama-cli` มาตรฐานไม่สามารถโหลด GGUF Q4 ได้ทั้งในสาม build ที่เราตรวจสอบ:

- build `G:\llama` เก่าช่วงเดือนเมษายนที่มีอยู่เดิม,
- `G:\llama-b9286`,
- build ทางการ Windows CUDA `b9714` ที่เตรียมไว้

ทั้งสามล้มเหลวด้วย error ด้าน architecture เดียวกัน:

```text
unknown model architecture: 'diffusion-gemma'
```

นั่นเป็นสิ่งที่คาดไว้สำหรับตอนนี้ DiffusionGemma ไม่ใช่โมเดล autoregressive ปกติ และโน้ตของ GGUF ชี้ไปยัง PR llama.cpp ของ DiffusionGemma และ runner เฉพาะ `llama-diffusion-cli` การอภิปรายบน Hugging Face ของ GGUF จาก Unsloth ยังระบุว่าเส้นทางนี้เป็น CLI ล้วน ๆ ในตอนนี้ และยังไม่มี `llama-server` รองรับ

เราจึง build branch ของ PR นั้นแบบโลคอล:

```text
G:\llama-diffusiongemma\build\bin\llama-diffusion-cli.exe
```

คำสั่ง smoke:

```bash
llama-diffusion-cli.exe \
  -m G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf \
  -p "Explain promises in JavaScript in one sentence." \
  -n 64 \
  -ngl 99 \
  --diffusion-steps 24
```

นั่นใช้ได้ผล มันสร้างคำตอบหนึ่งประโยคที่สอดคล้อง และใช้หน่วยความจำรวมของ 5090 สูงสุดราว 21.3 GB ในการรัน smoke CLI รายงานเวลา generation รวมราว 1.3s สำหรับ canvas 256 token โดยใช้ entropy-bound early stopping

แต่คะแนน WebBrain ข้างบนมาจาก vLLM ไม่ใช่จากเส้นทาง CLI ของ GGUF สำหรับผู้ใช้ llama.cpp แบบโลคอล นี่ยังไม่สามารถ drop-in ได้ ส่วนผู้ใช้ vLLM ที่มี VRAM เพียงพอ จู่ ๆ มันก็เป็นหนึ่งใน candidate ที่น่าสนใจที่สุดในชุดนี้

## VibeThinker

โมเดล: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

เราลอง VibeThinker สองทาง

แรกสุด เราดึง GGUF `Q4_K_M` มารันผ่าน llama.cpp ตัวเลขชุดนั้นถูกทิ้ง การรัน Q4 แสดงคำตอบซ้ำ ๆ, response ที่ไม่จบ, latency สูง และพฤติกรรม tool-call ที่อ่อน สำหรับโมเดล 3B การ quantize แบบนี้อาจ lossy เกินไปสำหรับ use case นี้

จากนั้นเราเอารันโมเดล BF16 ใหม่ผ่าน vLLM บน port 8000 ซึ่งให้ข้อมูลจุดที่สะอาดกว่า:

| ตัวชี้วัด | ค่า |
| --- | ---: |
| เคสที่รันจบ | 100/100 |
| ข้อผิดพลาด transport | 0 |
| call ที่ parse ได้ | 84/100 |
| ตรงเป๊ะทั้ง first call | 2/100 |
| ตรงชื่อ tool | 19/100 |
| latency เฉลี่ย | 6.20s |
| latency ค่ากลาง | 4.97s |
| latency p95 | 15.13s |
| เคสที่ช้าที่สุด | 24.4s |
| VRAM ที่สังเกตได้ | ~26.8 GB ที่ vLLM จองไว้ |

รันที่สะอาดกว่านี้ก็ยังสนับสนุนคำเตือนของ upstream model card ของ VibeThinker ระบุว่าโมเดลนี้ไม่ได้ฝึกมากับข้อมูล tool-calling หรือ programming แบบ agent และไม่แนะนำให้ใช้กับ function calling, API orchestration หรือ agent เขียนโค้ดอัตโนมัติ แต่แนะนำงานสไตล์ competitive programming แทน

และนั่นปรากฏชัดที่นี่ VibeThinker สร้าง call ในส่วนใหญ่ของเวลา แต่ routing ของ action แรกอ่อนมาก คำตอบที่ไม่เรียก tool พบได้บ่อย และโมเดลมักเลือกพฤติกรรมอ่าน/ตรวจสอบแบบ generic ในจุดที่ harness คาดหวัง action browser ที่ชัดเจน

ดังนั้นการตีความที่แฟร์จึงแคบ: VibeThinker อาจยังน่าสนใจสำหรับ prompt ด้าน reasoning หรือ competitive programming แต่ผลลัพธ์ planner ของ WebBrain เหล่านี้ไม่ควรถูกใช้เป็นหลักฐานเห็นด้วยหรือคัดค้านต่อ use case ที่โมเดลตั้งใจไว้

## สิ่งที่ผมจะทดสอบต่อไป

candidate โลคอลที่ใช้ได้จริงจากชุดนี้คือ DiffusionGemma บน vLLM, Gemma 4 12B Coder และ North Mini Code

Gemma เบากว่าและเร็วกว่าในเส้นทาง llama.cpp North หนักกว่า ช้ากว่าเล็กน้อย และต้องใช้ workaround ของ parser แต่เมื่อ raw actions ผ่านได้แล้ว มันก็รันจบครบทั้งชุดอย่างเรียบร้อย ทั้งคู่มีคะแนน exact match เท่ากัน และทั้งคู่ใช้ `get_accessibility_tree` มากเกินไป

นั่นชี้ว่าการทดลองที่มีประโยชน์ถัดไปอยู่ที่ฝั่ง prompt ไม่ใช่ฝั่งโมเดล:

- ทำให้คำสั่ง navigate ตรง ๆ เข้มข้นขึ้น,
- ลดการ inspect เมื่อ tab ปัจจุบันเห็นชัดว่าไม่เกี่ยวข้อง,
- คงเส้นทาง parser legacy ที่ freeze ไว้เพื่อเปรียบเทียบแบบ apples-to-apples,
- รัน Gemma และ North ใหม่หลังเปลี่ยน prompt

DiffusionGemma คือเส้นทางด้านความเร็ว มันคือโมเดลที่แปลกที่สุดในชุดนี้ และการรันบน vLLM ก็แสดงให้เห็นว่าทำไมผู้คนถึงตื่นเต้นกับมัน: พฤติกรรมระดับโมเดลใหญ่แต่ latency การ routing ต่ำกว่าหนึ่งวินาทีเมื่อ warm แล้ว คำถามที่เหลือคือ การเปลี่ยน prompt จะลดอัตราไม่เรียก tool ลงได้โดยไม่สูญเสียความเร็วเช่นนั้นหรือไม่

VibeThinker ควรอยู่นอกตาราง planner ของ browser agent จนกว่าจะปรากฏ variant ที่ฝึกมากับ tool

## เปรียบเทียบกับรัน planner ก่อนหน้า

เพื่อเป็นบริบท นี่คือ comparison first-tool แบบเข้มชุดเดียวกันกับการรันที่เราเก็บไว้และเคยทดสอบมาก่อน นี่ไม่ใช่เลนส์ให้คะแนนแบบเดียวกับโพสต์ benchmark เดือนพฤษภาคม ซึ่งเปรียบเทียบโมเดลกับ consensus และ Sonnet ตารางนี้ replay ผลลัพธ์ที่เก็บไว้แต่ละตัวกับ first call ในอุดมคติ `expected/NNN.json` ปัจจุบัน: exact คือชื่อ tool บวก arg, name คือชื่อ tool อย่างเดียว

| โมเดล | call ที่ parse ได้ | Exact | Name | latency ค่ากลาง |
| --- | ---: | ---: | ---: | ---: |
| MiniMax M2.7 | 88/100 | 23% | 36% | 3.0s |
| Claude Sonnet 4.6 | 92/100 | 19% | 41% | 2.8s |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Qwen 3.6 27B | 92/100 | 18% | 37% | 10.2s |
| Nemotron Omni 30B | 93/100 | 16% | 36% | 2.5s |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Intel Gemma 4 31B int4 | 88/100 | 14% | 34% | 0.63s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| Browser-Use Qwen 30B-A3B Q4 | 93/100 | 12% | 35% | 0.47s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| Gemma 4 E2B | 76/100 | 12% | 31% | 3.8s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |
| Qwen 3.5 0.8B | 90/100 | 7% | 15% | 0.44s |
| LFM 2.5 | 83/100 | 4% | 23% | 5.9s |
| Qwen 3.5 2B | 89/100 | 4% | 7% | 0.78s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

การเปรียบเทียบที่เป็นประโยชน์กว่าคือเทียบตามคลาส

### ระดับกลางแบบ dense: Gemma 4 12B Coder vs Qwen 3.5 9B

Gemma 4 12B Coder คล้ายกับ Qwen 3.5 9B มากที่สุดในเชิงแนวทาง: planner โลคอลขนาดกลางแบบ dense-ish ที่ควรพอดีอย่างสบายใต้ tier โมเดลขนาดยักษ์

| โมเดล | call ที่ parse ได้ | Exact | Name | latency ค่ากลาง |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma ชนะด้าน parse ได้ แต่ Qwen 3.5 9B ก็ยังเป็น router ของ action แรกที่ดีกว่าใน strict replay ที่เก็บไว้ชุดนี้ จุดอ่อนของ Gemma ไม่ใช่ format แต่คือการเลือก action: มี call `get_accessibility_tree` ที่ปลอดภัยแต่ generic มากเกินไป ในจุดที่ Qwen มักเลือก tool ที่คาดหวังโดยตรงมากกว่า

### คลาส mini: VibeThinker 3B vs Gemma 4 E4B vs Qwen 3.5 4B

การเปรียบเทียบโมเดลขนาดเล็กคือจุดที่ VibeThinker ต้องพิสูจน์ว่ามันถ่ายโอน reasoning ไปสู่การใช้ tool ของ browser agent ได้ เมื่อเทียบกับรันคลาส mini ก่อนหน้า มันทำไม่ได้

| โมเดล | call ที่ parse ได้ | Exact | Name | latency ค่ากลาง |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

นี่ทำให้ข้อสรุปเรื่อง VibeThinker ชัดเจนขึ้น แม้จะใช้ BF16/vLLM แทนการรัน GGUF Q4 ที่แย่ มันก็ยังตามหลังทั้ง Gemma 4 E4B และ Qwen 3.5 4B อยู่ไกลมากในด้าน exact และ name-only matching ซึ่งสอดคล้องกับคำเตือนใน model card: VibeThinker อาจเป็นโมเดล competitive-programming/reasoning แต่ไม่ใช่โมเดล planner ของ browser agent

### คลาส MoE ขนาดใหญ่: North vs Qwen 3.6 35B-A3B vs Gemma 4 26B

North อยู่ใน tier โลคอลขนาดใหญ่ ซึ่งคำถามคือโมเดลที่หนักกว่าให้ routing ดีกว่า candidate MoE ขนาดใหญ่รุ่นเก่าหรือไม่

| โมเดล | call ที่ parse ได้ | Exact | Name | latency ค่ากลาง |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North มีแนวโน้มในเชิงปฏิบัติการ เพราะมันโหลดได้ พอดี และสร้าง action ที่ parse ได้หลังใช้ workaround `--skip-chat-parsing` แต่มันไม่ได้ชนะโมเดลโลคอลขนาดใหญ่รุ่นเก่าในด้านคุณภาพ action แรก Qwen 3.6 35B-A3B ยังคงเป็นบรรทัดฐานของการเลือก action ใน tier ใหญ่ Gemma 4 26B-A4B ยังมีคุณภาพ routing แบบเข้มดีกว่า DiffusionGemma ใน replay ที่เก็บไว้ชุดนี้ แต่ DiffusionGemma คือ outlier ด้านความเร็ว: ค่ากลาง 0.35s เทียบกับ 1.4s ของ Gemma 26B และ 10.3s ของ Qwen 35B

latency ของ Qwen นั้นไม่ควรอ่านเป็นคำตัดสินสุดท้ายของโมเดล ที่ราวสิบวินาที มันช้ากว่ารันราวหนึ่งวินาทีของ Gemma 4 26B และเส้นทาง vLLM ที่ warm แล้วต่ำกว่าหนึ่งวินาทีของ DiffusionGemma มาก แต่ผมยังเชื่อว่ามีพื้นที่ให้ปรับปรุง Qwen 3.6 35B-A3B ด้วยการตั้งค่า vLLM ที่ดีกว่านี้ สัญญาณด้านคุณภาพแข็งแรงพอที่ serving stack สมควรได้รับการ tuning เพิ่ม ก่อนที่เราจะมองว่าช่องว่างด้าน latency เป็นเรื่องถาวร

โมเดลใหม่ไม่ได้ชนะผู้นำเดิมในด้านความแม่นของ action แรกแบบเข้ม สัญญาณที่แข็งแรงกว่าของพวกมันเป็นเชิงปฏิบัติการ: DiffusionGemma เร็วจริงผ่าน vLLM และมี vision, Gemma 4 12B Coder เบาและ parse ได้, ส่วน North Mini Code หนักแต่ก็ parse ได้เมื่อปล่อยให้ format action แบบ native ของมันผ่านเข้ามา ทั้งสามต้องทำงานด้าน prompt ก่อนจะมาท้าชิงการเลือก action ของรัน Qwen, MiniMax, Sonnet หรือ Nemotron ที่เก่ากว่า

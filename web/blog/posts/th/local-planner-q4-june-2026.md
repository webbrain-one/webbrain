---
title: >
  DiffusionGemma ทำค่า median 0.35s ในการทดสอบ local planner ของ WebBrain
slug: local-planner-q4-june-2026
sortOrder: 0
date: 2026-06-19
readTime: 9 min read
description: >
  DiffusionGemma, Gemma 4 12B Coder, Cohere North-Mini-Code และ VibeThinker-3B ใน harness first-tool-call ของ browser agent แบบแช่แข็งของ WebBrain
excerpt: >
  Gemma 4 12B Coder, North Mini Code และ DiffusionGemma ต่างรันจบ bench tool-call legacy แบบแช่แข็งผ่านเส้นทาง serving ที่ต่างกัน DiffusionGemma คือความประหลาดใจด้านความเร็วภายใต้ vLLM และยังรับมือ vision probe ได้ แต่ generation แบบ diffusion ของมันยังต้องทำงานด้านความเชื่อถือได้เฉพาะ WebBrain อีกมาก VibeThinker ยืนยันคำเตือนใน model card ของตัวเอง: มันไม่ใช่โมเดล tool-calling สำหรับ browser agent
titleTag: >
  DiffusionGemma ทำค่า median 0.35s ในการทดสอบ local planner ของ WebBrain - บล็อก WebBrain
ogTitle: >
  DiffusionGemma ทำค่า median 0.35s ในการทดสอบ local planner ของ WebBrain
ogDescription: >
  Gemma 4 12B Coder, North Mini Code และ DiffusionGemma รันการทดสอบ local planner แบบแช่แข็งของ WebBrain จบ; DiffusionGemma เร็วแต่ยังไม่เชื่อถือได้พอสำหรับ WebBrain และ VibeThinker ไม่ใช่โมเดล agent แบบ tool-calling
twitterTitle: >
  DiffusionGemma ทำค่า median 0.35s ในการทดสอบ local planner ของ WebBrain
twitterDescription: >
  การทดสอบ serving ในเครื่องเชิงปฏิบัติต่อ candidate planner ของ browser agent ใหม่สี่ตัวสำหรับ WebBrain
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
  เราดึง candidate ในเครื่องตัวใหม่สี่ตัวเข้าสู่ bench ของ WebBrain: **Gemma 4 12B Coder Fable5 Composer 2.5**, **Cohere North-Mini-Code 1.0**, **DiffusionGemma-26B-A4B-it** และ **VibeThinker-3B** ผลในทางปฏิบัติ: Gemma และ North รันการทดลอง first-tool-call แบบ legacy แช่แข็งจบทั้งคู่บน Q4, DiffusionGemma ใช้เส้นทาง llama.cpp server ธรรมดาไม่ได้ แต่รัน harness จบผ่าน vLLM ด้วยความเร็วสูงมาก และ VibeThinker สอดคล้องกับข้อจำกัดที่มันระบุเอง: ไม่ได้ train มากับ tool-calling หรือ autonomous agent DiffusionGemma มีแนวโน้มดี แต่ยังไม่ใช่สิ่งที่ผมจะใส่ในเส้นทาง default ของ WebBrain
---

## สิ่งที่เรารัน

นี่ไม่ใช่การรันเพื่อจัดอันดับ แต่เป็นการตรวจสอบความจริงของการเสิร์ฟในเครื่อง: โมเดลเหล่านี้สามารถทำหน้าที่เป็น planner สำหรับ action แรกของ browser agent เบื้องหลัง WebBrain ได้หรือไม่

สำหรับการรันที่เปรียบเทียบได้ เราใช้ harness first-tool-call แบบแช่แข็ง:

```bash
node test/llm/run-llamacpp.mjs \
  --freeze test/llm/freeze/baseline-2026-05-23.json \
  --chat-template-compat alternating \
  --concurrency 1
```

ซึ่งหมายความว่า:

- โพรมต์ browser agent แบบ single-turn 100 ข้อ
- ซิสเทมโพรมต์ WebBrain ของ Claude Sonnet 4.6 และ schema 41 tool ฉบับวันที่ 23 พฤษภาคม แช่แข็ง
- ความเข้ากันได้กับ text-call แบบ legacy: ไม่ส่งฟิลด์ `tools` แบบ native ของ OpenAI
- คำขอที่ทำงานอยู่หนึ่งรายการต่อครั้ง
- GGUF แบบ `Q4_K_M` ในกรณีที่เส้นทาง GGUF มีอยู่และรันได้

ตัวเลขแบบเข้มด้านล่างให้คะแนนเฉพาะ action แรกของโมเดลเท่านั้น **Exact** หมายความว่าชื่อ tool และ args ตรงกับ first call ที่คาดหวัง **Name** หมายความว่าชื่อ tool ตรงแต่ args ต่างกัน **Parsed calls** วัดความเชื่อถือได้ของรูปแบบ ไม่ใช่ความถูกต้อง

## ผลลัพธ์

| โมเดล | เส้นทางเสิร์ฟ | Parsed calls | Exact | Name | Median | p95 | VRAM ที่สังเกต | สถานะ |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | --- |
| Gemma 4 12B Coder Fable5 Composer 2.5 | `Q4_K_M` GGUF, llama.cpp, 32k ctx | 94/100 | 9% | 26% | 1.9s | 2.8s | ~8.8-9.0 GB | รันแบบ text สะอาด |
| Cohere North-Mini-Code 1.0 | `Q4_K_M` GGUF, llama.cpp b9714, 32k ctx | 93/100 | 9% | 24% | 3.2s | 4.0s | ~19.5 GB | รันสะอาดด้วย workaround ของ parser |
| DiffusionGemma-26B-A4B-it | NVFP4, vLLM, 32k ctx | 79/100 | 10% | 26% | 0.35s | 0.65s | ~32.0 GB จองไว้ | เร็วมาก; vision probe ใช้งานได้ |
| VibeThinker-3B | BF16, vLLM, 64k ctx, 8 server seqs | 84/100 | 2% | 19% | 5.0s | 15.1s | ~26.8 GB จองไว้ | ให้คะแนนแล้ว แต่ไม่แนะนำ |

ข้อควรระวังเรื่อง VRAM สองข้อ:

- ตัวเลข llama.cpp คือค่าที่วัดจริงบนเดสก์ท็อปด้วย RTX 5090 ไม่ใช่การวัดในห้องทดลองแบบแยกส่วน ตัวเลขเหล่านี้รวมถึง context 32k, GPU offload เต็ม, flash attention เมื่อมีให้, q4 KV และหนึ่ง slot
- ตัวเลข vLLM ไม่ใช่ความต้องการหน่วยความจำขั้นต่ำของโมเดล endpoint ของ DiffusionGemma จอง VRAM เกือบทั้งใบของ RTX 5090 และเซิร์ฟเวอร์ของ VibeThinker ตั้งค่าด้วย context 64k และ 8 sequence พร้อมกัน

## Gemma 4 12B Coder

โมเดล: [yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF)

ไฟล์ในเครื่อง:

```text
G:\llama\models\gemma4-12b-coder\gemma4-coding-Q4_K_M.gguf
```

Gemma เป็นการรัน llama.cpp ที่สะอาดที่สุดในชุดนี้

| ตัวชี้วัด | ค่า |
| --- | ---: |
| เคสที่รันจบ | 100/100 |
| transport error | 0 |
| Parsed calls | 94/100 |
| ตรงกับ first call แบบ exact | 9/100 |
| ตรงชื่อ tool | 26/100 |
| latency เฉลี่ย | 2.34s |
| latency median | 1.91s |
| latency p95 | 2.81s |
| เคสที่ช้าที่สุด | 40.5s |
| VRAM ที่สังเกต | ~8.8-9.0 GB |

จุดที่ดีคือความเชื่อถือได้ของรูปแบบ ภายใต้เส้นทาง legacy แบบแช่แข็ง Gemma สร้าง call ที่ parse ได้ใน 94 เคสโดยไม่มี transport error และยังเร็วด้วย: คำขอส่วนใหญ่ใช้เวลาประมาณสองวินาที

จุดอ่อนคือการเลือก action แรก มันเรียก `get_accessibility_tree` ถึง 57 ครั้งจาก 100 ครั้ง ซึ่งมักเป็นพฤติกรรมที่ปลอดภัยในเซสชันเบราว์เซอร์จริง แต่ benchmark นี้ถามหา action แรกที่คาดหวัง เมื่อผู้ใช้สั่งชัดเจนว่าจะไปที่ไหน ค้นหาอะไร หรือเปิดหน้าที่รู้จัก การ "ตรวจสอบ tab ว่างปัจจุบัน" มักอนุรักษ์นิยมเกินไป

เรายังรัน `test/vision-probe.mjs` กับเซิร์ฟเวอร์เดียวกัน probe ล้มเหลวด้วย:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

ดังนั้น GGUF ตัวนี้ในชุดปัจจุบันจึงเป็นเพียง candidate สำหรับ text planner เท่านั้น

## North Mini Code

โมเดล: [CohereLabs/North-Mini-Code-1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0), Q4 GGUF จาก [bartowski/North-Mini-Code-1.0-GGUF](https://huggingface.co/bartowski/North-Mini-Code-1.0-GGUF)

ไฟล์ในเครื่อง:

```text
G:\llama\models\north-mini-code-1.0\North-Mini-Code-1.0-Q4_K_M.gguf
```

North โหลดสำเร็จใน build llama.cpp เวอร์ชัน staged ปัจจุบัน:

```text
G:\llama\llama-b9714-cuda13\llama-server.exe
```

แต่ smoke test ครั้งแรกเจอปัญหาที่ชั้นการเสิร์ฟ ด้วย template แบบ native North สร้าง action ที่มีเหตุผล:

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

endpoint แบบ OpenAI ของ llama.cpp ปฏิเสธมันก่อนจะตอบกลับตามปกติ:

```text
The model produced output that does not match the expected peg-native format
```

สำหรับการรันที่เปรียบเทียบได้ เราเริ่มเซิร์ฟเวอร์ใหม่ด้วย `--skip-chat-parsing` และเพิ่มตัวดึง raw action แบบเฉพาะทางสำหรับ JSON สไตล์ North/Cohere ใน runner โพรมต์ยังคงเป็นโพรมต์ legacy แบบแช่แข็งเดิม และไม่ส่ง structured OpenAI tools

| ตัวชี้วัด | ค่า |
| --- | ---: |
| เคสที่รันจบ | 100/100 |
| transport error | 0 |
| Parsed calls | 93/100 |
| ตรงกับ first call แบบ exact | 9/100 |
| ตรงชื่อ tool | 24/100 |
| latency เฉลี่ย | 3.30s |
| latency median | 3.19s |
| latency p95 | 4.02s |
| เคสที่ช้าที่สุด | 5.16s |
| VRAM ที่สังเกต | ~19.5 GB |

North ช้ากว่าและหนักกว่า Gemma มาก แต่เสถียรกว่าที่ความล้มเหลวของ template ครั้งแรกชี้แนะ เช่นเดียวกับ Gemma มันชอบ `get_accessibility_tree` อย่างชัดเจน: จาก parsed calls 93 ครั้ง มี 59 ครั้งใช้ tool นี้ มีคำตอบแบบ no-tool 7 ครั้ง

vision probe ล้มเหลวแบบเดียวกับ Gemma:

```text
image input is not supported - hint: if this is unexpected, you may need to provide the mmproj
```

ดังนั้น North จึงเป็น text-only ในการรันในเครื่องนี้เช่นกัน

## DiffusionGemma

โมเดล: [google/diffusiongemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it), endpoint ของ vLLM rooted ที่ `nvidia/diffusiongemma-26B-A4B-it-NVFP4` เรายังทดสอบ Q4 GGUF จาก [unsloth/diffusiongemma-26B-A4B-it-GGUF](https://huggingface.co/unsloth/diffusiongemma-26B-A4B-it-GGUF) สำหรับความเข้ากันได้กับ llama.cpp ในเครื่อง

ไฟล์ในเครื่อง:

```text
G:\llama\models\diffusiongemma-26b-a4b-it\diffusiongemma-26B-A4B-it-Q4_K_M.gguf
```

DiffusionGemma คือความประหลาดใจที่เป็นพาดหัว

ความคาดหวังก่อนเริ่มนั้นเรียบง่าย: ถ้าโมเดลรักษาคุณภาพ action ใกล้เคียงกับ Gemma 4 26B-A4B ขณะที่เร็วกว่ามาก มันจะเปลี่ยนสมดุลของ local agent ซึ่งส่วนใหญ่ก็เป็นเช่นนั้น มันไม่ได้ชนะการรัน Gemma 26B เดิมด้านคุณภาพ action แบบเข้ม แต่ใกล้เคียงพอที่น่าสนใจ และเร็วขึ้นอย่างมหาศาลเมื่อเซิร์ฟเวอร์ vLLM อุ่นแล้ว

| ตัวชี้วัด | ค่า |
| --- | ---: |
| เคสที่รันจบ | 100/100 |
| transport error | 0 |
| Parsed calls | 79/100 |
| ตรงกับ first call แบบ exact | 10/100 |
| ตรงชื่อ tool | 26/100 |
| latency เฉลี่ย | 0.38s |
| latency median | 0.35s |
| latency p95 | 0.65s |
| เคสที่ช้าที่สุด | 0.88s |
| VRAM ที่สังเกต | ~32.0 GB จองโดย vLLM |

smoke test หนึ่งเคสครั้งแรกใช้เวลา 8.8s และเลือก `about:extensions` แทน `about:addons` ที่ Firefox คาดหวัง หลังจาก warmup นั้น การรันครบ 100 เคสจบในเวลารวม 37.8s โดยเคสส่วนใหญ่อยู่ระหว่าง 200ms ถึง 650ms นั่นคือส่วนที่หวือหวา: มันมีพฤติกรรมเหมือนโมเดลใหญ่ในเครื่อง แต่เส้นทาง vLLM ที่อุ่นแล้วรู้สึกใกล้เคียงกับ router น้ำหนักเบา

คุณภาพปนกันมากกว่า เมื่อเทียบกับการรัน Gemma 4 26B-A4B ที่บันทึกไว้ก่อนหน้า DiffusionGemma มี:

- คะแนน exact ดีกว่า Gemma 4 12B Coder และ North Mini Code อยู่เล็กน้อย
- คะแนน tool-name เท่ากับ Gemma 4 12B Coder ที่ 26%
- parseability ต่ำกว่า Gemma 26B โดยมีคำตอบ no-tool 21 ครั้ง
- latency ดีกว่าการรันในคลาสใหญ่ทั้งหมดในตารางนี้อย่างมาก

ข้อควรระวังสำคัญ: DiffusionGemma ยังไม่ดูเชื่อถือได้พอสำหรับ planner เริ่มต้นของ WebBrain ในการใช้งานแบบโต้ตอบ บางครั้งมันทำเหมือน action เกิดขึ้นแล้วทั้งที่ยังไม่ได้เกิดขึ้นจริง สมมติฐานเบื้องต้นของเราคือเส้นทาง generation แบบ diffusion เป็นส่วนหนึ่งของโหมดล้มเหลวนั้น: มัน stepwise-deterministic น้อยกว่า autoregressive planner ปกติ และการอัตโนมัติเบราว์เซอร์ลงโทษ state drift แบบนั้นอย่างรวดเร็ว ความเร็วมีจริง แต่การ calibrate action-state ยังต้องทำงานอีก

ความประหลาดใจอีกอย่างคือ vision ต่างจาก Gemma 4 12B Coder และ North Q4 GGUF endpoint ของ vLLM DiffusionGemma ยอมรับ screenshot ของ `vision-probe.mjs` และสร้าง caption แบบ structured ที่มีประโยชน์ของหน้า error รหัสผ่านของ Google มันระบุจุดประสงค์ของหน้า ข้อความที่มองเห็น input รหัสผ่านที่กำลัง focus และสถานะ error "Enter a password" ได้อย่างถูกต้อง ซึ่งทำให้มันมากกว่าแค่ของแปลกสำหรับ text planner

ยังมีการแบ่งชั้นการเสิร์ฟที่ควรทราบ `llama-server` และ `llama-cli` มาตรฐานโหลด Q4 GGUF ไม่สำเร็จในสาม build ที่เราตรวจสอบ:

- build `G:\llama` เก่าช่วงเดือนเมษายน
- `G:\llama-b9286`
- build ทางการ Windows CUDA `b9714` แบบ staged

ทั้งหมดล้มเหลวด้วย error สถาปัตยกรรมเดียวกัน:

```text
unknown model architecture: 'diffusion-gemma'
```

นั่นเป็นสิ่งที่คาดไว้ในตอนนี้ DiffusionGemma ไม่ใช่โมเดล autoregressive ปกติ และบันทึกของ GGUF ชี้ไปยัง PR llama.cpp ของ DiffusionGemma และ runner `llama-diffusion-cli` เฉพาะทาง การสนทนาบน Hugging Face ของ Unsloth GGUF ยังระบุว่าเส้นทางนี้เป็น CLI-only ในตอนนี้ ยังไม่รองรับ `llama-server`

เราจึง build branch ของ PR ในเครื่อง:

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

มันใช้งานได้ มันสร้างคำตอบหนึ่งประโยคที่สอดคล้อง และใช้หน่วยความจำ 5090 รวมสูงสุดราว 21.3 GB ในการรัน smoke CLI รายงานเวลา generation รวมประมาณ 1.3s สำหรับ canvas 256 token โดยใช้ entropy-bound early stopping

แต่คะแนน WebBrain ข้างบนมาจาก vLLM ไม่ใช่จากเส้นทาง GGUF CLI สำหรับผู้ใช้ llama.cpp ในเครื่อง นี่ยังไม่ drop-in สำหรับผู้ใช้ vLLM ที่มี VRAM เพียงพอ มันกลายเป็นหนึ่งใน candidate ที่น่าสนใจที่สุดในชุดนี้อย่างกะทันหัน

## VibeThinker

โมเดล: [WeiboAI/VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B)

เราลอง VibeThinker สองทาง

แรก เราดึง GGUF `Q4_K_M` มารันผ่าน llama.cpp ตัวเลขเหล่านั้นถูกทิ้ง การรัน Q4 แสดงคำตอบซ้ำ ๆ การตอบสนองที่ไม่จบ latency สูง และพฤติกรรม tool-call อ่อน สำหรับโมเดล 3B การ quantize นี้อาจสูญเสียข้อมูลมากเกินไปสำหรับ use case นี้

จากนั้นเรารันโมเดล BF16 ใหม่ผ่าน vLLM บนพอร์ต 8000 ซึ่งให้ข้อมูลจุดที่สะอาดกว่า:

| ตัวชี้วัด | ค่า |
| --- | ---: |
| เคสที่รันจบ | 100/100 |
| transport error | 0 |
| Parsed calls | 84/100 |
| ตรงกับ first call แบบ exact | 2/100 |
| ตรงชื่อ tool | 19/100 |
| latency เฉลี่ย | 6.20s |
| latency median | 4.97s |
| latency p95 | 15.13s |
| เคสที่ช้าที่สุด | 24.4s |
| VRAM ที่สังเกต | ~26.8 GB จองโดย vLLM |

การรันที่สะอาดกว่านี้ยังคงสนับสนุนคำเตือนจาก upstream model card ของ VibeThinker ระบุว่าไม่ได้ train กับข้อมูล tool-calling หรือ agent-based programming และไม่แนะนำสำหรับ function calling, API orchestration หรือ autonomous coding agent แต่แนะนำงานสไตล์ competitive-programming แทน

สิ่งนั้นปรากฏที่นี่ VibeThinker สร้าง call ในส่วนใหญ่ของเวลา แต่ routing ของ action แรกอ่อน มีคำตอบ no-tool บ่อย และโมเดลมักเลือกพฤติกรรมอ่าน/ตรวจสอบทั่วไปในจุดที่ harness คาดหวัง action เฉพาะของเบราว์เซอร์

ดังนั้นการตีความที่ยุติธรรมจึงแคบ: VibeThinker อาจยังน่าสนใจสำหรับโพรมต์ reasoning หรือ competitive-programming แต่ผลลัพธ์ planner ของ WebBrain เหล่านี้ไม่ควรใช้เป็นหลักฐานเห็นด้วยหรือคัดค้าน use case ตั้งใจของมัน

## สิ่งที่ผมจะทดสอบต่อ

candidate ในเครื่องในทางปฏิบัติจากชุดนี้คือ DiffusionGemma บน vLLM, Gemma 4 12B Coder และ North Mini Code

Gemma เบากว่าและเร็วกว่าในเลน llama.cpp North หนักกว่า ช้ากว่าเล็กน้อย และต้องการ parser workaround แต่เมื่ออนุญาตให้ raw action ผ่านได้ มันก็รันครบทั้งหมดอย่างสะอาด ทั้งสองมีคะแนน exact เท่ากัน และทั้งคู่ใช้ `get_accessibility_tree` มากเกินไป

นั่นชี้ว่าการทดลองที่มีประโยชน์ถัดไปอยู่ฝั่งโพรมต์ ไม่ใช่ฝั่งโมเดล:

- ทำให้คำสั่ง navigate ตรง ๆ แข็งแกร่งขึ้น
- ลดการ inspect เมื่อ tab ปัจจุบันชัดเจนว่าไม่เกี่ยวข้อง
- คงเส้นทาง parser legacy แบบแช่แข็งไว้เพื่อเปรียบเทียบแบบ apples-to-apples
- รัน Gemma และ North ใหม่หลังเปลี่ยนโพรมต์

DiffusionGemma คือเส้นทางความเร็ว มันเป็นโมเดลที่แปลกที่สุดในชุด และการรันบน vLLM แสดงว่าทำไมผู้คนถึงตื่นเต้นกับมัน: พฤติกรรมโมเดลใหญ่พร้อม latency การ routing ต่ำกว่าหนึ่งวินาทีเมื่ออุ่นแล้ว คำถามที่เหลือคือโพรมต์ที่เปลี่ยนไปจะลดอัตรา no-tool ได้โดยไม่เสียความเร็วไปหรือไม่

VibeThinker ควรอยู่นอกตาราง planner ของ browser agent จนกว่าจะปรากฏ variant ที่ train ด้วย tool

## เปรียบเทียบกับการรัน planner ก่อนหน้า

เพื่อเป็นบริบท นี่คือการเปรียบเทียบ first-tool แบบเข้มเดียวกัน across การรันที่บันทึกไว้ซึ่งเราเคยทดสอบมาก่อน นี่ไม่ใช่เลนการให้คะแนนเดียวกันกับโพสต์ benchmark เดือนพฤษภาคม ซึ่งเปรียบเทียบโมเดลกับ consensus และ Sonnet ตารางนี้ replay ผลลัพธ์ที่บันทึกไว้แต่ละอันกับ first call ในอุดมคติ `expected/NNN.json` ปัจจุบัน: exact คือ name บวก args, name คือชื่อ tool เท่านั้น

| โมเดล | Parsed calls | Exact | Name | latency median |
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

การเปรียบเทียบที่มีประโยชน์กว่าคือแยกตามคลาส

### Mid dense: Gemma 4 12B Coder vs Qwen 3.5 9B

Gemma 4 12B Coder ใกล้เคียงกับ Qwen 3.5 9B ในแง่แนวคิดที่สุด: local planner ขนาดกลางแบบ dense-ish ที่ควรอยู่ต่ำกว่าเทียร์โมเดลยักษ์อย่างสบาย

| โมเดล | Parsed calls | Exact | Name | latency median |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.5 9B | 90/100 | 15% | 35% | 0.91s |
| Gemma 4 12B Coder Q4 | 94/100 | 9% | 26% | 1.9s |

Gemma ชนะด้าน parseability แต่ Qwen 3.5 9B ยังเป็น router ของ action แรกที่ดีกว่าใน strict replay ที่บันทึกไว้นี้ จุดอ่อนของ Gemma ไม่ใช่รูปแบบ แต่คือการเลือก action: การเรียก `get_accessibility_tree` ที่ปลอดภัยแต่ทั่วไปมากเกินไปในจุดที่ Qwen มักเลือก tool ที่คาดหวังตรง ๆ มากกว่า

### Mini class: VibeThinker 3B vs Gemma 4 E4B vs Qwen 3.5 4B

การเปรียบเทียบโมเดลเล็กคือจุดที่ VibeThinker ต้องพิสูจน์ว่าถ่ายโอน reasoning ไปสู่การใช้ tool ของ browser agent ได้ เมื่อเทียบกับการรัน mini class ก่อนหน้า มันทำไม่ได้

| โมเดล | Parsed calls | Exact | Name | latency median |
| --- | ---: | ---: | ---: | ---: |
| Gemma 4 E4B | 87/100 | 14% | 35% | 4.5s |
| Qwen 3.5 4B | 82/100 | 12% | 33% | 5.4s |
| VibeThinker 3B BF16 | 84/100 | 2% | 19% | 5.0s |

สิ่งนี้ทำให้ข้อสรุปเรื่อง VibeThinker ชัดเจนขึ้น แม้ใช้ BF16/vLLM แทนการรัน Q4 GGUF ที่แย่ มันยังตามหลังทั้ง Gemma 4 E4B และ Qwen 3.5 4B อย่างห่างทั้งด้าน exact และ name-only matching ซึ่งสอดคล้องกับคำเตือนใน model card: VibeThinker อาจเป็นโมเดล competitive-programming/reasoning แต่ไม่ใช่โมเดล planner ของ browser agent

### Large MoE class: North vs Qwen 3.6 35B-A3B vs Gemma 4 26B

North อยู่ในเทียร์ local ขนาดใหญ่ ซึ่งคำถามคือโมเดลที่หนักกว่าให้ routing ที่ดีกว่า candidate MoE ขนาดใหญ่รุ่นเก่าหรือไม่

| โมเดล | Parsed calls | Exact | Name | latency median |
| --- | ---: | ---: | ---: | ---: |
| Qwen 3.6 35B-A3B | 90/100 | 18% | 38% | 10.3s |
| Gemma 4 26B-A4B | 87/100 | 13% | 30% | 1.4s |
| DiffusionGemma 26B-A4B vLLM | 79/100 | 10% | 26% | 0.35s |
| North Mini Code Q4 | 93/100 | 9% | 24% | 3.2s |

North มีแนวโน้มดีในเชิงปฏิบัติการ เพราะโหลดได้ พอดี และสร้าง action ที่ parse ได้หลัง workaround `--skip-chat-parsing` แต่มันไม่ชนะโมเดล local ขนาดใหญ่รุ่นเก่าด้านคุณภาพ action แรก Qwen 3.6 35B-A3B ยังเป็นจุดอ้างอิงการเลือก action ของเทียร์ใหญ่ Gemma 4 26B-A4B ยังคุณภาพ routing แบบเข้มดีกว่า DiffusionGemma ใน replay ที่บันทึกไว้นี้ แต่ DiffusionGemma คือ outlier ด้านความเร็ว: median 0.35s เทียบกับ 1.4s ของ Gemma 26B และ 10.3s ของ Qwen 35B

latency ของ Qwen นั้นไม่ควรอ่านเป็นคำตัดสินสุดท้ายของโมเดล ที่ราวสิบวินาที มันช้ากว่าการรันราวหนึ่งวินาทีของ Gemma 4 26B และเส้นทาง vLLM ที่อุ่นแล้วต่ำกว่าหนึ่งวินาทีของ DiffusionGemma มาก แต่ผมยังเชื่อว่ามีพื้นที่ปรับปรุง Qwen 3.6 35B-A3B ด้วยการตั้งค่า vLLM ที่ดีกว่า สัญญาณคุณภาพแข็งแกร่งพอที่ serving stack ควรได้รับการ tuning เพิ่มก่อนที่เราจะมองช่องว่าง latency ว่าถาวร

โมเดลใหม่ไม่ชนะผู้นำก่อนหน้าด้านความแม่นยำของ action แรกแบบเข้ม สัญญาณที่แข็งแรงกว่าของพวกมันคือเชิงปฏิบัติการ: DiffusionGemma เร็วจริงผ่าน vLLM และมี vision, Gemma 4 12B Coder เบาและ parse ได้, North Mini Code หนักแต่ parse ได้เช่นกันเมื่อรูปแบบ action native ของมันผ่านได้ ทั้งสามต้องทำงานกับโพรมต์ก่อนจะท้าทายการรัน Qwen, MiniMax, Sonnet หรือ Nemotron รุ่นเก่าด้านการเลือก action

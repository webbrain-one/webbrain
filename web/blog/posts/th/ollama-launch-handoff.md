---
title: >
  WebBrain มีระบบส่งต่อจาก Ollama launch แล้ว
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  ระบบส่งต่อจาก Ollama launch แบบใหม่สามารถตั้งค่า WebBrain ให้ใช้โมเดล Ollama ในเครื่องได้จากคำสั่ง terminal เพียงคำสั่งเดียว การผสานรวมนี้ยังไม่ได้รวมอยู่ใน Ollama upstream แต่ใช้งานได้วันนี้จาก branch esokullu/ollama ขณะที่เราเดินหน้าไปสู่การผสานรวมอย่างเป็นทางการ
excerpt: >
  ตอนนี้ WebBrain สามารถตั้งค่าได้จากคำสั่ง launch ของ Ollama: เลือกโมเดลในเครื่อง เปิดหน้าส่งต่อของ WebBrain ยืนยัน prompt ในเบราว์เซอร์ แล้วส่วนขยายจะสลับไปใช้ Ollama โดยอัตโนมัติ ยังไม่ได้อยู่ใน Ollama upstream แต่คุณลองได้จาก branch วันนี้
titleTag: >
  ประกาศระบบส่งต่อจาก Ollama launch ของ WebBrain - บล็อก WebBrain
ogTitle: >
  WebBrain มีระบบส่งต่อจาก Ollama launch แล้ว
ogDescription: >
  ลองระบบส่งต่อ WebBrain แบบใหม่จาก branch ที่ fork มาจาก Ollama ขณะที่เราเดินหน้าไปสู่การผสานรวมใน Ollama upstream
twitterTitle: >
  WebBrain มีระบบส่งต่อจาก Ollama launch แล้ว
twitterDescription: >
  คำสั่งเดียวสามารถส่งโมเดล Ollama ในเครื่องให้ WebBrain และเปิดใช้งานในเบราว์เซอร์ส่วนขยายได้
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  เรามีสระบบส่งต่อ WebBrain ที่ใช้งานได้จริงเป็นครั้งแรกสำหรับ **Ollama launch** จาก build Ollama ในเครื่อง คุณรันคำสั่งเดียว เลือกโมเดล อนุมัติ prompt ในเบราว์เซอร์ของ WebBrain แล้ว WebBrain จะสลับผู้ให้บริการในเครื่องไปเป็นโมเดล Ollama ตัวนั้น ยังไม่ได้รวมเข้ากับ Ollama upstream ตอนนี้ติดตั้งได้จาก [branch codex/ollama-webbrain-launch-handoff ของ esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) เราหวังว่า Ollama จะนำไปรวมใน upstream
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="โลโก้ WebBrain หัวใจ และโลโก้ Ollama สำหรับประกาศระบบส่งต่อจาก Ollama launch">
  <figcaption>ตอนนี้ WebBrain สามารถรับรายละเอียดการตั้งค่า Ollama ในเครื่องได้จากคำสั่ง launch ของ Ollama</figcaption>
</figure>

## ระบบส่งต่อทำงานอย่างไร

WebBrain รองรับ Ollama เป็นผู้ให้บริการแบบ OpenAI-compatible ในเครื่องอยู่แล้ว ระบบส่งต่อแบบใหม่นี้ช่วยขจัดความยุ่งยากของหน้าตั้งค่าในการตั้งค่าดังกล่าว

แทนที่จะเปิดหน้าตั้งค่า WebBrain พิมพ์ base URL ในเครื่อง เลือกโมเดล และตรวจสอบ context window ด้วยมือ Ollama สามารถเปิด launch URL ของ WebBrain ที่แนบค่าที่ถูกต้องมาเรียบร้อยแล้ว:

- โมเดล Ollama ที่เลือก
- base URL แบบ OpenAI-compatible ในเครื่อง เช่น `http://127.0.0.1:11434/v1`
- context window ที่ตรวจพบ
- ตัวระบุแหล่งที่มาเพื่อให้ WebBrain ทราบว่าสิ่งนี้มาจาก Ollama

จากนั้น WebBrain จะขอยืนยันหนึ่งครั้งในเบราว์เซอร์ก่อนอัปเดตผู้ให้บริการ Ollama ในเครื่องและเปิดใช้งาน

## ลองใช้จาก branch

การผสานรวมนี้ไม่ได้เป็นส่วนหนึ่งของ build Ollama upstream อย่างเป็นทางการ ณ เวลาที่เขียนโพสต์นี้ หากต้องการลองตอนนี้ ให้ build จาก branch:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

เริ่ม Ollama โดยอนุญาต origins ของส่วนขยายเบราว์เซอร์ สิ่งนี้จำเป็นเพราะ WebBrain ทำงานจาก origin `chrome-extension://` หรือ `moz-extension://` และ Ollama ปกป้อง HTTP API ในเครื่องด้วย allowlist ของ origin:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

จากนั้น ในอีก terminal หนึ่ง:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

คุณควรเห็นผลลัพธ์แบบนี้:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## หน้าตาเป็นอย่างไร

launch URL จะเปิด WebBrain และถามว่าจะตั้งค่าส่วนขยายสำหรับโมเดล Ollama ที่เลือกหรือไม่

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="กล่องโต้ตอบยืนยันของ WebBrain สำหรับตั้งค่าโมเดล Ollama qwen3.5:9b">
  <figcaption>WebBrain รับโมเดล URL ผู้ให้บริการ และ context window จากระบบส่งต่อ Ollama launch</figcaption>
</figure>

หลังยืนยัน WebBrain จะแสดงข้อความความสำเร็จบนหน้า

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="ข้อความตั้งค่าสำเร็จของ WebBrain หลังยอมรับระบบส่งต่อ Ollama">
  <figcaption>ส่วนขยายยืนยันว่าโมเดล Ollama ถูกตั้งค่าและพร้อมใช้งานแล้ว</figcaption>
</figure>

เปิดแผง WebBrain แล้วผู้ให้บริการที่ใช้งานอยู่คือ `Ollama (Local)`

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="แผงด้านข้าง WebBrain ใช้ผู้ให้บริการ Ollama ในเครื่องขณะกำลังตอบ">
  <figcaption>WebBrain ใช้ผู้ให้บริการ Ollama ในเครื่องจากแผงด้านข้าง</figcaption>
</figure>

จากนั้นโมเดลจะตอบกลับจาก Ollama server ในเครื่องของคุณ

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="แผงด้านข้าง WebBrain แสดงการตอบกลับจากโมเดล Ollama qwen3.5:9b ในเครื่อง">
  <figcaption>โมเดล Ollama ในเครื่องตอบกลับภายใน WebBrain หลังการส่งต่อ</figcaption>
</figure>

## ทำไมเรื่องนี้ถึงสำคัญ

เอเจนต์เบราว์เซอร์ในเครื่องควรให้ความรู้สึกเป็นของในเครื่องจนถึงแก่น หากติดตั้งโมเดล Ollama ไว้แล้ว WebBrain ไม่ควรบังคับให้คุณคัดลอก URL ผู้ให้บริการ หรือจับคู่ชื่อโมเดลด้วยตนเอง ระบบส่งต่อทำให้ Ollama เป็นที่ที่คุณเลือกโมเดล และ WebBrain เป็นที่ที่คุณใช้ในเบราว์เซอร์

นี่ยังเป็นวงจรโอเพนซอร์สที่ดีกว่า: Ollama ให้บริการโมเดล WebBrain ควบคุมเบราว์เซอร์ และผู้ใช้ยังคงตรวจสอบและโฮสต์ทั้งสองส่วนด้วยตนเองได้

การนำไปใช้ปัจจุบันอยู่บน [branch codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff) เราหวังว่ามันจะได้เข้าสู่ Ollama หลัก เพื่อให้การตั้งค่า WebBrain กลายเป็นเส้นทางปกติ `ollama launch webbrain --model ...` สำหรับทุกคน

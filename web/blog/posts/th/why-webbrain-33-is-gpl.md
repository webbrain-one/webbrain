---
title: >
  ทำไม WebBrain 33.0.0 ถึงเป็น GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 เผยแพร่ภายใต้ GPL-3.0-or-later เพราะส่วนขยายมัดรวมรันไทม์ WebAssembly ของ Xapian/libzim สำหรับการค้นหาข้อความเต็มรูปแบบใน ZIM ของ Wikipedia เวอร์ชันก่อน 33.0.0 ยังคงเป็น MIT
excerpt: >
  33.0.0 เป็น GPL เพราะการค้นหาข้อความเต็มรูปแบบของ Wikipedia ในส่วนขยายต้องมียรันไทม์ GPL อยู่ในแพ็กเกจ แท็กก่อนหน้ายังคงเป็น MIT
titleTag: >
  ทำไม WebBrain 33.0.0 ถึงเป็น GPL - บล็อก WebBrain
ogTitle: >
  ทำไม WebBrain 33.0.0 ถึงเป็น GPL
ogDescription: >
  เราเปลี่ยนสัญญาอนุญาตของ 33.0.0 เป็น GPL-3.0-or-later หลังมัดรวมรันไทม์ Wasm ของ Xapian/libzim สำหรับการค้นหา Wikipedia แบบออฟไลน์ เวอร์ชันเก่ากว่ายังคงเป็น MIT
twitterTitle: >
  ทำไม WebBrain 33.0.0 ถึงเป็น GPL
twitterDescription: >
  การค้นหาข้อความเต็มรูปแบบใน ZIM ของ Wikipedia ต้องมียรันไทม์ GPL ในแพ็กเกจ Chrome และ Firefox นั่นคือเหตุผลที่ 33.0.0 เป็น GPL
keywords:
  - WebBrain
  - GPL
  - GPL-3.0
  - open source license
  - Xapian
  - libzim
  - Wikipedia offline
  - Apocalypse Mode
tags:
  - GPL
  - Xapian
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 33.0.0 อยู่ภายใต้ GPL-3.0-or-later** เวอร์ชันที่ติดแท็กก่อนหน้านั้นยังคงเป็น MIT
---

ตัวอ่าน Wikipedia ของ Apocalypse Mode ต้องการการค้นหาข้อความเต็มรูปแบบจริง ๆ ในอาร์ไคฟ์ ZIM ไม่ใช่แค่การค้นหาชื่อหัวข้อ วิธีเดียวที่ใช้ได้ในการสอบถามดัชนี Xapian ภายในไฟล์เหล่านั้น บนเบราว์เซอร์ คือ [libzim](https://github.com/openzim/libzim) ที่คอมไพล์เป็น WebAssembly รันไทม์นั้นเป็น GPL เมื่อถูกมัดรวมและเชื่อมเข้ากับแพ็กเกจ Chrome และ Firefox งานที่รวมกันจะต้องเผยแพร่ภายใต้ข้อกำหนด GPL ที่เข้ากันได้ สวิตช์ตั้งค่าที่ซ่อน Apocalypse Mode ไม่ได้เปลี่ยนสัญญาอนุญาตของสิ่งที่ถูกเผยแพร่ไปแล้ว

เวอร์ชันที่ใช้คือ GPL-3.0-or-later เพราะ javascript-libzim เป็น GPL-3.0-or-later ขณะที่ libzim และ Xapian เป็น GPL-2.0-or-later และ "or later" ทำให้ทั้งสองขยับขึ้นเวอร์ชันได้ GPL-3.0 ยังเข้ากันได้กับไลบรารี Apache-2.0 ที่เราเผยแพร่อยู่แล้ว

เซิร์ฟเวอร์ MCP และปลั๊กอิน LM Studio ยังคงเป็น MIT ไฟล์ของบุคคลที่สามยังคงมีประกาศสัญญาอนุญาตของตัวเอง แต่ละเวอร์ชัน 33.x เผยแพร่ซอร์สโค้ดที่สอดคล้องกับ Wasm ที่มัดรวมไว้ บันทึกฉบับเต็มอยู่ใน [บันทึกการตัดสินใจด้านสัญญาอนุญาต](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md)

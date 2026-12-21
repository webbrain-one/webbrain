---
title: >
  Mozilla นำ WebBrain ลงใน Developer Spotlight
slug: mozilla-developer-spotlight
sortOrder: -490
date: 2026-11-20
readTime: 3 min read
description: >
  Mozilla ยก WebBrain ขึ้น Developer Spotlight ครอบคลุม AI แบบโลคัลในเบราว์เซอร์ เหตุผลด้านความเป็นส่วนตัวของโมเดลออฟไลน์ และ Apocalypse Mode
excerpt: >
  Scott DeVaney สนทนากับ Emre Sokullu เกี่ยวกับการรัน AI แบบโลคัลในเบราว์เซอร์ เหตุใดเนื้อหาหน้าเว็บจึงควรอยู่บนอุปกรณ์ของคุณ และฟีเจอร์ที่ถูกถามถึงมากที่สุด: Apocalypse Mode
titleTag: >
  Mozilla นำ WebBrain ลงใน Developer Spotlight - บล็อก WebBrain
ogTitle: >
  Mozilla นำ WebBrain ลงใน Developer Spotlight
ogDescription: >
  Developer Spotlight ของ Mozilla ครอบคลุมแนวทาง local-first ของ WebBrain สำหรับ AI ในเบราว์เซอร์ พร้อม Wikipedia ออฟไลน์และ Apocalypse Mode
twitterTitle: >
  Mozilla นำ WebBrain ลงใน Developer Spotlight
twitterDescription: >
  Mozilla ยก WebBrain ขึ้น Developer Spotlight: โมเดลโลคัล ข้อมูลการเรียกดูที่เป็นส่วนตัว และ Apocalypse Mode สำหรับสถานการณ์ฉุกเฉินแบบออฟไลน์
keywords:
  - WebBrain
  - Mozilla
  - Firefox
  - Developer Spotlight
  - local LLM
  - browser agent
  - privacy
  - Apocalypse Mode
  - open source
tags:
  - Mozilla
  - Firefox
  - Developer Spotlight
lede: >
  Mozilla เผยแพร่ [Developer Spotlight เกี่ยวกับ WebBrain](https://blog.mozilla.org/addons/2026-11-20/developer-spotlight-webbrain/) ในสัปดาห์นี้ Scott DeVaney สนทนากับ Emre Sokullu เกี่ยวกับการรัน AI แบบโลคัลในเบราว์เซอร์ เหตุผลด้านความเป็นส่วนตัวของโมเดลออฟไลน์ และฟีเจอร์ที่ถูกถามถึงมากที่สุด: Apocalypse Mode
---

## Spotlight นี้ครอบคลุมอะไรบ้าง

บทความเปิดด้วยประเด็นความเป็นส่วนตัวที่อยู่เบื้องหลัง WebBrain ส่วนขยายนี้รัน LLM แบบโลคัล ดังนั้นเนื้อหาหน้าเว็บและข้อมูลส่วนตัวที่คุณแบ่งปันจะคงอยู่ในอุปกรณ์ของคุณ แทนที่จะถูกส่งไปยังผู้ให้บริการคลาวด์ Mozilla ระบุว่า WebBrain ถูกออกแบบมาสำหรับเครื่องที่มี RAM อย่างน้อย 16 GB หรือ GPU ที่มี VRAM 16 GB และชวนผู้อ่านไปดู [repo GitHub](https://github.com/webbrain-one/webbrain) สำหรับเอกสารด้านความเป็นส่วนตัวฉบับสมบูรณ์

> เมื่อคุณถามสิ่งใด ๆ กับผู้ให้บริการคลาวด์ สิ่งนั้นไม่ได้ถูกเข้ารหัสแบบ end-to-end และสิ่งที่คุณแบ่งปันอาจเป็นเรื่องใกล้ชิดและส่วนตัวมาก ซึ่งนั่นเป็นเรื่องแย่ ข้อมูลสุขภาพ การเงิน ชีวิตส่วนตัว
>
> *Emre Sokullu ใน Developer Spotlight ของ Mozilla*

จากนั้น Scott พาไปชมทีละขั้นว่า WebBrain ทำอะไรได้บ้างบนหน้าเว็บทั่วไป มันสามารถสรุปบทความยาว วิเคราะห์รูปภาพ เสนอให้ดาวน์โหลดสื่อในเว็บไซต์วิดีโอ และรับงานซ้ำ ๆ บนหน้าเว็บ เช่น การมีปฏิสัมพันธ์บน GitHub และโซเชียลมีเดียมันยังเรียนรู้รายละเอียดที่คุณชอบสำหรับฟอร์ม เช่น ชื่อผู้ใช้หรืออีเมล และเก็บความจำนั้นไว้ในเครื่องด้วย

Mozilla ยังกล่าวถึงแผนฟรีและตัวเลือกในการเชื่อมต่อบัญชี AI แบบชำระเงินที่คุณใช้อยู่แล้ว และยังแนะนำ Apocalypse Mode อย่างจริงจัง: แชท LLM ออฟไลน์ที่จับคู่กับ Wikipedia ออฟไลน์และแหล่งข้อมูลทางการแพทย์ สร้างมาสำหรับสถานการณ์ฉุกเฉิน อินเทอร์เน็ตล่ม และสถานที่ที่ไม่มีเครือข่าย

## ทำไมเรื่องนี้จึงสำคัญ

เมื่อเราเริ่มสร้าง WebBrain เราอยากท้าทายสมมติฐานว่าเอเจนต์ AI ที่ทรงพลังต้องทำงานบนคลาวด์ เราเชื่อว่าอนาคตของการท่องเว็บด้วย AI จะเป็นแบบโอเพนซอร์ส local-first และใส่ใจความเป็นส่วนตัว โดยไม่ลดทอนสิ่งที่เอเจนต์ทำได้

การได้เห็น Mozilla อธิบายแนวคิดนั้นต่อชุมชน add-on ของตัวเองคือช่วงเวลาที่น่ายกย่องของโครงการ ทั้งยังนำเสนอส่วนขยาย Firefox ให้แก่ผู้คนที่ไม่เพิกเฉยต่อเว็บแบบเปิด ซึ่งนั่นคือจุดที่เราอยากอยู่พอดี

ขอขอบคุณ Scott และทีม Mozilla เป็นอย่างสูงสำหรับ spotlight นี้ และขอบคุณทุกคนที่มีส่วนร่วมใน WebBrain

อ่านเรื่องเต็ม: [Developer Spotlight: WebBrain](https://blog.mozilla.org/addons/2026-11-20/developer-spotlight-webbrain/) บน Mozilla Add-ons Blog

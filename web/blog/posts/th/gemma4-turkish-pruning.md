---
title: >
  การตัดแต่ง Gemma 4 26B-A4B ให้รันบน GPU ขนาดเล็ก
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  การตัดแต่ง expert ของ Gemma 4 26B-A4B ในทางปฏิบัติ: ลบ expert ที่ถูกกระตุ้นต่ำสำหรับเวิร์กโหลดตุรกี+อังกฤษ แล้วกู้คืนคุณภาพด้วยการรักษา LoRA สั้น ๆ
excerpt: >
  Router hook + เทเลเมทรีการกระตุ้น expert + การลบ long tail แบบผ่าตัด + การรักษา LoRA สั้น ๆ รันเบื้องต้น: 128→101 expert ต่อ layer, 26B→21B พารามิเตอร์, ~11 GB ที่ GGUF 4-bit พร้อมความคล่องแคล่วภาษาตุรกีและประสิทธิภาพโค้ดที่มั่นคง
cardTitle: >
  การตัดแต่ง Gemma 4 26B-A4B เพื่อ GPU ขนาดเล็ก: ศัลยกรรม MoE ที่ให้ภาษาตุรกีมาก่อน แต่ไม่ผูกกับภาษา
titleTag: >
  การตัดแต่ง Gemma 4 26B-A4B เพื่อ GPU ขนาดเล็ก: ให้ภาษาตุรกีมาก่อน ไม่ผูกกับภาษา - บล็อก WebBrain
ogTitle: >
  การตัดแต่ง Gemma 4 26B-A4B เพื่อ GPU ขนาดเล็ก
ogDescription: >
  128→101 expert/layer, 26B→21B พารามิเตอร์, ~11 GB GGUF 4-bit Router hook + การลบ expert long tail + การรักษา LoRA สั้น ๆ
twitterTitle: >
  การตัดแต่ง Gemma 4 26B-A4B เพื่อ GPU ขนาดเล็ก
twitterDescription: >
  PoC ที่ให้ภาษาตุรกีมาก่อน วิธีการไม่ผูกกับภาษา: เทเลเมทรี router, การตัดแต่ง expert แบบผ่าตัด, การกู้คืน LoRA สั้น ๆ
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  ผมกำลังตัดแต่ง Gemma 4 26B-A4B ของ Google สำหรับการนำไปใช้ในภาษาตุรกี + อังกฤษ พิสูจน์แนวคิดให้ภาษาตุรกีมาก่อน แต่วิธีการไม่ผูกกับภาษา: วัดว่า expert ใดถูกใช้งานจริง ลบ long tail ออก แล้วทำการรักษา LoRA สั้น ๆ เพื่อกู้คืนจากการตัดแต่ง
---

## ทำไมวิธีนี้ถึงได้ผลกับโมเดล MoE

โมเดล MoE พัฒนาความเชี่ยวชาญโดยนัย ในทางปฏิบัติ expert ของ Gemma 4 แยกตัวกันอย่างเงียบ ๆ ตามสคริปต์และรูปแบบ: อักขระ CJK, ซีริลลิก, เทวนาครี, อักษรอาหรับ, ฮันกึล และอื่น ๆ สำหรับเวิร์กโหลดภาษาตุรกี + อังกฤษ expert จำนวนหนึ่งอย่างมีนัยสำคัญแทบไม่ถูกกระตุ้นเลย

## วิธีการ

- ติด hook ที่ router และเก็บสถิติการกระตุ้นราย expert บนข้อมูลที่เน้นภาษาตุรกี + โค้ด + คณิตศาสตร์ + เว็บ
- ตัดแต่ง expert long tail ที่ประโยชน์ต่ำอย่างแม่นยำแบบผ่าตัดในระดับ layer
- รันการรักษา LoRA สั้น ๆ บนข้อมูลคำสั่งภาษาตุรกีเพื่อให้โมเดลปรับตัวกับชุด expert ที่ลดลง

## ผลลัพธ์เบื้องต้น

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> experts ต่อ layer</li>
        <li><strong>26B → 21B</strong> พารามิเตอร์ (เล็กลง ~<strong>21%</strong>)</li>
        <li>ขนาด GGUF 4-bit: ~<strong>11 GB</strong></li>
        <li>พอดีกับ GPU <strong>24 GB</strong>; เป็นไปได้บน <strong>12 GB</strong> ด้วย <strong>IQ4_XS</strong></li>
        <li>ความคล่องแคล่วภาษาตุรกี + โค้ด + ความรู้ทั่วไป ยังมั่นคงจากการตรวจสอบในทางปฏิบัติ</li>
      </ul>
</div>

## ทำไมต้องตัดแต่ง + รักษา แทนการเทรนใหม่หรือ finetune เฉย ๆ?

**การ pretrain ตั้งแต่เริ่มต้น** ใช้เวลาหลายเดือนและงบขนาดใหญ่ และทิ้งคุณค่า pretraining ของ Gemma ไป **การ finetune อย่างเดียว** ยังคงโมเดลเต็มรูปน้ำหนักมากไว้ ส่วน **ตัดแต่ง + รักษา** จะคงฐานที่มีคุณค่าไว้และลบสิ่งที่ไม่ถูกใช้ในการปรับใช้นี้

## ทำไมเรื่องนี้สำคัญต่อจากนี้

แม้ VRAM จะถูกลง เรายังต้องการโมเดลขนาดเล็กเฉพาะทางที่รันคู่ขนานกัน (planner, vision, coder) การตัดแต่งคือเครื่องมือเชิงปฏิบัติการที่ใช่: เริ่มจากฐานที่แข็งแรง เก็บเฉพาะสิ่งที่ตอบโจทย์งาน

ลิงก์โมเดล: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

แท็ก: #LLM #MoE #Pruning

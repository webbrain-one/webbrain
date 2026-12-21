---
title: >
  อัปเดตบริการ: WebBrain Compass กลับมาใช้งานได้อีกครั้งหลังปัญหา upstream ของ Novita
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  อัปเดตสถานะโดยย่อเกี่ยวกับการหยุดชะงักชั่วคราวของ WebBrain Compass ซึ่งมีสาเหตุจากปัญหาโครงสร้างพื้นฐานที่ฝั่ง Novita และตอนนี้ได้รับการแก้ไขแล้ว
excerpt: >
  ข้อผิดพลาดเป็นช่วง ๆ ที่ส่งผลกระทบต่อ WebBrain Compass ได้รับการแก้ไขแล้ว หลังจากปัญหาโครงสร้างพื้นฐาน upstream ที่ Novita บริการกลับมาเป็นปกติ
titleTag: >
  อัปเดตบริการ: WebBrain Compass กลับมาใช้งานได้อีกครั้ง - บล็อก WebBrain
ogTitle: >
  อัปเดตบริการ: WebBrain Compass กลับมาใช้งานได้อีกครั้ง
ogDescription: >
  WebBrain Compass กลับมาทำงานได้เต็มรูปแบบอีกครั้งหลังจากความติดขัดชั่วคราวกับผู้ให้บริการโครงสร้างพื้นฐานของเราอย่าง Novita
twitterTitle: >
  อัปเดตบริการ: WebBrain Compass กลับมาใช้งานได้อีกครั้ง
twitterDescription: >
  ปัญหาการเชื่อมต่อ WebBrain Compass ชั่วคราวซึ่งเกิดจากข้อผิดพลาด upstream ของ Novita ได้รับการแก้ไขแล้ว
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  หากคุณพบข้อผิดพลาดด้านการเชื่อมต่อหรือการหมดเวลา (timeout) กับ WebBrain Compass ในช่วงสองสามวันที่ผ่านมา คุณไม่ได้อยู่คนเดียว ปัญหา upstream ที่ Novita ผู้ให้บริการโครงสร้างพื้นฐานสำหรับการทำ inference แบบโฮสต์ของเรา ส่งผลให้เกิดความติดขัดเป็นช่วง ๆ กับทราฟฟิกของ Compass ปัญหาต้นเหตุได้รับการระบุและแก้ไขแล้ว และ Compass กลับมาทำงานอย่างเสถียรเป็นปกติ
---

## เกิดอะไรขึ้น

WebBrain Compass คือบริการ routing แบบโฮสต์ของเรา ซึ่งออกแบบมาเพื่อให้ผู้ใช้สามารถทดสอบและเรียกใช้ WebBrain ได้ทันทีโดยไม่ต้องใช้ฮาร์ดแวร์ GPU ในเครื่องหรือ API key ของตนเอง ส่วน inference ที่รองรับบริการนี้ถูกโฮสต์อยู่บนโครงสร้างพื้นฐานของ Novita

ในช่วงต้นสัปดาห์นี้ Novita ประสบเหตุข้อผิดพลาดของแพลตฟอร์ม upstream ซึ่งทำให้การเชื่อมต่อหลุดเป็นครั้งคราว เวลาตอบสนองถดถอย และ inference ล้มเหลวสำหรับคำขอที่ถูกรouting ผ่าน Compass แม้จะไม่ใช่การดับทั้งหมด แต่ก็หมายความว่าหลายเซสชันล้มเหลวกลางเทิร์นหรือไม่สามารถเชื่อมต่อไปยัง worker ระยะไกลได้

## สถานะปัจจุบัน

Novita ได้แก้ไขเหตุการณ์นี้แล้ว และข้อมูล telemetry ของเรา ยืนยันว่า อัตราความสำเร็จของคำขอ จำนวนข้อผิดพลาด และเวลาแฝงของการตอบสนอง กลับสู่ระดับพื้นฐานแล้ว ทุก endpoint ของ WebBrain Compass มีสุขภาพดี

หากคุณนำ API key ของตนเองมาใช้งาน (ผ่าน OpenRouter, Anthropic, OpenAI ฯลฯ) หรือเรียกใช้ WebBrain ทั้งหมดด้วยโมเดลในเครื่องผ่าน Ollama, LM Studio หรือ vLLM การตั้งค่าของคุณจะทำงานในเครื่องหรือเชื่อมต่อตรงไปยังผู้ให้บริการที่คุณเลือก ดังนั้นคุณจึงไม่ได้รับผลกระทบจากเหตุการณ์นี้เลย

ขอบคุณสำหรับความอดทนของคุณในขณะที่ปัญหานี้ได้รับการแก้ไข หากคุณพบปัญหาใดๆ ที่ยังคงอยู่ แจ้งเราได้ที่ [GitHub](https://github.com/webbrain-one/webbrain/issues) หรือติดต่อเราใน Discord

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status

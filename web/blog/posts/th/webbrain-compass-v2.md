---
title: >
  WebBrain Compass Tiny v2: โมเดลขนาดเล็ก กำหนดเส้นทางเครื่องมือได้คมชัดยิ่งขึ้น
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  ทำความรู้จัก WebBrain Compass Tiny v2 โมเดลกำหนดเส้นทางเครื่องมือที่สร้างบน MiniCPM5-2B เปรียบเทียบผลลัพธ์แบบ BF16 รวมกับโมเดลอื่นอีก 11 ตัว รวมถึงโมเดลอ้างอิงที่ใหญ่กว่า
excerpt: >
  สร้างบน MiniCPM5-2B Compass Tiny v2 ทำได้ 16 แอ็กชันที่ตรงเป๊ะ และ 41 การจับคู่ตระกูลเครื่องมือจาก 89 สถานการณ์ ก้าวที่สดใสสู่การผสานเข้ากับ WebBrain
titleTag: >
  WebBrain Compass Tiny v2: การกำหนดเส้นทางเครื่องมือบนฐาน MiniCPM5 - บล็อก WebBrain
ogTitle: >
  ทำความรู้จัก WebBrain Compass Tiny v2
ogDescription: >
  โมเดลกำหนดเส้นทางเครื่องมือขนาดเล็กและเฉพาะทาง: 16/89 แอ็กชันตรงเป๊ะ และ 41/89 การจับคู่ตระกูลเครื่องมือในเกณฑ์ทดสอบ Compact routing ของเรา
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **ขอแนะนำ WebBrain Compass Tiny v2** โมเดลขนาดเล็กตัวใหม่ของเราสำหรับเลือกเครื่องมือเบราว์เซอร์ของ WebBrain พร้อมอาร์กิวเมนต์ของเครื่องมือเหล่านั้น สร้างบน MiniCPM5-2B และแสดงพัฒนาการด้านการกำหนดเส้นทางอย่างมหาศาลเมื่อเทียบกับโมเดลพื้นฐาน เราคาดว่าจะผนวกเข้า WebBrain เร็ว ๆ นี้ โดยอยู่ภายใต้การตรวจสอบขณะทำงานและการตรวจสอบก่อนออกเวอร์ชัน
---

## การอัปเกรดที่เน้นเฉพาะด้าน

Compass Tiny v2 คือการปรับแต่งแบบ LoRA ของ [MiniCPM5-2B จาก OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B) ซึ่งมีพารามิเตอร์ประมาณ 2.6B เราฝึกโมเดลนี้เป็นเวลา 1 epoch บนข้อมูลที่ตรวจสอบแล้ว 7,311 ตัวอย่าง โดยแยก 213 ตัวอย่างไว้ใช้ตรวจสอบ ความสามารถของมันคือการกำหนดเส้นทางเครื่องมือเฉพาะทาง ไม่ใช่การทดแทนตัววางแผนอเนกประสงค์

เมื่อเทียบกับโมเดลพื้นฐานที่ทดสอบแยกกัน โมเดล BF16 แบบรวมขยับจาก **9 เป็น 16 แอ็กชันตรงเป๊ะ** และจาก **21 เป็น 41 การจับคู่ตระกูลเครื่องมือ** ส่วนความครอบคลุมของการเรียกแบบมีโครงสร้างลดลงจาก 96 เป็น 94 จาก 100

## เปรียบเทียบครั้งเดียว ครบทุกโมเดล

เรียงตามแอ็กชันตรงเป๊ะแบบเข้ม แล้วตามด้วยการจับคู่แบบหลวม เราใส่โมเดล Qwen ที่ใหญ่กว่าไว้เป็นจุดอ้างอิง ทั้งสองคอลัมน์แถบใช้สเกล 0–89 เหมือนกัน

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="แผนภูมิเปรียบเทียบโมเดล เลื่อนแนวนอนเพื่อดูทุกคอลัมน์">
<table>
<thead><tr><th scope="col">โมเดล</th><th scope="col">พารามิเตอร์</th><th scope="col">การเรียกแบบมีโครงสร้าง</th><th scope="col">แอ็กชันตรงเป๊ะแบบเข้ม</th><th scope="col">การจับคู่ตระกูลเครื่องมือแบบหลวม</th><th scope="col">อัตราการจับคู่แบบหลวม</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>BF16 รวม · ใหม่</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B ตามที่รายงาน</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>โมเดลพื้นฐานของ Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">พรอมต์ในเทิร์นแรก 100 รายการ; สถานการณ์แอ็กชันถัดไปที่ให้คะแนน 89 รายการ โหมดเข้มต้องตรงกับเครื่องมืออ้างอิงและอาร์กิวเมนต์ โหมดหลวมยังนับคะแนนให้การจับคู่เฉพาะชื่อและข้อความเทอร์มินัลที่เทียบเท่า การเรียกแบบมีโครงสร้างวัดรูปแบบ ไม่ใช่ความถูกต้อง แถบแสดงจำนวน ไม่ใช่ความสำเร็จของงานเบราว์เซอร์ที่รันจริง บนหน้าจอแคบให้เลื่อนแผนภูมิไปด้านข้าง</figcaption>
</figure>

Compass Tiny v2 ตามหลัง Qwen3.8-27B อยู่หนึ่งการจับคู่ตรงเป๊ะ และนำหน้าสองการจับคู่ตระกูลเครื่องมือในการรันเหล่านี้—เป็นผลลัพธ์ที่สดใสทั้งที่มีจำนวนพารามิเตอร์เพียงราวหนึ่งในสิบ แต่ไม่ใช่ข้ออ้างว่ามีสมรรถนะระดับ 27B ในภาพรวม

## อะไรต่อจากนี้

[ตัวอย่างก่อนเผยแพร่เชิงวิจัยแบบ BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) เป็นส่วนตัวบน Hugging Face เรากำลังดำเนินการเรื่องความเข้ากันได้กับ ONNX ส่วนการผสานเข้าระบบนั้นวางแผนไว้ แต่ยังไม่ได้ปล่อยออกมา การตรวจสอบขณะทำงานและการเคลียร์สัญญาอนุญาตของข้อมูลฝึกยังคงเป็นเงื่อนไขบังคับ

ผลลัพธ์ชุดนี้รวบรวมจาก [การเปรียบเทียบก่อนหน้า](/blog/compact-tool-routing-models-compared) การรันโมเดลพื้นฐาน MiniCPM5 แยกของผู้เขียน และการ [รันแบบ BF16 รวมพร้อมผลลัพธ์ที่บันทึกไว้ของ Compass Tiny v2](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) แบ็กเอนด์และความละเอียดต่างกัน นี่จึงไม่ใช่การเปรียบเทียบความเร็วแบบควบคุม เราไม่ได้รันแอ็กชันในเบราว์เซอร์จริง Compass Tiny v2 ยังให้คำตอบ XML ที่ผิดรูปหนึ่งครั้ง และไม่บรรลุเป้าหมายการจับคู่แบบหลวมเชิงอะแดปเตอร์ที่เราตั้งไว้ก่อนหน้า (41 ต่อ 43) จึงยังคงสถานะเป็นการทดลอง

แท็ก: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI

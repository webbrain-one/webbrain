---
title: >
  Liquid LFM3-VL-2B ปะทะ WebBrain Compass VLD: เบนช์มาร์กวันเปิดตัว
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  เรานำ LFM3-VL-2B รุ่นใหม่จาก Liquid มาเทียบกับ WebBrain Compass VLD Tiny v5 โมเดลที่เราปรับแต่งจาก MiniCPM-V-4.7-1B ด้วยงาน BenchKit 4,857 งานต่อโมเดลในคืนที่ LFM3 เปิดตัว LFM3 ชนะหกรอบจากเก้าชุดทดสอบ
excerpt: >
  LFM3-VL-2B ชนะ Compass VLD Tiny v5 หกรอบจากเก้าชุดทดสอบด้านภาพและข้อความทั่วไป เสมอสามรอบ และไม่แพ้เลย Compass ยังเป็นโมเดลเดียวในสองตัวที่เป็นโมเดลตัดสินใจด้วย ขั้นตอนถัดไป: VLD บนฐาน LFM3
titleTag: >
  LFM3-VL-2B ปะทะ WebBrain Compass VLD Tiny v5 - บล็อก WebBrain
ogTitle: >
  Liquid LFM3-VL-2B ปะทะ WebBrain Compass VLD: เบนช์มาร์กวันเปิดตัว
ogDescription: >
  งานเดียวกัน บิลด์ llama.cpp เดียวกัน GPU เช่าเดียวกัน LFM3-VL-2B ชนะหกรอบจากเก้าชุด BenchKit เหนือ Compass ฐาน MiniCPM ของเรา Compass ยังรักษาความได้เปรียบหนึ่งอย่าง: มันเป็นโมเดลตัดสินใจด้วย
twitterTitle: >
  LFM3-VL-2B ปะทะ WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 งาน BenchKit ต่อโมเดลในวันเปิดตัว LFM3 ชนะด้านภาพและข้อความ ส่วน Compass ยังรวมการตัดสินใจไว้ในโมเดลเดียวกัน ต่อไปเราจะสร้าง VLD บนฐาน LFM3
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Liquid ปล่อย LFM3 เมื่อ 27 ตุลาคม และคืนนั้นเรานำ LFM3-VL-2B มาเทียบกับ WebBrain Compass VLD Tiny v5 โมเดลขนาดเล็กบนอุปกรณ์ที่อยู่ภายใน WebBrain** งานเดียวกัน เอนจินเดียวกัน GPU เดียวกัน: 4,857 งาน BenchKit ต่อโมเดลบน RTX A4000 ที่เช่ามา พูดกันตรง ๆ Compass แพ้: LFM3-VL-2B ชนะหกรอบจากเก้าชุดทดสอบ และ Compass ไม่ชนะเลยสักชุด Compass ยังเป็นโมเดลเดียวในสองตัวที่เป็นโมเดลตัดสินใจด้วย และนั่นกำหนดสิ่งที่เราจะสร้างถัดไป
---

## Compass คืออะไรจริง ๆ

WebBrain Compass VLD Tiny v5 ไม่ใช่โมเดลที่เราฝึกจากศูนย์ มันคือโมเดลที่เราปรับแต่งต่อจาก [MiniCPM-V-4.7-1B ของ OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B) ฝึกสองรอบบน RTX 5090 หนึ่งการ์ด รวมเวลาประมาณ 20 ชั่วโมง:

- **รอบที่ 1:** หนึ่งรอบผ่าน 344,139 ตัวอย่าง: ข้อมูลภาพหน้าจอของ WebBrain เอง, การ grounding GUI แบบ MolmoPoint, trajectory ของ WebChain และชุดข้อมูลข้อความของ Compass ใช้ LoRA (rank 64) บนทุกเชิงเส้นเลเยอร์ของโมเดลภาษา ฝึก merger จากภาพสู่ภาษาเต็มรูปแบบ และแช่แข็ง vision tower
- **รอบที่ 2:** เพิ่มอีก 51,811 ตัวอย่าง โดยเติมข้อมูลการตัดสินใจสถานะหน้า d1, สัดส่วนข้อความที่มากขึ้น และเล่นซ้ำข้อมูลด้านภาพ

ผลลัพธ์คือ checkpoint เดียวที่ทำสามงาน: วิชัน-ภาษา (อ่านภาพหน้าจอ ชี้ตำแหน่งองค์ประกอบ), ข้อความและการเรียก tool, รวมถึงการตัดสินใจ (งานเสร็จหรือยัง ตัวเลือกไหนตรงกับหน้า) นั่นคือ VLD ในชื่อ [model card](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) มีสูตรเต็มทั้งหมด

## เปรียบเทียบขนาดก่อน

สองโมเดลนี้ไม่ได้มีขนาดเท่ากัน และใช้พารามิเตอร์ในจุดที่ต่างกัน ตัวเลขเหล่านี้ดึงตรงมาจากน้ำหนักของแต่ละ checkpoint:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| จำนวนพารามิเตอร์ทั้งหมด | 1.55B | 1.92B |
| โมเดลภาษา, เลเยอร์ | 498M | 1,467M |
| โมเดลภาษา, embedding และ output head | 508M | 262M |
| ตัวเข้ารหัสภาพ | 522M | 164M |
| โปรเจกเตอร์จากภาพสู่ภาษา | 26M | 25M |
| การออกแบบโมเดลภาษา | สไตล์ Qwen3.5-0.8B: Gated DeltaNet 18 + attention เลเยอร์ 6 | LFM3: การกรองแบบสั้นมีเกท 13, attention แบบ sliding window 5 และแบบ global 6 เลเยอร์ |

LFM3-VL-2B ใหญ่กว่าราวหนึ่งในสี่โดยรวม มันลงพารามิเตอร์ในเลเยอร์โมเดลภาษาเกือบสามเท่า ขณะที่ MiniCPM ลงในวิชันเอนโค้เดอร์ราวสามเท่า จงจำข้อนี้ไว้ด้านล่าง: ชุดทดสอบที่เน้นข้อความได้เปรียบโมเดลภาษาที่ใหญ่กว่า ส่วนโมเดลที่เล็กกว่าถอดรหัสเร็วกว่า

## วิธีที่เรารัน

- **เครื่องมือรัน:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1 แบบ headless, temperature 0, 300 วินาทีต่องาน เก้าชุดทดสอบ: ด้านภาพสี่ชุด (MMVP, V* Bench, OCRBench, ChartQA) และด้านข้อความห้าชุด (sanity set ของ BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77) ChartQA, GSM8K, MMLU-Pro และ BANKING77 รันบน slice ที่กำหนดตายตัว และ BenchKit กระจาย slice ด้านภาพครอบคลุมทุกหมวด
- **เอนจิน:** ในวันเปิดตัว ไม่มีเวอร์ชัน vLLM หรือ SGLang ใดให้บริการ LFM3-VL ได้ และการซัพพอร์ตใน llama.cpp ยังเป็น pull request ที่เปิดอยู่ [#31252](https://github.com/ggml-org/llama.cpp/pull/31252) เราบิลด์ branch นั้นบน pod และมันถูกรวมเข้า llama.cpp ในภายหลังของวันเดียวกัน ทั้งสองโมเดลรันบนบิลด์เดียวนั้น น้ำหนัก BF16 พร้อมวิชันเอนโค้เดอร์ F16 รันค้างพร้อมกัน 16 คำขอ เราแปลง Compass เป็น GGUF จากน้ำหนักที่รวมแล้วด้วยตัวแปลงของ llama.cpp เอง
- **การตั้งค่า:** ปิด thinking ทั้งคู่ Compass ไม่มีโหมด thinking ส่วน LFM3 เปิดไว้เป็นค่าเริ่มต้น เราจึงปิดมันเพื่อเปรียบเทียบอย่างเท่าเทียม LFM3 คง repeat penalty ที่ Liquid แนะนำไว้ที่ 1.1 ส่วน Compass ไม่ใช้
- **ฮาร์ดแวร์:** RTX A4000 16 GB หนึ่งการ์ดบน community cloud ของ RunPod ทั้งเซสชันใช้เวลา 121 นาที รวมถึงการบิลด์ llama.cpp สองครั้ง การแปลง การรัน d1-2B ที่กล่าวถึงด้านล่าง และเวลาว่างบางส่วนตอนท้าย
- **ตรวจสอบการพอร์ต:** คะแนนแบบ thinking-off ของ LFM3 อยู่ใกล้เคียงกับ model card ของ Liquid เองภายในราวหนึ่งคะแนน: V* 79.6 vs 80.6, OCRBench 81.5 vs 82.2, ChartQA 82.0 vs 81.4 การซัพพอร์ต llama.cpp ก่อนปล่อยเวอร์ชันทำงานได้จริง

ทั้งสองโมเดลตอบงานที่เหมือนกันทุกประการ เราจึงเปรียบเทียบทีละงาน ตารางให้ผลต่างแบบจับคู่พร้อมช่วง 95% และนับว่าชนะในชุดทดสอบหนึ่งก็ต่อเมื่อช่วงนั้นอยู่ข้างเดียวของศูนย์

## ผลลัพธ์

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>ชุดทดสอบ</th><th class="num">จำนวนงาน</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>ผลต่าง (ช่วง 95%)</th><th>คำตัดสิน</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">ต่างกันน้อยเกินตัดสิน</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">ต่างกันน้อยเกินตัดสิน</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">ต่างกันน้อยเกินตัดสิน</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B ชนะหกรอบจากเก้าชุดทดสอบ สามรอบต่างกันน้อยเกินตัดสิน และ Compass ไม่ชนะเลย** [ภาคผนวก](#appendix-charts) แสดงตัวเลขเหล่านี้ในรูปกราฟ

**ช่องว่างด้านภาพมีจริง** LFM3 นำ V* Bench ซึ่งถามรายละเอียดเล็ก ๆ ในภาพความละเอียดสูง อยู่ 14 คะแนน; ChartQA 16 คะแนน; OCRBench 9 คะแนน ส่วน MMVP ซึ่งเป็นคู่ภาพที่ต่างกันเพียงรายละเอียดเดียว จบแบบเสมอ ภายใน OCRBench Compass ตามหลังมากที่สุดที่คำถามเอกสาร (65.5 vs 80.0), การดึงข้อมูลสำคัญ (64.5 vs 79.0) และคณิตศาสตร์ลายมือ (46.0 vs 70.0) มันนำในงานข้อความเชิงศิลปะ (92.0 vs 84.0) บน ChartQA ช่องว่างกว้างที่สุดที่คำถามซึ่งเครื่องสร้าง (74.4 vs 94.2) และยังคงห่าง 13 คะแนนในคำถามที่มนุษย์เขียน (56.8 vs 69.8)

**ช่องว่างด้านข้อความสอดคล้องกับขนาดโมเดลภาษา** LFM3 นำ IFEval อยู่ 14.6 คะแนน, MMLU-Pro 23.7 และ BANKING77 6.4 GSM8K คือข้อยกเว้น: เสมอกันทางสถิติ โดย Compass นำเล็กน้อยที่ 70.6 ต่อ 68.2

**ผลจากเครื่องมือรันสองอย่างมีทั้งด้านบวกและลบ** BenchKit นับทั้งสองกรณีเป็นคำตอบผิด LFM3 เขียนคำอธิบายยาวแม้ปิด thinking ราว 1,080 token ต่อคำถาม MMLU-Pro และ 52 จาก 300 คำตอบของมันเกินเพดาน 300 วินาที ส่วน Compass ที่ไม่มี repeat penalty ติดลูปการซ้ำจน BenchKit ต้องหยุด: 60 ครั้งบน IFEval และ 24 ครั้งบน GSM8K Compass ยังตอบสั้นมาก เฉลี่ย 63 token ต่อคำถาม MMLU-Pro ซึ่งเป็นส่วนหนึ่งของเหตุผลที่คะแนนต่ำที่นั่น และส่วนหนึ่งของเหตุผลที่มันเร็ว

**คิดต่อ token แล้ว Compass คือโมเดลที่เร็วกว่า** บน A4000 รันทีละคำขอ มันถอดรหัส 157 token ต่อวินาที เทียบกับ 91 ของ LFM3 เรื่องนี้สืบเนื่องจากโมเดลภาษาที่เล็กกว่า และบนเครื่องของผู้ใช้สิ่งนี้สำคัญ: Compass ตอบคำขอตัดสินใจสถานะหน้าภายในราว 0.94 วินาทีในเบราว์เซอร์ บน RTX 5090

เราปิดโหมด thinking ของ LFM3 ไว้ Liquid รายงานคะแนนที่สูงกว่าเมื่อเปิดมัน (ChartQA 92.7, V* 86.4) แลกกับ token ที่ต้องสร้างมากกว่ามาก

## นี่คือเบนช์มาร์กทั่วไป ไม่ใช่งานของ WebBrain

ชุดทดสอบของ BenchKit วัดความสามารถทั่วไปด้านภาพและข้อความ แต่งานจริงของ WebBrain แคบกว่า: ตัดสินใจว่าหน้าแสดงงานที่เสร็จแล้วหรือไม่, ชี้ถูกองค์ประกอบ, เลือก tool ของเบราว์เซอร์ให้ถูก Compass ถูกจูนมาเพื่อสิ่งเหล่านั้นโดยตรง และในการประเมินของเราเอง มันทำได้ 120 จาก 126 ในเทสต์สถานะหน้า d1 โดยไม่มีการรายงานเสร็จผิดพลาดเลย พร้อมวาง 65.5% ของคะแนนภายในระยะ 0.05 จากเป้าหมายในชุด visual grounding ของเรา เรายังไม่ได้รัน LFM3-VL-2B ในเทสต์เหล่านั้น ดังนั้นบทความนี้ไม่ได้ตัดสินว่าโมเดลไหนดีกว่าภายใน WebBrain

## Compass ยังเป็นโมเดลตัดสินใจด้วย

ความต่างที่ใหญ่กว่าอยู่ที่สิ่งที่แต่ละ checkpoint ทำ Compass คือ VLD: โมเดลเดียวกันที่อ่านภาพหน้าจอและเรียก tool ยังตอบคำถามการตัดสินใจของ WebBrain ด้วย มันให้คะแนนแต่ละตัวเลือกด้วยการตรวจสอบแบบ yes/no บวกกับ probe เล็ก ๆ ด้านบน ทั้งหมดทำงานในเบราว์เซอร์

Liquid แยกงานเหล่านี้ออกจากกัน LFM3-VL-2B คือโมเดลแชตวิชัน-ภาษา ส่วนการตัดสินใจมาจาก checkpoint แยกต่างหาก [d1-2B](https://huggingface.co/LiquidAI/d1-2B) ที่สร้างบน backbone LFM3-VL-2B เดียวกัน มันคืนความน่าจะเป็นที่สอบเทียบแล้วสำหรับทุกตัวเลือกในหนึ่งรอบโดยไม่สร้างข้อความ วันนี้ยังไม่มีโมเดลเดียวของ Liquid ที่ทำทั้งสองอย่าง

เรารัน d1-2B ด้วย ผ่าน endpoint การตัดสินใจของ llama.cpp (`/v1/systemone` การซัพพอร์ตยังอยู่ใน pull request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)) บนสี่ชุดทดสอบที่ BenchKit ให้คะแนนในโหมดตัดสินใจได้ ใช้ชุดงานเดียวกันกับด้านบน:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>ชุดทดสอบ</th><th class="num">d1-2B (ตัดสินใจ)</th><th class="num">LFM3-VL-2B (แชต)</th><th class="num">Compass v5 (แชต)</th><th class="num">ความคลาดเคลื่อนการสอบเทียบ</th><th class="num">ดีเลย์ระดับมัธยฐาน</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

คะแนนที่ดีที่สุดในแต่ละแถวถูกไฮไลต์ บน V* Bench คะแนนของ d1-2B และ LFM3-VL-2B อยู่ในช่วง 95% ของกันและกัน เราจึงทำเครื่องหมายทั้งสอง

การเลือกจากตัวเลือกที่ระบุมาคือสิ่งที่ d1 ถูกสร้างมา และมันเห็นผลชัดเจน บน BANKING77 โมเดลแชตต้องเขียนชื่อ intent หนึ่งจาก 77 ชื่อให้ถูกต้องเป๊ะ ๆ ขณะที่ d1 แค่ต้องเลือกหนึ่งตัว ความน่าจะเป็นของมันสอบเทียบได้ดี และการตัดสินใจหนึ่งครั้งใช้เวลา 120 ถึง 190 มิลลิวินาทีบน A4000 ราว 1.9 วินาทีบนภาพขนาดใหญ่ของ V* มันแพ้ LFM3 แบบแชตบน MMLU-Pro ซึ่งการเขียนเหตุผลออกมาช่วยได้

BenchKit วาง Compass ในโหมดตัดสินใจไม่ได้ เพราะ llama.cpp ให้บริการเฉพาะสถาปัตยกรรมการตัดสินใจแบบ native ผ่าน endpoint นั้น ตัวเลขการตัดสินใจของ Compass มาจากเทสต์ d1 ของเราเองด้านบน

## สิ่งที่เราได้จากเรื่องนี้

LFM3-VL-2B เป็นฐานที่แข็งแรงกว่า MiniCPM-V-4.7-1B อย่างชัดเจนในงานภาพและข้อความทั่วไป โดยใช้พารามิเตอร์มากกว่าราวหนึ่งในสี่ และความเร็วถอดรหัสราว 60% จุดแข็งของ Compass คือมันรวมการตัดสินใจไว้ในโมเดลเดียวกันแล้ว ซึ่งไลน์อัปของ Liquid ไม่ได้ทำ

ดังนั้นขั้นต่อไปคือผสานสองแนวคิดเข้าด้วยกัน: **VLD บนฐาน LFM3** คือ LFM3-VL-2B ที่ปรับแต่งด้วยสูตรของ Compass (ข้อมูลภาพหน้าจอของเรา, ชุดข้อมูลข้อความของ Compass และข้อมูลการตัดสินใจ d1) เราจะศึกษามัน และถ้ามันผ่านเทสต์การตัดสินใจ, grounding และ routing ของเราเอง รวมถึงรันได้เร็วพอในเบราว์เซอร์ เราคาดว่าจะเปลี่ยนมันให้เป็นโมเดลบนอุปกรณ์เริ่มต้นของ WebBrain เมื่อปรับแต่งเสร็จแล้ว Liquid เผยแพร่บิลด์ ONNX ของ LFM3-VL-2B ไว้แล้ว ซึ่งช่วยเรื่องเส้นทาง WebGPU

ในระหว่างนี้ LFM3-VL-2B ใช้งานได้ใน WebBrain ในฐานะโมเดลท้องถิ่นผ่าน llama.cpp อยู่แล้ว

## ภาคผนวก: กราฟ

<figure class="bench-fig" id="chart-difference">
<h3>A. ผลต่างรายชุดทดสอบ</h3>
<figcaption>LFM3-VL-2B ลบ Compass v5 เป็นคะแนน พร้อมช่วง 95% ของผลต่างรายงาน ด้านขวาของศูนย์เป็นประโยชน์ต่อ LFM3 นับว่าชนะในชุดทดสอบก็ต่อเมื่อช่วงนั้นอยู่ข้างเดียวของศูนย์</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>ต่างกันน้อยเกินตัดสิน</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B minus Compass v5 per suite, with 95% intervals</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass ดีกว่า</text>
<text class="tick" x="223.8" y="380">LFM3 ดีกว่า →</text>
<text class="grp" x="0" y="36">ภาพ</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">ข้อความ</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. คะแนนรายชุดทดสอบ</h3>
<figcaption>ความแม่นยำจาก 100 ของทั้งสองโมเดล พร้อมช่วง Wilson 95% ตัวเลขด้านขวาคือคะแนนของทั้งสอง</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Score per suite for both models, with 95% Wilson intervals</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. ภายในชุดทดสอบด้านภาพ</h3>
<figcaption>หมวดหมู่ที่ OCRBench, ChartQA และ V* Bench รายงาน จาก 100 ภายในแต่ละชุดทดสอบ แถวที่ Compass ตามหลังมากที่สุดจะอยู่ก่อน</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>Per-category scores inside OCRBench, ChartQA and V* Bench for both models</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">คณิตศาสตร์ลายมือ</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">คำถามเอกสาร</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">การดึงข้อมูลสำคัญ</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">ข้อความที่ไม่มีความหมาย</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">ลายมือ</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">ข้อความปกติ</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">ข้อความผิดปกติ</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">คำถามจากข้อความในฉาก</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">แถวตัวเลข</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">ข้อความเชิงศิลปะ</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">คำถามที่เครื่องสร้าง</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">คำถามที่มนุษย์เขียน</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">คุณลักษณะของวัตถุ</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">ตำแหน่งสัมพัทธ์</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B ในโหมดตัดสินใจ</h3>
<figcaption>โมเดลตัดสินใจของ Liquid วางข้างโมเดลแชตทั้งสองบนงานเดียวกัน จาก 100</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (โหมดตัดสินใจ)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

แท็ก: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod

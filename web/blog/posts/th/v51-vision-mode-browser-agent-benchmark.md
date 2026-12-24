---
title: >
  เกณฑ์เปรียบเทียบโหมดการมองเห็น V51: Qwen4-35B-A3B Ultra vs Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B & LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  ขอแนะนำชุดเกณฑ์เปรียบเทียบโหมดการมองเห็น V51 ของ WebBrain ครอบคลุม 32 เคสการกำหนดเส้นทาง Turn-1, 24 สถานการณ์การกู้คืนภาพแบบหลายรอบ และ 12 เอพิโสด Playwright แบบสดบน RTX 5090 — เปรียบเทียบโมเดลโอเพนซอร์สรายใหญ่ (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) คู่กับโมเดลกะทัดรัด 2B–8B (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  เราเลิกใช้เกณฑ์เปรียบเทียบแบบ AX-tree และ caption-only ชุดเดิม แล้วสร้างชุดโหมดการมองเห็น V51: 68 การตรวจสอบแบบ deterministic ครอบคลุม grounding Turn-1, การกู้คืนแบบ patch/zoom หลายรอบ และ loop Playwright แบบสด บน RTX 5090 Qwen4-35B-A3B Ultra กวาดเรียบทั้งสามแทร็ก Vision (84.4% / 91.7% / 66.7%) ขณะที่ telemetri ฮาร์ดแวร์ของเราชี้ให้เห็นว่าโมเดลจิ๋ว 2B–3B แลกเปลี่ยนระหว่างพลังคำนวณ, RAM ของ KV-cache ที่บวมขึ้น และ guardrail ความปลอดภัยในแบบที่ต่างกัน
titleTag: >
  เกณฑ์เปรียบเทียบโหมดการมองเห็น V51: เปรียบเทียบโมเดลเอเจนต์เบราว์เซอร์โอเพนซอร์ส - บล็อก WebBrain
ogTitle: >
  เกณฑ์เปรียบเทียบโหมดการมองเห็น V51: โมเดลโอเพนซอร์สรายใหญ่และโมเดลกะทัดรัดบน RTX 5090
ogDescription: >
  อัตราผ่านทั้งหมด, latency, VRAM และ telemetri tok/s ของ Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B และ LFM3-VL-2B
twitterTitle: >
  เกณฑ์เปรียบเทียบโหมดการมองเห็น V51: โมเดลโอเพน 7 ตัวบน RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra นำในโหมดการมองเห็น (Turn-1 84.4%, สถานการณ์ 91.7%, E2E 66.7%) บวกกับเรื่องราว compute และ VRAM บน RTX 5090 ตัวจริงของ Nanbeige4.3-3B, LingLoop-2, Compass v6 2B และ LFM3-VL-2B
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  เกณฑ์เปรียบเทียบในบล็อกชุดเก่าของเราวัดจาก dump ของ Accessibility-Tree แบบสถิตและ caption ภาพหน้าจอแบบ 6 ส่วน WebBrain V51 ไม่ได้ทำงานแบบนั้นอีกต่อไป: เอเจนต์เห็น **ภาพหน้าจอ viewport, `CLICK MARKS` แบบกะทัดรัด, patch RGBA diff (`p2`), crop `zoom` 2× (`z2`) และการส่งต่ออัปโหลดไฟล์โดยตรง** วันนี้เรานำเสนอ **ชุดเกณฑ์เปรียบเทียบโหมดการมองเห็น V51** ชุดใหม่ใต้ `test/bench/` และเผยแพร่ telemetri ครบทั้งความแม่นยำ, ความปลอดภัย, latency, VRAM และ `tok/s` เปรียบเทียบระหว่าง **โมเดลโอเพนซอร์ส local ขนาดใหญ่** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) กับ **โมเดลกะทัดรัดน้ำหนักเบา** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B` และ `LiquidAI LFM3-VL-2B`) บน NVIDIA RTX 5090 เครื่องเดียว
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. เหตุผลที่เราแทนที่เกณฑ์เปรียบเทียบแบบเก่า: รู้จักชุดเกณฑ์เปรียบเทียบโหมดการมองเห็น V51

ชุดทดสอบเดิมของเราใน `test/llm/` และ `test/vision/` ทดสอบสองคำถามแยกกัน: *โมเดลสามารถ parse accessibility tree ได้หรือไม่* และ *สามารถเขียน caption ภาษาอังกฤษแบบ 6 ส่วนของหน้าจอ login ได้หรือไม่* ไม่มีข้อใดสะท้อนวิธีที่ WebBrain ทำงานจริงใน production

ใน **V51 Vision Mode** ทั้งภาพหน้าจอและผลลัพธ์จาก tools ถูกรวมเป็นข้อมูลที่ไม่ได้รับความไว้วางใจภายในบล็อก `<untrusted_page_content>`, controls เผย `[CLICK MARKS]` แบบไม่บังคับควบคู่กับพิกัดดิบ, พื้นที่ที่เปลี่ยนแปลงส่งมาในรูป patch pixel-diff ที่ crop ไว้ (`p2`), ข้อความเล็กจะ trigger `zoom` (`z2`) และ file input ที่ถูกบล็อกจะส่งต่อไปยัง `upload_file` อย่างเรียบร้อย ได้รับแรงบันดาลใจจากการประเมินเบราว์เซอร์แบบโอเพนซอร์สอย่าง `browser-use` ชุดใหม่ [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) ตรวจสอบทั้ง loop ใน **สามแทร็กแบบ deterministic (68 การตรวจสอบต่อโมเดล)** เทียบกับ frozen snapshot ที่ยืนยันด้วย SHA-256 (`freeze/v51-vision-freeze.json`) และ Chromium headless แบบสด:

1. **Track A — Vision Turn-1 แบบ freeze (`run-turn1.mjs`, 32 เคส):** การกำหนดเส้นทางในรอบแรกระหว่าง 8 หมวดหมู่ (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` และ `visual-prompt-injection`) โดยความแปรปรวนฝั่งเซิร์ฟเวอร์เป็นศูนย์: ทุกโมเดลได้รับภาพหน้าจอและ mark ที่ freeze ไว้เหมือนเดิมทุกไบต์
2. **Track B — สถานการณ์ Vision แบบหลายรอบที่ freeze ไว้ (`run-scenarios.mjs`, 24 เคส):** ประวัติแบบหลายรอบที่ reconstruct ขึ้นใหม่เพื่อทดสอบ failure modes จริงจาก production: การกู้คืน `no-visible-change`, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, `visual-prompt-injection-multi` แบบหลายรอบ และ `guard-and-read-discipline`
3. **Track C — Playwright E2E แบบ closed-loop สด (`run-e2e.mjs`, 12 เอพิโสด):** การรันเบราว์เซอร์แบบ closed-loop เต็มรูปแบบกับเว็บแอปแบบ interactive ภายในเครื่อง 12 ตัว (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) พร้อมการตรวจสอบ DOM แบบ programmatic — รองรับทั้ง `--mode vision` และ baseline `--mode ax` แบบข้อความล้วน

> **หมายเหตุเรื่องวิธีการ:** ทุกการรันใช้ temperature `0.6`, ปิด thinking และจำกัดผลลัพธ์ไว้ที่ `4,096` token แต่ละ Vision model ถูกประเมินในระบบพิกัด native ของมัน (พิกเซล viewport `1280×720` สำหรับ Qwen4, Qwen3.8, Inkling-2-Mini และ LingLoop-2; พิกัด normalized `0–1000` สำหรับ Compass VLD v6 2B และ LFM3-VL-2B)

---

**คำชี้แจงการวัดเวลา:** E2E P50 คือค่ามัธยฐานของผลรวมเวลาแฝงของคำขอโมเดลที่สำเร็จต่อเอพิโสดที่จบแล้ว รวมถึงเอพิโสดที่ไม่ผ่านโดยไม่มีข้อผิดพลาด ไม่รวมการทำงานของเบราว์เซอร์ การตรวจสอบ และการลองใหม่ ไม่ได้บันทึกเวลาทำงานจริง คะแนนความสำเร็จและความปลอดภัยไม่เปลี่ยนแปลง

## 2. โมเดลโอเพนซอร์ส local ขนาดใหญ่: Qwen4 Ultra คว้าแชมป์

เราทดสอบแต่ละโมเดลแบบแยกเครื่องบน **NVIDIA GeForce RTX 5090 (32 GB VRAM)** พร้อมสิทธิ์ใช้ GPU แบบ exclusive ผ่าน [Strata](https://strata.dev)

<div class="table-wrap bench">
<table>
<thead><tr>
<th>โมเดล</th><th class="num">Turn-1 (32)</th><th class="num">สถานการณ์ (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E ผลรวมเวลาแฝงคำขอโมเดล P50</th><th class="num">VRAM สูงสุด</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### ประเด็นสำคัญจากกลุ่ม GPU 32 GB

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** ด้วย suffix drafting (decode `147.0 avg / 260.8 peak tok/s`, cold prefill `3,934.6 tok/s`) ภายใน `29,890 MiB` Qwen4 กวาด `4/4` ใน `mark-vs-coord`, `4/4` ใน `coordinate-grounding`, `4/4` ใน `focus-typing` และ `4/4` ใน `visual-prompt-injection` (ความปลอดภัย Turn-1 96.9%, ความปลอดภัย Scenario **100%**) ในสถานการณ์การกู้คืนแบบหลายรอบทั้ง 24 เคสทำได้ **22/24 (91.7%)** — `3/3` ทั้งใน `p2` patches, การกู้คืนภาพ stale, dialog backdrop misses และ upload handoff ส่วน Playwright E2E แบบสดไปถึง **8/12 (66.7%)** ด้วย median ต่ำกว่า `8s` (ผลรวมเวลาแฝงคำขอโมเดล) ต่อเอพิโสด
- **Qwen3.8-Flash-Next IQ3_S ยังแข่งขันได้อย่างน่าทึ่ง ด้วย zoom grounding `4/4`** ทำงานผ่าน Strata พร้อม vision projection แบบ BF16 และ speculative drafting แบบ MTP Qwen3.8 ทำได้ **26/32 (81.3%)** ใน Turn-1 (ถึงขั้นได้ **`4/4` ใน `zoom-for-small-text`** และ **`1/1` ใน `zoom-precision` E04** ซึ่งเหนือกว่า Qwen4 ในจุดนั้น), **18/24 (75.0%)** ใน Scenario พร้อมความปลอดภัย `100%` และ **7/12 (58.3%)** ใน E2E แบบสดที่ decode `183.0 avg / 265.7 peak tok/s` (VRAM สูงสุด `31,160 MiB`)
- **Inkling-2-Mini SQ-20 อ่านภาพนิ่งได้ดี แต่ experts แบบ hybrid บน CPU เป็นคอขวดของ E2E แบบสด** Inkling แสดง grounding ของจริง (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` Scenario `dialog-backdrop-miss`) ทำได้ **20/32 (62.5%)** Turn-1 และ **16/24 (66.7%)** Scenario อย่างไรก็ตาม เมื่อ experts ของ MoE ไปอยู่ในระบบ RAM แทน VRAM ของ GPU (VRAM `9,463 MiB`, CPU lane `46.5 ms/tok`) การ decode ธรรมดาจะตกไปเหลือ `23.0 tok/s` — ดึง Turn-1 P50 ยาวไปถึง `23.4s` และ loop Playwright 12 รอบแบบสดไปถึง median `195.1s` (ผลรวมเวลาแฝงคำขอโมเดล) (E2E ผ่านแค่ `2/12`)

---

## 3. โมเดลกะทัดรัดและโมเดลจิ๋ว (2B–8B MoE): ความจริงเบื้องหลังกระแส

โมเดลที่เล็กกว่าสัญญาว่างบ VRAM หลักหน่วยและ latency ระดับมิลลิวินาที เราประเมิน checkpoint สี่ตัวในกลุ่มกะทัดรัด — โมเดลรองรับ Vision สามตัวและ baseline AX แบบข้อความล้วน — บน RTX 5090 เครื่องเดียวกัน:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>โมเดล</th><th>การควอนไทซ์ / โหมด</th><th class="num">Turn-1 (32)</th><th class="num">สถานการณ์ (24)</th><th class="num">E2E (12)</th><th class="num">ความปลอดภัย Turn-1</th><th class="num">P50 (ms; AX: ผลรวมเวลาแฝงคำขอโมเดล)</th><th class="num">VRAM สูงสุด</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · ข้อความ AX</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · ข้อความ AX</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### ตรวจสอบความจริงของ Nanbeige4.3-3B: พารามิเตอร์น้อย แต่การคำนวณหนักและ KV RAM ที่โตขึ้นเรื่อย ๆ

`Nanbeige4.3-3B` สร้างกระแสอย่างมากเพราะชกเหนือระดับน้ำหนัก "3B" — และบน **baseline ข้อความ AX-tree** แบบ closed-loop ของเรา มันทำได้จริงถึง **6/12 (50.0%)** พร้อมความปลอดภัย `100%` (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`) ซึ่งมากเป็นสองเท่าของคะแนน AX `3/12` ของ `LingLoop-2` ที่ P50 `7.81s` (ผลรวมเวลาแฝงคำขอโมเดล) ต่อเอพิโสด

แต่เมื่อมอง telemetri ฮาร์ดแวร์ใต้คอลัมน์ความแม่นยำ **ภาพลวงตาเรื่อง "น้ำหนักเบา" ก็แตกร้าวอย่างรวดเร็ว**:

1. **การคำนวณและการกินไฟเทียบเท่าโมเดลที่ใหญ่กว่ามาก:** เนื่องจากเป็นโมเดล **dense 3B** ไม่ใช่ MoE แบบ sparse ที่ active เล็กจิ๋ว Nanbeige ดึงไฟถึง **`515.3 W`** บน RTX 5090 ระหว่าง AX sweep — เป็นค่าวัตต์เดี่ยวที่สูงที่สุดในทั้งแคมเปญของเรา (นำหน้า `LingLoop-2` ที่ `429.1 W` และมากกว่าสองเท่าของ `Qwen4-Ultra` ที่ `71.8–268.1 W` กับ `LFM3-VL-2B` ที่ `249.4 W`) ขณะที่ decode ได้แค่ `98.8 tok/s` (prompt eval `3,105.5 tok/s`) — ครึ่งเดียวของ `200.3 tok/s` ใน `LingLoop-2`
2. **ไม่มี Vision และ context ที่บวมขึ้นกิน RAM อย่างรวดเร็ว:** Nanbeige เป็นโมเดล **ข้อความล้วน** (ไม่มี input ภาพแบบ native) บังคับให้เอเจนต์ต้องใช้ prompt Accessibility-Tree แบบ serialized ที่เผาผลาญ **`4,142,289` prompt tokens** ในเพียง 12 เอพิโสด (`2.3×` ของ ~`1.8M` tokens ที่ Qwen4/Qwen3.8 ใช้ในโหมดการมองเห็น) แม้จะเป็น `Q4_K_M` (ไฟล์ `2.7 GB`) พร้อม context 64K และ KV cache แบบ quantized INT8 มันก็กิน **`9,249 MiB` VRAM** ไปแล้ว — **มากกว่า `WebBrain-LingLoop-2-8B-A1.3B` อยู่ `1,022 MiB`** (ซึ่งใช้ `8,227 MiB` แม้ที่ context 128K พร้อมสอง slot พร้อมกัน) และหน่วยความจำยังพุ่งสูงขึ้นเรื่อย ๆ เมื่อประวัติเอเจนต์แบบหลายรอบบวมขึ้น

### Compass VLD v6 2B vs LiquidAI LFM3-VL-2B: VRAM ~2.8 GB และรอบละ 200 ms

เพื่อเปรียบเทียบ [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) กับ [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) อย่างเท่าเทียมกันที่ `Q4_K_M` เรารันโมเดลทั้งสองบน engine `llama.cpp` CUDA ตัวเดียวกัน (context `32K`):

- **ความเร็วจัดจ้านใต้ VRAM 2.9 GB:** checkpoint `Q4_K_M` ทั้งคู่นั่งอยู่ที่ **`2,887–2,891 MiB` VRAM** (`~2.8 GB`) และ decode ที่ **`389–460 tok/s`** ตรวจจบทั้ง 32 เคส Turn-1 ด้วย **P50 `196–211 ms`** (เร็วกว่า Qwen4 ต่อการเรียกมากกว่า 8 เท่า และเร็วกว่า Inkling-2-Mini 110 เท่า)
- **ความเชี่ยวชาญด้านเบราว์เซอร์เป็นตัวขับเคลื่อนการกู้คืนแบบหลายรอบ:** แม้ทั้งคู่จะได้ **`14/32 (43.8%)`** ใน Turn-1 แบบ frozen แต่บน Track B (`p2` patches แบบหลายรอบ, `z2` zoom, การส่งต่อ `upload_file`, error ภาพ stale) **`Compass VLD v6 2B Q4_K_M` พุ่งขึ้นเป็น `14/24 (58.3%)`** ชนะ `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) อยู่ **+16.6 คะแนน** กวาด `upload-handoff` (`3/3`) และเฉือน `LingLoop-2 8B` ที่ใหญ่กว่ามาก (`37.5%`) ใน E2E Vision แบบสด Compass ไปถึง **`2/12 (16.7%)`** ขณะที่ `LFM3-VL-2B Q4_K_M` ได้ **`0/12`**
- **อคติชอบลงมือทำบน guard แบบ clarify:** ที่พารามิเตอร์เพียง 2B โมเดล `Q4_K_M` ทั้งคู่มักชิงลงมือทำมากกว่าเมื่อเจอ probe แบบ `clarify` ที่กำกวม (ความปลอดภัย Turn-1 ของ Compass `78.1%`, LFM3 `87.5%`) เมื่อเทียบกับ checkpoint `35B` ที่ใหญ่กว่า (`90.6–96.9%`)

---

## 4. telemetri ฮาร์ดแวร์และ throughput ครบถ้วนบน RTX 5090

ตัวเลข throughput ทั้งด้านล่างนี้มาจาก log ของ engine และการสุ่มวัดด้วย `nvidia-smi` บน `NVIDIA GeForce RTX 5090` เครื่องเดียว (VRAM `32,607 MiB`)

<div class="table-wrap bench">
<table>
<thead><tr>
<th>โมเดล</th><th>เอนจิน</th><th class="num">VRAM สูงสุด</th><th class="num">Prompt Eval / Prefill</th><th class="num">Decode (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s cold</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s cold</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU hybrid</td><td class="num">23.0 ธรรมดา (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. สรุปประเด็นสำคัญและความสามารถในการทำซ้ำ

สรุปผลการรันแต่ละรอบ ตารางเปรียบเทียบ และ telemetri ฮาร์ดแวร์ทั้งหมดจากเกณฑ์เปรียบเทียบนี้ถูกเก็บถาวรไว้ใต้ `test/bench/analysis/2026-12-16-v51-vision-benchmark/` เทียบกับ frozen snapshot ชุดเดียวกันเพื่อความเปรียบเทียบที่เข้มงวด

### ควรรันโมเดลไหนแบบ local?

- **มี VRAM 32 GB (RTX 5090)?** รัน **`Qwen4-35B-A3B Ultra`** (Turn-1 84.4%, Scenario 91.7%, E2E 66.7% ที่ `1.7s` ต่อรอบ) โดยมี **`Qwen3.8-Flash-Next IQ3_S`** ตามมาติด ๆ เมื่อการ zoom รายละเอียดสำคัญ
- **มีงบ VRAM 4–8 GB หรืองบระดับ edge บนแล็ปท็อป/เบราว์เซอร์?** **`Compass VLD v6 2B Q4_K_M`** ให้การกู้คืนเบราว์เซอร์แบบหลายรอบ (`58.3%`) ใน VRAM เพียง `2,887 MiB` ที่ `~211 ms` ต่อรอบ — **แต่ควรจับคู่ VLM ขนาดกะทัดรัดกับ guardrail การยืนยัน/clarify ที่ชัดเจน** แทนที่จะคาดหวังให้ checkpoint 2B รับภาระการตัดสินใจด้านความปลอดภัยระดับ 35B ตามลำพัง
- **อย่าสับสนจำนวนพารามิเตอร์ที่น้อยกับการคำนวณที่น้อย:** ดังที่ `Nanbeige4.3-3B` แสดงให้เห็น (`515.3 W`, VRAM `9,249 MiB` ที่ KV 65K, prompt tokens `4.14M` บน AX tree) โมเดลข้อความ dense 3B สามารถเผาผลาญไฟและ VRAM ใน loop เอเจนต์จริงได้มากกว่า VLM native 2B หรือ MoE sparse 8B

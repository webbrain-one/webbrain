---
title: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: LLM แบบโลคอลตัวไหนดีกว่า?
slug: qwen36-27b-vs-laguna-xs-21-vision
sortOrder: -160
date: 2026-08-05
readTime: 11 min read
description: >
  Qwen 3.6 27B และ Laguna XS 2.1 ใช้เส้นทางที่ต่างกันโดยสิ้นเชิงสู่ AI multimodal แบบโลคอล เราเปรียบเทียบสถาปัตยกรรม ผลลัพธ์ planner ของ WebBrain ข้อแลกเปลี่ยนด้านฮาร์ดแวร์ และ checkpoint vision แบบทดลองล่าสุดของ Laguna
excerpt: >
  Qwen ยังคงเป็นโมเดล multimodal แบบโลคอลที่พร้อมใช้งานและปลอดภัยกว่า แต่ vision bridge MoonViT ตัวใหม่ของ Laguna XS 2.1 เปลี่ยน MoE แอกทีฟ 3B ของ Poolside ให้กลายเป็นผู้ท้าชิงอย่างจริงจัง—และพาโมเดล open-weight ของอเมริกันและจีนเข้าใกล้การเผชิญหน้ากันมากขึ้นอย่างมาก
titleTag: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: LLM แบบโลคอลตัวไหนดีกว่า? - บล็อก WebBrain
ogTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision: โมเดลโลคอลตัวไหนชนะ?
ogDescription: >
  multimodal แบบ dense native ปะทะ MoE แอกทีฟ 3B พร้อม vision bridge MoonViT ตัวใหม่: สถาปัตยกรรม ข้อมูล benchmark ของ WebBrain และคำตัดสินด้านการ deploy แบบโลคอล
twitterTitle: >
  Qwen 3.6 27B vs Laguna XS 2.1 Vision
twitterDescription: >
  Qwen ยังคงเป็น VLM โลคอลที่ปลอดภัยกว่าในวันนี้ vision bridge ตัวใหม่ของ Laguna ทำให้ MoE แอกทีฟ 3B ของอเมริกันกลายเป็นผู้ท้าชิงอย่างจริงจัง
keywords:
  - WebBrain
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
  - local LLM
  - local VLM
  - NVFP4
  - MoonViT
  - mixture of experts
  - open-weight AI
  - browser agent
tags:
  - Qwen 3.6 27B
  - Laguna XS 2.1
  - Laguna XS 2.1 Vision
  - Poolside
lede: >
  **จนถึงตอนนี้ Qwen 3.6 27B คือคำตอบที่ง่าย** มันเป็นแบบ dense, multimodal มาแต่กำเนิด, quantize ได้จริงสำหรับ RTX 5090 และถูกเสิร์ฟอย่างสำเร็จแล้วในการทดสอบ planner โลคอลของเรา Laguna XS 2.1 เร็วกว่าและถูกกว่าในการเปรียบเทียบแบบ hosted ล่าสุดของเรา แต่โมเดล upstream เป็นแบบข้อความเท่านั้น [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) ตัวใหม่เปลี่ยนรูปทรงของการตัดสินใจนั้น Laguna กลายเป็นผู้ท้าชิง multimodal โลคอลอย่างจริงจัง แม้ชุด vision ของมันจะยังเป็นการทดลองและยังไม่เป็น release การเสิร์ฟแบบ drop-in ก็ตาม
---

## คำตอบสั้น ๆ

หากคุณต้องการโมเดลโลคอลที่พิสูจน์แล้วหนึ่งตัวสำหรับข้อความ สกรีนช็อต และวิดีโอ **ในวันนี้** เลือก [Qwen 3.6 27B](https://huggingface.co/Qwen/Qwen3.6-27B) มันมีการรวม multimodal แบบ native คำแนะนำการเสิร์ฟที่เติบโตเต็มที่ และเส้นทาง NVFP4 ที่ใช้งานได้จริงสำหรับ RTX 5090 32GB

หากคุณให้ความสำคัญสูงสุดกับความเร็ว ประสิทธิภาพแบบ agent และศักยภาพขาขึ้นของโมเดลเขียนโค้ด open-weight แบบอเมริกันที่สามารถ被授予การมองเห็นได้แล้วยก [Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) ก็กลายเป็นผู้ท้าชิงที่แข็งแกร่งอย่างกะทันหัน สถาปัตยกรรม MoE ของมันเป็นข้อได้เปรียบครั้งใหญ่ โมเดลเก็บพารามิเตอร์ 33B แต่แอกทีฟเพียง 3B ต่อ token ดังนั้นมันใช้การคำนวณต่อ token น้อยกว่า Qwen แบบ dense มาก benchmark ข้อความด้วย payload เดียวกันของเราวางให้ Laguna นำหน้าอยู่แล้วในด้าน exact-action peer consensus, latency ค่ามัธยฐาน และต้นทุน replay แบบ hosted

แต่นี่ไม่ใช่ benchmark vision ใหม่ แถว Laguna ที่เราวัดเป็นแบบ **non-vision**: เส้นทาง OpenRouter ที่ทดสอบรับเฉพาะข้อความ และชุดทดสอบไม่ได้ส่งภาพไปยังโมเดลใดเลย checkpoint ใหม่เปลี่ยนขอบเขตความสามารถของ Laguna ไม่ใช่คะแนนในอดีต การ infer ภาพแบบ end-to-end และความเป็น equivalence ของ NVFP4 สำหรับชุด vision ก็ยังรออยู่เช่นกัน

ดังนั้นคำตัดสินของเราคือ:

- **โมเดล multimodal โลคอลที่พร้อมใช้งานดีที่สุด:** Qwen 3.6 27B
- **สถาปัตยกรรมที่ดีที่สุดสำหรับศักยภาพความเร็วดิบ:** Laguna XS 2.1 Vision
- **ผู้ชนะที่มีศักยภาพหลังการเสิร์ฟและ visual-agent validation:** เปิดกว้างอย่างแท้จริง

## สถาปัตยกรรมที่ต่างกันมาก

โมเดลเหล่านี้ครองบทสนทนาเรื่องการ deploy แบบโลคอลที่คล้ายกัน แต่ไม่ได้ใช้จ่ายการคำนวณด้วยวิธีเดียวกัน

| | Qwen 3.6 27B | Laguna XS 2.1 Vision NVFP4 |
| --- | --- | --- |
| แกนภาษา (language backbone) | transformer แบบ dense hybrid | transformer แบบ Mixture-of-Experts |
| พารามิเตอร์รวม / แอกทีฟ | 27B / 27B | 33B / 3B ต่อ token |
| ความลึกของภาษา | 64 ชั้น | 40 ชั้น |
| ขนาด hidden | 5,120 | 2,048 |
| การผสม sequence | ชั้น linear-attention Gated DeltaNet สามชั้นต่อทุกชั้น full-attention | ชั้น sliding-window-attention 512 token สามชั้นต่อทุกชั้น global-attention |
| การจัดวาง expert | ไม่มี พารามิเตอร์ภาษาทุกตัวเป็นส่วนหนึ่งของโมเดล dense | routed experts 256 ตัว บวก shared expert หนึ่งตัว เลือกรouted experts แปดตัวต่อ token |
| บริบท native | 262,144 token | 262,144 token |
| เส้นทาง vision | Qwen vision encoder แบบ 27 ชั้น 1,152 มิติ ที่รวมอยู่ | MoonViT tower แบบ 27 ชั้น 1,152 มิติ จาก Kimi K2.6 ที่ถูก freeze บวก projector PatchMerger ที่ผ่านการเทรน |
| สะพาน vision สู่ภาษา | รวมอยู่ในสถาปัตยกรรม conditional-generation ของ Qwen ที่ปล่อยออกมา | พารามิเตอร์ BF16 ที่เทรนใหม่ 30,679,808 ตัว แมปคุณลักษณะภาพที่ merge แล้วขนาด 4,608 มิติ สู่พื้นที่ token 2,048 มิติของ Laguna |
| พื้นผิวนำเข้าที่ปล่อย | ข้อความ ภาพ และวิดีโอ | ชุด image-text แบบทดลอง การรวมการเสิร์ฟและ validation ภาพขั้นสุดท้ายยังรออยู่ |
| รูปแบบสัญญาอนุญาต | Apache 2.0 | backbone OpenMDW-1.1 บวกข้อกำหนด Modified MIT ของ Kimi K2.6 สำหรับ vision tower |

[การ์ดโมเดลของ Qwen](https://huggingface.co/Qwen/Qwen3.6-27B) อธิบายโมเดลภาษา dense 27B ที่มี 64 ชั้น รูปแบบซ้ำของมันคือชั้น Gated DeltaNet สามชั้นตามด้วยชั้น gated full-attention หนึ่งชั้น hybrid นั้นลดต้นทุนการประมวลผล sequence ยาวโดยไม่ต้อง route token ผ่าน feed-forward experts ที่ต่างกัน ทุก token ยังใช้ backbone dense 27B

multimodality ของ Qwen เป็นส่วนหนึ่งของสถาปัตยกรรมโมเดลที่ปล่อยออกมา vision encoder 27 ชั้นของมันใช้สถานะ hidden ขนาด 1,152 มิติ patch ขนาด 16 พิกเซล การ merge เชิงพื้นที่ 2x2 และเอาต์พุตขนาด 5,120 มิติที่ตรงกับ backbone ภาษา ID token ของภาพและวิดีโอ พฤติกรรม processor และตัวอย่างการเสิร์ฟถูกต่อสายไว้ใน checkpoint แล้ว

[Laguna XS 2.1 ของ Poolside](https://huggingface.co/poolside/Laguna-XS-2.1) โจมตีประสิทธิภาพจากอีกทิศทาง มันเก็บพารามิเตอร์รวม 33B แต่แอกทีฟเพียง 3B ต่อ token สามสิบจาก 40 ชั้นใช้ sliding window 512 token สิบชั้นใช้ global attention routed experts 256 ตัวมอบ specialization ที่เก็บไว้มากกว่าที่การคำนวณแบบแอกทีฟของมันชี้ให้เห็นมาก

**การออกแบบ MoE นั้นเป็นข้อบวก โดยเฉพาะด้านความเร็ว** Qwen ต้องรัน backbone dense 27B สำหรับทุก token Laguna route แต่ละ token ผ่านกลุ่มย่อยเล็ก ๆ ของ experts และแอกทีฟเพียง 3B พารามิเตอร์ ด้วยเครื่องเสิร์ฟที่มี MoE routing และ kernels ที่มีประสิทธิภาพ Laguna ควรต้องการการคำนวณโมเดลภาษาน้อยกว่าอย่างมีนัยสำคัญต่อ token ที่สร้าง และมอบ latency ที่ต่ำกว่าหรือ throughput ที่สูงกว่า การวัดแบบ hosted ของเราสอดคล้องกับข้อได้เปรียบเชิงสถาปัตยกรรมนั้น Laguna ทำค่ามัธยฐานได้ 1.15 วินาที เทียบกับ 2.23 วินาทีของ Qwen ด้วย p95 ที่แคบกว่ามาก

ตัวเลข latency เหล่านั้นมาจากเส้นทาง cloud ไม่ใช่ GPU ทางกายภาพเดียวกัน ในมุมมองของเรา ความแตกต่างอาจยิ่งใหญ่ขึ้นบน RTX 5090 ตัวเดียวเมื่อ Laguna มี runtime โลคอลที่ปรับให้เหมาะสมแล้ว Qwen ต้องประมวลผลโมเดลภาษา dense 27B ต่อทุก token ที่สร้าง ขณะที่ router ของ Laguna แอกทีฟประมาณ 3B การเผชิญหน้ากันแบบโลคอลจะขจัด scheduling ของผู้ให้บริการ cloud, batching, เครือข่าย และความแตกต่างของเส้นทางด้วย นั่นเป็นความคาดหวังเชิงสถาปัตยกรรม ไม่ใช่ผลลัพธ์ที่เราได้วัดแล้ว ชุด Laguna Vision ยังต้องได้เส้นทางเสิร์ฟ 5090 แบบ end-to-end ของมัน

checkpoint vision ของ WebBrain ตัวใหม่ปล่อย backbone Laguna นั้นให้ถูก freeze มันยัง freeze MoonViT tower 27 ชั้นจาก [Kimi K2.6 ของ Moonshot AI](https://huggingface.co/moonshotai/Kimi-K2.6) องค์ประกอบที่เทรนใหม่เพียงอย่างเดียวคือ projector ขนาด 30.68M พารามิเตอร์ layer normalization, patch merge 2x2 แล้วตามด้วยการแปลงเชิงเส้นสองชั้นพร้อม GELU เพื่อเปลี่ยนคุณลักษณะ MoonViT ให้เป็น token ของ Laguna projector นั้นเทรนบนตัวอย่าง 100,000 ตัวอย่าง โดยมีส่วนผสม image tokens สูงสุด 512 ตัวใน sequence การเทรน 2,048 token

ข้อแตกต่างนั้นสำคัญ Qwen เป็นการปล่อย multimodal แบบรวม Laguna Vision เป็นการต่อแบบโมดูลาร์ backbone ข้อความอเมริกันที่มีประสิทธิภาพ vision tower ชาวจีน และสะพานขนาดกะทัดรัดที่ WebBrain เทรนระหว่างทั้งสอง

## สิ่งที่ benchmark ของ WebBrain บอกจริง ๆ

[benchmark frontier โมเดลเปิดอเมริกัน-จีน](/blog/american-chinese-open-model-frontier-gap-benchmark) ของเราส่งเคส first-action ของ WebBrain 100 เคสเดียวกันไปยัง 13 เส้นทาง OpenRouter คะแนนหลักเปรียบเทียบ action ที่ normalize แล้วของแต่ละโมเดลกับ peers ทั้งสิบสองตัว ไม่มีโมเดลอ้างอิงตัวเดียวที่ทำหน้าที่เป็นผู้ตัดสิน

นี่คือแถวของ Qwen และ Laguna ที่เปรียบเทียบได้โดยตรง:

| ตัวชี้วัด | Laguna XS 2.1 | Qwen 3.6 27B |
| --- | ---: | ---: |
| exact-action peer consensus | **41.3%** | 38.1% |
| tool-name peer consensus | 73.5% | **74.3%** |
| schema-valid / emitted calls | **88 / 89** | 83 / 92 |
| ตัวเลือกชื่อ tool ในอุดมคติ | 31 | **36** |
| action ในอุดมคติที่ตรงเป๊ะ | 5 | **17** |
| latency ค่ามัธยฐาน | **1.15s** | 2.23s |
| latency p95 | **2.15s** | 19.36s |
| ต้นทุน replay 100 calls ที่สังเกตได้ | **$0.073** | $0.670 |
| อินพุตบนเส้นทางที่ทดสอบ | **ข้อความเท่านั้น** | ข้อความ ภาพ วิดีโอ |

นี่คือคำตัดสินที่แบ่งออก

Laguna เร็วกว่า ถูกกว่า เชื่อถือได้ด้าน schema มากกว่า และสูงกว่าสามอันดับใน exact-action consensus: อันดับเจ็ดเทียบอันดับเก้า Qwen เลือก tool ในอุดมคติของ benchmark บ่อยกว่าและสร้าง action ในอุดมคติที่ตรงเป๊ะมากกว่า Qwen ยังมีเก้า calls ที่ไม่ valid ตาม schema ส่วนใหญ่เป็น accessibility filters ที่ผิดรูป ขณะที่ Laguna มีหนึ่ง argumen `press_keys` ที่ไม่ valid

ตารางนี้อาจประเมินต่ำกว่าข้อได้เปรียบด้านความเร็วโลคอลของ Laguna จริง ๆ มันเปรียบเทียบสองเส้นทาง cloud ที่ hosted อย่างอิสระ จึงแยกสถาปัตยกรรมออกจากโครงสร้างพื้นฐานของผู้ให้บริการไม่ได้ บนฮาร์ดแวร์ RTX 5090 เดียวกันพร้อม kernels NVFP4 ที่เติบโตเต็มที่เท่ากัน เราคาดว่าจะเห็น MoE แอกทีฟ 3B ของ Laguna ทิ้งห่าง Qwen dense 27B มากขึ้นในด้านความเร็วการสร้าง token ข้อแม้ที่จำเป็นก็สำคัญพอ ๆ กัน: เส้นทางโลคอลของ Qwen ใช้งานได้จริงแล้ว ขณะที่การวัดของ Laguna นั้นยังไม่เคยรัน

การทดสอบ Laguna แบบ frozen Sonnet-reference ก่อนหน้าของเราติดลบมากกว่า: 65% Sonnet alignment ทุกเคส, six exact first actions และ three malformed tool names คำตัดสินนั้นแฟร์สำหรับเส้นทางและ harness นั้น แต่มันไม่เคยเป็นผลลัพธ์ด้าน vision โมเดล Laguna upstream เป็น text-to-text endpoint ไม่ได้เปิดอินพุตภาพ และการทดสอบ first-action ไม่ได้วัดความเข้าใจสกรีนช็อต การรันซ้ำสิบสามโมเดลที่ใหม่กว่าก็ยังคงเป็นข้อความเท่านั้นสำหรับ Laguna แต่ผลลัพธ์ peer-consensus ของมันชี้ว่าโมเดลนั้นแข่งขันได้มากกว่าที่การวางกรอบแบบ one-reference เดิมชี้ให้เห็น

ดังนั้นการอ่านอย่างแฟร์ไม่ใช่ 'Laguna ชนะ Qwen' แต่เป็นเช่นนี้: **backbone ข้อความของ Laguna มีคุณภาพ planner และประสิทธิภาพเพียงพอที่จะอยู่ในบทสนทนามาแล้ว ขณะที่ Qwen ยังคงมีชุด multimodal ที่เติบโตเต็มที่และแม่นยำกว่า** การเพิ่มเส้นทาง vision ขจัดข้อลบเชิงโครงสร้างที่ใหญ่ที่สุดของ Laguna ออก

## ทำไม checkpoint vision ถึงเปลี่ยนทุกอย่าง

agent ของ browser อยู่ได้ด้วยข้อความเพียงอย่างเดียวไม่ได้ accessibility trees และข้อความหน้าที่สกัดออกมาพลาด canvases, charts, visual error states, controls ที่ถูกเลือก, ความสัมพันธ์ของ layout และ interface ที่มี semantics แย่ เส้นทาง Laguna แบบข้อความเท่านั้นอาจเป็น planner ที่มีประสิทธิภาพ แต่มันไม่สามารถเป็นโมเดลโลคอลเพียงตัวเดียวของ WebBrain ได้

[Laguna XS 2.1 Vision NVFP4](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) เปลี่ยนสมการผลิตภัณฑ์นั้น repository ตอนนี้ประกอบด้วย:

- backbone Poolside Laguna XS 2.1 NVFP4 ที่ pin ไว้แบบตรงตัว;
- vision tower MoonViT ที่ถูก freeze ขนาด 416.9M พารามิเตอร์;
- projector PatchMerger สุดท้ายขนาด 30.68M พารามิเตอร์ที่เทรนบนตัวอย่าง 100,000 ตัวอย่าง;
- fingerprints และ provenance แบบ machine-readable สำหรับ artifacts ที่แพ็กเกจไว้

ในเชิงสถาปัตยกรรม สะพานที่หายไปตอนนี้มีอยู่ Laguna ไม่ได้ถูกตัดสิทธิ์จากรายชื่อสั้นของโมเดลโลคอล multimodal เพียงเพราะ checkpoint upstream มองไม่เห็นอีกต่อไป

นั่น **ไม่ได้** หมายความว่างานเสร็จแล้ว การ์ดโมเดลจงใจยังไม่เผยแพร่คำสั่งเสิร์ฟ การกำหนดค่า multimodal, การรวม processor และการเสิร์ฟ, NVFP4 equivalence, การโหลดบน GPU เดียว และ validation การ infer ภาพขั้นสุดท้ายยังเปิดอยู่ สูตรการเสิร์ฟเป้าหมายปัจจุบันคือการกำหนดค่า Blackwell RTX PRO 6000 96GB ไม่ใช่เส้นทางเวิร์กสเตชัน Qwen 32GB ที่สาธิตแล้ว OCR แบบละเอียด, controls เล็ก, GUI grounding และการสอบเทียบ hallucination ยังต้องการการประเมินที่กว้างกว่า

'เปลี่ยนทุกอย่าง' จึงหมายความว่า **Laguna ได้ขยับจากที่ไม่สมบูรณ์เชิงโครงสร้างไปสู่ความเป็นไปได้ทางเทคนิคในฐานะโมเดล browser เต็มตัว** ไม่ได้หมายความว่า checkpoint พัฒนาที่ยังไม่ validate ชนะ Qwen ไปแล้ว

## คุณควรรันตัวไหน?

| ลำดับความสำคัญของคุณ | ตัวเลือกที่ดีกว่าในตอนนี้ | เหตุผล |
| --- | --- | --- |
| โมเดล multimodal ส่วนตัวหนึ่งตัวบน RTX 5090 | **Qwen 3.6 27B NVFP4** | เส้นทางเสิร์ฟโลคอลที่พิสูจน์แล้ว, รองรับภาพ/วิดีโอแบบ native และ latency ค่ามัธยฐาน 1.76s ในการรัน planner โลคอลก่อนหน้าของเรา |
| ความเร็ว token ที่คาดหวังสูงสุดบน RTX 5090 เดียวกัน | **Laguna XS 2.1 Vision เมื่อปรับให้เหมาะสมแล้ว** | แอกทีฟพารามิเตอร์ภาษาเพียง 3B ต่อ token มีแนวโน้มขยายความเป็นผู้นำด้านความเร็วบน cloud แต่ยังไม่เคยวัดแบบโลคอล |
| การคำนวณแบบแอกทีฟต่ำสุดสำหรับข้อความและเขียนโค้ด | **Laguna XS 2.1** | แอกทีฟเพียง 3B จาก 33B พารามิเตอร์ต่อ token quantizations upstream และเส้นทาง Mac 36GB ที่มีเอกสาร |
| vision browser โลคอลแบบทดลองบนฮาร์ดแวร์ Blackwell ที่ใหญ่กว่า | **Laguna XS 2.1 Vision NVFP4** | backbone แบบ agent ที่มีประสิทธิภาพ บวกการมองเห็น MoonViT ถ้าคุณช่วยทำให้การรวมการเสิร์ฟเสร็จและ validate ได้ |
| ความเข้าใจภาพและวิดีโอที่เติบโตเต็มที่ | **Qwen 3.6 27B** | multimodality เป็น native, มีเอกสาร และถูก benchmark โดย Qwen ครอบคลุมงานภาพ, spatial, เอกสาร, visual-agent และวิดีโอ |
| ประสิทธิภาพข้อความ hosted ของ WebBrain ที่วัดได้ดีที่สุด | **Laguna XS 2.1** | exact-action consensus สูงกว่า, latency มัธยฐานและ p95 ต่ำกว่า และต้นทุน replay ที่สังเกตได้ต่ำกว่าในการรัน payload เดียวกัน |
| ความแม่นยำ action ในอุดมคติของ WebBrain ที่ดีที่สุดจากทั้งสอง | **Qwen 3.6 27B** | 36 ชื่อ tool ในอุดมคติและ 17 ideal ที่ตรงเป๊ะ เทียบกับ 31 และ 5 ของ Laguna |

ข้อแตกต่างด้านฮาร์ดแวร์นั้นสำคัญ MoE แอกทีฟ 3B ไม่ได้หมายความว่าต้องเก็บพารามิเตอร์เพียง 3B Laguna ยังแบก backbone 33B และ vision tower, projector, KV cache, เครื่องเสิร์ฟ และความยาวบริบทล้วนกินหน่วยความจำ แต่เมื่อชุดแพ็กเกจอยู่ในหน่วยความจำแล้ว จำนวนพารามิเตอร์แบบแอกทีฟที่ต่ำคือข้อได้เปรียบด้านการคำนวณและความเร็วอย่างแท้จริง quantization และการออกแบบ runtime ที่รู้เรื่อง MoE เป็นตัวกำหนดว่าข้อได้เปรียบเชิงทฤษฎีนั้นจะปรากฏบนเครื่องเฉพาะหนึ่งมากเพียงใด

## Open-weight อเมริกันและจีนเกือบจะเผชิญหน้ากัน

ภาพทางภูมิรัฐศาสตร์เปลี่ยนไปอย่างรวดเร็ว ใน benchmark สิบสามโมเดลของเรา โมเดล open-weight ของจีนยังครองสองอันดับแรกและหกจากเก้าอันดับแรก Qwen ยังคงเป็นคำแนะนำ RTX-5090-ตัวเดียวที่ดีที่สุดของเรา เพราะมันรวมความเป็นเจ้าของ, multimodality และการ deploy ที่ใช้งานจริงได้ดีกว่าสิ่งอื่นใดในชุดนั้น

Laguna XS 2.1 ย่อช่องว่างฝั่งอเมริกันลงแม้ก่อนมี vision: โมเดล 33B/3B-แอกทีฟครองอันดับเจ็ด ตอบสนองใน 1.15 วินาทีที่ค่ามัธยฐาน และมีต้นทุนเจ็ดเซ็นต์สำหรับ replay การมอบเส้นทางที่น่าเชื่อถือสู่ความเข้าใจภาพให้กับ backbone นั้นทำให้โมเดลของ Poolside เป็นคู่แข่งจริง ไม่ใช่ผู้เชี่ยวชาญข้อความ-only ที่ฉลาด

โมเดล open-weight อเมริกันและจีนเกือบจะเผชิญหน้ากันในบทสนทนา agent โลคอลแล้วตอนนี้ Qwen นำด้านความเติบโตเต็มที่ของ multimodal แบบรวมและความพร้อมบน GPU ผู้บริโภค Laguna ท้าชิงด้านประสิทธิภาพการคำนวณแบบแอกทีฟ, latency, ต้นทุน hosted และความเชี่ยวชาญแบบ agent ถ้าชุด vision ของ Laguna ผ่านประตูการเสิร์ฟและคุณภาพภาพที่เหลือ การเลือกจะลงเอยที่ workload และฮาร์ดแวร์ แทนที่จะเป็นช่องว่างความสามารถเชิงหมวดหมู่

ยังมีปัจจัยซับซ้อนที่เป็นประโยชน์: Laguna Vision เองข้ามขอบเขตชาติ Poolside จัดหา backbone ภาษาอเมริกัน Moonshot จัดหา tower MoonViT ชาวจีน และ WebBrain จัดหา projector และการแพ็กเกจ ความก้าวหน้าของ open-weight กำลังกลายเป็นทั้งการแข่งขันและความร่วมมือในเวลาเดียวกัน

## บทสรุป

**Qwen 3.6 27B ยังดีกว่าสำหรับคนส่วนใหญ่ในวันนี้** นั่นคือโมเดลที่เลือกเมื่อคุณต้องการ VLM โลคอลที่ผ่านการทดสอบและรวมอยู่บน GPU ระดับ 32GB และไม่มีเวลาไปทำ stack การเสิร์ฟให้เสร็จ

**Laguna XS 2.1 ตอนนี้เป็นผู้ท้าชิงที่แข็งแกร่งอย่างแท้จริง** สถาปัตยกรรม MoE ของมันไม่ใช่แค่กลลวงด้านขนาด: การแอกทีฟพารามิเตอร์ภาษา 3B แทน 27B มอบเส้นทางจริงสู่การชนะ Qwen ด้าน latency และ throughput แถว planner ด้วย payload เดียวกันของมันเร็วกว่าและถูกกว่าของ Qwen อยู่แล้ว และ projector MoonViT ตัวใหม่ขจัดเหตุผลใหญ่ที่สุดที่ก่อนหน้านี้เราไม่สามารถแนะนำมันเป็นโมเดล browser เต็มตัว

การทดสอบชี้ขาดถัดไปไม่ใช่ first-action replay แบบข้อความ-only อีกต่อไป มันคือ benchmark visual-agent แบบ end-to-end ที่ควบคุมได้บนชุด NVFP4 ที่เสร็จสมบูรณ์: สกรีนช็อต, OCR, charts, rich editors, spatial grounding, ความ valid ของ tool-call, latency และหน่วยความจำบนฮาร์ดแวร์โลคอลจริง จนกว่าจะถึงตอนนั้น Qwen ชนะการตัดสินใจด้าน deployment—แต่ Laguna ได้ทำให้การแข่งขันเป็นเรื่องจริง

แท็ก: #Qwen36 #LagunaXS #Poolside #MoonViT #NVFP4 #LocalLLM #LocalVLM #OpenWeights #BrowserAgent #WebBrain

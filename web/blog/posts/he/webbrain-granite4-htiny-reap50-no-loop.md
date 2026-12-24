---
title: >
  לא היינו צריכים להריץ את Granite 4.0 H-Tiny בלולאה: עוקפים את Qwen3.5-4B בסוכני דפדפן אמיתיים עם 1B פרמטרים פעילים
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  בדקנו האם IBM Granite 4.0 H-Tiny (7B-A1B, 36 שכבות Mamba-2 + 4 שכבות Attention) זקוק ללולאת עומק עם שיתוף משקולות עבור אוטומציית דפדפן ב-DOM ארוך. התשובה היא לא: LoRA SFT ללא לולאה יחד עם גיזום מומחים REAP-50 מכויל-דומיין הגיעו ל-94.4% ב-Long-DOM (83.3% ב-64K), ל-72.0% ב-BFCL v4, ול-47.46% דיוק כלים אמיתי ב-WebBrain עם TTFA של 969 ms.
excerpt: >
  יצאנו לדרך כדי לבנות את GraniteLoop — גרסה רקורסיבית-לעומק של IBM Granite 4.0 H-Tiny (7B סך הכול, 1B פעילים) — כדי להתגבר על ציון הבסיס של 50% ב-Long-DOM grounding. ניסויי אבלציה מבוקרים הוכיחו שארכיטקטורת ה-4-attention ההיברידית כלל לא הייתה צוואר הבקבוק: LoRA SFT סטנדרטי במעבר יחיד הגיע ל-94.4% ב-DOM של 2K–32K, ל-83.3% ב-64K, ול-47.46% ב-177 סבבי WebBrain אמיתיים (מהיר פי 2–4 מ-Qwen3.5-4B ומ-LingLoop-2). אנו משחררים הן את מודל ה-64 מומחים (4.23 GB) והן את מודל ה-32 מומחים הגזום REAP-50 (2.39 GB) בפורמטי BF16, LoRA ו-GGUF ב-HuggingFace.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny ו-REAP-50: אין צורך בלולאה - הבלוג של WebBrain
ogTitle: >
  לא היינו צריכים להריץ את Granite 4.0 H-Tiny בלולאה עבור סוכני דפדפן אמיתיים
ogDescription: >
  כיצד LoRA SFT ללא לולאה וגיזום REAP-50 מכויל-דומיין הפכו Mamba-2 MoE היברידי עם 1B פרמטרים פעילים לסוכן דפדפן של 64K שרץ על כרטיסי מסך עם 8 GB.
twitterTitle: >
  אין צורך בלולאה: WebBrain-Granite-4.0-H-Tiny ו-REAP-50
twitterDescription: >
  94.4% ב-Long-DOM, 83.3% ב-64K, 72.0% ב-BFCL v4 ו-47.46% דיוק כלים אמיתי ב-WebBrain עם 969 ms TTFA — ב-llama.cpp תקני. BF16, LoRA ו-GGUF שוחררו.
keywords:
  - IBM Granite 4.0 H-Tiny
  - GraniteMoeHybrid
  - Mamba-2
  - MoE
  - REAP-50
  - expert pruning
  - browser agent
  - WebBrain
  - GGUF
  - llama.cpp
  - local LLM
tags:
  - Benchmark
  - MoE
  - Release
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

התחלנו את הפרויקט הזה מתוך ציפייה לבנות את **GraniteLoop**: גרסה רקורסיבית-לעומק עם שיתוף משקולות בסגנון LingLoop של [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) (7B פרמטרים סך הכול, 1B פרמטרים פעילים; 36 שכבות Mamba-2, 4 שכבות Attention, 64 מומחי MoE מנותבים). בבסיס שלב 0 שלנו, Granite ללא שינויים קיבל **50.0%** בלבד ב-Query-First Long-DOM 13-digit `ref_id` grounding (**20.8%** ב-DOM-First) ו-**22.2%** ב-64K — תסמין קלאסי של דחיסת מצב רקורסיבי עם מעט מדי שכבות קשב.

לפני ששילמנו את מס המהירות של ~50% מרקורסיית עומק ותחזוקת פיצול מותאם אישית של `llama.cpp`, הרצנו קבוצת ביקורת קפדנית ללא לולאה: **מה קורה אם מתקנים את כיול הגיזום ונותנים ל-Granite במעבר יחיד SFT מתאים ל-WebBrain?** התשובה הפכה את ההשערה המקורית שלנו על פיה. המודל ההיברידי Mamba-2 עם 4 שכבות Attention מעולם לא היה המחסום — היעדר אימון-המשך (post-training) היה הבעיה.

## מודלים ששוחררו (Apache-2.0)

הן המודל המלא עם 64 מומחים (**4.23 GB Q4_K_M**) והן המודל הגזום שלנו עם 32 מומחים REAP-50 המכויל ל-WebBrain (**2.39 GB Q4_K_M**, נכנס בנוחות בתוך GPU של 8 GB בהקשר 32K) משוחררים לציבור כ-**checkpoints ממוזגים ב-BF16**, **מתאמי LoRA (`r=32`)**, ו-**קוונטיזציות GGUF (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** עבור `llama.cpp` התקני:

| גרסה | BF16 ממוזג | מתאם LoRA (r=32) | קוונטיזציות GGUF |
| --- | --- | --- | --- |
| **64-Expert Full (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **32-Expert REAP-50 (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## תוצאות בנצ'מרק (אפס דליפת נתונים)

כל המודלים הוערכו על אותו מערך בדיקות RTX 5090 CUDA (`llama.cpp` b13361; ו-`llama.cpp-ringloop` עבור LingLoop-2) עם אפס חפיפה בין סטי האימון/כיול לבין `bfcl_v4_single_400`, `long_dom_eval` (72 מקרים על פני 2K–32K), `long_dom_64k_eval` (18 מקרים), או `sft-test.jsonl` (177 אפיזודות WebBrain אמיתיות שהופרדו לבדיקה):

| מודל | גודל Q4_K_M | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | Real WB ToolAcc (177) | Real WB Ref (34) | Real WB TTFA |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*על אותו פרומפט זהה בדיוק של 172K תווים ב-64K DOM, הטוקנייזר של Granite מייצר **63,476 טוקנים** בעוד ש-Qwen3.5-4B מייצר **87,104 טוקנים (+37.3%)** עקב האופן שבו מקובצות מחרוזות `ref_id` בנות 13 ספרות. במגבלת הקשר של 88K, 11/18 מפרומפטי Qwen3.5-4B נכנסו (11/11 נכונים, 6.93 s TTFA); Granite עיבד את כל 18/18 המקרים ב-**3.86–4.06 s** TTFA.

## מה באמת עבד (ומה נכשל)

### 1. מדוע GraniteLoop בוטל

בהרצת `v1` המבוקרת שלנו (רק 1,181 דוגמאות במגבלת 4K טוקנים, 15.8 דקות אימון על RTX 5090), Granite **ללא לולאה** קפץ מ-**50.0% ← 95.8%** ב-Query-First Long-DOM (`8K=100%`, `16K=100%`, `32K=88.9%`) ומ-**20.8% ← 84.7%** ב-DOM-First — ועקף הן את Qwen3.5-4B (77.8%) והן את LingLoop-2 (66.7%) עם אפס מזהים הזויים. זה הכריע מיידית את שער ה-Go/No-Go: רקורסיית עומק רק הייתה מאטה את ההסקה פי 2 ומחייבת תחזוקת מנוע מותאם אישית.

### 2. מדוע נתוני הכיול ונוסחת הבולטות (Saliency) קובעים את גורל REAP-50

ה-checkpoint הציבורי `granite-4.0-h-tiny-reap-50-llmcompressor` של AMD גוזם 64 מומחים ל-32 באמצעות 128 דוגמאות מתמטיקה. במשימות דפדפן הדבר עולה ב-**-14.25 נקודות אחוז** ב-BFCL (`72.75% ← 58.50%`) וב-**-20.8 נקודות אחוז** ב-Query-First Long-DOM (`50.0% ← 29.2%`).

כיילנו מחדש את REAP-50 במעבר קדמי יחיד על פני 160 עקבות של WebBrain, Long-DOM נפרד וקריאות פונקציות כלליות (195.8K טוקנים) והשווינו שלוש נוסחאות בולטות לפני כל אימון:

- **`mean` (ממוצע REAP הרשמי):** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (משוקלל קריאות עוזר/כלים):** BFCL **69.50%** (+11.0 נקודות אחוז לעומת AMD), אך 32K Long-DOM קרס ל-5.6% כי מומחי קריאת הפרומפטים הארוכים נגזמו.
- **`sum` (נורמת אקטיבציה משוקללת-תדירות):** BFCL **66.50%** (+8.0 נקודות אחוז לעומת AMD) ו-**50.0% Long-DOM QF** — **אפס אובדן עיגון** בגיזום של 50% (`16K=50.0%`, `32K=44.4%`). ממוצע חפיפת Jaccard לשכבה מול המסכה של AMD הוא **0.472** בלבד (~11.5 מומחים שונים בכל שכבה).

יתרה מכך, אימתנו שבלוקים של Q4_K/Q6_K GGUF לעולם אינם חוצים גבולות מומחים, כך שחיתוך כל Granite GGUF עם 64 מומחים למודל מדויק של 32 מומחים בגודל 2.39 GB אורך **~20 שניות** על ה-CPU.

### 3. תיקון שני באגים עדינים באימון (`v1 → v2 → v3 → v4`)

- **ירידת BFCL ב-`v1` (-6.25 נקודות אחוז):** ביקורת ברמת השורה הראתה ש-80% מהנסיגות נטו נבעו ממחסור בדוגמאות של **אי-רלוונטיות של 0 קריאות** ו-**2–4 קריאות מקבילות לכלים**. הוספת דוגמאות מאוזנות מחוץ ל-BFCL לקריאות בודדות, מקביליות והימנעות מקריאה שיחזרה את BFCL מיידית (`v2: 71.75%`, `v3: 75.00%`).
- **קטיעת `ref_id` ב-WebBrain אמיתי ב-`v1–v3`:** ב-177 האפיזודות האמיתיות המופרדות, `v3` עקף את Qwen3.5-4B בדיוק הכלים (`41.24%` מול `39.55%`) אך פיגר בעיגון `ref_id` מדויק (`11.8%`). הביקורת חשפה שתי סיבות: מקצץ ההקשר הקודם שלנו השמיט לעיתים את תור ה-`<tool_response>` שהכיל את ה-`ref_id` הנכון, ותפריטים קומפקטיים של 6 כלים הזיזו את ההתפלגות ביחס לתפריט הייצור בן 46–50 הכלים. ב-`v4` (`2,834` דוגמאות, `max_seq=10,240`), הבטחנו בקפדנות שצפיית ה-`ref_id` הנכונה תישאר בכל פרומפט וחשפנו תפריטים מלאים של 46–50 כלים ב-35% מהאפיזודות האמיתיות — מה שדחף את **64e `v4` ל-47.46% דיוק כלים (+16.4 נקודות אחוז מעל הבסיס), 20.6% התאמת ref מדויקת, ו-83.3% ב-64K**.

## אימון Mamba-2 מהיר פי 393 עם Triton

כברירת מחדל, הפונקציה הנאיבית `GraniteMoeHybridMambaLayer.torch_forward` ב-`transformers 4.57` של HuggingFace מממשת טנזור fp32 בן 6 ממדים שלקח **67.5 שניות ו-28.4 GB VRAM** עבור מעבר קדמי יחיד של 1,024 טוקנים על RTX 5090. מאחר ש-Mamba-2 SSD ללא מצב התחלתי זהה מתמטית ל-scalar-gated linear attention (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`), החלפת `torch_forward` בקרנל ה-Triton הממוזג ב-`fla-core` קיצרה את זמן המעבר הקדמי עבור `L=1024` ל-**172 ms** (תואם למעבר קדמי וגרדיאנטים אחוריים נאיביים בטווח שגיאת L2 יחסית של 0.4–0.7% ב-bf16). שילוב זה עם `torch._grouped_mm` למומחי MoE והטלת `lm_head` לעוזר בלבד דרך `logits_to_keep` שמר על אימון LoRA מלא ב-`max_seq=10,240` בנוחות מתחת ל-**18 GB VRAM**.

## הרצה על כרטיסי מסך ישנים עם 8 GB (הערת Polaris Vulkan)

על כרטיס **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)** משנת 2016 עם הקשר של 34K:

- הן **Qwen3.5-4B (2.62 GB)** והן **LingLoop-v1 (5.13 GB)** פגו זמן (`>600 s`) בשלב ה-prefill של 16K.
- **Granite REAP-50 (2.39 GB)** רץ 100% על ה-GPU בתוך **5.35 GB VRAM**, ושמר על **146.7–175.3 tok/s** ב-prefill ו-**10.0–10.3 tok/s** ב-decode לאורך כל הדרך עד **32K**.

מכשול חומרה אמיתי אחד: בארכיטקטורת **AMD Polaris (GCN 4.0)** ישנה, ל-shader של Vulkan `ssm_scan` יש תנאי מרוץ (race condition) הגורם לחזרה לסירוגין של `'GGGG...'` במודלים היברידיים של Granite (שוחזר גם על ה-checkpoint הבסיסי של IBM ללא שינוי). העברת טנזורי ה-SSM הסקלריים/קונבולוציה בגודל `<2 MB` בלבד ל-CPU מבטלת זאת ב-100% (4/4 התאמה מדויקת, 0 שיבושים) תוך שמירה על **90–100 tok/s** ב-prefill:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

ב-NVIDIA CUDA, Apple Metal ודרייברים חדשים יותר של AMD RDNA Vulkan, הריצו פריקה מלאה תקנית ל-GPU ללא דגלי `-ot`:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## הפער שנותר והשלב הבא

בסבבי `pageContent` אמיתיים מרובי-סבבים עם JSON escaped ו-49 כלים, Qwen3.5-4B עדיין מוביל בהעתקת `ref_id` מדויקת (`44.1%` מול `20.6%`), בעיקר משום ש-dense attention מצטיין בהעתקת ספרות גולמיות על פני תווי מילוט רועשים של JSON כאשר אפיזודת `sft-train.jsonl` אחת מכילה רק ~434 שורות `ref_id` ניתנות לאימות מתחת ל-10K טוקנים. הרחבת עקבות `ref_id` מאומתות מרובות-סבבים (יחד עם יישור העדפות DPO מתוך `dpo-train.jsonl`) היא המנוף הברור הבא — ועדיין לחלוטין ללא לולאות.

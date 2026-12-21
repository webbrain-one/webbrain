---
title: >
  EXL3 הוא פורמט הקוונטיזציה הטוב ביותר ל-AI מקומי נכון לעכשיו — במיוחד על Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (פורמט הטרליס מבוסס-QTIP של turboderp) הוא הקוונטיזציה הטובה ביותר ב-bit נמוך ל-AI מקומי על חומרת Blackwell lite. עכשיו הוא רץ ~3x מהר יותר דרך SparkInfer, הפורק של vLLM — כולל על מספרי GPU אי-זוגיים ועל DGX Spark.
excerpt: >
  EXL3 שומר על יותר איכות לכל bit מאשר GGUF או EXL2, ממיר בזול, וה-GEMMs של הטרליס שלו משתלבים מושלם עם חומרת Blackwell sm_120/sm_121. SparkInfer (פורק של vLLM) שילב אותו באופן native ואנחנו מקבלים ~3x תפוקה של ExLlamaV3 — עם מקביליות tensor/expert שפויה גם על מספרי כרטיס אי-זוגיים.
cardTitle: >
  EXL3 הוא סכמת הקוונטיזציה הטובה ביותר ל-AI מקומי נכון לעכשיו
titleTag: >
  EXL3: הקוונטיזציה הטובה ביותר ל-AI מקומי על Blackwell Lite - בלוג WebBrain
ogTitle: >
  EXL3 הוא סכמת הקוונטיזציה הטובה ביותר ל-AI מקומי נכון לעכשיו
ogDescription: >
  קוונטיזציית טרליס מבוססת-QTIP, native בפורק SparkInfer של vLLM: ~3x תפוקה של ExLlamaV3, bpw שברי, TP על כרטיסים אי-זוגיים, תמיכה ב-DGX Spark. ועוד כרטיסי הדגם EXL3 של turboderp.
twitterTitle: >
  EXL3 הוא סכמת הקוונטיזציה הטובה ביותר ל-AI מקומי נכון לעכשיו
twitterDescription: >
  SparkInfer + EXL3 = ~3x מהירויות של ExLlamaV3 על Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). עובד עם מספרי כרטיס אי-זוגיים. טרליס > הכול ב-bpw נמוך.
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  בילינו את החודשים האחרונים בהרצת מודלים מקומיים בכל דרך אפשרית — GGUF, EXL2, NVFP4, קוונטים של IQ, מה שתרצו — והפסיקה מתבררת: EXL3 של turboderp היא סכמת הקוונטיזציה הטובה ביותר ל-AI מקומי נכון לעכשיו, והפער הגדול ביותר הוא על חומרת Blackwell lite (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). מה שהשתנה לאחרונה הוא שהיא כבר לא כלואה במנוע אחד: SparkInfer, הפורק של vLLM, שילב אותה באופן native ועכשיו מרנדר צ'קפוינטים של EXL3 בכ-3x מהתפוקה שהיינו מקבלים ב-ExLlamaV3.
---

## למה EXL3 מנצחת הכול בביטרייטים נמוכים

EXL3 היא גרסה מוזרת של **QTIP** מ-Cornell RelaxML. בעוד ש-i-quants של GGUF ו-EXL2 משתמשים בתרגילי עיגול פר-בלוק, EXL3 מקודדת וקטורי משקולות רב-ממדיים ל*מבני טרליס tail-biting אופטימליים* באמצעות ספרות קוד פרוצדורליות וליבת Viterbi מאוחה. בפועל זה אומר שני דברים:

1. **יותר איכות לכל bit.** ב-3–4 bpw, EXL3 שומרת על מודלים קוהרנטיים במקומות שפורמטים ישנים מתחילים להתפרק. בריפו של turboderp יש Llama-3.1-70B-EXL3 קוהרנטי ב-**1.6 bpw** — עם ראש 3 bpw ומטמון של 4096 טוקנים, זה כל ה-70B מתחת ל-16 GB VRAM.
2. **ביטרייטים שבריריים.** `convert.py -b 4.25` — מכוונים לביטרייט שממלא בדיוק את הכרטיסים. כבר לא "4-bit חסר 2 GB, 5-bit לא נכנס".

גם הכלכלה של ההמרה היא חלק גדול מהסיפור. ה-README משווה ל-**AQLM**: קוונטיזציה של 70B עם AQLM לוקחת ~720 שעות GPU על A100 (בערך $850 באותו זמן). EXL3 מחשבת Hessians תוך כדי תנועה עם ליבת Viterbi המאוחה ועושה את כל ההמרה **בצעד אחד** — דקות ספורות למודלים קטנים, כמה שעות ל-70B+, על RTX 4090 בודד. לכן לפורמט באמת יש ספרייה של מודלים שכבר קוונטזו במקום שני ריפוויי ראווה.

בניגוד ל-EXL2 (ששינתה שמות של טנזורים כדי שיתאימו לעולם בצורת Llama), EXL3 שומרת על מבנה קבצי ה-HF המקורי, וזה בדיוק מה שאיפשר להטמיע אותה במנוע serving אמיתי.

## SparkInfer: EXL3 נמלטה מארגז החול של משתמש יחיד של ExLlama

גם ExLlamaV3 עצמה קיבלה האצת ענק השנה — ליבות v1.0.0 הכפילו בערך את התפוקה (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). עם תמיכה ב-draft של DFlash היא מגיעה ל-140+ tok/s על RTX PRO 6000 בודד ב-traces של סוכנות/קידוד.

אבל ExLlama היא ספריית תהליך יחיד — קונקורנציה גרועה, מגושמת ל-serving. לכן השילוב של SparkInfer כל כך חשוב. **SparkInfer הוא פורק של vLLM שהוא native ל-Blackwell** (מהחבר'ה של Local Inference Lab / Bittensor) עם סט ליבות CUDA משלו ("B12X"). הוא מכוון בדיוק למשפחת ה-Blackwell של consumer/edge — `sm_120` (סדרת RTX 50) ו-`sm_121` (DGX Spark), במפורש *לא* datacenter. וצד ה-EXL3 Trellis שלו ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) טוען צ'קפוינטים של EXL3 בצורה native — כולל מטעני MoE של GLM/DeepSeek חתוכי-דרגה — **בלי אריזה מחדש או קוונטיזציה מחדש**. פשוט מפעילים עם `--quantization exl3`.

התוצאות, מהריג שלנו (4x RTX PRO 6000, TP4, CUDA 13.2, פענוח ספקולטיבי של MTP):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 ב-3.0–3.5 bpw</strong> — ~48.9 tok/s בזרם יחיד בשילובים הראשונים, <strong>121 tok/s בזרם יחיד עם MTP3</strong> בגרסת SparkInfer הנוכחית, 297 tok/s ב-C4, 436 tok/s מצטבר ב-C8</li>
        <li>prefill של 8K: ~3,200–3,700 tok/s</li>
        <li>הקשר של 251K טוקן עם KV של fp8/NVFP4 על ארבעה כרטיסים, כשה-KV נשאר קטן בהרבה מבניית GGUF של אותו מודל</li>
</ul>
</div>

זה בערך **3x** מהתפוקה המתמשכת שהיינו מקבלים מאותם צ'קפוינטים של EXL3 תחת ExLlamaV3. הניצחונות מגיעים מהליבות ה-native ל-Blackwell עצמן — SparkInfer טוענת ל-+86% פענוח לעומת llama.cpp על RTX 5090 (512 tok/s בהקשר 128 על Qwen3.6-35B-A3B) — ועוד אצווה ברמת vLLM מעל פורמט שהיה בעבר לזרם יחיד בלבד.

## Blackwell lite הוא הבית הטבעי של EXL3

"Blackwell lite" היא משפחת sm_120/sm_121 — ה-GPU שיושבים על השולחן שלך ולא בארון:

- **RTX 5090** (32 GB) — מלך הפענוח בהקשר 128; SparkInfer מדד שם 512 tok/s
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — עמדות עבודה של 40/96 GB; ה-PRO 6000 הוא הנקודה המתוקה למודלים ברמת DGX בבית בלי הרעש של DGX
- **DGX Spark (GB10)** — זיכרון אחיד של 128 GB, sm_121. EXL3 היא מה שגורם למודלי MoE ברמת DeepSeek להיכנס בפועל על אחד: בניית DeepSeek V4 Flash EXL3 מזינה MoE של 284B עם הקשר של 262K טוקן, resident לחלוטין, על *Spark בודד* (~38–49 tok/s, ~1,055 tok/s prefill)

כאן ל-GPU חזקים של datacenter כמעט אין חשיבות — אלה בדיוק המכונות שבהן האיכות-ל-bit של הפורמט מתורגמת ללהיכנס או לא.

## מספרי כרטיס אי-זוגיים סוף-סוף עובדים

טנזור פראללל של vLLM הסטנדרטי דורש שמספרי ה-head של המודל יתחלקו במספר ה-GPU, ו-`--tensor-parallel-size 3` לא נתמך בהרבה מודלים. הפיצולים הגמישים של tensor- ו-expert-parallel של ExLlamaV3 טיפלו בהגדרות אי-זוגיות מיום הראשון (מיקום פר-שכבה, פר-מומחה עם מגבלות מקביליות פר-שכבה), ו-SparkInfer יורש את הגמישות הזו עם המתזמן של vLLM מעליה.

המכונה עם 3 ה-GPU שלנו (5090 + שני PRO 4000 — כן, באמת) רצה חלק. יש לוגים ציבוריים של **GLM-5.2 (753B) מוגש ב-TP=3 על פני שלושה DGX Spark** ב-15–16 tok/s פענוח עם הקשר של 215K — גודל מודל שהוא פשוט מחוץ להישג ידו של כל קונפיגורציה במספר זוגי שהיית יכול להרשות לעצמך. גם גדלי כרטיס מעורבים עובדים, כי צ'קפוינטים חתוכי-דרגה של EXL3 לא מתעניינים ב-VRAM אחיד; ממקבילים מומחים ותעלות, לא בריכות זיכרון.

## כרטיסי הדגם של turboderp שווים קליק

חשבון ה-[Hugging Face](https://huggingface.co/turboderp) של turboderp מארח עכשיו **148 מודלים**, עם [אוסף מודלי EXL3](https://hf.co/collections/turboderp/exl3-models) מתוחזק. הכרטיסים שם טובים באופן חריג: כל אחד תועד variants של bpw, אפשרויות מטמון KV, ואיזה runtime באמת בדק אותם. הבולטים העדכניים:

| מודל | למה זה מעניין |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | סוס העבודה של הקהילה (~574 הורדות). ב-4.15 bpw הוא מואץ על ידי פענוח ספקולטיבי של DFlash — 177+ tok/s ב-traces של קידוד, על PRO 6000 בודד. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 מומחים ב-~3 bpw. נכנס על DGX Spark; הכרטיס כולל את פרופילי Spark. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | מודל החשיבה הקטן עשוי כמו שצריך — מה שאנחנו מריצים במסלול המקומי של WebBrain למשימות סוכנות זולות. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | אח של הנ"ל, יותר קיבולת לכל VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | MoE פתוח של OpenAI, ~3 bpw; 120B בטווח GB דו-ספרתי. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | אותה מחלקת משקל, טרייד-אופים שונים; טוב לריגים של 3×24GB. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / variant של assistant | חדש לגמרי (בן שעות) — מודל היצירה של 30B ב-EXL3 native. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | מתמחה בקוד; איכות קידוד מצוינת של ~2.5–3 bpw לכל GB. |

## איך באמת מריצים את זה

- **משתמש יחיד, GPU אחד:** הישארו עם ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — מתקינים, מצביעים על ספרית מודל, גמור.
- **Serving / משתמשים מרובים / GPU מרובים:** משתמשים בפורק SparkInfer של vLLM. מצפים לבנייה מהמקור (CUDA 13.x ל-Blackwell), ואז `--quantization exl3`, מגדירים `--tensor-parallel-size` למספר הכרטיסים (אי-זוגי זה בסדר), מוסיפים `--kv-cache-dtype fp8` על עמדות עבודה או NVFP4 על GB10.
- **DGX Spark:** עוקבים אחר מתכון קבוע (למשל [זה של DeepSeek V4 Flash + SparkInfer](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — מסלול ההתבוננות של sm_121 וטעינת EXL3 מגיעים מוכנים מראש, והגדרות מטמון KV חשובות יותר מאשר על x86.

## שורה תחתונה

GGUF עדיין ברירת המחדל הבטוחה אם צריך ניידות של CPU/Apple/AMD, ול-NVFP4 יש מקום על Blackwell של datacenter. אבל אם אתה הבעלים של המכונה, הכרטיסים הם NVIDIA, ואכפת לך מ**איכות לכל bit לכל דולר**, EXL3 הוא הפורמט ו-Blackwell lite + SparkInfer הם הסטאק נכון לעכשיו. ~3x לעומת ExLlamaV3 על אותו קובץ, קונקורנצית serving אמיתית, מספרי כרטיס אי-זוגיים מתקבלים בברכה, וספריית first-party של מודלים שכבר הומרו. זו ההגדרה הטובה ביותר של AI מקומי שאני מכיר היום.

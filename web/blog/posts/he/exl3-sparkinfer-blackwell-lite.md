---
title: >
  EXL3 הוא פורמט הקוונטיזציה הטוב ביותר ל-AI מקומי כרגע — במיוחד על Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (פורמט הטרליס מבוסס-QTIP של turboderp) הוא הקוונטיזציה הטובה ביותר ב-bits נמוכים ל-AI מקומי על חומרת Blackwell lite. כעת הוא רץ כ-3x מהר יותר דרך SparkInfer, הפורק של vLLM — כולל על מספרי GPU אי-זוגיים ועל DGX Spark.
excerpt: >
  EXL3 שומר על יותר איכות לכל bit בהשוואה ל-GGUF או ל-EXL2, ממיר בזול, וה-GEMMs של הטרליס שלו משתלבים מושלם עם חומרת Blackwell sm_120/sm_121. SparkInfer (פורק של vLLM) שילב אותו באופן native ואנחנו מקבלים בערך פי 3 מה-throughput של ExLlamaV3 — עם מקביליות tensor/מומחים הגיונית גם על מספרי כרטיסים אי-זוגיים.
cardTitle: >
  EXL3 היא סכמת הקוונטיזציה הטובה ביותר ל-AI מקומי כרגע
titleTag: >
  EXL3: הקוונטיזציה הטובה ביותר ל-AI מקומי על Blackwell Lite - בלוג WebBrain
ogTitle: >
  EXL3 היא סכמת הקוונטיזציה הטובה ביותר ל-AI מקומי כרגע
ogDescription: >
  קוונטיזציית טרליס מבוססת-QTIP, native בפורק SparkInfer של vLLM: פי 3 מה-throughput של ExLlamaV3, bpw שברי, TP על כרטיסים אי-זוגיים, תמיכה ב-DGX Spark. ועוד: כרטיסי הדגמים של turboderp ל-EXL3.
twitterTitle: >
  EXL3 היא סכמת הקוונטיזציה הטובה ביותר ל-AI מקומי כרגע
twitterDescription: >
  SparkInfer + EXL3 = פי 3 ממהירויות ExLlamaV3 על Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). עובד גם עם מספרי כרטיסים אי-זוגיים. טרליס > הכול ב-bpw נמוך.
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
  בילינו את החודשים האחרונים בהרצת מודלים מקומיים בכל דרך אפשרית — GGUF, EXL2, NVFP4, קוונטים של IQ, מה שתרצו — והפסיקה הולכת ומתבהרת: EXL3 של turboderp היא סכמת הקוונטיזציה הטובה ביותר ל-AI מקומי כרגע, והפער רחב ביותר על חומרת Blackwell lite (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). מה שהשתנה לאחרונה הוא שהיא כבר לא כלואה במנוע אחד: SparkInfer, הפורק של vLLM, שילב אותה באופן native ועכשיו מרנדר checkpoint של EXL3 בכ-3x מה-throughput שקיבלנו ב-ExLlamaV3.
---

## למה EXL3 מנצחת הכול ב-bitrates נמוכים

EXL3 היא וריאנט מוזר של **QTIP** מ-Cornell RelaxML. בעוד ש-GGUF i-quants ו-EXL2 משתמשים בתרגילי עיגול פר-בלוק, EXL3 מקודדת וקטורי משקולות רבי-ממד ל-*מבני טרליס tail-biting אופטימליים* באמצעות ספרוני קוד פרוצדורליים וליבת Viterbi מאוחה. מבחינה מעשית זה אומר שני דברים:

1. **יותר איכות לכל bit.** ב-3–4 bpw, EXL3 שומרת על מודלים קוהרנטיים במקום שפורמטים ישנים מתחילים להתפרק. בריפו של turboderp יש Llama-3.1-70B-EXL3 קוהרנטי ב-**1.6 bpw** — עם head של 3 bpw ו-cache של 4096 טוקנים, כל ה-70B תחת 16 GB של VRAM.
2. **Bitrates שבריים.** `convert.py -b 4.25` — אתם מכוונים ל-bitrate שממלא את הכרטיסים בדיוק. אין יותר "4-bit חסר 2 GB, 5-bit לא נכנס".

הכלכלה של ההמרה היא גם חלק גדול מהסיפור. ה-README משווה מול **AQLM**: קוונטיזציה של 70B עם AQLM לוקחת כ-720 שעות GPU על A100 (בערך $850 באותו זמן). EXL3 מחשבת Hessians on the fly עם ליבת ה-Viterbi המאוחה ועושה את כל ההמרה **בצעד אחד** — כמה דקות למודלים קטנים, כמה שעות ל-70B+, על RTX 4090 בודדת. זו הסיבה שלפורמט יש באמת ספרייה של מודלים שכבר קוונטזו במקום כמה ריפווי ראווה.

בניגוד ל-EXL2 (ששינתה שמות של טנסורים כדי שיתאימו לעולם בצורת Llama), EXL3 שומרת על מבנה הקבצים המקורי של HF, וזה בדיוק מה שאפשר להכניס אותה למנוע serving אמיתי.

## SparkInfer: EXL3 נמלטה מארגז החול של משתמש יחיד של ExLlama

גם ExLlamaV3 עצמה קיבלה האצות אדירה השנה — ליבות ה-v1.0.0 הכפילו בערך את ה-throughput (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). עם תמיכה ב-draft של DFlash היא מגיעה ל-140+ tok/s על RTX PRO 6000 בודדת ב-traces של סוכנים/קוד.

אבל ExLlama היא ספריית תהליך יחיד — קונקורנציה גרועה, מסורבלת ל-serving. זו הסיבה שהשילוב של SparkInfer כל כך חשוב. **SparkInfer הוא פורק של vLLM שהוא native ל-Blackwell** (מהחבר'ה של Local Inference Lab / Bittensor) עם סט ליבות CUDA משלו ("B12X"). הוא מכוון בדיוק למשפחת ה-Blackwell של consumer/edge — `sm_120` (סדרת RTX 50) ו-`sm_121` (DGX Spark), במפורש *לא* datacenter. וצד ה-EXL3 Trellis שלו ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) טוען checkpoint של EXL3 באופן native — כולל מטעני MoE של GLM/DeepSeek פרוסים לפי rank — **בלי אריזה מחדש ובלי קוונטיזציה מחדש**. פשוט מפעילים עם `--quantization exl3`.

התוצאה, מהריג שלנו (4x RTX PRO 6000, TP4, CUDA 13.2, פענוח ספקולטיבי עם MTP):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 ב-3.0–3.5 bpw</strong> — כ-48.9 tok/s בזרם יחיד בשילובים הראשונים, <strong>121 tok/s בזרם יחיד עם MTP3</strong> בגרסת SparkInfer הנוכחית, 297 tok/s ב-C4, 436 tok/s מצטבר ב-C8</li>
        <li>Prefill של 8K: כ-3,200–3,700 tok/s</li>
        <li>הקשר של 251K טוקנים עם KV ב-fp8/NVFP4 על ארבעה כרטיסים, כשה-KV נשאר קטן בהרבה מ-build של GGUF לאותו מודל</li>
</ul>
</div>

זה בערך **פי 3** מה-throughput המתמשך שקיבלנו מאותם checkpoint של EXL3 תחת ExLlamaV3. הניצחונות מגיעים מהליבות ה-native ל-Blackwell עצמן — SparkInfer טוענת ל-+86% פענוח לעומת llama.cpp על RTX 5090 (512 tok/s בהקשר של 128 על Qwen3.6-35B-A3B) — בתוספת batching ברמת vLLM על גבי פורמט שהיה בעבר חד-זרמי בלבד.

## Blackwell lite הוא הבית הטבעי של EXL3

"Blackwell lite" הוא משפחת ה-sm_120/sm_121 — ה-GPU שיושנים על השולחן שלכם ולא בארון תקשורת:

- **RTX 5090** (32 GB) — מלכת הפענוח בהקשר של 128; SparkInfer מדד שם 512 tok/s
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — עמדות עבודה של 40/96 GB; ה-PRO 6000 היא הנקודה המתוקה למודלים ברמת DGX בבלי בלי רעש ה-DGX
- **DGX Spark (GB10)** — 128 GB של זיכרון אחיד, sm_121. EXL3 היא מה שגורם למודלי MoE ברמת DeepSeek באמת להיכנס לתוכו: build של DeepSeek V4 Flash EXL3 מזין MoE של 284B עם הקשר מלא של 262K טוקנים, הכל resident, על *Spark אחד* (כ-38–49 tok/s, כ-1,055 tok/s prefill)

ל-GPU חזקים של datacenter כמעט אין כאן משמעות — אלה בדיוק המכונות שבהן האיכות-ל-bit של הפורמט מתורגמת לנכנס או לא נכנס.

## סוף סוף מספרי כרטיסים אי-זוגיים עובדים

טנזור פראללל של vLLm הסטנדרטי דורש שמספרי ה-heads של המודל יתחלקו בדיוק במספר ה-GPU, ו-`--tensor-parallel-size 3` לא נתמך בהרבה מודלים. החלוקות הגמישות של tensor- ו-expert-parallel ב-ExLlamaV3 טיפלו בהגדרות אי-זוגיות מהיום הראשון (מיקום פר-שכבה, פר-מומחה עם מגבלות מקביליות פר-שכבה), ו-SparkInfer יורש את הגמישות הזו עם ה-scheduler של vLLM מעליה.

המכונה שלנו עם 3 GPU (5090 + שני PRO 4000 — כן, באמת) רצה חלק. יש לוגים ציבוריים של **GLM-5.2 (753B) מוגש ב-TP=3 על פני שלושה DGX Spark** בפענוח של 15–16 tok/s עם הקשר של 215K — גודל מודל שהוא פשוט מחוץ להישג ידו של כל קונפיגורציה עם מספר זוגי שיכולתם להרשות לעצמכם. גדלי כרטיסים מעורבים עובדים גם הם, כי ה-checkpoint הפרוסים לפי rank של EXL3 לא מתעניינים ב-VRAM אחיד; אתם מקבילים מומחים וערוצים, לא בריכות זיכרון.

## כרטיסי הדגמים של turboderp שווים קליק

[חשבון ההאגינג פייס](https://huggingface.co/turboderp) של turboderp מארח עכשיו **148 מודלים**, עם [אוסף מודלי EXL3](https://hf.co/collections/turboderp/exl3-models) מתוחזק. הכרטיסים שם טובים בצורה יוצאת דופן: כל אחד מתעד וריאנטים של bpw, אפשרויות KV-cache, ואיזה runtime באמת בדק אותם. הבולטים כרגע:

| Model | למה זה מעניין |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | סוס העבודה של הקהילה (כ-574 הורדות). ב-4.15 bpw הוא מואץ על ידי פענוח ספקולטיבי עם DFlash — 177+ tok/s ב-traces של קוד, PRO 6000 בודדת. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 מומחים בכ-3 bpw. נכנס על DGX Spark; הכרטיס כולל את פרופילי ה-Spark. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | מודל החשיבה הקטן שעשוי כמו שצריך — מה שאנחנו מריצים במסלול המקומי של WebBrain למשימות סוכנות זולות. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | אח של הנ"ל, יותר קיבולת לכל VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | ה-MoE הפתוח של OpenAI, בכ-3 bpw; 120B בטווח ה-GB של ספרתיים. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | אותו מחלקת משקל, טרייד-אופים שונים; טוב לריגים של 3×24GB. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / וריאנט ה-assistant | חדש לגמרי (בן שעות) — מודל היצירה של 30B ב-EXL3 native. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | מתמחה בקוד; איכות קוד מצוינת של כ-2.5–3 bpw לכל GB. |

## איך באמת מריצים את זה

- **משתמש יחיד, GPU אחד:** הישארו עם ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — מתקינים, מצביעים על ספריית מודל, גמור.
- **Serving / ריבוי משתמשים / ריבוי GPU:** השתמשו בפורק SparkInfer של vLLM. צפו לבנייה מקוד source (CUDA 13.x ל-Blackwell), ואז `--quantization exl3`, הגדירו את `--tensor-parallel-size` למספר הכרטיסים שלכם (אי-זוגי זה בסדר), הוסיפו `--kv-cache-dtype fp8` בעמדות עבודה או NVFP4 על GB10.
- **DGX Spark:** עקבו אחר מתכון pinned (למשל [זה של DeepSeek V4 Flash + SparkInfer](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — נתיב ה-attention של sm_121 וטעינת EXL3 מגיעים מוכנים מראש, והגדרות ה-KV-cache משנות יותר מאשר על x86.

## השורה התחתונה

GGUF עדיין ברירת המחדל הבטוחה אם אתם צריכים ניידות של CPU/Apple/AMD, ול-NVFP4 יש מקום ב-Blackwell של datacenter. אבל אם המכונה בבעלותכם, הכרטיסים הם NVIDIA, ואכפת לכם מ**איכות לכל bit לכל דולר**, EXL3 הוא הפורמט ו-Blackwell lite + SparkInfer הם הסטאק כרגע. פי 3 לעומת ExLlamaV3 על אותם קבצים, קונקורנציה אמיתית של serving, מספרי כרטיסים אי-זוגיים מתקבלים בברכה, וספריית first-party של מודלים שכבר הומרו. זוהי הגדרת ה-local-AI הטובה ביותר שאני מכיר היום.

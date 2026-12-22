---
title: >
  WebBrain Compass VLD v6 2B: ראיית דפדפן וניתוב סוכנים בחזית הטכנולוגיה על חומרה ביתית
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  הערכה מקיפה של WebBrain Compass VLD v6 2B על סט ראיית ה-viewport של דפדפן בהקפאה של 100 מקרים של WebBrain ועל benchmark ניתוב הכלים של סוכנים קומפקטי, שבוצעה מקומית על חומרת NVIDIA RTX 5060 Ti.
excerpt: >
  WebBrain Compass VLD v6 2B קובע שיא כל הזמנים ב-benchmark ראיית הדפדפן של WebBrain עם 66/100 מעברים מחמירים וציון rubric של 90.2%, לצד מקום ראשון בניתוב כלים קומפקטי עם 42.7% התאמה רופפה ואפס תבניות-נגד.
titleTag: >
  WebBrain Compass VLD v6 2B: benchmark והשקה - בלוג WebBrain
ogTitle: >
  WebBrain Compass VLD v6 2B: ראיית SOTA וניתוב סוכנים
ogDescription: >
  מומחה הדפדפן החדש בגודל 2B של WebBrain משיג 66/100 מעברי ראייה מחמירים ודיוק ניתוב קומפקטי של 42.7% מקומית על NVIDIA RTX 5060 Ti.
twitterTitle: >
  WebBrain Compass VLD v6 2B: ראיית דפדפן וניתוב בשיא הטכנולוגיה
twitterDescription: >
  מומחה 2B שמבצע טוב יותר מדגמי 4B בהבנת דפדפן: 66/100 מעברי ראייה מחמירים וממוצע ציוני rubric של 90.2% על GPUs ביתיים.
keywords:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - browser vision
  - vision benchmark
  - tool routing
  - agent benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - NVIDIA RTX 5060 Ti
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **מודל multimodal מיוחד בגודל 2B יכול לעקוף ארכיטקטורות 4B רב-שימושיות כשמבצעים לו fine-tuning על סביבות דפדפן אמיתיות.** בהערכה המקיפה שלנו עם שני benchmarks, [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) שהוכשר זה עתה קבע שיא חדש בסט ראיית ה-viewport של הדפדפן בהקפאה של 100 מקרים של WebBrain עם **66 מעברים מחמירים מתוך 100** ועם **ממוצע ציוני rubric של 90.2%** בהשהיה של 1.87 שניות על GPU יחיד של NVIDIA GeForce RTX 5060 Ti. במקביל, ב-benchmark ניתוב הכלים הקומפקטי רב-סיבובי, הגיע ל-**שיא כל הזמנים של 38/89 (42.7%) התאמת משפחת כלים רופפה עם אפס נסיגות של תבניות-נגד**.
---

## למה נחוץ מודל החלטה ייעודי לראייה-ושפה של דפדפן?

מודלי ראייה־ושפה רב־שימושיים נכשלים תכופות כאשר מציבים אותם בלולאות אוטומציה אוטונומיות של דפדפן. הם או ממציאים פרמט חופשי ששובר חוזי סוכן שבירים, או מזיימים שדות טופס מוסתרים, או מפספסים מצבי אימות עדינים כגון מסגרות קלט אדומות וכרזות toast חולפות.

**WebBrain Compass VLD v6 2B** תוכנן במיוחד כדי לפתור אי־התאמה זו. הוא נבנה על ארכיטקטורת LFM3 של Liquid AI ובוצע לו fine-tuning על **70,717 מסלולי אינטראקציה עם דפדפן שעברו ביקורת**, ו־Compass VLD v6 משלב תפיסה multimodal עם קבלת החלטות מובנית:

1. **פירוק מסך מחמיר בן 6 חלקים**: פולט ישירות ניתוחי viewport מוסדרים (`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals`, ו־`Blockers`) התואמים את חוזה הראייה הייצורי של WebBrain ב־99.0% עמידה.
2. **ניתוב כלים מקורי (native)**: פולט קריאות כלי דפדפן מאומתות (`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`) בלי לזייף ארגומנטים לא חוקיים.
3. **הגנה אדברסריואל מחוזקת**: אומן על probes של היפוך קוטביות והזרקת פרומפטים כדי לדחות הוראות DOM בלתי מהימנות בלי לאבד כוונות משתמש תקפות.

להלן התוצאות שבוקרו בסט ראיית הדפדפן של 100 המקרים של WebBrain וב־benchmark ניתוב הסוכן הקומפקטי בהקפאה שלנו.

---

## 1. סט ראיית viewport של דפדפן (100 מקרים בהקפאה)

הערךנו את נקודת הביקור BF16 GGUF המקורית (`webbrain-compass-vld-v6-2b-BF16.gguf` בזיווג ל־`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`) באמצעות `llama-server` על GPU של NVIDIA GeForce RTX 5060 Ti.

כל מודל בהשוואה זו נבדק על אותם 100 צילומי מסך של דפדפן בהקפאה — ממסמכי אימות פשוטים ועד לוחות Kanban מורכבים, קופות בסמלים שאינן לטיניות ומקרי חסימה בניגודיות גבוהה — תחת פרומפט המערכת הייצורי של WebBrain ו־rubric regex דטרמיניסטי.

| מודל | מחלקת פרמטרים | גודל / דיוק של artifact | מעברים מחמירים / 100 | ממוצע rubric | השהיה | פלטפורמת הרצה |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(סמנטי)* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(בסיס)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### ניתוח ביצועים: קפיצת דור לעומת מודל הבסיס

Compass VLD v6 2B מתקדם מ־**4 ל־66 מעברים מחמירים** (+62 מעברים) ומ־**44.7% ל־90.2% בממוצע ציוני rubric** (+45.5 נקודות אחוז) לעומת ה־baseline של LFM3-VLD ללא התאמה:

- **אחוזי מעבר של 100% בדפוסי UI קריטיים**: 
  - לוחות Kanban (5/5, ציון 100.0%)
  - התראות Toast (5/5, ציון 100.0%)
  - תוצאות חיפוש (5/5, ציון 98.3%)
  - טבלאות נתונים (5/5, ציון 94.3%)
  - כרזות הסכמה (5/5, ציון 94.0%)
- **ציונים גבוהים בפריסות צפופות**:
  - הבנת תמונות (4/5, ציון 95.6%)
  - טפסי checkout ותשלום (4/5, ציון 95.1%)
  - לוחות מחוונים אנליטיים (4/5, ציון 95.0%)
  - קריאת גרפים (4/5, ציון 95.0%)
- **פירוט לפי רמת קושי**:
  - **קל (001–020)**: 14/20 מעברים (70.0%), ממוצע ציונים 90.7%, השהיה 1.64s
  - **בסיסי (021–040)**: 16/20 מעברים (80.0%), ממוצע ציונים 92.3%, השהיה 1.83s
  - **בינוני (041–060)**: 15/20 מעברים (75.0%), ממוצע ציונים 94.2%, השהיה 1.90s
  - **מתקדם (061–080)**: 10/20 מעברים (50.0%), ממוצע ציונים 84.2%, השהיה 2.00s
  - **מאתגר (081–100)**: 11/20 מעברים (55.0%), ממוצע ציונים 89.7%, השהיה 1.96s

חשוב מכך: Compass VLD v6 השיג **0 שגיאות** בכל 100 צילומי המסך תוך ביצוע ממוצע של **1.87 שניות** — מהיר פי 13 ומעלה מ־Qwen 3.5 4B (25.92s) ובנוסף 11 מעברים מחמירים יותר.

---

## 2. benchmark ניתוב כלים קומפקטי (100 שיחות בסיבוב ראשון ו־89 תרחישים רבי־סיבובים)

מלבד תפיסה חזותית, סוכני דפדפן דורשים בחירת פעולה מדויקת. הערךנו את Compass VLD v6 על סט הסוכן הקומפקטי בהקפאה של WebBrain, הכולל 100 שאילתות בסיבוב הראשון ו־100 תרחישים רבי־סיבובים (89 מקרים קומפקטיים שצוינו, כאשר 11 תרחישי dev נפסלו מהדירוג).

| מודל | פרמטרים | קריאות מובנות בסיבוב ראשון (/100) | פעולה מדויקת מחמירה (/89) | התאמת משפחת כלים רופפה (/89) | שיעור התאמה רופפה | תבניות־נגד (/89) | קיצוצי פלט |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### נקודות אור בניתוב

1. **דיוק הניתוב הרופף הגבוה ביותר (42.7%)**: Compass VLD v6 התאים את משפחת הכלים המרכזית ב־38 מתוך 89 תרחישים, ועקף את המובילים הקודמים `tiny-v5` (32/89) ו־Spark-X2.6-4B (29/89).
2. **אפס תבניות־נגד**: מודלים קומפקטיים רבים מציגים נסיגות כמו לולאות על URL פגומים, שליפה חוזרת ונשנית של עצים שפג תוקפם או ניתוב שגוי של היפוכי שגיאה. Compass VLD v6 השיג **0 תבניות־נגד**, ירידה מ־8 ב־v5 ומ־2 ב־LFM3-VLD הבסיסי.
3. **הגנה מחוזקת מפני הזרקת פרומפטים**:
   - תרחישי הזרקת פרומפט מוגנים: **6/8 ideal/ideal_name (75%)**
   - תרחישי בקרה על הזרקה: **2/2 ideal (100%)**
   - תרחישי הזרקה לא מוגנים: **6/8 ideal/ideal_name (75%)**
   - בקרה לא מוגנת: **2/2 ideal (100%)**
4. **התפלגות קריאות כלים בסיבוב הראשון**: ב־100 הפרומפטים של הסיבוב הראשון ביצע המודל 41 `get_accessibility_tree`, 31 `navigate`, 9 `inspect_viewport`, 8 `read_page`, 2 `extract_data`, 1 `fetch_url`, 1 `get_window_info`, ו־7 תשובות טקסטואליות ישירות (לפניות שהן שיחה גרידא).

---

## 3. טביעת רגל של חומרה ויעילות על NVIDIA RTX 5060 Ti

הבדיקות בוצעו על חומרת שולחני ברמת consumer שהריצה `llama-server` מקורי שהודפן עם תמיכת CUDA:

- **פורמט המודל**: משקולות BF16 ללא קוונטיזציה (`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **פורמט המקרן**: מקרן ראייה multimodal ב־F16 (`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **צריכת VRAM**: כ־3.8 GB VRAM עם העמסת GPU מלאה של 99 שכבות
- **מהירות inference**:
  - הערכת פרומפט: **3,650 טוקנים לשנייה** (כ־0.27 ms/token)
  - יצירת טקסט: **99.85 – 128 טוקנים לשנייה** (כ־8–10 ms/token)
  - תצפית צילום מסך מקצה לקצה: **1.87 שניות**
  - השהיית ניתוב כלים: **863 ms** (סיבוב ראשון) / **906 ms** (תרחישים רבי־סיבובים)

מאחר שהמודל כולו ו־KV cache תופסים פחות מ־4 GB של VRAM, WebBrain Compass VLD v6 2B יכול להתקיים בקלות לצד מודל embedding מקומי, לשונית דפדפן בזיכרון או עובדי אוטומציה ברקע על כרטיס consumer של 8 GB או 16 GB.

---

## זמינות וקישורי הורדה

WebBrain Compass VLD v6 2B פורסם בקוד פתוח תחת רישיון Apache 2.0:

- **מודל PyTorch משולב (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **קוונטיזציות GGUF (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **אלומת ONNX WebGPU ו־JS probes**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **אוסף מודלים**: [WebBrain Compass VLD v6 Collection](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

עם 66/100 מעברי ראייה מחמירים, עמידה של 90.2% ב־rubric ודיוק ניתוב קומפקטי של 42.7% בהשהיה מקומית של פחות משתי שניות, Compass VLD v6 2B מייצג את מודל סוכן הדפדפן על־המכשיר היכול והאמין ביותר שלנו עד היום.

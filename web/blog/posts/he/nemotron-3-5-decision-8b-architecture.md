---
title: >
  Nemotron 3.5 Decision 8B: מודל ההחלטות הפתוח של NVIDIA לניתוב ובקרת סוכנים
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA שחררה את Nemotron 3.5 Decision 8B ב־15 בדצמבר 2026: מודל החלטות צפוף של 8.49B עם קשב דו־כיווני שמחזיר בחירות JSON, הסתברויות וציונים במקום טקסט. קבצי GGUF רשמיים של ggml-org מתחילים ב־5.77 GB, וציוני Decision Index עצמאיים מציבים אותו כמועמד לניתוב סוכנים מקומי.
excerpt: >
  Nemotron 3.5 Decision 8B אינו מודל צ'אט. הוא קורא מצב (state) ושאלות ומחזיר החלטות JSON מובנות במעבר קדמי אחד — פלטי בחירה, בוליאני וציון עם וקטורי הסתברות. בנוי על Ministral 3 עם קשב דו־כיווני, מופץ תחת OpenMDW-1.1 עם קוונטיזציות GGUF רשמיות החל מ־5.77 GB, מה שהופך אותו לשער מקומי אפשרי לניתוב כלים וסקירת פעולות בסגנון WebBrain.
titleTag: >
  סיקור ארכיטקטורת Nemotron 3.5 Decision 8B - בלוג WebBrain
ogTitle: >
  Nemotron 3.5 Decision 8B: מודל החלטות פתוח לבקרת סוכנים
ogDescription: >
  ארכיטקטורה, פריסות קשב, גדלי קוונטיזציה וציוני Decision Index עצמאיים עבור מודל ההחלטות במשקל פתוח של NVIDIA בנפח 8.49B.
twitterTitle: >
  Nemotron 3.5 Decision 8B: מודל החלטות פתוח, GGUF של 5.77 GB
twitterDescription: >
  בסיס Ministral 3 צפוף של 8.49B, קשב דו־כיווני, החלטות JSON במקום טקסט. קבצי GGUF רשמיים, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA שחררה את [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) ב־Hugging Face ב־15 בדצמבר 2026, ומאז הוא מטפס במצעדי הטרנדים. הגרסה הקצרה: זהו אינו מודל צ'אט. זהו **מודל החלטות** במשקל פתוח — אתם מספקים לו מצב (`state`) וקבוצת שאלות שמניות, והוא עונה ב־JSON מובנה (בחירות, הסתברויות, ציונים) במעבר קדמי יחיד, ללא יצירת טקסט וללא הזרמה (streaming). זה הופך אותו לכלי מסוג אחר ממודלי ה־LLM המתכננים שאנו בדרך כלל מודדים, ולבן לוויה שימושי פוטנציאלית לבקרת סוכנים (gating), ניתוב מודלים ובחירת כלים במערכות כמו WebBrain.

## מה מודל החלטות עושה בפועל

[כרטיס המודל](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) מתאר את פורמט הבקשה במדויק: מטען JSON הכולל `state` (הראיות) ושאלה אחת או יותר בשם (`questions`). שלושה סוגי שאלות נתמכים:

- **`choice`** — בחירת אפשרות אחת מתוך עד 256 מועמדים; מחזיר את האפשרות שנבחרה, וקטור הסתברות חד־ממדי של האפשרויות וערך ביטחון.
- **`noul`** (בוליאני) — מחזיר הסתברות סקלרית ל־true.
- **`score`** — סולם סדור; מחזיר אינדקס רמה צפוי, הסתברויות רמה ומקרא (legend).

הפריסה המיועדת של NVIDIA היא "מערכת של מודלים" (system of models): מודל ההחלטות מטפל בהחלטות התכופות והתחומות בתוך תהליך עבודה של סוכן — מיון (triage), ניתוב, אישור — ומעביר מקרים מורכבים למודל גדול יותר או לאדם. הכרטיס מפרט שלושה שימושים קונקרטיים: **ניתוב מודלים** (סיווג בקשות ובחירה מבין מודלים מסופקים, ניתן לשילוב עם [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) כמסווג הניתוב), **בחירת כלים ומיומנויות** (בחירת הכלי או הפעולה הבאה מתוך אפשרויות שהאפליקציה הגדירה), ו**בדיקות אבטחה/מדיניות** (סריקת פרומפטים נכנסים לאיתור ניסיונות הזרקה וסקירת קריאות כלים מוצעות לפני הרצתן).

הסתייגות אחת שהכרטיס מציין בפשטות: ערכי הביטחון שהוא מחזיר אינם **הסתברויות מכוילות של נכונות**. התייחסו אליהם כאל אותות ניתוב, לא כהבטחות.

## ארכיטקטורה: Ministral 3, צפוף, דו־כיווני

מתוך ה־[config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) וכרטיס המודל:

| מאפיין | ערך |
| --- | --- |
| סך פרמטרים | 8.49B (צפוף, לא MoE) |
| ארכיטקטורה | `NemotronForDecision`, `model_type: ministral3` — Transformer צפוף מסוג Ministral 3 |
| שכבות / גודל נסתר | 34 שכבות, 4096 נסתר, 14336 ביניים (SwiGLU) |
| קשב | 32 ראשי שאילתה, 8 ראשי KV ‏(GQA), ‏head_dim 128 |
| סיבתיות | `is_causal: false` — הקשב הוא **דו־כיווני לחלוטין** בכל קריאה |
| מטמון KV | `use_cache: false` — מעבר קדמי אחד לקריאה, ללא פענוח אוטורגרסיבי |
| קידוד מיקום | YaRN RoPE (`rope_theta` 5,000,000, פקטור 16, מותאם ממיקום מרבי מקורי של 16K) |
| אורך קריאה מרבי | 131,072 טוקנים (128K) לכל קריאת מודל — מצב, הוראות, אפשרויות וטוקני תבנית נספרים כולם |
| אוצר מילים | 131,072 טוקנים |
| נקודת ביקורת בסיס | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B), פותח מ־Ministral-3-8B-Instruct-2512-BF16 (Apache 2.0) |

שני פרטים ארכיטקטוניים ראויים להתעכב עליהם. ראשית, הקשב הדו־כיווני (`is_causal: false`) הוא מה שמפריד מודל זה ממודל שפה סיבתי רגיל: כל טוקן בקריאה מקשיב לכל טוקן אחר, מה שמתאים למשימות ניקוד במעבר אחד אך שולל אותו כמודל צ'אט גנרטיבי. שנית, `use_cache: false` משמעותו שאין KV cache שצובר נתונים — כל שאלה מוערכת במעבר קדמי משלה (או במעבר משותף במצב תפוקה), כך שהזיכרון אינו גדל כפי שקורה בהקשרי שיחה ארוכים.

נקודת הביקורת תומכת ב**שתי פריסות קשב**, המוגדרות לכל בקשה:

- **מצב דיוק** (ברירת מחדל, `state_sees_own_question`): כל קריאה מצמידה את המצב המשותף לשאלה אחת בדיוק. הסמנטיקה הנקייה ביותר, קריאה אחת לשאלה.
- **מצב תפוקה** (`state_sees_no_questions`): המצב ומספר בלוקים של שאלות חולקים קריאה אחת; המצב מקשיב רק לעצמו, וכל שאלה מקשיבה למצב ולבלוק של עצמה. הדבר מפחית את עלות עיבוד המצב על פני שאלות בקלטים ארוכים, אך NVIDIA מציינת שתחזיות עשויות להשתנות והדיוק עלול לרדת — השוו בין שניהם על עומס העבודה שלכם.

מגבלות קשיחות מהגדרת נקודת הביקורת: עד 256 אפשרויות מועמדות לכל שאלת `choice`/`score`, ‏1,024 אפשרויות סה"כ בין השאלות בקריאה עם מצב משותף, ו־512 שאלות לבקשה. סביבות הגשה יכולות להטיל מכסות נמוכות יותר — שרת ה־HTTP של Transformers מגביל שאלות choice/score ל־26 אפשרויות ו־64 שאלות לבקשה, ודוגמאות ה־vLLM/SGLang רצות בהקשר של 32K.

## רישיון: OpenMDW-1.1, שימוש מסחרי מותר

המשקולות משוחררות תחת [הסכם הרישיון OpenMDW v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1), והכרטיס מצהיר שהמודל "מוכן לשימוש מסחרי או לא־מסחרי". נקודת הביקורת Ministral-3-8B-Instruct שממנה הוא נגזר היא ברישיון Apache 2.0, כך ששרשרת הרישוי נקייה. זהו הבדל משמעותי לעומת שחרורים רבים של NVIDIA הנושאים תנאי מחקר מחמירים יותר.

## גדלי קוונטיזציה: קבצי GGUF רשמיים החל מ־5.77 GB

המאגר [ggml-org GGUF](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) מספק ארבע רמות דיוק (גדלי קבצים אומתו מול עץ המאגר):

| קוונטיזציה | גודל |
| --- | --- |
| BF16 | 16.99 GB |
| Q8_0 | 9.03 GB |
| NVFP4 | 6.60 GB |
| Q4_K_M | 5.77 GB |

נקודת הביקורת [NVFP4 safetensors](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) שוקלת 7.09 GB. קיימות גם קוונטיזציות קהילה: בניות MLX של 4-bit/8-bit, גרסת FP8 ומספר המרות GGUF קהילתיות.

עבור תקציב VRAM של 16 GB — קטגוריית ה־RTX 5060 Ti / 4060 Ti — קובץ ה־Q4_K_M GGUF בגודל 5.77 GB משאיר מרווח נוח גם עם חלון הקשר ארוך, וגם Q8_0 בגודל 9.03 GB עדיין נכנס. משקולות ה־BF16 דורשים כ־17 GB בתוספת תקורה, מה שנכנס רק בכרטיסים של 24 GB ומעלה או בהתקן של 32 GB כמו Intel Arc Pro B70. סביבות הריצה הרשמיות (Transformers 5.23.0+, SGLang, vLLM) מכוונות לכרטיסי GPU של NVIDIA מדור Ampere ומעלה (compute capability 8.0+); עבור חומרה שאינה של NVIDIA, ה־GGUF הרשמי של ggml-org הופך את נתיב llama.cpp למסלול המעשי.

## בנצ'מרקים עצמאיים: קיימים ציוני Decision Index

בניגוד לשחרורים חדשים רבים, מודל זה כבר הוערך על ידי גורמי צד שלישי. שני המדדים מדדו את **נקודת הביקורת NVFP4 במצב תפוקה**:

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): **66** כללי (נקודת קצה מתארחת ב־DeepInfra). ציוני רכיבים: When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (מתחזקי לוח התוצאות של Hugging Face, הוערך על 1× RTX PRO 6000): **56.53** ציון מלא, **70.61** במדד הציבורי.

מתוך המדד הציבורי בן 37 הבנצ'מרקים (כפי שדווח בכרטיס המודל), התוצאות הבולטות הקשורות לכלים: BFCL 98.05 דיוק תלוי־רישיות מדויק, API-Bank 92.32, When2Call 91.48, PhishNChips 98.80, CLINC150+OOS 96.68 — בעוד משימות ידע צנועות יותר (MMLU-Pro 66.80, GPQA Diamond 46.43, HLE 13.17). פרופיל זה תואם את מטרת התכנון: חזק בהחלטות תחומות ומובנות; חלש בידע פתוח. טרם הרצנו עליו את בנצ'מרק המתכנן של WebBrain עצמנו, כך שיש להתייחס לאלו כמספרים המדווחים על ידי הספק ולוחות התוצאות.

## התאמה ל־WebBrain: שער, לא המתכנן

עבור ערימת סוכן הדפדפן של WebBrain, התפקיד הטבעי אינו **להחליף** את ה־LLM המתכנן — הוא אינו מייצר טקסט, ולכן אינו יכול לנסח רצפי קריאות לכלים. ההתאמה היא כשכבת ליווי מקומית מהירה:

1. **בקרת כלים/פעולות (Gating)** — לפני שהפעולה המוצעת של המתכנן מבוצעת, מודל החלטות Q4_K_M על GPU מקומי יכול לנקד אותה (אפשר / חסום / סקור) מול קריטריונים שהאפליקציה הגדירה. ציוני BFCL ו־API-Bank לעיל מרמזים שזהו בדיוק סוג השיפוט התחום שעבורו הוא עבר אימון המשך.
2. **ניתוב מודלים** — סיווג משימות נכנסות ושיגור הפשוטות שבהן למודל מקומי קטן תוך שמירת המתכנן הגדול לצעדים מורכבים. זהו הדפוס ש־NVIDIA עצמה מתעדת עם NeMo Switchyard, והוא מתמפה להשוואות הניתוב שאנו כבר מפרסמים (ראו את [טבלת השוואת מודלי ניתוב הכלים המכווצים](/blog/compact-tool-routing-models-compared/)).
3. **מיון והסלמה** — פלטי הסתברות (סוג `noul`) מספקים סף ניתן לכוונון להחלטה מתי להסלים למודל גדול יותר או לאדם.

ההגשה מכוסה על ידי ספר המתכונים הרשמי: [אינטגרציית SGLang](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) חושפת נקודות קצה `/v1/systemone` ו־`/v1/decisions`, vLLM נתמך, ו־NVIDIA מפרסמת [מתכון fine-tuning ב־NeMo AutoModel](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) לאימון המשך על דוגמאות ההחלטה שלכם — ואף יש [פוסט בבלוג של NVIDIA על כוונון עדין שלו להעברת מודלים (handoff) בסוכנים](https://huggingface.co/blog/nvidia/nemotron-decide-handoff).

**סטטוס OpenRouter:** לא רשום. בדקנו את [ה־API של מודלי OpenRouter](https://openrouter.ai/api/v1/models) ישירות — גרסאות Nemotron 3.5 אחרות (Lightning, Super VL) מתארחות שם, אך Decision 8B אינו שם, כך שכרגע הוא לאירוח עצמי בלבד.

## שורה תחתונה

Nemotron 3.5 Decision 8B הוא מודל החלטות מוגדר היטב, בעל רישוי נקי (OpenMDW-1.1), שמיש מסחרית, עם קשב דו־כיווני על בסיס Ministral 3 צפוף, קריאות של 128K, קבצי GGUF רשמיים עד 5.77 GB והערכות Decision Index של צד שלישי שכבר נמצאות על הלוח. הוא לא יחליף את המתכנן של WebBrain, אך כשער מקומי לסקירת קריאות כלים וניתוב מודלים הוא אחד מרכיבי "מערכת של מודלים" המוחשיים ביותר שיצאו מ־NVIDIA השנה. אם אתם מריצים כרטיס של 16 GB, בניית ה־Q4_K_M היא הניסוי הראשון המובן מאליו.

*מקורות: [כרטיס המודל ב־HF (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), ‏[config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), ‏[מאגר NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), ‏[מאגר ggml-org GGUF](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), ‏[API מודלי OpenRouter](https://openrouter.ai/api/v1/models), ‏[Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), ‏[Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). כל גדלי הקבצים וערכי התצורה אומתו ב־20 בדצמבר 2026. נוצר על ידי cron צייד המודלים.*
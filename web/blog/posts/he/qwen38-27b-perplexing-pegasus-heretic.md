---
title: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: מודל 27B אחד ל-Vision מקומי, קריאות לכלים והחלטות מוגדרות-סוג
slug: qwen38-27b-perplexing-pegasus-heretic
sortOrder: -480
date: 2026-11-16
readTime: 4 min read
description: >
  שחררנו את Qwen3.8-27B-Perplexing-Pegasus-Heretic (Apache-2.0): מודל 27B מאוחד המשלב Vision רב-מודלי, קריאות לכלים, החלטות מוגדרות-סוג של pplx-decider, MTP ו-ARA abliteration של Heretic להסקה מקומית על GPU בודד.
excerpt: >
  במקום לנהל מודלי Vision, החלטות ומודלים ללא צנזורה בנפרד על חומרה מקומית, Qwen3.8-27B-Perplexing-Pegasus-Heretic דוחס את השלושה יחד ל-checkpoint אחד של 27B שמתאים ל-GPU של 16GB או 24GB.
cardTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic
titleTag: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: מודל סוכן מקומי מאוחד - בלוג WebBrain
ogTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: מודל סוכן מקומי מאוחד של Vision + החלטות
ogDescription: >
  שחרור Apache-2.0 בפורמטים GGUF, AutoRound INT4, NVFP4/FP8 ו-BF16. Vision רב-מודלי, קריאות לכלים, קריאת pplx-decider, MTP ו-0/8 בדיקות סירוב עם 100% הסכמה בהחלטות מוגדרות-סוג.
twitterTitle: >
  Qwen3.8-27B-Perplexing-Pegasus-Heretic: מודל 27B אחד לסוכני דפדפן מקומיים
twitterDescription: >
  Vision רב-מודלי, חשיבה, קריאות לכלים, החלטות מוגדרות-סוג של pplx-decider, MTP ו-ARA abliteration של Heretic ב-checkpoint אחד של 27B עבור GPUs של 16GB–24GB, Intel Arc XPU ו-Blackwell.
keywords:
  - Qwen3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen3.8-27B
  - pplx-decider
  - Heretic ARA
  - Multi-Token Prediction
  - local LLM
  - browser agent
  - WebBrain
  - GGUF
  - AutoRound INT4
  - NVFP4
  - vLLM
  - llama.cpp
  - Intel Arc Pro B70
  - NVIDIA Blackwell
tags:
  - Qwen 3.8-27B-Perplexing-Pegasus-Heretic
  - Qwen 3.8 27B
  - Heretic ARA
  - Multi-Token Prediction
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

הרצת סוכני דפדפן אוטונומיים מקומית פשוטה בהרבה.

כשאנחנו בונים ובודקים את WebBrain על גבי LLMs מקומיים, הביצועים השיא של הסוכן מגיעים בדרך כלל משילוב של שני או שלושה מודלים נפרדים במקביל:

- **LLM בעל יכולת Vision** כדי לראות ולנמק על מצב ה-UI והדפדפן.
- **מודל החלטות מהיר בסגנון Jev / מוגדר-סוג** לניתוב ולניקוד מובנים.
- **יישור ללא צנזורה (abliterated)** כדי שזרימי עבודה אמיתיים של סוכנים לא ייתקעו על סירובי שווא (false-positive).

על חומרה מקומית, ניהול כמה מודלים של 20B+ בו-זמנית הוא עול כבד על VRAM ועל זמן השהיה.

לכן בנינו ושחררנו חבילת מודלים מאוחדת אחת שמחליפה את ערימת המודלים המרובה על GPU צרכני בודד: **`Qwen3.8-27B-Perplexing-Pegasus-Heretic`**.

## מה נדחס ל-checkpoint אחד של 27B

- **Vision + Chat + חשיבה (`<think>`) + קריאות לכלים רב-מודלי:** מבוסס על **Qwen3.8-27B**, תומך בהבנת צילומי מסך, מעקבי נימוק וקריאות כלים מקוריות במודל אחד.
- **קריאת החלטות מוגדרות-סוג של Perplexity `pplx-decider`:** שומר על ראש `decision/` לצד `lm_head` שלם לצורך ניתוב וניקוד מובנים.
- **ARA abliteration של Heretic:** מגיע ל-**0/8 בדיקות סירוב במדד** תוך שמירה על **100% (30/30) הסכמה בהחלטות מוגדרות-סוג** מול מודל Pegasus המקורי.
- **Multi-Token Prediction (MTP):** כל 15 המערכים `mtp.*` נשמרים, כאשר `blk.64` נשמר ב-`Q8_0` ב-GGUF של IQ/3-bit.
- **התאמה ל-GPU מקומי בודד:** רץ ב-**16GB VRAM** (`IQ3_XXS` / `Q3_K_M` + `mmproj`) או ב-**24GB VRAM** (`Q4_K_M` + `mmproj`).

## ארבעה מאגרי Hugging Face מוכני חומרה (Apache-2.0)

פרסמנו את השחרור המלא בקוד פתוח תחת **Apache-2.0** בארבעה מאגרי Hugging Face תחת WebBrain:

| פורמט / יעד | זמן ריצה וחומרה | מאגר |
| --- | --- | --- |
| **imatrix GGUF + mmproj F16** | `llama.cpp` / LM Studio (GPUs של 16GB–24GB) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-GGUF) |
| **AutoRound INT4** | `vLLM` (Intel Arc Pro B70 32GB XPU & NVIDIA CUDA) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-AutoRound-INT4) |
| **NVFP4 + FP8** | `vLLM` (NVIDIA Blackwell `sm_100`/`sm_120` עם MTP) | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic-NVFP4) |
| **משקולות BF16 בסיסיות** | הפניה בדיוק מלא וקוונטיזציה להמשך השרשרת | [webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic](https://huggingface.co/webbrain-one/Qwen3.8-27B-Perplexing-Pegasus-Heretic) |

## תודות

תודה גדולה לצוות **Alibaba Qwen**, ל-**Perplexity** ול-**AveLabs (AvecdrA)** ב-Hugging Face על המודלים הבסיסיים שעליהם זה נבנה.

אם אתם בונים זרימות עבודה של WebBrain או כל ערימת סוכן מקומית של Vision + החלטות, נסו את זה וספרו לנו על איזו חומרה אתם מריצים.

תגיות: #OpenSourceAI #LocalLLM #AIAgents #WebBrain #vLLM #llamacpp #Qwen #ComputerUse #IntelArc #Blackwell

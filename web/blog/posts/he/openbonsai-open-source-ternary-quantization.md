---
title: >
  מציגים את OpenBonsai: קוונטיזציה טרנרית בקוד פתוח למודלים זעירים על המכשיר
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai היא תשתית בקוד פתוח ברישיון Apache-2.0 לקוונטיזציה טרנרית, המדחסת מודלים בגודל 9B כמו Qwen3.5-9B מ־18 GB לכ־2 GB על RTX 5090 בודד.
excerpt: >
  Prism ML הראתה שמודלים בגודל 9B יכולים להידחס ל־2 GB באמצעות משקולות טרנריות, אך צינור הדחיסה נשאר סגור. OpenBonsai היא מתכון ברישיון Apache-2.0 לטרנריזציה של המודלים וה־fine-tunes שלך בעצמך.
titleTag: >
  מציגים את OpenBonsai: קוונטיזציה טרנרית בקוד פתוח - בלוג WebBrain
ogTitle: >
  מציגים את OpenBonsai: קוונטיזציה טרנרית בקוד פתוח למודלים על המכשיר
ogDescription: >
  OpenBonsai מביאה קוונטיזציה טרנרית פתוחה ל־AI מקומי: דחיסת Qwen3.5-9B מ־~18 GB ל־~2 GB תוך 5 שעות על RTX 5090 בודד.
twitterTitle: >
  מציגים את OpenBonsai: קוונטיזציה טרנרית בקוד פתוח
twitterDescription: >
  דחסו מודלים בגודל 9B ל־~2 GB באמצעות קוונטיזציה טרנרית פתוחה. OpenBonsai מאפשרת לכם לטרנרז את המודלים וה־fine-tunes שלכם בעצמך, עם תאימות ל־Prism ML.
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **יעדנו ארוך הטווח עבור WebBrain הוא מודל WebGPU שרוץ על המכשיר בליבת סוכן הדפדפן.** ניסויים עדכניים עם מודלים משולבי שפה־חישה וקבלת החלטות — כולל [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) ו־[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) — מראים שארכיטקטורות קומפקטיות מתקרבות. אך אימון מודלים קטנים מאפס אינו המסלול היחיד: כיווץ מודלי יסוד יכולים באמצעות קוונטיזציה טרנרית פותח מסלול אחר לחלוטין.
---

## החצי החסר במתכון הטרנרי

Prism ML הפגינה מה קוונטיזציה טרנרית מסוגלת לעשות באמצעות מהדורות ה־Ternary Bonsai שלה: אריזת מודל בגודל 9B בכ־2 GB בערך של זיכרון על ידי הגבלת המשקולות לערכים טרנריים `{-1, 0, +1}`.

המשקולות פורסמו בקוד פתוח, אך צינור הדחיסה נשאר מאחורי דלתיים סגורות. ניתן היה לבצע fine-tune על checkpoint טרנרי קיים, אך אם אימנתם מודל BF16 או fine-tune ייעודי משלכם, לא היה כלי ציבורי לדחוס אותו לפורמט הזה. המעבר מדיוק מלא למשקולות טרנריות נשאר קופסה שחורה קניינית.

זה הפער שהחלטנו לסגור.

## כיול מול עקבות חשיבה

מאמר עדכני של Intel Labs China (Wang et al., *"Attend to Your Own Thoughts"*) סיפק את התובנה המרכזית.

קוונטיזציה מסורתית שאחרי האימון מעריכה את חשיבות המשקולות על פני גופי טקסט גנריים. אך כאשר מודל נדחס עד לדיוק טרנרי, כיול גנרי מוחק את מסלולי ההפעלה העדינים השולטים בחשיבה שלב אחר שלב. Wang et al. הציעו גישה אחרת: כייל את הדחיסה באמצעות עקבות החשיבה של המודל עצמו.

על ידי התניית המכמת (quantizer) בהפעלות הפנימיות שנוצרות במהלך פתרון בעיות אמיתי, הצינור מגן על המשקולות שמניעות קבלת החלטות ותכנון.

יישמנו וחזרנו על הגישה הזו במעבדה שלנו, תוך שימוש בזרימות עבודה של סוכנים אוטונומיים להאצת הלוליה הניסויית.

## מה OpenBonsai מספקת

התוצאה היא **OpenBonsai**, תשתית ברישיון Apache-2.0 שדוחסת מודלי BF16 ו־fine-tunes שרירותיים למשקולות טרנריות התואמות לזמן הריצה של Prism ML.

התוצאות הראשוניות על חומרה ביתית:

- **Qwen3.5-9B:** ~18 GB (BF16) נדחסו ל־~2 GB בפורמט טרנרי.
- **זמן ריצה:** תאימות drop-in ישירה לפורק ה־`llama.cpp` של Prism ML.
- **טביעת החומרה:** דחיסה מקצה לקצה אורכת ~5 שעות על NVIDIA GeForce RTX 5090 בודד.
- **ניידות:** אותו צינור בדיוק דחס את Qwen3-8B ללא התאמות קוד ספציפיות לארכיטקטורה.

## תצוגה מקדימה מחקרית

זוהי תצוגה מקדימה מחקרית, לא מוצר מוגמר. אמנם המודלים הדחוסים מייצרים המשכים קוהרנטיים בחלק זעיר מטביעת הזיכרון, אך נותר פער איכות מדידה בהשוואה למודלי הבסיס הלא דחוסים ולמהדורות הקנייניות של Prism ML.

במקום להשאיר את הצינור פרטי עד שכל benchmark ייפתר, אנו מפרסמים את הקוד, את ה־checkpoint הראשון ואת יומני הכשלונות שלנו. המאגר מתעד את הבנצ'מרקים שלנו, את מצבי הכשל הידועים ואת ניסויי הכיול שלא צלחו, ומעניק לקהילה בסיס מדידה קונקרטי לבנות עליו.

## משאבים ו־checkpoints

התשתית וה־checkpoints הראשוניים זמינים כבר היום:

- 🤗 **Checkpoint של מודל:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **קוד וצינור:** [esokullu/openbonsai ב־GitHub](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **תיעוד הפרויקט:** [openbonsai.org](https://openbonsai.org)

אם אתם חוקרים קוונטיזציה קיצונית או מריצים סוכנים על חומרת קצה, נסו את זה. pull requests ודוחות שחזור מתקבלים בברכה.

Tags: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain

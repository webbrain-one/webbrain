---
title: >
  GLM-5.2 עדיין אינו נקודת הייחוס החדשה של המתכנן של WebBrain
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  הרצנו את z-ai/glm-5.2 דרך ערכות הבדיקה של מתכנן כלי-הראשון לסוכני דפדפן של WebBrain - frozen, full, mid ו-compact - ב-NVIDIA. הוא אמור להיות מועמד מודל פתוח חזיתי חזק יותר מהפניה הישנה של Sonnet, אבל תוצאת המתכנן הצרה הזו זהירה יותר.
excerpt: >
  GLM-5.2 השלים ארבע ערכות בדיקה של מתכנן WebBrain עם 100 מקרים כל אחת, אפס שגיאות תעבורה לאחר הרצות מחודשות. שורת ה-frozen מתייצבת על יישור של 69% עם Sonnet, 21 קריאות ראשונות מדויקות ו-36 התאמות שם-כלי אידיאליות.
titleTag: >
  GLM-5.2 עדיין אינו נקודת הייחוס החדשה של המתכנן של WebBrain - בלוג WebBrain
ogTitle: >
  GLM-5.2 עדיין אינו נקודת הייחוס החדשה של המתכנן של WebBrain
ogDescription: >
  z-ai/glm-5.2 השלים את ערכות הבדיקה frozen, full, mid ו-compact של מתכנן WebBrain ב-NVIDIA, אבל תוצאות כלי-הראשון שלו אינן הופכות אותו עדיין לנקודת ייחוס חדשה של WebBrain.
twitterTitle: >
  ערכת בדיקת המתכנן של WebBrain עם GLM-5.2
twitterDescription: >
  GLM-5.2 דרך NVIDIA: תוצאות מתכנן כלי-הראשון של WebBrain בהרצות frozen/full/mid/compact, עם יישור frozen של 69% מול Sonnet ואין טענות למהירות מתן שירות.
keywords:
  - WebBrain
  - GLM-5.2
  - z-ai
  - NVIDIA
  - browser agent
  - planner benchmark
  - tool calling
  - frontier model
tags:
  - GLM-5.2
  - NVIDIA
  - z-ai
lede: >
  `z-ai/glm-5.2` הוא סוג מועדף של מודל פתוח חזיתי שאמור לגרום ל-WebBrain לשים לב. הרצנו אותו דרך סט המתכנן ה-frozen של WebBrain ושכבות הפרומפט הנוכחיות Full, Mid ו-compact בעזרת נקודת הקצה של chat-completions התואמת OpenAI של NVIDIA. הציפייה המוקדמת הייתה גבוהה: מודלים מהסוג הזה אמורים להיות טובים יותר מהפניה הישנה של Sonnet בהקשרים כלליים רבים. אולם במעדף המתכנן כלי-הראשון של דפדפן WebBrain התוצאה שימושית אבל אינה קובעת ייחוס.
---

## למה ההרצה הזו חשובה

[ממשק ה-API של NVIDIA מציין את `z-ai/glm-5.2`](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) כמודל שפה גדול הזמין דרך ממשק ה-chat-completions שלו. זה הפך אותו למטרה קלה לבדיקת מתכנן של WebBrain: אותו runner, אותה עדשת תיעדוף כלי-ראשון, אבל מודל שאמור להיות קרוב יותר לחזית מתמונת המצב הישנה של Sonnet שאנו משתמשים בה כקו ייחוס יציב.

המשפט האחרון חשוב. אנו **לא** קוראים ל-"Sonnet match" ציון אינטליגנציה אוניברסלי. בפוסטים האלה הוא אומר משהו צר יותר: האם המודל בחר את אותו שם כלי ראשון כמו שורת Claude Sonnet 4.6 השמורה מ-23 במאי 2026? שורת Sonnet הזו שימושית כי היא מספקת לנו תיעוף התנהגות קבוע ואמיתי של סוכן דפדפן. היא אינה קדושה.

השאלה כאן הייתה פשוטה: האם GLM-5.2 יכול להפוך לנקודת ייחוס טובה יותר של מתכנן WebBrain, או לפחות לדחוק בבירור את קו הבסיס הישן בצורת Sonnet?

לא מההרצה הזו.

## מה הרצנו

ההרצה ה-frozen השתמשה באותו בסיס WebBrain מ-23 במאי 2026 ששימש את פוסטי המתכנן האחרונים: פרומפט המערכת וסכמת 41 הכלים של Claude Sonnet 4.6, hash מערכת `5c4fac1387025050`.

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52 \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request \
  --freeze test/llm/freeze/baseline-2026-05-23.json
```

לאחר מכן הרצנו את שכבות הפרומפט הנוכחיות של WebBrain Act עם סכמות הכלים הנוכחיות:

```bash
NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-full \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-mid \
  --tier mid \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request

NVIDIA_API_KEY=... node test/llm/run-llamacpp.mjs \
  --base https://integrate.api.nvidia.com/v1 \
  --model z-ai/glm-5.2 \
  --tag 2026-07-13-nvidia-glm52-compact \
  --tier compact \
  --concurrency 1 \
  --timeout 240000 \
  --no-save-request
```

זו הייתה הרצה מקורית של OpenAI structured-tools. לא נעשה שימוש ב-fallback של תבנית צ'אט, ותשומות הבקשה לא נשמרו.

הערה תפעולית אחת: השתמשנו בתוכנית החינמית של NVIDIA, ולכן הערכה המלאה ארכה זמן רב והצריכה הרצות המשך. לא הייתי משתמש בהרצה זו כדי לטעון טענות על ביצועי מתן שירות.

קבצי התוצאות במאגר:

| ערכה | ספריית תוצאות |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## תוצאות

| ערכה | מקרים | נותחו / תקינים | קריאה ראשונה מדויקת | שם כלי אידיאלי | התאמה ל-Sonnet | התאמה ל-Sonnet כאשר Sonnet השתמש בכלי |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Frozen | 100/100 | 89/89 | 21/100 | 36/100 | 69/100 | 64/92 |
| Full | 100/100 | 87/87 | 20/100 | 35/100 | 66/100 | 61/92 |
| Mid | 100/100 | 83/83 | 23/100 | 36/100 | 68/100 | 61/92 |
| Compact | 100/100 | 85/85 | 20/100 | 33/100 | 64/100 | 59/92 |

החלק הבריא ביותר בתוצאה הוא האמינות: כל ארבע הערכות הכלולות הסתיימו ב-100/100 מקרים, וכל קריאת כלי ראשון שנותחה השתמשה בשם כלי תקין עבור הסכמה של אותה ערכה.

הקריאה של איכות התכנון מעורבת יותר. שורת ה-frozen היא ההשוואה הנקייה ביותר תפוח-מול-תפוח מול תיעוף Sonnet הישן, והיא מתייצבת על יישור שמות-עם-Sonnet של 69/100. זה מכובד, אבל לא מספיק כדי להפוך את GLM-5.2 לעוגן החדש של ערכת בדיקה זו. שכבות Full, Mid ו-compact הנוכחיות נשארות כולן בפס בערך זהה, וזה שימושי כי זה מרמז שהתוצאה אינה רק ממצא של פרומפט frozen.

ציוני הדיוק והשם-האידיאלי זהירים גם הם. GLM-5.2 יכול לבחור כלי דפדפן סבירים, אבל הוא אינו מתייצב בעקביות על הפעולה הראשונה הקנונית של WebBrain במקרים ה-frozen האלה.

## סיכום

הקריאה שלי: GLM-5.2 נשאר מודל חשוב לשמירה במטריצה של WebBrain, אבל תוצאה זו אינה מחליפה את הפניה הישנה של Sonnet. הוא אמור להיות חזק יותר מאותה תמונת מצב ישנה של Sonnet במונחי יכולת רחבים יותר; פשוט שהמעדף הזה שואל שאלה אחרת, צרה יותר.

ההשוואה הבאה הטובה יותר היא כנראה לא עוד שורת Sonnet ישנה. זהו מחזור החזית הבא: ChatGPT 5.6 Sol, Claude Fable 5 ומערכות top-tier חדשות אחרות ככל שהן נעשות מעשיות להרצה דרך אותה ערכה. ייתכן גם שנריץ מחדש את GLM-5.2 מחוץ לתוכנית החינמית, שם המגבלות התפעוליות נקיות יותר.

לבינתיים, המסקנה השמרנית היא:

> GLM-5.2 הוא מועמד רציני למתכנן של WebBrain, אבל עדיין לא נקודת הייחוס החדשה של מתכנן WebBrain.

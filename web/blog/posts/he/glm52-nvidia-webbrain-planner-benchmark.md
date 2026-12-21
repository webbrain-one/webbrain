---
title: >
  GLM-5.2 עדיין אינו נקודת הייחס החדשה של WebBrain כ־planner
slug: glm52-nvidia-webbrain-planner-benchmark
sortOrder: -80
date: 2026-07-14
readTime: 6 min read
description: >
  הרצנו את z-ai/glm-5.2 דרך ערכות הבדיקה של WebBrain לכלי התכנון הראשון של סוכן דפדפן במצבי frozen, full, mid ו־compact ב־NVIDIA. הוא אמור להיות מועמד מודל פתוח חזק יותר מהייחס הישן של Sonnet, אבל התוצאה הצרה הזו בתכנון זהירה יותר.
excerpt: >
  GLM-5.2 השלים ארבע ערכות בדיקה של WebBrain בתכנון, כל אחת עם 100 מקרים, ללא שגיאות תעבורה אחרי הרצות שחודשו. שורת ה־frozen מתייצבת על 69% יישור עם Sonnet, 21 קריאות ראשונות מדויקות ו־36 התאמות שם כלי אידיאליות.
titleTag: >
  GLM-5.2 עדיין אינו נקודת הייחס החדשה של WebBrain כ־planner - בלוג WebBrain
ogTitle: >
  GLM-5.2 עדיין אינו נקודת הייחס החדשה של WebBrain כ־planner
ogDescription: >
  z-ai/glm-5.2 השלים את ערכות הבדיקה frozen, full, mid ו־compact של WebBrain ב־NVIDIA, אבל תוצאות ה־first tool שלו עדיין לא הופכות אותו לנקודת ייחס חדשה של WebBrain.
twitterTitle: >
  בדיקת benchmark של WebBrain לתכנון עם GLM-5.2
twitterDescription: >
  GLM-5.2 דרך NVIDIA: תוצאות WebBrain לכלי התכנון הראשון ב־frozen/full/mid/compact, עם 69% יישור Sonnet ב־frozen וללא טענות על מהירות מתן שירות.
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
  `z-ai/glm-5.2` הוא סוג המועמד מסדרת המודלים הפתוחים בחזית שהיה אמור לגרום ל־WebBrain לשים לב. הרצנו אותו דרך סט התכנון ה־frozen של WebBrain ושכבות ה־prompt הנוכחיות Full, Mid ו־compact באמצעות נקודת הקצה OpenAI-compatible chat-completions של NVIDIA. הציפייה המוקדמת הייתה גבוהה: מחלקת מודלים זו אמורה להיות טובה מהייחס הישן של Sonnet בהקשרים כלליים רבים. אולם, ב־harness של WebBrain לכלי התכנון הראשון של סוכן דפדפן, התוצאה שימושית אבל לא קובעת ייחס.
---

## למה ההרצה הזו חשובה

[ממשק התיעוד של ה־API של NVIDIA](https://docs.api.nvidia.com/nim/reference/z-ai-glm-5.2) מציין את `z-ai/glm-5.2` כמודל שפה גדול הזמין דרך ה־API של chat-completions שלו. זה הפך אותו למטרה קלה לבדיקת planner של WebBrain: אותו runner, אותו עדשה לציון כלי ראשון, אבל מודל שאמור להשתייך קרוב יותר לחזית מצלום Sonnet הישן ששימש אותנו כקו ייחס יציב.

המשפט האחרון חשוב. אנו **לא** קוראים ל"Sonnet match" ציון אינטליגנציה אוניברסלי. בפוסטים האלה, המשמעות צרה יותר: האם המודל בחר את אותו שם כלי ראשון כמו בשורת Claude Sonnet 4.6 השמורה מ־23 במאי 2026? שורת Sonnet הזו שימושית כי היא נותנת לנו תצוגת התנהגות אמיתית וקבועה של סוכן דפדפן. היא אינה קדושה.

השאלה כאן הייתה פשוטה: האם GLM-5.2 יכול להפוך לנקודת ייחס טובה יותר של WebBrain בתכנון, או לפחות לדחוק בבירור את baseline הישן בצורת Sonnet?

לא מההרצה הזו.

## מה הרצנו

הרצת ה־frozen השתמשה באותו baseline של WebBrain מ־23 במאי 2026 ששימש את פוסטי התכנון האחרונים: prompt המערכת וסכמת 41 הכלים של Claude Sonnet 4.6, hash מערכת `5c4fac1387025050`.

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

ואז הרצנו את שכבות ה־prompt הנוכחיות של WebBrain Act עם סכמות הכלים הנוכחיות:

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

זו הייתה הרצת OpenAI structured-tools מקורית. לא נעשה שימוש ב־fallback של chat-template, ותוצרי הבקשה לא נשמרו.

הערה תפעולית אחת: השתמשנו ב־free tier של NVIDIA, לכן הסט המלא לקח זמן רב והצריך הרצות מחודשות. לא הייתי משתמש בהרצה זו כדי לטעון טענות על ביצועי מתן שירות.

קבצי תוצאות במאגר:

| ערכת בדיקה | ספריית תוצאות |
| --- | --- |
| Frozen | [`2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52_chrome_z-ai_glm-5.2_frozen) |
| Full | [`2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-full_chrome_z-ai_glm-5.2) |
| Mid | [`2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-mid_chrome_z-ai_glm-5.2_mid) |
| Compact | [`2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact`](https://github.com/webbrain-one/webbrain/tree/main/test/llm/results/2026-07-13-nvidia-glm52-compact_chrome_z-ai_glm-5.2_compact) |

## תוצאות

החלק הבריא ביותר בתוצאה הוא האמינות: ארבע ערכות הבדיקה הכלולות סיימו 100/100 מקרים, וכל קריאת כלי ראשון שפורסרה השתמשה בשם כלי תקף לסכמה של אותה ערכה.

הקריאה של איכות התכנון מעורבת יותר. שורת ה־frozen היא ההשוואה הנקייה ביותר של תפוח מול תפוח מול צל Sonnet הישן, והיא מתייצבת על 69/100 יישור שמות עם Sonnet. זה מכובד, אבל לא מספיק כדי להפוך את GLM-5.2 לעוגן החדש של benchmark זה. שכבות Full, Mid ו־compact הנוכחיות נשארות כולן בערך באותו טווח, וזה שימושי כי זה מרמז שהתוצאה אינה רק ממצא של prompt קפוא.

הציונים של exact ושל ideal-name זהירים גם הם. GLM-5.2 יכול לבחור כלי דפדפן סבירים, אבל הוא לא מתייצב באופן עקבי על הפעולה הראשונה הקנונית של WebBrain במקרים אלה של frozen.

## קריאה

הקריאה שלי היא: GLM-5.2 נשאר מודל חשוב שיש לשמור במטריצה של WebBrain, אבל תוצאה זו אינה מחליפה את ייחס Sonnet הישן. הוא אמור להיות חזק מצלום Sonnet הישן הזה במונחי יכולת רחבים של מודלים; ה־harness הזה פשוט שואל שאלה אחרת וצרה יותר.

ההשוואה הבאה הטובה יותר היא כנראה לא עוד שורת Sonnet ישנה. זוהי מנת ה־frontier הבאה: ChatGPT 5.6 Sol, Claude Fable 5 ומערכות top-tier חדשות אחרות כשיהיה מעשי להריץ אותן דרך אותה ערכה. ייתכן גם נריץ מחדש את GLM-5.2 מחוץ ל־free tier, שם המגבלות התפעוליות נקיות יותר.

לבינתיים, המסקנה השמרנית היא:

> GLM-5.2 הוא מועמד רציני לתכנון ב־WebBrain, אבל עדיין לא נקודת הייחס החדשה של WebBrain בתכנון.

---
title: >
  עדכון שירות: WebBrain Compass שוחזר לאחר תקלות upstream אצל Novita
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  עדכון סטטוס קצר בנוגע להפרעות זמניות ב-WebBrain Compass שנגרמו מבעיית תשתית אצל Novita, שנפתרה כעת.
excerpt: >
  שגיאות מזדמנות שהשפיעו על WebBrain Compass נפתרו בעקבות בעיית תשתית upstream אצל Novita. השירות חזר לפעולה רגילה.
titleTag: >
  עדכון שירות: WebBrain Compass שוחזר - בלוג WebBrain
ogTitle: >
  עדכון שירות: WebBrain Compass שוחזר
ogDescription: >
  WebBrain Compass פועל במלואו שוב לאחר תקלות זמניות אצל ספק התשתית שלנו, Novita.
twitterTitle: >
  עדכון שירות: WebBrain Compass שוחזר
twitterDescription: >
  בעיות חיבור זמניות ב-WebBrain Compass בשל שגיאות upstream אצל Novita נפתרו.
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  אם נתקלתם בשגיאות חיבור או בזמני קיצוב עם WebBrain Compass בימים האחרונים, לא הייתם לבד. בעיית upstream אצל Novita, ספק התשתית שלנו להסקה מבוססת אירוח, גרמה להפרעות מזדמנות בתעבורת Compass. הבעיה השורשית זוהתה וטופלה, ו-Compass חזר לתפעול יציב ורגיל.
---

## מה קרה

WebBrain Compass הוא שירות הניתוב המארח שלנו, שנועד לאפשר למשתמשים לבדוק ולהריץ את WebBrain מחוץ לקופסה וללא צורך בחומרת GPU מקומית או במפתחות API משלהם. ההסקה שמזינה את השירות הזה מתארחת על גבי התשתית של Novita.

בתחילת השבוע חוותה Novita שגיאת פלטפורמת upstream שהובילה לניתוקי חיבור מזדמנים, זמני תגובה מוטים וכשלונות הסקה בבקשות שנותבו דרך Compass. אמנם לא הייתה זו השבתה מלאה, אך משמעות הדבר הייתה שמספר סשנים נכשלו באמצע תור או שלא יכלו להתחבר ל-worker המרוחק.

## סטטוס נוכחי

Novita פתרה את התקלה, והטלמטריה שלנו מאשרת ששיעורי ההצלחה של הבקשות, מוני השגיאות וזמני התגובה חזרו לרמת הבסיס. כל נקודות הקצה של WebBrain Compass תקינות.

אם אתם מביאים מפתח API משלכם (דרך OpenRouter, Anthropic, OpenAI וכו׳) או מריצים את WebBrain לחלוטין עם מודל מקומי באמצעות Ollama, LM Studio או vLLM, התצורה שלכם פועלת מקומית או מתחברת ישירות לספק שבחרתם, ולכן לא הושפעתם מהתקלה הזו מעולם.

תודה על הסבלנות שלכם בזמן שהנושא טופל. אם אתם מבחינים בבעיות שנותרו, אנא עדכנו אותנו ב-[GitHub](https://github.com/webbrain-one/webbrain/issues) או פנו אלינו בדיסקורד.

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status

---
title: >
  WebBrain for Websites: תוסף ה־WordPress יצא לאור
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites מביא את עוזר ה־AI לאתר ה־WordPress שלכם. ראו את פרטי השחרור והוראות ההתקנה, כולל בקרות הסכמת מבקרים.
excerpt: >
  עוזר ה־AI לאתר ה־WordPress שלכם יצא לאור. ראו כיצד להתקין את קובץ ה־ZIP המעודכן של התוסף ולהגדיר את שער הסכמת המבקרים האופציונלי.
titleTag: >
  WebBrain for Websites: תוסף ה־WordPress יצא לאור - בלוג WebBrain
ogTitle: >
  WebBrain for Websites: תוסף ה־WordPress יצא לאור
ogDescription: >
  WebBrain for Websites שם עוזר AI באתר ה־WordPress שלכם. ראו את פרטי השחרור והוראות ההתקנה.
twitterTitle: >
  WebBrain for Websites: תוסף ה־WordPress יצא לאור
twitterDescription: >
  עוזר ה־AI לאתר ה־WordPress שלכם יצא לאור. ראו את הוראות ההתקנה המעודכנות של התוסף.
keywords:
  - WebBrain for Websites
  - WordPress plugin
  - AI assistant
  - embed.js
  - visitor consent
  - WordPress
tags:
  - release
  - wordpress
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain for Websites — עוזר ה־AI שרץ באתר האינטרנט שלכם — זמין כעת כתוסף WordPress.** התוסף המקורי הושק ב־23 בדצמבר. ראו את הוראות ההתקנה הידניות המעודכנות להלן בזמן שהרישום ב־WordPress.org נמצא בבדיקה.
---

ראשית, הבהרה לגבי מה שזה. זה **לא** תוסף הדפדפן. WebBrain for Websites הוא המוצר ששם עוזר AI באתר *שלכם*: המבקרים שלכם שואלים אותו על הדפים שלכם, והוא עונה מתוך התוכן שלכם. תוסף ה־WordPress הוא הדרך הפשוטה ביותר להוסיף אותו לאתר WordPress.

## התקנת התוסף המעודכן (ה־ZIP)

הרישום של התוסף הוגש לספריית WordPress.org ב־23 בדצמבר. בזמן שהוא נמצא בבדיקה, השתמשו בקובץ ה־ZIP המעודכן ברגע שיפורסם. עבור שער הסכמת המבקרים המתוקן, המתינו לגרסה **1.0.1 ואילך** במקום להתקין את חבילת 1.0.0 המקורית:

1. מצאו את השחרור הייעודי ל־WordPress ב[עמוד השחרורים](https://github.com/webbrain-one/webbrain/releases). הורידו את `webbrain-ai-assistant-for-websites-1.0.1.zip` (או גרסה מאוחרת יותר של תוסף WordPress) כאשר יהיה זמין, ואמתו אותו מול `SHA256SUMS` של אותו שחרור. אם הגרסה המתוקנת עדיין אינה מופיעה, המתינו לשחרור שלה.
2. בממשק הניהול של WordPress, עברו אל **Plugins → Add New Plugin → Upload Plugin**, העלו את ה־ZIP והפעילו אותו.
3. פתחו את **Settings → WebBrain**, צרו את האתר שלכם ב־[sites.webbrain.one](https://sites.webbrain.one/dashboard), הדביקו את ה־Site ID שלכם, עברו על גילוי העיבוד המתארח, סמנו את תיבת ההסכמה והפעילו.

להתקנה ראשונה, מצב **Ask only** הוא נקודת ההתחלה המומלצת — העוזר עונה על שאלות לגבי הדפים שלכם מבלי לבצע שום פעולה.

## מה התוסף עושה

- **הסכמה מפורשת (Opt-in) בלבד.** לא מתבצעות בקשות חיצוניות לפני שאתם מגדירים את התוסף ונותנים הסכמה בממשק הניהול. האתר שלכם נשאר שקט עד שתאמרו אחרת.
- **טוען רשמי.** הוא טוען את `https://sites.webbrain.one/embed.js` דרך ממשקי ה־API של סקריפטים ב־WordPress ‏(`data-site-id`, `defer`) — ללא תגית סקריפט של צד שלישי שמתגנבת מאחורי גבכם.
- **מיקוד דפים.** הציגו את העוזר בכל הדפים הציבוריים, בפוסטים בלבד או בדפים נבחרים. כברירת מחדל הוא מדלג על `wp-admin`, דפי התחברות, תצוגות מקדימות, תוכן פרטי ומוגן בסיסמה, ודפי תשלום וחשבון של WooCommerce.
- **כפתור Ask ו־shortcode.** בלוק Gutenberg אופציונלי בשם **WebBrain Ask Button** ו־shortcode מסוג `[webbrain_ask]` מאפשרים לכם למקם את העוזר בדיוק היכן שתרצו. אף אחד מהם אינו שולח בקשת AI בעת טעינת הדף.
- **שער הסכמה.** כאשר שער הסכמת המבקרים האופציונלי מופעל בגרסה 1.0.1 ואילך, השער המקומי ממתין לבחירה מפורשת של המבקר או להסכמה חיובית של WordPress Consent API במצב opt-in לפני טעינת ההטמעה. היתר ברירת מחדל אינו הסכמה. נקו מטמוני דפים וסקריפטים לאחר העדכון; ביטול ההסכמה עוצר את העוזר בטעינת הדף הבאה.
- **בטוח ל־Multisite.** בידוד הגדרות לכל אתר עבור WordPress Multisite, והסרה נקייה של הגדרות התוסף בעת הסרה.

## ההסתייגויות הכנות

- הרישום ב־WordPress.org הוגש ב־23 בדצמבר והאישור נפרד משחרור ה־GitHub. השתמשו ב־ZIP המעודכן רק כאשר הוא זמין (הצעדים לעיל).
- העוזר משתמש ב**עיבוד מתארח (hosted processing)**: שאלות המבקרים שלכם מעובדות על ידי שירות WebBrain. זו בדיוק הסיבה שההגדרה מחייבת אתכם לעבור על גילוי ולתת הסכמה מפורשת לפני הפעלת דבר כלשהו.
- גרסה 1.0.0 הייתה השחרור המקורי; 1.0.1 מכילה את שער הסכמת המבקרים האופציונלי המתוקן. אם התקנתם את 1.0.0, עדכנו כאשר ה־ZIP החדש זמין. אם משהו נשבר, אנא [פתחו issue](https://github.com/webbrain-one/webbrain/issues).

## קישורים

- מקור: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- תיעוד: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [מדיניות פרטיות](https://www.webbrain.one/privacy) · [תנאי שירות](https://www.webbrain.one/terms)

## שורה תחתונה

WebBrain for Websites מביא את עוזר ה־AI לאתרי WordPress, עם הסכמת מנהל מערכת, בקרת הסכמת מבקרים אופציונלית ובידוד הגדרות ב־Multisite. בדקו את עמוד השחרורים עבור ה־ZIP המתוקן של WordPress (גרסה 1.0.1 ואילך) לפני ההתקנה או העדכון.
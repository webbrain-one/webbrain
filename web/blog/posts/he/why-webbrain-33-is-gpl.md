---
title: >
  למה WebBrain 33.0.0 הוא GPL
slug: why-webbrain-33-is-gpl
sortOrder: -210
date: 2026-08-20
readTime: 2 min read
description: >
  WebBrain 33.0.0 מופץ תחת GPL-3.0-or-later כי ההרחבה מצרפת אליה את ריצת ה-WebAssembly של Xapian/libzim לחיפוש מלא בטקסט בארכיוני ZIM של ויקיפדיה. גרסאות לפני 33.0.0 נשארות MIT.
excerpt: >
  33.0.0 הוא GPL כי חיפוש מלא בטקסט בוויקיפדיה בהרחבה דורש ריצת GPL בחבילה. התגים הקודמים נשארים MIT.
titleTag: >
  למה WebBrain 33.0.0 הוא GPL - בלוג WebBrain
ogTitle: >
  למה WebBrain 33.0.0 הוא GPL
ogDescription: >
  שינינו את הרישיון של 33.0.0 ל-GPL-3.0-or-later לאחר שצירפנו את ריצת ה-Wasm של Xapian/libzim לחיפוש ויקיפדיה במצב לא מקוון. גרסאות ישנות יותר נשארות MIT.
twitterTitle: >
  למה WebBrain 33.0.0 הוא GPL
twitterDescription: >
  חיפוש מלא בטקסט ב-ZIM של ויקיפדיה דורש ריצת GPL בחבילות של Chrome ו-Firefox. לכן 33.0.0 הוא GPL.
keywords:
  - WebBrain
  - GPL
  - GPL-3.0
  - open source license
  - Xapian
  - libzim
  - Wikipedia offline
  - Apocalypse Mode
tags:
  - GPL
  - Xapian
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 33.0.0 מופץ תחת GPL-3.0-or-later.** גרסאות מתויגות קודמות נשארות MIT.
---

קורא הוויקיפדיה של Apocalypse Mode נדרש לחיפוש מלא אמיתי בטקסט בתוך ארכיוני ZIM, ולא רק לחיפוש לפי כותרת. הדרך שעובדת לשאול את אינדקס Xapian בתוך הקבצים האלה, בדפדפן, היא [libzim](https://github.com/openzim/libzim) שקומפל ל-WebAssembly. ריצת הזמן הזו היא GPL. ברגע שהיא מצורפת ומחוברת לחבילות של Chrome ו-Firefox, העבודה המשולבת חייבת להתפרסם תחת תנאי GPL תואמים. מתג בהגדרות שמסתיר את Apocalypse Mode אינו משנה את הרישיון של מה שכבר פורסם.

הגרסה שנבחרה היא GPL-3.0-or-later כי javascript-libzim הוא GPL-3.0-or-later בעוד ש-libzim ו-Xapian הם GPL-2.0-or-later, ו-"or later" מאפשר לשניהם לעלות בגרסה. גם GPL-3.0 נשאר תואם לספריות Apache-2.0 שאנו מפיצים כבר.

שרת ה-MCP ותוסף ה-LM Studio נשארים MIT. קבצים של צד שלישי שומרים על ההודעות שלהם. כל גרסת 33.x מפרסמת קוד מקור תואם עבור ה-Wasm המצורף. הרשומה המלאה נמצאת ב[החלטת הרישיון](https://github.com/webbrain-one/webbrain/blob/main/docs/offline-rag-licensing.md).

---
title: >
  WebBrain קורא את ההגשות שלך: פעולות מוצעות עבור SEC EDGAR ודפי שוק
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  פתחו 10-K ב־SEC EDGAR או דף מחיר של מניה ולוח הצד של WebBrain מציע עכשיו פעולות פיננסיות בלחיצה אחת: סיכום ההגשה, שליפת הנתונים הפיננסיים המרכזיים וגורמי הסיכון, השוואה להגשה הקודמת באמצעות API הנתונים של EDGAR, וסיכום הנתונים הפיננסיים של חברה ומה מזיז את המניה.
excerpt: >
  כדורי הפעולות המוצעות של WebBrain מכסים כעת אנך פיננסי. בהגשות ב־EDGAR מקבלים Summarize this filing, Key financials & risk factors ו־Compare with prior filing; בדפי מחיר מקבלים סיכום של הנתונים הפיננסיים של החברה ופירוט של "what is moving it" — הכול לקריאה בלבד, עם הכרזה שאין מדובר בייעוץ השקעות.
titleTag: >
  WebBrain קורא את ההגשות שלך: פעולות מוצעות עבור SEC EDGAR ודפי שוק - בלוג WebBrain
ogTitle: >
  WebBrain קורא את ההגשות שלך: פעולות מוצעות ב־EDGAR ובשווקים
ogDescription: >
  סיכומי הגשות בלחיצה אחת, נתונים פיננסיים מרכזיים וגורמי סיכון, השוואה לתקופה הקודמת דרך data.sec.gov, וסיכומי חברה/מחיר — לקריאה בלבד, ב־Chrome וב־Firefox.
twitterTitle: >
  WebBrain קורא עכשיו את ההגשות שלך ב־SEC
twitterDescription: >
  פתחו 10-K או דף מחיר וקבלו סיכומי הגשות בלחיצה אחת, נתונים פיננסיים וגורמי סיכון, השוואה לשנה הקודמת, ו־"what's moving it." לקריאה בלבד. Chrome ו־Firefox.
keywords:
  - WebBrain
  - SEC EDGAR
  - 10-K
  - 10-Q
  - filing
  - risk factors
  - stock
  - quote
  - Yahoo Finance
  - Nasdaq
  - data.sec.gov
  - browser agent
  - Chrome extension
tags:
  - SEC EDGAR
  - finance
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **החלק החמישי של [issue #335](https://github.com/webbrain-one/webbrain/issues/335) מיועד לפיננסים.** פתחו 10-K, 10-Q או 8-K ב־SEC EDGAR ולוח הצד מציע **Summarize this filing**, **Key financials & risk factors**, ו — כאשר כתובת ה־URL של ההגשה כוללת CIK — **Compare with prior filing**, ששואב את היסטוריית ההגשות של החברה מ־API החינמי `data.sec.gov` של EDGAR וקורא את מסמך התקופה הקודמת המקביל. פתחו מחיר מניה ב־Yahoo Finance, Nasdaq, MarketWatch, Google Finance או בדף מחיר של WSJ/Bloomberg/Reuters/FT ותקבלו **Summarize this company's financials** ו־**Recent filings & what is moving it**. הכול לקריאה בלבד: WebBrain אינה סוחרת לעולם, וכל סיכום קובע במפורש שאינו ייעוץ השקעות.
---

## אותו דפוס, על מסמכים שחשובים לענייני כסף

הגשות ודפי מחיר צפופים, מובנים וכבר פתוחים בלשונית — בדיוק הצורה שפעולות מוצעות נועדו לה. הזיהוי מבוסס URL: דפי מסמכים ודפי דפדוף של EDGAR, וכן מארחי שוק/מחיר. הפעולות מציינות את כלי הקריאה המדויק, וכאשר API חינמי של JSON אמין — גם את ה־endpoint המדויק.

## הגשות ב־EDGAR

- **Summarize this filing** קורא את המסמך (הגשת HTML דרך `read_page`, PDF של הגשה דרך ההפניה של `read_pdf`) ומחזיר את המגיש, את סוג הטופס והתקופה, את ההתפתחויות העסקיות והפיננסיות המהותיות, את המספרים המרכזיים, ואת גורמי הסיכון וההליכים המשפטיים — עם הפניות לסעיפים.
- **Key financials & risk factors** מפרט הכנסות, רווח נקי, מזומנים וחובות, תוצאות מגזרים ותחזיות כפי שדווחו, ואז מסכם את הסיכונים המרכזיים בשפה פשוטה, עם התקופה והיחידות לכל מספר.
- **Compare with prior filing** (רק כאשר כתובת ה־URL של ההגשה חושפת CIK) קורא ל־`data.sec.gov/submissions/CIK##########.json` כדי למצוא את אותו סוג טופס עבור התקופה המקבילה בשנה הקודמת ומדווח את השינויים משנה לשנה ואת הסיכונים החדשים או אלה שהוסרו.

## דפי מחיר ודפי שוק

- **Summarize this company's financials** קורא את דף המחיר וממפה את הטיקר ל־CIK באמצעות `company_tickers.json` של EDGAR, אחר כך שואב את ההגשות האחרונות, ומדווח את העסק, את מגמת ההכנסות והרווח, את מספרי התמחור המופיעים בדף, ואת ההגשות המהותיות האחרונות.
- **Recent filings & what is moving it** קורא את תנועת המחיר ואת החדשות שבדף ומחפש חדשות והגשות SEC עדכניות, ואז מניח בפניכם את הזרזים מתאריכים ומה שלא ניתן היה לאמת.

*מאמר* חדשות כללי באתר חדשות פיננסיות אינו מטופל בכוונה תחילה כדף מחיר — רק נתיבי market-data ומחיר מקבלים את הפעולות האלה.

## לקריאה בלבד, וכנים

שום דבר לא סוחר, לא מבצע פקודה ולא משנה דף. API הנתונים של EDGAR דורש User-Agent עם פרטי התקשרות, והפרומפטים מגדירים זאת. וכל סיכום מתויג **not investment advice**, כאשר המספרים קשורים לסעיף שממנו הגיעו, כך שתוכלו לאמת לפני שפועלים.

## זמינות

Chrome ו־Firefox, ב־WebBrain 50.9.0 ומעלה. זהו החלק הפיננסי של [issue #335](https://github.com/webbrain-one/webbrain/issues/335); חלקי המדע, המתכנת, הסטודנט והמשפט יצאו לפניו, ורפואה ופטנטים מתוכננים הבא בתור באותו דפוס.

---
title: >
  WebBrain קורא עכשיו את ה־stack שלכם: פעולות מוצעות לדפי חבילות, Q&A, issues, CI ושגיאות
slug: programmer-suggested-actions
sortOrder: -301
date: 2026-12-14
readTime: 5 min read
description: >
  פתחו דף npm, PyPI, crates.io, Go, RubyGems או Packagist ולוח הצד של WebBrain מציע עכשיו פעולות בלחיצה אחת: סיכום הספרייה, בדיקת הגרסאות והודעות האבטחה שלה, ומציאת דוגמאות שימוש אמיתיות. לשאלות ב־Stack Overflow, ל־issues ול־Actions runs ב־GitHub, ולכל stack trace — יש פעולות משלהם.
excerpt: >
  כדורי הפעולות המוצעות של WebBrain מכסים עכשיו אנך למתכנתים. לחיצה אחת מסכמת חבילה עם הרישיון, הפופולריות ובריאות התחזוקה שלה, בודקת גרסאות מול GitHub Advisory Database, מושכת את התשובה בעלת מספר ההצבעות הרב ביותר ב־Stack Overflow, מסכמת issue ב־GitHub, מסבירה ריצת CI שנכשלה, או מפרנחת stack trace — הכול בקריאה בלבד.
titleTag: >
  WebBrain קורא עכשיו את ה־stack שלכם: פעולות מוצעות לדפי חבילות, Q&A, issues, CI ושגיאות - בלוג WebBrain
ogTitle: >
  WebBrain קורא את ה־stack שלכם: פעולות לחבילות, Q&A, issues, CI ושגיאות
ogDescription: >
  סיכומי ספריות בלחיצה אחת, בדיקות פגיעויות של GitHub Advisory, תשובות מ־Stack Overflow, הסברי issues ו־CI ב־GitHub, ופיענוח stack traces — ב־Chrome וב־Firefox.
twitterTitle: >
  WebBrain קורא עכשיו את ה־stack שלכם
twitterDescription: >
  דפי npm/PyPI/crates/pkg.go.dev, Stack Overflow, issues ו־Actions runs ב־GitHub, ו־stack traces מקבלים עכשיו פעולות בקריאה בלבד בלחיצה אחת. Chrome ו־Firefox.
keywords:
  - WebBrain
  - npm
  - PyPI
  - crates.io
  - pkg.go.dev
  - RubyGems
  - Packagist
  - GitHub Advisory Database
  - Stack Overflow
  - GitHub issue
  - GitHub Actions
  - stack trace
  - dependency
  - browser agent
  - Chrome extension
tags:
  - npm
  - PyPI
  - Stack Overflow
  - GitHub
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **פעולות המאמר המדעי היו פלח אחד של [issue #335](https://github.com/webbrain-one/webbrain/issues/335); זהו הפלח למתכנתים.** פתחו דף חבילה ב־npm, PyPI, crates.io, docs.rs, pkg.go.dev, RubyGems או Packagist ולוח הצד מציע עכשיו את **סכמו את הספרייה הזו**, **בדקו גרסאות ופגיעויות**, ו**מצאו דוגמאות שימוש**. שאלה ב־Stack Overflow או Stack Exchange מקבלת את **הסבירו את ה־Q&A הזה** עם התשובה בעלת מספר ההצבעות הרב ביותר. issue ב־GitHub מקבל את **סכמו את ה־issue והשחזור הזה**, וריצת GitHub Actions מקבלת את **הסבירו את הבילד שנכשל**. כל דף שהטקסט שלו נראה כמו stack trace מקבל את **הסבירו את השגיאה הזו**. כולם פעולות Ask בקריאה בלבד שנקובות ב־endpoint ה־JSON החינמי המדויק, אז אפילו מודל מקומי קטן יכול להריץ אותן — ואף אחת מהן לא מתקינה, לא מריצה, לא מגיבה ולא מריצה מחדש דבר בשמכם.
---

## אותו דפוס, קהל חדש

פעולה מוצעת היא בסך הכול שלושה דברים: לזהות את הדף מה־URL שלו, להחליט מה אדם רוצה הכי הרבה לעשות כאן, ולהגיש למודל פרומפט שנקוב בכלים וב־endpoints המדויקים. האנך המדעי עשה זאת עבור מאמרים; זה עושה זאת עבור המקומות שבהם מפתחים באמת נוחתים — מאגרי חבילות, אתרי Q&A, עוקבי issues, יומני CI, ולפעמים קיר של טקסט אדום של stack trace.

## חבילות: מה זה, האם זה בטוח, איך משתמשים בזה

| כדור | מה הוא עושה |
| --- | --- |
| **סכמו את הספרייה הזו** | קורא את מטא־הנתונים של המאגר ואת ה־README ומדווח מה החבילה עושה, נקודות הכניסה ושטח ה־API שלה, הגרסה האחרונה וקצב ההוצאות לאור, הרישיון, הפופולריות (הורדות או כוכבים), התלויות עיקריות ובריאות התחזוקה. |
| **בדקו גרסאות ופגיעויות** | משווה את הגרסה האחרונה לזו שעל הדף, ואז שואל את [GitHub Advisory Database](https://github.com/advisories) החינמית על הודעות אבטחה עם חומרה והגרסה המתוקנת. אם ל־GitHub אין דבר, הוא אומר "לא נמצאו הודעות," לא "בטוח לחלוטין." |
| **מצאו דוגמאות שימוש** | מושך קטעי import וקריאה שניתן להעתיק ולהדביק מה־README ומהתיעוד של הפרויקט עצמו, תוך ציון הגרסה שכל אחד מהם מכוון אליה וסימון קריאות שהופסקה תמיכה בהן. |

הוא מכסה את **npm** (`registry.npmjs.org`), **PyPI** (`pypi.org/pypi/<pkg>/json`), **crates.io**, **docs.rs**, **pkg.go.dev** (דרך deps.dev), **RubyGems**, ו־**Packagist**. כל פרומפט מקודד מראש את ה־API האמיתי של אותו אקוסיסטם ואת תווית האקוסיסטם התואמת ב־GitHub Advisory Database (`npm`, `pip`, `rust`, `go`, `rubygems`, `composer`), כך שהסוכן לא צריך לנחש — אותו לקח מפעולות המאמרים, שבהם ניחוש צורת API הוליד רצף של 400. חיפוש ההודעות הוא בכוונה **GET** ל־`api.github.com/advisories`, משום שמצב Ask מתייחס ל־POST כמוטציה וידחה אותו; זו גם הסיבה ש־OSV.dev, שנקודת הקצה לשאילתות שלו היא POST בלבד, אינה בשימוש כאן.

## Q&A, issues ו־CI

- **הסבירו את ה־Q&A הזה** (Stack Overflow ורשת Stack Exchange הרחבה יותר): קורא את השאלה והתשובות, ומושך את התשובות מדורגות מ־[Stack Exchange API](https://api.stackexchange.com) כך שהפתרון שהתקבל או בעל מספר ההצבעות הרב ביותר, ההסתייגויות שלו ותחליפים טובים יותר עוברים בצורה נקייה. הוא ממפה כל host ל־site id של ה־API שלו (`stackoverflow`, `superuser`, `serverfault`, `askubuntu`, או תת־הדומיין `*.stackexchange.com`).
- **סכמו את ה־issue והשחזור הזה** (issues ב־GitHub): מנסח מחדש את הדיווח, שלבי השחזור והסביבה, ההתנהגות הצפויה מול בפועל, הטריאג הנוכחי, ואיזה קוד תיקון היה נוגע בו — עם ה־issue המובנה מ־GitHub API. הוא לא מגיב, לא מתויג ולא סוגר דבר.
- **הסבירו את הבילד שנכשל** (Actions runs ב־GitHub): קורא את יומן המשרה שנכשלה, מצביע על הצעד שכשל ועל שורת השגיאה, מסביר את הסיבה הסבירה ומציע את שינוי התצורה או הקוד. אם היומן מקופל, הוא אומר איזה חלק לא הצליח לקרוא.

## כל stack trace מקבל הסבר

חלק מהשגיאות אינן יושבות באתר ידידותי — הן דף מלא במסגרות `TypeError: … is not a function` ו־`at … (file:line:col)`. אות stack trace על טקסט הדף מוסיף את **הסבירו את השגיאה הזו**, שמזהה את החריגה ואת המסגרת העמוקה ביותר בתוך הפרויקט, מסביר את השורש ונותן צעדי תיקון קונקרטיים. דף פרוזה רגיל לעולם אינו מפעיל אותו.

## קריאה בלבד, וכנים לגבי הכיסוי

כל פעולה רצה במצב Ask ואומרת זאת: אין התקנות, אין `npm add`, אין תגובות, אין הרצות מחדש, אין pushes. ובמקום שבו מקור אינו שלם — רשימת הודעות ריקה, יומן CI מקופל, trace קטוע — הפרומפט אומר למודל לדווח על כך בגלוי במקום להכריז על ביטחון או שלמות. משום שהפרומפטים נקובים ב־endpoints המדויקים, מודל מקומי קטן יכול לבצע את כל הרצף ללא מתכנן frontier.

## זמינות

Chrome ו־Firefox, ב־WebBrain 50.9.0 ואילך. זהו הפלח למתכנתים של [issue #335](https://github.com/webbrain-one/webbrain/issues/335); הפלח המדעי יצא ראשון, והפלחים לסטודנטים, משפט, פיננסים, רפואה ופטנטים מתוכננים הבא בתור על אותו דפוס.

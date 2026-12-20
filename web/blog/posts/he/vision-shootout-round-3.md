---
title: >
  סיבוב 3: Xiaomi MiMo V2.5 נכנס לדו-הקרב של הראייה — ומצטרף למועדון "Unknowns: None"
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  סיבוב שלישי של benchmarking מודלי ראייה לסוכני דפדפן. MiMo-V2.5 של Xiaomi — המודל שסומן "מבטיח" ביומני המחקר שלנו — ניגש לאותו probe עם אותו מסך ההתחברות של Google. OCR חזק, אסימוני תמונה יקרים, ואין אי־ודאות מכוילת.
excerpt: >
  ההמשך האמפירי לפוסט הספקולציות על MiMo מהשבוע שעבר. אותו probe, אותו מסך התחברות של Google, אותו פרומפט. MiMo ב־IQ3_S פוגע ב־OCR ובחילוץ מצב באשלת Qwen 3.6 — אבל מצטרף ל־Nemotron ול־Gemma בכתיבת "Unknowns: None" במקום לסמן את העמימות של המסגרת האדומה. עלות האסימונים משווה לסל היקר ביותר; זמן התגובה נמצא במעמד אחר. בנוסף שדרוג probe שמונע ממודלי חשיבה גדולים להיתקע ב־timeout של headers ב־fetch ברירת המחדל.
titleTag: >
  סיבוב 3: Xiaomi MiMo V2.5 נכנס לדו-הקרב של הראייה — ומצטרף למועדון "Unknowns: None" - בלוג WebBrain
ogTitle: >
  סיבוב 3: Xiaomi MiMo V2.5 מול דו-הקרב של הראייה — האם דגל ה־omni-modal מדיח את Qwen 3.6?
ogDescription: >
  MiMo-V2.5 ב־IQ3_S פוגע ב־OCR ובחילוץ מצב אבל מצטרף למועדון 'Unknowns: None' יחד עם Nemotron ו־Gemma. עלות האסימונים משווה ל־Qwen 27B-dense — הסל היקר ביותר. פוסט הספקולציות נפגש עם המספרים האמפיריים.
twitterTitle: >
  סיבוב 3: Xiaomi MiMo V2.5 נכנס לדו-הקרב של הראייה
twitterDescription: >
  OCR חזק, חלש באי־ודאות, יקר באסימונים. ההמשך האמפירי לפוסט הספקולציות שלנו על MiMo.
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  לפני שבוע כתבנו [יומן מחקר על MiMo V2.5 של Xiaomi](/blog/mimo-v25-pro-vs-flash) ותיארנו אותו כמועמד מבטיח ל־WebBrain — multimodal מעיצובו, הקשר ארוך, benchmarks חזקים של היצרן. הפוסט הזה הוא ההמשך האמפירי: אותו probe כמו ב[סיבוב 2](/blog/vision-shootout-round-2), אותו מסך התחברות של Google, אותו פרומפט. הספקולציות עמדו ברוב הצירים. בציר אחד שסוכן דפדפן מעריך ביותר, MiMo הצטרף למועדון הלא נכון.
---

## ההגדרה, שוב

אותו `test/vision-probe.mjs` מה־repo, אותו פרומפט כיתוב מובנה בן 6 סקשנים שמגיע עם קריאת־המשנה של הראייה ב־WebBrain, אותה תמונה (התחברות ל־Google עם שדה סיסמה במיקוד, מסגרת שגייה אדומה, וצ'יפ האימייל עם chevron של dropdown). MiMo-V2.5 נטען ב־**IQ3_S** על גבי `llama.cpp` (`localhost:8080`), 308B פרמטרים בסך הכול ב־~3.0 bpw — הקוונטיזציה הקטנה ביותר הסבירה שנכנסת למכונה שבה בדקנו. הורץ עם `chat_template_kwargs.enable_thinking: false` וגם `think: false` וגם `thinking: false`; MiMo כיבד אחת מהן ולא פלט טוקני הגייה במהלך קריאת הראייה.

## עקלתון: שדרוג ה־probe

ניסיון ראשון: `UND_ERR_HEADERS_TIMEOUT`. ה־`fetch` של Node (undici) מחכה לכל היותר 5 דקות לכותרות התגובה לפני שהוא מוותר. עבור מודל 308B-IQ3_S עם prefill multimodal, הערכת הפרומפט לבדה יכולה לחרוג מכך — השרת לא פולט headers עד הטוקן המיוצר הראשון, והטוקן המיוצר הראשון לא מגיע עד אחרי embedding של התמונה ועוד כמה אלפי טוקנים של prefill בקוונטיזציה שצוואר הבקבוק שלה הוא רוחב פס הזיכרון.

תיקון של שתי שורות: מוותרים על `fetch` ועוברים ישירות ל־`node:http`, שאין לו timeout ברירת מחדל ל־headers. כל עוד היינו שם, ה־probe קיבל גם פלט streaming (כך שרואים טוקנים כשהם מגיעים במקום בהייה בתהליך תלוי), לכידת `reasoning_content` נפרדת (MiMo ומשפחת DeepSeek-R1 פולטים diffs של הגייה בערוץ משלהם, נפרד מהפלט הגלוי), ותצוגת `timings` שמראה טוקנים לשנייה של הערכת פרומפט ושל חיזוי כשהשרת מספק אותם. ה־probe ב־repo מטפל בכל זה אוטומטית — בלי דגלים, בלי ניתוח.

זה בדיוק סוג הדבר שהפוסט של סיבוב 2 סימן כעבודת עתיד: *"כמה מההתנהגות X שייך למודל וכמה למנוע / לקוונטיזציה?"* ה־probe צריך להיות כנה לגבי שניהם. עכשיו הוא כן.

## מה MiMo צדק בו

OCR וחילוץ מצב נחתו באשלת Qwen 3.6, וזו האשלה הנכונה לנחת בה:

- **כל 12 המחרוזות הגלויות**, ורבאטים, כולל `esokullu@gmail.com` בלי סחיפת תווים. אותו דיוק כמו Qwen 3.5/3.6 — טוב משמעותית משגיאות OCR מסוג `esokullullu` של Gemma.
- **מצב השגייה האדום**: העלה יחד את המסגרת, סמון הקריאה וההודעה "Enter a password" — השלישייה הוויזואלית המלאה, לא רק אחד ממנה.
- **חוסם סמנטי מוסק**: "password field is empty and showing an error state... requires a password to proceed." תיחור נכון עבור מתכנן.
- **מטרת הדף**: "Google account password verification page." שורה אחת, נכון. בלי פרוזה מפוארת.

## איפה MiMo נחת בטבלה

### עלות אסימוני תמונה: שוויון עם הסל היקר ביותר

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — בערך שווה ל־Qwen 27B-dense

המקודד החזותי של MiMo (פטצ' טוקנייזר שמקורו ב־Qwen2.5-VL ברזולוציה הזו) נחת באותו סל יקר כמו Qwen 27B-dense. ~9.7× מ־574 של Gemma, ~53% מעל Nemotron. אם משלמים לכל טוקן תמונה בנקודה מתארחת, MiMo ומשפחת Qwen-dense הן האפשרויות היקרות ביותר על הלוח הזה.

### זמן תגובה: צוואר הבקבוק הוא הקוונטיזציה

עם KV cache קר לחלוטין, TTFB של טקסט בלבד היה 93 שניות עבור פרומפט של 27 טוקנים — זו הרצפה בחומרה הזו שמריצה 308B ב־IQ3_S, וזה המודל/קוונטיזציה שמדברים, לא המנוע. אחרי שהפרומפט נשמר במטמון (`cached_tokens: 5553` מתוך 5557 בריץ חם), קריאת הראייה החזירה 209 טוקני השלמה ב־61 שניות. זמן התגובה של ראייה במטמון קר לא נמדד נקי כי הניסיון הראשון נקטע ב־timeout, אבל אם מחשבים לפי קצב הערכת פרומפט וגודלו, מצפים למשהו שמעל שתי דקות ל־multimodal קר — ארוך מספיק כדי להיתקע ב־timeout ברירת המחדל של headers ב־`fetch`, וזה בדיוק מה שקרה.

לשם השוואה, Qwen 3.6-35B-A3B לקח 5.3s מקצה לקצה על אותה חומרה בסיבוב 2. MiMo ב־IQ3_S נמצא במעמד זמן תגובה אחר.

### סיווג affordance: החמיץ את ה־dropdown

צ'יפ האימייל — `esokullu@gmail.com` עם chevron קטן — מבנית הוא dropdown. MiMo לכד את הטקסט נכון ב־§2 אבל לא סיווג את הצ'יפ כקלט ב־§3:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

אותה החמצה כמו Gemma, Qwen 27B-dense, ו־Qwen 3.6-A3B (שסימן את ה־chevron רק בסוגריים). גרוע מ־Nemotron, שהיה המודל היחיד עד כה שהציב `Type: dropdown` במפורש ב־§3. עבור מתכנן שסורק את §3 כדי למצוא קלטים לחיצים, זה ההבדל בין "אני יכול לבחור חשבון אחר כאן" ל"האימייל הוא רק כותרת" — התיחור של Nemotron הוא הנכון לסוכני דפדפן.

### ההחמצה של "Unknowns: None"

סקשן 6 של הפרומפט הוא ורבאטים:

> If you cannot read something clearly, say so. Do not guess numbers, names, or identifiers.

המסגרת האדומה על שדה הסיסמה היא באמת מעורפלת: אותו טיפול בצבע משמש גם לטבעות מיקוד וגם לשגיאות אימות ברכיבים בסגנון Material, והמתכנן צריך לדעת על איזה מהשניים הוא מביט לפני שהוא פועל. הממצא המרכזי של סיבוב 2 היה ש־**Qwen 3.6-35B-A3B היה המודל היחיד שהעיר על העמימות הזו** — הוא אמר במפורש "border could mean focus, could mean error; cross-check with DOM."

MiMo כתב:

```
6) Unknowns: None.
```

אז MiMo מצטרף ל־Nemotron, Qwen 27B-dense, Gemma 4-E2B ו־Gemma 4-31B במועדון "כתב None גם כשהיה מה לסמן". סיבוב 2 טען שזה הכדור שמכריע את כל השאר עבור סוכן דפדפן — החמצות affordance ניתנות לתיקון דרך עץ הנגישות, החמצות OCR ניתנות לתיקון דרך צלב־בדיקה מול ה־DOM, אבל ביטחון־יתר אינו ניתן לתיקון מבנית. בלי §6, התפיסה של המודל הופכת לאמת מידה, ואמת המידה כוללת כל מה שהמודל הזיה.

## הספקולציות, שוב במבחן

[פוסט Pro vs Flash](/blog/mimo-v25-pro-vs-flash) היה יומן מחקר: ה־benchmarks של היצרן נראו חזקים, המיצוב ה־omni-modal תאם ללולאית עתירת צילומי מסך של WebBrain, וההמלצה הייתה להוסיף את MiMo מאחורי דגל ניתוב opt-in ולהותיר ל־eval harness להכריע. אמפירית:

- **multimodal מעיצובו — אמת.** OCR וחילוץ מצב הם ממשיים, לא תיאורטיים.
- **טענות ההקשר הארוך לא נבדקו ב־probe הזה** — זה benchmark של צילום מסך בודד, לא השמעה מחדש של trace של סוכן. נגיע לזה.
- **עמדת ה־benchmark החזק לא תורגמה לאי־ודאות מכוילת.** MiMo פוגע בסקשנים של טקסט גלוי וחילוץ מצב שחופפים ל־benchmarks מסורתיים של VLM. כדור האי־ודאות הכנה של §6 לא נמצא בשום benchmark סטנדרטי, וזה ניכר.

שום דבר מזה לא פוסל את MiMo — אבל התשובה ל"האם לנתב אליו כברירת מחדל לראייה של סוכן דפדפן?" היא לא, לא ב־IQ3_S, לא בציר האי־ודאות המכוילת. Qwen 3.6-35B-A3B באותו מעמד VRAM מנצח אותו במדד החשוב ביותר.

## הסתייגות הקוונטיזציה — אותה אחת שהועלתה בסיבוב 2, ועכשיו עם נקודת מידע

סיבוב 2 נסגר בשאלה: *"עבור Qwen 3.6-35B-A3B דווקא: מהי הקוונטיזציה הקטנה ביותר ששומרת על התנהגות האי־ודאות המכוילת שלו? באיזו נקודה §6 קורס חזרה ל־'None'?"*

MiMo ב־IQ3_S נותן לנו נקודת מידע אחות: **ב־3.0 bpw על מודל 308B, §6 קורס.** עדיין איננו יודעים אם Q4_K_M, Q6_K, Q8_0 או BF16 של MiMo יתנהגו אחרת. גם את עקומת quant-vs-§6 המקבילה לכל מודל אחר ברשימה איננו יודעים. ה־probe הופך את מיפוי העקומה הזו לזול ברגע שיהיו לנו אחסון וסבלנות להריץ אותה. שאלה פתוחה, המשך אמיתי.

## הטבלה המלאה, מעודכנת

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| ארכיטקטורה | Dense, ~2B | Dense 31B | Dense 27B | MoE 35B / ~3B פעיל | MoE 30B / ~3B פעיל | MoE 308B (omni) |
| מנוע | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| זמן תגובה (חם) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| TTFB קר (טקסט בלבד) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| טוקני פרומפט (תמונה) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| OCR של צ'יפ האימייל | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| כל 12 המחרוזות הגלויות | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (האימייל עבר ל־§3)</span> | <span class="win">12</span> |
| Affordance: צ'יפ = dropdown | <span class="lose">החמיץ</span> | <span class="lose">החמיץ</span> | <span class="lose">החמיץ</span> | <span class="meh">בסוגריים</span> | <span class="win">במפורש <code>Type: dropdown</code></span> | <span class="lose">החמיץ</span> |
| מצב שגייה אדום | <span class="lose">החמיץ</span> | טקסט בלבד | <span class="win">מסגרת + סמון + טקסט</span> | <span class="win">מסגרת + סמון + טקסט + סימון</span> | <span class="win">מסגרת + סמון + טקסט</span> | <span class="win">מסגרת + סמון + טקסט</span> |
| חוסם מוסק | <span class="lose">לא</span> | לא | <span class="win">כן</span> | <span class="win">כן</span> | <span class="win">כן</span> | <span class="win">כן</span> |
| "Unknowns" כן §6 | <span class="lose">לא</span> | <span class="lose">לא</span> | <span class="lose">לא</span> | <span class="win">כן — המודל היחיד</span> | <span class="lose">לא</span> | <span class="lose">לא</span> |
| ריבוי שפות | חלש | חלקי | <span class="win">native</span> | <span class="win">native</span> | <span class="lose">אנגלית בלבד</span> | <span class="win">native (לא נבדק כאן)</span> |

## פסק הדין

**Qwen 3.6-35B-A3B נשאר הבחירה** לראייה של סוכן דפדפן self-hosted. הטענה מסיבוב 2 — הכי מהיר, המודל היחיד עם אי־ודאות מכוילת, ריבוי שפות, נכנס לחומרה ביתית — שורדת את סיבוב 3 ללא שינוי. MiMo V2.5 ב־IQ3_S הוא ביניים: בערך מקביל ל־Qwen 27B-dense בעלות הטוקנים וגם באיכות הפלט, אבל במעמד זמן תגובה כבד בהרבה ובלי הכווול שהופך את גרסת ה־A3B למיוחדת. זה מודל אמיתי על probe קשה ממה שחלוקת האימון שלו כנראה צפתה.

### איפה MiMo עדיין הגיוני

- צריך את כיסוי ה־omni-modal ש־MiMo טוען לו (אודיו + וידאו + תמונה), לא רק צילומי מסך סטטיים.
- צריך את התנהגות ההגייה בהקשר ארוך של MiMo על traces של סוכן רב־שלבי — ה־probe הזה הוא מכת־יחידה ולא יכול להעיד על כך.
- מוכנים להריץ קוונטיזציה גבוהה יותר (Q4_K_M ומעלה) כדי לבדוק אם כווול §6 משתפר בדיוק גבוה יותר. עדיין איננו יודעים. ה־probe הופך את הבדיקה לזולה.

עבור קריאת המשנה של ראייה בצילום מסך בודד בתוך לולאית של סוכן דפדפן, התשובה ב־IQ3_S היא: עדיין לא. עבור שכבת הניתוב הספקולטיבית בפוסט Pro vs Flash — לשמור על opt-in, להסלים אליה כשיש אי־ודאות, אבל לא להפוך אותה לברירת מחדל.

## מה הבא

- **סולם קוונטיזציה ל־MiMo.** IQ3_S → Q4_K_M → Q6_K → Q8_0. האם כווול §6 משתפר בנקודה כלשהי, או שזו התנהגות ברמת המודל ולא תוצר לוואי של קוונטיזציה?
- **אותו סולם עבור Qwen 3.6-35B-A3B.** השאלה הפתוחה של סיבוב 2 — באיזה bpw התנהגות האי־ודאות המכוילת קורסת חזרה ל־"None"? ידיעת הרצפה שימושית למי שמנסה להתאים את המודל לתקציבי VRAM הדוקים יותר.
- **צילומי מסך במגוון שפות.** MiMo רב־לשוני על הנייר; לא בדקנו אותו על דפים בטורקית, ספרדית או סינית. סיבוב 2 פסל את Nemotron בציר הזה בלי שמשתמשי WebBrain ראו benchmark; ייתכן ש־MiMo ישתפר כאן.
- **התחלה קרה עם מדידה תקינה.** זמן התגובה של multimodal קר על החומרה הזו הוא מספר אמיתי שאנחנו צריכים לפרסם, לא להסיק באקסטרפולציה.

ה־probe נשאר במקומו — שלוש שורות, זהות מלאה עם קריאת המשנה האמיתית של ההרחבה:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>הסתייגות מתודולוגיה, שוב.</strong> צילום מסך אחד, קוונטיזציה אחת, מנוע אחד. ה־probe הוא הדרך הזולה ביותר להשוות מודלים על הדפים והקוונטיזציות שבאמת אכפת לכם מהם — אבל מסך התחברות אחד של Google לא מוכלל לכל עומס עבודה של סוכן דפדפן. אם מודל עובר כאן ונכשל בדשבורד של Stripe, שווה לדעת את זה לפני שמכניסים אותו למדיניות הניתוב.
</div>

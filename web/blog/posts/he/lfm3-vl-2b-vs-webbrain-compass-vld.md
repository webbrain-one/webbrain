---
title: >
  Liquid LFM3-VL-2B מול WebBrain Compass VLD: מדד ביום ההשקה
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  הרצנו את LFM3-VL-2B החדש של Liquid מול WebBrain Compass VLD Tiny v5, מודל MiniCPM-V-4.7-1B שדיקנו, על 4,857 משימות BenchKit לכל מודל בליל השקת LFM3. LFM3 מנחה בשש מתוך תשע ערכות.
excerpt: >
  LFM3-VL-2B מנצח את Compass VLD Tiny v5 בשש מתוך תשע ערכות ראייה וטקסט כלליות, מתיין בשלוש ולא מפסיד באף אחת. Compass נשאר היחיד מבין השניים שהוא גם מודל החלטות. הבא בתור: VLD מבוסס LFM3.
titleTag: >
  LFM3-VL-2B מול WebBrain Compass VLD Tiny v5 - בלוג WebBrain
ogTitle: >
  Liquid LFM3-VL-2B מול WebBrain Compass VLD: מדד ביום ההשקה
ogDescription: >
  אותן משימות, אותו build של llama.cpp, אותו GPU שכור. LFM3-VL-2B מנחה בשש מתוך תשע ערכות BenchKit מול Compass שלנו מבוסס MiniCPM-V. ל-Compass נשאר יתרון אחד: הוא גם מודל החלטות.
twitterTitle: >
  LFM3-VL-2B מול WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 משימות BenchKit לכל מודל ביום ההשקה. LFM3 מנחה בראייה ובטקסט; Compass עדיין משלב החלטות באותו מודל. נבנה VLD מבוסס LFM3 בהמשך.
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Liquid שיחררה את LFM3 ב-27 באוקטובר, ובאותו לילה הרצנו את LFM3-VL-2B מול WebBrain Compass VLD Tiny v5, המודל הקטן שרץ על המכשיר בתוך WebBrain.** אותן משימות, אותו מנוע, אותו GPU: 4,857 משימות BenchKit לכל מודל על RTX A4000 שכור. בכנות, Compass מפסיד: LFM3-VL-2B מנחה בשש מתוך תשע ערכות ו-Compass לא מנחה באף אחת. Compass נשאר היחיד מבין השניים שהוא גם מודל החלטות, וזה מעצב את מה שנבנה בהמשך.
---

## מה Compass באמת הוא

WebBrain Compass VLD Tiny v5 אינו מודל שאימנו מאפס. זה ה-fine-tune שלנו של [MiniCPM-V-4.7-1B של OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), שאומן בשני סיבובים על RTX 5090 אחד, כ-20 שעות בסך הכול:

- **סיבוב 1:** מעבר אחד על 344,139 דגימות: נתוני צילומי המסך של WebBrain עצמה, grounding של GUI מסוג MolmoPoint, מסלולי WebChain ומהדורת הטקסט של Compass. LoRA (דרגה 64) על כל שכבה ליניארית של מודל השפה, ה-merger של ראייה-לשפה אומן במלואו, ומגדל הראייה הוקפא.
- **סיבוב 2:** 51,811 דגימות נוספות, עם הוספת נתוני החלטות על מצב דף של d1, נתח טקסט גדול יותר וחזרה על נתוני הראייה.

התוצאה היא checkpoint אחד לשלושה תפקידים: ראייה-שפה (קריאת צילומי מסך, הצבעה על רכיבים), טקסט וקריאות לכלים, והחלטות (האם המשימה הושלמה, איזו אפשרות תואמת לדף). זה ה-VLD שבשם. [כרטיס המודל](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5) מכיל את המתכון המלא.

## קודם הגדלים

שני המודלים אינם מאותו גודל, והם משקיעים את הפרמטרים שלהם במקומות שונים. המספרים האלה נלקחים ישירות מהמשקולות של כל checkpoint:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| סך כל הפרמטרים | 1.55B | 1.92B |
| מודל שפה, שכבות | 498M | 1,467M |
| מודל שפה, embeddings וראש פלט | 508M | 262M |
| מקודד ראייה | 522M | 164M |
| מקרן ראייה-לשפה | 26M | 25M |
| עיצוב מודל השפה | בסגנון Qwen3.5-0.8B: 18 שכבות Gated DeltaNet + 6 שכבות קשב | LFM3: 13 קונבולוציות קצרות מתועלות, 5 שכבות קשב בחלון מזיג ו-6 שכבות קשב גלובליות |

LFM3-VL-2B גדול בערך ברבע בסך הכול. הוא מכניס כמעט פי שלושה פרמטרים לשכבות מודל השפה, בעוד ש-MiniCPM מכניס בערך פי שלושה למקודד הראייה. זכרו זאת בהמשך: הערכות העתירות בטקסט נוחות לטובת מודל השפה הגדול יותר, והקטן יותר מפענח מהר יותר.

## איך הרצנו

- **מסגרת ההרצה:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, במצב headless, טמפרטורה 0, 300 שניות למשימה. תשע ערכות: ארבע ראייה (MMVP, V* Bench, OCRBench, ChartQA) וחמש טקסט (סט הסניטי של BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro ו-BANKING77 רצו על פרוסות קבועות, ו-BenchKit מפזר פרוסות ראייה על פני קטגוריות.
- **מנוע:** ביום ההשקה אף מהדורה של vLLM או SGLang לא יכלה לשרת את LFM3-VL, ותמיכת llama.cpp הייתה pull request פתוח, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). בנינו את הענף הזה על ה-pod; הוא מוזג ל-llama.cpp מאוחר יותר באותו יום. שני המודלים רצו על ה-build האחד הזה, משקולות BF16 עם מקודדי ראייה F16, 16 בקשות במקביל. המרנו את Compass ל-GGUF מהמשקולות המוזגות שלו בעזרת הממיר של llama.cpp עצמו.
- **הגדרות:** חשיבה כבויה אצל שניהם. ל-Compass אין מצב חשיבה ו-LFM3 מפעיל אותו כברירת מחדל, אז כיבינו אותו כדי להשוות דברים דומים. LFM3 שמר על עונש ההחזרה (repeat penalty) של 1.1 שהמליצה עליו Liquid; Compass אינו משתמש באף אחד.
- **חומרה:** RTX A4000 16 GB אחד בענן הקהילתי של RunPod. כל ההרצה ארכה 121 דקות, כולל שני builds של llama.cpp, ההמרה, הרצת d1-2B בהמשך וכמה זמן ממתן בסוף.
- **בדיקה של ההעתקה:** הציונים של LFM3 ללא חשיבה נופלים בתוך בערך נקודה אחת מכרטיס המודל של Liquid עצמו: V* 79.6 לעומת 80.6, OCRBench 81.5 לעומת 82.2, ChartQA 82.0 לעומת 81.4. תמיכת llama.cpp שלפני המהדורה מתנהגת כשורה.

שני המודלים ענו על אותן משימות בדיוק, אז אנחנו משווים ביניהם משימה אחר משימה. הטבלה נותנת את ההפרש המזווג עם רווח בר-הסמך 95% שלו, וערכה נחשבת ניצחון רק כשהרווח נשאר בצד אחד של האפס.

## התוצאות

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>ערכה</th><th class="num">משימות</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>הפרש (רווח בר-סמך 95%)</th><th>פסיקה</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">קרוב מדי</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">קרוב מדי</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">קרוב מדי</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B מנחה בשש מתוך תשע ערכות, שלוש קרובות מדי להכרעה, ו-Compass לא מנחה באף אחת.** ה[נספח](#appendix-charts) מציג את המספרים האלה כגרפים.

**פער הראייה אמיתי.** LFM3 מוביל ב-V* Bench, שבודק פרטים קטנים בתמונות ברזולוציה גבוהה, ב-14 נקודות; ב-ChartQA ב-16; ב-OCRBench ב-9. MMVP, זוגות תמונות השונים בפרט אחד, הוא תיקו. בתוך OCRBench, Compass מפגר הכי הרבה בשאלות על מסמכים (65.5 לעומת 80.0), בחילוץ מידע מרכזי (64.5 לעומת 79.0) ובחשבון בכתב יד (46.0 לעומת 70.0). הוא מוביל בטקסט אמנותי (92.0 לעומת 84.0). ב-ChartQA הפער רחב ביותר בשאלות שנוצרו במכונה (74.4 לעומת 94.2) ועדיין 13 נקודות בשאלות שנכתבו על ידי אדם (56.8 לעומת 69.8).

**פער הטקסט עוקב אחרי גדלי מודלי השפה.** LFM3 מוביל ב-IFEval ב-14.6 נקודות, ב-MMLU-Pro ב-23.7 וב-BANKING77 ב-6.4. GSM8K הוא החריג: תיקו סטטיסטי, עם Compass קדימה במקצת ב-70.6 לעומת 68.2.

**שני אפקטים של מסגרת ההרצה פועלים לשני הכיוונים.** BenchKit סופר את שניהם כתשובות שגויות. LFM3 כותב הסברים ארוכים גם בלי חשיבה, בערך 1,080 טוקנים לכל שאלת MMLU-Pro, ו-52 מתוך 300 התשובות שלו חרגו ממגבלת 300 השניות. Compass, ללא עונש החזרה, נקלע ללולאות חזרה ש-BenchKit עצר: 60 פעמים ב-IFEval ו-24 ב-GSM8K. Compass גם עונה בתמציתיות רבה, 63 טוקנים בממוצע לכל שאלת MMLU-Pro, וזה חלק מהסיבה שהוא משיג שם ציון נמוך וחלק מהסיבה שהוא מהיר.

**לכל טוקן, Compass הוא המודל המהיר יותר.** על ה-A4000, בקשה אחת בכל פעם, הוא מפענח 157 טוקנים לשנייה לעומת 91 של LFM3. זה נובע ממודל השפה הקטן יותר, ועל מכשיר של משתמש זה משנה: Compass עונה על בקשת החלטה לגבי מצב דף תוך בערך 0.94 שניות בדפדפן על RTX 5090.

השארנו את מצב החשיבה של LFM3 כבוי. Liquid מדווחת על ציונים גבוהים יותר כשהוא דולק (ChartQA 92.7, V* 86.4), במחיר של הרבה יותר טוקנים שנוצרים.

## אלה מדדים כלליים, לא המשימות של WebBrain

ערכות של BenchKit בודקות מיומנות כללית בראייה ובטקסט. המשימות של WebBrain עצמה צרות יותר: להכריע אם דף מציג משימה שהושלמה, להצביע על הרכיב הנכון, לבחור את כלי הדפדפן הנכון. Compass כוייל בדיוק לאלה, ובמבחנים שלנו הוא משיג 120 מתוך 126 במבחן מצב הדף של d1 אפס השלמות שווא, וממקם 65.5% מהנקודות שלו בתוך 0.05 מהמטרה בסט ה-grounding החזותי שלנו. עוד לא הרצנו את LFM3-VL-2B על המבחנים האלה, אז פוסט זה לא מכריע איזה מודל טוב יותר בתוך WebBrain.

## Compass הוא גם מודל החלטות

ההבדל הגדול יותר הוא במה שכל checkpoint עושה. Compass הוא VLD: אותו מודל שקורא צילומי מסך וקורא לכלים גם עונה על שאלות ההחלטה של WebBrain. הוא מדרג כל אפשרות עם מעבר אימות כן/לא בתוספת probe קטן מעליו, הכול בתוך הדפדפן.

Liquid מפצלת את התפקידים האלה. LFM3-VL-2B הוא מודל הצ'אט של ראייה-שפה, וההחלטות מגיעות מ-checkpoint נפרד, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), שנבנה על אותו backbone של LFM3-VL-2B. הוא מחזיר הסתברויות מכוילות לכל אפשרות במעבר אחד, בלי לייצר טקסט. היום אין מודל Liquid יחיד שעושה את שניהם.

הרצנו גם את d1-2B, דרך נקודת הקצה של ההחלטות ב-llama.cpp (`/v1/systemone`, התמיכה עדיין ב-pull request [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)), על ארבע הערכות ש-BenchKit יכול לדרג במצב החלטה. אותן משימות כמו למעלה:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>ערכה</th><th class="num">d1-2B (החלטה)</th><th class="num">LFM3-VL-2B (צ'אט)</th><th class="num">Compass v5 (צ'אט)</th><th class="num">שגיאת כיול</th><th class="num">חציון זמן תגובה</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

הציון הטוב ביותר בכל שורה מודגש. ב-V* Bench, d1-2B ו-LFM3-VL-2B נמצאים בתוך רווח 95% זה של זה, אז שניהם מסומנים.

בחירה מבין אפשרויות רשומות היא מה ש-d1 נבנה בשבילו, וזה ניכר. ב-BANKING77 מודלי הצ'אט צריכים לכתוב בדיוק אחד מ-77 שמות של כוונות, בעוד ש-d1 רק צריך לבחור אחת. ההסתברויות שלו מכוילות היטב, והחלטה אורכת 120 עד 190 מילישניות על ה-A4000, בערך 1.9 שניות בתמונות הגדולות של V*. הוא מפסיד ל-LFM3 בצ'אט ב-MMLU-Pro, שם כתיבת הנימוק עוזרת.

BenchKit לא יכול להכניס את Compass למצב החלטה, כי llama.cpp משרת ארכיטקטורות החלטה מובנות רק דרך נקודת הקצה הזו. מספרי ההחלטה של Compass מגיעים ממבחן d1 שלנו למעלה.

## מה אנחנו לוקחים מזה

LFM3-VL-2B הוא בסיס חזק בבירור מ-MiniCPM-V-4.7-1B בראייה ובטקסט כלליים, תמורת בערך רבע יותר פרמטרים ובערך 60% ממהירות הפענוח. היתרון של Compass הוא שהוא כבר משלב החלטות באותו מודל, מה שמערך המוצרים של Liquid לא עושה.

אז הצעד הבא הוא למזג את שני הרעיונות: **VLD מבוסס LFM3**, LFM3-VL-2B שידורג עם המתכון של Compass (נתוני צילומי המסך שלנו, מהדורת הטקסט של Compass ונתוני ההחלטות של d1). נבדוק זאת, ואם הוא יעמוד במבחני ההחלטה, ה-grounding והתיווך שלנו וירץ מהיר מספיק בדפדפן, אנחנו צופים להפוך אותו למודל ברירת המחדל של WebBrain על המכשיר אחרי שידורג. Liquid כבר מפרסמת build של ONNX ל-LFM3-VL-2B, מה שעוזר למסלול ה-WebGPU.

בינתיים, LFM3-VL-2B כבר עובד ב-WebBrain כמודל מקומי דרך llama.cpp.

## נספח: גרפים

<figure class="bench-fig" id="chart-difference">
<h3>א. הפרש לכל ערכה</h3>
<figcaption>LFM3-VL-2B פחות Compass v5 בנקודות, עם רווח בר-הסמך 95% של ההפרש לכל משימה. מימין לאפס זה לטובת LFM3. ערכה היא ניצחון רק כשהרווח שלה נשאר בצד אחד של האפס.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>קרוב מדי להכרעה</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B פחות Compass v5 לכל ערכה, עם רווחי בר-סמך 95%" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B פחות Compass v5 לכל ערכה, עם רווחי בר-סמך 95%</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass טוב יותר</text>
<text class="tick" x="223.8" y="380">LFM3 טוב יותר →</text>
<text class="grp" x="0" y="36">ראייה</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">טקסט</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>ב. ציון לכל ערכה</h3>
<figcaption>דיוק מתוך 100 לשני המודלים, עם רווחי Wilson בר-סמך 95%. המספרים בצד ימין הם שני הציונים.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="ציון לכל ערכה לשני המודלים, עם רווחי Wilson בר-סמך 95%" xmlns="http://www.w3.org/2000/svg"><title>ציון לכל ערכה לשני המודלים, עם רווחי Wilson בר-סמך 95%</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>ג. בתוך ערכות הראייה</h3>
<figcaption>הקטגוריות ש-OCRBench, ChartQA ו-V* Bench מדווחים, מתוך 100. בתוך כל ערכה, השורות שבהן Compass מפגר הכי הרבה מופיעות קודם.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="ציונים לכל קטגוריה בתוך OCRBench, ChartQA ו-V* Bench לשני המודלים" xmlns="http://www.w3.org/2000/svg"><title>ציונים לכל קטגוריה בתוך OCRBench, ChartQA ו-V* Bench לשני המודלים</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">חשבון בכתב יד</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">שאלות על מסמכים</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">חילוץ מידע מרכזי</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">טקסט לא-סמנטי</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">כתב יד</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">טקסט רגיל</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">טקסט לא-רגיל</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">שאלות על טקסט בסצנה</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">רצפי ספרות</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">טקסט אמנותי</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">שאלות שנוצרו במכונה</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">שאלות שנכתבו על ידי אדם</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">תכונות של אובייקטים</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">מיקום יחסי</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>ד. d1-2B במצב החלטה</h3>
<figcaption>מודל ההחלטות של Liquid לצד שני מודלי הצ'אט על אותן משימות, מתוך 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (מצב החלטה)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B במצב החלטה לצד LFM3-VL-2B ו-Compass v5 במצב צ'אט" xmlns="http://www.w3.org/2000/svg"><title>d1-2B במצב החלטה לצד LFM3-VL-2B ו-Compass v5 במצב צ'אט</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

תגיות: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod

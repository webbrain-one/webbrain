---
title: >
  WebBrain Compass Tiny v2: מודל קטן, ניתוב כלים חד יותר
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  הכירו את WebBrain Compass Tiny v2, מודל ניתוב הכלים שלנו המבוסס על MiniCPM5-2B. השוו את תוצאות ה-BF16 הממוזג שלו מול 11 מודלים נוספים, כולל מודלי ייחוס גדולים יותר.
excerpt: >
  הבנוי על MiniCPM5-2B, Compass Tiny v2 מגיע ל-16 פעולות מדויקות ול-41 התאמות משפחת כלים מתוך 89 תרחישים. צעד מבטיח לקראת שילוב ב-WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: מודל קטן, ניתוב כלים חד יותר - בלוג WebBrain
ogTitle: >
  הכירו את WebBrain Compass Tiny v2
ogDescription: >
  מודל קטן וממוקד לניתוב כלים: 16/89 פעולות מדויקות ו-41/89 התאמות משפחת כלים בבנצ'מרק הניתוב Compact שלנו.
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **הכירו את WebBrain Compass Tiny v2**, המודל הקטן החדש שלנו לבחירת כלי הדפדפן של WebBrain והארגומנטים שלהם. הבנוי על MiniCPM5-2B, הוא מציג שיפור ניכר בניתוב לעומת מודל הבסיס שלו. אנו צופים לשלב אותו ב-WebBrain בהקדם, בכפוף לאימות זמן ריצה ובדיקות גרסה.
---

## שדרוג ממוקד

Compass Tiny v2 הוא fine-tune מסוג LoRA של [MiniCPM5-2B של OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B), עם כ-2.6B פרמטרים. אימנו אותו epoch אחד על 7,311 דוגמאות שבדקנו, כאשר 213 הוחזרו לצורך אימות. תפקידו הוא ניתוב כלים ממוקד—לא החלפת מתכנן רב-מטרתיות.

לעומת מודל הבסיס שנבדק בנפרד, מודל ה-BF16 הממוזג מתקדם מ-**9 ל-16 פעולות מדויקות** ומ-**21 ל-41 התאמות משפחת כלים**. כיסוי הקריאות המובנות יורד מ-96 ל-94 מתוך 100.

## השוואה אחת, כל המודלים

ממוין לפי פעולה מדויקת מחמירה, ואחר כך לפי התאמה רופפת. מודלי Qwen גדולים יותר כלולים כנקודות ייחוס. שתי עמודות הבר משתמשות באותו סולם 0–89.

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="Model comparison chart; scroll horizontally to see all columns">
<table>
<thead><tr><th scope="col">מודל</th><th scope="col">פרמטרים</th><th scope="col">קריאות מובנות</th><th scope="col">פעולה מדויקת מחמירה</th><th scope="col">התאמת משפחת כלים רופפת</th><th scope="col">שיעור רופף</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>BF16 ממוזג · חדש</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B כפי שדווח</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">בסיס MiniCPM5-2B<small>מודל הבסיס של Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">בסיס LFM2.5-2.6B</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 פרומפטים בסיבוב הראשון; 89 תרחישי הפעולה הבאה שנוקו. הגישה המחמירה דורשת את כלי הייחוס ואת הארגומנטים. הגישה הרופפה זוקפת גם התאמות בשם בלבד ופרוזה סופית מקבילה. הקריאות המובנות מודדות פורמט, לא נכונות. הברות מציגות ספירות, לא הצלחה במשימות דפדפן שבוצעו. במסכים צרים, גללו את התרשים הצידה.</figcaption>
</figure>

Compass Tiny v2 מפגר אחר Qwen3.8-27B בפעולה מדויקת אחת ומקדים בשתי התאמות משפחת כלים בהרצות אלה—תוצאה מבטיחה בכעשירית ממספר הפרמטרים, ולא טענה ליכולת כללית בדרגת 27B.

## מה הצעד הבא

ה[תצוגה המקדימה למחקר ב-BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) פרטית ב-Hugging Face. עבודות התאימות ל-ONNX מתקדמות; השילוב מתוכנן, עדיין לא יצא לאור. בדיקות זמן ריצה ואישור רישיון על נתוני האימון נותרים תנאים מקדימים.

התוצאות משלבות את [ההשוואה הקודמת](/blog/compact-tool-routing-models-compared) שלנו, את הרצת הבסיס הנפרדת של MiniCPM5 שביצע המחבר, ואת [הרצת ה-BF16 הממוזגת והתוצאות השמורות](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) של Compass Tiny v2. הרקע והדיוק שונים; זו אינה השוואת מהירות מבוקרת. פעולות הדפדפן לא בוצעו. Compass Tiny v2 השאיר תגובת XML פגומה אחת והחמיץ את יעד ההתאמה הרופפה היחסית-מתאם שלנו מהגרסה הקודמת (41 מול 43), ולכן הוא נותר ניסיוני.

תגיות: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI

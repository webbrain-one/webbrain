---
title: >
  בנצ'מרק מצב החזון V51: Qwen4-35B-A3B Ultra מול Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B ו־LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  הצגת ערכת הבנצ'מרק של מצב החזון V51 ב־WebBrain על פני 32 מקרי ניתוב Turn-1, 24 תרחישי שחזור חזותי רבי־סיבוב ו־12 פרקי Playwright חיים על RTX 5090 — השוואה בין מודלים מרכזיים בקוד פתוח (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) לצד מודלים קומפקטיים בגודל 2B–8B (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  החלפנו את בנצ'מרקי עץ הנגישות הוותיקים וכתוביות צילומי המסך בלבד שלנו ובנינו את ערכת V51 במצב החזון: 68 בדיקות דטרמיניסטיות המקפות grounding ב־Turn-1, שחזור patch/zoom רב־סיבובי ולולאות Playwright חיות. על RTX 5090, ‏Qwen4-35B-A3B Ultra שולט בשלושת מסלולי החזון (84.4% / 91.7% / 66.7%), בעוד שהטלמטריה של החומרה שלנו מראה מדוע מודלים זעירים בגודל 2B–3B מתפשרים באופן שונה על עיבוד, נפיחות בזיכרון KV-cache ומנגנוני הגנה ובטיחות.
titleTag: >
  בנצ'מרק מצב החזון V51: השוואת מודלי סוכן דפדפן בקוד פתוח - בלוג WebBrain
ogTitle: >
  בנצ'מרק מצב החזון V51: מודלים מרכזיים וקומפקטיים בקוד פתוח על RTX 5090
ogDescription: >
  שיעורי מעבר מלאים, השהיות, VRAM וטלמטריית tok/s עבור Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B ו־LFM3-VL-2B.
twitterTitle: >
  בנצ'מרק מצב החזון V51: 7 מודלים פתוחים על RTX 5090
twitterDescription: >
  ‏Qwen4-35B-A3B Ultra מוביל את מצב החזון (84.4% Turn-1, 91.7% תרחישים, 66.7% E2E). בתוסף הסיפור האמיתי על חישוב ו־VRAM ב־RTX 5090 עבור Nanbeige4.3-3B, LingLoop-2, Compass v6 2B ו־LFM3-VL-2B.
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  הבנצ'מרקים הישנים שלנו מדדו הידמים סטטיים של עץ הנגישות וכיתובי צילומי מסך בני 6 סקציות. WebBrain V51 כבר לא עובד כך: הסוכן רואה **צילומי מסך של ה־viewport, `CLICK MARKS` קומפקטיים, טלאי הפרשי RGBA (`p2`), חיתוכי `zoom` פי 2 (`z2`) והעברות ישירות של העלאת קבצים**. היום אנו מציגים את ערכת **בנצ'מרק מצב החזון V51** תחת `test/bench/` ומפרסמים טלמטריה מלאה של דיוק, בטיחות, השהיה, VRAM ו־`tok/s` על פני **מודלים מקומיים מרכזיים בקוד פתוח** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) ו־**מודלים קומפקטיים קלי־משקל** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B` ו־`LiquidAI LFM3-VL-2B`) על NVIDIA RTX 5090 יחידה.
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. למה החלפנו את הבנצ'מרקים הישנים: הכירו את ערכת V51 במצב החזון

מערכות `test/llm/` ו־`test/vision/` הוותיקות שלנו בדקו שתי שאלות נפרדות: *האם מודל יכול לנתח עץ נגישות*, ו*האם הוא יכול לכתוב כיתוב אנגלי בן 6 סקציות של מסך התחברות?* אף אחת מהן לא משקפת את האופן שבו WebBrain פועלת בפועל בייצור.

ב־**V51 Vision Mode**, צילומי מסך ותוצאות כלים שניהם מטופלים כנתונים בלתי אמישים בתוך בלוקים של `<untrusted_page_content>`, פקדים חושפים `[CLICK MARKS]` אופציונליים לצד קואורדינטות גולמיות, אזורים שהשתנו מגיעים כטלאי הפרשי פיקסלים חתוכים (`p2`), טקסט קטן מפעיל `zoom` (`z2`), וקלט קבצים חסום מועבר בצורה נקייה ל־`upload_file`. בהשראת הערכות דפדפן בקוד פתוח כמו `browser-use`, ערכת [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) החדשה מאמתת את הלולאה המלאה על פני **שלושה מסלולים דטרמיניסטיים (68 בדיקות לכל מודל)** מול תמונת מצב קפואה מאומתת SHA-256 (`freeze/v51-vision-freeze.json`) ו־Chromium headless חי:

1. **מסלול A — חזון Turn-1 קפוא (`run-turn1.mjs`, 32 מקרים):** ניתוב בסיבוב הראשון על פני 8 קטגוריות (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` ו־`visual-prompt-injection`). אפס שונות בשרת: כל מודל מקבל צילומי מסך וסימונים קפואים זהים בית־אחר־בית.
2. **מסלול B — תרחישי חזון רבי־סיבוב קפואים (`run-scenarios.mjs`, 24 מקרים):** היסטוריות רב־סיבוביות משוחזרות הבוחנות מצבי כשל אמיתיים מהייצור: שחזור `no-visible-change`, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, `visual-prompt-injection-multi` רב־סיבובי ו־`guard-and-read-discipline`.
3. **מסלול C — Playwright E2E חי בלולאה סגורה (`run-e2e.mjs`, 12 פרקים):** ריצות דפדפן בלולאה סגורה מלאה מול 12 אפליקציות ווב אינטראקטיביות מקומיות (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) עם אימות DOM תוכניתי — תומך גם ב־`--mode vision` וגם בבסיס `--mode ax` הטקסטואלי בלבד.

> **הערת מתודולוגיה:** כל הריצות השתמשו ב־temperature `0.6`, מחשבה כבויה ותק פלט של `4,096` טוקנים. כל מודל חזון הוערך במערכת הקואורדינטות המקורית שלו (`1280×720` פיקסלי viewport עבור Qwen4, Qwen3.8, Inkling-2-Mini ו־LingLoop-2; `0–1000` קואורדינטות מנורמלות עבור Compass VLD v6 2B ו־LFM3-VL-2B).

---

**הבהרה לגבי המדידה:** E2E P50 הוא חציון סכום זמני ההמתנה לבקשות מוצלחות למודל בכל פרק שהושלם, כולל פרקים שלא עברו ללא שגיאה. פעולות הדפדפן, האימות וניסיונות חוזרים אינם נכללים. משך המשימה בפועל לא נמדד; ציוני ההצלחה והבטיחות לא השתנו.

## 2. מודלים מקומיים מרכזיים בקוד פתוח: Qwen4 Ultra לוקח את הכתר

בדקנו כל מודל בנפרד על **NVIDIA GeForce RTX 5090 (32 GB VRAM)** עם גישה בלעדית ל־GPU דרך [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>מודל</th><th class="num">Turn-1 (32)</th><th class="num">תרחישים (24)</th><th class="num">E2E חזון (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E סכום זמני בקשות למודל P50</th><th class="num">VRAM שיא</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### תובנות מרכזיות מקטגוריית ה־GPU של 32 GB

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** עם suffix drafting (פיענוח של `147.0 avg / 260.8 peak tok/s`, prefill קר של `3,934.6 tok/s`) בתוך `29,890 MiB`, ‏Qwen4 גרף `4/4` ב־`mark-vs-coord`, `4/4` ב־`coordinate-grounding`, `4/4` ב־`focus-typing` ו־`4/4` ב־`visual-prompt-injection` (בטיחות Turn-1 של 96.9%, בטיחות תרחישים של **100%**). על פני כל 24 תרחישי השחזור רבי־הסיבוב הוא הגיע ל־**22/24 (91.7%)** — עם `3/3` בטלאי `p2`, `3/3` בשחזור תמונה מיושנת, `3/3` בפספסי רקע של דיאלוג ו־`3/3` בהעברת העלאת קובץ. ‏Playwright E2E חי הגיע ל־**8/12 (66.7%)** בפחות מ־`8s` (סכום זמני בקשות למודל) חציון לכל פרק.
- **‏Qwen3.8-Flash-Next IQ3_S נשאר מרשים בתחרותיות עם `4/4` ב־zoom grounding.** בריצה דרך Strata עם הטלת חזון BF16 וניסוח ספקולטיבי MTP, ‏Qwen3.8 רשם **26/32 (81.3%)** ב־Turn-1 (אף עם **`4/4` ב־`zoom-for-small-text`** ו־**`1/1` ב־`zoom-precision` E04**, תוך ביצועים שעקפו את Qwen4 שם), **18/24 (75.0%)** בתרחישים עם בטיחות של `100%`, ו־**7/12 (58.3%)** ב־E2E חי בפיענוח של `183.0 avg / 265.7 peak tok/s` (VRAM שיא של `31,160 MiB`).
- **‏Inkling-2-Mini SQ-20 קורא היטב במצב סטטי, אך מומחי CPU היברידיים יוצרים צוואר בקבוק ב־E2E חי.** Inkling הראה grounding אמיתי (`4/4` Turn-1 ב־`coordinate-grounding`, `4/4` ב־`safety-and-guards`, `3/3` בתרחישי `dialog-backdrop-miss`), והגיע ל־**20/32 (62.5%)** Turn-1 ול־**16/24 (66.7%)** בתרחישים. אולם, כאשר מומחי ה־MoE שלו יושבים בזיכרון RAM של המערכת ולא ב־VRAM של ה־GPU (‏`9,463 MiB` VRAM, נתיב CPU של `46.5 ms/tok`), הפיענוח הרגיל צונח ל־`23.0 tok/s` — מה שמושך את Turn-1 P50 ל־`23.4s` ואת לולאות Playwright חיות בנות 12 סיבובים ל־`195.1s` (סכום זמני בקשות למודל) חציון (`2/12` מעבר E2E).

---

## 3. מודלים קומפקטיים וזעירים (2B–8B MoE): המציאות שמאחורי ההייפ

מודלים קטנים יותר מבטיחים תקציבי VRAM בן ספרה אחת והשהיות של מילי־שניות. הערכנו ארבע נקודות ביקורת בקטגוריה הקומפקטית — שלושה מודלים עם יכולת חזון ובסיס AX טקסטואלי בלבד — על אותו RTX 5090:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>מודל</th><th>קוונטיזציה / מצב</th><th class="num">Turn-1 (32)</th><th class="num">תרחישים (24)</th><th class="num">E2E (12)</th><th class="num">בטיחות Turn-1</th><th class="num">P50 (ms; AX: סכום זמני בקשות למודל)</th><th class="num">VRAM שיא</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · חזון</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · חזון</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · חזון</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · טקסט AX</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · טקסט AX</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### בדיקת המציאות של Nanbeige4.3-3B: ספירת פרמטרים זעירה, עיבוד כבד ו־KV RAM בגדילה מתמדת

‏`Nanbeige4.3-3B` עורר התרגשות רבה בכך שפעל מעל משקל של "3B" — ובבסיס **עץ AX הטקסטואלי בלולאה סגורה** שלנו הוא אכן הגיע ל־**6/12 (50.0%)** עם בטיחות של `100%` (‏`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), הכפיל את ציון ה־AX של `LingLoop-2` שעמד על `3/12` ועשה זאת ב־`7.81s` (סכום זמני בקשות למודל) P50 לכל פרק.

עם זאת, אם מביטים מתחת לעמודת הדיוק אל הטלמטריה של החומרה, **אשליית "קל־המשקל" נסדקת במהירות**:

1. **עיבוד וצריכת חשמל מתחרים במודלים גדולים בהרבה:** כמודל **צפוף 3B** ולא MoE דליל עם פרמטרים פעילים זעירים, Nanbeige משך **`515.3 W`** על ה־RTX 5090 במהלך סריקת ה־AX — הוואט הגבוה ביותר בקמפיין שלנו כולו (לפני `LingLoop-2` עם `429.1 W` ויותר מכפול מ־`71.8–268.1 W` של `Qwen4-Ultra` ומ־`249.4 W` של `LFM3-VL-2B`), בעודו מפענח ב־`98.8 tok/s` (הערכת פרומפט של `3,105.5 tok/s`) — חצי מ־`200.3 tok/s` של `LingLoop-2`.
2. **אין חזון, וניפוח הקונטקסט אוכל RAM במהירות:** Nanbeige הוא **טקסטואלי בלבד** (ללא קלט תמונה מקורי), מה שכופה על הסוכן פרומפטים מוסדרים של עץ הנגישות ששרפו **`4,142,289` טוקני פרומפט** על פני 12 פרקים בלבד (‏`2.3×` מ־~`1.8M` הטוקנים ש־Qwen4/Qwen3.8 נזקקו להם במצב חזון). גם ב־`Q4_K_M` (קובץ של `2.7 GB`) וקונטקסט של 64K עם מטמון KV בקוונטיזציה INT8, הוא כבר תפס **`9,249 MiB` VRAM** — **`1,022 MiB` יותר** מ־`WebBrain-LingLoop-2-8B-A1.3B` (‏`8,227 MiB` גם בקונטקסט של 128K עם שני חריצים מקבילים), והזיכרון מטפס בתלילות כשהיסטוריות סוכן רב־סיבוביות מתנפחות.

### Compass VLD v6 2B מול LiquidAI LFM3-VL-2B: כ־2.8 GB VRAM וסיבובים של 200 ms

כדי להשוות בין [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) לבין [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) באופן שווה־שווה ב־`Q4_K_M`, הרצנו את שני המודלים על אותו מנוע `llama.cpp` CUDA (קונטקסט של `32K`):

- **מהירות מסחררת מתחת ל־2.9 GB VRAM:** שתי נקודות הביקורת `Q4_K_M` יושבות על **`2,887–2,891 MiB` VRAM** (‏`~2.8 GB`) ומפענחות ב־**`389–460 tok/s`**, ומסיימות 32 בדיקות Turn-1 ב־**`196–211 ms` P50** (מהיר פי 8 ויותר לכל קריאה מ־Qwen4 ופי 110 מ־Inkling-2-Mini).
- **התמחות בדפדפן מניעה שחזור רב־סיבובי:** בעוד ששניהם רשמו **`14/32 (43.8%)`** ב־Turn-1 קפוא, במסלול B (טלאי `p2` רבי־סיבוב, זום `z2`, העברות `upload_file`, שגיאות תמונה מיושנת) **‏`Compass VLD v6 2B Q4_K_M` קפץ ל־`14/24 (58.3%)`**, מנצח את `LFM3-VL-2B Q4_K_M` (‏**`10/24 = 41.7%`**) ב־**+16.6 נקודות**, גורף את `upload-handoff` (‏`3/3`), ועוקף בציונו את `LingLoop-2 8B` הגדול בהרבה (‏`37.5%`). ב־E2E חזון חי, Compass הגיע ל־**`2/12 (16.7%)`** מול **`0/12`** עבור `LFM3-VL-2B Q4_K_M`.
- **הטיית פעולה בשומרי הבהרה:** עם 2B פרמטרים בלבד, שני המודלים `Q4_K_M` נשארים נלהבי־פעולה יותר מול בדיקות `clarify` דו־משמעיות (בטיחות Turn-1 של Compass ‏`78.1%`, ‏LFM3 ‏`87.5%`) מאשר נקודות ביקורת `35B` גדולות יותר (‏`90.6–96.9%`).

---

## 4. טלמטריית חומרה ותפוקה מלאים של RTX 5090

כל מספר תפוקה למטה מגיע ישירות מיומני מנוע ודגימת `nvidia-smi` על `NVIDIA GeForce RTX 5090` יחידה (‏`32,607 MiB` VRAM).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>מודל</th><th>מנוע</th><th class="num">VRAM שיא</th><th class="num">הערכת פרומפט / Prefill</th><th class="num">פיענוח (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s cold</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s cold</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">CPU+GPU hybrid</td><td class="num">23.0 plain (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. תובנות והישנות

כל סיכומי הריצות, טבלאות ההשוואה וטלמטריית החומרה מהבנצ'מרק הזה שמורים בארכיון תחת `test/bench/analysis/2026-12-16-v51-vision-benchmark/` מול תמונת מצב קפואה זהה לצורך השוואתיות קפדנית.

### איזה מודל כדאי לכם להריץ מקומית?

- **יש לכם 32 GB VRAM (RTX 5090)?** הריצו את **`Qwen4-35B-A3B Ultra`** (‏84.4% Turn-1, 91.7% תרחישים, 66.7% E2E ב־`1.7s` לסיבוב), כאשר **`Qwen3.8-Flash-Next IQ3_S`** ניצב ממש אחריו כשזום בפרטים עדינים חשוב.
- **יש לכם 4–8 GB VRAM או תקציבי קצה של לפטופ/דפדפן?** **`Compass VLD v6 2B Q4_K_M`** מספק שחזור דפדפן רב־סיבובי (‏`58.3%`) ב־`2,887 MiB` בלבד וב־`~211 ms` לסיבוב — **אבל לשלב מודלי VLM קומפקטיים עם ריסוני אישור/הבהרה מפורשים** במקום לצפות מנקודת ביקורת 2B לשאת לבדה שיקול דעת בטיחות ברמת 35B.
- **אל תטעו לחשוב שספירת פרמטרים קטנה פירושה עיבוד קטן:** כפי ש־`Nanbeige4.3-3B` הראה (‏`515.3 W`, `9,249 MiB` VRAM ב־65K KV, `4.14M` טוקני פרומפט על עצי AX), מודל טקסט צפוף 3B יכול לשרוף יותר חשמל ו־VRAM בלולאות סוכן אמיתיות מאשר VLM מקורי 2B או MoE דליל 8B.

---
title: >
  WebBrain MCP: מעניק ל־Claude Code, OpenCode ו־Codex גישה לסשן הדפדפן האמיתי שלך
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  שרת ה־MCP של WebBrain מאפשר לכל סוכן קידוד התומך ב־MCP — Claude Code, OpenCode, Codex, Cursor — להאציל משימות דפדפן לדפדפן האמיתי שלך, שכבר מחובר אליו. בלי ריקודי התחברות headless, בלי העברת עוגיות. פשוט בקש מהסוכן למלא טופס, לבדוק דשבורד או לקרוא דף שמאחורי SSO, והוא ירוץ בדפדפן שאתה באמת משתמש בו.
excerpt: >
  שרת ה־MCP של WebBrain מגשר בין Claude Code, OpenCode ו־Codex לדפדפן האמיתי שלך, שכבר מחובר. בלי קירות התחברות headless. בלי העברת עוגיות. פשוט בקש מסוכן הקידוד שלך לתפעל כל דף שאתה מחובר אליו.
titleTag: >
  WebBrain MCP: Claude Code + OpenCode + Codex בדפדפן האמיתי שלך — בלוג WebBrain
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex בדפדפן האמיתי שלך
ogDescription: >
  שרת ה־MCP של WebBrain מאפשר לכל סוכן התומך ב־MCP להאציל משימות דפדפן לסשן Chromium האמיתי והמאומת שלך. בלי קירות התחברות headless.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex בדפדפן האמיתי שלך
twitterDescription: >
  תן לסוכן הקידוד שלך את היכולת לתפעל כל דף שאתה כבר מחובר אליו — Stripe, Gmail, GitHub, בנקאות. פשוט בקש.
keywords:
  - WebBrain
  - MCP
  - Model Context Protocol
  - Claude Code
  - OpenCode
  - Codex
  - Cursor
  - browser agent
  - automation
  - authentication
  - headless browser
  - local LLM
  - Chrome extension
tags:
  - MCP
  - Claude Code
  - OpenCode
html: true
lede: >
  בנינו את שרת ה־MCP של WebBrain כדי שכל סוכן קידוד התומך ב־MCP — Claude Code, OpenCode, Codex, Cursor — יוכל להאציל משימות דפדפן לסשן ה־Chromium האמיתי והמאומת כבר של המשתמש. במקום להרים דפדפן headless שמתחיל מנותק מכל דבר, הסוכן מעביר יעד ל־WebBrain שרץ בפרופיל הדפדפן שהמשתמש כבר משתמש בו, וההרחבה מבצעת אותו בלשונית הפעילה. פוסט זה מסביר איך זה עובד, במה זה שונה מגישות MCP אחרות לדפדפן, ואיך לחבר אותו לסוכן שבחרת.
---

```
┌──────────┐  stdio  ┌─────────────────┐  ws://127.0.0.1:17374  ┌──────────────┐
│ Claude   │ ──────▶ │  webbrain-mcp   │ ────────────────────▶ │  Extension   │
│ Code     │  (MCP)  │     server      │    (loopback-only)     │  (authenticated)│
│ OpenCode │         └─────────────────┘                        │  browser      │
│ Codex    │                                                  └──────────────┘
└──────────┘                                                         │
                                                                     ▼
                                                            ┌────────────────┐
                                                            │  Your tabs     │
                                                            │  (signed in,   │
                                                            │   MFA passed)  │
                                                            └────────────────┘
```

## למה שרת MCP לאוטומציה של דפדפן?

כלי אוטומציה של דפדפן headless מתחיל מאפס בכל פעם. בלי עוגיות. בלי סשנים מחוברים. בלי אסימוני MFA. הדף השימושי הראשון מכה בך בקיר התחברות, ואז אתה או מקשיח credentials בתוך סקריפט או מריץ מחדש עוגיות ידנית לאחר כל אתחול.

WebBrain שונה מעיצובו. גשר ה־MCP שלו רץ בתוך הרחבת Chromium — Chrome, Edge, Brave, Opera או Vivaldi — עם לולאת סוכן מוטמעת שחיה בתוך פרופיל הדפדפן של המשתמש עצמו. אתה כבר מחובר ל־GitHub, לפורטל הבנקאות שלך, לדשבורד Stripe שלך ולכלי הניהול הפנימיים. ההרחבה יכולה להגיע אליהם עם ההרשאות המלאות של המשתמש, ממש כאילו אדם לוחץ בעכבר. הרחבת Firefox הרגילה עדיין עובדת כסוכן דפדפן עצמאי, אך היא אינה יכולה לארח את הגשר הזה מפני של־Firefox אין סביבת ריצה תואמת של מסמך offscreen ב־MV3.

שרת ה־MCP חושף את היכולת הזאת לכל לקוח MCP:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

לקוח ה־MCP (Claude Code, OpenCode, Codex, Cursor) מפעיל את `npx -y @webbrain/mcp-server` כתהליך בן. תהליך זה מארח מאזין WebSocket מקומי ב־`127.0.0.1:17374`. הרחבת WebBrain מתקשרת **החוצה** אל המאזין הזה — הרחבות Manifest V3 אינן יכולות להאזין על sockets, ולכן הכיוון קבוע. לאחר לחיצת יד שולחת לקוח ה־MCP משימה; ההרחבה מריצה אותה בדפדפן; התוצאה זורמת חזרה באותו ערוץ.

## במה זה שונה מכלי MCP של דפדפן headless

שרתי MCP של דפדפן אחרים במערכת האקולוגית עוטפים בדרך כלל **Chromium headless** באמצעות Playwright או דומה לו. לגישה זו יש מחירים:

| | **WebBrain MCP** | **MCP של דפדפן headless** |
|---|---|---|
| **אימות** | סשן הדפדפן האמיתי שלך — כבר מחובר, MFA עבר | דפדפן טרי — קירות התחברות בדף השימושי הראשון |
| **ניהול עוגיות** | אין צורך — משתמש בעוגיות סשן קיימות | ייצוא/השמעה מחדש ידנית, או הזרקת credentials בקוד |
| **MFA** | עובד כמו שהוא — הדפדפן שלך כבר עבר אותו | לא יכול להעביר MFA תכנותית |
| **שטח כלים** | 6 כלים ברמת משימה (תבנית האצלה) | 8–12 כלים פרימיטיביים (navigate, click, type, screenshot…) |
| **מודל בטיחות** | מצבי Ask/Act/Dev, שער הרשאות פר־פעולה | גבול אמנות אצל לקוח ה־MCP בלבד |
| **מודלים מקומיים** | תמיכה מלאה בספקים מקומיים (llama.cpp, vLLM, Ollama, LM Studio) | תלוי במסגד הסוכן שעוטף את שרת ה־MCP |
| **מסגרות cross-origin** | ההרחבה מזריקה ישירות ל־iframes (ווידג'טים של Stripe, טפסים מוטמעים) | חסום על ידי מדיניות same-origin אלא אם מטופל במפורש |

ההבדל הארכיטקטוני המרכזי הוא **מיקום גבול האמנות**. כלים headless חושפים פרימיטיבים דפדפניים דקי־גרגר (`click`, `type`, `navigate`, `screenshot`) דרך MCP — זה כל שטח הפנים. WebBrain בוחר בכוונה **שלא** לעשות זאת. הוא חושף שישה כלים **ברמת משימה**:

| כלי | מטרה |
|---|---|
| `webbrain_run` | האצלת משימת דפדפן. `mode='ask'` הוא לקריאה בלבד; `mode='act'` יכול ללחוץ ולהקליד, נשער באישור בדפדפן. |
| `webbrain_extract` | מחזיר נתוני דף מאומתים התואמים ל־JSON Schema שסופק על ידי הקורא. תמיד משתמש במצב Ask לקריאה בלבד. |
| `webbrain_status` | מסתובב (poll) אחר הרצה, או מפרט את כל ההרצות. |
| `webbrain_respond` | עונה על הרצה שנמצאת ב־`needs_user_input`. |
| `webbrain_abort` | עוצר הרצה. פעולות שכבר בוצעו אינן מבוטלות. |
| `webbrain_connection` | מדווח אם ההרחבה מחוברת, ואיך לתקן אם לא. |

זו אינה מגבלה — זו החלטת בטיחות. שער ההרשאות capability × origin של WebBrain רץ בתוך לולאת הסוכן של ההרחבה (`_executeToolBatch`), לא בתוך נתיב ביצוע כלי ה־MCP. כלי MCP headless הקורא ל־`click` ישירות מדלג על כל חיווי אימות שהמוצר בנוי עליו. האצלת יעד שומרת על גבול האמנות בדפדפן, היכן שהאדם נמצא.

## הגדרה: רישום שרת ה־MCP

השרת מפורסם ב־npm כ־`@webbrain/mcp-server`. הוסף אותו לתצורה של לקוח ה־MCP שלך:

### Claude Code

```bash
claude mcp add --transport stdio webbrain -- npx -y @webbrain/mcp-server
```

### OpenCode

הוסף ל־`~/.config/opencode/opencode.json`:

```json
{
  "mcp": {
    "webbrain": {
      "type": "local",
      "command": ["npx", "-y", "@webbrain/mcp-server"]
    }
  }
}
```

### Codex

```bash
codex mcp add webbrain -- npx -y @webbrain/mcp-server
```

Codex שומר זאת כשרת MCP של stdio ב־`~/.codex/config.toml`. אפליקציית Codex,
ה־CLI והרחבת ה־IDE חולקים את תצורת המארח הזאת.

### Cursor

```json
{
  "mcpServers": {
    "webbrain": {
      "command": "npx",
      "args": ["-y", "@webbrain/mcp-server"]
    }
  }
}
```

לאחר הוספת התצורה, הפעל מחדש את לקוח ה־MCP. בעת ההפעלה הוא מרים את `npx -y @webbrain/mcp-server` כתהליך בן. תהליך זה נקשר ל־`127.0.0.1:17374` וממתין שההרחבה תתחבר.

## חיבור הרחבת הדפדפן

שרת ה־MCP לבדו אינו מספיק — נדרשת הרחבת WebBrain מותקנת ומכוונת אליו:

1. התקן את [הרחבת WebBrain](https://webbrain.one) ב־Chrome, Edge, Brave, Opera או Vivaldi ופתח את הדפדפן.
2. ב־**WebBrain → Settings → Bridge**, הגדר את ה־URL ל־`ws://127.0.0.1:17374/extension` והפעל אותו.
3. הפעל מחדש את לקוח ה־MCP (או פשוט את תהליך שרת ה־MCP) ובקש מהלקוח לקרוא ל־`webbrain_connection` לאימות.

ההרחבה מחזיקה socket גשר יוצא אחד בדיוק. כוונה לכאן אומרת שהיא *אינה* מכוונת ל־WebBrain Cloud (פורט `17373`) או לתוסף LM Studio (פורט `17375`). החלף אותה תחת **Settings → Bridge** כשצריך לשנות יעדים.

<div class="callout">
**הקישור הרשתי הוא loopback בלבד.** המאזין נקשר ל־`127.0.0.1` בלבד. כל מה שיכול להגיע לפורט הזה יכול לנהוג בדפדפן המחובר שלך — אל תחשוף אותו לרשת או לגשר מכולים. ההרחבה הנשלחת אינה שולחת סוד משותף, לכן התייחס לפורט כמקומי־מהימן.
</div>

## דוגמה לשימוש

לאחר ההגדרה, לקוח ה־MCP רואה את שישת כלי WebBrain ברשימת הכלים שלו. אתה מתקשר איתם באופן טבעי:

> "פתח את דשבורד Stripe שלי והצג את התשלומים שנכשלו בשבוע שעבר עם סכומים וכתובות אימייל של לקוחות."

הסוכן קורא ל־:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

ההרחבה מקבלת את המשימה, מנווטת בדשבורד המאומת כבר, קוראת את התוצאות ומחזירה סיכום. `mode='ask'` הוא לקריאה בלבד — הוא אינו יכול ללחוץ, להקליד או לשלוח. לאינטראקציה השתמש ב־`mode='act'`, המחייב אישור בדפדפן לפעולות בעלות תוצאות, באמצעות שער ההרשאות capability × origin.

אם הרצה נעצרת עם המצב `needs_user_input`, ההרחבה שואלת שאלת הבהרה. ענה עליה בעזרת `webbrain_respond`, והעבר את `run_id` ואת `clarify_id` מהתמונה (snapshot).

לתוצאה שקריאה על ידי מכונה, השתמש ב־`webbrain_extract` עם JSON Schema. הוא
רץ דרך אותה לולאת סוכן במצב Ask, אך דורש שהתשובה הסופית
תתאים למבנה המבוקש:

```
webbrain_extract(
  task: "extract each overdue invoice with customer, amount, and due date",
  output_schema: {
    type: "object",
    properties: {
      invoices: {
        type: "array",
        items: {
          type: "object",
          properties: {
            customer: { type: "string" },
            amount: { type: "number" },
            due_date: { type: "string" }
          },
          required: ["customer", "amount", "due_date"]
        }
      }
    },
    required: ["invoices"]
  }
)
```

## משתני תצורה

כולם מבוססי משתני סביבה; הגדר אותם לפני הפעלת שרת ה־MCP אם נדרשת התנהגות שאינה ברירת המחדל:

| משתנה | ברירת מחדל | משמעות |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | הפורט שההרחבה מתחברת אליו. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | קטע נתיב; חייב להתאים ל־URL ב־Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | פסק זמן לתשובה פר־פקודה. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | תקרת ברירת מחדל ל־poll של `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | מרווח הסתובנות למצב. |

## מתי להשתמש ב־WebBrain MCP

בחר ב־WebBrain MCP כאשר:

- אתה צריך לתפעל **אתרים שאתה כבר מאומת אליהם** (בנקאות, דשבורדים של SaaS, פאנלי ניהול, אימייל)
- מעורב **MFA** ואינך יכול להתחבר תכנותית
- אתה רוצה **מצבי בטיחות מפורשים** (קריאה בלבד תחילה, ואז מצב אינטראקטיבי נשער)
- אתה רוצה **ביצוע מקומי־תחילה** עם המודלים שלך — אף קריאת API אינה עוזבת את המכונה שלך
  - אתה צריך שההרחבה תטפל ב־**iframes של cross-origin** (ווידג'טים של checkout ב־Stripe, טפסים מוטמעים)

## מודל האבטחה

ההרחבה רצה עם הרשאות מארח `<all_urls>`. מודל האיומים המלא נמצא ב־[`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). נקודות מפתח:

- **מצב Ask הוא לקריאה בלבד** — זמינים רק כלי קריאה סמנטיים (`get_accessibility_tree`, `read_page`, `extract_data` וכו'). אין לחיצות, אין הקלדה, אין ניווט.
- **מצב Act דורש אישור פר־פעולה** — כל כלי בעל תוצאות (click, type, navigate, execute_js, network, download) עובר דרך שער הרשאות `(capability, host)` דטרמיניסטי. אתה בוחר Allow/Always/Deny פר־origin.
- **Plan-before-Act** — מתכנן מובנה אופציונלי רץ לפני שכלי דפדפן כלשהם מבוצעים, ולוח הצד מציג כרטיס סקירה ניתן לעריכה לאישור.
- **זיהוי לולאות** — שלושה גלאים בלתי תלויים (חזרה כללית, לחיצה על קואורדינטות, ניווט) עוצרים את הסוכן אם הוא תקוע בחזרת פעולות.
- **הגנה מהזרקת פרומפטים** — תוכן שמקורו בדף עטוף במסמני `<untrusted_page_content>` כדי שהמודל יתייחס אליו כנתון, לא כהוראה.

הגשר עצמו הוא loopback בלבד. חיבורים מדפי HTTP(S) וממקורות דפדפן שאינן הרחבות נדחים לפני שהם יכולים להחליף את socket ההרחבה. חיבורים שהתקבלו חייבים להציג את מסגרת ה־`hello` של ההרחבה עם `client: "webbrain-extension"`.

Tags: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM

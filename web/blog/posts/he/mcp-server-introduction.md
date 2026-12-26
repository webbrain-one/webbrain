---
title: >
  WebBrain MCP: מעניק ל־Claude Code, ל־OpenCode ול־Codex גישה לסשן הדפדפן האמיתי שלך
slug: mcp-server-introduction
sortOrder: 90
date: 2026-08-08
readTime: 11 min read
description: >
  שרת ה־MCP של WebBrain מאפשר לכל סוכן קידוד התומך ב־MCP — Claude Code, OpenCode, Codex, Cursor — להאציל משימות דפדפן לדפדפן האמיתי שלך, שכבר מאומת. אין התחכמויות של התחברות ללא ממשק, אין העברות עוגיות. פשוט בקש מהסוכן למלא טופס, לבדוק דשבורד או לקרוא דף שמאחורי SSO, והוא ירוץ בדפדפן שבו אתה באמת משתמש.
excerpt: >
  שרת ה־MCP של WebBrain מחבר בין Claude Code, OpenCode ו־Codex לדפדפן האמיתי שלך, שכבר מחובר אליו. אין חומות התחברות ללא ממשק. אין העברות עוגיות. פשוט בקש מסוכן הקידוד שלך לקיים אינטראקציה עם כל דף שאליו אתה מחובר.
titleTag: >
  WebBrain MCP: מעניק ל־Claude Code, ל־OpenCode ול־Codex גישה לסשן הדפדפן האמיתי שלך - בלוג WebBrain
ogTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex בדפדפן האמיתי שלך
ogDescription: >
  שרת ה־MCP של WebBrain מאפשר לכל סוכן התומך ב־MCP להאציל משימות דפדפן לסשן Chromium אמיתי ומאומת. אין חומות התחברות ללא ממשק.
twitterTitle: >
  WebBrain MCP: Claude Code, OpenCode, Codex בדפדפן האמיתי שלך
twitterDescription: >
  תן לסוכן הקידוד שלך את היכולת לפעול בכל דף שאליו כבר מחובר — Stripe, Gmail, GitHub, בנקאות. פשוט בקש.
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
  בנינו את שרת ה־MCP של WebBrain כדי שכל סוכן קידוד התומך ב־MCP — Claude Code, OpenCode, Codex, Cursor — יוכל להאציל משימות דפדפן לסשן ה־Chromium האמיתי והמאומת כבר של המשתמש. במקום להרים דפדפן ללא ממשק שמתחבר מנותק מכל דבר, מוסף הסוכן יעד ל־WebBrain שפועל בפרופיל הדפדפן שבו המשתמש כבר משתמש, וההרחבה מבצעת אותו בכרטיסייה הפעילה. פוסט זה מסביר כיצד זה עובד, במה זה שונה מגישות אחרות של MCP לדפדפן, וכיצד לחבר אותו לסוכן שבו בחרת.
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

כלי אוטומציה של דפדפן ללא ממשק מתחיל מאפס בכל פעם. אין עוגיות. אין סשנים מחוברים. אין אסימוני MFA. הדף הראשון שיש בו תועלת פוגע בך בחומת התחברות, ואתה או מקשיח אישורים בתסריט, או משחזר עוגיות ידנית לאחר כל הפעלה מחדש.

WebBrain שונה בתכנונו. גשר ה־MCP שלו פועל בתוך הרחבת Chromium — Chrome, Edge, Brave, Opera או Vivaldi — עם לולאת סוכן מוטבעת שחיה בפרופיל הדפדפן של המשתמש עצמו. אתה כבר מחובר ל־GitHub, לפורטל הבנקאות שלך, לדשבורד Stripe שלך ולכלי הניהול הפנימיים שלך. ההרחבה יכולה להגיע אליהם עם ההרשאות המלאות של המשתמש, ממש כאילו אדם לוחץ. הרחבת Firefox הרגילה עדיין עובדת כסוכן דפדפן עצמאי, אך היא אינה יכולה לארח את הגשר הזה משום של־Firefox אין סביבת ריצה תואמת של מסמך שמחוץ למסך ב־MV3.

שרת ה־MCP חושף יכולת זו לכל לקוח MCP:

```
Claude Code ──stdio──▶ webbrain-mcp ──ws://127.0.0.1:17374──▶ WebBrain extension ──▶ your tabs
```

לקוח ה־MCP (Claude Code, OpenCode, Codex, Cursor) מפעיל את `npx -y @webbrain/mcp-server` כתהליך בן. תהליך זה מארח מאזין WebSocket מקומי בכתובת `127.0.0.1:17374`. הרחבת WebBrain מתקשרת **החוצה** אל המאזין הזה — הרחבות Manifest V3 אינן יכולות להאזין על sockets, ולכן הכיוון קבוע. לאחר לחיצת יד שולח לקוח ה־MCP משימה; ההרחבה מריצה אותה בדפדפן; והתוצאה זורמת חזרה באותו ערוץ.

## במה זה שונה מכלי MCP של דפדפן ללא ממשק

שרתי MCP של דפדפנים אחרים באקוסיסטמה עוטפים בדרך כלל **Chromium ללא ממשק** באמצעות Playwright או כלי דומה. לגישה זו יש יתרונות וחסרונות:

| | **WebBrain MCP** | **MCP של דפדפן ללא ממשק** |
|---|---|---|
| **אימות** | סשן הדפדפן האמיתי שלך — כבר מחובר, עבר MFA | דפדפן טרי — חומות התחברות כבר בדף הראשון עם תועלת |
| **ניהול עוגיות** | לא נדרש — משתמש בעוגיות סשן קיימות | ייצוא/שחזור ידני, או הזרקת אישורים בקוד |
| **MFA** | עובד כמו שהוא — הדפדפן שלך כבר עבר אותו | לא יכול לעבור MFA תוכניתית |
| **ממשק כלים** | 6 כלים ברמת משימה (דפוס האצלה) | 8–12 כלים פרימיטיביים (navigate, click, type, screenshot…) |
| **מודל בטיחות** | מצבי Ask/Act/Dev, שער הרשאות לכל פעולה | גבול אמנות בלקוח ה־MCP בלבד |
| **מודלים מקומיים** | תמיכה מלאה בספקים מקומיים (llama.cpp, vLLM, Ollama, LM Studio) | תלוי במסגת הסוכן שעוטפת את שרת ה־MCP |
| **מסגרות בין־מקור** | ההרחבה מזריקה ישירות ל־iframes (יישומוני Stripe, טפסים מוטמעים) | חסום על ידי מדיניות מקור זהה אלא אם מטופל במפורש |

ההבדל הארכיטקטוני המרכזי הוא **מיקום גבול האמון**. כלים ללא ממשק חושפים פרימיטיבים עדינים של דפדפן (`click`, `type`, `navigate`, `screenshot`) דרך MCP — זה כל שטח הפנים. WebBrain **לא** עושה זאת בכוונה. במקום זאת הוא חושף שישה כלים **ברמת המשימה**:

| Tool | ייעוד |
|---|---|
| `webbrain_run` | מאציל משימת דפדפן. `mode='ask'` הוא לקריאה בלבד; `mode='act'` יכול ללחוץ ולהקליד, בכפוף לאישור בדפדפן. |
| `webbrain_extract` | מחזיר נתוני דף מאומתים התואמים JSON Schema שסופק על ידי הקורא. תמיד משתמש במצב Ask לקריאה בלבד. |
| `webbrain_status` | מסתובב אחר ריצה, או מציג את כל הריצות. |
| `webbrain_respond` | עונה לריצה שנמצאת ב־`needs_user_input`. |
| `webbrain_abort` | עוצר ריצה. פעולות שכבר בוצעו אינן מתבטלות. |
| `webbrain_connection` | מדווח אם ההרחבה מחוברת, וכיצד לתקן אם לא. |

זה אינו מגבלה — זו החלטת בטיחות. שער ההרשאות capability × origin של WebBrain פועל בתוך לולאת הסוכן של ההרחבה (`_executeToolBatch`), לא בתוך נתיב ביצוע הכלים של MCP. כלי MCP ללא ממשק הקורא ל־`click` ישירות מדלג על כל פקודת אישור שהמוצר בנוי עליה. האצלת יעד, לעומת זאת, שומרת על גבול האמון בדפדפן, היכן שהאדם נמצא.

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
ה־CLI והרחבת ה־IDE חולקות את תצורת המארח הזו.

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

לאחר הוספת התצורה, הפעל מחדש את לקוח ה־MCP. בעת ההפעלה הוא מריץ את `npx -y @webbrain/mcp-server` כתהליך בן. תהליך זה נקשר לכתובת `127.0.0.1:17374` וממתין שההרחבה תתחבר.

## חיבור הרחבת הדפדפן

שרת MCP לבדו אינו מספיק — נדרשת הרחבת WebBrain מותקנת ומכוונת אליו:

1. התקן את [הרחבת WebBrain](https://webbrain.one) ב־Chrome, Edge, Brave, Opera או Vivaldi ופתח את הדפדפן.
2. ב־**WebBrain → Settings → Bridge**, הגדר את הכתובת ל־`ws://127.0.0.1:17374/extension` והפעל אותה.
3. הפעל מחדש את לקוח ה־MCP שלך (או פשוט את תהליך שרת ה־MCP) ובקש מהלקוח לקרוא ל־`webbrain_connection` כדי לוודא.

ההרחבה מחזיקה socket גשר יוצא אחד בדיוק. כיוון שלה לכאן פירושו שהיא *לא* מכוונת ל־WebBrain Cloud (פורט `17373`) או לתוסף LM Studio (פורט `17375`). החלף אותה תחת **Settings → Bridge** כשתצטרך לשנות יעדים.

<div class="callout">
**הקשר לרשת הוא loopback בלבד.** המאזין נקשר ל־`127.0.0.1` בלבד. כל מה שיכול להגיע לפורט הזה יכול לנהוג בדפדפן המחובר שלך — אל תחשוף אותו לעולם לרשת או לגשר מכולים. ההרחבה המופצת אינה שולחת סוד משותף, לכן התייחס לפורט כאל מקומי ונתון לאמון.
</div>

## דוגמה לשימוש

לאחר ההגדרה, לקוח ה־MCP רואה את שישה כלי WebBrain ברשימת הכלים שלו. אתה פועל איתם באופן טבעי:

> "פתח את דשבורד Stripe שלי ורשום את התשלומים שנכשלו בשבוע שעבר עם סכומים וכתובות אימייל של לקוחות."

הסוכן קורא ל־:

```
webbrain_run(
  task: "open the Stripe dashboard and list last week's failed payments with amounts and customer emails",
  mode: "ask"
)
```

ההרחבה מקבלת את המשימה, מנווטת בדשבורד המאומת כבר, קוראת את התוצאות ומחזירה סיכום. `mode='ask'` הוא לקריאה בלבד — הוא אינו יכול ללחוץ, להקליד או לשלוח. לאינטראקציה, השתמש ב־`mode='act'`, המחייב אישור בדפדפן עבור פעולות בעלות תוצאות, באמצעות שער ההרשאות capability × origin.

אם ריצה נעצרת עם המצב `needs_user_input`, ההרחבה שואלת שאלת הבהרה. ענה עליה באמצעות `webbrain_respond`, תוך העברת ה־`run_id` וה־`clarify_id` מתוך התמונה.

לתוצאה שקריאה על ידי מכשיר, השתמש ב־`webbrain_extract` עם JSON Schema. היא רצה
דרך אותה לולאת סוכן במצב Ask, אך דורשת שהתשובה הסופית תתאים למבנה המבוקש:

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

כולם מבוססי סביבה; הגדר אותם לפני הפעלת שרת ה־MCP אם אתה זקוק להתנהגות שאינה ברירת המחדל:

| Variable | Default | משמעות |
|---|---|---|
| `WEBBRAIN_BRIDGE_PORT` | `17374` | הפורט שההרחבה מתחברת אליו. |
| `WEBBRAIN_BRIDGE_PATH` | `/extension` | קטע הנתיב; חייב להתאים לכתובת ב־Settings. |
| `WEBBRAIN_COMMAND_TIMEOUT_MS` | `30000` | פסק זמן לתשובה לכל פקודה. |
| `WEBBRAIN_RUN_TIMEOUT_MS` | `300000` | תקרת ברירת מחדל ל־polling של `webbrain_run`. |
| `WEBBRAIN_POLL_INTERVAL_MS` | `1000` | מרווח בדיקת מצב חוזרת. |

## מתי להשתמש ב־WebBrain MCP

בחר ב־WebBrain MCP כאשר:

- אתה צריך לפעול מול **אתרים שבהם כבר מאומת** (בנקאות, דשבורדים של SaaS, פאנלים לניהול, דואר אלקטרוני)
- מעורב **MFA** ואינך יכול להתחבר תוכניתית
- אתה רוצה **מצבי בטיחות מפורשים** (קריאה בלבד תחילה, ואחר כך מצב אינטראקטיבי בשער)
- אתה רוצה **ביצוע מקומי תחילה** עם המודלים שלך — אף קריאת API אינה יוצאת מהמכונה שלך
  - אתה צריך שההרחבה תטפל ב־**iframes בין־מקוריים** (יישומוני checkout של Stripe, טפסים מוטמעים)

## מודל האבטחה

ההרחבה פועלת עם הרשאות מארח של `<all_urls>`. מודל האיומים המלא נמצא ב־[`docs/security-model.md`](https://github.com/webbrain-one/webbrain/blob/main/docs/security-model.md). נקודות מרכזיות:

- **מצב Ask הוא לקריאה בלבד** — זמינים רק כלי קריאה סמנטיים (`get_accessibility_tree`, `read_page`, `extract_data` וכו'). אין לחיצות, אין הקלדה, אין ניווט.
- **מצב Act דורש אישור לכל פעולה** — כל כלי בעל תוצאות (click, type, navigate, execute_js, network, download) עובר שער הרשאות דטרמיניסטי של `(capability, host)`. אתה בוחר Allow/Always/Deny לכל מקור.
- **Plan-before-Act** — מתכנן מובנה רשות רץ לפני שכלי דפדפן כלשהו מבוצע, ולוח הצד מציג כרטיס סקירה הניתן לעריכה לאישור.
- **זיהוי לולאות** — שלושה גלאים בלתי תלויים (חזרה כללית, לחיצה בקואורדינטות, ניווט) עוצרים את הסוכן אם הוא תקוע בחזרת פעולות.
- **הגנה מזריקת prompt** — תוכן שמקורו בדף עטוף במסמני `<untrusted_page_content>` כך שהמודל מתייחס אליו כנתון, לא כהוראה.

הגשר עצמו הוא loopback בלבד. חיבורים מדפי HTTP(S) וממקורות דפדפן שאינם הרחבות נדחים לפני שהם יכולים להחליף את socket של ההרחבה. חיבורים שהתקבלו חייבים להציג את מסגרת ה־`hello` של ההרחבה עם `client: "webbrain-extension"`.

Tags: #MCP #ModelContextProtocol #ClaudeCode #OpenCode #Codex #Cursor #BrowserAgent #Automation #LocalLLM

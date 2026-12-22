---
title: >
  ל-WebBrain יש כעת העברת השקה מ-Ollama
slug: ollama-launch-handoff
sortOrder: -10
date: 2026-07-02
readTime: 4 min read
description: >
  העברת השקה חדשה של Ollama יכולה להגדיר את WebBrain עבור מודל Ollama מקומי מפקודת טרמינל אחת. השילוב עדיין אינו ב-Ollama upstream, אך הוא זמין כבר היום מענף esokullu/ollama בזמן שאנו פועלים לשילוב רשמי.
excerpt: >
  כעת ניתן להגדיר את WebBrain מפקודת השקה של Ollama: בחרו מודל מקומי, פתחו את דף ההעברה של WebBrain, אשרו את הבקשה בדפדפן, וההרחבה תעבור אוטומטית ל-Ollama. זה עדיין לא ב-Ollama upstream, אבל אפשר לנסות מהענף כבר היום.
titleTag: >
  הודעה על העברת ההשקה של WebBrain מ-Ollama - בלוג WebBrain
ogTitle: >
  ל-WebBrain יש כעת העברת השקה מ-Ollama
ogDescription: >
  נסו את העברת WebBrain החדשה מענף מ fork של Ollama בזמן שאנו פועלים לשילוב ב-Ollama upstream.
twitterTitle: >
  ל-WebBrain יש כעת העברת השקה מ-Ollama
twitterDescription: >
  פקודה אחת יכולה להעביר מודל Ollama מקומי ל-WebBrain ולהפעיל אותו בהרחבת הדפדפן.
keywords:
  - WebBrain
  - Ollama
  - local LLM
  - browser agent
  - open source
  - Chrome extension
  - Firefox extension
  - Ollama launch
tags:
  - Ollama
  - Firefox extension
html: true
lede: >
  יש לנו העברת WebBrain ראשונה שפועלת עבור **Ollama launch**. מבנייה מקומית של Ollama, תוכלו להריץ פקודה אחת, לבחור מודל, לאשר בקשה בדפדפן של WebBrain, ו-WebBrain יחליף את הספק המקומי שלו למודל Ollama הזה. זה עדיין לא משולב ב-Ollama upstream. בינתיים, תוכלו להתקין מהענף [codex/ollama-webbrain-launch-handoff של esokullu/ollama](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). אנו מקווים ש-Ollama ישלב זאת upstream.
---

<figure>
  <img src="/assets/webbrain-ollama-heart.png" alt="לוגו WebBrain, לב ולוגו Ollama להודעה על העברת ההשקה">
  <figcaption>כעת WebBrain יכולה לקבל פרטי הגדרה של Ollama מקומי מפקודת השקה של Ollama.</figcaption>
</figure>

## מה עושה ההעברה

WebBrain כבר תומכת ב-Ollama כספק OpenAI-תואם מקומי. ההעברה החדשה מסירה את החיכוך של דף ההגדרות סביב ההגדרה הזו.

במקום לפתוח את הגדרות WebBrain, להקליד כתובת בסיס מקומית, לבחור מודל ולבדוק ידנית את חלון ההקשר, Ollama יכול לפתוח כתובת השקה של WebBrain עם הערכים הנכונים שכבר מצורפים:

- מודל Ollama שנבחר
- כתובת הבסיס המקומית של OpenAI-תואם, כגון `http://127.0.0.1:11434/v1`
- חלון ההקשר שזוהה
- סמן מקור כדי ש-WebBrain תדע שהדבר הגיע מ-Ollama

WebBrain אז מבקשת אישור דפדפן אחד לפני עדכון ספק Ollama המקומי והפעלתו.

## נסו מהענף

השילוב אינו חלק מבניות הרשמיות של Ollama upstream נכון למועד פוסט זה. כדי לנסות עכשיו, בנו מהענף:

```bash
git clone https://github.com/esokullu/ollama.git
cd ollama
git switch codex/ollama-webbrain-launch-handoff
cmake -S . -B build -G Ninja -DOLLAMA_MLX_BACKENDS=
cmake --build build --parallel 8
```

הפעילו את Ollama כאשר מקורות של הרחבות דפדפן מותרים. זה נחוץ משום ש-WebBrain פועלת ממקור `chrome-extension://` או `moz-extension://`, ו-Ollama מגן על HTTP API המקומי שלו באמצעות רשימת מקורות מותרים:

```bash
OLLAMA_ORIGINS="chrome-extension://*,moz-extension://*" ./ollama serve
```

ולאחר מכן, בטרמינל אחר:

```bash
./ollama launch webbrain --model qwen3.5:9b
```

צפוי להופיע פלט כמו זה:

```text
Opening WebBrain Ollama setup:
  https://webbrain.one/launch/ollama?baseUrl=http%3A%2F%2F127.0.0.1%3A11434%2Fv1&contextWindow=262144&model=qwen3.5%3A9b&source=ollama

Confirm the WebBrain prompt in your browser to use qwen3.5:9b via Ollama.
```

## איך זה נראה

כתובת ההשקה פותחת את WebBrain ושואלת אם להגדיר את ההרחבה עבור מודל Ollama שנבחר.

<figure>
  <img src="/assets/ollama-webbrain-confirm.png" alt="תיבת אישור של WebBrain להגדרת מודל Ollama qwen3.5:9b">
  <figcaption>WebBrain מקבלת את המודל, כתובת הספק וחלון ההקשר מהעברת ההשקה של Ollama.</figcaption>
</figure>

לאחר האישור, WebBrain מציגה הודעת הצלחה בדף.

<figure>
  <img src="/assets/ollama-webbrain-configured.png" alt="הודעת ההצלחה של הגדרת WebBrain לאחר קבלת העברת Ollama">
  <figcaption>ההרחבה מאשרת שמודל Ollama מוגדר ומוכן.</figcaption>
</figure>

פתחו את לוח WebBrain והספק הפעיל הוא כעת `Ollama (Local)`.

<figure>
  <img src="/assets/ollama-webbrain-panel-thinking.png" alt="לוח הצד של WebBrain משתמש בספק Ollama המקומי בזמן המענה">
  <figcaption>WebBrain משתמשת בספק Ollama המקומי מלוח הצד.</figcaption>
</figure>

ואז המודל מגיב משרת Ollama המקומי שלכם.

<figure>
  <img src="/assets/ollama-webbrain-response.png" alt="לוח הצד של WebBrain מציג תגובה ממודל Ollama qwen3.5:9b המקומי">
  <figcaption>מודל Ollama מקומי עונה בתוך WebBrain לאחר ההעברה.</figcaption>
</figure>

## למה זה חשוב

סוכני דפדפן מקומיים צריכים להרגיש מקומיים עד תום. אם כבר מותקנים אצלכם מודלים של Ollama, WebBrain לא צריכה לגרום לכם להעתיק כתובות ספק או להתאים שמות מודלים ידנית. ההעברה הופכת את Ollama למקום שבו בוחרים את המודל ואת WebBrain למקום שבו משתמשים בו בדפדפן.

זו גם לולאת קוד פתוח טובה יותר: Ollama משרת את המודל, WebBrain שולטת בדפדפן, והמשתמש שומר את שני החלקים ניתנים לבדיקה ולאחסון עצמי.

המימוש הנוכחי נמצא ב[ענף codex/ollama-webbrain-launch-handoff](https://github.com/esokullu/ollama/tree/codex/ollama-webbrain-launch-handoff). אנו מקווים שהוא יוכל להגיע ל-Ollama הרשמי כך שהגדרת WebBrain תהפוך למסלול רגיל של `ollama launch webbrain --model ...` לכולם.

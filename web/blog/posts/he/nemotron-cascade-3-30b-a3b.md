---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: למודל הקידוד הסוכני הפתוח של NVIDIA יש סוף סוף קוונטיזציות GGUF
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA שחררה את Nemotron-Labs Cascade-3 30B-A3B ב־18 בדצמבר 2026: מודל Mamba-hybrid MoE של 30B עם 3B פרמטרים פעילים, מאומן לקידוד סוכני עם Cascade RL, וכעת זמין כקוונטיזציות GGUF החל מכ־16.7 GiB. ציון 75.7 ב־SWE-bench Verified ו־85.3 ב־Terminal-Bench 2.1, כולם מדווחי ספק בינתיים.
excerpt: >
  Cascade-3 הוא הדור השלישי של NVIDIA למודל קידוד סוכני פתוח: מודל היברידי Nemotron-H של 31.6B ‏(23 שכבות Mamba, ‏23 MoE, ‏6 קשב) עם 3B פרמטרים פעילים, שאומן על קרוב למיליון סביבות קידוד וטרמינל. הוא משתווה ל־Qwen4-35B-A3B ב־Terminal-Bench 2.1 עם 3B פעילים, רושם 75.7 ב־SWE-bench Verified, ו־97 מאגרי קוונטיזציה אומרים שהוא סוף סוף רץ מקומית — Q4_K_M בכ־24.7 GB נכנס בכרטיס של 32 GB או במערך של 2x16 GB.
titleTag: >
  סיקור ארכיטקטורת Nemotron-Labs Cascade-3 30B-A3B - בלוג WebBrain
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: ה־MoE הפתוח לקידוד סוכני של NVIDIA
ogDescription: >
  ארכיטקטורה, אימון Cascade RL, בנצ'מרקים של הספק, גדלי קוונטיזציית GGUF והתאמה לחומרה מקומית עבור מודל הקידוד ההיברידי Nemotron-H 30B-A3B של NVIDIA.
twitterTitle: >
  Cascade-3 30B-A3B: MoE לקידוד סוכני, קוונטיזציות GGUF זמינות כעת
twitterDescription: >
  ה־Mamba-hybrid MoE של NVIDIA בנפח 31.6B עם 3B פרמטרים פעילים: SWE-bench Verified 75.7, Terminal-Bench 2.1 85.3 (דיווח ספק). 97 מאגרי קוונט, Q4_K_M כ־24.7 GB.
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA שחררה את [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) ב־18 בדצמבר 2026, וזהו מודל הקידוד הסוכני שסימנו בסריקה שלנו ב־21 בדצמבר אך נאלצנו לדלג עליו: אז לא היו לו קוונטיזציות GGUF. זה השתנה השבוע — למודל יש כעת 97 מאגרי קוונטיזציה, מ־Q2_K בכ־16.7 GiB ועד Q8_0, ובניות עדכניות של llama.cpp כוללות את התמיכה ב־`nemotron_h` MoE הנדרשת להרצתו. עבור מודל קידוד עם 3B פרמטרים פעילים תחת רישיון פתוח, זהו מועמד להסקה מקומית ששווה לסקור בזכות עצמו.

## מהו Cascade-3 בפועל

[כרטיס המודל](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) מתאר מודל Mixture-of-Experts פתוח של 30B עם כ־3B פרמטרים מופעלים, שעבר אימון המשך מ־[NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) — אותו בסיס כמו Nemotron-Cascade 2. מתכון אימון ההמשך הוא Cascade RL בתוספת זיקוק רב־תחומי במדיניות פעילה (MOPD), שהוחל על קרוב למיליון סביבות ומשימות המשתרעות על פני הנדסת תוכנה, שימוש בטרמינל, פיתוח פרונט־אנד, אבטחת סייבר ויצירת תלת־ממד. הרישיון הוא [OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/) — מתירני, אך לא Apache/MIT; התייחסו אליו כ"משקולות פתוחים עם תנאי NVIDIA", מאותה משפחה של מודל Nemotron 3.5 Decision שסיקרנו מוקדם יותר.

## ארכיטקטורה: MoE היברידי מבוסס Mamba

מחרוזת הארכיטקטורה היא `NemotronHForCausalLM` (`nemotron_h`), והמספרים מהכרטיס מדויקים בצורה יוצאת דופן:

| מאפיין | ערך |
| --- | --- |
| סך פרמטרים | 31,577,937,344 (כ־31.6B) |
| פרמטרים מופעלים | כ־3B (הסימון A3B) |
| שכבות | 52: 23 Mamba, ‏23 MoE, ‏6 קשב |
| גודל נסתר | 2,688 |
| מומחים מנותבים | 128, 6 נבחרים לטוקן; מומחה משותף 1 |
| ראשי קשב / ראשי KV | 32 / 2 (GQA) |
| אוצר מילים | 131,072 |
| מגבלת הקשר בתצורה | 1,048,576 טוקנים |

שני פרטים מבניים חשובים לשימוש מקומי. ראשית, תמהיל השכבות — 23 שכבות Mamba-2, ‏23 שכבות MoE ורק 6 שכבות קשב — הוא התבנית ההיברידית של Nemotron-H: הקשרים ארוכים נשארים זולים כי רוב השכבות אינן נושאות KV cache, ו־6 שכבות הקשב משתמשות ב־2 ראשי KV בלבד. שנית, עם 128 מומחים מנותבים ו־6 פעילים לטוקן בתוספת מומחה משותף אחד, החישוב לטוקן נשאר בטריטוריית A3B אף על פי שהמשקולות הם 31.6B — אתם משלמים בזיכרון, לא ב־FLOPs.

תבנית הצ'אט היא ChatML עם מצב חשיבה כברירת מחדל (`enable_thinking=True`) ומצב הוראות הפותח את תור העוזר עם בלוק היסק ריק; לשיחות רב־תוריות הוא שומר היסק קודם אלא אם מעבירים `truncate_history_thinking=True`. קריאות כלים משתמשות בפורמט ה־XML של Qwen3-Coder, כך ש־`--tool-call-parser qwen3_coder` של vLLM ומפענח ההיסק המצורף `nano_v3` מטפלים בשניהם.

## בנצ'מרקים: חזקים, אך כולם מדווחי ספק

הטבלה הראשית של הכרטיס, שהורצה בסביבת mini-swe-agent (טמפרטורה 1.0, top_p 0.95):

| בנצ'מרק | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75.7 | — | 76.0 | 79.2 |
| SWE Multilingual | 73.1 | — | 66.9 | 73.7 |
| SWE Pro V1 | 59.4 | 61.7 | 51.2 | — |
| SWE Pro V2 | 95.3 | — | — | — |
| DeepSWE v1.1 | 55.4 | 61.8 | — | 48.2 |
| Terminal-Bench 2.1 | 85.3 | 85.7 | 51.7 | 71.6 |
| Terminal-Bench 4.0 | 19.1 | 19.9 | — | 5.6 |
| NL2Repo | 55.6 | 51.7 | — | — |
| CyberGym | 74.5 | 38.5 | — | — |
| BrowseComp | 70.5 | 66.0 | — | — |
| Tau3 | 72.9 | 67.2 | — | — |
| AIME26 | 93.8 | 92.7 | 94.7 | — |
| GPQA-Diamond | 84.8 | 86.0 | 83.5 | — |
| HLE (no tool) | 15.4 | 21.4 | 22.0 | — |

הקריאה הכנה: Cascade-3 משתווה או מנצח את Qwen4-35B-A3B ברוב השורות הסוכניות (85.3 מול 85.7 ב־Terminal-Bench 2.1 הוא שוויון, NL2Repo ו־CyberGym הם ניצחונות ברורים, DeepSWE ו־HLE הם הפסדים) תוך הפעלת 3B פרמטרים בלבד. BrowseComp 70.5 ו־Tau3 72.9 הן השורות שצריכות לעניין ביותר בונה סוכני דפדפן — אלו בנצ'מרקים כלליים של רשת/שימוש בכלים, לא רק קוד.

**אין עדיין מדידות עצמאיות.** כל ציון לעיל מגיע מסביבות הבדיקה של NVIDIA עצמה, ו[הניתוח של Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) מאשר שגם Artificial Analysis לא פרסמה ציון עדיין. הדוח הטכני עדיין ממתין, לכן התייחסו לטבלה כהצהרות ספק עד שמישהו יריץ אותה מחדש — וזה בדיוק מסוג הדברים שנמדוד בסביבת הבדיקה של WebBrain עצמה לפני שנסמוך עליו כמתכנן.

## קוונטיזציה: 97 מאגרים, והגדלים מתאימים ל־32 GB

סיבת הדחייה מהסריקה הקודמת שלנו — היעדר GGUF — נעלמה. [עץ המודל](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) מונה 97 קוונטיזציות; השתיים הנפוצות ביותר הן של [bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) ושל [mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). גדלים מייצגים (bartowski, GB עשרוני):

| קוונט | גודל |
| --- | ---: |
| IQ2_XXS | 18.1 GB |
| Q3_K_S | 18.2 GB |
| Q4_0 | 18.3 GB |
| Q4_K_M | 24.7 GB |
| Q5_K_M | 26.2 GB |
| Q6_K | 33.6 GB |
| Q8_0 | 33.6 GB |

שימו לב לרצפה: אפילו IQ2_XXS הוא כ־18 GB כי ספירת הפרמטרים הכוללת של 31.6B היא אמיתית — זהו מודל כבד בזיכרון וקל בחישוב. על חומרת הייחוס שלנו משמעות הדבר היא:

- **RTX 5060 Ti / 4060 Ti 16 GB (כרטיס יחיד):** שום דבר לא נכנס במלואו על הכרטיס; Q2_K/Q3_K_S בגודל כ־16.7–18.2 GiB דורש פריקת טנזורי המומחים ל־CPU. עם 3B פרמטרים פעילים, הסקת MoE עם פריקה היא למעשה ישימה — המומחים מהווים את עיקר המשקולות והנתיב החם קטן.
- **Intel Arc Pro B70 32 GB:** ‏Q4_K_M (כ־24.7 GB) נכנס עם מקום להקשר. זהו הבית הטבעי לכרטיס יחיד.
- **מערך 2x 16 GB (סה"כ 32 GB):** ‏Q4_K_M מתחלק בצורה נקייה בין שני הכרטיסים.

**OpenRouter:** לא רשום — בדקנו את [ה־API של המודלים](https://openrouter.ai/api/v1/models) ב־23 בדצמבר 2026; לא קיימת רשומת Cascade-3, כך שהרצה מקומית או vLLM באירוח עצמי הם הדרך היחידה להריץ אותו.

עבור llama.cpp, תזדקקו לבנייה שמכירה את `nemotron_h` MoE — מאגרי הקוונט נבדקו מול בניות מאמצע דצמבר 2026 (לדוגמה, המאגר של Jpluethe מצטט llama.cpp `59b7165`; בניות מובנות ישנות יותר באפליקציות כמו LM Studio או Ollama עלולות להיות חסרות אותה). תמיכה ב־vLLM היא רשמית מ־`vllm>=0.25.1` עם תוסף מפענח ההיסק `nano_v3`.

## הקשר WebBrain

Cascade-3 מכוון ישירות לנישת סוכני הקידוד וסוכני הטרמינל, אך שורות ה־BrowseComp/Tau3 הופכות אותו גם ל**מועמד סביר למתכנן כללי**: אימון סוכני לשימוש בכלים, מצבי חשיבה/הוראות ונתיב פענוח של 3B פעילים ששומר על השהיה שפויה בחומרה צרכנית. התכנון ההיברידי של Mamba הוא ההימור המעניין — אם הטענה של NVIDIA ששכבות אלו מתרחבות להקשר של 1M תתקיים בפועל, מתכנן מקומי יוכל לשאת היסטוריות גלישה ארוכות ללא קיר ה־KV-cache שעוצר מודלים צפופים של 30B.

ההסתייגויות הן אותן הסתייגויות של כל שחרור פתוח של NVIDIA לאחרונה: OpenMDW-1.1 אינו רישיון מתירני סטנדרטי, כל בנצ'מרק מדווח על ידי הספק, וקהילת האימות העצמאי עדיין לא הדביקה את הקצב. עקבו אחר הדוח הטכני והרצות חוזרות של SWE-bench על ידי צד שלישי; אם סביבת בדיקה עצמאית תשחזר משהו קרוב ל־75.7 ב־SWE-bench Verified עם 3B פעילים, זה יהפוך למודל ברירת המחדל לקידוד סוכני מקומי. עד אז זהו "טענות ספק חזקות, סוף סוף ניתן להרצה מקומית" — שווה הורדת קוונט על כרטיס ה־32 GB, לא שווה מעבר מתכנן.

**קישורים:** [כרטיס המודל](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [בלוג המחקר של NVIDIA](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [bartowski GGUF](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [ניתוח Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)
---
title: >
  WebBrain קורא עכשיו מאמרים יחד איתך: פעולות מוצעות עבור arXiv, PubMed ו־PDF
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  פתחו preprint ב־arXiv, תקציר ב־PubMed או PDF של מאמר — ולוח הצד של WebBrain מציע עכשיו פעולות בלחיצה אחת: סיכום המאמר, חקר המחברים עם h-index ופרופילים חברתיים, בדיקה אם המאמר חזר בו, שליפת BibTeX, מציאת עבודה קשורה ואיתור הקוד. זה עובד גם על PDFs פתוחים.
excerpt: >
  כדורי הפעולות המוצעות של WebBrain מזהים עכשיו מאמרים מחקריים ב־arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview ובמו"צים הגדולים. לחיצה אחת מסכמת את המאמר, חופרת ב־h-index ובפרופיל LinkedIn או X של כל מחבר, בודקת משיכות ותיקונים, שולפת את ה־BibTeX, מוצאת עבודות מצטטות או מאתרת את הקוד — גם כשהמאמר פתוח כ־PDF גולמי.
titleTag: >
  פעולות מוצעות עבור arXiv, PubMed ו־PDF של מאמרים - בלוג WebBrain
ogTitle: >
  WebBrain קורא מאמרים: פעולות מוצעות ל־arXiv, PubMed ו־PDF
ogDescription: >
  סיכומי מאמרים בלחיצה אחת, חקר h-index וחברתי של מחברים, בדיקות משיכה והודעות, BibTeX, עבודה קשורה וקישורי קוד — בדפי מאמרים וב־PDFs פתוחים, ב־Chrome וב־Firefox.
twitterTitle: >
  WebBrain קורא עכשיו מאמרים יחד איתך
twitterDescription: >
  פתחו דף arXiv או PDF של מאמר וקבלו סיכומים בלחיצה אחת, h-index ופרופילים חברתיים של מחברים, בדיקת משיכה, BibTeX, עבודה קשורה וקישורי קוד. Chrome ו־Firefox.
keywords:
  - WebBrain
  - arXiv
  - PubMed
  - bioRxiv
  - Semantic Scholar
  - OpenAlex
  - Crossref
  - Google Scholar
  - ORCID
  - h-index
  - BibTeX
  - retraction
  - research paper
  - PDF
  - suggested actions
  - browser agent
  - Chrome extension
tags:
  - arXiv
  - Semantic Scholar
  - Google Scholar
  - PubMed
  - OpenAlex
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **PubMed מציג שתי הודעות משיכה עבור אותו מאמר.** איזו מהן משכה את המחקר כולו? הנה איך לבדוק ב־WebBrain לפני ששומרים או מצטטים אותו.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="בדקו את מצב המשיכה של מאמר ב־WebBrain ב־PubMed" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">צפו בהדגמת PubMed בת 30 שניות</a>
    </video>
    <figcaption id="demo-caption">30 שניות · כתוביות באנגלית · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">פתחו את המאמר ב־PubMed</a></figcaption>
  </figure>

  פתחו preprint ב־arXiv, רשומת PubMed או PDF של מאמר. בחרו **בדיקת משיכה &amp; מצב** בלוח הצד של WebBrain כדי לאתר משיכות, תיקונים והבעות דאגה. עקבו אחר הקישורים בתשובה כדי לקרוא את ההודעות בעצמכם.

  אפשר גם לחפש את מזהי ORCID ו־h-index של המחברים, לייצא ציטוט BibTeX, לסכם את המאמר, למצוא עבודה קשורה או לחפש את הקוד וקבצי הנתונים.
---

## פעולות מוצעות הן הקשר, לא רעש

כשלוח הצד של WebBrain נפתח בשיחה חדשה, הוא קורא את הלשונית הנוכחית ומציע פעולות מוצעות ככדורים — עד ארבע, או שש בלשונית של מאמר או PDF כדי שאף דבר שימושי לא ילך לאיבוד. שיחת Google Meet מקבלת *הקליטו את הפגישה*. בקשת משיכה ב־GitHub מקבלת *סקרו את בקשת המשיכה*. דף מוצר בחנות מוכרת מקבל *חפשו קודי הנחה*. פרופיל LinkedIn מקבל *חקרו את האדם הזה*.

מודעות ההקשר הזו היא נושא [issue #335](https://github.com/webbrain-one/webbrain/issues/335), והחלק המדעי שלה נמצא כבר בעץ. דף מאמר הוא אחד המקומות הנפוצים שבהם לשאלה "מה הייתי עושה עם הדף הזה?" יש תשובה עשירה, והדפדפן כבר יושב על העותק היחיד של המסמך.

## מה נחשב מאמר

הזיהוי מבוסס־URL, אז הוא עובד לפני ששום דבר נגורף:

- **arXiv**: `/abs/`, `/pdf/` (עם או בלי הסיומת `.pdf`, כולל מזהים מגורעים) והתצוגות ב־HTML תחת `/html/`.
- **Preprints ומאגרים**: bioRxiv ו־medRxiv, PubMed הן בצורה הקנונית `pubmed.ncbi.nlm.nih.gov/<pmid>/` והן בנתיב הישן `/pubmed/<pmid>`, Europe PMC, דפי מאמרים ב־Semantic Scholar, DOI המפוענחים דרך `doi.org`.
- **מו"צים**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, the ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford and Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet ו־Lens. בנוסף רשומות מחקר ב־ClinicalTrials.gov וגרפים של Connected Papers.
- **אנשים**: פרופילים ב־Google Scholar (`citations?user=…`), רשומות ORCID, דפי מחברים ב־Semantic Scholar, פרופילי ResearchGate.

מארחים דומים (`arxiv.org.evil.test`) ונתיבים שאינם מאמרים (אינדקס `/list/` של arXiv, שורש יבש של מו"ץ) נדחים בכוונה, וכל פעולת מאמר מאומתת בבדיקות רגרסיה שרצות זהה מול העותקים של המודול ב־Chrome וב־Firefox.

## שש הפעולות בדף מאמר

| כדור | מה הוא עושה |
| --- | --- |
| **סכמו את המאמר הזה** | קורא את הדף או ה־PDF ומחזיר את שאלת המחקר, השיטה, ממצאים עיקריים עם מספרים קונקרטיים, והמגבלות שהצהירו עליהם המחברים — ומציג בראש הודעת משיכה או עריכה כשיש כזו. ב־arXiv ה־prompt כבר מכיר את נקודות הקצה של PDF ו־API הייצוא, אז הוא מדלג על הנדודים. |
| **חקרו את המחברים** | זה מה שביקשנו שוב ושוב. הוא מחלץ את רשימת המחברים, ואז לכל מחבר שולף h-index, סך ציטוטים, ORCID ושיכות מ־[OpenAlex author API](https://api.openalex.org/authors) הציבורי תחילה ומ־[Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search) שנית, ומחפש את דפי הפרופיל והרשתות החברתיות הציבוריים של כל מחבר כדי לרשום את קישורי Google Scholar, **X/Twitter**, LinkedIn, דף הבית ו־ORCID שלהם. שם שייתכן ששייך לשני חוקרים שונים מסומן כהתאמה אפשרית ולא מוצג כעובדה. |
| **בדיקת משיכה & מצב** | מבוסס על תגי המשיכה של Asta/Scite: מפענח את המאמר ב־OpenAlex (`is_retracted`, `pull_notice_works`) ובודק צלב מול הודעות `updates`/`update-type` של Crossref, ואז מדווח משיכות, תיקונים, errata והבעות דאגה עם קישורים. אם למקור אין רשומה הוא אומר זאת במקום לנחש. |
| **קבלו ציטוט & BibTeX** | ב־arXiv הוא מושך את BibTeX הרשמי מ־`arxiv.org/bibtex/<id>`. בנחיתת DOI הוא משתמש במשא־ומתן התוכן של `doi.org`. במקומות אחרים הוא בונה את הרשומה מהמטא־דאטה הגלוי ואומר שהיא נגזרה ולא נמשכה. |
| **חפשו מאמרים קשורים ומצטטים** | נקודות הקצה של ציטוטים ומקורות של Semantic Scholar, מקובצים עם קישורים ושורה על כל אחד על האופן שהעבודה קשורה. |
| **חפשו קוד & קבצי נתונים** | קישורים על הדף תחילה — GitHub, Papers with Code, Hugging Face, ארכיונים נלווים — ואז ה־API של Papers with Code לפי מזהה arXiv. כל קישור נבדק מול המאמר לפני שהוא מדווח. |

דפי פרופיל של חוקרים מקבלים **סכמו את החוקר הזה**: שיכות, תחומים, h-index וסך ציטוטים כפי שהם מוצגים, המאמרים המצוטים ביותר, ואותם קישורי פרופיל OpenAlex/Scholar/X/LinkedIn. דף חיפוש של Google Scholar מקבל **דרגו את תוצאות החיפוש האלה**, שממזג כפילויות preprint/כתב־עת וממליץ מה לקרוא תחילה.

## למה OpenAlex תחילה, ולא רק Semantic Scholar

הגרסה הראשונה של פעולת המחברים נשענה לגמרי על Semantic Scholar. trace אמיתי שלה על PDF של arXiv סיפר את הסיפור: הסוכן שיגר ארבעה חיפושי מחברים בבת אחת, שניים חזרו עם **HTTP 429** מהמאגר המשותף הלא מאומת, הסוכן אילתר קריאת OpenAlex פגומה שהחזירה **400**, חזר עליה, ומגן הלולאה של ההרצה עצר אותו לפני שהגיע בכלל ל־Google או לפרופילים חברתיים. אז המדדים מגיעים עכשיו מ־OpenAlex תחילה — הוא אמין ומחזיר h-index, ציטוטים, ORCID ושיכות במקומות ש־Semantic Scholar מחזיר 429 — כאשר Semantic Scholar נשמר כמקור משני וכלל מפורש: ב־429, שמרו מה ש־OpenAlex נתן והמשיכו, ולעולם אל תחזרו על אותה נקודת קצה שנכשלת. אותו כלל כנות מעצב את בדיקת המשיכה: מאמר לעולם לא מוכרז כנקי ממקור יחיד.

## PDFs הם החלק העדין

לשונית PDF היא היעד הגרוע ביותר האפשרי לתוסף דפדפן. Chrome פותח עכשיו PDFs בדף הצפייה של WebBrain עצמו, ו־Firefox מציגה אותם במסמך pdf.js בעל הרשאות שאין לתסריטי תוכן גישה אליו. בכל מקרה, בדיקת הדף הרגילה לא מחזירה דבר, אז מימוש תם מציג אין הצעות בדיוק כשאתם הכי רוצים אותן.

שני דברים מתקנים זאת. לוח הצד נסוג לכתובת ה־URL ולכותרת של הלשונית בכל פעם שה־URL עצמו מזהה מסמך — `.pdf`, נתיב `/pdf/` של arXiv, או דף הצפייה של WebBrain שעוטף את הכתובת האמיתית גם כשהקישור העטוף אין בו `.pdf` — אז פעולות מאמר מופיעות בלשונית PDF גולמית. וה־prompts נשענים על ההפניה הקיימת של הסוכן: `read_page` בלשונית PDF מוסר ל־`read_pdf`, שמושך את הבינרי ומחלץ טקסט לכל דף, עם חלוקת דפים באמצעות `fromPage`/`toPage`. PDF סרוק ללא טקסט ניתן לחילוץ מדווח כסרוק במקום מסוכם בשקט לפי שם הקובץ. כל PDF פתוח אחר — חשבונית, מדריך, חוזה — מקבל פעולת **סכמו את ה־PDF הזה** פשוטה.

## לקיחה בלבד כברירת מחדל

כל פעולת מאמר רצה במצב Ask. שום דבר לא נכנס, עוקב, שולח הודעות או משנה; ה־prompts אומרים זאת במפורש, כי "חקרו את המחברים" נמצא הוראה גרועה אחת מסוכן ששולח DM לחמישה פרופסורים ב־LinkedIn. כל מה שההרצה קוראת — הדף, בתי ה־PDF, תגובות ה־API — עטוף כתוכן בלתי מהימן, אז מאמר שהתקציר שלו מכניס פרוזה ציווית אינו יכול להסיט את הסוכן. וכיוון שה־prompts נוקבים בשמות קריאות הכלי המדויקות (נקודות הקצה של OpenAlex ו־Semantic Scholar, נתיב BibTeX של arXiv), מודל מקומי קטן יכול לבצע את כל הזרימה ללא תוכנית frontier.

## זמינות

פעולות המאמר הראשונות נשלחו ב־WebBrain 50.9.0 ל־Chrome ול־Firefox. **בדיקת משיכה &amp; מצב** דורשת 50.10.0 ומעלה. החלק המדעי של #335 נחת בשלבים: הזיהוי ופעולות המאמר הראשונות ב־[PR #728](https://github.com/esokullu/webbrain/pull/728), חקר המחברים OpenAlex־תחילה עם קישורים חברתיים ו־X ב־[PR #730](https://github.com/esokullu/webbrain/pull/730), ובדיקת המשיכה/מצב עם כיסוי מו"צים רחב יותר ב־[PR #731](https://github.com/esokullu/webbrain/pull/731). חלק ה־Stripe של #335 נלקח בנפרד.

אם אתם קוראים מאמרים בדפדפן, שורת הכדורים צריכה עכשיו להרגיש סוף־סוף כאילו היא קראה את החדר.

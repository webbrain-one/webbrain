---
title: מה חדש ב־53.0.0
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: הכירו שישה שינויים ב־WebBrain 53.0.0 עבור Chrome ו־Firefox, מבדיקת ציטוד בעמוד ועד סימון צילומי מסך ושימוש חוזר בפרומפטים.
excerpt: השוו בין המסכים הישנים לחדשים לפעולות עמוד, תרגום, ניווט ב־PDF, סימון צילומי מסך, פרומפטים שמורים והורדות וידאו.
keywords:
  - WebBrain 53.0.0
  - page actions
  - saved prompts
  - screenshot markup
  - PDF navigation
  - translation
tags:
  - release
html: true
layout: gallery
lede: הכירו שישה שינויים ב־WebBrain עבור Chrome ו־Firefox. בחרו צילום מסך כדי לראות את שתי הגרסאות זו לצד זו.
---

<section id="extension" class="grid" aria-label="Extension changes">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">פעולות בעמוד</h2>
      <p class="origin">לוח צדדי · ליד היסטוריה</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="סרגל כלים של צ'אט עם היסטוריה וצ'אט חדש" loading="lazy">
      <figcaption>הצעות העמוד נעלמו ברגע שהתחילה שיחה.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="תפריט פעולות העמוד פתוח מעל הצ'אט">
      <figcaption><h3>פתחו את התפריט</h3><p>לחצו על סמל העמוד ליד היסטוריה כדי לחזור לכלים של העמוד הזה בלי לעזוב את הצ'אט.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="הצג בעמוד מתחת לתשובה מצוטטת" loading="lazy">
      <figcaption><h3>מצאו ציטוט</h3><p>בחרו הצג בעמוד מתחת לתשובה כדי למצוא את הניסוח המדויק במסמך המקורי.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="משפט תואם וכפתור בדקו טענות אלה" loading="lazy">
      <figcaption><h3>בדקו טענה</h3><p>בחרו קטע תואם כדי לקרוא אותו בהקשר. השתמשו בבדקו טענות אלה כדי לשאול על הראיות שעומדות מאחורי תשובה.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="שני קטעים שמורים שנבחרו להשוואה" loading="lazy">
      <figcaption><h3>השוו קטעים</h3><p>שמרו קטע מכל אתר. בקטעים שמורים, בחרו שניים עד שישה ושאלו מה שונה. רק הקטעים הנבחרים ופרטי המקור שלהם נכנסים להשוואה.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="התחנה הראשונה בסיור מונחה בעמוד" loading="lazy">
      <figcaption><h3>קראו לפי חלקים</h3><p>בחרו הובילו אותי דרך העמוד הזה כדי לנווט בין כותרות או דפי PDF. עצרו בכל חלק כדי לשאול עליו.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="תצוגה מקדימה עם כתובת היעד וטקסט סמוך" loading="lazy">
      <figcaption><h3>תצוגה מקדימה של קישור</h3><p>בדקו לאן מוביל קישור וקראו את הטקסט סביבו לפני שתחליטו אם לעקוב אחריו.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="אזור נבחר בתרשים תנועה מוכן לבחינה" loading="lazy">
      <figcaption><h3>הסבירו אזור</h3><p>ציירו מסגרת סביב תרשים או שרטוט. בחנו את החיתוך בטיוחה לפני שליחתו למודל שתומך בתמונות.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="תפריט הסימון הישן ללא העתקה ושמירה" loading="lazy">
      <figcaption>תפריט הסימון הציע שאלות ושכתובים. שמירת ציטוט עם המקור שלו דרשה צעד נפרד.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="תפריט העתק ושמור לקטע מסומן" loading="lazy">
      <figcaption><h3>העתקו עם מקור</h3><p>סמנו טקסט ופתחו עוד → העתק ושמור. שמרו את הציטוט עם המקור שלו, העתיקו Markdown או שמרו במכשיר הזה.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">תרגום וכתיבה</h2>
      <p class="origin">סמנו טקסט · תרגם או הגה</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="כרטיס התרגום הישן שהציג תוצאה אחת" loading="lazy">
      <figcaption>הכרטיס הציג תרגום אחד ושדה לשאלות המשך.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="שני תרגומים לאנגלית עם הערות שימוש">
      <figcaption><h3>חלופות</h3><p>האם “atmosphere” או “mood” מתאימים יותר? בחרו חלופות כדי לראות תרגומים שונים ומתי להשתמש בכל אחד.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="תרגום רגיל עם תפריט סגנון" loading="lazy">
      <figcaption><h3>תרגום רגיל</h3><p>בחרו שפה וסגנון ואז העתיקו את התוצאה. חזרו לסגנון שכבר ניסיתם בכרטיס הזה כדי לראות שוב את התשובה שלו.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="תצוגת מילון עם הגדרה ומשפט דוגמה" loading="lazy">
      <figcaption><h3>מילון</h3><p>עבור מילה או ביטוי של עד 120 תווים, בחרו מילון כדי לבקש מהמודל הגדרה ודוגמה.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="כרטיס ההגהה המקורי עם שכתוב יחיד" loading="lazy">
      <figcaption>הגהה הציעה תיקון בלי בחירת סגנונות כתיבה.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="שכתוב קצר יותר של משפט על פארקים" loading="lazy">
      <figcaption><h3>תקנו טיוחה</h3><p>הפכו משפט לברור יותר, קצר יותר, רשמי יותר או ידידותי יותר. בשדות טקסט נתמכים, הטיוחה המקורית נשארת במקומה בעודכם בוחנים את ההצעה.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="Early preview">
    <div class="row">
      <h2 id="sources-title">מקורות ו־PDF</h2>
      <p class="origin">קישורים שמורים · הפניות · מציג PDF</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="תצוגה מקדימה מוקדמת של רשימת הקישורים בלי תיבות סימון" loading="lazy">
      <figcaption>התצוגה המקדימה המוקדמת אפשרה לחפש קישורים ולבדוק יעד אחד בכל פעם.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="שלושה קישורים ציבוריים מסומנים ברשימה">
      <figcaption><h3>שמרו כמה קישורים</h3><p>סמנו כמה קישורים בבת אחת בתצוגה מקדימה של קישור. שמרו עד 100 קישורים ציבוריים במכשיר הזה והעתיקו את רשימת הקריאה שלכם כ־Markdown.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="תצוגה מקדימה מוקדמת עם בחירה שמורה אחת" loading="lazy">
      <figcaption>קטעים שמורים כללו קישור למקור. לא הייתה דרך להעתיק את ההפניות יחד.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="פורמטי הפניות ואפשרויות ציטוט בגוף הטקסט" loading="lazy">
      <figcaption><h3>צטטו קטע</h3><p>העתיקו הפניות כ־APA, MLA, BibTeX או Markdown. אפשר גם לנסח ציטוט בגוף הטקסט. בדקו את השמות, התאריכים ומספרי העמודים לפני שאתם מצטטים.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="איור במציג ה־PDF הישן" loading="lazy">
      <figcaption>אחרי מעקב אחר הפניה, הייתם צריכים למצוא את הדרך חזרה לעמוד שקראתם.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="חזרה לעמוד 1 מתחת לאיור בעמוד 3" loading="lazy">
      <figcaption><h3>חזרו לעמוד שלכם</h3><p>עקבו אחר איור או ציטוט ואז בחרו חזרה לעמוד. ב־PDF טקסטואליים של עד 100 עמודים, WebBrain יכול גם למצוא הפניות ממוספרות ייחודיות ותוויות איורים או טבלאות באנגלית.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">סימון צילומי מסך</h2>
      <p class="origin">תצוגה מקדימה של צילום מסך · סמן</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="כפתור שמירה בשם מתחת לצילום מסך" loading="lazy">
      <figcaption>יכולתם לשמור את ה־PNG המקורי ולפתוח אותו באפליקציה אחרת כדי לסמן אותו.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="סה״כ מודגש, חץ וכתובת מכוסה בתרשים">
      <figcaption><h3>סמנו עותק</h3><p>הצביעו על שיא, הדגישו מספר או כסו פרט. שמירת עותק PNG מייצאת את העריכות שלכם. המקורי וכל תמונה שכבר מצורפת לצ'אט נשארים ללא שינוי.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="סמן ליד שמירה בשם בתצוגה המקדימה" loading="lazy">
      <figcaption><h3>פתחו את העורך</h3><p>הריצו את /screenshot ובחרו סמן ליד שמירה בשם. אפשר לצייר עם מקשי החצים ולבטל עם Ctrl+Z או Cmd+Z.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">פרומפטים שמורים</h2>
      <p class="origin">תיבת הודעה · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="הצעות פקודה ישנות עבור /pr" loading="lazy">
      <figcaption>הקלדת /pr הציעה פקודות קיימות כמו progress ו־print. הייתם צריכים להדביק בעצמכם פרומפט חוזר.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="פרומפטים שמורים לדווח שבועי ולתזכיריי פגישה">
      <figcaption><h3>ספריית פרומפטים</h3><p>שמרו עד 50 פרומפטים במכשיר הזה. חפשו לפי שם או לפי ביטוי בפרומפט, ואז הכניסו אחד לטיוחה שלכם.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="הצעות פקודה שכוללות את /prompts" loading="lazy">
      <figcaption><h3>מצאו פרומפט</h3><p>הקלידו /prompts כדי לפתוח את הספרייה או להוסיף מונח חיפוש, כמו /prompts weekly, כדי לצמצם את התוצאות.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="עריכת ההוראות לדווח תנועה שבועי" loading="lazy">
      <figcaption><h3>ערכו הוראות</h3><p>תנו לפרומפט שם ושמרו את ההוראות שתרצו להשתמש בהן שוב. אפשר לערוך או למחוק אותו מאוחר יותר.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="פרומפט הדווח השבועי בתיבת ההודעה" loading="lazy">
      <figcaption><h3>בחנו לפני שליחה</h3><p>בחרו הכנס כדי להציב את הטקסט בתיבת ההודעה. התאימו את התאריכים או הוסיפו שאלה לעמוד הנוכחי, ואז שלחו בעצמכם.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">הורדות וידאו</h2>
      <p class="origin">עמודי וידאו ציבוריים · אפשרויות הורדה</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="הצעת הורדה בלי תפריט" loading="lazy">
      <figcaption>הצעת ההורדה הציעה את הקובץ המוגדר כברירת מחדל בלחיצה אחת.</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="אפשרויות הורדה לסרטון ציבורי">
      <figcaption><h3>איכות ושמע</h3><p>בחרו מקסימום 360p או 720p, או בקשו את השמע בלבד. נסו את התפריט בתצוגה המקדימה הזו. הוא לא יתחיל הורדה.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="חץ ליד הצעת ההורדה הרגילה" loading="lazy">
      <figcaption><h3>שמרו על ברירת המחדל</h3><p>הכפתור הראשי עדיין מבקש את הקובץ המוגדר כברירת מחדל. בפוסטים ציבוריים נתמכים, החץ מופיע כששירות ההורדה המובנה זמין.</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">שינוי בשיתוף</h2>
  <p>האפשרות עזרו לשפר את WebBrain כבויה כברירת מחדל. אפשר להצטרף אליה בזמן ההתקנה או בהגדרות → מתקדם. אם תצטרפו, צילומי מסך זכאים נשמרים ללא מסוך. WebBrain מדלג על לכידות כשהוא מזהה שדות רגישים או שיחות פרטיות. <a href="/privacy">קראו את מדיניות הפרטיות</a>.</p>
  <p class="origin">צילומי המסך האלה של Chrome משתמשים בנתוני דוגמה ובתשובות מודל לדוגמה. המסכים הישנים של מקורות ו־PDF מגיעים מתצוגה מקדימה של פיתוח. תפריט הווידאו אינטראקטיבי כאן, אבל הוא לא יוריד קובץ.</p>
</section>

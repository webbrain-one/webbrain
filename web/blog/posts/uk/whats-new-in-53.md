---
title: Що нового у версії 53.0.0
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: Ознайомтеся із шістьма змінами у WebBrain 53.0.0 для Chrome і Firefox — від перевірки цитати на сторінці до розмітки скриншотів і повторного використання запитів.
excerpt: Порівняйте старий і новий екрани дій зі сторінкою, перекладу, навігації PDF, розмітки скриншотів, збережених запитів і завантаження відео.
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
lede: Ознайомтеся із шістьма змінами у WebBrain для Chrome і Firefox. Виберіть скриншот, щоб побачити обидві версії поруч.
---

<section id="extension" class="grid" aria-label="Зміни в розширенні">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">Дії зі сторінкою</h2>
      <p class="origin">Бічна панель · Поруч з «Історією»</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="Панель інструментів чату з «Історією» та «Новим чатом»" loading="lazy">
      <figcaption>Пропозиції для сторінки зникали, щойно починалася розмова.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="Меню дій зі сторінкою, відкрите над чатом">
      <figcaption><h3>Відкрийте меню</h3><p>Натисніть піктограму сторінки поруч з «Історією», щоб повернутися до інструментів для цієї сторінки, не покидаючи чату.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="«Показати на сторінці» під відповіддю з цитатою" loading="lazy">
      <figcaption><h3>Знайдіть цитату</h3><p>Виберіть «Показати на сторінці» під відповіддю, щоб знайти точне формулювання в оригінальному документі.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="Збіг речення та кнопка «Перевірити ці твердження»" loading="lazy">
      <figcaption><h3>Перевірте твердження</h3><p>Виберіть відповідний уривок, щоб прочитати його в контексті. Скористайтеся «Перевірити ці твердження», щоб запитати про докази, на які спирається відповідь.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="Два збережені уривки, вибрані для порівняння" loading="lazy">
      <figcaption><h3>Порівняйте уривки</h3><p>Збережіть уривок з кожного сайту. В «Ізбережених вибірках» оберіть від двох до шести й запитайте, чим вони відрізняються. У порівняння потрапляють лише вибрані уривки та дані про їхні джерела.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="Перша зупинка в guided tour по сторінці" loading="lazy">
      <figcaption><h3>Читайте за розділами</h3><p>Виберіть «Проведіть мене цією сторінкою», щоб переміщатися між заголовками або сторінками PDF. Зупиняйтеся на будь-якому розділі, щоб поставити запитання.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="Попередній перегляд з адресою призначення та текстом поруч" loading="lazy">
      <figcaption><h3>Перегляньте посилання заздалегідь</h3><p>Дізнайтеся, куди веде посилання, і прочитайте текст навколо нього, перш ніж вирішувати, чи переходити за ним.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="Вибрана ділянка графіка трафіку, готова до розгляду" loading="lazy">
      <figcaption><h3>Поясніть ділянку</h3><p>Обведіть рамкою діаграму чи схему. Перегляньте вирізаний фрагмент у чернетці, перш ніж надсилати його моделі, що розуміє зображення.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="Ранішнє меню виділення без «Копіювати та зберегти»" loading="lazy">
      <figcaption>Меню виділення пропонувало запитання та переписування. Щоб зберегти цитату з джерелом, потрібен був окремий крок.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="Меню «Копіювати та зберегти» для вибраного уривка" loading="lazy">
      <figcaption><h3>Копіюйте з джерелом</h3><p>Виділіть текст і відкрийте «Більше → Копіювати та зберегти». Зберігайте цитату разом із джерелом, копіюйте Markdown або зберігайте на цьому пристрої.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">Переклад і письмо</h2>
      <p class="origin">Виділіть текст · «Перекласти» або «Перевірити»</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="Ранішня картка перекладу з одним результатом" loading="lazy">
      <figcaption>Картка показувала один переклад і поле для додаткових запитань.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="Два англійські переклади з примітками про вживання">
      <figcaption><h3>Варіанти</h3><p>«Атмосфера» чи «настрій» пасує краще? Виберіть «Варіанти», щоб побачити різні переклади та коли який вживати.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="Стандартний переклад з меню «Стиль»" loading="lazy">
      <figcaption><h3>Стандартний переклад</h3><p>Виберіть мову та стиль, а потім скопіюйте результат. Поверніться до стилю, який ви вже пробували в цій картці, щоб знову побачити його відповідь.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="Словниковий вигляд з визначенням і прикладом у реченні" loading="lazy">
      <figcaption><h3>Словник</h3><p>Для слова чи фрази до 120 символів виберіть «Словник», щоб попросити модель дати визначення та приклад.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="Початкова картка перевірки тексту з одним переписуванням" loading="lazy">
      <figcaption>«Перевірити» пропонувало виправлення без вибору стилю письма.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="Коротше переписання речення про парки" loading="lazy">
      <figcaption><h3>Вдосконалте чернетку</h3><p>Зробіть речення зрозумілішим, коротшим, офіційнішим або дружнішим. У підтримуваних текстових полях ваша початкова чернетка залишається на місці, поки ви розглядаєте пропозицію.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="Ранній попередній перегляд">
    <div class="row">
      <h2 id="sources-title">Джерела й PDF</h2>
      <p class="origin">Збережені посилання · Джерела · Переглядач PDF</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="Ранішній попередній перегляд списку посилань без прапорців" loading="lazy">
      <figcaption>Ранній попередній перегляд дозволяв шукати посилання й переглядати одну адресу за раз.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="Три публічні посилання, вибрані у списку">
      <figcaption><h3>Зберігайте кілька посилань</h3><p>Виберіть кілька посилань одразу в «Попередньому перегляді посилань». Зберігайте до 100 публічних посилань на цьому пристрої й копіюйте список читання як Markdown.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="Ранішній попередній перегляд з одним збереженим вибором" loading="lazy">
      <figcaption>Збережені уривки містили посилання на джерело. Скопіювати всі джерела разом було неможливо.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="Формати джерел і варіанти цитування в тексті" loading="lazy">
      <figcaption><h3>Цитуйте уривок</h3><p>Копіюйте джерела у форматах APA, MLA, BibTeX або Markdown. Також можна скласти цитування в тексті. Перевірте імена, дати й номери сторінок, перш ніж цитувати.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="Ілюстрація в ранішньому переглядачі PDF" loading="lazy">
      <figcaption>Після переходу за джерелом доводилося самостійно шукати дорогу назад до сторінки, яку ви читали.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="«Назад до сторінки 1» під ілюстрацією на сторінці 3" loading="lazy">
      <figcaption><h3>Поверніться до своєї сторінки</h3><p>Перейдіть до ілюстрації чи цитати, а потім виберіть «Назад до сторінки». У текстових PDF до 100 сторінок WebBrain також знаходить унікальні номерні посилання та англомовні підписи рисунків і таблиць.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">Розмітка скриншотів</h2>
      <p class="origin">Попередній перегляд скриншота · Розмітити</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="Кнопка «Зберегти як» під скриншотом" loading="lazy">
      <figcaption>Можна було зберегти оригінал PNG і відкрити його в іншій програмі, щоб розмітити.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="Підсвічена сума, стрілка та закрита адреса на графіку">
      <figcaption><h3>Розмітіть копію</h3><p>Вкажіть на сплеск, підсвічте число або закрийте деталь. «Експорт копії PNG» зберігає ваші правки. Оригінал і будь-яке зображення, вже прикріплене до чату, залишаються без змін.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="«Розмітити» поруч із «Зберегти як» у попередньому перегляді" loading="lazy">
      <figcaption><h3>Відкрийте редактор</h3><p>Введіть /screenshot і виберіть «Розмітити» поруч із «Зберегти як». Малювати можна стрілками, а скасовувати — Ctrl+Z або Cmd+Z.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">Збережені запити</h2>
      <p class="origin">Вікно повідомлень · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="Ранішні підказки команд для /pr" loading="lazy">
      <figcaption>Введення /pr пропонувало наявні команди, як-от progress і print. Повторюваний запит доводилося вставляти самостійно.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="Збережені запити для щотижневого звіта та нотаток зустрічі">
      <figcaption><h3>Бібліотека запитів</h3><p>Зберігайте до 50 запитів на цьому пристрої. Шукайте за назвою чи фразою з запиту, а потім вставляйте потрібний у чернетку.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="Підказки команд, зокрема /prompts" loading="lazy">
      <figcaption><h3>Знайдіть запит</h3><p>Введіть /prompts, щоб відкрити бібліотеку, або додайте пошуковий термін, наприклад /prompts weekly, щоб звузити результати.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="Редагування інструкцій для щотижневого звіта про трафік" loading="lazy">
      <figcaption><h3>Редагуйте інструкції</h3><p>Дайте запиту назву й збережіть інструкції, які хочете використовувати повторно. Згодом його можна редагувати чи видалити.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="Запит щотижневого звіта у вікні повідомлень" loading="lazy">
      <figcaption><h3>Перевірте перед надсиланням</h3><p>Виберіть «Вставити», щоб помістити текст у вікно повідомлень. Скоригуйте дати або додайте запитання для поточної сторінки, а потім надішліть самостійно.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">Завантаження відео</h2>
      <p class="origin">Публічні сторінки відео · Параметри завантаження</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="Пропозиція завантаження без меню" loading="lazy">
      <figcaption>Пропозиція завантаження пропонувала типовий файл одним клацанням.</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="Параметри завантаження публічного відео">
      <figcaption><h3>Якість і аудіо</h3><p>Оберіть максимум 360p чи 720p або попросіть лише аудіо. Спробуйте меню в цьому попередньому перегляді — завантаження не почнеться.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="Стрілка поруч зі звичайною пропозицією завантаження" loading="lazy">
      <figcaption><h3>Залиште типовий варіант</h3><p>Основна кнопка досі запитує типовий файл. На підтримуваних публічних публікаціях стрілка з'являється, коли вбудований сервіс завантаження доступний.</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">Зміна щодо поширення даних</h2>
  <p>«Допоможіть покращити WebBrain» вимкнено типово. Ви можете погодитися під час налаштування або в «Налаштування → Розширені». Якщо ви погодитеся, відповідні скриншоти зберігаються без маскування. WebBrain пропускає знімки, коли виявляє конфіденційні поля чи приватні розмови. <a href="/privacy">Читайте політику конфіденційності</a>.</p>
  <p class="origin">Ці скриншоти Chrome використовують прикладні дані та зразки відповідей моделі. Ранішні екрани «Джерела й PDF» узято з попередньої збірки для розробників. Меню відео тут інтерактивне, але файл не завантажуватиме.</p>
</section>

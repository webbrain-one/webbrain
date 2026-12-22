---
title: Что нового в 53.0.0
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: Обзор шести изменений в WebBrain 53.0.0 для Chrome и Firefox: от проверки цитаты на странице до разметки скриншотов и повторного использования запросов.
excerpt: Сравните старые и новые экраны действий на странице, перевода, навигации по PDF, разметки скриншотов, сохранённых запросов и загрузки видео.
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
lede: Рассмотрите шесть изменений в WebBrain для Chrome и Firefox. Выберите скриншот, чтобы увидеть обе версии рядом.
---

<section id="extension" class="grid" aria-label="Изменения расширения">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">Действия на странице</h2>
      <p class="origin">Боковая панель · Рядом с «Историей»</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="Панель инструментов чата с «Историей» и «Новым чатом»" loading="lazy">
      <figcaption>Предложения для страницы исчезали, стоило начать беседу.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="Меню действий на странице, открытое над чатом">
      <figcaption><h3>Открыть меню</h3><p>Нажмите значок страницы рядом с «Историей», чтобы вернуться к инструментам этой страницы, не покидая чат.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="«Показать на странице» под цитируемым ответом" loading="lazy">
      <figcaption><h3>Найти цитату</h3><p>Выберите «Показать на странице» под ответом, чтобы найти точную формулировку в исходном документе.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="Совпавшее предложение и кнопка «Проверить эти утверждения»" loading="lazy">
      <figcaption><h3>Проверить утверждение</h3><p>Выделите совпавший фрагмент, чтобы прочитать его в контексте. Используйте «Проверить эти утверждения», чтобы спросить об основаниях ответа.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="Два сохранённых фрагмента, выбранных для сравнения" loading="lazy">
      <figcaption><h3>Сравнить фрагменты</h3><p>Сохраните по одному фрагменту с каждого сайта. В «Сохранённых выдержках» выберите от двух до шести и спросите, чем они различаются. В сравнение попадают только выбранные отрывки и сведения об их источниках.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="Первая остановка в обзорном туре по странице" loading="lazy">
      <figcaption><h3>Читать по разделам</h3><p>Выберите «Проведите меня по этой странице», чтобы переходить между заголовками или страницами PDF. Остановитесь на любом разделе, чтобы задать вопрос о нём.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="Предпросмотр с адресом назначения и окружающим текстом" loading="lazy">
      <figcaption><h3>Предпросмотр ссылки</h3><p>Прежде чем переходить по ссылке, проверьте, куда она ведёт, и прочитайте текст вокруг неё.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="Выделенная область графика трафика, готовая к просмотру" loading="lazy">
      <figcaption><h3>Объяснить область</h3><p>Обведите рамкой график или диаграмму. Проверьте вырез в черновике, прежде чем отправлять его модели, понимающей изображения.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="Прежнее меню выделения без «Копировать и сохранить»" loading="lazy">
      <figcaption>Меню выделения предлагало вопросы и переписывание. Чтобы сохранить цитату с источником, нужен был отдельный шаг.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="Меню «Копировать и сохранить» для выделенного фрагмента" loading="lazy">
      <figcaption><h3>Копировать с источником</h3><p>Выделите текст и откройте «Ещё → Копировать и сохранить». Сохраните цитату вместе с источником, скопируйте в Markdown или сохраните на этом устройстве.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">Перевод и письмо</h2>
      <p class="origin">Выделите текст · Перевести или Проверить</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="Прежняя карточка перевода с одним результатом" loading="lazy">
      <figcaption>Карточка показывала один перевод и поле для уточняющих вопросов.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="Два перевода на английский с примечаниями об употреблении">
      <figcaption><h3>Варианты</h3><p>Что подходит лучше — “atmosphere” или “mood”? Выберите «Варианты», чтобы увидеть разные переводы и случаи их употребления.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="Стандартный перевод с меню «Стиль»" loading="lazy">
      <figcaption><h3>Стандартный перевод</h3><p>Выберите язык и стиль, затем скопируйте результат. Вернитесь к стилю, который вы уже пробовали в этой карточке, чтобы снова увидеть его ответ.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="Словарная статья с определением и примером" loading="lazy">
      <figcaption><h3>Словарь</h3><p>Для слова или фразы до 120 символов выберите «Словарь», и модель даст определение и пример.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="Исходная карточка проверки с единственной правкой" loading="lazy">
      <figcaption>«Проверить» предлагал исправление без выбора стиля изложения.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="Более короткий вариант фразы о парках" loading="lazy">
      <figcaption><h3>Править черновик</h3><p>Сделайте предложение яснее, короче, официальнее или дружелюбнее. В поддерживаемых текстовых полях исходный черновик остаётся на месте, пока вы просматриваете предложение.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="Ранний предпросмотр">
    <div class="row">
      <h2 id="sources-title">Источники и PDF</h2>
      <p class="origin">Сохранённые ссылки · Литература · Просмотрщик PDF</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="Прежний предпросмотр списка ссылок без флажков" loading="lazy">
      <figcaption>Ранний предпросмотр позволял искать ссылки и просматривать по одному адресу за раз.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="Три публичные ссылки, выбранные в списке">
      <figcaption><h3>Сохранить несколько ссылок</h3><p>В «Предпросмотре ссылки» выделяйте несколько ссылок сразу. Храните до 100 публичных ссылок на этом устройстве и копируйте список чтения в Markdown.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="Прежний предпросмотр с одной сохранённой выдержкой" loading="lazy">
      <figcaption>Сохранённые фрагменты включали ссылку на источник, но копировать все ссылки на литературу разом было нельзя.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="Форматы библиографических ссылок и варианты внутритекстовых ссылок" loading="lazy">
      <figcaption><h3>Цитировать фрагмент</h3><p>Копируйте ссылки на литературу в APA, MLA, BibTeX или Markdown. Можно также составить внутритекстовую ссылку. Перед цитированием проверьте имена, даты и номера страниц.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="Иллюстрация в прежнем просмотрщике PDF" loading="lazy">
      <figcaption>Перейдя по ссылке на источник, приходилось самому возвращаться к читаемой странице.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="«К странице 1» под иллюстрацией на странице 3" loading="lazy">
      <figcaption><h3>Вернуться к своей странице</h3><p>Перейдите к иллюстрации или цитате, затем выберите «К странице». В текстовых PDF до 100 страниц WebBrain также может находить уникальные пронумерованные ссылки и английские подписи рисунков или таблиц.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">Разметка скриншотов</h2>
      <p class="origin">Предпросмотр скриншота · Разметка</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="Кнопка «Сохранить как» под скриншотом" loading="lazy">
      <figcaption>Можно было сохранить исходный PNG и открыть его в другом приложении для разметки.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="Выделенный итог, стрелка и закрытый адрес на графике">
      <figcaption><h3>Разметить копию</h3><p>Укажите на всплеск, выделите число или закройте деталь. «Сохранить копию PNG» экспортирует ваши правки. Оригинал и любое изображение, уже прикреплённое к чату, остаются без изменений.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="«Разметка» рядом с «Сохранить как» в предпросмотре" loading="lazy">
      <figcaption><h3>Открыть редактор</h3><p>Выполните /screenshot и выберите «Разметку» рядом с «Сохранить как». Рисовать можно стрелками, а отменять — Ctrl+Z или Cmd+Z.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">Сохранённые запросы</h2>
      <p class="origin">Поле сообщения · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="Прежние подсказки команд для /pr" loading="lazy">
      <figcaption>Набор /pr предлагал существующие команды вроде progress и print. Повторяющийся запрос приходилось вставлять вручную.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="Сохранённые запросы для недельного отчёта и заметок встречи">
      <figcaption><h3>Библиотека запросов</h3><p>Сохраняйте до 50 запросов на этом устройстве. Ищите по названию или фразе из запроса, затем вставляйте нужный в черновик.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="Подсказки команд, включая /prompts" loading="lazy">
      <figcaption><h3>Найти запрос</h3><p>Наберите /prompts, чтобы открыть библиотеку, или добавьте поисковый термин, например /prompts weekly, чтобы сузить результаты.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="Правка инструкций недельного отчёта о трафике" loading="lazy">
      <figcaption><h3>Править инструкции</h3><p>Дайте запросу имя и сохраните инструкции, которые хотите использовать повторно. Позже их можно изменить или удалить.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="Запрос недельного отчёта в поле сообщения" loading="lazy">
      <figcaption><h3>Проверить перед отправкой</h3><p>Выберите «Вставить», чтобы поместить текст в поле сообщения. Поправьте даты или добавьте вопрос по текущей странице, а затем отправьте сами.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">Загрузка видео</h2>
      <p class="origin">Публичные страницы видео · Варианты загрузки</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="Предложение загрузить без меню" loading="lazy">
      <figcaption>Предложение загрузки одним нажатием давало файл по умолчанию.</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="Варианты загрузки публичного видео">
      <figcaption><h3>Качество и аудио</h3><p>Выберите максимум 360p или 720p либо запросите только аудио. Попробуйте меню в этом предпросмотре. Загрузка не начнётся.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="Стрелка рядом с обычным предложением загрузки" loading="lazy">
      <figcaption><h3>Оставить по умолчанию</h3><p>Основная кнопка по-прежнему запрашивает файл по умолчанию. На поддерживаемых публичных записях стрелка появляется, когда встроенная служба загрузки доступна.</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">Изменения в обмене данными</h2>
  <p>«Помочь улучшить WebBrain» по умолчанию отключено. Включить можно при настройке или в «Настройки → Дополнительно». Если включить, подходящие скриншоты сохраняются без маскирования. WebBrain пропускает снимки, когда обнаруживает чувствительные поля или личные беседы. <a href="/privacy">Прочитайте политику конфиденциальности</a>.</p>
  <p class="origin">Эти скриншоты Chrome используют примерные данные и примеры ответов модели. Прежние экраны «Источники и PDF» взяты из предварительной сборки для разработчиков. Меню видео здесь интерактивно, но файл не загрузит.</p>
</section>

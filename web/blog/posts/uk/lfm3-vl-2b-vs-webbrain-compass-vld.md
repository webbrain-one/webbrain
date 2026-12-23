---
title: >
  Liquid LFM3-VL-2B проти WebBrain Compass VLD: бенчмарк у день релізу
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  Ми прогнали нову LFM3-VL-2B від Liquid проти WebBrain Compass VLD Tiny v5, нашого файн-тюна MiniCPM-V-4.7-1B, на 4,857 задачах BenchKit для кожної моделі в ніч запуску LFM3. LFM3 перемагає у шести з дев'яти наборів тестів.
excerpt: >
  LFM3-VL-2B перемагає Compass VLD Tiny v5 у шести з дев'яти загальних наборів тестів зору та тексту, нічия у трьох, і жодної поразки. Compass досі залишається єдиною з двох моделей, яка також є моделлю прийняття рішень. Наступним: VLD на базі LFM3.
titleTag: >
  LFM3-VL-2B проти WebBrain Compass VLD Tiny v5 - Блог WebBrain
ogTitle: >
  Liquid LFM3-VL-2B проти WebBrain Compass VLD: бенчмарк у день релізу
ogDescription: >
  Ті самі завдання, та сама збірка llama.cpp, той самий орендований GPU. LFM3-VL-2B виграє у шести з дев'яти наборах BenchKit проти нашого Compass на базі MiniCPM-V. Compass зберігає одну перевагу: це також модель прийняття рішень.
twitterTitle: >
  LFM3-VL-2B проти WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 задач BenchKit для кожної моделі в день релізу. LFM3 перемагає у зорі та тексті; Compass досі поєднує рішення в одній моделі. Наступним ми побудуємо VLD на базі LFM3.
keywords:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
  - MiniCPM-V-4.7-1B
  - BenchKit
  - vision language model
  - decision model
  - llama.cpp
  - RunPod
tags:
  - Liquid LFM3
  - LFM3-VL-2B
  - d1-2B
  - WebBrain Compass VLD Tiny v5
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  **Liquid випустила LFM3 27 жовтня, і тієї ж ночі ми прогнали LFM3-VL-2B проти WebBrain Compass VLD Tiny v5 — малої локальної моделі всередині WebBrain.** Ті самі завдання, той самий рушій, той самий GPU: 4,857 задач BenchKit для кожної моделі на орендованій RTX A4000. Якщо чесно, Compass програє: LFM3-VL-2B виграє у шести з дев'яти наборах, а Compass — жодного. Compass досі залишається єдиною з двох моделей, яка також є моделлю прийняття рішень, і саме це визначає, що ми будемо робити далі.
---

## Що таке Compass насправді

WebBrain Compass VLD Tiny v5 — не модель, навчена нами з нуля. Це наш файн-тюн [MiniCPM-V-4.7-1B від OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), навчений у два раунди на одній RTX 5090, приблизно 20 годин сумарно:

- **Раунд 1:** один прохід через 344,139 зразків: власні дані скриншотів WebBrain, прив'язка GUI MolmoPoint, траєкторії WebChain і текстовий реліз Compass. LoRA (ранг 64) на кожному лінійному шарі мовної моделі, модуль інтеграції зору та мови навчався повністю, візуальна башта була заморожена.
- **Раунд 2:** ще 51,811 зразків, додано дані рішень про стан сторінки d1, більшу частку тексту та повтор візуальних даних.

Результат — один чекпоінт для трьох задач: зорово-мовна (читання скриншотів, вказівка на елементи), текст і виклики інструментів, і рішення (чи виконано завдання, який варіант відповідає сторінці). Саме це VLD у назві. Повний рецепт наведено у [картці моделі](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5).

## Спершу про розміри

Дві моделі мають різний розмір і по-різному розподіляють параметри. Ці цифри взяті безпосередньо з ваг кожного чекпоінта:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Усього параметрів | 1.55B | 1.92B |
| Мовна модель, шари | 498M | 1,467M |
| Мовна модель, ембедінги та вихідна голова | 508M | 262M |
| Візуальний енкодер | 522M | 164M |
| Проектор зору в мову | 26M | 25M |
| Архітектура мовної моделі | у стилі Qwen3.5-0.8B: 18 шарів Gated DeltaNet + 6 шарів уваги | LFM3: 13 гейтованих коротких згорткових шарів, 5 шарів ковзного вікна та 6 глобальних шарів уваги |

LFM3-VL-2B загалом приблизно на чверть більша. У шари мовної моделі вона вкладає майже втричі більше параметрів, тоді як MiniCPM — приблизно втричі більше у візуальний енкодер. Майте це на увазі нижче: набори з великою часткою тексту вигідніші більшій мовній моделі, а менша декодує швидше.

## Як ми це запускали

- **Інструментарій:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, без інтерфейсу, температура 0, 300 секунд на завдання. Дев'ять наборів: чотири зорові (MMVP, V* Bench, OCRBench, ChartQA) і п'ять текстових (sanity-набір BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro і BANKING77 запускалися на фіксованих зрізах, а BenchKit розподіляє зорові зрізи по категоріях.
- **Рушій:** у день релізу жоден реліз vLLM чи SGLang не міг обслуговувати LFM3-VL, а підтримка llama.cpp була відкритим pull-запитом, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). Ми зібрали цю гілку на поді; того ж дня її влито в llama.cpp. Обидві моделі працювали на цій єдиній збірці, ваги BF16 з візуальними енкодерами F16, 16 запитів одночасно. Compass ми конвертували в GGUF з його об'єднаних ваг власним конвертером llama.cpp.
- **Налаштування:** режим міркування вимкнено в обох. Compass не має режиму міркування, а LFM3 вмикає його типово, тому ми вимкнули його, щоб порівнювати однотипне з однотипним. LFM3 зберегла рекомендований Liquid repeat penalty 1.1; Compass не використовує жодного.
- **Залізо:** одна RTX A4000 16 GB у community cloud RunPod. Вся сесія тривала 121 хвилину, включно з двома збірками llama.cpp, конвертацією, запуском d1-2B нижче та деяким простоєм наприкінці.
- **Перевірка порту:** бали LFM3 з вимкненим міркуванням збігаються з власною карткою моделі Liquid приблизно в межах бала: V* 79.6 проти 80.6, OCRBench 81.5 проти 82.2, ChartQA 82.0 проти 81.4. Ще не випущена підтримка llama.cpp працює коректно.

Обидві моделі відповідали на ідентичні завдання, тому ми порівнюємо їх завдання за завданням. У таблиці наведено парну різницю з її 95% інтервалом, а набір рахується перемогою лише коли цей інтервал цілком лежить по один бік від нуля.

## Результати

<div class="bench-style">
<style>
.bench, .bench-fig { --m-lfm3: #8b83ff; --m-compass: #2dd4bf; --m-d1: #fbbf24; }
[data-theme="light"] .bench, [data-theme="light"] .bench-fig { --m-lfm3: #5b52e8; --m-compass: #0f766e; --m-d1: #a16207; }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; color: var(--text); }
.bench td.w-lfm3 { background: color-mix(in srgb, var(--m-lfm3) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-lfm3); }
.bench td.w-compass { background: color-mix(in srgb, var(--m-compass) 18%, transparent); box-shadow: inset 3px 0 0 var(--m-compass); }
.bench td.w-d1 { background: color-mix(in srgb, var(--m-d1) 20%, transparent); box-shadow: inset 3px 0 0 var(--m-d1); }
.bench .pill { display: inline-block; padding: 1px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.lfm3 { color: var(--text); background: color-mix(in srgb, var(--m-lfm3) 26%, transparent); }
.bench .pill.compass { color: var(--text); background: color-mix(in srgb, var(--m-compass) 26%, transparent); }
.bench .pill.tie { color: var(--text-dim); background: var(--tint-medium); }
.bench-note { color: var(--text-dim); font-size: 13px; margin: -12px 0 24px; }
.bench-fig { margin: 28px 0 36px; }
.bench-fig h3 { margin-bottom: 6px; }
.bench-fig figcaption { color: var(--text-dim); font-size: 14px; line-height: 1.6; margin: 0 0 10px; }
.bench-legend { display: flex; flex-wrap: wrap; gap: 6px 18px; font-size: 13px; color: var(--text-dim); margin: 0 0 8px; }
.bench-legend span { display: inline-flex; align-items: center; gap: 6px; }
.bench-legend i { width: 10px; height: 10px; border-radius: 50%; display: inline-block; }
.bench-legend i.lfm3 { background: var(--m-lfm3); }
.bench-legend i.compass { background: var(--m-compass); }
.bench-legend i.d1 { background: var(--m-d1); }
.bench-legend i.tie { background: var(--text-dim); }
.bench-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: var(--radius); padding: 12px 8px 6px; background: var(--tint-soft-2); }
.bench-scroll svg { display: block; width: 100%; min-width: 600px; height: auto; }
.bench-fig svg text { font-family: inherit; }
.bench-fig .lab { fill: var(--text); font-size: 13px; }
.bench-fig .grp { fill: var(--text-dim); font-size: 11px; font-weight: 700; letter-spacing: .06em; text-transform: uppercase; }
.bench-fig .tick { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val { fill: var(--text-dim); font-size: 12px; }
.bench-fig .val.strong { fill: var(--text); font-weight: 700; }
.bench-fig .grid { stroke: var(--border); stroke-width: 1; }
.bench-fig .zero { stroke: var(--text-dim); stroke-width: 1.5; }
.bench-fig .conn { stroke: var(--text-dim); stroke-width: 1; opacity: .45; }
.bench-fig .f-lfm3 { fill: var(--m-lfm3); } .bench-fig .s-lfm3 { stroke: var(--m-lfm3); }
.bench-fig .f-compass { fill: var(--m-compass); } .bench-fig .s-compass { stroke: var(--m-compass); }
.bench-fig .f-d1 { fill: var(--m-d1); } .bench-fig .s-d1 { stroke: var(--m-d1); }
.bench-fig .f-tie { fill: var(--text-dim); } .bench-fig .s-tie { stroke: var(--text-dim); }
.bench-fig .ci { stroke-width: 2.5; stroke-linecap: round; }
.bench-fig .ci.soft { opacity: .5; }
</style>
</div>

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Набір</th><th class="num">Задач</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Різниця (95% інтервал)</th><th>Вердикт</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">занадто близько</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">занадто близько</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">занадто близько</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B виграє у шести з дев'яти наборах, три — занадто близькі, щоб визначити, а Compass не виграє жодного.** У [додатку](#appendix-charts) ці числа подані у вигляді діаграм.

**Розрив у зорі реальний.** LFM3 випереджає на V* Bench, де запитують про дрібні деталі на зображеннях високої роздільної здатності, на 14 балів; на ChartQA — на 16; на OCRBench — на 9. MMVP, пари зображень, що відрізняються однією деталлю, — нічия. Всередині OCRBench Compass найбільше відстає на питаннях про документи (65.5 проти 80.0), вилученні ключової інформації (64.5 проти 79.0) та рукописній математиці (46.0 проти 70.0). Попереду він на художньому тексті (92.0 проти 84.0). На ChartQA розрив найбільший на машиногенерованих питаннях (74.4 проти 94.2) і досі 13 балів на питаннях, написаних людиною (56.8 проти 69.8).

**Розрив у тексті відповідає розмірам мовних моделей.** LFM3 випереджає на IFEval на 14.6 балів, на MMLU-Pro на 23.7 і на BANKING77 на 6.4. GSM8K — виняток: статистична нічия, Compass трохи попереду з 70.6 проти 68.2.

**Два ефекти інструментарію працюють в обидва боки.** BenchKit рахує і те, і інше неправильними відповідями. LFM3 пише довгі пояснення навіть з вимкненим міркуванням, близько 1,080 токенів на питання MMLU-Pro, і 52 з її 300 відповідей вийшли за ліміт 300 секунд. Compass без repeat penalty потрапляв у цикли повторів, які BenchKit зупиняв: 60 разів на IFEval і 24 на GSM8K. Compass також відповідає дуже коротко, в середньому 63 токени на питання MMLU-Pro, що частково пояснює його низький бал там і частково його швидкість.

**За токеном Compass — швидша модель.** На A4000, по одному запиту за раз, вона декодує 157 токенів за секунду проти 91 у LFM3. Це випливає з меншої мовної моделі, і на машині користувача це важливо: Compass відповідає на запит рішення про стан сторінки приблизно за 0.94 секунди в браузері на RTX 5090.

Ми залишили режим міркування LFM3 вимкненим. Liquid повідомляє про вищі бали з увімкненим (ChartQA 92.7, V* 86.4), ціною значно більшої кількості згенерованих токенів.

## Це загальні бенчмарки, а не задачі WebBrain

Набори BenchKit перевіряють загальні навички зору та тексту. Власні задачі WebBrain вужчі: визначити, чи сторінка показує виконане завдання, вказати на потрібний елемент, обрати потрібний інструмент браузера. Compass налаштований саме під них, і в наших власних оцінках він набирає 120 з 126 на тесті стану сторінки d1 без жодного хибного завершення, а 65.5% його точок потрапляють у межах 0.05 від цілі на нашому наборі візуальної прив'язки. LFM3-VL-2B ми на цих тестах ще не запускали, тож цей пост не вирішує, яка модель краща всередині WebBrain.

## Compass — також модель прийняття рішень

Більша відмінність — у тому, що робить кожен чекпоінт. Compass — це VLD: та сама модель, що читає скриншоти й викликає інструменти, також відповідає на запитання рішень WebBrain. Вона оцінює кожен варіант проходом верифікації так/ні плюс невеликий пробий поверх, усе це в браузері.

Liquid розділяє ці задачі. LFM3-VL-2B — чат-модель зорово-мовного типу, а рішення надає окремий чекпоінт, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), побудований на тій самій основі LFM3-VL-2B. Він повертає калібровані ймовірності для кожного варіанта за один прохід, без генерації тексту. Нині немає єдиної моделі Liquid, яка робить і те, і інше.

Ми також запустили d1-2B через ендпоінт рішень llama.cpp (`/v1/systemone`, підтримка досі у pull-запиті [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)), на чотирьох наборах, які BenchKit може оцінювати в режимі рішень. Ті самі завдання, що й вище:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Набір</th><th class="num">d1-2B (рішення)</th><th class="num">LFM3-VL-2B (чат)</th><th class="num">Compass v5 (чат)</th><th class="num">Помилка калібрування</th><th class="num">Медіанна затримка</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

Найкращий бал у кожному рядку підсвічено. На V* Bench d1-2B і LFM3-VL-2B лежать у межах 95% інтервалу одна одної, тому позначено обидві.

Вибір серед перелічених варіантів — те, для чого створений d1, і це видно. На BANKING77 чат-моделям треба точно написати одну з 77 назв інтентів, тоді як d1 лише має обрати одну. Його ймовірності добре калібровані, а рішення займає від 120 до 190 мілісекунд на A4000, близько 1.9 секунди на великих зображеннях V*. Він програє чат-LFM3 на MMLU-Pro, де допомагає прописування міркувань.

BenchKit не може перевести Compass у режим рішень, бо llama.cpp обслуговує рідні архітектури рішень лише через той ендпоінт. Числа рішень Compass узяті з нашого власного тесту d1 вище.

## Наші висновки

LFM3-VL-2B — явно сильніша основа, ніж MiniCPM-V-4.7-1B, у загальних зорі та тексті, за ціну приблизно на чверть більшої кількості параметрів і десь 60% швидкості декодування. Перевага Compass у тому, що він уже поєднує рішення в тій самій моделі, чого лінійка Liquid не пропонує.

Тож наступний крок — об'єднати дві ідеї: **VLD на базі LFM3**, LFM3-VL-2B, доопрацьована за рецептом Compass (наші дані скриншотів, текстовий реліз Compass і дані рішень d1). Ми це дослідимо, і якщо вона витримає наші власні тести рішень, прив'язки та маршрутизації та працюватиме достатньо швидко в браузері, ми плануємо зробити її типовою локальною моделлю WebBrain після доопрацювання. Liquid уже публікує збірку LFM3-VL-2B в ONNX, що допомагає з шляхом WebGPU.

Тим часом LFM3-VL-2B уже працює в WebBrain як локальна модель через llama.cpp.

## Додаток: діаграми

<figure class="bench-fig" id="chart-difference">
<h3>A. Різниця за наборами</h3>
<figcaption>LFM3-VL-2B мінус Compass v5 у балах, з 95% інтервалом різниці по завданнях. Праворуч від нуля — на користь LFM3. Набір рахується перемогою лише коли його інтервал цілком лежить по один бік від нуля.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Занадто близько, щоб визначити</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B мінус Compass v5 за наборами, з 95% інтервалами" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B мінус Compass v5 за наборами, з 95% інтервалами</title>
<line class="grid" x1="118.0" x2="118.0" y1="18" y2="340"/>
<text class="tick" x="118.0" y="358" text-anchor="middle">−10</text>
<line class="zero" x1="215.8" x2="215.8" y1="18" y2="340"/>
<text class="tick" x="215.8" y="358" text-anchor="middle">0</text>
<line class="grid" x1="313.6" x2="313.6" y1="18" y2="340"/>
<text class="tick" x="313.6" y="358" text-anchor="middle">+10</text>
<line class="grid" x1="411.5" x2="411.5" y1="18" y2="340"/>
<text class="tick" x="411.5" y="358" text-anchor="middle">+20</text>
<line class="grid" x1="509.3" x2="509.3" y1="18" y2="340"/>
<text class="tick" x="509.3" y="358" text-anchor="middle">+30</text>
<line class="grid" x1="607.1" x2="607.1" y1="18" y2="340"/>
<text class="tick" x="607.1" y="358" text-anchor="middle">+40</text>
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass краще</text>
<text class="tick" x="223.8" y="380">LFM3 краще →</text>
<text class="grp" x="0" y="36">Зір</text>
<text class="lab" x="0" y="67.0">MMVP</text>
<line class="ci s-tie" x1="178.6" x2="286.2" y1="63.0" y2="63.0"/>
<circle class="f-tie" cx="232.4" cy="63.0" r="5.5"/>
<text class="val" x="294.2" y="67.0">+1.7</text>
<text class="lab" x="0" y="97.0">V* Bench</text>
<line class="ci s-lfm3" x1="274.5" x2="434.0" y1="93.0" y2="93.0"/>
<circle class="f-lfm3" cx="353.7" cy="93.0" r="5.5"/>
<text class="val strong" x="442.0" y="97.0">+14.1</text>
<text class="lab" x="0" y="127.0">OCRBench</text>
<line class="ci s-lfm3" x1="275.5" x2="330.3" y1="123.0" y2="123.0"/>
<circle class="f-lfm3" cx="302.9" cy="123.0" r="5.5"/>
<text class="val strong" x="338.3" y="127.0">+8.9</text>
<text class="lab" x="0" y="157.0">ChartQA</text>
<line class="ci s-lfm3" x1="347.9" x2="404.6" y1="153.0" y2="153.0"/>
<circle class="f-lfm3" cx="376.2" cy="153.0" r="5.5"/>
<text class="val strong" x="412.6" y="157.0">+16.4</text>
<text class="grp" x="0" y="178">Текст</text>
<text class="lab" x="0" y="209.0">Sanity</text>
<line class="ci s-tie" x1="132.7" x2="612.0" y1="205.0" y2="205.0"/>
<circle class="f-tie" cx="372.3" cy="205.0" r="5.5"/>
<text class="val" x="620.0" y="209.0">+16.0</text>
<text class="lab" x="0" y="239.0">IFEval</text>
<line class="ci s-lfm3" x1="312.7" x2="404.6" y1="235.0" y2="235.0"/>
<circle class="f-lfm3" cx="358.6" cy="235.0" r="5.5"/>
<text class="val strong" x="412.6" y="239.0">+14.6</text>
<text class="lab" x="0" y="269.0">GSM8K</text>
<line class="ci s-tie" x1="143.4" x2="241.3" y1="265.0" y2="265.0"/>
<circle class="f-tie" cx="192.3" cy="265.0" r="5.5"/>
<text class="val" x="249.3" y="269.0">−2.4</text>
<text class="lab" x="0" y="299.0">MMLU-Pro</text>
<line class="ci s-lfm3" x1="383.1" x2="511.2" y1="295.0" y2="295.0"/>
<circle class="f-lfm3" cx="447.6" cy="295.0" r="5.5"/>
<text class="val strong" x="519.2" y="299.0">+23.7</text>
<text class="lab" x="0" y="329.0">BANKING77</text>
<line class="ci s-lfm3" x1="248.1" x2="308.7" y1="325.0" y2="325.0"/>
<circle class="f-lfm3" cx="278.4" cy="325.0" r="5.5"/>
<text class="val strong" x="316.7" y="329.0">+6.4</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-scores">
<h3>B. Бал за наборами</h3>
<figcaption>Точність зі 100 для обох моделей, з 95% інтервалами Вілсона. Числа праворуч — бали обох моделей.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Бал за наборами для обох моделей, з 95% інтервалами Вілсона" xmlns="http://www.w3.org/2000/svg"><title>Бал за наборами для обох моделей, з 95% інтервалами Вілсона</title>
<line class="grid" x1="118.0" x2="118.0" y1="10" y2="298"/>
<text class="tick" x="118.0" y="316" text-anchor="middle">0</text>
<line class="grid" x1="240.5" x2="240.5" y1="10" y2="298"/>
<text class="tick" x="240.5" y="316" text-anchor="middle">25</text>
<line class="grid" x1="363.0" x2="363.0" y1="10" y2="298"/>
<text class="tick" x="363.0" y="316" text-anchor="middle">50</text>
<line class="grid" x1="485.5" x2="485.5" y1="10" y2="298"/>
<text class="tick" x="485.5" y="316" text-anchor="middle">75</text>
<line class="grid" x1="608.0" x2="608.0" y1="10" y2="298"/>
<text class="tick" x="608.0" y="316" text-anchor="middle">100</text>
<text class="lab" x="0" y="30.0">MMVP</text>
<line class="conn" x1="487.0" x2="479.1" y1="26.0" y2="26.0"/>
<line class="ci soft s-lfm3" x1="462.0" x2="509.5" y1="21.0" y2="21.0"/>
<circle class="f-lfm3" cx="487.0" cy="21.0" r="5"/>
<line class="ci soft s-compass" x1="453.2" x2="501.7" y1="31.0" y2="31.0"/>
<circle class="f-compass" cx="479.1" cy="31.0" r="5"/>
<text class="val f-lfm3" x="622" y="30.0">75.3</text>
<text class="val f-compass" x="668" y="30.0">73.7</text>
<text class="lab" x="0" y="62.0">V* Bench</text>
<line class="conn" x1="508.0" x2="438.5" y1="58.0" y2="58.0"/>
<line class="ci soft s-lfm3" x1="477.2" x2="533.0" y1="53.0" y2="53.0"/>
<circle class="f-lfm3" cx="508.0" cy="53.0" r="5"/>
<line class="ci soft s-compass" x1="404.6" x2="469.8" y1="63.0" y2="63.0"/>
<circle class="f-compass" cx="438.5" cy="63.0" r="5"/>
<text class="val f-lfm3" x="622" y="62.0">79.6</text>
<text class="val f-compass" x="668" y="62.0">65.4</text>
<text class="lab" x="0" y="94.0">OCRBench</text>
<line class="conn" x1="517.3" x2="473.7" y1="90.0" y2="90.0"/>
<line class="ci soft s-lfm3" x1="505.1" x2="528.6" y1="85.0" y2="85.0"/>
<circle class="f-lfm3" cx="517.3" cy="85.0" r="5"/>
<line class="ci soft s-compass" x1="460.0" x2="487.0" y1="95.0" y2="95.0"/>
<circle class="f-compass" cx="473.7" cy="95.0" r="5"/>
<text class="val f-lfm3" x="622" y="94.0">81.5</text>
<text class="val f-compass" x="668" y="94.0">72.6</text>
<text class="lab" x="0" y="126.0">ChartQA</text>
<line class="conn" x1="519.8" x2="439.4" y1="122.0" y2="122.0"/>
<line class="ci soft s-lfm3" x1="507.6" x2="531.1" y1="117.0" y2="117.0"/>
<circle class="f-lfm3" cx="519.8" cy="117.0" r="5"/>
<line class="ci soft s-compass" x1="424.7" x2="453.7" y1="127.0" y2="127.0"/>
<circle class="f-compass" cx="439.4" cy="127.0" r="5"/>
<text class="val f-lfm3" x="622" y="126.0">82.0</text>
<text class="val f-compass" x="668" y="126.0">65.6</text>
<text class="lab" x="0" y="158.0">Sanity</text>
<line class="conn" x1="431.6" x2="353.2" y1="154.0" y2="154.0"/>
<line class="ci soft s-lfm3" x1="336.1" x2="509.0" y1="149.0" y2="149.0"/>
<circle class="f-lfm3" cx="431.6" cy="149.0" r="5"/>
<line class="ci soft s-compass" x1="265.0" x2="443.9" y1="159.0" y2="159.0"/>
<circle class="f-compass" cx="353.2" cy="159.0" r="5"/>
<text class="val f-lfm3" x="622" y="158.0">64.0</text>
<text class="val f-compass" x="668" y="158.0">48.0</text>
<text class="lab" x="0" y="190.0">IFEval</text>
<line class="conn" x1="458.5" x2="387.0" y1="186.0" y2="186.0"/>
<line class="ci soft s-lfm3" x1="438.9" x2="476.7" y1="181.0" y2="181.0"/>
<circle class="f-lfm3" cx="458.5" cy="181.0" r="5"/>
<line class="ci soft s-compass" x1="366.4" x2="407.1" y1="191.0" y2="191.0"/>
<circle class="f-compass" cx="387.0" cy="191.0" r="5"/>
<text class="val f-lfm3" x="622" y="190.0">69.5</text>
<text class="val f-compass" x="668" y="190.0">54.9</text>
<text class="lab" x="0" y="222.0">GSM8K</text>
<line class="conn" x1="452.2" x2="463.9" y1="218.0" y2="218.0"/>
<line class="ci soft s-lfm3" x1="431.6" x2="471.3" y1="213.0" y2="213.0"/>
<circle class="f-lfm3" cx="452.2" cy="213.0" r="5"/>
<line class="ci soft s-compass" x1="443.9" x2="482.6" y1="223.0" y2="223.0"/>
<circle class="f-compass" cx="463.9" cy="223.0" r="5"/>
<text class="val f-lfm3" x="622" y="222.0">68.2</text>
<text class="val f-compass" x="668" y="222.0">70.6</text>
<text class="lab" x="0" y="254.0">MMLU-Pro</text>
<line class="conn" x1="346.8" x2="230.7" y1="250.0" y2="250.0"/>
<line class="ci soft s-lfm3" x1="319.4" x2="374.3" y1="245.0" y2="245.0"/>
<circle class="f-lfm3" cx="346.8" cy="245.0" r="5"/>
<line class="ci soft s-compass" x1="209.1" x2="255.7" y1="255.0" y2="255.0"/>
<circle class="f-compass" cx="230.7" cy="255.0" r="5"/>
<text class="val f-lfm3" x="622" y="254.0">46.7</text>
<text class="val f-compass" x="668" y="254.0">23.0</text>
<text class="lab" x="0" y="286.0">BANKING77</text>
<line class="conn" x1="304.2" x2="272.8" y1="282.0" y2="282.0"/>
<line class="ci soft s-lfm3" x1="289.5" x2="318.9" y1="277.0" y2="277.0"/>
<circle class="f-lfm3" cx="304.2" cy="277.0" r="5"/>
<line class="ci soft s-compass" x1="259.1" x2="287.0" y1="287.0" y2="287.0"/>
<circle class="f-compass" cx="272.8" cy="287.0" r="5"/>
<text class="val f-lfm3" x="622" y="286.0">38.0</text>
<text class="val f-compass" x="668" y="286.0">31.6</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-categories">
<h3>C. Всередині зорових наборів</h3>
<figcaption>Категорії, які звітують OCRBench, ChartQA і V* Bench, зі 100. У межах кожного набору спершу рядки, де Compass відстає найбільше.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Бали за категоріями всередині OCRBench, ChartQA і V* Bench для обох моделей" xmlns="http://www.w3.org/2000/svg"><title>Бали за категоріями всередині OCRBench, ChartQA і V* Bench для обох моделей</title>
<line class="grid" x1="206.0" x2="206.0" y1="6" y2="540"/>
<text class="tick" x="206.0" y="558" text-anchor="middle">0</text>
<line class="grid" x1="323.0" x2="323.0" y1="6" y2="540"/>
<text class="tick" x="323.0" y="558" text-anchor="middle">25</text>
<line class="grid" x1="440.0" x2="440.0" y1="6" y2="540"/>
<text class="tick" x="440.0" y="558" text-anchor="middle">50</text>
<line class="grid" x1="557.0" x2="557.0" y1="6" y2="540"/>
<text class="tick" x="557.0" y="558" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="540"/>
<text class="tick" x="674.0" y="558" text-anchor="middle">100</text>
<text class="grp" x="0" y="20">OCRBench</text>
<text class="lab" x="0" y="44.5">Рукописна математика</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Питання про документи</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Вилучення ключової інформації</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Несемантичний текст</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">Рукописний текст</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">Звичайний текст</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">Незвичайний текст</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">Питання про текст на сцені</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Рядки цифр</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">Художній текст</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">Машиногенеровані питання</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">Питання, написані людиною</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">Атрибути об'єктів</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">Відносне розташування</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B у режимі рішень</h3>
<figcaption>Модель рішень Liquid поряд з обома чат-моделями на тих самих завданнях, зі 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (режим рішень)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B у режимі рішень поряд з LFM3-VL-2B та Compass v5 у чат-режимі" xmlns="http://www.w3.org/2000/svg"><title>d1-2B у режимі рішень поряд з LFM3-VL-2B та Compass v5 у чат-режимі</title>
<line class="grid" x1="118.0" x2="118.0" y1="6" y2="214"/>
<text class="tick" x="118.0" y="232" text-anchor="middle">0</text>
<line class="grid" x1="257.0" x2="257.0" y1="6" y2="214"/>
<text class="tick" x="257.0" y="232" text-anchor="middle">25</text>
<line class="grid" x1="396.0" x2="396.0" y1="6" y2="214"/>
<text class="tick" x="396.0" y="232" text-anchor="middle">50</text>
<line class="grid" x1="535.0" x2="535.0" y1="6" y2="214"/>
<text class="tick" x="535.0" y="232" text-anchor="middle">75</text>
<line class="grid" x1="674.0" x2="674.0" y1="6" y2="214"/>
<text class="tick" x="674.0" y="232" text-anchor="middle">100</text>
<text class="lab" x="0" y="28.0">MMVP</text>
<rect class="f-d1" x="118.0" y="6.0" width="448.7" height="10" rx="3"/>
<text class="val" x="571.7" y="15.0">80.7</text>
<rect class="f-lfm3" x="118.0" y="19.0" width="418.7" height="10" rx="3"/>
<text class="val" x="541.7" y="28.0">75.3</text>
<rect class="f-compass" x="118.0" y="32.0" width="409.8" height="10" rx="3"/>
<text class="val" x="532.8" y="41.0">73.7</text>
<text class="lab" x="0" y="80.0">V* Bench</text>
<rect class="f-d1" x="118.0" y="58.0" width="459.8" height="10" rx="3"/>
<text class="val" x="582.8" y="67.0">82.7</text>
<rect class="f-lfm3" x="118.0" y="71.0" width="442.6" height="10" rx="3"/>
<text class="val" x="565.6" y="80.0">79.6</text>
<rect class="f-compass" x="118.0" y="84.0" width="363.6" height="10" rx="3"/>
<text class="val" x="486.6" y="93.0">65.4</text>
<text class="lab" x="0" y="132.0">MMLU-Pro</text>
<rect class="f-d1" x="118.0" y="110.0" width="177.9" height="10" rx="3"/>
<text class="val" x="300.9" y="119.0">32.0</text>
<rect class="f-lfm3" x="118.0" y="123.0" width="259.7" height="10" rx="3"/>
<text class="val" x="382.7" y="132.0">46.7</text>
<rect class="f-compass" x="118.0" y="136.0" width="127.9" height="10" rx="3"/>
<text class="val" x="250.9" y="145.0">23.0</text>
<text class="lab" x="0" y="184.0">BANKING77</text>
<rect class="f-d1" x="118.0" y="162.0" width="481.5" height="10" rx="3"/>
<text class="val" x="604.5" y="171.0">86.6</text>
<rect class="f-lfm3" x="118.0" y="175.0" width="211.3" height="10" rx="3"/>
<text class="val" x="334.3" y="184.0">38.0</text>
<rect class="f-compass" x="118.0" y="188.0" width="175.7" height="10" rx="3"/>
<text class="val" x="298.7" y="197.0">31.6</text>
</svg>
</div>
</figure>

Теги: #WebBrain #LFM3 #LiquidAI #CompassVLD #MiniCPM #BenchKit #VisionLanguage #DecisionModels #llamacpp #RunPod

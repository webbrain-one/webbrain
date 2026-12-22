---
title: >
  Liquid LFM3-VL-2B против WebBrain Compass VLD: бенчмарк в день релиза
slug: lfm3-vl-2b-vs-webbrain-compass-vld
sortOrder: -420
date: 2026-10-28
readTime: 8 min read
description: >
  Мы прогнали новый LFM3-VL-2B от Liquid против WebBrain Compass VLD Tiny v5 — нашего файн-тюна MiniCPM-V-4.7-1B — на 4,857 задачах BenchKit для каждой модели в ночь релиза LFM3. LFM3 выигрывает шесть из девяти наборов.
excerpt: >
  LFM3-VL-2B обгоняет Compass VLD Tiny v5 в шести из девяти общих наборов на зрение и текст, ещё в трёх ничья, и не проигрывает ни в одном. Compass при этом остаётся единственной из двух моделью, которая также принимает решения. Следующий шаг: VLD на базе LFM3.
titleTag: >
  LFM3-VL-2B против WebBrain Compass VLD Tiny v5 - Блог WebBrain
ogTitle: >
  Liquid LFM3-VL-2B против WebBrain Compass VLD: бенчмарк в день релиза
ogDescription: >
  Те же задачи, та же сборка llama.cpp, та же арендованная видеокарта. LFM3-VL-2B выигрывает шесть из девяти наборов BenchKit у нашего Compass на базе MiniCPM-V. У Compass остаётся одно преимущество: это также модель принятия решений.
twitterTitle: >
  LFM3-VL-2B против WebBrain Compass VLD Tiny v5
twitterDescription: >
  4,857 задач BenchKit на модель в день релиза. LFM3 выигрывает на зрении и тексте; Compass по-прежнему объединяет решения в той же модели. Следующим мы построим VLD на базе LFM3.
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
  **Liquid выпустила LFM3 27 октября, и в ту же ночь мы сравнили LFM3-VL-2B с WebBrain Compass VLD Tiny v5 — маленькой локальной моделью внутри WebBrain.** Те же задачи, тот же движок, та же видеокарта: 4,857 задач BenchKit на модель на арендованной RTX A4000. Если честно, Compass проигрывает: LFM3-VL-2B выигрывает шесть из девяти наборов, а Compass — ни одного. Compass при этом остаётся единственной из двух моделью, которая также принимает решения, и это определяет, что мы будем строить дальше.
---

## Что такое Compass на самом деле

WebBrain Compass VLD Tiny v5 — не модель, которую мы обучили с нуля. Это наш файн-тюн [MiniCPM-V-4.7-1B от OpenBMB](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B), обученный в два раунда на одной RTX 5090, примерно за 20 часов суммарно:

- **Раунд 1:** один проход по 344,139 примерам: собственные скриншотные данные WebBrain, разметка GUI MolmoPoint, траектории WebChain и текстовый релиз Compass. LoRA (ранг 64) на каждом линейном слое языковой модели, визуально-языковой объединитель обучен полностью, визуальная башня заморожена.
- **Раунд 2:** ещё 51,811 примеров, добавлены данные решений о состоянии страницы d1, бо́льшая доля текста и повтор визуальных данных.

Результат — один чекпойнт для трёх задач: зрение и язык (чтение скриншотов, указание на элементы), текст и вызовы инструментов, и решения (задача выполнена или нет, какой вариант соответствует странице). Отсюда VLD в названии. Полная рецептура — в [карточке модели](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5).

## Сначала о размерах

Две модели не одного размера, и параметры в них распределены по-разному. Эти подсчёты взяты напрямую из весов каждого чекпойнта:

| | Compass VLD Tiny v5 (MiniCPM-V-4.7-1B) | LFM3-VL-2B |
| --- | ---: | ---: |
| Общие параметры | 1.55B | 1.92B |
| Языковая модель, слои | 498M | 1,467M |
| Языковая модель, эмбеддинги и выходная голова | 508M | 262M |
| Визуальный энкодер | 522M | 164M |
| Проекция «зрение — язык» | 26M | 25M |
| Устройство языковой модели | В стиле Qwen3.5-0.8B: 18 слоёв Gated DeltaNet + 6 слоёв внимания | LFM3: 13 гейтированных коротких свёрток, 5 слоёв внимания со скользящим окном и 6 глобальных слоёв внимания |

LFM3-VL-2B в целом примерно на четверть больше. В слои языковой модели у неё уходит почти втрое больше параметров, тогда как MiniCPM вкладывает примерно втрое больше в визуальный энкодер. Держите это в виду ниже: наборы с упором на текст благоприятствуют большей языковой модели, а меньшая декодирует быстрее.

## Как мы это проводили

- **Инструмент:** [BenchKit](https://github.com/DogukanUrker/BenchKit) v0.2.1, без интерфейса, температура 0, 300 секунд на задачу. Девять наборов: четыре визуальных (MMVP, V* Bench, OCRBench, ChartQA) и пять текстовых (sanity-набор BenchKit, IFEval, GSM8K, MMLU-Pro, BANKING77). ChartQA, GSM8K, MMLU-Pro и BANKING77 прогонялись на фиксированных срезах, а BenchKit распределяет визуальные срезы по категориям.
- **Движок:** в день релиза ни один выпуск vLLM или SGLang не умел обслуживать LFM3-VL, а поддержка в llama.cpp была открытым пул-реквестом, [#31252](https://github.com/ggml-org/llama.cpp/pull/31252). Мы собрали эту ветку прямо на поде; позже в тот же день её влили в llama.cpp. Обе модели работали на этой единственной сборке: веса BF16 с визуальными энкодерами F16, 16 запросов в полёте. Compass мы сконвертировали в GGUF из смерженных весов собственным конвертером llama.cpp.
- **Настройки:** размышление выключено у обеих. У Compass нет режима размышления, а LFM3 включает его по умолчанию, поэтому мы его выключили, чтобы сравнивать сопоставимое с сопоставимым. LFM3 сохранил рекомендуемый Liquid штраф за повторения 1.1; Compass его не использует.
- **Оборудование:** одна RTX A4000 16 GB в community cloud RunPod. Вся сессия заняла 121 минуту, включая две сборки llama.cpp, конвертацию, прогон d1-2B ниже по тексту и немного простоя в конце.
- **Проверка порта:** результаты LFM3 с выключенным размышлением сходятся с карточкой модели Liquid в пределах примерно одного балла: V* 79.6 vs 80.6, OCRBench 81.5 vs 82.2, ChartQA 82.0 vs 81.4. Предварительная поддержка в llama.cpp ведёт себя корректно.

Обе модели отвечали на одинаковые задачи, поэтому мы сравниваем их задача за задачей. В таблице указана парная разница с её 95% интервалом, и набор считается выигранным, только если этот интервал целиком остаётся по одну сторону от нуля.

## Результаты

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
<th>Набор</th><th class="num">Задачи</th><th class="num">LFM3-VL-2B</th><th class="num">Compass v5</th><th>Разница (95% интервал)</th><th>Вердикт</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num">300</td><td class="num">75.3</td><td class="num">73.7</td><td>+1.7 (−3.8 to +7.2)</td><td><span class="pill tie">слишком близко</span></td></tr>
<tr><td>V* Bench</td><td class="num">191</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td>+14.1 (+6.0 to +22.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>OCRBench</td><td class="num">1,000</td><td class="num win w-lfm3">81.5</td><td class="num">72.6</td><td>+8.9 (+6.1 to +11.7)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>ChartQA</td><td class="num">1,000</td><td class="num win w-lfm3">82.0</td><td class="num">65.6</td><td>+16.4 (+13.5 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>Sanity</td><td class="num">25</td><td class="num">64.0</td><td class="num">48.0</td><td>+16.0 (−8.5 to +40.5)</td><td><span class="pill tie">слишком близко</span></td></tr>
<tr><td>IFEval</td><td class="num">541</td><td class="num win w-lfm3">69.5</td><td class="num">54.9</td><td>+14.6 (+9.9 to +19.3)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>GSM8K</td><td class="num">500</td><td class="num">68.2</td><td class="num">70.6</td><td>−2.4 (−7.4 to +2.6)</td><td><span class="pill tie">слишком близко</span></td></tr>
<tr><td>MMLU-Pro</td><td class="num">300</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td>+23.7 (+17.1 to +30.2)</td><td><span class="pill lfm3">LFM3</span></td></tr>
<tr><td>BANKING77</td><td class="num">1,000</td><td class="num win w-lfm3">38.0</td><td class="num">31.6</td><td>+6.4 (+3.3 to +9.5)</td><td><span class="pill lfm3">LFM3</span></td></tr>
</tbody>
</table>
</div>

**LFM3-VL-2B выигрывает шесть из девяти наборов, три — слишком близко для вывода, а Compass не выигрывает ни одного.** В [приложении](#appendix-charts) эти числа представлены в виде графиков.

**Разрыв в зрении реален.** LFM3 ведёт в V* Bench, где спрашивают о мелких деталях изображений высокого разрешения, с отрывом в 14 баллов; в ChartQA — на 16; в OCRBench — на 9. MMVP, пары изображений, отличающиеся одной деталью, — ничья. Внутри OCRBench Compass сильнее всего отстаёт в вопросах по документам (65.5 vs 80.0), извлечении ключевой информации (64.5 vs 79.0) и рукописной математике (46.0 vs 70.0). Он впереди в художественном тексте (92.0 vs 84.0). В ChartQA разрыв наибольший на машиногенерированных вопросах (74.4 vs 94.2) и всё ещё 13 баллов на написанных человеком (56.8 vs 69.8).

**Разрыв в тексте следует размерам языковых моделей.** LFM3 ведёт в IFEval на 14.6 балла, в MMLU-Pro на 23.7 и в BANKING77 на 6.4. Исключение — GSM8K: статистическая ничья, Compass чуть впереди, 70.6 против 68.2.

**Два эффекта инструмента работают в обе стороны.** BenchKit засчитывает оба как неверные ответы. LFM3 пишет длинные объяснения даже с выключенным размышлением — около 1,080 токенов на вопрос MMLU-Pro, и 52 из её 300 ответов вышли за лимит 300 секунд. Compass без штрафа за повторения попадал в циклы повторений, которые останавливал BenchKit: 60 раз в IFEval и 24 в GSM8K. Compass также отвечает очень кратко — в среднем 63 токена на вопрос MMLU-Pro, что отчасти объясняет его низкий балл там и отчасти его скорость.

**На токен Compass — более быстрая модель.** На A4000, по одному запросу за раз, она декодирует 157 токенов в секунду против 91 у LFM3. Это следует из меньшей языковой модели, и на машине пользователя это важно: Compass отвечает на запрос решения о состоянии страницы примерно за 0.94 секунды в браузере на RTX 5090.

Мы оставили режим размышления LFM3 выключенным. Liquid сообщает о более высоких результатах с ним (ChartQA 92.7, V* 86.4), ценой заметно большего числа генерируемых токенов.

## Это общие бенчмарки, а не задачи WebBrain

Наборы BenchKit проверяют общие навыки зрения и текста. Собственные задачи WebBrain уже: решить, показывает ли страница завершённую задачу, указать на нужный элемент, выбрать подходящий инструмент браузера. Compass настроен ровно под них, и по нашим собственным оценкам набирает 120 из 126 в тесте состояний страницы d1 с нулём ложных завершений, а 65.5% его попаданий лежат в пределах 0.05 от цели на нашем наборе визуального граундинга. LFM3-VL-2B на этих тестах мы ещё не прогоняли, так что этот пост не решает, какая модель лучше внутри WebBrain.

## Compass — также модель принятия решений

Большая разница — в том, что делает каждый чекпойнт. Compass — это VLD: та же модель, что читает скриншоты и вызывает инструменты, отвечает и на вопросы WebBrain о решениях. Она оценивает каждый вариант проходом проверки «да/нет» плюс небольшая надстройка-пробник поверх, и всё это прямо в браузере.

Liquid разделяет эти задачи. LFM3-VL-2B — чат-модель «зрение-язык», а решения даёт отдельный чекпойнт, [d1-2B](https://huggingface.co/LiquidAI/d1-2B), построенный на той же основе LFM3-VL-2B. Он возвращает откалиброванные вероятности для каждого варианта за один проход, без генерации текста. Сегодня у Liquid нет единой модели, которая делала бы и то и другое.

Мы также прогнали d1-2B — через эндпоинт решений llama.cpp (`/v1/systemone`, поддержка всё ещё в пул-реквесте [#31275](https://github.com/ggml-org/llama.cpp/pull/31275)) — на четырёх наборов, которые BenchKit умеет оценивать в режиме решений. Те же задачи, что выше:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Набор</th><th class="num">d1-2B (решения)</th><th class="num">LFM3-VL-2B (чат)</th><th class="num">Compass v5 (чат)</th><th class="num">Ошибка калибровки</th><th class="num">Медианная задержка</th>
</tr></thead>
<tbody>
<tr><td>MMVP</td><td class="num win w-d1">80.7</td><td class="num">75.3</td><td class="num">73.7</td><td class="num">0.045</td><td class="num">119 ms</td></tr>
<tr><td>V* Bench</td><td class="num win w-d1">82.7</td><td class="num win w-lfm3">79.6</td><td class="num">65.4</td><td class="num">0.073</td><td class="num">1,930 ms</td></tr>
<tr><td>MMLU-Pro</td><td class="num">32.0</td><td class="num win w-lfm3">46.7</td><td class="num">23.0</td><td class="num">0.048</td><td class="num">130 ms</td></tr>
<tr><td>BANKING77</td><td class="num win w-d1">86.6</td><td class="num">38.0</td><td class="num">31.6</td><td class="num">0.058</td><td class="num">186 ms</td></tr>
</tbody>
</table>
</div>

Лучший результат в каждой строке выделен. В V* Bench d1-2B и LFM3-VL-2B находятся в пределах 95% интервалов друг друга, поэтому выделены обе.

Выбор из перечисленных вариантов — ровно то, для чего построен d1, и это видно. В BANKING77 чат-моделям нужно точно записать одно из 77 названий интентов, тогда как d1 достаточно просто выбрать одно. Его вероятности хорошо откалиброваны, а решение занимает от 120 до 190 миллисекунд на A4000 и около 1.9 секунды на больших изображениях V*. Он проигрывает чат-режиму LFM3 в MMLU-Pro, где помогает прописывание рассуждения.

BenchKit не может перевести Compass в режим решений, потому что llama.cpp обслуживает через этот эндпоинт только нативные архитектуры принятия решений. Числа решений Compass взяты из нашего собственного теста d1 выше.

## Наши выводы

LFM3-VL-2B — явно более сильная база, чем MiniCPM-V-4.7-1B, на общих задачах зрения и текста, ценой примерно на четверть большего числа параметров и примерно 60% скорости декодирования. Преимущество Compass в том, что он уже объединяет решения в той же модели, чего линейка Liquid не делает.

Так что следующий шаг — объединить две идеи: **VLD на базе LFM3**, то есть LFM3-VL-2B, дообученный по рецепту Compass (наши скриншотные данные, текстовый релиз Compass и данные решений d1). Мы этим займёмся, и если он выдержит наши собственные тесты на решения, граундинг и маршрутизацию и будет работать в браузере достаточно быстро, мы рассчитываем сделать его локальной моделью WebBrain по умолчанию после дообучения. Liquid уже публикует ONNX-сборку LFM3-VL-2B, что помогает на пути WebGPU.

А тем временем LFM3-VL-2B уже работает в WebBrain как локальная модель через llama.cpp.

## Приложение: графики

<figure class="bench-fig" id="chart-difference">
<h3>A. Разница по наборам</h3>
<figcaption>LFM3-VL-2B минус Compass v5 в баллах, с 95% интервалом попарной разницы на задачу. Правее нуля благоприятствует LFM3. Набор считается выигранным, только если его интервал целиком остаётся по одну сторону от нуля.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="tie"></i>Слишком близко для вывода</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 392" role="img" aria-label="LFM3-VL-2B minus Compass v5 per suite, with 95% intervals" xmlns="http://www.w3.org/2000/svg"><title>LFM3-VL-2B минус Compass v5 по наборам, с 95% интервалами</title>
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
<text class="tick" x="207.8" y="380" text-anchor="end">← Compass лучше</text>
<text class="tick" x="223.8" y="380">LFM3 лучше →</text>
<text class="grp" x="0" y="36">Зрение</text>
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
<h3>B. Баллы по наборам</h3>
<figcaption>Точность из 100 у обеих моделей, с 95% интервалами Вильсона. Числа справа — это два результата.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 328" role="img" aria-label="Score per suite for both models, with 95% Wilson intervals" xmlns="http://www.w3.org/2000/svg"><title>Баллы по наборам для обеих моделей, с 95% интервалами Вильсона</title>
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
<h3>C. Внутри визуальных наборов</h3>
<figcaption>Категории, которые выдают OCRBench, ChartQA и V* Bench, из 100. Внутри каждого набора сначала идут строки, где Compass отстаёт сильнее всего.</figcaption>
<div class="bench-legend"><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 566" role="img" aria-label="Per-category scores inside OCRBench, ChartQA and V* Bench for both models" xmlns="http://www.w3.org/2000/svg"><title>Результаты по категориям внутри OCRBench, ChartQA и V* Bench для обеих моделей</title>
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
<text class="lab" x="0" y="44.5">Рукописная математика</text>
<rect class="f-lfm3" x="206.0" y="30.0" width="327.6" height="9" rx="3"/>
<text class="val" x="538.6" y="38.0">70.0</text>
<rect class="f-compass" x="206.0" y="42.0" width="215.3" height="9" rx="3"/>
<text class="val" x="426.3" y="50.0">46.0</text>
<text class="lab" x="0" y="77.5">Вопросы по документам</text>
<rect class="f-lfm3" x="206.0" y="63.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="71.0">80.0</text>
<rect class="f-compass" x="206.0" y="75.0" width="306.5" height="9" rx="3"/>
<text class="val" x="517.5" y="83.0">65.5</text>
<text class="lab" x="0" y="110.5">Извлечение ключевой информации</text>
<rect class="f-lfm3" x="206.0" y="96.0" width="369.7" height="9" rx="3"/>
<text class="val" x="580.7" y="104.0">79.0</text>
<rect class="f-compass" x="206.0" y="108.0" width="301.9" height="9" rx="3"/>
<text class="val" x="512.9" y="116.0">64.5</text>
<text class="lab" x="0" y="143.5">Несемантический текст</text>
<rect class="f-lfm3" x="206.0" y="129.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="137.0">88.0</text>
<rect class="f-compass" x="206.0" y="141.0" width="365.0" height="9" rx="3"/>
<text class="val" x="576.0" y="149.0">78.0</text>
<text class="lab" x="0" y="176.5">Рукописный текст</text>
<rect class="f-lfm3" x="206.0" y="162.0" width="374.4" height="9" rx="3"/>
<text class="val" x="585.4" y="170.0">80.0</text>
<rect class="f-compass" x="206.0" y="174.0" width="337.0" height="9" rx="3"/>
<text class="val" x="548.0" y="182.0">72.0</text>
<text class="lab" x="0" y="209.5">Обычный текст</text>
<rect class="f-lfm3" x="206.0" y="195.0" width="449.3" height="9" rx="3"/>
<text class="val" x="660.3" y="203.0">96.0</text>
<rect class="f-compass" x="206.0" y="207.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="215.0">90.0</text>
<text class="lab" x="0" y="242.5">Нерегулярный текст</text>
<rect class="f-lfm3" x="206.0" y="228.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="236.0">90.0</text>
<rect class="f-compass" x="206.0" y="240.0" width="421.2" height="9" rx="3"/>
<text class="val" x="632.2" y="248.0">90.0</text>
<text class="lab" x="0" y="275.5">Вопросы по тексту на сцене</text>
<rect class="f-lfm3" x="206.0" y="261.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="269.0">82.5</text>
<rect class="f-compass" x="206.0" y="273.0" width="386.1" height="9" rx="3"/>
<text class="val" x="597.1" y="281.0">82.5</text>
<text class="lab" x="0" y="308.5">Цифровые строки</text>
<rect class="f-lfm3" x="206.0" y="294.0" width="402.5" height="9" rx="3"/>
<text class="val" x="613.5" y="302.0">86.0</text>
<rect class="f-compass" x="206.0" y="306.0" width="411.8" height="9" rx="3"/>
<text class="val" x="622.8" y="314.0">88.0</text>
<text class="lab" x="0" y="341.5">Художественный текст</text>
<rect class="f-lfm3" x="206.0" y="327.0" width="393.1" height="9" rx="3"/>
<text class="val" x="604.1" y="335.0">84.0</text>
<rect class="f-compass" x="206.0" y="339.0" width="430.6" height="9" rx="3"/>
<text class="val" x="641.6" y="347.0">92.0</text>
<text class="grp" x="0" y="374">ChartQA</text>
<text class="lab" x="0" y="398.5">Машиногенерированные вопросы</text>
<rect class="f-lfm3" x="206.0" y="384.0" width="440.9" height="9" rx="3"/>
<text class="val" x="651.9" y="392.0">94.2</text>
<rect class="f-compass" x="206.0" y="396.0" width="348.2" height="9" rx="3"/>
<text class="val" x="559.2" y="404.0">74.4</text>
<text class="lab" x="0" y="431.5">Написанные человеком вопросы</text>
<rect class="f-lfm3" x="206.0" y="417.0" width="326.7" height="9" rx="3"/>
<text class="val" x="537.7" y="425.0">69.8</text>
<rect class="f-compass" x="206.0" y="429.0" width="265.8" height="9" rx="3"/>
<text class="val" x="476.8" y="437.0">56.8</text>
<text class="grp" x="0" y="464">V* Bench</text>
<text class="lab" x="0" y="488.5">Атрибуты объектов</text>
<rect class="f-lfm3" x="206.0" y="474.0" width="386.6" height="9" rx="3"/>
<text class="val" x="597.6" y="482.0">82.6</text>
<rect class="f-compass" x="206.0" y="486.0" width="313.6" height="9" rx="3"/>
<text class="val" x="524.6" y="494.0">67.0</text>
<text class="lab" x="0" y="521.5">Относительное расположение</text>
<rect class="f-lfm3" x="206.0" y="507.0" width="351.0" height="9" rx="3"/>
<text class="val" x="562.0" y="515.0">75.0</text>
<rect class="f-compass" x="206.0" y="519.0" width="295.8" height="9" rx="3"/>
<text class="val" x="506.8" y="527.0">63.2</text>
</svg>
</div>
</figure>

<figure class="bench-fig" id="chart-decisions">
<h3>D. d1-2B в режиме решений</h3>
<figcaption>Модель решений Liquid рядом с обеими чат-моделями на тех же задачах, из 100.</figcaption>
<div class="bench-legend"><span><i class="d1"></i>d1-2B (режим решений)</span><span><i class="lfm3"></i>LFM3-VL-2B</span><span><i class="compass"></i>Compass VLD Tiny v5</span></div>
<div class="bench-scroll">
<svg viewBox="0 0 720 240" role="img" aria-label="d1-2B in decision mode next to LFM3-VL-2B and Compass v5 in chat mode" xmlns="http://www.w3.org/2000/svg"><title>d1-2B в режиме решений рядом с LFM3-VL-2B и Compass v5 в чат-режиме</title>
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

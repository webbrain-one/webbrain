---
title: >
  WebBrain Compass Tiny v2: маленька модель, точніша маршрутизація інструментів
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  Познайомтеся з WebBrain Compass Tiny v2 — нашою моделлю маршрутизації інструментів на базі MiniCPM5-2B. Порівняйте її результати в об'єднаному BF16 форматі з 11 іншими моделями, включно з більшими еталонними моделями.
excerpt: >
  Створена на базі MiniCPM5-2B, Compass Tiny v2 досягає 16 точних дій і 41 збігів за сімейством інструментів зі 89 сценаріїв. Обнадійливий крок до інтеграції у WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: маршрутизація інструментів на базі MiniCPM5 - Блог WebBrain
ogTitle: >
  Познайомтеся з WebBrain Compass Tiny v2
ogDescription: >
  Невелика спеціалізована модель маршрутизації інструментів: 16/89 точних дій і 41/89 збігів за сімейством інструментів у нашому бенчмарку Compact routing.
author: Emre Sokullu
authorUrl: https://emresokullu.com
keywords:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
  - tool calling
  - browser agent benchmark
  - local AI
tags:
  - WebBrain Compass Tiny v2
  - MiniCPM5-2B
html: true
lede: >
  **Познайомтеся з WebBrain Compass Tiny v2**, нашою новою невеликою моделлю для вибору інструментів браузера WebBrain та їхніх аргументів. Створена на базі MiniCPM5-2B, вона демонструє суттєве покращення маршрутизації порівняно з базовою моделлю. Ми плануємо інтегрувати її у WebBrain найближчим часом, за умови перевірки в робочому середовищі та релізних тестів.
---

## Сфокусоване оновлення

Compass Tiny v2 — це LoRA донастройка [MiniCPM5-2B від OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B) з приблизно 2.6B параметрів. Ми навчали її протягом одного епохи на 7,311 перевірених прикладах, а 213 було виділено для валідації. Її завдання — спеціалізована маршрутизація інструментів, а не заміна універсального планувальника.

Порівняно з окремо протестованою базовою моделлю, об'єднана BF16 модель просунулася з **9 до 16 точних дій** і з **21 до 41 збігів за сімейством інструментів**. Покриття структурованих викликів знижується з 96 до 94 зі 100.

## Одне порівняння, всі моделі

Відсортовано за строгими точними діями, потім за нестрогими збігами. Більші моделі Qwen включені як орієнтири. Обидві стовпчикові колонки використовують однакову шкалу 0–89.

<figure class="compass-comparison" aria-labelledby="compass-chart-caption">
<style>
.compass-comparison { margin: 24px 0; }
.compass-comparison .chart-scroll { overflow-x: auto; border: 1px solid var(--border); border-radius: 10px; }
.compass-comparison .chart-scroll:focus-visible { outline: 2px solid var(--accent2); outline-offset: 4px; }
.compass-comparison table { min-width: 900px; margin: 0; font-variant-numeric: tabular-nums; }
.compass-comparison th, .compass-comparison td { vertical-align: middle; padding: 12px 10px; }
.compass-comparison thead th { text-transform: none; line-height: 1.4; font-size: 12px; }
.compass-comparison tbody th { color: var(--text); font-size: 13px; font-weight: 500; text-transform: none; background: transparent; min-width: 208px; }
.compass-comparison tbody tr:last-child > * { border-bottom: 0; }
.compass-comparison td { font-size: 13px; white-space: nowrap; }
.compass-comparison .compass > * { background: color-mix(in srgb, var(--accent) 14%, transparent); }
.compass-comparison .compass th { font-weight: 750; border-left: 3px solid var(--accent2); }
.compass-comparison .base th { border-left: 3px solid var(--text-dim); }
.compass-comparison small { display: block; font-size: 11px; font-weight: 400; color: var(--text-dim); margin-top: 3px; }
.compass-comparison .denom { color: var(--text-dim); font-weight: 400; }
.compass-comparison .score { position: relative; display: block; width: 150px; height: 28px; background: var(--tint-soft-2); }
.compass-comparison .score i { display: block; position: absolute; inset: 0 auto 0 0; background: color-mix(in srgb, var(--accent2) 30%, transparent); border-right: 2px solid var(--accent2); }
.compass-comparison .score.loose i { background: color-mix(in srgb, #249ca3 24%, transparent); border-color: #249ca3; }
.compass-comparison .score b { position: relative; display: block; padding: 3px 8px; color: var(--text); font-weight: 600; }
.compass-comparison figcaption { color: var(--text-dim); font-size: 12px; line-height: 1.6; margin-top: 12px; }
@media (min-width: 1140px) { .compass-comparison { width: 1060px; margin-left: calc((100% - 1060px) / 2); } }
</style>
<div class="chart-scroll" role="region" tabindex="0" aria-label="Графік порівняння моделей; гортайте горизонтально, щоб побачити всі колонки">
<table>
<thead><tr><th scope="col">Модель</th><th scope="col">Параметри</th><th scope="col">Структуровані виклики</th><th scope="col">Строгі точні дії</th><th scope="col">Нестрогі збіги за сімейством інструментів</th><th scope="col">Частка нестрогих збігів</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>Об'єднана BF16 · нова</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B заявлено</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>Базова модель Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 промтів першого ходу; 89 оцінених сценаріїв наступної дії. Строгий режим вимагає еталонного інструмента та аргументів. Нестрогий режим також зараховує збіги лише за назвою та еквівалентний текст у терміналі. Структуровані виклики вимірюють формат, а не правильність. Стовпчики показують кількість, а не успішно виконані задачі в браузері. На вузьких екранах гортайте графік горизонтально.</figcaption>
</figure>

Compass Tiny v2 поступається Qwen3.8-27B одним точним збігом і випереджає його на два збіги за сімейством інструментів у цих запусках — це обнадійливий результат приблизно з однією десятою кількості параметрів, а не твердження про загалом 27B-рівень можливостей.

## Що далі

[Дослідчий попередній перегляд BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) є приватним на Hugging Face. Триває робота над сумісністю з ONNX; інтеграцію заплановано, але ще не випущено. Перевірки в робочому середовищі та узгодження ліцензій на навчальні дані залишаються попередніми умовами.

Результати поєднують наше [попереднє порівняння](/blog/compact-tool-routing-models-compared), окремий запуск базової MiniCPM5, виконаний автором, та [об'єднаний BF16 запуск і збережені результати Compass Tiny v2](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md). Бекенди та точність відрізняються; це не контрольоване порівняння швидкості. Дії в браузері не виконувалися. Compass Tiny v2 видав одну некоректну XML-відповідь і не досяг нашого попереднього цільового показника нестрогих збігів відносно адаптера (41 проти 43), тому модель залишається експериментальною.

Теги: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI

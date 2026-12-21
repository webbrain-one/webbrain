---
title: >
  WebBrain Compass Tiny v2: маленькая модель, точная маршрутизация инструментов
slug: webbrain-compass-v2
sortOrder: -283
date: 2026-09-10
readTime: 2 min read
description: >
  Познакомьтесь с WebBrain Compass Tiny v2 — нашей моделью маршрутизации инструментов на базе MiniCPM5-2B. Сравните её объединённые результаты BF16 с 11 другими моделями, включая более крупные эталонные.
excerpt: >
  Построенная на MiniCPM5-2B, Compass Tiny v2 достигает 16 точных действий и 41 совпадений по семейству инструментов из 89 сценариев. Обещающий шаг к интеграции с WebBrain.
titleTag: >
  WebBrain Compass Tiny v2: маршрутизация инструментов на базе MiniCPM5 - Блог WebBrain
ogTitle: >
  Познакомьтесь с WebBrain Compass Tiny v2
ogDescription: >
  Небольшая специализированная модель маршрутизации инструментов: 16/89 точных действий и 41/89 совпадений по семейству инструментов в нашем бенчмарке маршрутизации Compact.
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
  **Познакомьтесь с WebBrain Compass Tiny v2**, нашей новой небольшой моделью для выбора инструментов браузера WebBrain и их аргументов. Построенная на MiniCPM5-2B, она демонстрирует существенное улучшение маршрутизации по сравнению со своей базой. Мы ожидаем скорой интеграции в WebBrain при условии проверки во время выполнения и релизных проверок.
---

## Сфокусированное улучшение

Compass Tiny v2 — это LoRA-дообучение [MiniCPM5-2B от OpenBMB](https://huggingface.co/openbmb/MiniCPM5-2B), примерно 2.6B параметров. Мы обучали его одну эпоху на 7 311 проверенных примерах, 213 из которых были выделены для валидации. Его задача — специализированная маршрутизация инструментов, а не замена планировщика общего назначения.

По сравнению с отдельно протестированной базой, объединённая модель BF16 переходит с **9 на 16 точных действий** и с **21 на 41 совпадение по семейству инструментов**. Покрытие структурированных вызовов снижается с 96 до 94 из 100.

## Одно сравнение, все модели

Отсортировано по строгим точным действиям, затем по нестрогим совпадениям. Более крупные модели Qwen включены как ориентиры. Обе столбчатые шкалы используют одну и ту же шкалу 0–89.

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
<div class="chart-scroll" role="region" tabindex="0" aria-label="График сравнения моделей; прокручивайте горизонтально, чтобы видеть все столбцы">
<table>
<thead><tr><th scope="col">Модель</th><th scope="col">Параметры</th><th scope="col">Структурированные вызовы</th><th scope="col">Строгое точное действие</th><th scope="col">Нестрогое совпадение по семейству инструментов</th><th scope="col">Доля нестрогих</th></tr></thead>
<tbody>
<tr><th scope="row">Qwen3.8-27B</th><td>27B</td><td>99<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:19.1011%"></i><b>17<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:43.8202%"></i><b>39<span class="denom"> / 89</span></b></span></td><td>43.8%</td></tr>
<tr class="compass"><th scope="row">WebBrain Compass Tiny v2<small>Объединённый BF16 · новый</small></th><td>~2.6B</td><td>94<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:46.0674%"></i><b>41<span class="denom"> / 89</span></b></span></td><td>46.1%</td></tr>
<tr><th scope="row">Qwen3.5-4B</th><td>4B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:17.9775%"></i><b>16<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:40.4494%"></i><b>36<span class="denom"> / 89</span></b></span></td><td>40.4%</td></tr>
<tr><th scope="row">Gemma 4 E4B</th><td>7.5B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:48.3146%"></i><b>43<span class="denom"> / 89</span></b></span></td><td>48.3%</td></tr>
<tr><th scope="row">Qwen3.6-35B-A3B</th><td>35B A3B</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:16.8539%"></i><b>15<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">Nanbeige4.2-3B</th><td>4.2B заявлено</td><td>89<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:14.6067%"></i><b>13<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:41.5730%"></i><b>37<span class="denom"> / 89</span></b></span></td><td>41.6%</td></tr>
<tr><th scope="row">Gemma 4 12B QAT</th><td>12B</td><td>90<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:13.4831%"></i><b>12<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
<tr><th scope="row">Qwen3.5-2B</th><td>2B</td><td>92<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:12.3596%"></i><b>11<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:31.4607%"></i><b>28<span class="denom"> / 89</span></b></span></td><td>31.5%</td></tr>
<tr class="base"><th scope="row">MiniCPM5-2B base<small>база Compass Tiny v2</small></th><td>~2.6B</td><td>96<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:10.1124%"></i><b>9<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:23.5955%"></i><b>21<span class="denom"> / 89</span></b></span></td><td>23.6%</td></tr>
<tr><th scope="row">Gemma 4 E2B</th><td>4.6B</td><td>74<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:8.9888%"></i><b>8<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:50.5618%"></i><b>45<span class="denom"> / 89</span></b></span></td><td>50.6%</td></tr>
<tr><th scope="row">WebBrain Compass Tiny v1</th><td>2.6B</td><td>81<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:47.1910%"></i><b>42<span class="denom"> / 89</span></b></span></td><td>47.2%</td></tr>
<tr><th scope="row">LFM2.5-2.6B base</th><td>2.6B</td><td>80<span class="denom"> / 100</span></td><td><span class="score strict"><i aria-hidden="true" style="width:4.4944%"></i><b>4<span class="denom"> / 89</span></b></span></td><td><span class="score loose"><i aria-hidden="true" style="width:38.2022%"></i><b>34<span class="denom"> / 89</span></b></span></td><td>38.2%</td></tr>
</tbody>
</table>
</div>
<figcaption id="compass-chart-caption">100 запросов первого хода; 89 оценённых сценариев следующего действия. Строгое требует эталонный инструмент и аргументы. Нестрогое также засчитывает совпадения только по имени и эквивалентный терминальный текст. Структурированные вызовы измеряют формат, а не корректность. Столбцы показывают количество, а не успех выполненных браузерных задач. На узких экранах прокручивайте график вбок.</figcaption>
</figure>

Compass Tiny v2 отстаёт от Qwen3.8-27B на одно точное совпадение и опережает его на два совпадения по семейству инструментов в этих прогонах — многообещающий результат примерно при десятой части числа параметров, а не утверждение об общей способности уровня 27B.

## Что дальше

[Исследовательский предпросмотр BF16](https://huggingface.co/webbrain-one/webbrain-compass-tiny-v2) приватен на Hugging Face. Работа над совместимостью ONNX ведётся; интеграция запланирована, но не выпущена. Проверки во время выполнения и согласование лицензий обучающих данных остаются обязательными условиями.

Результаты объединяют наше [предыдущее сравнение](/blog/compact-tool-routing-models-compared), отдельный прогон базы MiniCPM5 автора и [объединённый прогон BF16 и сохранённые результаты](https://github.com/webbrain-one/webbrain/blob/main/test/llm/analysis/webbrain-compass-v2-bf16-20260910.md) Compass Tiny v2. Бэкенды и точность различаются; это не контролируемое сравнение скорости. Действия браузера не выполнялись. Compass Tiny v2 сохранил один некорректный XML-ответ и не достиг нашей предыдущей цели нестрогого совпадения относительно адаптера (41 против 43), поэтому остаётся экспериментальным.

Tags: #WebBrain #CompassTinyV2 #MiniCPM5 #ToolCalling #LocalAI

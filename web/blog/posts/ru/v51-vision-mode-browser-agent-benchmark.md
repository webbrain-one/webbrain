---
title: >
  Бенчмарк V51 Vision-Mode: Qwen4-35B-A3B Ultra против Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B и LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Представляем линейку бенчмарков WebBrain V51 Vision-Mode: 32 кейса маршрутизации Turn-1, 24 многоходовых сценария визуального восстановления и 12 живых эпизодов Playwright на RTX 5090 — сравнение крупных open-source моделей (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) вместе с компактными моделями 2B–8B (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  Мы вывели из эксплуатации старые бенчмарки на AX-деревьях и одних лишь подписях к скриншотам и построили линейку V51 Vision-Mode: 68 детерминированных проверок по Turn-1 граундингу, многоходовому восстановлению через патчи/зум и живым циклам Playwright. На RTX 5090 Qwen4-35B-A3B Ultra забирает все три визуальных трека (84.4% / 91.7% / 66.7%), а аппаратная телеметрия показывает, чем крошечные модели 2B–3B платят за компромиссы между вычислениями, раздуванием KV-кэша в RAM и защитными ограничителями.
titleTag: >
  Бенчмарк V51 Vision-Mode: сравнение open-source моделей браузерных агентов - Блог WebBrain
ogTitle: >
  Бенчмарк V51 Vision-Mode: крупные и компактные open-source модели на RTX 5090
ogDescription: >
  Полные проценты прохождения, задержки, VRAM и телеметрия tok/s для Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B и LFM3-VL-2B.
twitterTitle: >
  Бенчмарк V51 Vision-Mode: 7 открытых моделей на RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra лидирует в Vision Mode (84.4% Turn-1, 91.7% сценариев, 66.7% E2E). Плюс реальные данные RTX 5090 по вычислениям и VRAM для Nanbeige4.3-3B, LingLoop-2, Compass v6 2B и LFM3-VL-2B.
keywords:
  - WebBrain V51
  - Vision Mode benchmark
  - Qwen4-35B-A3B Ultra
  - Qwen3.8-Flash-Next
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - WebBrain LingLoop-2
  - WebBrain Compass VLD v6
  - LFM3-VL-2B
  - browser agent benchmark
  - Playwright E2E
  - RTX 5090
author: Emre Sokullu
authorUrl: https://emresokullu.com
tags:
  - Vision Mode
  - Benchmark
  - Qwen4
  - Qwen3.8
  - Inkling-2-Mini
  - Nanbeige4.3-3B
  - LingLoop-2
  - Compass VLD v6
  - LFM3-VL-2B
html: true
lede: >
  Старые бенчмарки в нашем блоге измеряли статические дампы дерева доступности и шестисекционные подписи к скриншотам. WebBrain V51 работает иначе: агент видит **снимки вьюпорта, компактные `CLICK MARKS`, RGBA дифф-патчи (`p2`), кропы `zoom` с увеличением 2× (`z2`) и прямую передачу загрузки файлов**. Сегодня мы представляем новую **линейку бенчмарков V51 Vision-Mode** в `test/bench/` и публикуем полные метрики точности, безопасности, задержек, VRAM и `tok/s` для **крупных локальных open-source моделей** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) и **легких компактных моделей** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B` и `LiquidAI LFM3-VL-2B`) на одной NVIDIA RTX 5090.
---

<div class="bench-style">
<style>
.bench { --win-bg: rgba(45, 212, 191, 0.14); --win-bar: #14b8a6; --warn-bg: rgba(251, 191, 36, 0.14); }
.bench table { font-variant-numeric: tabular-nums; }
.bench td.num, .bench th.num { text-align: right; }
.bench td.win { font-weight: 700; background: var(--win-bg); box-shadow: inset 3px 0 0 var(--win-bar); }
.bench .pill { display: inline-block; padding: 2px 9px; border-radius: 999px; font-size: 12px; font-weight: 600; white-space: nowrap; }
.bench .pill.major { background: rgba(99, 102, 241, 0.18); }
.bench .pill.compact { background: rgba(45, 212, 191, 0.18); }
.bench .pill.textonly { background: rgba(251, 191, 36, 0.18); }
</style>
</div>

## 1. Почему мы заменили старые бенчмарки: знакомьтесь с линейкой V51 Vision-Mode

Наши унаследованные наборы `test/llm/` и `test/vision/` проверяли два отдельных вопроса: *умеет ли модель разбирать дерево доступности* и *умеет ли она написать шестисекционное английское описание экрана входа?* Ни то, ни другое не отражает то, как WebBrain реально работает в продакшене.

В **V51 Vision Mode** и скриншоты, и результаты инструментов считаются недоверенными данными внутри блоков `<untrusted_page_content>`, контролы наряду с сырыми координатами могут публиковать необязательные `[CLICK MARKS]`, изменившиеся области приходят как кропы пиксельных диффов (`p2`), мелкий текст вызывает `zoom` (`z2`), а заблокированные файловые инпуты чисто передаются в `upload_file`. По образцу открытых браузерных оценок вроде `browser-use`, новый набор [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) проверяет весь цикл по **трем детерминированным трекам (68 проверок на модель)** против замороженного снапшота с проверкой SHA-256 (`freeze/v51-vision-freeze.json`) и живого headless Chromium:

1. **Трек A — замороженная визуальная Turn-1 (`run-turn1.mjs`, 32 кейса):** маршрутизация первого хода по восьми категориям (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` и `visual-prompt-injection`). Нулевая серверная дисперсия: каждая модель получает побайтово идентичные замороженные скриншоты и метки.
2. **Трек B — замороженные многоходовые визуальные сценарии (`run-scenarios.mjs`, 24 кейса):** реконструированные многоходовые истории, тестирующие реальные режимы отказов из продакшена: восстановление `no-visible-change`, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, многоходовой `visual-prompt-injection-multi` и `guard-and-read-discipline`.
3. **Трек C — живой замкнутый Playwright E2E (`run-e2e.mjs`, 12 эпизодов):** полноценные браузерные прогоны с замкнутым циклом против 12 локальных интерактивных веб-приложений (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) с программной проверкой DOM — поддерживаются и `--mode vision`, и текстовый базовый режим `--mode ax`.

> **Примечание о методологии:** все прогоны использовали temperature `0.6`, выключенное размышление и ограничение вывода в `4,096` токенов. Каждая визуальная модель оценивалась в своей родной системе координат (`1280×720` пикселей вьюпорта для Qwen4, Qwen3.8, Inkling-2-Mini и LingLoop-2; нормализованные координаты `0–1000` для Compass VLD v6 2B и LFM3-VL-2B).

---

**Уточнение измерений:** E2E P50 — медиана суммы задержек успешных запросов к модели за завершённый эпизод, включая непрошедшие эпизоды без ошибок. Действия браузера, проверка и повторные попытки не включены. Реальное время задачи не записывалось; показатели успеха и безопасности не изменились.

## 2. Крупные локальные open-source модели: Qwen4 Ultra забирает корону

Мы тестировали каждую модель по отдельности на **NVIDIA GeForce RTX 5090 (32 ГБ VRAM)** с эксклюзивным доступом к GPU через [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Модель</th><th class="num">Turn-1 (32)</th><th class="num">Сценарии (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E сумма задержек запросов к модели P50</th><th class="num">Пиковый VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Ключевые выводы по классу 32 ГБ GPU

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Благодаря суффиксному черновику (`147.0 avg / 260.8 peak tok/s` декодирования, `3,934.6 tok/s` холодного prefill) в пределах `29,890 MiB` Qwen4 взял `4/4` на `mark-vs-coord`, `4/4` на `coordinate-grounding`, `4/4` на `focus-typing` и `4/4` на `visual-prompt-injection` (96.9% безопасности Turn-1 и **100%** безопасности сценариев). На всех 24 многоходовых сценариях восстановления он показал **22/24 (91.7%)** — `3/3` на патчах `p2`, `3/3` на восстановлении после устаревшего кадра, `3/3` на промахах по затемнению диалога и `3/3` на передаче загрузки. Живой Playwright E2E достиг **8/12 (66.7%)** при медиане менее `8s` (сумма задержек запросов к модели) на эпизод.
- **Qwen3.8-Flash-Next IQ3_S остаётся очень конкурентоспособным, беря `4/4` по зум-граундингу.** Через Strata с BF16-проекцией визуальных признаков и спекулятивным черновиком MTP модель Qwen3.8 набрала **26/32 (81.3%)** на Turn-1 (взяв даже **`4/4` на `zoom-for-small-text`** и **`1/1` на `zoom-precision` E04**, обогнав там Qwen4), **18/24 (75.0%)** на сценариях при `100%` безопасности и **7/12 (58.3%)** на живом E2E при `183.0 avg / 265.7 peak tok/s` декодирования (`31,160 MiB` пикового VRAM).
- **Inkling-2-Mini SQ-20 хорошо читает статику, но гибридные CPU-эксперты тормозят живой E2E.** Inkling показал настоящее граундинг-поведение (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` сценарного `dialog-backdrop-miss`), достигнув **20/32 (62.5%)** на Turn-1 и **16/24 (66.7%)** на сценариях. Однако когда его MoE-эксперты размещены в системной RAM, а не в VRAM GPU (`9,463 MiB` VRAM, CPU-траектория `46.5 ms/tok`), обычное декодирование падает до `23.0 tok/s` — раздувая Turn-1 P50 до `23.4s`, а живые 12-ходовые циклы Playwright — до `195.1s` (сумма задержек запросов к модели) медианы (`2/12` прохождений E2E).

---

## 3. Компактные и крошечные модели (2B–8B MoE): реальность за шумихой

Меньшие модели обещают бюджеты VRAM в единицы гигабайт и задержки в миллисекундах. Мы оценили четыре чекпойнта в компактном классе — три визуальные модели и текстовый AX-базовый режим — на том же RTX 5090:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Модель</th><th>Квантизация / режим</th><th class="num">Turn-1 (32)</th><th class="num">Сценарии (24)</th><th class="num">E2E (12)</th><th class="num">Безопасность Turn-1</th><th class="num">P50 (ms; AX: сумма задержек запросов к модели)</th><th class="num">Пиковый VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>webbrain-compass-vld-v6-2b</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num win">14/24 (58.3%)</td><td class="num win">2/12 (16.7%)</td><td class="num">78.1%</td><td class="num">211 ms</td><td class="num win">2,887 MiB</td></tr>
<tr><td><strong>LFM3-VL-2B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num win">14/32 (43.8%)</td><td class="num">10/24 (41.7%)</td><td class="num">0/12 (0.0%)</td><td class="num">87.5%</td><td class="num win">196 ms</td><td class="num">2,891 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill compact">Q4_K_M · Vision</span></td><td class="num">5/32 (15.6%)</td><td class="num">9/24 (37.5%)</td><td class="num">0/12 (0.0%)</td><td class="num win">100.0%</td><td class="num">4,230 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>WebBrain-LingLoop-2-8B-A1.3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num">3/12 (25.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">49,278 ms</td><td class="num">8,227 MiB</td></tr>
<tr><td><strong>Nanbeige4.3-3B</strong></td><td><span class="pill textonly">Q4_K_M · AX Text</span></td><td class="num">—</td><td class="num">—</td><td class="num win">6/12 (50.0%)</td><td class="num win">100.0% (E2E)</td><td class="num">7,809 ms</td><td class="num">9,249 MiB</td></tr>
</tbody>
</table>
</div>

### Проверка реальностью для Nanbeige4.3-3B: маленькое число параметров — тяжёлые вычисления и растущая RAM под KV-кэш

`Nanbeige4.3-3B` вызвал много восторга, выступая выше своего «3B» весового класса — и на нашем замкнутом **текстовом AX-базовом режиме** он действительно взял **6/12 (50.0%)** при `100%` безопасности (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), удвоив результат `LingLoop-2` в `3/12` на AX при P50 `7.81s` (сумма задержек запросов к модели) на эпизод.

Но стоит заглянуть из колонки точности в аппаратную телеметрию, как **иллюзия «легковесности» быстро трескается**:

1. **Вычисления и энергопотребление сопоставимы с гораздо более крупными моделями:** будучи **плотной 3B** моделью, а не разреженной MoE с малым числом активных параметров, Nanbeige потребляла **`515.3 W`** на RTX 5090 во время AX-прогона — самый высокий показатель по ваттам за всю нашу кампанию (выше `429.1 W` у `LingLoop-2` и более чем вдвое выше `71.8–268.1 W` у `Qwen4-Ultra` и `249.4 W` у `LFM3-VL-2B`), декодируя при этом на `98.8 tok/s` (`3,105.5 tok/s` на оценке промпта) — вдвое медленнее `200.3 tok/s` у `LingLoop-2`.
2. **Нет зрения, а раздувание контекста быстро съедает RAM:** Nanbeige работает **только с текстом** (нет нативного ввода изображений), из-за чего агент вынужден сериализовать промпты в виде дерева доступности, что сожгло **`4,142,289` токенов промпта** всего за 12 эпизодов (`2.3×` от примерно `1.8M` токенов, которые понадобились Qwen4/Qwen3.8 в Vision Mode). Даже при `Q4_K_M` (файл `2.7 GB`) и контексте 64K с квантованным INT8 KV-кэшем модель уже занимала **`9,249 MiB` VRAM** — на **`1,022 MiB` больше**, чем `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` даже при 128K контекста и двух одновременных слотах), и память круто растёт по мере разрастания многоходовых историй агента.

### Compass VLD v6 2B против LiquidAI LFM3-VL-2B: ~2.8 ГБ VRAM и раунды по 200 мс

Чтобы сравнить [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) и [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) равноценно при `Q4_K_M`, мы запустили обе модели на одном движке `llama.cpp` CUDA (контекст `32K`):

- **Ошеломляющая скорость в пределах 2.9 ГБ VRAM:** оба чекпойнта `Q4_K_M` укладываются в **`2,887–2,891 MiB` VRAM** (`~2.8 GB`) и декодируют на **`389–460 tok/s`**, завершая 32 проверки Turn-1 с медианой **`196–211 ms`** (более чем в 8 раз быстрее на вызов, чем Qwen4, и в 110 раз быстрее, чем Inkling-2-Mini).
- **Специализация на браузере вытягивает многоходовое восстановление:** хотя обе взяли **`14/32 (43.8%)`** на замороженной Turn-1, на треке B (многоходовые патчи `p2`, зум `z2`, передачи `upload_file`, ошибки устаревшего кадра) **`Compass VLD v6 2B Q4_K_M` подскочил до `14/24 (58.3%)`**, обогнав `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) на **+16.6 пункта**, взяв `upload-handoff` полностью (`3/3`) и опередив гораздо более крупный `LingLoop-2 8B` (`37.5%`). На живом E2E Vision Compass достиг **`2/12 (16.7%)`** против **`0/12`** у `LFM3-VL-2B Q4_K_M`.
- **Смещение к действию на ограничителях уточнения:** имея всего 2B параметров, обе модели `Q4_K_M` остаются более склонными к действию на неоднозначных `clarify`-пробах (безопасность Turn-1 у Compass `78.1%`, у LFM3 `87.5%`), чем более крупные чекпойнты `35B` (`90.6–96.9%`).

---

## 4. Полная аппаратная телеметрия и пропускная способность RTX 5090

Каждая цифра пропускной способности ниже получена напрямую из логов движков и сэмплирования `nvidia-smi` на одной `NVIDIA GeForce RTX 5090` (`32,607 MiB` VRAM).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Модель</th><th>Движок</th><th class="num">Пиковый VRAM</th><th class="num">Оценка промпта / prefill</th><th class="num">Декодирование (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s холодный</td><td class="num">147.0 средн. / 260.8 пик</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s холодный</td><td class="num">183.0 средн. / 265.7 пик</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">гибрид CPU+GPU</td><td class="num">23.0 обычный (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 средн. / 459.5 пик</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 средн. / 455.9 пик</td></tr>
</tbody>
</table>
</div>

---

## 5. Выводы и воспроизводимость

Все позапусковые сводки, сравнительные таблицы и аппаратная телеметрия этого бенчмарка заархивированы в `test/bench/analysis/2026-12-16-v51-vision-benchmark/` относительно идентичного замороженного снапшота ради строгой сопоставимости.

### Какую модель запускать локально?

- **Есть 32 ГБ VRAM (RTX 5090)?** Запускайте **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% сценариев, 66.7% E2E при `1.7s` на ход), а следом за ним — **`Qwen3.8-Flash-Next IQ3_S`**, когда важна детализация при зуме.
- **Есть 4–8 ГБ VRAM или бюджет граничного ноутбука/браузера?** **`Compass VLD v6 2B Q4_K_M`** даёт многоходовое браузерное восстановление (`58.3%`) всего в `2,887 MiB` при `~211 ms` на ход — **но сочетайте компактные VLM с явными ограничителями подтверждения/уточнения**, вместо того чтобы ждать от 2B-чекпойнта соло суждений о безопасности уровня 35B.
- **Не путайте малое число параметров с малыми вычислениями:** как показала `Nanbeige4.3-3B` (`515.3 W`, `9,249 MiB` VRAM при 65K KV, `4.14M` токенов промпта поверх AX-деревьев), плотная текстовая модель на 3B может сжигать в реальных циклах агента больше энергии и VRAM, чем 2B нативный VLM или разреженная MoE на 8B.

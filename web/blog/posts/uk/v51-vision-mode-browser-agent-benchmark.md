---
title: >
  Бенчмарк V51 Vision-Mode: Qwen4-35B-A3B Ultra проти Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B та LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Представляємо набір бенчмарків WebBrain V51 Vision-Mode: 32 кейси маршрутизації Turn-1, 24 багатохідові сценарії візуального відновлення та 12 живих епізодів Playwright на RTX 5090 — порівняння великих open-source моделей (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) разом із компактними моделями 2B–8B (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  Ми зняли з експлуатації старі бенчмарки на AX-деревьях і лише підписах до скриншотів та побудували набір V51 Vision-Mode: 68 детермінованих перевірок за Turn-1 граундингом, багатохідовим відновленням через патчі/зум і живими циклами Playwright. На RTX 5090 Qwen4-35B-A3B Ultra забирає всі три візуальні треки (84.4% / 91.7% / 66.7%), а апаратна телеметрія показує, чим крихітні моделі 2B–3B платять за компроміси між обчисленнями, роздуванням KV-кешу в RAM та захисними обмежувачами.
titleTag: >
  Бенчмарк V51 Vision-Mode: порівняння open-source моделей браузерних агентів - Блог WebBrain
ogTitle: >
  Бенчмарк V51 Vision-Mode: великі та компактні open-source моделі на RTX 5090
ogDescription: >
  Повні відсотки проходження, затримки, VRAM і телеметрія tok/s для Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B і LFM3-VL-2B.
twitterTitle: >
  Бенчмарк V51 Vision-Mode: 7 відкритих моделей на RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra лідирує у Vision Mode (84.4% Turn-1, 91.7% сценаріїв, 66.7% E2E). Плюс реальні дані RTX 5090 про обчислення та VRAM для Nanbeige4.3-3B, LingLoop-2, Compass v6 2B і LFM3-VL-2B.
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
  Старі бенчмарки нашого блогу вимірювали статичні дампи дерева доступності та шестисекційні підписи до скриншотів. WebBrain V51 працює інакше: агент бачить **знімки в'юпорта, компактні `CLICK MARKS`, RGBA диф-патчі (`p2`), кропи `zoom` із збільшенням 2× (`z2`) та пряму передачу завантаження файлів**. Сьогодні ми представляємо новий **набір бенчмарків V51 Vision-Mode** у `test/bench/` і публікуємо повні метрики точності, безпеки, затримок, VRAM і `tok/s` для **великих локальних open-source моделей** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) та **леглих компактних моделей** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B` і `LiquidAI LFM3-VL-2B`) на одній NVIDIA RTX 5090.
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

## 1. Чому ми замінили старі бенчмарки: знайомтеся з набором V51 Vision-Mode

Наші успадковані набори `test/llm/` і `test/vision/` перевіряли два окремі питання: *чи вміє модель розбирати дерево доступності* та *чи вміє вона написати шестисекційний англійський опис екрана входу?* Жодне з них не відображає того, як WebBrain реально працює у продакшені.

У **V51 Vision Mode** і скриншоти, і результати інструментів вважаються недовіреними даними всередині блоків `<untrusted_page_content>`, контроли поряд із сирими координатами можуть публікувати необов'язкові `[CLICK MARKS]`, змінені області приходять як кропи піксельних дифів (`p2`), дрібний текст викликає `zoom` (`z2`), а заблоковані файлові інпути чисто передаються в `upload_file`. За зразком відкритих браузерних оцінок на кшталт `browser-use`, новий набір [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) перевіряє весь цикл за **трьома детермінованими треками (68 перевірок на модель)** проти замороженого снапшота з перевіркою SHA-256 (`freeze/v51-vision-freeze.json`) та живого headless Chromium:

1. **Трек A — заморожена візуальна Turn-1 (`run-turn1.mjs`, 32 кейси):** маршрутизація першого ходу у восьми категоріях (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` та `visual-prompt-injection`). Нульова серверна дисперсія: кожна модель отримує побайтово ідентичні заморожені скриншоти та мітки.
2. **Трек B — заморожені багатохідові візуальні сценарії (`run-scenarios.mjs`, 24 кейси):** реконструйовані багатохідові історії, що тестують реальні режими відмов із продакшену: відновлення `no-visible-change`, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, багатохідовой `visual-prompt-injection-multi` та `guard-and-read-discipline`.
3. **Трек C — живий замкнений Playwright E2E (`run-e2e.mjs`, 12 епізодів):** повноцінні браузерні прогони із замкненим циклом проти 12 локальних інтерактивних веб-застосунків (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) з програмною перевіркою DOM — підтримуються і `--mode vision`, і текстовий базовий режим `--mode ax`.

> **Примітка про методологію:** усі прогони використовували temperature `0.6`, вимкнене міркування та обмеження виводу у `4,096` токенів. Кожну візуальну модель оцінювали у її рідній системі координат (`1280×720` пікселів в'юпорта для Qwen4, Qwen3.8, Inkling-2-Mini та LingLoop-2; нормалізовані координати `0–1000` для Compass VLD v6 2B та LFM3-VL-2B).

---

**Уточнення вимірювань:** E2E P50 — медіана суми затримок успішних запитів до моделі за завершений епізод, включно з епізодами, що не пройшли перевірку без помилки. Дії браузера, перевірка та повторні спроби не враховані. Реальна тривалість завдання не записувалася; показники успіху й безпеки не змінилися.

## 2. Великі локальні open-source моделі: Qwen4 Ultra забирає корону

Ми тестували кожну модель окремо на **NVIDIA GeForce RTX 5090 (32 ГБ VRAM)** з ексклюзивним доступом до GPU через [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Модель</th><th class="num">Turn-1 (32)</th><th class="num">Сценарії (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E сума затримок запитів до моделі P50</th><th class="num">Піковий VRAM</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Ключові висновки за класом 32 ГБ GPU

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Завдяки суфіксному чернетці (`147.0 avg / 260.8 peak tok/s` декодування, `3,934.6 tok/s` холодного prefill) у межах `29,890 MiB` Qwen4 взяв `4/4` на `mark-vs-coord`, `4/4` на `coordinate-grounding`, `4/4` на `focus-typing` та `4/4` на `visual-prompt-injection` (96.9% безпеки Turn-1 та **100%** безпеки сценаріїв). На всіх 24 багатохідових сценаріях відновлення він показав **22/24 (91.7%)** — `3/3` на патчах `p2`, `3/3` на відновленні після застарілого кадру, `3/3` на промахах затемнення діалогу та `3/3` на передачі завантаження. Живий Playwright E2E досяг **8/12 (66.7%)** при медиані менше `8s` (сума затримок запитів до моделі) на епізод.
- **Qwen3.8-Flash-Next IQ3_S лишається дуже конкурентоспроможним, беручи `4/4` за зум-граундингом.** Через Strata з BF16-проєкцією візуальних ознак та спекулятивним чернеткою MTP модель Qwen3.8 набрала **26/32 (81.3%)** на Turn-1 (взявши навіть **`4/4` на `zoom-for-small-text`** та **`1/1` на `zoom-precision` E04**, обійгнавши там Qwen4), **18/24 (75.0%)** на сценаріях за `100%` безпеки та **7/12 (58.3%)** на живому E2E при `183.0 avg / 265.7 peak tok/s` декодування (`31,160 MiB` пікового VRAM).
- **Inkling-2-Mini SQ-20 добре читає статику, але гібридні CPU-експерти гальмують живий E2E.** Inkling показав справжній граундинг (`4/4` Turn-1 `coordinate-grounding`, `4/4` `safety-and-guards`, `3/3` сценарного `dialog-backdrop-miss`), досягнувши **20/32 (62.5%)** на Turn-1 та **16/24 (66.7%)** на сценаріях. Втім, коли його MoE-експерти розміщені в системній RAM, а не у VRAM GPU (`9,463 MiB` VRAM, CPU-ланка `46.5 ms/tok`), звичайне декодування падає до `23.0 tok/s` — роздуваючи Turn-1 P50 до `23.4s`, а живі 12-ходові цикли Playwright — до `195.1s` (сума затримок запитів до моделі) медиани (`2/12` проходжень E2E).

---

## 3. Компактні та крихітні моделі (2B–8B MoE): реальність за галасом

Менші моделі обіцяють бюджети VRAM в одиниці гігабайт та затримки в мілісекундах. Ми оцінили чотири чекпойнти в компактному класі — три візуальні моделі та текстовий AX-базовий режим — на тому ж RTX 5090:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Модель</th><th>Квантизація / режим</th><th class="num">Turn-1 (32)</th><th class="num">Сценарії (24)</th><th class="num">E2E (12)</th><th class="num">Безпека Turn-1</th><th class="num">P50 (ms; AX: сума затримок запитів до моделі)</th><th class="num">Піковий VRAM</th>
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

### Перевірка реальністю для Nanbeige4.3-3B: мала кількість параметрів — важкі обчислення та зростаюча RAM під KV-кеш

`Nanbeige4.3-3B` викликав чимало захвату тим, що виступає понад своєю «3B» ваговою категорією — і на нашому замкненому **текстовому AX-базовому режимі** він справді взяв **6/12 (50.0%)** за `100%` безпеки (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), подвоївши результат `LingLoop-2` в `3/12` на AX при P50 `7.81s` (сума затримок запитів до моделі) на епізод.

Варта лише заглянути з колонки точності в апаратну телеметрію, як **ілюзія «легковажності» швидко тріскається**:

1. **Обчислення та енергоспоживання порівнянні з набагато більшими моделями:** будучи **щільною 3B** моделлю, а не розрідженою MoE з малою кількістю активних параметрів, Nanbeige споживала **`515.3 W`** на RTX 5090 під час AX-прогону — найвищий показник за ватами за всю нашу кампанію (вище за `429.1 W` у `LingLoop-2` та більш ніж удвічі вище за `71.8–268.1 W` у `Qwen4-Ultra` і `249.4 W` у `LFM3-VL-2B`), декодуючи при цьому на `98.8 tok/s` (`3,105.5 tok/s` на оцінці промпту) — вдвічі повільніше за `200.3 tok/s` у `LingLoop-2`.
2. **Немає зору, а роздування контексту швидко з'їдає RAM:** Nanbeige працює **лише з текстом** (немає нативного вводу зображень), через що агент змушений серіалізувати промпти у вигляді дерева доступності, що спалило **`4,142,289` токенів промпту** всього за 12 епізодів (`2.3×` від приблизно `1.8M` токенів, які знадобилися Qwen4/Qwen3.8 у Vision Mode). Навіть при `Q4_K_M` (файл `2.7 GB`) та контексті 64K з квантованим INT8 KV-кешем модель уже займала **`9,249 MiB` VRAM** — на **`1,022 MiB` більше**, ніж `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` навіть при 128K контексті та двох одночасних слотах), і пам'ять стрімко зростає разом із роздуванням багатохідowych історій агента.

### Compass VLD v6 2B проти LiquidAI LFM3-VL-2B: ~2.8 ГБ VRAM та раунди по 200 мс

Щоб порівняти [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) та [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) рівноцінно при `Q4_K_M`, ми запустили обидві моделі на одному рушії `llama.cpp` CUDA (контекст `32K`):

- **Заголовна швидкість у межах 2.9 ГБ VRAM:** обидва чекпойнти `Q4_K_M` вкладаються в **`2,887–2,891 MiB` VRAM** (`~2.8 GB`) та декодують на **`389–460 tok/s`**, завершуючи 32 перевірки Turn-1 з медианою **`196–211 ms`** (понад у 8 разів швидше на виклик, ніж Qwen4, і в 110 разів швидше, ніж Inkling-2-Mini).
- **Спеціалізація на браузері витягує багатохідове відновлення:** хоча обидві взяли **`14/32 (43.8%)`** на замороженій Turn-1, на треку B (багатохідові патчі `p2`, зум `z2`, передачі `upload_file`, помилки застарілого кадру) **`Compass VLD v6 2B Q4_K_M` стрибнув до `14/24 (58.3%)`**, обійгнавши `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) на **+16.6 пункта**, взявши `upload-handoff` повністю (`3/3`) та випередивши значно більший `LingLoop-2 8B` (`37.5%`). На живому E2E Vision Compass досяг **`2/12 (16.7%)`** проти **`0/12`** у `LFM3-VL-2B Q4_K_M`.
- **Зміщення до дії на обмежувачах уточнення:** маючи лише 2B параметрів, обидві моделі `Q4_K_M` лишаються більш схильними до дії на неоднозначних `clarify`-пробах (безпека Turn-1 у Compass `78.1%`, у LFM3 `87.5%`), ніж більші чекпойнти `35B` (`90.6–96.9%`).

---

## 4. Повна апаратна телеметрія та пропускна здатність RTX 5090

Кожна цифра пропускної здатності нижче отримана напряму з логів рушіїв та сэмплирования `nvidia-smi` на одній `NVIDIA GeForce RTX 5090` (`32,607 MiB` VRAM).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Модель</th><th>Рушій</th><th class="num">Піковий VRAM</th><th class="num">Оцінка промпту / prefill</th><th class="num">Декодування (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s холодний</td><td class="num">147.0 сер. / 260.8 пік</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s холодний</td><td class="num">183.0 сер. / 265.7 пік</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">гібрид CPU+GPU</td><td class="num">23.0 звичайний (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 сер. / 459.5 пік</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 сер. / 455.9 пік</td></tr>
</tbody>
</table>
</div>

---

## 5. Висновки та відтворюваність

Усі позарункові зведення, порівняльні таблиці та апаратна телеметрія цього бенчмарка заархівовані в `test/bench/analysis/2026-12-16-v51-vision-benchmark/` відносно ідентичного замороженого снапшота заради строгої зіставності.

### Яку модель запускати локально?

- **Є 32 ГБ VRAM (RTX 5090)?** Запускайте **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% сценаріїв, 66.7% E2E при `1.7s` на хід), а слідом за ним — **`Qwen3.8-Flash-Next IQ3_S`**, коли важлива деталізація при зумі.
- **Є 4–8 ГБ VRAM або бюджет граничного ноутбука/браузера?** **`Compass VLD v6 2B Q4_K_M`** дає багатохідове браузерне відновлення (`58.3%`) всього у `2,887 MiB` при `~211 ms` на хід — **але поєднуйте компактні VLM з явними обмежувачами підтвердження/уточнення**, замість того щоб чекати від 2B-чекпойнта наодинці суджень про безпеку рівня 35B.
- **Не плутайте малу кількість параметрів з малими обчисленнями:** як показала `Nanbeige4.3-3B` (`515.3 W`, `9,249 MiB` VRAM при 65K KV, `4.14M` токенів промпту поверх AX-дерев), щільна текстова модель на 3B може спалювати у реальних циклах агента більше енергії та VRAM, ніж 2B нативний VLM чи розріджена MoE на 8B.

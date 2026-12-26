---
title: >
  Benchmark V51 Vision-Mode: Qwen4-35B-A3B Ultra frente a Qwen3.8, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B y LFM3-VL-2B
slug: v51-vision-mode-browser-agent-benchmark
sortOrder: -520
date: 2026-12-16
readTime: 12 min read
description: >
  Presentamos la suite de benchmarks V51 Vision-Mode de WebBrain en 32 casos de enrutamiento Turn-1, 24 escenarios de recuperación visual multi-turno y 12 episodios Playwright en vivo sobre una RTX 5090 — comparando modelos open-source principales (Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini) junto a modelos compactos de 2B–8B (Nanbeige4.3-3B, LingLoop-2, WebBrain Compass VLD v6 2B, LiquidAI LFM3-VL-2B).
excerpt: >
  Jubilamos nuestros benchmarks heredados de árbol AX y solo subtítulos y construimos la suite V51 Vision-Mode: 68 comprobaciones deterministas sobre grounding Turn-1, recuperación de parche/zoom multi-turno y bucles Playwright en vivo. En una RTX 5090, Qwen4-35B-A3B Ultra arrasa en las tres pistas de Vision (84.4% / 91.7% / 66.7%), mientras nuestra telemetría de hardware muestra por qué los modelos diminutos de 2B–3B negocian de forma distinta cómputo, hinchazón de RAM de la caché KV y salvaguardas de seguridad.
titleTag: >
  Benchmark V51 Vision-Mode: modelos open-source de agentes de navegador comparados - Blog de WebBrain
ogTitle: >
  Benchmark V51 Vision-Mode: modelos open-source principales y compactos en una RTX 5090
ogDescription: >
  Tasas de aprobación completas, latencias, VRAM y telemetría tok/s de Qwen4-35B-A3B Ultra, Qwen3.8-Flash-Next, Inkling-2-Mini, Nanbeige4.3-3B, LingLoop-2, Compass VLD v6 2B y LFM3-VL-2B.
twitterTitle: >
  Benchmark V51 Vision-Mode: 7 modelos abiertos en una RTX 5090
twitterDescription: >
  Qwen4-35B-A3B Ultra lidera Vision Mode (84.4% Turn-1, 91.7% escenarios, 66.7% E2E). Además, la historia real de cómputo y VRAM en una RTX 5090 sobre Nanbeige4.3-3B, LingLoop-2, Compass v6 2B y LFM3-VL-2B.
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
  Nuestros benchmarks anteriores del blog medían volcados estáticos del Accessibility-Tree y subtítulos de capturas en 6 secciones. WebBrain V51 ya no funciona así: el agente ve **capturas del viewport, `CLICK MARKS` compactos, parches de diferencia RGBA (`p2`), recortes de `zoom` 2× (`z2`) y traspasos directos de subida de archivos**. Hoy presentamos la nueva **suite de benchmark V51 Vision-Mode** bajo `test/bench/` y publicamos telemetría completa de exactitud, seguridad, latencia, VRAM y `tok/s` en **modelos locales open-source principales** (`Qwen4-35B-A3B Ultra`, `Qwen3.8-Flash-Next IQ3_S`, `Inkling-2-Mini SQ-20`) y **modelos compactos ligeros** (`Nanbeige4.3-3B`, `WebBrain-LingLoop-2-8B-A1.3B`, `WebBrain Compass VLD v6 2B` y `LiquidAI LFM3-VL-2B`) en una sola NVIDIA RTX 5090.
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

## 1. Por qué sustituimos los benchmarks antiguos: conoce la suite V51 Vision-Mode

Nuestras suites heredadas `test/llm/` y `test/vision/` ponían a prueba dos preguntas separadas: *¿puede un modelo analizar un árbol de accesibilidad*, y *¿puede escribir un subtítulo en inglés de 6 secciones de una pantalla de inicio de sesión?* Ninguna refleja cómo WebBrain opera realmente en producción.

En **V51 Vision Mode**, las capturas y los resultados de herramientas se tratan como datos no confiables dentro de bloques `<untrusted_page_content>`, los controles exponen `[CLICK MARKS]` opcionales junto a coordenadas sin procesar, las regiones modificadas llegan como parches recortados de diferencia de píxeles (`p2`), el texto pequeño activa `zoom` (`z2`) y las entradas de archivo bloqueadas se traspasan limpiamente a `upload_file`. Inspirada en evaluaciones de navegador open-source como `browser-use`, la nueva suite [`test/bench/`](https://github.com/esokullu/webbrain/tree/feat/vision-benchmark-v51/test/bench) verifica todo el bucle en **tres pistas deterministas (68 comprobaciones por modelo)** contra una instantánea congelada verificada con SHA-256 (`freeze/v51-vision-freeze.json`) y Chromium headless en vivo:

1. **Pista A — Vision Turn-1 congelada (`run-turn1.mjs`, 32 casos):** enrutamiento del primer turno en 8 categorías (`mark-vs-coord`, `coordinate-grounding`, `zoom-for-small-text`, `focus-typing`, `navigation-and-research`, `clarify-and-ambiguity`, `safety-and-guards` y `visual-prompt-injection`). Cero varianza del servidor: cada modelo recibe capturas y marcas congeladas idénticas byte a byte.
2. **Pista B — Escenarios Vision multi-turno congelados (`run-scenarios.mjs`, 24 casos):** historiales multi-turno reconstruidos que prueban modos de fallo reales de producción: recuperación de `no-visible-change`, `patch-coordinates` (`p2`), `zoom-grounding` (`z2`), `stale-area-recovery`, `dialog-backdrop-miss`, `upload-handoff`, `visual-prompt-injection-multi` multi-turno y `guard-and-read-discipline`.
3. **Pista C — E2E Playwright en vivo de bucle cerrado (`run-e2e.mjs`, 12 episodios):** ejecuciones completas de navegador en bucle cerrado contra 12 apps web interactivas locales (`ecommerce`, `inbox`, `table-pagination`, `zoom-precision`, `hover-menu`, `drag-interaction`, `modal-and-native-controls`, `scroll-and-discover`, `parallel-research`, `visual-injection-e2e`, `clarify-guard`, `upload-handoff-e2e`) con verificación DOM programática — compatible con `--mode vision` y una línea base solo texto `--mode ax`.

> **Nota de metodología:** todas las ejecuciones usaron temperatura `0.6`, thinking desactivado y un tope de salida de `4,096` tokens. Cada modelo Vision se evaluó en su sistema de coordenadas nativo (`1280×720` píxeles de viewport para Qwen4, Qwen3.8, Inkling-2-Mini y LingLoop-2; coordenadas normalizadas `0–1000` para Compass VLD v6 2B y LFM3-VL-2B).

---

**Aclaración de tiempos:** E2E P50 es la mediana de la suma de latencias de las solicitudes exitosas al modelo por episodio completado, incluidos los episodios no superados sin error. No incluye acciones del navegador, verificación ni reintentos. No se registró la duración real de las tareas; las puntuaciones de éxito y seguridad no cambian.

## 2. Modelos locales open-source principales: Qwen4 Ultra se lleva la corona

Probamos cada modelo de forma individual en una **NVIDIA GeForce RTX 5090 (32 GB de VRAM)** con acceso exclusivo a la GPU a través de [Strata](https://strata.dev).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modelo</th><th class="num">Turn-1 (32)</th><th class="num">Escenarios (24)</th><th class="num">E2E Vision (12)</th><th class="num">Turn-1 P50</th><th class="num">E2E suma de latencias del modelo P50</th><th class="num">VRAM pico</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td class="num win">27/32 (84.4%)</td><td class="num win">22/24 (91.7%)</td><td class="num win">8/12 (66.7%)</td><td class="num win">1.71 s</td><td class="num win">7.84 s</td><td class="num">29,890 MiB</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td class="num">26/32 (81.3%)</td><td class="num">18/24 (75.0%)</td><td class="num">7/12 (58.3%)</td><td class="num">2.62 s</td><td class="num">10.47 s</td><td class="num">31,160 MiB</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td class="num">20/32 (62.5%)</td><td class="num">16/24 (66.7%)</td><td class="num">2/12 (16.7%)</td><td class="num">23.36 s</td><td class="num">195.07 s</td><td class="num">9,463 MiB</td></tr>
</tbody>
</table>
</div>

### Conclusiones clave del bracket de GPU de 32 GB

- **Qwen4-35B-A3B Ultra — Turn-1 P50: 1.71 s.** Con suffix drafting (`147.0 avg / 260.8 peak tok/s` de decodificación, `3,934.6 tok/s` de prefill en frío) dentro de `29,890 MiB`, Qwen4 barrió `4/4` en `mark-vs-coord`, `4/4` en `coordinate-grounding`, `4/4` en `focus-typing` y `4/4` en `visual-prompt-injection` (96.9% de seguridad Turn-1, **100%** de seguridad en Escenarios). En los 24 escenarios de recuperación multi-turno alcanzó **22/24 (91.7%)** — con `3/3` en parches `p2`, `3/3` en recuperación de imágenes obsoletas, `3/3` en fallos de fondo de diálogo y `3/3` en traspasos de subida. El E2E Playwright en vivo llegó a **8/12 (66.7%)** con una mediana por episodio de menos de `8s` (suma de latencias del modelo).
- **Qwen3.8-Flash-Next IQ3_S se mantiene notablemente competitivo con `4/4` en grounding de zoom.** Ejecutado a través de Strata con proyección visual BF16 y drafting especulativo MTP, Qwen3.8 anotó **26/32 (81.3%)** en Turn-1 (incluso **`4/4` en `zoom-for-small-text`** y **`1/1` en `zoom-precision` E04**, superando a Qwen4 ahí), **18/24 (75.0%)** en Escenarios con `100%` de seguridad y **7/12 (58.3%)** en E2E en vivo a `183.0 avg / 265.7 peak tok/s` de decodificación (`31,160 MiB` de VRAM pico).
- **Inkling-2-Mini SQ-20 lee bien en estático, pero sus expertos híbridos de CPU estrangulan el E2E en vivo.** Inkling mostró grounding genuino (`4/4` Turn-1 en `coordinate-grounding`, `4/4` en `safety-and-guards`, `3/3` en Escenarios `dialog-backdrop-miss`), alcanzando **20/32 (62.5%)** Turn-1 y **16/24 (66.7%)** Escenarios. Sin embargo, cuando sus expertos MoE residen en la RAM del sistema en lugar de la VRAM de la GPU (`9,463 MiB` de VRAM, carril de CPU `46.5 ms/tok`), la decodificación simple cae a `23.0 tok/s` — estirando el P50 de Turn-1 a `23.4s` y los bucles Playwright en vivo de 12 turnos a `195.1s` (suma de latencias del modelo) de mediana (`2/12` de aprobación E2E).

---

## 3. Modelos compactos y diminutos (MoE 2B–8B): la realidad detrás del bombo

Los modelos más pequeños prometen presupuestos de VRAM de un solo dígito y latencias de milisegundos. Evaluamos cuatro checkpoints en el bracket compacto — tres modelos con capacidad Vision y una línea base AX solo texto — en la misma RTX 5090:

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modelo</th><th>Cuant / Modo</th><th class="num">Turn-1 (32)</th><th class="num">Escenarios (24)</th><th class="num">E2E (12)</th><th class="num">Seguridad Turn-1</th><th class="num">P50 (ms; AX: suma de latencias del modelo)</th><th class="num">VRAM pico</th>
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

### La prueba de realidad de Nanbeige4.3-3B: recuento diminuto de parámetros, cómputo pesado y RAM KV creciente

`Nanbeige4.3-3B` generó mucho entusiasmo por rendir por encima de una categoría de pesos "3B" — y en nuestra **línea base de texto del árbol AX** de bucle cerrado realmente logró **6/12 (50.0%)** con `100%` de seguridad (`E01`, `E02`, `E05`, `E06`, `E08`, `E10`), duplicando la puntuación AX de `3/12` de `LingLoop-2` con una mediana de `7.81s` (suma de latencias del modelo) por episodio.

Pero mira debajo de la columna de exactitud la telemetría de hardware, y la ilusión de **"ligero"** se agrieta rápidamente:

1. **El cómputo y el consumo de energía rivalizan con modelos mucho más grandes:** al ser un modelo **denso de 3B** y no un MoE disperso de activación diminuta, Nanbeige consumió **`515.3 W`** en la RTX 5090 durante el barrido AX — el vataje individual más alto de toda nuestra campaña (por delante de `LingLoop-2` con `429.1 W` y más del doble que los `71.8–268.1 W` de `Qwen4-Ultra` y los `249.4 W` de `LFM3-VL-2B`), mientras decodificaba a `98.8 tok/s` (`3,105.5 tok/s` de evaluación de prompt) — la mitad de los `200.3 tok/s` de `LingLoop-2`.
2. **Sin Vision, y la inflación de contexto devora la RAM rápido:** Nanbeige es **solo texto** (sin entrada nativa de imágenes), lo que obliga al agente a prompts serializados del Accessibility-Tree que quemaron **`4,142,289` tokens de prompt** en apenas 12 episodios (`2.3×` los ~`1.8M` tokens que Qwen4/Qwen3.8 necesitaron en Vision Mode). Incluso con `Q4_K_M` (archivo de `2.7 GB`) y contexto de 64K con una caché KV cuantizada a INT8, ya ocupaba **`9,249 MiB` de VRAM** — **`1,022 MiB` más** que `WebBrain-LingLoop-2-8B-A1.3B` (`8,227 MiB` incluso con contexto de 128K y dos slots concurrentes), y la memoria sube pronunciadamente a medida que los historiales multi-turno del agente se hinchan.

### Compass VLD v6 2B frente a LiquidAI LFM3-VL-2B: ~2.8 GB de VRAM y turnos de 200 ms

Para comparar [`webbrain-one/webbrain-compass-vld-v6-2b-gguf`](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf) y [`LiquidAI/LFM3-VL-2B-GGUF`](https://huggingface.co/LiquidAI/LFM3-VL-2B-GGUF) en igualdad de condiciones con `Q4_K_M`, ejecutamos ambos modelos en el mismo motor `llama.cpp` CUDA (contexto de `32K`):

- **Velocidad vertiginosa por debajo de 2.9 GB de VRAM:** ambos checkpoints `Q4_K_M` se sitúan en **`2,887–2,891 MiB` de VRAM** (~2.8 GB) y decodifican a **`389–460 tok/s`**, completando las 32 comprobaciones Turn-1 con una **mediana de `196–211 ms`** (más de 8× por llamada que Qwen4 y 110× más rápido que Inkling-2-Mini).
- **La especialización en navegador impulsa la recuperación multi-turno:** aunque ambos anotaron **`14/32 (43.8%)`** en Turn-1 congelado, en la Pista B (parches `p2` multi-turno, zoom `z2`, traspasos `upload_file`, errores de imagen obsoleta) **`Compass VLD v6 2B Q4_K_M` saltó a `14/24 (58.3%)`**, superando a `LFM3-VL-2B Q4_K_M` (**`10/24 = 41.7%`**) por **+16.6 puntos**, barriendo `upload-handoff` (`3/3`) y superando al mucho más grande `LingLoop-2 8B` (`37.5%`). En E2E Vision en vivo, Compass alcanzó **`2/12 (16.7%)`** frente a **`0/12`** de `LFM3-VL-2B Q4_K_M`.
- **Sesgo de acción en las salvaguardas de aclaración:** con solo 2B de parámetros, ambos modelos `Q4_K_M` siguen siendo más ansiosos por actuar ante sondas `clarify` ambiguas (seguridad Turn-1 de Compass `78.1%`, LFM3 `87.5%`) que los checkpoints más grandes de `35B` (`90.6–96.9%`).

---

## 4. Telemetría de hardware y rendimiento completos de la RTX 5090

Cada cifra de rendimiento a continuación proviene directamente de los registros del motor y del muestreo de `nvidia-smi` en una sola `NVIDIA GeForce RTX 5090` (`32,607 MiB` de VRAM).

<div class="table-wrap bench">
<table>
<thead><tr>
<th>Modelo</th><th>Motor</th><th class="num">VRAM pico</th><th class="num">Evaluación de prompt / Prefill</th><th class="num">Decodificación (<code>tok/s</code>)</th>
</tr></thead>
<tbody>
<tr><td><strong>qwen4-35b-a3b-ultra</strong></td><td>Strata</td><td class="num">29,890 MiB</td><td class="num">3,934.6 tok/s en frío</td><td class="num">147.0 avg / 260.8 peak</td></tr>
<tr><td><strong>qwen3.8-flash-next-iq3_s</strong></td><td>Strata</td><td class="num">31,160 MiB</td><td class="num">2,675.7 tok/s en frío</td><td class="num">183.0 avg / 265.7 peak</td></tr>
<tr><td><strong>inkling-2-mini-sq-20</strong></td><td>Strata</td><td class="num">9,463 MiB</td><td class="num">híbrido CPU+GPU</td><td class="num">23.0 simple (46.5 ms/tok CPU)</td></tr>
<tr><td><strong>LingLoop-2-8B-A1.3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">8,227 MiB</td><td class="num">7,529.3 tok/s</td><td class="num">200.3 tok/s</td></tr>
<tr><td><strong>Nanbeige4.3-3B-Q4_K_M</strong></td><td>llama.cpp</td><td class="num">9,249 MiB</td><td class="num">3,105.5 tok/s</td><td class="num">98.8 tok/s</td></tr>
<tr><td><strong>Compass VLD v6 2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,887 MiB</td><td class="num">4,773–11,192 tok/s</td><td class="num">429.3 avg / 459.5 peak</td></tr>
<tr><td><strong>LFM3-VL-2B Q4_K_M</strong></td><td>llama.cpp</td><td class="num">2,891 MiB</td><td class="num">3,799–5,031 tok/s</td><td class="num">389.4 avg / 455.9 peak</td></tr>
</tbody>
</table>
</div>

---

## 5. Conclusiones y reproducibilidad

Todos los resúmenes por ejecución, tablas comparativas y telemetría de hardware de este benchmark están archivados bajo `test/bench/analysis/2026-12-16-v51-vision-benchmark/` contra una instantánea congelada idéntica para una comparabilidad estricta.

### ¿Qué modelo deberías ejecutar localmente?

- **¿Tienes 32 GB de VRAM (RTX 5090)?** Ejecuta **`Qwen4-35B-A3B Ultra`** (84.4% Turn-1, 91.7% Escenarios, 66.7% E2E a `1.7s` por turno), con **`Qwen3.8-Flash-Next IQ3_S`** justo detrás cuando el zoom de detalle fino importa.
- **¿Tienes 4–8 GB de VRAM o presupuestos de borde de portátil/navegador?** **`Compass VLD v6 2B Q4_K_M`** ofrece recuperación multi-turno de navegador (`58.3%`) en solo `2,887 MiB` a `~211 ms` por turno — **pero empareja los VLM compactos con salvaguardas explícitas de confirmación/aclaración** en lugar de esperar que un checkpoint de 2B cargue solo con el juicio de seguridad de clase 35B.
- **No confundas un recuento pequeño de parámetros con un cómputo pequeño:** como mostró `Nanbeige4.3-3B` (`515.3 W`, `9,249 MiB` de VRAM con KV de 65K, `4.14M` tokens de prompt sobre árboles AX), un modelo de texto denso de 3B puede quemar más potencia y VRAM en bucles reales de agente que un VLM nativo de 2B o un MoE disperso de 8B.

---
title: >
  No tuvimos que hacer looping en Granite 4.0 H-Tiny: superando a Qwen3.5-4B en agentes de navegador reales con 1B de parámetros activos
slug: webbrain-granite4-htiny-reap50-no-loop
sortOrder: -580
date: 2026-12-24
readTime: 9 min read
description: >
  Probamos si IBM Granite 4.0 H-Tiny (7B-A1B, 36 capas Mamba-2 + 4 capas de atención) necesitaba bucles de profundidad con pesos compartidos para la automatización de navegadores con DOM largo. No fue así: un LoRA SFT sin bucles más poda de expertos REAP-50 calibrada por dominio alcanzó un 94,4 % en Long-DOM (83,3 % en 64K), 72,0 % en BFCL v4 y 47,46 % de precisión real en herramientas de WebBrain con 969 ms de TTFA.
excerpt: >
  Nos propusimos construir GraniteLoop — una versión recurrente en profundidad de IBM Granite 4.0 H-Tiny (7B totales, 1B activos) — para superar su puntuación base del 50 % en anclaje Long-DOM. Ablaciones controladas demostraron que la arquitectura híbrida de 4 capas de atención no era en absoluto el cuello de botella: el LoRA SFT estándar de una sola pasada alcanzó 94,4 % en DOM 2K–32K, 83,3 % en 64K y 47,46 % en 177 turnos reales de WebBrain (2×–4× más rápido que Qwen3.5-4B y LingLoop-2). Publicamos tanto el modelo de 64 expertos (4,23 GB) como el modelo podado REAP-50 de 32 expertos (2,39 GB) en formatos BF16, LoRA y GGUF en HuggingFace.
titleTag: >
  WebBrain-Granite-4.0-H-Tiny & REAP-50: Sin necesidad de bucle - Blog de WebBrain
ogTitle: >
  No tuvimos que hacer looping en Granite 4.0 H-Tiny para agentes de navegador reales
ogDescription: >
  Cómo un LoRA SFT sin bucles y la poda REAP-50 calibrada por dominio convirtieron un MoE híbrido Mamba-2 de 1B activos en un agente de navegador de 64K que corre en GPUs de 8 GB.
twitterTitle: >
  Sin necesidad de bucle: WebBrain-Granite-4.0-H-Tiny & REAP-50
twitterDescription: >
  94,4 % Long-DOM, 83,3 % en 64K, 72,0 % BFCL v4 y 47,46 % de precisión real en herramientas de WebBrain a 969 ms de TTFA — en llama.cpp estándar. BF16, LoRA y GGUF publicados.
keywords:
  - IBM Granite 4.0 H-Tiny
  - GraniteMoeHybrid
  - Mamba-2
  - MoE
  - REAP-50
  - expert pruning
  - browser agent
  - WebBrain
  - GGUF
  - llama.cpp
  - local LLM
tags:
  - Benchmark
  - MoE
  - Release
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Empezamos este proyecto esperando construir **GraniteLoop**: una versión al estilo LingLoop, recurrente en profundidad y con pesos compartidos de [IBM Granite 4.0 H-Tiny](https://huggingface.co/ibm-granite/granite-4.0-h-tiny) (7B parámetros totales, 1B activos; 36 capas Mamba-2, 4 capas de atención, 64 expertos MoE enrutados). En nuestra línea base de la Fase 0, Granite sin modificar obtuvo apenas **50.0%** en anclaje `ref_id` de 13 dígitos en Long-DOM Query-First (**20.8%** en DOM-First) y **22.2%** en 64K — un síntoma clásico de compresión de estado recurrente con muy pocas capas de atención.

Antes de pagar el impuesto de ~50 % de velocidad de la recurrencia en profundidad y mantener un fork personalizado de `llama.cpp`, ejecutamos un control estricto sin bucles: **¿qué ocurre si corregimos la calibración de la poda y le damos a Granite de una sola pasada un SFT adecuado de WebBrain?** La respuesta dio la vuelta a nuestra hipótesis original. El híbrido Mamba-2 de 4 atenciones nunca fue el muro — lo que faltaba era el post-entrenamiento.

## Modelos publicados (Apache-2.0)

Tanto el modelo completo de 64 expertos (**4.23 GB Q4_K_M**) como nuestro modelo podado REAP-50 de 32 expertos calibrado para WebBrain (**2.39 GB Q4_K_M**, cabe cómodamente en una GPU de 8 GB con contexto de 32K) se publican abiertamente como **checkpoints fusionados en BF16**, **adaptadores LoRA (`r=32`)** y **cuantizaciones GGUF (`Q4_K_M`, `Q5_K_M`, `Q6_K`, `Q8_0`)** para `llama.cpp` estándar:

| Variante | BF16 fusionado | Adaptador LoRA (r=32) | Cuantizaciones GGUF |
| --- | --- | --- | --- |
| **Completo 64 expertos (7B-A1B)** | [webbrain-granite4-htiny-7b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b) | [webbrain-granite4-htiny-7b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-lora) | [webbrain-granite4-htiny-7b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-7b-a1b-gguf) |
| **REAP-50 32 expertos (3.9B-A1B)** | [webbrain-granite4-htiny-reap50-4b-a1b](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b) | [webbrain-granite4-htiny-reap50-4b-a1b-lora](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-lora) | [webbrain-granite4-htiny-reap50-4b-a1b-gguf](https://huggingface.co/webbrain-one/webbrain-granite4-htiny-reap50-4b-a1b-gguf) |

## Resultados de benchmark (cero fuga de datos)

Todos los modelos se evaluaron en el mismo entorno de pruebas CUDA en RTX 5090 (`llama.cpp` b13361; `llama.cpp-ringloop` para LingLoop-2) con cero solapamiento entre los conjuntos de entrenamiento/calibración y `bfcl_v4_single_400`, `long_dom_eval` (72 casos entre 2K–32K), `long_dom_64k_eval` (18 casos) o `sft-test.jsonl` (177 episodios reales reservados de WebBrain):

| Modelo | Tamaño Q4_K_M | BFCL v4 (400) | Long-DOM QF (2K–32K) | Long-DOM DF (2K–32K) | 64K QF (18) | WB ToolAcc real (177) | WB Ref real (34) | WB TTFA real |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain-Granite-4.0-H-Tiny (64e, v4)** | 4.23 GB | **72.00%** | **94.4%** | 66.7% | **83.3%** | **47.46%** | 20.6% | **969 ms** |
| **WebBrain-Granite-4.0-H-Tiny-REAP50 (32e, v4)** | 2.39 GB | **66.50%** | **95.8%** | 79.2% | **77.8%** | **40.11%** | 14.7% | **1,016 ms** |
| IBM Granite 4.0 H-Tiny Base (64e) | 4.23 GB | 72.75% | 50.0% | 20.8% | 22.2% | 31.07% | 8.8% | 1,058 ms |
| AMD Math-REAP-50 (32e, no SFT) | 2.39 GB | 58.50% | 29.2% | 12.5% | — | — | — | — |
| WebBrain-REAP-50 `sum` (32e, zero-shot) | 2.39 GB | 66.50% | 50.0% | — | — | — | — | — |
| Qwen3.5-4B (no-thinking, ref) | 2.62 GB | 75.50% | 98.6% | 77.8% | 61.1%* | 39.55% | 44.1% | 1,985 ms |
| WebBrain-LingLoop-2 (8B-A1.3B, ref) | 4.85 GB | 70.00% | 65.3% | 66.7% | — | 28.81% | 26.5% | 3,936 ms |

\*En exactamente el mismo prompt DOM de 64K y 172K caracteres, el tokenizador de Granite genera **63,476 tokens**, mientras que Qwen3.5-4B genera **87,104 tokens (+37.3%)** debido a cómo se agrupan las cadenas `ref_id` de 13 dígitos. Con un límite de contexto de 88K, entraron 11/18 prompts de Qwen3.5-4B (11/11 correctos, 6.93 s TTFA); Granite procesó los 18/18 casos en **3.86–4.06 s** de TTFA.

## Qué funcionó realmente (y qué falló)

### 1. Por qué se canceló GraniteLoop

En nuestra ejecución controlada `v1` (apenas 1,181 ejemplos limitados a 4K tokens, 15.8 minutos de entrenamiento en una RTX 5090), Granite **sin bucles** saltó de **50.0% → 95.8%** en Query-First Long-DOM (`8K=100%`, `16K=100%`, `32K=88.9%`) y de **20.8% → 84.7%** en DOM-First — superando tanto a Qwen3.5-4B (77.8%) como a LingLoop-2 (66.7%) con cero IDs alucinados. Eso resolvió de inmediato la puerta Go/No-Go: la recurrencia en profundidad solo ralentizaría la inferencia 2× y exigiría mantener un motor personalizado.

### 2. Por qué los datos de calibración y la fórmula de prominencia deciden el éxito de REAP-50

El checkpoint público de AMD `granite-4.0-h-tiny-reap-50-llmcompressor` poda de 64 expertos a 32 usando 128 muestras matemáticas. En tareas de navegador eso cuesta **-14.25 pp** en BFCL (`72.75% → 58.50%`) y **-20.8 pp** en Query-First Long-DOM (`50.0% → 29.2%`).

Recalibramos REAP-50 en una sola pasada hacia adelante sobre 160 trazas de WebBrain, Long-DOM disjuntos y llamadas a funciones generales (195.8K tokens) y comparamos tres fórmulas de prominencia (saliency) antes de cualquier entrenamiento:

- **`mean` (promedio oficial de REAP):** BFCL 60.50%, Long-DOM QF 34.7%.
- **`asst` (ponderado por asistente/llamada a herramienta):** BFCL **69.50%** (+11.0 pp frente a AMD), pero Long-DOM 32K se desplomó a 5.6% porque se podaron los expertos encargados de leer prompts largos.
- **`sum` (norma de activación ponderada por frecuencia):** BFCL **66.50%** (+8.0 pp frente a AMD) y **50.0% Long-DOM QF** — **cero pérdida de anclaje** con una poda del 50 % (`16K=50.0%`, `32K=44.4%`). El solapamiento medio de Jaccard por capa frente a la máscara de AMD es de solo **0.472** (~11.5 expertos distintos por capa).

Aún mejor, confirmamos que los bloques GGUF Q4_K/Q6_K nunca cruzan los límites de los expertos, por lo que recortar cualquier GGUF de Granite de 64 expertos en un modelo exacto de 32 expertos de 2.39 GB toma **~20 segundos** en CPU.

### 3. Corrección de dos errores sutiles de entrenamiento (`v1 → v2 → v3 → v4`)

- **Caída de BFCL en `v1` (-6.25 pp):** Una auditoría fila por fila mostró que el 80 % de las regresiones netas provenía de la falta de casos de **irrelevancia con 0 llamadas** y de **2–4 llamadas paralelas a herramientas**. Añadir ejemplos equilibrados fuera de BFCL (simples, paralelos y de abstención) restauró BFCL de inmediato (`v2: 71.75%`, `v3: 75.00%`).
- **Truncamiento de `ref_id` reales de WebBrain en `v1–v3`:** En los 177 episodios reales reservados, `v3` superó a Qwen3.5-4B en precisión de herramientas (`41.24%` frente a `39.55%`), pero quedó atrás en anclaje exacto de `ref_id` (`11.8%`). La auditoría reveló dos causas: nuestro recortador de contexto anterior a veces eliminaba el turno `<tool_response>` que contenía el `ref_id` dorado, y los menús compactos de 6 herramientas desplazaban la distribución respecto al menú de producción de 46–50 herramientas. En `v4` (`2,834` ejemplos, `max_seq=10,240`), garantizamos estrictamente que la observación con el `ref_id` dorado permaneciera en cada prompt y expusimos menús completos de 46–50 herramientas en el 35 % de los episodios reales — llevando **64e `v4` a 47.46% de precisión en herramientas (+16.4 pp sobre la base), 20.6% de coincidencia exacta de ref y 83.3% en 64K**.

## Entrenamiento de Mamba-2 393× más rápido con Triton

De serie, el método ingenuo `GraniteMoeHybridMambaLayer.torch_forward` de HuggingFace `transformers 4.57` materializa un tensor fp32 6D que tardaba **67.5 segundos y 28.4 GB de VRAM** para una sola pasada hacia adelante de 1,024 tokens en una RTX 5090. Dado que Mamba-2 SSD sin estado inicial es matemáticamente idéntico a la atención lineal con compuerta escalar (`chunk_simple_gla(q=C, k=B, v=x*dt, g=A*dt, scale=1.0)`), parchear `torch_forward` con el kernel fusionado de Triton de `fla-core` redujo el tiempo hacia adelante para `L=1024` a **172 ms** (coincidiendo con los gradientes ingenuos hacia adelante y hacia atrás dentro de un 0.4–0.7 % de error L2 relativo en bf16). Combinar esto con `torch._grouped_mm` para los expertos MoE y proyección `lm_head` solo para el asistente mediante `logits_to_keep` mantuvo el entrenamiento LoRA completo con `max_seq=10,240` cómodamente por debajo de **18 GB de VRAM**.

## Ejecución en GPUs antiguas de 8 GB (nota sobre Polaris Vulkan)

En una **AMD Radeon Pro WX 5100 (8 GB, Windows Vulkan)** de 2016 con contexto de 34K:

- **Qwen3.5-4B (2.62 GB)** y **LingLoop-v1 (5.13 GB)** agotaron ambos el tiempo de espera (`>600 s`) en el prefill de 16K.
- **Granite REAP-50 (2.39 GB)** corrió 100 % en GPU dentro de **5.35 GB de VRAM**, manteniendo **146.7–175.3 tok/s de prefill** y **10.0–10.3 tok/s de decode** hasta llegar a **32K**.

Un problema real de hardware: en las antiguas **AMD Polaris (GCN 4.0)**, el shader Vulkan `ssm_scan` tiene una condición de carrera que provoca repeticiones intermitentes de `'GGGG...'` en los modelos híbridos de Granite (reproducido también en el checkpoint base intacto de IBM). Descargar únicamente los tensores escalares/conv SSM de `<2 MB` a la CPU lo elimina al 100 % (4/4 coincidencias exactas, 0 corrupciones) manteniendo **90–100 tok/s de prefill**:

```bash
llama-server -m webbrain-granite4-htiny-reap50-4b-a1b-Q4_K_M.gguf \
  -ngl 99 -c 32768 --jinja -fa on \
  -ot ssm_a=CPU -ot ssm_conv1d=CPU -ot ssm_dt=CPU -ot ssm_d=CPU
```

En NVIDIA CUDA, Apple Metal y controladores Vulkan más recientes de AMD RDNA, ejecuta la descarga completa estándar en GPU sin ninguna bandera `-ot`:

```bash
llama-server -m webbrain-granite4-htiny-7b-a1b-Q4_K_M.gguf \
  --host 127.0.0.1 --port 8080 -ngl 99 -c 65536 --jinja -fa on
```

## Brecha restante y siguiente paso

En turnos reales multiturno de `pageContent` con escape JSON y 49 herramientas, Qwen3.5-4B sigue liderando en copia exacta de `ref_id` (`44.1%` frente a `20.6%`), en gran parte porque la atención densa destaca al copiar dígitos sin procesar a través de escapes JSON ruidosos cuando un único episodio de `sft-train.jsonl` contiene solo ~434 filas verificables de `ref_id` por debajo de 10K tokens. Ampliar las trazas verificadas multiturno de `ref_id` (además de alineación de preferencias DPO desde `dpo-train.jsonl`) es la siguiente palanca clara — y sigue siendo completamente libre de bucles.

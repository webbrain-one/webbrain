---
title: >
  EXL3 es hoy el mejor formato de cuantización para IA local — especialmente en Blackwell lite
slug: exl3-sparkinfer-blackwell-lite
sortOrder: 10
date: 2026-08-11
readTime: 6 min read
description: >
  EXL3 (el formato de trellis de turboderp, derivado de QTIP) es la mejor cuantización de pocos bits para IA local en hardware Blackwell lite. Ahora corre ~3x más rápido mediante SparkInfer, el fork de vLLM — incluso con cantidades impares de GPU y en DGX Spark.
excerpt: >
  EXL3 conserva más calidad por bit que GGUF o EXL2, se convierte de forma barata y sus GEMM de trellis encajan a la perfección con el hardware Blackwell sm_120/sm_121. SparkInfer (fork de vLLM) lo integró de forma nativa y estamos obteniendo ~3x el throughput de ExLlamaV3 — con paralelismo tensor/expert sensato incluso en cantidades impares de tarjetas.
cardTitle: >
  EXL3 es hoy el mejor esquema de cuantización para IA local
titleTag: >
  EXL3 es hoy el mejor formato de cuantización para IA local — especialmente en Blackwell lite - Blog de WebBrain
ogTitle: >
  EXL3 es hoy el mejor esquema de cuantización para IA local
ogDescription: >
  Cuantización de trellis derivada de QTIP, nativa en el fork SparkInfer de vLLM: ~3x el throughput de ExLlamaV3, bpw fraccionarios, TP en tarjetas impares, soporte de DGX Spark. Además, las model cards EXL3 de turboderp.
twitterTitle: >
  EXL3 es hoy el mejor esquema de cuantización para IA local
twitterDescription: >
  SparkInfer + EXL3 = ~3x la velocidad de ExLlamaV3 en Blackwell lite (DGX Spark / 5090 / PRO 4000 / 5000 / 6000). Funciona con cantidades impares de tarjetas. trellis > todo lo demás a bpw bajos.
keywords:
  - EXL3
  - quantization
  - SparkInfer
  - vLLM
  - ExLlamaV3
  - Blackwell
  - DGX Spark
  - RTX 5090
  - trellis
  - QTIP
  - local LLM
  - MoE
  - tensor parallel
tags:
  - EXL3
  - SparkInfer
  - ExLlamaV3
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  Llevamos unos meses ejecutando modelos locales de todas las formas posibles — GGUF, EXL2, NVFP4, cuantizaciones IQ, lo que sea — y el veredicto se está aclarando: EXL3, de turboderp, es hoy el mejor esquema de cuantización para IA local, y la ventaja es más amplia en hardware Blackwell lite (DGX Spark, RTX 5090, RTX PRO 4000/5000/6000). Lo que cambió recientemente es que ya no está atrapado en un solo motor: SparkInfer, el fork de vLLM, lo integró de forma nativa y ahora renderiza checkpoints EXL3 a aproximadamente 3x el throughput que obteníamos en ExLlamaV3.
---

## Por qué EXL3 supera a todo lo demás a bajos bitrates

EXL3 es una variante simplificada de **QTIP**, de Cornell RelaxML. Donde los i-quants de GGUF y EXL2 usan trucos de redondeo por bloque, EXL3 codifica vectores de pesos de alta dimensión en *estructuras de trellis óptimas de cola que muerde (tail-biting)* mediante codebooks procedurales y un kernel Viterbi fusionado. En la práctica eso significa dos cosas:

1. **Más calidad por bit.** A 3–4 bpw, EXL3 mantiene los modelos coherentes donde los formatos antiguos empiezan a desmoronarse. El repositorio de turboderp tiene Llama-3.1-70B-EXL3 coherente a **1.6 bpw** — con una cabeza de 3 bpw y una caché de 4096 tokens, eso son los 70B completos en menos de 16 GB de VRAM.
2. **Bitrates fraccionarios.** `convert.py -b 4.25` — apuntas a un bitrate que llena tus tarjetas exactamente. Se acabó el "4 bits se queda 2 GB corto, 5 bits no entra".

La economía de la conversión también es parte importante de la historia. El README compara contra **AQLM**: cuantizar un 70B con AQLM tomaba ~720 GPU-horas en un A100 (unos $850 en aquel momento). EXL3 calcula los Hessians sobre la marcha con el kernel Viterbi fusionado y hace toda la conversión en **un solo paso** — un par de minutos para modelos pequeños, unas horas para 70B y más, en un solo RTX 4090. Por eso el formato tiene de verdad una biblioteca de modelos pre-cuantizados en lugar de un par de repositorios de escaparate.

A diferencia de EXL2 (que renombró los tensors para encajar en un mundo con forma de Llama), EXL3 conserva la estructura de archivos HF original, que es exactamente lo que permitió soltarlo en un motor de serving real.

## SparkInfer: EXL3 escapó del sandbox de un solo usuario de ExLlama

El propio ExLlamaV3 recibió este año una enorme aceleración — los kernels de v1.0.0 prácticamente duplicaron el throughput (Qwen3.6-27B: 29 → 50 tok/s, Qwen3.5-0.8B: 268 → 444 tok/s). Con soporte de borradores DFlash alcanza 140+ tok/s en un solo RTX PRO 6000 sobre trazas agénticas/de programación.

Pero ExLlama es una biblioteca de proceso único — mala concurrencia, incómoda para servir. Por eso importa la integración de SparkInfer. **SparkInfer es un fork de vLLM nativo de Blackwell** (de la gente de Local Inference Lab / Bittensor) con su propio conjunto de kernels CUDA ("B12X"). Apunta exactamente a la familia Blackwell de consumo/edge — `sm_120` (serie RTX 50) y `sm_121` (DGX Spark), explícitamente *no* datacenter. Y su backend EXL3 Trellis ([vLLM PR #139](https://github.com/local-inference-lab/vllm/pull/139) + [SparkInfer PR #49](https://github.com/local-inference-lab/b12x/pull/49)) carga checkpoints EXL3 nativos — incluidos payloads MoE GLM/DeepSeek segmentados por rango — **sin reempaquetar ni requantizar**. Basta con lanzar con `--quantization exl3`.

El resultado, desde nuestro equipo (4x RTX PRO 6000, TP4, CUDA 13.2, decodificación especulativa MTP):

<div class="callout">
<ul>
        <li><strong>GLM-5.2 EXL3 a 3.0–3.5 bpw</strong> — ~48.9 tok/s en stream único en las primeras integraciones, <strong>121 tok/s en stream único con MTP3</strong> en la release actual de SparkInfer, 297 tok/s en C4, 436 tok/s agregados en C8</li>
        <li>Prefill de 8K: ~3,200–3,700 tok/s</li>
        <li>Contexto de 251K tokens con KV en fp8/NVFP4 en cuatro tarjetas, con el KV quedando mucho más pequeño que una build GGUF del mismo modelo</li>
</ul>
</div>

Eso es aproximadamente **3x** el throughput sostenido que obteníamos de los mismos checkpoints EXL3 bajo ExLlamaV3. Las victorias vienen de los propios kernels nativos de Blackwell — SparkInfer afirma +86% de decode sobre llama.cpp en un RTX 5090 (512 tok/s a contexto 128 en Qwen3.6-35B-A3B) — más el batching de nivel vLLM sobre un formato que antes era solo de stream único.

## Blackwell lite es el hogar natural de EXL3

"Blackwell lite" es la familia sm_120/sm_121 — las GPUs que viven en tu escritorio y no en un rack:

- **RTX 5090** (32 GB) — el rey del decode a contexto 128; SparkInfer midió 512 tok/s ahí
- **RTX PRO 4000 / 5000 / 6000 Blackwell** — estaciones de 40/96 GB; la PRO 6000 es el punto dulce para modelos de clase DGX en casa sin el ruido del DGX
- **DGX Spark (GB10)** — 128 GB de memoria unificada, sm_121. EXL3 es lo que hace que los modelos MoE de nivel DeepSeek quepan de verdad en uno: la build DeepSeek V4 Flash EXL3 alimenta un MoE de 284B totalmente residente con 262K tokens en un *único* Spark (~38–49 tok/s, ~1,055 tok/s de prefill)

Las GPUs potentes de datacenter apenas importan aquí — estas son exactamente las máquinas donde la calidad por bit del formato se traduce en caber o no caber.

## Las cantidades impares de tarjetas por fin funcionan

El tensor parallel de vLLM de serie exige que los head counts del modelo se dividan exactamente entre el número de GPUs, y `--tensor-parallel-size 3` no es compatible con muchos modelos. Las divisiones flexibles de tensor y expert parallel de ExLlamaV3 manejaron configuraciones impares desde el primer día (colocación por capa y por expert con límites de paralelismo por capa), y SparkInfer hereda esa flexibilidad con el scheduler de vLLM encima.

Nuestra caja de 3 GPUs (5090 + dos PRO 4000 — sí, en serio) funciona sin problemas. Hay registros públicos de **GLM-5.2 (753B) servido con TP=3 en tres DGX Sparks** a 15–16 tok/s de decode con 215K de contexto — un tamaño de modelo simplemente fuera de alcance para cualquier configuración de número par que uno pudiera permitirse. Las tarjetas de tamaños mixtos también funcionan, porque los checkpoints EXL3 segmentados por rango no les importa la VRAM uniforme; se paralelizan experts y canales, no pools de memoria.

## Las model cards de turboderp valen un clic

La [cuenta de Hugging Face](https://huggingface.co/turboderp) de turboderp alberga ya **148 modelos**, con una [colección de modelos EXL3](https://hf.co/collections/turboderp/exl3-models) mantenida. Las tarjetas allí son inusualmente buenas: cada una documenta las variantes de bpw, las opciones de caché KV y qué runtime las probó de verdad. Destacados actuales:

| Modelo | Por qué es interesante |
|---|---|
| [Qwen3.6-27B-exl3](https://huggingface.co/turboderp/Qwen3.6-27B-exl3) | El caballo de batalla de la comunidad (~574 descargas). A 4.15 bpw lo acelera la decodificación especulativa DFlash — 177+ tok/s en trazas de programación, una sola PRO 6000. |
| [DeepSeek-V4-Flash-0731-exl3](https://huggingface.co/turboderp/DeepSeek-V4-Flash-0731-exl3) | 284B / 216 experts a ~3 bpw. Cabe en un DGX Spark; la tarjeta incluye los perfiles de Spark. |
| [Laguna-XS-2.1-exl3](https://huggingface.co/turboderp/Laguna-XS-2.1-exl3) | El modelo pequeño de razonamiento hecho bien — lo que ejecutamos en la ruta local de WebBrain para tareas agénticas baratas. |
| [Laguna-S-2.1-exl3](https://huggingface.co/turboderp/Laguna-S-2.1-exl3) | Hermano del anterior, más capacidad por VRAM. |
| [gpt-oss-120b-exl3](https://huggingface.co/turboderp/gpt-oss-120b-exl3) | El MoE abierto de OpenAI, ~3 bpw; 120B en el rango de dos dígitos de GB. |
| [Mistral-Small-4-119B-2603-exl3](https://huggingface.co/turboderp/Mistral-Small-4-119B-2603-exl3) | La misma categoría de pesos, otros compromisos; bueno para rigs de 3×24GB. |
| [Muse-Glimmer-30B-exl3](https://huggingface.co/turboderp/Muse-Glimmer-30B-exl3) / variante assistant | Recién salido (horas de vida) — el modelo creativo de 30B en EXL3 nativo. |
| [IQuest-Coder-V1-40B-Instruct-exl3](https://huggingface.co/turboderp/IQuest-Coder-V1-40B-Instruct-exl3) | Especializado en código; excelente calidad de programación a ~2.5–3 bpw por GB. |

## Cómo ejecutarlo de verdad

- **Un usuario, una GPU:** quédate con ExLlamaV3 + [TabbyAPI](https://github.com/theroyallab/tabbyAPI/) — instala, apunta a un directorio de modelo, listo.
- **Serving / multiusuario / multi-GPU:** usa el fork SparkInfer de vLLM. Espera una compilación desde el código fuente (CUDA 13.x para Blackwell), luego `--quantization exl3`, pon `--tensor-parallel-size` según tu número de tarjetas (los impares valen), añade `--kv-cache-dtype fp8` en estaciones de trabajo o NVFP4 en GB10.
- **DGX Spark:** sigue una receta fijada (por ejemplo [la de DeepSeek V4 Flash + SparkInfer](https://github.com/0xSero/deepseek-v4-flash-0731-spark-sparkinfer)) — la ruta de atención sm_121 y la carga EXL3 vienen preconfiguradas, y los ajustes de la caché KV importan más que en x86.

## En resumen

GGUF sigue siendo el default seguro si necesitas portabilidad a CPU/Apple/AMD, y NVFP4 tiene su lugar en Blackwell de datacenter. Pero si eres el dueño de la máquina, las tarjetas son NVIDIA y te importa la **calidad por bit por dólar**, EXL3 es el formato y Blackwell lite + SparkInfer es la pila ahora mismo. ~3x sobre ExLlamaV3 con los mismos archivos, concurrencia de serving real, cantidades impares de tarjetas bienvenidas y una biblioteca de primera mano de modelos ya convertidos. Es la mejor configuración de IA local que conozco hoy.

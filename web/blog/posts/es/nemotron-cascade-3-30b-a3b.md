---
title: >
  Nemotron-Labs Cascade-3 30B-A3B: el MoE abierto de programación agéntica de NVIDIA por fin tiene cuantizaciones GGUF
slug: nemotron-cascade-3-30b-a3b
sortOrder: -560
date: 2026-12-23
readTime: 8 min read
description: >
  NVIDIA lanzó Nemotron-Labs Cascade-3 30B-A3B el 18 de diciembre de 2026: un MoE híbrido Mamba de 30B con 3B parámetros activos, posentrenado para programación agéntica con Cascade RL y ya disponible como cuantizaciones GGUF desde ~16.7 GiB. SWE-bench Verified 75.7 y Terminal-Bench 2.1 85.3, todo reportado por el proveedor por ahora.
excerpt: >
  Cascade-3 es la tercera generación del modelo abierto de programación agéntica de NVIDIA: un híbrido Nemotron-H de 31.6B (23 capas Mamba, 23 MoE, 6 de atención) con 3B parámetros activos, entrenado en casi 1M de entornos de programación y terminal. Iguala a Qwen4-35B-A3B en Terminal-Bench 2.1 con 3B activos, alcanza 75.7 en SWE-bench Verified y 97 repositorios de cuantización significan que por fin se ejecuta en local: Q4_K_M con ~24.7 GB cabe en una tarjeta de 32 GB o en una pila 2x16 GB.
titleTag: >
  Cobertura de arquitectura de Nemotron-Labs Cascade-3 30B-A3B - Blog de WebBrain
ogTitle: >
  Nemotron-Labs Cascade-3 30B-A3B: el MoE abierto de programación agéntica de NVIDIA
ogDescription: >
  Arquitectura, entrenamiento Cascade RL, benchmarks del proveedor, tamaños de cuantización GGUF y encaje en hardware local para el modelo híbrido de programación Nemotron-H 30B-A3B de NVIDIA.
twitterTitle: >
  Cascade-3 30B-A3B: MoE de programación agéntica, GGUF ya disponibles
twitterDescription: >
  El MoE híbrido Mamba de 31.6B de NVIDIA con 3B parámetros activos: SWE-bench Verified 75.7, Terminal-Bench 2.1 85.3 (reportado por el proveedor). 97 repos de cuantización, Q4_K_M ~24.7 GB.
keywords:
  - Nemotron-Labs Cascade-3
  - NVIDIA Nemotron
  - 30B-A3B
  - MoE
  - Mamba
  - Nemotron-H
  - agentic coding
  - SWE-bench
  - Terminal-Bench
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
  - MoE
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA lanzó [Nemotron-Labs Cascade-3 30B-A3B](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) en Hugging Face el 18 de diciembre de 2026, y es el modelo de programación agéntica que marcamos en nuestro escaneo del 21 de diciembre pero tuvimos que omitir: por entonces no tenía cuantizaciones GGUF. Eso cambió esta semana — el modelo cuenta ahora con 97 repositorios de cuantización, desde Q2_K con ~16.7 GiB hasta Q8_0, y las compilaciones recientes de llama.cpp incluyen el soporte `nemotron_h` MoE necesario para ejecutarlo. Para ser un modelo de programación de 3B parámetros activos bajo licencia abierta, es un candidato de inferencia local que merece cobertura por méritos propios.

## Qué es realmente Cascade-3

La [ficha del modelo](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) describe un modelo abierto Mixture-of-Experts de 30B con aproximadamente 3B parámetros activados, posentrenado a partir de [NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16](https://huggingface.co/nvidia/NVIDIA-Nemotron-3-Nano-30B-A3B-Base-BF16) — la misma base que Nemotron-Cascade 2. La receta de posentrenamiento es Cascade RL más destilación on-policy multidominio (MOPD), aplicada sobre casi 1M de entornos y tareas que abarcan ingeniería de software, uso de terminal, programación front-end, ciberseguridad y creación 3D. La licencia es el [OpenMDW License Agreement v1.1](https://openmdw.ai/license/1-1/) — permisiva, aunque no es Apache/MIT; trátala como «pesos abiertos bajo términos de NVIDIA», la misma familia que el modelo Nemotron 3.5 Decision que cubrimos antes.

## Arquitectura: un MoE híbrido Mamba

La cadena de arquitectura es `NemotronHForCausalLM` (`nemotron_h`), y las cifras de la ficha son inusualmente específicas:

| Propiedad | Valor |
| --- | --- |
| Parámetros totales | 31,577,937,344 (~31.6B) |
| Parámetros activados | ~3B (la designación A3B) |
| Capas | 52: 23 Mamba, 23 MoE, 6 de atención |
| Dimensión oculta | 2,688 |
| Expertos enrutados | 128, 6 seleccionados por token; 1 experto compartido |
| Cabezas de atención / KV | 32 / 2 (GQA) |
| Vocabulario | 131,072 |
| Límite de contexto en config | 1,048,576 tokens |

Dos detalles estructurales importan para uso local. Primero, la mezcla de capas — 23 capas Mamba-2, 23 capas MoE y solo 6 capas de atención — sigue el patrón híbrido Nemotron-H: los contextos largos resultan baratos porque la mayoría de capas no mantienen caché KV, y las 6 capas de atención usan apenas 2 cabezas KV. Segundo, con 128 expertos enrutados y 6 activos por token más un experto compartido, el cómputo por token se mantiene en territorio A3B aunque los pesos sumen 31.6B: pagas memoria, no FLOPs.

La plantilla de chat es ChatML con modo de razonamiento por defecto (`enable_thinking=True`) y un modo instructivo que abre el turno del asistente con un bloque de razonamiento vacío; en conversaciones multiturno conserva el razonamiento previo salvo que pases `truncate_history_thinking=True`. Las llamadas a herramientas usan el formato XML de Qwen3-Coder, por lo que `--tool-call-parser qwen3_coder` de vLLM y el analizador de razonamiento integrado `nano_v3` manejan ambos.

## Benchmarks: sólidos, pero todos reportados por el proveedor

La tabla principal de la ficha, ejecutada en el entorno mini-swe-agent (temperatura 1.0, top_p 0.95):

| Benchmark | Cascade-3 30B-A3B | Qwen4 35B-A3B | Muse Glimmer-30B | Inkling2 Mini 26B-A5B |
| --- | ---: | ---: | ---: | ---: |
| SWE-bench Verified | 75.7 | — | 76.0 | 79.2 |
| SWE Multilingual | 73.1 | — | 66.9 | 73.7 |
| SWE Pro V1 | 59.4 | 61.7 | 51.2 | — |
| SWE Pro V2 | 95.3 | — | — | — |
| DeepSWE v1.1 | 55.4 | 61.8 | — | 48.2 |
| Terminal-Bench 2.1 | 85.3 | 85.7 | 51.7 | 71.6 |
| Terminal-Bench 4.0 | 19.1 | 19.9 | — | 5.6 |
| NL2Repo | 55.6 | 51.7 | — | — |
| CyberGym | 74.5 | 38.5 | — | — |
| BrowseComp | 70.5 | 66.0 | — | — |
| Tau3 | 72.9 | 67.2 | — | — |
| AIME26 | 93.8 | 92.7 | 94.7 | — |
| GPQA-Diamond | 84.8 | 86.0 | 83.5 | — |
| HLE (sin herramienta) | 15.4 | 21.4 | 22.0 | — |

La lectura honesta: Cascade-3 iguala o supera a Qwen4-35B-A3B en la mayoría de las filas agénticas (Terminal-Bench 2.1 con 85.3 frente a 85.7 es un empate, NL2Repo y CyberGym son victorias claras, DeepSWE y HLE son derrotas) activando solo 3B parámetros. BrowseComp 70.5 y Tau3 72.9 son las filas que más deberían interesar a quien construye un agente de navegador: son benchmarks generales de uso web y de herramientas, no solo de código.

**Todavía no hay mediciones independientes.** Cada puntuación anterior procede de los propios bancos de pruebas de NVIDIA, y el [análisis de Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/) confirma que Artificial Analysis tampoco ha listado puntuación alguna. El informe técnico sigue pendiente, así que trata la tabla como afirmaciones del proveedor hasta que alguien la vuelva a ejecutar — exactamente el tipo de prueba que correríamos en el banco propio de WebBrain antes de adoptarlo como planificador.

## Cuantización: 97 repositorios, y los tamaños caben en 32 GB

La razón de rechazo de nuestro último escaneo — sin GGUF — desapareció. El [árbol del modelo](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) lista 97 cuantizaciones; las dos más usadas son [la de bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) y [la de mradermacher](https://huggingface.co/mradermacher/Nemotron-Labs-Cascade-3-30B-A3B-GGUF). Tamaños representativos (bartowski, GB decimales):

| Cuantización | Tamaño |
| --- | ---: |
| IQ2_XXS | 18.1 GB |
| Q3_K_S | 18.2 GB |
| Q4_0 | 18.3 GB |
| Q4_K_M | 24.7 GB |
| Q5_K_M | 26.2 GB |
| Q6_K | 33.6 GB |
| Q8_0 | 33.6 GB |

Fíjate en el suelo: incluso IQ2_XXS pesa ~18 GB porque el conteo total de 31.6B parámetros es real — este es un modelo pesado en memoria y ligero en cómputo. En nuestro hardware de referencia eso significa:

- **RTX 5060 Ti / 4060 Ti 16 GB (tarjeta única):** nada cabe por completo en la tarjeta; Q2_K/Q3_K_S con ~16.7–18.2 GiB necesita descarga a CPU de los tensores de expertos. Con 3B parámetros activos, la inferencia MoE con descarga a CPU resulta realmente viable: los expertos ocupan el grueso de los pesos y la ruta activa es pequeña.
- **Intel Arc Pro B70 32 GB:** Q4_K_M (~24.7 GB) cabe con margen para contexto. Este es su hogar natural en una sola tarjeta.
- **Pila 2x 16 GB (32 GB en total):** Q4_K_M se reparte limpiamente entre ambas tarjetas.

**OpenRouter:** no listado — comprobado en la [API de modelos](https://openrouter.ai/api/v1/models) el 23 de diciembre de 2026; no existe ninguna entrada para Cascade-3, así que la ejecución local o vLLM autoalojado son las únicas vías para usarlo.

Para llama.cpp, necesitas una compilación que entienda `nemotron_h` MoE — los repositorios de cuantización se probaron con compilaciones de mediados de diciembre de 2026 (por ejemplo, el repo de Jpluethe cita llama.cpp `59b7165`; compilaciones integradas antiguas en apps como LM Studio u Ollama pueden carecer de ella). El soporte oficial de vLLM llega desde `vllm>=0.25.1` con el plugin analizador de razonamiento `nano_v3`.

## Contexto WebBrain

Cascade-3 apunta directamente al nicho de agentes de programación y terminal, pero las filas de BrowseComp/Tau3 lo convierten también en un **candidato plausible a planificador general**: entrenamiento agéntico en uso de herramientas, modos de razonamiento e instrucción, y una ruta de decodificación de 3B activos que mantiene la latencia razonable en hardware de consumo. El diseño híbrido Mamba es la apuesta interesante: si la afirmación de NVIDIA de que estas capas escalan hasta 1M de contexto se cumple en la práctica, un planificador local podría mantener historiales largos de navegación sin el muro de caché KV que frena a los modelos densos de 30B.

Las salvedades son las mismas que en cada lanzamiento abierto reciente de NVIDIA: OpenMDW-1.1 no es una licencia permisiva estándar, cada benchmark es reportado por el proveedor y la comunidad de verificación independiente aún no ha llegado. Conviene seguir de cerca el informe técnico y las reejecuciones de terceros en SWE-bench; si un banco de pruebas independiente reproduce algo cercano a 75.7 en SWE-bench Verified con 3B activos, este pasa a ser el modelo local de referencia para programación agéntica. Hasta entonces es «afirmaciones sólidas del proveedor, por fin ejecutable en local»: merece descargar una cuantización en la tarjeta de 32 GB, pero no una migración de planificador.

**Enlaces:** [Ficha del modelo](https://huggingface.co/nvidia/Nemotron-Labs-Cascade-3-30B-A3B) · [Blog de investigación de NVIDIA](https://research.nvidia.com/labs/nemotron/nemotron-cascade-3/) · [GGUF de bartowski](https://huggingface.co/bartowski/Nemotron-Labs-Cascade-3-30B-A3B-GGUF) · [Análisis de Tokenstrom](https://tokenstrom.com/posts/nemotron-cascade-3-under-the-microscope-nvidia-s-coding-model-for-24-g/)

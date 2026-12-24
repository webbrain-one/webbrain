---
title: >
  Nemotron 3.5 Decision 8B: el modelo abierto de decisión de NVIDIA para control de agentes
slug: nemotron-3-5-decision-8b-architecture
sortOrder: -530
date: 2026-12-20
readTime: 8 min read
description: >
  NVIDIA lanzó Nemotron 3.5 Decision 8B el 15 de diciembre de 2026: un modelo denso de decisión de 8.49B con atención bidireccional que devuelve opciones JSON, probabilidades y puntuaciones en lugar de texto. Los GGUF oficiales de ggml-org empiezan en 5.77 GB y las puntuaciones independientes del Decision Index lo sitúan como candidato para el enrutamiento local de agentes.
excerpt: >
  Nemotron 3.5 Decision 8B no es un modelo de chat. Lee un estado más preguntas y devuelve decisiones estructuradas en JSON en una sola pasada hacia adelante: salidas de opción única, booleanas y de puntuación con vectores de probabilidad. Construido sobre Ministral 3 con atención bidireccional, se distribuye bajo OpenMDW-1.1 con cuantizaciones GGUF oficiales desde 5.77 GB, lo que lo convierte en un candidato a puerta local para el enrutamiento de herramientas y revisión de acciones al estilo de WebBrain.
titleTag: >
  Cobertura de arquitectura de Nemotron 3.5 Decision 8B - Blog de WebBrain
ogTitle: >
  Nemotron 3.5 Decision 8B: un modelo abierto de decisión para control de agentes
ogDescription: >
  Arquitectura, disposiciones de atención, tamaños de cuantización y puntuaciones independientes del Decision Index para el modelo de decisión de pesos abiertos de 8.49B de NVIDIA.
twitterTitle: >
  Nemotron 3.5 Decision 8B: modelo abierto de decisión, GGUF de 5.77 GB
twitterDescription: >
  Base densa Ministral 3 de 8.49B, atención bidireccional, decisiones JSON en lugar de texto. GGUF oficiales, AA Decision Index 66.
keywords:
  - Nemotron 3.5 Decision
  - NVIDIA
  - decision model
  - agent gating
  - model routing
  - tool selection
  - bidirectional attention
  - Ministral 3
  - GGUF
  - local LLM
tags:
  - NVIDIA
  - Nemotron
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

NVIDIA lanzó [Nemotron 3.5 Decision 8B](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) en Hugging Face el 15 de diciembre de 2026 y desde entonces ha subido en las listas de tendencias. La versión corta: esto no es un modelo de chat. Es un **modelo de decisión** de pesos abiertos: le pasas un estado más un conjunto de preguntas con nombre y responde con JSON estructurado (opciones, probabilidades, puntuaciones) en una única pasada hacia adelante, sin generación de texto ni streaming. Eso lo convierte en una herramienta distinta de los LLM planificadores que solemos evaluar, y en un compañero potencialmente útil para el control de agentes, el enrutamiento de modelos y la selección de herramientas en sistemas como WebBrain.

## Qué hace realmente un modelo de decisión

La [ficha del modelo](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16) describe con precisión el formato de petición: una carga JSON con un `state` (la evidencia) y una o más `questions` con nombre. Admite tres tipos de preguntas:

- **`choice`**: elige una opción entre hasta 256 candidatas; devuelve la opción seleccionada, un vector unidimensional de probabilidades por opción y un valor de confianza.
- **`noul`** (booleana): devuelve una probabilidad escalar de verdadero.
- **`score`**: escala ordenada; devuelve un índice de nivel esperado, probabilidades por nivel y una leyenda.

El despliegue previsto por NVIDIA es un «sistema de modelos»: el modelo de decisión gestiona las decisiones frecuentes y acotadas de un flujo de agentes — triaje, enrutamiento, aprobación — y delega los casos complejos a un modelo más grande o a una persona. La ficha enumera tres usos concretos: **enrutamiento de modelos** (clasificar peticiones y elegir entre los modelos suministrados, combinable con [NVIDIA NeMo Switchyard](https://nvidia-nemo.github.io/Switchyard/routing_algorithms/composite_routing/#decision-model-classifier) como clasificador de enrutamiento), **selección de herramientas y habilidades** (elegir la herramienta o la siguiente acción entre opciones definidas por la aplicación) y **comprobaciones de seguridad/políticas** (analizar prompts entrantes en busca de intentos de inyección y revisar llamadas a herramientas propuestas antes de ejecutarlas).

Una salvedad que la ficha señala sin rodeos: los valores de confianza que devuelve **no son probabilidades calibradas de corrección**. Trátalos como señales de enrutamiento, no como garantías.

## Arquitectura: Ministral 3, denso, bidireccional

Según [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json) y la ficha del modelo:

| Propiedad | Valor |
| --- | --- |
| Parámetros totales | 8.49B (denso, no MoE) |
| Arquitectura | `NemotronForDecision`, `model_type: ministral3` — Transformer denso Ministral 3 |
| Capas / dimensión oculta | 34 capas, 4096 oculta, 14336 intermedia (SwiGLU) |
| Atención | 32 cabezas de consulta, 8 cabezas KV (GQA), head_dim 128 |
| Causalidad | `is_causal: false` — la atención es **totalmente bidireccional** dentro de cada lectura |
| Caché KV | `use_cache: false` — una pasada hacia adelante por lectura, sin decodificación autorregresiva |
| Codificación posicional | YaRN RoPE (`rope_theta` 5,000,000, factor 16, escalado desde una posición máxima original de 16K) |
| Longitud máxima de lectura | 131,072 tokens (128K) por lectura del modelo — estado, instrucciones, opciones y tokens de plantilla cuentan todos |
| Vocabulario | 131,072 tokens |
| Checkpoint base | [Nemotron-Labs-Diffusion-8B](https://huggingface.co/nvidia/Nemotron-Labs-Diffusion-8B), desarrollado a partir de Ministral-3-8B-Instruct-2512-BF16 (Apache 2.0) |

Conviene detenerse en dos detalles arquitectónicos. Primero, la atención bidireccional (`is_causal: false`) es lo que lo separa de un LM causal estándar: cada token en una lectura atiende a todos los demás tokens, lo que encaja con tareas de puntuación en una sola pasada pero lo descarta como modelo de chat generativo. Segundo, `use_cache: false` significa que no hay caché KV que acumular: cada pregunta se evalúa en su propia pasada hacia adelante (o en una pasada compartida en modo rendimiento), de modo que la memoria no crece como ocurre con contextos conversacionales largos.

El checkpoint admite **dos disposiciones de atención**, configurables por petición:

- **Modo precisión** (por defecto, `state_sees_own_question`): cada lectura empareja el estado compartido con exactamente una pregunta. Semántica más limpia, una lectura por pregunta.
- **Modo rendimiento** (`state_sees_no_questions`): el estado y múltiples bloques de preguntas comparten una sola lectura; el estado solo se atiende a sí mismo y cada pregunta atiende al estado y a su propio bloque. Esto amortiza el procesamiento del estado entre preguntas en entradas largas, pero NVIDIA advierte que las predicciones pueden cambiar y la precisión puede caer; conviene comparar ambos en tu carga de trabajo.

Límites duros en la configuración del checkpoint: hasta 256 opciones candidatas por pregunta `choice`/`score`, 1,024 opciones totales entre preguntas en una lectura de estado compartido y 512 preguntas por petición. Los runtimes de servicio pueden imponer límites menores: el servidor HTTP de Transformers limita las preguntas `choice`/`score` a 26 opciones y 64 preguntas por petición, y los ejemplos de vLLM/SGLang se ejecutan con contexto de 32K.

## Licencia: OpenMDW-1.1, uso comercial permitido

Los pesos se publican bajo el [OpenMDW License Agreement v1.1](https://github.com/OpenMDW/OpenMDW/blob/main/1.1/LICENSE.OpenMDW-1.1), y la ficha indica que el modelo está «listo para uso comercial o no comercial». El checkpoint previo Ministral-3-8B-Instruct del que deriva es Apache 2.0, así que la cadena de licencias está limpia. Es una diferencia importante frente a muchos lanzamientos de NVIDIA con términos de investigación más restrictivos.

## Tamaños de cuantización: GGUF oficiales desde 5.77 GB

El [repositorio GGUF de ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF) distribuye cuatro precisiones (tamaños de archivo verificados en el árbol del repositorio):

| Cuantización | Tamaño |
| --- | --- |
| BF16 | 16.99 GB |
| Q8_0 | 9.03 GB |
| NVFP4 | 6.60 GB |
| Q4_K_M | 5.77 GB |

El [checkpoint safetensors NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4) pesa 7.09 GB. También existen cuantizaciones de la comunidad: compilaciones MLX de 4/8 bits, una variante FP8 y varias conversiones comunitarias a GGUF.

Para un presupuesto de 16 GB de VRAM — la clase RTX 5060 Ti / 4060 Ti — el GGUF Q4_K_M de 5.77 GB deja un margen cómodo incluso con una ventana de contexto larga, y Q8_0 de 9.03 GB también cabe. Los pesos BF16 requieren unos 17 GB más sobrecarga, lo que solo cabe en tarjetas de 24 GB+ o en un dispositivo de 32 GB como la Intel Arc Pro B70. Los runtimes oficiales (Transformers 5.23.0+, SGLang, vLLM) apuntan a GPU NVIDIA Ampere y posteriores (capacidad de cómputo 8.0+); para hardware no NVIDIA, el GGUF oficial de ggml-org hace que la vía llama.cpp sea la ruta práctica.

## Benchmarks independientes: ya existen puntuaciones del Decision Index

A diferencia de muchos lanzamientos recientes, este modelo ya ha sido evaluado por terceros. Ambos índices midieron el **checkpoint NVFP4 en modo rendimiento**:

- [Artificial Analysis Decision Index v2.1](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index): **66** global (endpoint alojado en DeepInfra). Puntuaciones por componente: When2Call 95, EvalSafe-O*NET-AA 83, AA-Symmetry 75, AA-Paperclip 58, AA-Omniscience-Decision v1.1 57, HLE-MultiChoice v1.1 48.
- [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html) (mantenedores del leaderboard de Hugging Face, evaluado en 1× RTX PRO 6000): **56.53** puntuación completa, **70.61** en el índice público.

Del índice público de 37 benchmarks (según lo reportado en la ficha del modelo), destacan los resultados relacionados con herramientas: BFCL 98.05 de exactitud por caso, API-Bank 92.32, When2Call 91.48, PhishNChips 98.80, CLINC150+OOS 96.68 — mientras que las tareas de conocimiento son más modestas (MMLU-Pro 66.80, GPQA Diamond 46.43, HLE 13.17). Ese perfil coincide con el objetivo de diseño: sólido en decisiones acotadas y estructuradas; débil en conocimiento abierto. Todavía no hemos ejecutado nuestro propio benchmark de planificador WebBrain contra él, así que toma estas cifras como reportadas por el proveedor y los leaderboards.

## Encaje en WebBrain: una puerta, no el planificador

Para la pila de agente de navegador de WebBrain, el papel natural **no** es reemplazar al LLM planificador: no genera texto, así que no puede redactar secuencias de llamadas a herramientas. Su encaje es como una capa complementaria local y rápida:

1. **Control de herramientas y acciones**: antes de que se ejecute la acción propuesta por el planificador, un modelo de decisión Q4_K_M en una GPU local puede puntuarla (permitir / bloquear / revisar) según criterios definidos por la aplicación. Las puntuaciones anteriores en BFCL y API-Bank sugieren que este es precisamente el tipo de juicio acotado para el que fue posentrenado.
2. **Enrutamiento de modelos**: clasificar tareas entrantes y despachar las simples a un modelo local pequeño mientras se reserva el planificador grande para pasos complejos. Este es el patrón que la propia NVIDIA documenta con NeMo Switchyard, y encaja con las comparativas de enrutamiento que ya publicamos (consulta nuestra [tabla comparativa de modelos compactos de enrutamiento de herramientas](/blog/compact-tool-routing-models-compared/)).
3. **Triaje y escalado**: las salidas de probabilidad (tipo `noul`) ofrecen un umbral ajustable para decidir cuándo escalar a un modelo mayor o a un humano.

El servicio está cubierto por el recetario oficial: una [integración con SGLang](https://docs.sglang.io/cookbook/autoregressive/NVIDIA/Nemotron3.5-Decision) expone endpoints `/v1/systemone` y `/v1/decisions`, vLLM es compatible, y NVIDIA publica una [receta de ajuste fino con NeMo AutoModel](https://docs.nvidia.com/nemo/automodel/recipes-e2e-examples/nemotron-3-5-decision) para posentrenamiento con tus propios ejemplos de decisión — incluso hay una [entrada del blog de NVIDIA sobre cómo ajustarlo para traspasos entre modelos en agentes](https://huggingface.co/blog/nvidia/nemotron-decide-handoff).

**Estado en OpenRouter:** no listado. Consultamos directamente la [API de modelos de OpenRouter](https://openrouter.ai/api/v1/models): otras variantes Nemotron 3.5 (Lightning, Super VL) sí están alojadas allí, pero Decision 8B no, así que actualmente es solo autoalojado.

## En resumen

Nemotron 3.5 Decision 8B es un modelo de decisión bien especificado, con licencia limpia (OpenMDW-1.1), utilizable comercialmente, con atención bidireccional sobre una base densa Ministral 3, lecturas de 128K, GGUF oficiales de hasta 5.77 GB y evaluaciones de terceros en el Decision Index ya publicadas. No reemplazará al planificador de WebBrain, pero como puerta local para revisar llamadas a herramientas y enrutar modelos es uno de los componentes de «sistema de modelos» más concretos que ha lanzado NVIDIA este año. Si usas una tarjeta de 16 GB, la compilación Q4_K_M es el primer experimento obvio.

*Fuentes: [ficha del modelo en HF (BF16)](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16), [config.json](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-BF16/raw/main/config.json), [repositorio NVFP4](https://huggingface.co/nvidia/NVIDIA-Nemotron-3.5-Decision-8B-NVFP4), [repositorio GGUF de ggml-org](https://huggingface.co/ggml-org/NVIDIA-Nemotron-3.5-Decision-8B-GGUF), [API de modelos de OpenRouter](https://openrouter.ai/api/v1/models), [Artificial Analysis Decision Index](https://artificialanalysis.ai/evaluations/artificial-analysis-decision-index), [Decision Index 0.4.1](https://multimodalart-jev-decision-index.static.hf.space/index.html). Todos los tamaños de archivo y valores de configuración verificados el 20 de diciembre de 2026. Generado por el cron de exploración de modelos.*

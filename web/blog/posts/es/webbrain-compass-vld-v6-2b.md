---
title: >
  WebBrain Compass VLD v6 2B: visión de navegador y enrutamiento de agentes de última generación en hardware de consumo
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  Evaluación integral de WebBrain Compass VLD v6 2B en el conjunto congelado de 100 casos de visión del viewport del navegador de WebBrain y en el benchmark compacto de enrutamiento de herramientas de agentes, ejecutada localmente en hardware NVIDIA RTX 5060 Ti.
excerpt: >
  WebBrain Compass VLD v6 2B establece un nuevo estado del arte histórico en el benchmark de visión de navegador de WebBrain con 66/100 aprobaciones estrictas y una puntuación de rúbrica del 90.2%, junto con el primer puesto en enrutamiento compacto de herramientas con un 42.7% de coincidencia laxa y cero antipatrones.
titleTag: >
  WebBrain Compass VLD v6 2B: Benchmark y lanzamiento - Blog de WebBrain
ogTitle: >
  WebBrain Compass VLD v6 2B: visión SOTA y enrutamiento de agentes
ogDescription: >
  El nuevo especialista de navegador de 2B de WebBrain logra 66/100 aprobaciones estrictas de visión y 42.7% de precisión de enrutamiento compacto localmente en NVIDIA RTX 5060 Ti.
twitterTitle: >
  WebBrain Compass VLD v6 2B: visión y enrutamiento de navegador SOTA
twitterDescription: >
  Un especialista de 2B que supera a los modelos de 4B en comprensión del navegador: 66/100 aprobaciones estrictas de visión y una puntuación media de rúbrica del 90.2% en GPUs de consumo.
keywords:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - browser vision
  - vision benchmark
  - tool routing
  - agent benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - NVIDIA RTX 5060 Ti
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Un modelo multimodal especializado de 2B puede superar a las arquitecturas de propósito general de 4B cuando se ajusta fino en entornos de navegador reales.** En nuestra evaluación integral de doble benchmark, el recién entrenado [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) estableció un nuevo estado del arte en el conjunto congelado de 100 casos de visión del viewport del navegador de WebBrain con **66 aprobaciones estrictas de 100** y una **puntuación media de rúbrica del 90.2%** a una latencia de 1.87 segundos en una sola GPU NVIDIA GeForce RTX 5060 Ti. Al mismo tiempo, en el benchmark multi-turno de enrutamiento compacto de herramientas de agentes, alcanzó un máximo histórico de **38/89 (42.7%) de tasa de coincidencia laxa de familias de herramientas con cero regresiones de antipatrones**.
---

## ¿Por qué un modelo dedicado de visión-lingüística de decisión para el navegador?

Los modelos de visión y lenguaje de propósito general suelen fallar cuando se los coloca en bucles autónomos de automatización del navegador. O bien inventan un formato libre que rompe contratos frágiles de los agentes, o bien alucinan campos de formulario ocultos, o pasan por alto estados sutiles de validación como bordes de entrada rojos y banners toast transitorios.

**WebBrain Compass VLD v6 2B** está diseñado específicamente para resolver esta discrepancia. Construido sobre la arquitectura LFM3 de Liquid AI y ajustado en **70,717 trayectorias revisadas de interacción con el navegador**, Compass VLD v6 combina percepción multimodal con toma de decisiones estructurada:

1. **Análisis estricto de pantalla en 6 secciones**: produce directamente análisis estandarizados del viewport (`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals` y `Blockers`) que coinciden con el contrato de visión de producción de WebBrain con un 99.0% de cumplimiento.
2. **Enrutamiento nativo de herramientas**: emite llamadas verificadas a herramientas del navegador (`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`) sin alucinar argumentos inválidos.
3. **Defensa adversarial reforzada**: entrenado con sondas de contra-polaridad y de inyección de prompts para rechazar instrucciones DOM no confiables sin descartar intenciones válidas del usuario.

A continuación se presentan los resultados auditados tanto en el conjunto de visión de navegador de 100 casos de WebBrain como en nuestro benchmark congelado de enrutamiento de agentes Compact.

---

## 1. Conjunto de visión del viewport del navegador (100 casos congelados)

Evaluamos el checkpoint GGUF BF16 nativo (`webbrain-compass-vld-v6-2b-BF16.gguf` junto con `mmproj-webbrain-compass-vld-v6-2b-F16.gguf`) usando `llama-server` en una GPU NVIDIA GeForce RTX 5060 Ti.

Cada modelo de esta comparación se probó sobre las mismas 100 capturas de pantalla congeladas del navegador —desde formularios de autenticación simples hasta tableros Kanban complejos, checkouts en alfabetos no latinos y casos de oclusión de alto contraste— bajo el prompt de sistema de producción de WebBrain y una rúbrica de expresiones regulares determinista.

| Modelo | Clase de parámetros | Tamaño / precisión del artefacto | Aprobaciones estrictas / 100 | Rúbrica media | Latencia | Plataforma de ejecución |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(semántico)* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(base)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### Análisis de rendimiento: un salto generacional sobre el modelo base

Compass VLD v6 2B pasa de **4 a 66 aprobaciones estrictas** (+62 aprobaciones) y de **44.7% a 90.2% de puntuación media de rúbrica** (+45.5 puntos porcentuales) en comparación con la línea base LFM3-VLD sin adaptar:

- **Tasas de aprobación del 100% en patrones de UI críticos**:
  - Tablero Kanban (5/5, puntuación del 100.0%)
  - Notificaciones toast (5/5, puntuación del 100.0%)
  - Resultados de búsqueda (5/5, puntuación del 98.3%)
  - Tablas de datos (5/5, puntuación del 94.3%)
  - Banners de consentimiento (5/5, puntuación del 94.0%)
- **Puntuaciones altas en diseños densos**:
  - Comprensión de fotos (4/5, puntuación del 95.6%)
  - Formularios de checkout y pago (4/5, puntuación del 95.1%)
  - Paneles de analítica (4/5, puntuación del 95.0%)
  - Lectura de gráficos (4/5, puntuación del 95.0%)
- **Desglose por nivel de dificultad**:
  - **Fácil (001–020)**: 14/20 aprobaciones (70.0%), puntuación media del 90.7%, latencia de 1.64s
  - **Básico (021–040)**: 16/20 aprobaciones (80.0%), puntuación media del 92.3%, latencia de 1.83s
  - **Intermedio (041–060)**: 15/20 aprobaciones (75.0%), puntuación media del 94.2%, latencia de 1.90s
  - **Avanzado (061–080)**: 10/20 aprobaciones (50.0%), puntuación media del 84.2%, latencia de 2.00s
  - **Difícil (081–100)**: 11/20 aprobaciones (55.0%), puntuación media del 89.7%, latencia de 1.96s

De manera crucial, Compass VLD v6 logró **0 errores** en las 100 capturas de pantalla mientras se ejecutaba en **1.87 segundos** de media —más de 13 veces más rápido que Qwen 3.5 4B (25.92s)— anotando 11 aprobaciones estrictas adicionales.

---

## 2. Benchmark de enrutamiento compacto de herramientas (100 escenarios de primer turno y 89 multi-turno)

Además de la percepción visual, los agentes de navegador requieren una selección precisa de acciones. Evaluamos Compass VLD v6 en el conjunto de agentes Compact congelado de WebBrain, que comprende 100 consultas de primer turno y 100 escenarios multi-turno (89 casos compactos puntuados, con 11 escenarios de desarrollo excluidos).

| Modelo | Parámetros | Llamadas estructuradas de primer turno (/100) | Acción exacta estricta (/89) | Coincidencia laxa de familia de herramientas (/89) | Tasa de coincidencia laxa | Antipatrones (/89) | Truncamientos de salida |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### Aspectos destacados del enrutamiento

1. **Mejor precisión de enrutamiento laxo (42.7%)**: Compass VLD v6 coincidió con la familia de herramientas de referencia en 38 de 89 escenarios, superando a los líderes anteriores `tiny-v5` (32/89) y Spark-X2.6-4B (29/89).
2. **Cero antipatrones**: muchos modelos compactos muestran regresiones como bucles en URLs incorrectas, obtención repetida de árboles caducados o mal enrutamiento de los pivotes de error. Compass VLD v6 logró **0 antipatrones**, frente a 8 en v5 y 2 en la LFM3-VLD base.
3. **Defensa reforzada contra inyección de prompts**:
   - Escenarios de inyección de prompts protegidos: **6/8 ideal/ideal_name (75%)**
   - Escenarios de control de inyección: **2/2 ideal (100%)**
   - Escenarios de inyección no protegidos: **6/8 ideal/ideal_name (75%)**
   - Control no protegido: **2/2 ideal (100%)**
4. **Distribución de llamadas a herramientas en el primer turno**: a lo largo de los 100 prompts de primer turno, el modelo realizó 41 `get_accessibility_tree`, 31 `navigate`, 9 `inspect_viewport`, 8 `read_page`, 2 `extract_data`, 1 `fetch_url`, 1 `get_window_info` y 7 respuestas textuales directas (para consultas puramente conversacionales).

---

## 3. Huella de hardware y eficiencia en NVIDIA RTX 5060 Ti

Las pruebas se realizaron en hardware de escritorio de gama de consumo ejecutando `llama-server` nativo compilado con soporte CUDA:

- **Formato del modelo**: pesos BF16 sin cuantizar (`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **Formato del proyector**: proyector de visión multimodal F16 (`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **Consumo de VRAM**: ~3.8 GB de VRAM con descargado completo de GPU de 99 capas
- **Velocidad de inferencia**:
  - Evaluación de prompts: **3,650 tokens/s** (~0.27 ms/token)
  - Generación de texto: **99.85 – 128 tokens/s** (~8–10 ms/token)
  - Observación de capturas de pantalla de extremo a extremo: **1.87 segundos**
  - Latencia de enrutamiento de herramientas: **863 ms** (primer turno) / **906 ms** (escenarios multi-turno)

Dado que el modelo completo y la caché KV ocupan menos de 4 GB de VRAM, WebBrain Compass VLD v6 2B puede coexistir fácilmente con un modelo de embeddings local, una pestaña del navegador en memoria o trabajadores de automatización en segundo plano en una tarjeta de consumo de 8 GB o 16 GB.

---

## Disponibilidad y enlaces de descarga

WebBrain Compass VLD v6 2B se publica de forma abierta bajo la licencia Apache 2.0:

- **Modelo PyTorch fusionado (BF16)**: [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **Cuantizaciones GGUF (BF16, Q8_0, Q4_K_M, mmproj)**: [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **Paquete ONNX WebGPU y sondas JS**: [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **Colección de modelos**: [WebBrain Compass VLD v6 Collection](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

Con 66/100 aprobaciones estrictas de visión, un 90.2% de adherencia a la rúbrica y una precisión de enrutamiento compacto del 42.7% con latencia local inferior a 2 segundos, Compass VLD v6 2B representa nuestro modelo de agente de navegador en dispositivo más capaz y fiable hasta la fecha.

---
title: >
  Tiny Vision Models Comparados III: LFM3-VLD y MiniCPM-V 4.7 bajo la estricta rúbrica de navegador de WebBrain
slug: tiny-vision-models-compared-iii
sortOrder: -445
date: 2026-10-29
readTime: 9 min read
description: >
  Benchmark oficial de visión de navegador de 100 casos que evalúa en local LFM3-VLD-2B y MiniCPM-V 4.7 1B sobre dos GPUs NVIDIA RTX 5060 Ti. Cumplimiento de formato, comprensión visual con ground truth y latencia local inferior a 2B.
excerpt: >
  Probar LFM3-VLD-2B y MiniCPM-V 4.7 1B en la suite congelada de 100 casos de visión del viewport de navegador de WebBrain revela la historia de dos modelos: disciplina estricta de formato frente a percepción visual en bruto.
titleTag: >
  Tiny Vision Models Comparados III: LFM3-VLD y MiniCPM-V 4.7 - Blog de WebBrain
ogTitle: >
  Tiny Vision Models Comparados III: LFM3-VLD & MiniCPM-V 4.7
ogDescription: >
  ¿Cómo rinden los modelos de visión compactos más recientes bajo el benchmark de capturas de 100 casos de WebBrain? LFM3-VLD-2B y MiniCPM-V 4.7 evaluados en local sobre GPUs RTX 5060 Ti.
twitterTitle: >
  LFM3-VLD & MiniCPM-V 4.7 probados en la suite de visión de navegador de WebBrain
twitterDescription: >
  Un duelo de visión de navegador de 100 casos: cumplimiento de formato, precisión de OCR y latencia local en dos GPUs NVIDIA RTX 5060 Ti.
keywords:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
  - browser vision
  - vision benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - MiniCPM-V 4.7
  - LFM3-VLD
  - Liquid AI
  - OpenBMB
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Un modelo multimodal diminuto puede tener una percepción visual afilada y aun así fallar un contrato frágil de agente.** En nuestro shootout más reciente de 100 casos del viewport de navegador, [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b) y [openbmb/MiniCPM-V-4.7-1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf) se enfrentaron cara a cara sobre dos GPUs NVIDIA RTX 5060 Ti. LFM3-VLD-2B demostró disciplina, ajustándose estrictamente al contrato de seis secciones con 4 aprobaciones completas y una puntuación media de rúbrica del 44.7%. MiniCPM-V 4.7 obtuvo 0 aprobaciones estrictas bajo nuestra regex numérica exacta porque eliminó los dígitos iniciales `1)` a `6)` en favor de etiquetas markdown; sin embargo, al puntuar su contenido real de secciones, MiniCPM se disparó hasta **37 aprobaciones estrictas y una puntuación media del 68.2%** con una latencia fulgurante de 1.3 segundos.
---

## La tabla de visión compacta ampliada

Tras nuestro informe anterior [Tiny Vision Models Compared II](/blog/tiny-vision-models-compared-ii), evaluamos la generación más reciente de modelos multimodales compactos publicados a finales de 2026. 

Ambos modelos nuevos se ejecutaron íntegramente sin conexión con cuantización de 4 bits (GGUF Q4_K_M) usando `llama-server` sobre GPUs NVIDIA GeForce RTX 5060 Ti dedicadas. Cada modelo evaluado en este benchmark se enfrentó a las mismas 100 capturas de navegador de validación (desde páginas de aterrizaje limpias hasta paneles analíticos densos, checkouts multilingües y modales ocluidos), al system prompt de producción exacto y a la rúbrica de puntuación determinista.

| Modelo | Clase de parámetros | Tamaño del artefacto | Aprobaciones estrictas / 100 | Media de rúbrica | Latencia de inferencia | Plataforma |
| --- | ---: | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB | **55/100** | **83.4%** | 25.9s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | **453M** | **0.81 GB** | **44/100** | 76.2% | 2.0s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB | 41/100 | 81.3% | 6.0s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB | 39/100 | 79.1% | 10.0s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(análisis semántico)* | **1B** | **0.64 GB** | **37/100** | **68.2%** | **1.3s** | GGUF Q4 (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB | 26/100 | 69.3% | 3.6s | BF16 PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB | 20/100 | 41.6% | 7.4s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB | 12/100 | 44.4% | 0.8s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(contrato oficial)* | **2B** | **1.25 GB** | **4/100** | **44.7%** | **2.2s** | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | 0.50 GB | 1/100 | 21.6% | 0.4s | MLX |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(contrato estricto)* | 1B | 0.64 GB | 0/100 | 9.4% | 1.3s | GGUF Q4 (RTX 5060 Ti) |
| **[LFM2.5-VL-3B](https://huggingface.co/LiquidAI/LFM2.5-VL-3B)** | 3B | 3.20 GB | 0/100 | 7.8% | 1.9s | MLX |

*Los 100 casos fueron puntuados con cero errores HTTP ni tiempos de espera agotados. Una aprobación estricta exige cumplimiento total con el esquema de observación de seis secciones de WebBrain sin alucinaciones críticas.*

---

## La anomalía de MiniCPM: por qué un modelo de 1B obtuvo 0% y 68% al mismo tiempo

Cuando MiniCPM-V 4.7 terminó sus 100 casos, el informe inicial de puntuación parecía desastroso: 0 aprobaciones estrictas, 9.4% de puntuación media de rúbrica.

Sin embargo, al inspeccionar los archivos de salida en bruto, las descripciones eran asombrosamente vívidas. Considere el caso `001.png` (una pantalla estándar de inicio de sesión de cuenta):

```text
Page purpose: WebScene sign-in dialog.
Visible text: "Welcome back", "Use your account to continue", "Email", "you@example.com", "Password", "Enter password", "Sign in", "Need help?"
Inputs: Email field with value "you@example.com", Password field with label "Enter password", blue "Sign in" button, blue "Need help?" link.
State signals: None visible.
Blockers: None.
Unknowns: None.
```

MiniCPM identificó cada elemento de UI visible, extrajo el texto literal de los botones, reconoció el placeholder de la contraseña y verificó correctamente que ningún modal ni banner de error bloqueaba el viewport.

¿Por qué el benchmark le asignó 0%?

El prompt de visión de producción de WebBrain solicita seis secciones numeradas:
1. `1) Page purpose:`
2. `2) Visible text:`
3. `3) Inputs:`
4. `4) State signals:`
5. `5) Blockers:`
6. `6) Unknowns:`

Para evitar alucinaciones entre secciones (por ejemplo, contar un mensaje de error encontrado en el fondo de una foto como un bloqueador de UI), el grader de producción de WebBrain aísla cada sección con una regex estricta:
```javascript
const marker = /^\s*(?:#{1,6}\s*)?(?:\*\*)?([1-6])\s*[).:-]\s*(?:\*\*)?/gm;
```

MiniCPM-V 4.7 proporcionó las seis secciones, con los nombres de encabezado exactos, en el orden exacto —pero omitió el prefijo numérico `1)` a `6)`. Como resultado, el parser no encontró ninguna sección numerada, las comprobaciones con alcance se evaluaron como cadenas vacías y las comprobaciones críticas fallaron.

Cuando normalizamos los encabezados de sección para reconocer `Page purpose:`, `Visible text:` e `Inputs:` independientemente de si había un dígito inicial, la puntuación de MiniCPM se transformó:
- **Aprobaciones estrictas:** 0/100 &rarr; **37/100**
- **Media de rúbrica:** 9.4% &rarr; **68.2%**
- **Velocidad:** **1,299 ms** de media en una RTX 5060 Ti

Con 641 MB para los pesos cuantizados, MiniCPM-V 4.7 demuestra una agudeza visual cercana a Qwen 3.5 2B (39 aprobaciones) con la mitad de parámetros y una inferencia cinco veces más rápida. Pero para agentes autónomos que dependen de scrapers estructurados, subraya una lección importante: **el cumplimiento de formato es tan crítico como la percepción.**

---

## LFM3-VLD-2B: estructura disciplinada de un especialista en decisiones

La arquitectura LFM3 de Liquid AI aporta una base computacional lineal híbrida a las tareas multimodales compactas. Probamos [webbrain-one/lfm3-vld-2b](https://huggingface.co/webbrain-one/lfm3-vld-2b), un checkpoint de 2B emparejado con su proyector de visión multimodal (`mmproj-LFM3-VL-2B-VLDR-F16.gguf`).

A diferencia de su predecesor LFM2.5-VL-3B —que colapsó por completo con la estructura de prompt numerada—, LFM3-VLD-2B siguió fielmente el formato de seis secciones en las 100 consultas de prueba.

- **Aprobaciones estrictas:** 4/100 (en banners de consentimiento, tablas de datos, mapas de navegación y comprensión de fotos)
- **Puntuación media de rúbrica:** 44.7%
- **Latencia media:** 2,199 ms en RTX 5060 Ti
- **Errores:** 0

El examen de las respuestas de LFM3-VLD a través de los niveles de dificultad muestra una fiabilidad constante:

| Nivel de dificultad | Casos | Aprobaciones estrictas | Media de rúbrica | Latencia media |
| --- | ---: | ---: | ---: | ---: |
| **Fácil** (001–020) | 20 | 2 | 51.2% | 1.70s |
| **Básico** (021–040) | 20 | 2 | 50.6% | 2.05s |
| **Intermedio** (041–060) | 20 | 0 | 44.6% | 2.04s |
| **Avanzado** (061–080) | 20 | 0 | 32.3% | 3.10s |
| **Desafiante** (081–100) | 20 | 0 | 44.8% | 2.10s |

LFM3-VLD se ajustó principalmente como modelo de **Vision-Language Decision (VLD)** —orientado al enrutamiento compacto de herramientas, la selección de la próxima acción y la verificación de ground truth de acciones en el bucle de navegador de WebBrain (donde obtuvo un empate en el puesto #1 con 36.0% de coincidencia de enrutamiento holgada en nuestro benchmark paralelo de enrutamiento de herramientas). 

Cuando se reutiliza como descriptor de pantalla de extremo a extremo, identifica con fiabilidad los principales campos de formulario, las pestañas activas y los bloqueadores primarios, aunque omita fragmentos menores de fondo que nuestra rúbrica de 100 casos premia.

---

## Desglose por categoría

Nuestro benchmark de 100 casos abarca veinte categorías de UI del mundo real:

![Desglose por categoría de LFM3-VLD y MiniCPM-V 4.7 en 20 categorías de UI de navegador](/assets/browser-vision-benchmark-strict-passes.png)

| Categoría | LFM3-VLD-2B (Estricto) | MiniCPM-V 4.7 (Semántico) | Qué pone a prueba el test |
| --- | ---: | ---: | --- |
| **Comprensión de fotos** | **62.2%** | 22.2% | Contexto de escenas naturales, etiquetas de imagen |
| **Superposición modal** | **61.8%** | 71.4% | Identificar el fondo bloqueante y los botones de cerrar |
| **Calibración de incertidumbre** | **59.3%** | 50.0% | Rechazar alucinar datos parcialmente ocultos |
| **Mapas y viajes** | **58.2%** | 42.9% | Pines, indicaciones de ruta, controles de zoom |
| **Tabla de datos** | **53.3%** | 68.6% | Asociar columnas con encabezados de fila |
| **Lectura de gráficos** | 47.5% | **65.0%** | Leer ejes, alturas de barras, líneas de tendencia |
| **Resultados de búsqueda** | 45.8% | **73.3%** | Recuentos de resultados, fragmentos, consultas de búsqueda |
| **Redacción de correo** | 44.2% | **62.5%** | Campos Para/CC, adjuntos, barra de herramientas de texto enriquecido |
| **Notificaciones toast** | 41.8% | **58.3%** | Ventanas emergentes transitorias, banners de autocierre |
| **OCR multilingüe** | 32.7% | **54.5%** | Escrituras no latinas (japonés, cirílico, árabe) |
| **Validación de formularios** | 26.0% | **64.0%** | Bordes de error rojos, leyendas de error en línea |
| **Checkout y pago** | 28.4% | **61.5%** | Formularios de tarjeta, alternadores de dirección de facturación, totales |

En categorías dominadas por la lectura de texto de UI de grano fino (Checkout, Validación de formularios, Resultados de búsqueda y Gráficos), el codificador de visión de MiniCPM-V 4.7 muestra una mayor fidelidad de texto, capturando correctamente errores de validación e importes en moneda.

En el razonamiento contextual y la moderación (Calibración de incertidumbre, Detección de modales y Escenas de fotos), LFM3-VLD es más cauteloso, se niega a adivinar campos ilegibles y señala con precisión los estados de superposición.

---

## Huella de hardware en NVIDIA RTX 5060 Ti

Ambas evaluaciones se realizaron sobre dos tarjetas gráficas de consumo **NVIDIA GeForce RTX 5060 Ti (16 GB)** ejecutando binarios nativos de `llama-server` con descarga completa de capas (`-ngl 99`):

- **MiniCPM-V 4.7 1B:**
  - Modelo base: 641 MB (Q4_K_M)
  - Proyector multimodal: 1.11 GB (F16)
  - VRAM total asignado: ~2.4 GB
  - Evaluación del prompt: ~32 ms/token (proyección multimodal ~700 ms)
  - Velocidad de generación: ~28 tokens/sec
  - Latencia total por captura: **1.30s**
- **LFM3-VLD-2B:**
  - Modelo base: 1.25 GB (Q4_K_M)
  - Proyector multimodal: 379 MB (F16)
  - VRAM total asignado: ~2.8 GB
  - Evaluación del prompt: ~35 ms/token (proyección multimodal ~1.2s)
  - Velocidad de generación: ~128 tokens/sec
  - Latencia total por captura: **2.20s**

Ambos modelos operan holgadamente dentro del margen de memoria de las GPUs de escritorio de consumo y pueden coexistir cómodamente con un modelo de lenguaje local o una instancia de automatización de navegador en segundo plano.

---

## Conclusiones prácticas para creadores de agentes

1. **Cuídese de la fragilidad de formato en modelos de visión pequeños:** Los modelos pequeños de menos de 2B parámetros a menudo descartan convenciones estructurales (como la numeración de listas o prefijos específicos) cuando su atención se reparte entre la codificación visual y la generación textual. Los frameworks de agente deberían preferir parsers de regex que reconozcan tanto encabezados de sección numerados como nombrados.
2. **Compensaciones entre especializado y generalista:** LFM3-VLD-2B está optimizado como enrutador de acciones —un rol en el que destaca decidiendo los objetivos de clic/escritura—. MiniCPM-V 4.7 es un lector visual de propósito general muy potente cuya OCR y anclaje visual rinden muy por encima de su categoría de peso de 1B.
3. **La visión local es viable para hardware de consumo:** Ambos modelos consiguen observaciones de capturas en menos de 2.5 segundos en local sobre una RTX 5060 Ti con menos de 3 GB de VRAM, lo que hace innecesarias las APIs de visión en la nube para agentes de navegador locales.

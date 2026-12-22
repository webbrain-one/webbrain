---
title: >
  Presentamos OpenBonsai: cuantización ternaria de código abierto para modelos diminutos en el dispositivo
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai es un framework de código abierto bajo Apache-2.0 para la cuantización ternaria, que comprime modelos de 9B como Qwen3.5-9B de 18 GB a ~2 GB en una sola RTX 5090.
excerpt: >
  Prism ML demostró que los modelos de 9B pueden caber en 2 GB con pesos ternarios, pero el pipeline de compresión siguió cerrado. OpenBonsai es una receta Apache-2.0 para ternarizar tus propios modelos y fine-tunes.
titleTag: >
  Presentamos OpenBonsai: cuantización ternaria de código abierto para modelos diminutos en el dispositivo - Blog de WebBrain
ogTitle: >
  Presentamos OpenBonsai: cuantización ternaria de código abierto para modelos en el dispositivo
ogDescription: >
  OpenBonsai lleva la cuantización ternaria abierta a la IA local: comprime Qwen3.5-9B de ~18 GB a ~2 GB en 5 horas en una sola RTX 5090.
twitterTitle: >
  Presentamos OpenBonsai: cuantización ternaria de código abierto
twitterDescription: >
  Comprime modelos de 9B a ~2 GB con cuantización ternaria abierta. OpenBonsai te permite ternarizar tus propios modelos y fine-tunes con compatibilidad con Prism ML.
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Nuestro objetivo a largo plazo para WebBrain es un modelo WebGPU en el dispositivo que se ejecute en el núcleo del agente de navegador.** Los experimentos recientes con modelos combinados de visión-lenguaje y decisión — incluidos [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) y [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) — muestran que las arquitecturas compactas se están acercando. Pero entrenar modelos pequeños desde cero no es el único camino: reducir modelos fundacionales capaces mediante cuantización ternaria abre otra ruta por completo.
---

## La mitad que faltaba de la receta ternaria

Prism ML demostró lo que la cuantización ternaria puede hacer con sus lanzamientos Ternary Bonsai: empaquetar un modelo de 9B en aproximadamente 2 GB de memoria al restringir los pesos a valores ternarios `{-1, 0, +1}`.

Los pesos se publicaron de forma abierta, pero el pipeline de compresión quedó tras puertas cerradas. Podías hacer fine-tuning de un checkpoint ternario existente, pero si entrenabas tu propio modelo BF16 o un fine-tune especializado, no había ninguna herramienta pública para comprimirlo al mismo formato. Pasar de precisión completa a pesos ternarios seguía siendo una caja negra propietaria.

Esa era la brecha que nos propusimos cerrar.

## Calibración con trazas de razonamiento

Un artículo reciente de Intel Labs China (Wang et al., *"Attend to Your Own Thoughts"*) aportó la clave.

La cuantización post-entrenamiento tradicional evalúa la importancia de los pesos sobre corpus de texto genéricos. Pero cuando un modelo se comprime hasta precisión ternaria, la calibración genérica diluye las rutas de activación matizadas que gobiernan el razonamiento paso a paso. Wang et al. propusieron un enfoque distinto: calibrar la compresión usando las propias trazas de razonamiento del modelo.

Al condicionar el cuantizador a las activaciones internas generadas durante la resolución genuina de problemas, el pipeline protege los pesos que impulsan la toma de decisiones y la planificación.

Implementamos e iteramos este enfoque en nuestro laboratorio, usando flujos de trabajo de agentes autónomos para acelerar el ciclo experimental.

## Lo que ofrece OpenBonsai

El resultado es **OpenBonsai**, un framework Apache-2.0 que comprime modelos BF16 y fine-tunes arbitrarios en pesos ternarios compatibles con el runtime de Prism ML.

Los resultados iniciales en hardware de consumo:

- **Qwen3.5-9B:** ~18 GB (BF16) comprimidos a ~2 GB en formato ternario.
- **Runtime:** Compatibilidad drop-in directa con el fork de `llama.cpp` de Prism ML.
- **Huella de hardware:** La compresión de extremo a extremo tarda ~5 horas en una sola NVIDIA GeForce RTX 5090.
- **Portabilidad:** El mismo pipeline comprimió Qwen3-8B sin ajustes de código específicos de la arquitectura.

## Una vista previa de investigación

Esto es una vista previa de investigación, no un producto terminado. Si bien los modelos comprimidos generan salidas coherentes con una fracción de la huella de memoria, persiste una diferencia de calidad medible frente a los modelos base sin comprimir y los lanzamientos propietarios de Prism ML.

En lugar de mantener el pipeline en privado hasta resolver cada benchmark, publicamos el código, el primer checkpoint y nuestros registros de fallos. El repositorio documenta nuestros benchmarks, los modos de fallo conocidos y los experimentos de calibración que no funcionaron, ofreciendo a la comunidad una base concreta sobre la que construir.

## Recursos y checkpoints

El framework y los checkpoints iniciales están disponibles hoy:

- 🤗 **Checkpoint del modelo:** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **Código y pipeline:** [esokullu/openbonsai en GitHub](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **Documentación del proyecto:** [openbonsai.org](https://openbonsai.org)

Si estás explorando la cuantización extrema o ejecutando agentes en hardware de borde, pruébalo. Las pull requests y los informes de replicación son bienvenidos.

Etiquetas: #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain

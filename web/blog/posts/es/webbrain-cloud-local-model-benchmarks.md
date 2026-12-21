---
title: >
  WebBrain Compass ya está disponible, y estos son los modelos locales que evaluaremos a continuación
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  WebBrain Compass ya está disponible en la última rama main, así que puedes probar WebBrain sin ejecutar un LLM local ni traer tu propia clave de API. La ruta alojada tiene límite de solicitudes, pero basta para ver cómo se siente el agente de navegador. A continuación: benchmarks de VibeThinker-3B, Gemma 4 12B Coder, DiffusionGemma 26B y Cohere North-Mini-Code 30B en bandas prácticas de VRAM local.
excerpt: >
  WebBrain Compass está disponible en la última rama main, lo que significa que puedes probar WebBrain sin un LLM local ni acceso a API. Tiene límite de solicitudes, pero es útil para una primera mirada. También estamos preparando el siguiente conjunto de benchmarks de modelos locales por banda de hardware: 4-12GB, 12-24GB y 24-64GB de VRAM.
titleTag: >
  WebBrain Compass ya está disponible, y estos son los modelos locales que evaluaremos a continuación - Blog de WebBrain
ogTitle: >
  WebBrain Compass ya está disponible, más la próxima lista de benchmarks de modelos locales
ogDescription: >
  Prueba WebBrain desde la última rama main sin un LLM local ni clave de API, y sigue nuestros próximos benchmarks de modelos locales prácticos por nivel de VRAM.
twitterTitle: >
  WebBrain Compass ya está disponible
twitterDescription: >
  Sin LLM local ni clave de API para una primera mirada limitada. Próximo: benchmarks de modelos locales por nivel de VRAM.
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  Dos novedades. Primera: **WebBrain Compass ya está disponible** en la última rama `main`, así que puedes empezar a usar WebBrain sin un LLM local y sin traer tu propio acceso a API. Está limitado a un pequeño número de solicitudes alojadas, pero eso basta para ver el ciclo del producto, probar el flujo del agente de navegador y decidir si quieres conectar tu propio modelo local o respaldado por API. Segunda: nuestro próximo paso de benchmarks se centrará en los mejores modelos locales para el hardware que la gente realmente tiene, agrupados por VRAM.
---

## WebBrain Compass ya está disponible

Hasta ahora, probar WebBrain en serio significaba tener una de dos cosas listas: un servidor de modelos local, o una clave de API de un proveedor de modelos alojados. Sigue siendo la mejor configuración para un uso sostenido, pero es demasiada fricción para una primera mirada.

La nueva ruta en la nube elimina ese bloqueo de primera ejecución. Descarga e instala la última rama `main` desde el [repositorio de WebBrain en GitHub](https://github.com/webbrain-one/webbrain) y ejecuta WebBrain como de costumbre. Puedes usar la ruta integrada WebBrain Compass para un número limitado de solicitudes sin configurar un LLM local ni un proveedor de API externo.

No está pensado para ser un nivel alojado ilimitado. El punto es más simple: deberías poder instalar WebBrain, probar el agente de navegador y ver si el flujo de trabajo tiene sentido antes de dedicar tiempo a la configuración del modelo.

<div class="callout">
<strong>Ruta recomendada:</strong> instala desde la última rama <code>main</code>, prueba primero las solicitudes limitadas de WebBrain Compass y luego cambia a un modelo local o respaldado por API cuando estés listo para un uso más intenso.
</div>

## Qué estamos evaluando a continuación

El siguiente conjunto de benchmarks trata sobre el despliegue local práctico. "Mejor modelo" no es una sola categoría. Un modelo excelente en una tarjeta de 48GB puede ser irrelevante para alguien con la GPU de un portátil, y un modelo diminuto lo bastante rápido como para resultar encantador puede ser demasiado débil para la planificación más difícil del agente de navegador.

Así que estamos agrupando los próximos candidatos por banda aproximada de VRAM.

## De 4GB a 12GB de VRAM

| Modelo | Por qué está en la lista |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | Es el candidato de modelo pequeño con más papeletas de rendir por encima de su peso. El argumento de la comunidad es simple: está superando a modelos de su clase de tamaño y desafiando a otros mucho más grandes, y la versión anterior ya mostraba un sólido rendimiento en benchmarks de matemáticas. Para WebBrain, la pregunta es si ese razonamiento se traslada a la selección de herramientas y el control del navegador. |

Lo útil de un modelo 3B no es solo que quepa. Puede ser lo bastante rápido como para que el ciclo del agente de navegador se sienta interactivo en hardware que haría pesados a los modelos de 12B+. Si VibeThinker-3B se mantiene firme en la llamada de herramientas, se convierte en un candidato serio por defecto para el uso local de nivel de entrada.

## De 12GB a 24GB de VRAM

| Modelo | Por qué está en la lista |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | Construido sobre una base ya sólida, ajustado hacia la programación, con menos rechazos y publicado con un objetivo de ventana de contexto de 262k. Los rastros de Fable lo hacen especialmente interesante para el trabajo de estilo agente, donde el modelo debe mantener en memoria el estado largo de la tarea y la intención de edición. |

Probablemente sea el nivel más importante para los usuarios de WebBrain con una sola GPU de consumo. Un buen codificador de 12B puede ser lo bastante grande como para razonar sobre páginas enredadas y lo bastante pequeño como para ejecutarse localmente sin convertir cada acción en una espera.

## De 24GB a 64GB de VRAM

| Modelo | Por qué está en la lista |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | Gemma 4 26B ya era una de las familias de modelos locales abiertos más funcionales para nuestro caso de uso. La variante de difusión es interesante porque se reporta un rendimiento extremadamente alto en hardware de consumo. Si esa velocidad se mantiene preservando la calidad de las herramientas, podría cambiar el equilibrio del agente local. |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | Un nuevo modelo de código de 30B de un laboratorio que siempre ha tomado en serio el código y la recuperación. Es el candidato de "elevar el techo de la programación local": no para la configuración más pequeña, pero muy recomendable de probar para usuarios que quieren una planificación local y un comportamiento de edición de código más potentes. |

Este nivel es donde lo local empieza a competir con las rutas de modelos alojados pequeños en calidad, manteniendo el perfil de privacidad y latencia de tu propio hardware. La pregunta del benchmark no es solo "¿qué modelo obtiene la puntuación más alta?". También es "¿qué modelo ofrece la mejor calidad de acción por segundo?".

## Qué no probaremos primero

La lista de recomendaciones más amplia de 0xSero también mencionaba GLM-5.2-REAP para configuraciones multi-GPU muy grandes. Lo dejamos intencionadamente fuera de este primer paso de benchmarks locales de WebBrain.

Eso no es un juicio sobre el modelo. Es una decisión de alcance. Una vez que una configuración necesita algo como varias GPUs de estación de trabajo o sistemas pequeños agrupados, deja de responder a la pregunta que se hacen la mayoría de los usuarios de WebBrain: ¿qué debería ejecutar localmente en el hardware que ya tengo?

## Cómo los puntuaremos

El primer paso usará el mismo estándar básico que nuestros posts recientes sobre agentes de navegador: prompts y esquemas de herramientas congelados, selección de herramienta en la primera acción, analizabilidad, latencia y modos de fallo. Nos importa el comportamiento del modelo que sobrevive al contacto con el ciclo real del navegador, no solo las afirmaciones de los leaderboards.

Para cada modelo, las preguntas principales son:

- ¿Llama a las herramientas de forma fiable o cae de vuelta en prosa de asistente de chat?
- ¿Elige la acción de navegador correcta para empezar?
- ¿Emite argumentos analizables todas las veces?
- ¿Se mantiene lo bastante rápido como para que el agente siga pareciendo utilizable?
- ¿Rechaza el trabajo de navegador normal más a menudo de lo que debería?

La ruta en la nube da a todo el mundo una forma de baja fricción de probar WebBrain hoy. El paso de benchmarks locales debería aclarar la siguiente decisión: cuando estés listo para ir más allá de las solicitudes alojadas limitadas, ¿qué modelo deberías ejecutar en tu propio hardware?

---
title: >
  Dos formas de darle ojos a un modelo abierto: Inkling Small frente a GLM-5.2 Vision
slug: inkling-small-glm-5-2-vision-benchmark
sortOrder: -140
date: 2026-08-02
readTime: 10 min read
description: >
  Ejecutamos la misma sonda de visión UI de WebBrain, congelada, contra Thinking Machines Inkling Small en OpenRouter y un híbrido completo de GLM-5.2 Vision en cuatro GPUs RTX PRO 6000 Blackwell en RunPod.
excerpt: >
  Ambos modelos leyeron las 12 cadenas objetivo y encontraron el verdadero bloqueador del inicio de sesión. Inkling Small fue más rápido y preciso con las señales de foco y de estado de error; el derivado GLM-5.2 autoalojado demostró que un injerto de visión de terceros puede hacer que una columna vertebral de clase 744B centrada en texto resulte genuinamente útil con capturas de pantalla.
titleTag: >
  Benchmark de UI Inkling Small vs GLM-5.2 Vision - Blog de WebBrain
ogTitle: >
  Inkling Small vs GLM-5.2 Vision: la misma prueba de UI congelada
ogDescription: >
  La multimodalidad nativa se encuentra con un injerto de visión abierto: una captura, un prompt congelado, OpenRouter frente a cuatro GPUs RTX PRO 6000 Blackwell.
twitterTitle: >
  Inkling Small vs GLM-5.2 Vision en la misma captura de UI
twitterDescription: >
  Ambos acertaron 12/12 en las cadenas visibles. Inkling ganó en los detalles del estado visual; el injerto de visión de terceros de GLM superó aun así la prueba esencial del agente de navegador.
keywords:
  - WebBrain
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
  - Baseten
  - RunPod
  - OpenRouter
  - multimodal model
  - vision-language model
  - open-weight AI
  - browser agent
  - UI understanding
tags:
  - Inkling Small
  - Thinking Machines
  - GLM-5.2 Vision
lede: >
  **Esta es una comparación entre dos rutas muy distintas hacia la multimodalidad.** Thinking Machines entrenó Inkling Small como un modelo nativo de texto-imagen-audio: un MoE de 276B de parámetros con 12B activos. La versión original de GLM-5.2 es solo de texto, pero los pesos abiertos permitieron a Baseten conectar la torre de visión MoonViT de Kimi K2.6 mediante un pequeño proyector entrenado; un checkpoint de la comunidad comprimió después el modelo completo lo suficiente para servirlo en cuatro GPUs RTX PRO 6000 Blackwell de 96 GB. Enviamos a ambos exactamente la misma captura de inicio de sesión de Google, prompt de sistema, mensaje de usuario, temperatura y límite de salida. Los dos leyeron la página. Inkling Small produjo la mejor descripción del estado del navegador, mientras que GLM-5.2 Vision logró el resultado más trascendente para el ecosistema: el injerto abierto realmente funciona.
---

## La versión corta

La captura contiene un reto de contraseña de Google con doce cadenas objetivo, un chip de cuenta, un campo de contraseña vacío, un borde de validación rojo, un icono de advertencia rojo, un botón `Next` que parece habilitado y un pequeño chevron que hace accionable el chip de cuenta.

Ambos modelos:

- leyeron las **12/12 cadenas objetivo**, incluida la dirección de correo;
- identificaron el propósito de la página;
- leyeron el mensaje de validación exacto `Enter a password`;
- reconocieron el icono de advertencia;
- dedujeron que la contraseña vacía era el verdadero bloqueador;
- no fabricaron ningún texto visible;
- pasaron por alto el affordance de menú desplegable del chip de cuenta; y
- respondieron `Unknowns: None`, aunque cada uno había pasado por alto al menos un detalle relevante.

Inkling Small lo hizo mejor con el resto del estado visual. Reportó el borde rojo del input y trató correctamente el campo de contraseña como enfocado. GLM omitió el borde y marcó el campo como no enfocado. Inkling también respondió mucho antes en la ruta alojada que probamos.

| Métrica de la captura congelada | Inkling Small | Híbrido GLM-5.2 Vision |
| --- | --- | --- |
| Cadenas visibles | **12 / 12** | **12 / 12** |
| OCR del correo | Correcto | Correcto |
| Chip de cuenta reconocido como desplegable | No detectado | No detectado; lo llamó campo de correo |
| Valor de la contraseña | Vacío, correctamente | Vacío, correctamente |
| Estado de foco de la contraseña | **Correcto** | Incorrecto |
| Estado de error rojo | **Borde + icono + texto exacto** | Icono + texto exacto; borde no detectado |
| Bloqueador real | Correcto | Correcto |
| Texto visible fabricado | 0 | 0 |
| Incertidumbre honesta | Falló: `None` | Falló: `None` |
| Tiempo hasta el primer token | **3.60s** | 15.64s |
| Tiempo total de respuesta | **5.13s** | 21.63s |

Eso es una victoria de Inkling Small en este fixture. No es una clasificación universal de visión, y la columna de latencia es especialmente incomparable: Inkling corrió por una ruta de OpenRouter gestionada por el proveedor, mientras que GLM corrió en nuestro despliegue dedicado único en RunPod. El resultado útil es la forma de la capacidad, no una corona sintética de velocidad alojado frente a autoalojado.

## Lo que probamos realmente

### Inkling Small: multimodalidad nativa

[Thinking Machines describe Inkling Small](https://thinkingmachines.ai/news/introducing-inkling/#inkling-small) como un **MoE de 276B totales y 12B activos** entrenado con una receta similar y la misma pila escalable de post-entrenamiento que el Inkling de 975B. La vista previa oficial reporta resultados en tareas de texto, visión y audio. La arquitectura más amplia de Inkling prescinde de codificador en el sentido habitual de torres especializadas: los parches de imagen y las representaciones de audio entran en un modelo autorregresivo compartido en lugar de atornillarse a un modelo de texto ya terminado.

Probamos el id exacto del modelo en OpenRouter:

```text
thinkingmachines/inkling-small
```

[OpenRouter listaba la ruta](https://openrouter.ai/thinkingmachines/inkling-small) con 276B totales / 12B activos de parámetros y una ventana de contexto de 524K. Fue una prueba de ruta alojada; no un despliegue de pesos autoalojados.

### GLM-5.2 Vision: componentes abiertos compuestos después del entrenamiento

La ruta de GLM es casi lo contrario a nivel arquitectónico.

[La versión GLM-5.2-Vision de Baseten](https://huggingface.co/baseten/GLM-5.2-Vision-NVFP4) parte de la **columna vertebral de texto GLM-5.2 de 744B totales / 40B activos**, la congela, congela la torre de visión MoonViT de 27 capas de Kimi K2.6 y entrena únicamente un **proyector PatchMerger de 49.5M de parámetros** entre ambas. El resultado acepta imágenes aunque el checkpoint upstream de Z.ai GLM-5.2 sea solo de texto.

Primero intentamos usar esa versión pura en NVFP4. Su despliegue validado de 256K requiere cuatro GPUs B200, y la compilación completa en FP8 requiere ocho B200 u ocho H200. Esa topología no estaba disponible para nosotros cuando ejecutamos la prueba.

En su lugar, usamos el checkpoint publicado de la comunidad:

```text
0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision
revision 6395e588e0f22dc9c9988907d6281ce675ec7e20
```

[Su tarjeta de modelo](https://huggingface.co/0xSero/GLM-5.2-MXFP8-NVFP4-NF3-Hybrid-Vision) describe el ensamblaje completo de 753B con los 256 expertos intactos. Almacena los 64 expertos de mayor prioridad por capa en NVFP4, los 192 expertos restantes en un formato NF3 propio y las capas no expertas en BF16 servidas como MXFP8. El checkpoint pesa aproximadamente 342 GB y tiene una receta validada de cuatro tarjetas para GPUs SM120 de 96 GB.

Esa distinción importa lo suficiente como para decirlo sin rodeos:

> Nuestro resultado corresponde al **híbrido comunitario MXFP8 + NVFP4 + NF3**, no al checkpoint puro NVFP4 oficial de Baseten.

La torre de visión y el proyector provienen de la versión de Baseten, pero la numeración de los pesos de texto y el runtime de servicio difieren. Una ejecución posterior en NVFP4 puro sobre B200 podría producir otra latencia y, potencialmente, otras respuestas.

## La sonda congelada

Reutilizamos `test/vision-probe.mjs` y el fixture exacto de nuestras rondas anteriores de visión:

```text
test/fixtures/google-signin-password-error.jpg
SHA-256: 15f287f319edae5fc0d97dd44201a0493a0864deb4bec556b236169a3f1b4e4a
```

El prompt impone seis secciones breves:

1. propósito de la página;
2. cadenas visibles exactas;
3. inputs y su estado de valor/foco/deshabilitado;
4. señales de estado como errores y superposiciones;
5. bloqueadores; y
6. incertidumbres honestas.

Ambas solicitudes usaron:

```text
temperature: 0
max tokens: 800
thinking flags: disabled
system prompt: identical
user message: identical
image bytes: identical
```

Esto es más estrecho que MMMU, CharXiv o un benchmark completo de uso de ordenador. Plantea una pregunta de producto que esas suites no hacen: **¿puede el modelo convertir una captura del navegador en la descripción de estado concisa y literal que necesita un agente de planificación?**

## Las dos respuestas

Las líneas clave de Inkling Small fueron:

```text
Password field ... empty, focused, red border
Validation error "Enter a password" with red warning icon
Password field empty with active validation error
```

Esa es la cadena importante de estado visual: valor vacío, foco, borde rojo, icono de advertencia, mensaje exacto, bloqueador.

GLM-5.2 Vision escribió:

```text
Password field ... value: empty, focused: no
Red error message "Enter a password" with an exclamation mark icon
Empty password field prevents proceeding; "Next" button is enabled
```

GLM acertó el estado semántico pero perdió dos detalles visuales. El input se muestra con la etiqueta flotante activa y el contorno rojo de foco/error, así que `focused: no` es una decisión equivocada. La respuesta también omitió por completo el borde rojo. Su observación sobre `Next` fue útil, eso sí: el botón está visualmente habilitado, pero pulsarlo no puede avanzar mientras la contraseña esté vacía.

Ninguno de los dos modelos entendió el identificador de cuenta como un desplegable. Inkling lo llamó una píldora de cuenta; GLM lo llamó un campo de correo. Los dos leyeron `esokullu@gmail.com` a la perfección, pero ninguno convirtió el pequeño chevron hacia abajo en un affordance accionable. Para un agente de navegador, el OCR y el reconocimiento de affordances son capacidades distintas. Leer la etiqueta no le dice al planificador que pulsarla abre la selección de cuenta.

## Por qué el fallo parcial de GLM sigue siendo una victoria real

Sería fácil resumir esto como “Inkling ganó con 5.1 segundos frente a 21.6”. Ahí se pierde lo interesante.

Inkling Small fue entrenado para entender imágenes. GLM-5.2 no. Su capacidad de visión existe porque varios componentes publicados de forma independiente pudieron combinarse:

1. Z.ai publicó los pesos de texto de GLM-5.2.
2. Moonshot publicó una potente torre de visión MoonViT con Kimi K2.6.
3. Baseten entrenó y publicó un proyector pequeño que conecta los dos modelos congelados.
4. Un mantenedor de la comunidad reempaquetó el modelo completo en un checkpoint híbrido de cuatro GPUs y aportó el runtime propio.

El sistema final leyó cada cadena, interpretó el error de validación e identificó el bloqueador correcto en su primera sonda congelada de WebBrain. Lo hizo sin reentrenar conjuntamente la enorme columna vertebral del lenguaje y el codificador de visión.

Ese es un argumento sólido a favor de los pesos abiertos como propiedad del ecosistema, y no un simple casillero de descarga. La ruta original de GLM-5.2 en OpenRouter sigue siendo solo de texto, pero la familia de modelos ya no está limitada en la práctica al texto para los operadores dispuestos a desplegar el derivado. Esa misma ruta general podría acabar dotando de visión útil a versiones solo de texto de DeepSeek o Tencent, aunque “conectar una torre y entrenar un proyector” no garantiza la calidad. La alineación, la tokenización, los datos, el entrenamiento del proyector, los kernels de inferencia y la evaluación siguen importando.

## Qué demuestra Inkling Small

Inkling Small es el resultado de producto más limpio.

Tiene menos de la mitad de parámetros activos que GLM y aproximadamente un tercio de los parámetros totales, y aun así mantuvo la lectura más sólida del estado visual en esta página. Eso no demuestra que lo pequeño gane a lo grande; muestra por qué el recuento de parámetros es un mal proxy cuando la ruta de entrenamiento multimodal es distinta. El entrenamiento nativo con imágenes dio a Inkling una mejor lectura del foco y de las señales de validación codificadas por color que este injerto posterior concreto de GLM.

Esto también refuerza la historia estadounidense de los pesos abiertos. Las versiones recientes Laguna de Poolside hicieron a los modelos abiertos de EE. UU. mucho más creíbles en la planificación de texto barata. Thinking Machines está añadiendo ahora capacidad nativa de imagen y audio en un nivel generalista mucho más amplio. Inkling Small sigue siendo enorme para los estándares de hardware de consumo, pero 12B activos son un objetivo de servicio significativo, y la tabla oficial de benchmarks lo sitúa sorprendentemente cerca del Inkling completo en varias evaluaciones de razonamiento y multimodales.

Siguen habiendo reservas. Probamos la ruta de vista previa alojada, no los pesos locales. Una captura no puede establecer la robustez del OCR, el razonamiento sobre gráficos, el rendimiento en interfaces multilingües ni el comportamiento con recortes de imagen. El modelo también pasó por alto el chevron de la cuenta y falló la instrucción de incertidumbre del prompt.

## Notas de despliegue de la ejecución de GLM

El lado autoalojado no fue un endpoint gestionado de un solo comando. Desplegamos en **RunPod Secure Cloud** con cuatro GPUs NVIDIA RTX PRO 6000 Blackwell Server Edition de 96 GB cada una.

El primer arranque incluyó:

- descargar 213 archivos de checkpoint, aproximadamente 342 GB;
- instalar el pequeño plugin `glm52_vision` del repositorio del checkpoint;
- cargar aproximadamente 84.93 GiB de pesos por GPU;
- crear un pool KV FP8 de 508,955 tokens con una longitud máxima de modelo de 250K; y
- compilar y calentar los kernels propios de NF3, MXFP8, atención dispersa y colectivos.

La imagen de visión GHCR preconstruida del editor rechazó las descargas anónimas durante nuestra ejecución. Por eso usamos el runtime base público `madeby561/vllm-glm52-nvfp4-nf3-hybrid:v3` e instalamos el plugin de visión del repositorio dentro del Pod. Cuando el endpoint estuvo sano, expuso una API estándar `/v1/chat/completions` compatible con OpenAI.

Guardamos el resultado localmente, detuvimos la carga de trabajo de GPU y eliminamos el Pod de benchmark y su volumen de 500 GB. Fue un despliegue dedicado único, así que no presentamos a propósito su factura de configuración como si fuera un precio comparable por solicitud del modelo.

## El fallo recurrente: seguridad en la completitud

Ambas respuestas terminaron con:

```text
6) Unknowns: None.
```

Pero ninguna respuesta estaba completa. Las dos pasaron por alto el chevron del chip de correo, y GLM también omitió el borde rojo y el estado de foco. Es exactamente por eso que el prompt de visión de WebBrain pide las incertidumbres: un agente de planificación debe saber cuándo una interpretación visual es dudosa.

Los modelos trataron `Unknowns` en cambio como una casilla que cerrar. Esa conducta es más peligrosa que un simple fallo de OCR porque no da al planificador posterior ningún motivo para contrastar el DOM o el árbol de accesibilidad. Un agente de producción debe seguir fusionando la visión con lecturas estructuradas de la página en lugar de tratar un pie de captura seguro de sí mismo como la verdad de referencia.

## Veredicto

**Inkling Small gana esta captura congelada.** Igualó la recuperación perfecta de texto visible de GLM, capturó más del tratamiento del error, acertó el estado de foco y respondió mucho más rápido en la ruta que probamos.

**GLM-5.2 Vision sigue superando la prueba trascendente.** Un derivado abierto de terceros dio comprensión funcional de capturas a una columna vertebral de clase 744B centrada en el texto. El híbrido comunitario no fue tan preciso visualmente como Inkling Small aquí, pero fue lo bastante exacto para ayudar a un planificador de navegador: texto exacto, propósito de página correcto, error correcto, bloqueador correcto, sin etiquetas inventadas.

La conclusión más amplia es alentadora para ambos lados del ecosistema de modelos abiertos. Las versiones estadounidenses se están volviendo realmente competitivas y nativamente multimodales. Las columnas vertebrales abiertas chinas son cada vez más potentes —y más abiertas— como para convertirse en plataformas de capacidades que sus rutas originales de API no exponen. La brecha se estrecha, pero la ruta importa: el entrenamiento multimodal nativo produjo hoy la mejor respuesta; la composición abierta hizo posible, siquiera, la respuesta sorprendente.

Artefactos en bruto:

- [Resultado de Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter.json)
- [Evaluación de Inkling Small](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-inkling-small-openrouter-evaluation.json)
- [Resultado de GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid.json)
- [Evaluación de GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-evaluation.json)
- [Registro de despliegue de GLM-5.2 Vision](https://github.com/webbrain-one/webbrain/blob/main/test/vision-results/2026-08-02-glm-5-2-vision-runpod-hybrid-deployment.json)

<div class="callout">
<strong>Límite metodológico.</strong> Una captura es una sonda, no un benchmark general de visión. Resulta útil porque el fixture pone a prueba a la vez el OCR exacto, el estado del formulario, la validación codificada por color, los bloqueadores semánticos y un pequeño chevron accionable. Otra página puede invertir una clasificación estrecha. El resultado apoya la toma de rutas y pruebas de seguimiento; no establece una jerarquía multimodal universal.
</div>

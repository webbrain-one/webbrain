---
title: >
  Ronda 3: Xiaomi MiMo V2.5 entra en el shootout de visión — y se une al club de "Unknowns: None"
slug: vision-shootout-round-3
sortOrder: 50
date: 2026-05-07
readTime: 7 min read
description: >
  Una tercera ronda de benchmarking de modelos de visión para agentes de navegador. MiMo-V2.5 de Xiaomi — el modelo "prometedor" de nuestras notas de investigación — se sienta ante la misma probe con la misma pantalla de inicio de sesión de Google. OCR sólido, tokens de imagen caros, incertidumbre no calibrada.
excerpt: >
  La continuación empírica del post de especulación sobre MiMo de la semana pasada. La misma probe, la misma pantalla de inicio de sesión de Google, el mismo prompt. MiMo en IQ3_S clava el OCR y la extracción de estado en el nivel de Qwen 3.6 — pero se une a Nemotron y Gemma escribiendo "Unknowns: None" en lugar de señalar la ambigüedad del borde rojo. El coste de tokens empata el bucket más caro; la latencia está en otra clase. Además, una mejora de la probe para que los modelos grandes de razonamiento dejen de tropezar con el timeout por defecto de headers de fetch.
titleTag: >
  Ronda 3: Xiaomi MiMo V2.5 entra en el shootout de visión — y se une al club de "Unknowns: None" - Blog de WebBrain
ogTitle: >
  Ronda 3: Xiaomi MiMo V2.5 vs el shootout de visión — ¿destrona el buque insignia omni-modal a Qwen 3.6?
ogDescription: >
  MiMo-V2.5 en IQ3_S clava el OCR y la extracción de estado pero se une al club 'Unknowns: None' con Nemotron y Gemma. El coste de tokens empata a Qwen 27B-dense — el bucket más caro. La especulación se encuentra con los números empíricos.
twitterTitle: >
  Ronda 3: Xiaomi MiMo V2.5 entra en el shootout de visión
twitterDescription: >
  OCR sólido, flojo en incertidumbre, caro en tokens. La continuación empírica de nuestro post de especulación sobre MiMo.
keywords:
  - MiMo V2.5
  - Xiaomi MiMo
  - vision model benchmark
  - browser agent
  - llama.cpp vision
  - IQ3_S quantization
  - calibrated uncertainty
  - Qwen 3.6 vs MiMo
  - multimodal model
  - omni-modal
  - reasoning model
  - undici headers timeout
  - vision probe
tags:
  - MiMo V2.5
  - Xiaomi MiMo
  - Qwen 3.6
html: true
lede: >
  Hace una semana escribimos una [nota de investigación sobre MiMo V2.5 de Xiaomi](/blog/mimo-v25-pro-vs-flash) llamándolo un candidato prometedor para WebBrain — multimodal por diseño, contexto largo, benchmarks de fabricante sólidos. Este post es la continuación empírica: la misma probe que la [ronda 2](/blog/vision-shootout-round-2), la misma pantalla de inicio de sesión de Google, el mismo prompt. La especulación se sostuvo en la mayoría de los ejes. En el eje que un agente de navegador valora más, MiMo se unió al club equivocado.
---

## El setup, otra vez

El mismo `test/vision-probe.mjs` del repositorio, el mismo prompt de caption estructurado de 6 secciones que trae la sub-llamada de visión de WebBrain, la misma imagen (inicio de sesión de Google con el campo de contraseña enfocado, borde rojo de error y el chip de email con su chevron de dropdown). MiMo-V2.5 se cargó en **IQ3_S** sobre `llama.cpp` (`localhost:8080`), 308B parámetros totales a ~3.0 bpw — la cuantización más pequeña razonable que cabe en la máquina donde probamos. Ejecutado con `chat_template_kwargs.enable_thinking: false` Y `think: false` Y `thinking: false`; MiMo respetó una de ellas y no emitió tokens de razonamiento durante la llamada de visión.

## Un desvío: la mejora de la probe

Primer intento: `UND_ERR_HEADERS_TIMEOUT`. El `fetch` de Node (undici) espera como máximo 5 minutos las cabeceras de respuesta antes de rendirse. Para un modelo 308B-IQ3_S con prefill multimodal, solo el prompt-eval puede pasarse de esa marca — el servidor no emite headers hasta el primer token generado, y el primer token generado no llega hasta después del embedding de imagen más varios miles de tokens de prefill en una cuantización estrangulada por el ancho de banda de memoria.

Arreglo de dos líneas: dejar `fetch` y usar `node:http` directamente, que no tiene timeout de headers por defecto. De paso, la probe también ganó salida en streaming (así ves los tokens a medida que llegan en vez de mirar un proceso colgado), captura separada de `reasoning_content` (MiMo y la familia DeepSeek-R1 emiten deltas de razonamiento en su propio canal, aparte de la salida visible), y una lectura `timings` que muestra tokens por segundo de prompt-eval y predict cuando el servidor los proporciona. La probe del repositorio ya maneja todo esto automáticamente — sin flags, sin cirugía.

Esto es justo lo que el post de la ronda 2 marcó como trabajo futuro: *"¿Cuánto del comportamiento X es del modelo y cuánto del motor / la cuantización?"* La probe tiene que ser honesta sobre ambas. Ahora lo es.

## Lo que MiMo hizo bien

El OCR y la extracción de estado aterrizaron en el nivel de Qwen 3.6, que es el nivel correcto:

- **Las 12 cadenas visibles**, literales, incluido `esokullu@gmail.com` sin deriva de caracteres. La misma fidelidad que Qwen 3.5/3.6 — notablemente mejor que los errores de OCR tipo `esokullullu` de Gemma.
- **Estado de error rojo**: surfaced el borde, el icono de exclamación y el mensaje "Enter a password" juntos — la tripleta visual completa, no solo una parte.
- **Bloqueador semántico inferido**: "el campo de contraseña está vacío y muestra un estado de error... requiere una contraseña para continuar". El encuadre correcto para un planner.
- **Propósito de la página**: "página de verificación de contraseña de cuenta de Google". Una línea, correcto. Sin prosa florida.

## Dónde quedó MiMo en la tabla

### Coste de tokens de imagen: empata con el bucket más caro

- Gemma 4-31B: 574
- Nemotron Omni 30B: 3636
- Qwen 3.6-35B-A3B: 4374
- Qwen 3.6-27B dense: 5570
- **MiMo V2.5 IQ3_S: 5557** — básicamente empatado con Qwen 27B-dense

El encoder de visión de MiMo (un patch tokenizer derivado de Qwen2.5-VL a esta resolución) cae en el mismo bracket caro que Qwen 27B-dense. ~9.7× los 574 de Gemma, ~53% por encima de Nemotron. Si pagas por token de imagen en un endpoint hosted, MiMo y la familia Qwen-dense son las opciones más caras de este tablero.

### Latencia: estrangulada por la cuantización

Con la caché KV totalmente fría, el TTFB solo-texto fue de 93 segundos para un prompt de 27 tokens — ese es el suelo de este hardware corriendo 308B en IQ3_S, y es el modelo/la cuantización hablando, no el motor. Una vez cacheado el prompt (`cached_tokens: 5553` de 5557 en la corrida tibia), la llamada de visión devolvió 209 tokens de completado en 61 segundos. La visión con caché fría no se midió limpiamente porque el primer intento expiró, pero extrapolar desde la tasa de prompt-eval y el tamaño del prompt sugiere algo por encima de dos minutos para el multimodal en frío — sobradamente largo para disparar el timeout de headers por defecto de `fetch`, que es exactamente lo que pasó.

Como comparación, Qwen 3.6-35B-A3B hizo 5.3s de extremo a extremo en el mismo hardware en la ronda 2. MiMo en IQ3_S está en otra clase de latencia.

### Clasificación de affordances: perdió el dropdown

El chip de email — `esokullu@gmail.com` con un chevron pequeño — es estructuralmente un dropdown. MiMo capturó el texto correctamente en la §2 pero no clasificó el chip como input en la §3:

```
3) Inputs:
    - Password field: label "Enter your password", placeholder empty,
      current value empty, focused/disabled: focused
      (red border indicates error state).
    - Checkbox: label "Show password", unchecked.
```

El mismo fallo que Gemma, Qwen 27B-dense y Qwen 3.6-A3B (que solo mencionó el chevron entre paréntesis). Peor que Nemotron, el único modelo hasta ahora que puso `Type: dropdown` explícitamente en la §3. Para un planner que escanea la §3 para encontrar inputs clicables, esta es la diferencia entre "puedo elegir otra cuenta aquí" y "el email es solo un encabezado" — el encuadre de Nemotron es el correcto para agentes de navegador.

### El fallo de "Unknowns: None"

La sección 6 del prompt dice literalmente:

> Si no puedes leer algo con claridad, dilo. No adivines números, nombres ni identificadores.

El borde rojo del campo de contraseña es genuinamente ambiguo: el mismo tratamiento de color se usa para los anillos de foco y los errores de validación en componentes estilo Material, y el planner necesita saber cuál de los dos está viendo antes de actuar. El hallazgo titular de la ronda 2 fue que **Qwen 3.6-35B-A3B fue el único modelo que señaló esta ambigüedad** — dijo explícitamente "el borde podría significar foco, podría significar error; contrastar con el DOM".

MiMo escribió:

```
6) Unknowns: None.
```

Así que MiMo se une a Nemotron, Qwen 27B-dense, Gemma 4-E2B y Gemma 4-31B en el club de "escribió None incluso cuando había algo que señalar". La ronda 2 argumentó que esta es la bala que decide todo lo demás para un agente de navegador — los fallos de affordance se recuperan vía el árbol de accesibilidad, los fallos de OCR se recuperan cruzando con el DOM, pero el exceso de confianza es estructuralmente irrecuperable. Sin la §6, la percepción del modelo se vuelve ground truth, y el ground truth incluye lo que el modelo alucinó.

## La especulación, revisada

El [post de Pro vs Flash](/blog/mimo-v25-pro-vs-flash) era una nota de investigación: los benchmarks del fabricante parecían sólidos, el posicionamiento omni-modal encajaba con el loop saturado de screenshots de WebBrain, y la recomendación era añadir MiMo detrás de un flag de routing opt-in y dejar que el eval harness decidiera. Empíricamente:

- **Multimodal por diseño se sostuvo.** El OCR y la extracción de estado son reales, no teóricos.
- **Las afirmaciones de contexto largo no las prueba esta probe** — es un benchmark de un solo screenshot, no un replay de trazas de agente. Llegaremos a eso.
- **La pose de benchmarks sólidos no se tradujo a incertidumbre calibrada.** MiMo clava las secciones de texto visible y extracción de estado que se solapan con los benchmarks VLM tradicionales. La bala de incertidumbre honesta de la §6 no está en ningún benchmark estándar, y se nota.

Nada de esto descarta a MiMo — pero la respuesta a "¿deberíamos enrutar a él por defecto para la visión de agentes de navegador?" es no, no en IQ3_S, no en el eje de incertidumbre calibrada. Qwen 3.6-35B-A3B en el mismo bracket de VRAM lo gana en la métrica que más importa.

## La salvedad de la cuantización — la misma que planteó la ronda 2, ahora con un punto de datos

La ronda 2 cerró con una pregunta: *"Para Qwen 3.6-35B-A3B en concreto: ¿cuál es la cuantización más pequeña que preserva su comportamiento de incertidumbre calibrada? ¿En qué punto la §6 colapsa de vuelta a 'None'?"*

MiMo en IQ3_S nos da un punto de datos hermano: **a 3.0 bpw en un modelo de 308B, la §6 colapsa.** Todavía no sabemos si Q4_K_M, Q6_K, Q8_0 o BF16 de MiMo se comportarían distinto. Tampoco conocemos la curva quant-vs-§6 correspondiente para ningún otro modelo de esta lista. La probe hace barato mapear esa curva en cuanto tengamos el almacenamiento y la paciencia para ejecutarla. Pregunta abierta, seguimiento real.

## La tabla completa, actualizada

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S |
| --- | --- | --- | --- | --- | --- | --- |
| Arquitectura | Denso, ~2B | Denso 31B | Denso 27B | MoE 35B / ~3B activos | MoE 30B / ~3B activos | MoE 308B (omni) |
| Motor | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S |
| Latencia (tibia) | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> |
| TTFB en frío (solo texto) | — | — | — | — | — | <span class="lose">93s / 27t</span> |
| Tokens de prompt (imagen) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> | <span class="lose">5557</span> |
| OCR del chip de email | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Las 12 cadenas visibles | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (email movido a §3)</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">perdido</span> | <span class="lose">perdido</span> | <span class="lose">perdido</span> | <span class="meh">parentético</span> | <span class="win">explícito <code>Type: dropdown</code></span> | <span class="lose">perdido</span> |
| Estado de error rojo | <span class="lose">perdido</span> | solo texto | <span class="win">borde + icono + texto</span> | <span class="win">borde + icono + texto + flag</span> | <span class="win">borde + icono + texto</span> | <span class="win">borde + icono + texto</span> |
| Bloqueador inferido | <span class="lose">no</span> | no | <span class="win">sí</span> | <span class="win">sí</span> | <span class="win">sí</span> | <span class="win">sí</span> |
| "Unknowns" honesto §6 | <span class="lose">no</span> | <span class="lose">no</span> | <span class="lose">no</span> | <span class="win">SÍ — único modelo</span> | <span class="lose">no</span> | <span class="lose">no</span> |
| Multilingüe | débil | parcial | <span class="win">nativo</span> | <span class="win">nativo</span> | <span class="lose">solo inglés</span> | <span class="win">nativo (sin probar aquí)</span> |

## Veredicto

**Qwen 3.6-35B-A3B sigue siendo la elección** para la visión de agentes de navegador self-hosted. El caso de la ronda 2 — el más rápido, el único modelo con incertidumbre calibrada, multilingüe, cabe en hardware de consumo — sobrevive a la ronda 3 sin cambios. MiMo V2.5 en IQ3_S es de gama media: más o menos comparable a Qwen 27B-dense en coste de tokens Y calidad de salida, pero en una clase de latencia mucho más pesada y sin la calibración que hace especial a la variante A3B. Es un modelo real en una probe más difícil de lo que su distribución de entrenamiento probablemente anticipaba.

### Dónde MiMo tendría sentido de todos modos

- Necesitas la cobertura omni-modal que MiMo reclama (audio + video + imagen), no solo screenshots estáticos.
- Necesitas el comportamiento de razonamiento en contexto largo de MiMo sobre trazas de agente multi-paso — esta probe es de un solo disparo y no puede hablar de eso.
- Estás dispuesto a correr una cuantización mayor (Q4_K_M o superior) para descubrir si la calibración de la §6 se recupera a mayor precisión. Aún no lo sabemos. La probe hace barato descubrirlo.

Para la sub-llamada de visión dedicada de un solo screenshot dentro de un loop de agente de navegador, la respuesta en IQ3_S es: todavía no. Para la capa de routing especulativa del post de Pro vs Flash — mantenla opt-in, escala a ella ante incertidumbre, pero no la conviertas en el default.

## Qué sigue

- **Escalera de cuantización para MiMo.** IQ3_S → Q4_K_M → Q6_K → Q8_0. ¿Se recupera la calibración de la §6 en algún punto, o es un comportamiento a nivel de modelo y no un artefacto de la cuantización?
- **La misma escalera para Qwen 3.6-35B-A3B.** La pregunta abierta de la ronda 2 — ¿a qué bpw colapsa el comportamiento de incertidumbre calibrada de vuelta a "None"? Conocer el suelo es útil para quien intente encajar el modelo en presupuestos de VRAM más ajustados.
- **Screenshots multilingües.** MiMo es multilingüe sobre el papel; no lo hemos probado en páginas en turco, español o chino. La ronda 2 descartó a Nemotron en este eje sin que los usuarios de WebBrain vieran un benchmark; MiMo podría recuperarse aquí.
- **Cold-start con medición correcta.** La latencia multimodal en frío en este hardware es un número real que deberíamos publicar, no extrapolar.

La probe se queda donde está — tres líneas, paridad espejo con la sub-llamada real de la extensión:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Salvedad metodológica, otra vez.</strong> Un screenshot, una cuantización, un motor. La probe es la forma más barata posible de comparar modelos sobre las páginas y cuantizaciones que de verdad te importan — pero una sola pantalla de inicio de sesión de Google no es generalizable a cualquier carga de trabajo de agente de navegador. Si un modelo pasa aquí y falla en un dashboard de Stripe, conviene saberlo antes de conectarlo a la política de routing.
</div>

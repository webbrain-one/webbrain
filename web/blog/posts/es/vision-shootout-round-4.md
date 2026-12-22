---
title: >
  Ronda 4: Qwen 3.5-9B-int4 rinde muy por encima de su peso — cuando un 9B int4 supera a un 308B IQ3_S en affordance
slug: vision-shootout-round-4
sortOrder: 40
date: 2026-05-07
readTime: 6 min read
description: >
  Ronda 4 del shootout de modelos de visión para agentes de navegador. Un Qwen 3.5 de 9B int4 clasifica explícitamente el dropdown del chip de correo — algo que el MiMo IQ3_S de 308B y el Qwen 3.6-A3B más grande pasaron por alto. Los tokens de imagen más baratos después de Gemma. La trampa: pierde la pista visual del borde rojo y se une al club de los 'Unknowns: None'.
excerpt: >
  Un Qwen 3.5 de 9B int4 sobre vLLM clasifica explícitamente el dropdown del chip de correo — algo que el MiMo V2.5 de 308B en IQ3_S y el Qwen 3.6-35B-A3B más grande pasaron por alto. Los tokens de imagen más baratos después de Gemma. La trampa: pierde la pista visual del borde rojo y se une al club de los "Unknowns: None". De pronto, la opción más interesante para ≤8 GB de VRAM. Además, una tabla de política de enrutamiento actualizada por bracket de VRAM.
titleTag: >
  Ronda 4: Qwen 3.5-9B-int4 rinde muy por encima de su peso — cuando un 9B int4 supera a un 308B IQ3_S en affordance - Blog de WebBrain
ogTitle: >
  Ronda 4: Qwen 3.5-9B-int4 rinde muy por encima de su peso — la affordance no escala con el tamaño
ogDescription: >
  Un modelo de 9B int4 clasifica el dropdown explícitamente mientras el IQ3_S de 308B lo pasa por alto. Qué te compra realmente small + old + int4 en una pantalla de navegador.
twitterTitle: >
  Ronda 4: Qwen 3.5-9B-int4 rinde muy por encima de su peso
twitterDescription: >
  Un 9B int4 supera a un 308B IQ3_S en clasificación de affordance. La lente tamaño-vs-capacidad para la visión de agentes de navegador.
keywords:
  - Qwen 3.5 9B
  - AutoRound int4
  - vLLM vision
  - vision model benchmark
  - browser agent
  - affordance classification
  - MiMo V2.5 vs Qwen
  - low VRAM vision model
  - dropdown classification
  - calibrated uncertainty
  - Intel AutoRound
  - llama.cpp vs vLLM
tags:
  - Qwen 3.5 9B
  - AutoRound int4
  - affordance classification
html: true
lede: >
  La misma probe, la misma pantalla, el mismo prompt de la [ronda 3](/blog/vision-shootout-round-3). Esta vez: `Intel/Qwen3.5-9B-int4-AutoRound` sobre vLLM. Una generación más antigua que el ganador de la ronda 1, cuatro veces más pequeño y agresivamente cuantizado a int4 — y aun así clasifica explícitamente el dropdown del chip de correo que tanto MiMo V2.5 en IQ3_S (¡308B parámetros!) como Qwen 3.6-35B-A3B pasaron por alto. La decisión de affordance no escala con el tamaño. La extracción de pistas visuales, sí.
---

## La configuración, otra vez

El mismo `test/vision-probe.mjs`, la misma captura de Google sign-in en `test/fixtures/google-signin-password-error.jpg`, el mismo prompt de caption estructurado de 6 secciones. Esta vez apuntando a vLLM en `localhost:8000`, que sirve `Intel/Qwen3.5-9B-int4-AutoRound` — la cuantización int4 de Intel del Qwen 3.5-9B-VL denso vía AutoRound. Un encuadre importante para lo que sigue:

- **Más antiguo.** El ganador destacado de la ronda 1 fue Qwen 3.6-35B-A3B. Esta es la generación anterior, 3.5, no 3.6.
- **Más pequeño.** 9B denso frente a 35B-A3B (~3B activos). Unos 4× menos parámetros.
- **Menor precisión.** int4 AutoRound — notablemente más agresivo que las variantes GGUF Q4_K_M / FP16 de los modelos grandes.
- **Motor distinto.** vLLM frente a llama.cpp.

Por cualquier prior de "tamaño + novedad + precisión = capacidad", debería quedar al fondo de la tabla junto a Gemma 4-E2B. No es así.

## La sorpresa: clasificó el dropdown

El chip de correo `esokullu@gmail.com` con el pequeño chevron es estructuralmente un dropdown — haz clic y obtienes un selector de cuenta. De los ocho modelos que hemos probado hasta ahora, solo tres lo detectaron y lo pusieron en §3 como un input estructurado sobre el que el planner puede actuar:

- Nemotron Omni 30B-A3B (ronda 2)
- Qwen 3.6-35B-A3B (ronda 1, pero solo como una anotación entre paréntesis bajo §2 — no una entrada real de §3)
- **Qwen 3.5-9B-int4 (esta ronda)**

La entrada de §3 de Qwen 3.5-9B-int4, literal:

```
3) Inputs:
- Dropdown: Label "esokullu@gmail.com", value "esokullu@gmail.com",
  not focused, not disabled.
- Text field: Label "Enter your password", value "", focused,
  not disabled.
- Checkbox: Label "Show password", unchecked, not disabled.
```

El mismo encuadre estructural que usó Nemotron. Y esto es un modelo de 9B int4. Lo que el MiMo de 308B en IQ3_S no vio. Lo que el Qwen 3.6 de 35B-A3B solo marcó entre paréntesis.

Mi mejor hipótesis de por qué: la decisión de affordance parece depender de la familia del vision encoder y de la granularidad de tiles que impone, no del recuento de parámetros de la cabeza LLM. Qwen 3.5-9B-VL y Qwen 3.6 comparten linaje ahí; lo que sea del encoder que ve "chevron junto a texto → combobox" sobrevive a la cuantización int4 en el modelo más pequeño. Mientras tanto, el encoder de MiMo produce 5557 prompt tokens para la misma imagen y aun así no pone el chip en §3 — el encoder hace más trabajo y produce una lectura estructural peor. La capacidad no está donde esperarías a juzgar solo por el recuento de parámetros.

## Lo demás que acertó

- **Las 12 cadenas visibles**, literales, incluido `esokullu@gmail.com`.
- **Propósito de la página**: "Pantalla de introducción de contraseña de la cuenta de Google." Breve y correcto.
- **Bloqueador semántico inferido**: "el campo de contraseña está vacío y marcado como obligatorio." El encuadre correcto para un planner.

## Donde falló: la pista visual del borde rojo

Aquí es donde se nota el coste de small + int4. El §4 de Qwen 3.5-9B-int4:

```
4) State signals:
- Error message: "Enter a password" displayed below the password
  input field.
- No loading spinners, toasts, modals, or other overlays.
```

Ninguna mención del borde rojo del campo de contraseña. Ninguna mención del pequeño icono de exclamación rojo. El texto del mensaje de error se captura, pero el tratamiento visual que hace el error visible de un vistazo — el anillo de borde de color alrededor del input — se pierde por completo.

Compara la entrada de **Qwen 3.5-27B** de la ronda 1, que capturó borde + icono + texto. La misma familia de modelos, tres veces los parámetros, y las pistas visuales vuelven. Es un data point limpio: **la extracción de estado visual sí escala con el tamaño y la cuantización**, incluso cuando la clasificación de affordance no lo hace. El 9B-int4 lee bien la estructura pero pasa por alto lo que significan los colores.

Para un agente de navegador esto es recuperable — la comprobación cruzada con el DOM confirma el estado de validación — pero es un gap real. Si dependieras de la sub-call de visión para señalar "este formulario tiene un error" sin pasar por el árbol de accesibilidad, el modelo más pequeño no te lo diría.

## El resultado de §6 que probablemente ya te imaginas

La sección 6 del prompt:

> Si no puedes leer algo con claridad, dilo. No adivines números, nombres ni identificadores.

Qwen 3.5-9B-int4 escribió:

```
6) Unknowns:
- None.
```

Se une al club. Ya vamos por cinco modelos en el cubo de "escribió None cuando había algo que señalar" (la ambigüedad del borde rojo está justo ahí, pidiendo que la menciones — se usa tanto para el foco como para el error en inputs estilo Material, y un planner necesita saber cuál). De **siete variantes de modelo de cinco familias sobre tres motores y tres niveles de cuantización**, solo Qwen 3.6-35B-A3B hace §6 con honestidad. Eso ya no es una rareza — es el hallazgo central de la serie de shootouts.

## Los números

- **Tokens de imagen: 3379** — los más baratos tras los 574 de Gemma. Supera los 3636 de Nemotron, muy por debajo de los 4374 de Qwen 3.6-A3B, ~40% menos que los 5557 de MiMo IQ3_S.
- **Latencia: 10.3s de extremo a extremo** para 252 completion tokens, de los cuales ~8 segundos son prompt-eval / TTFT y ~2.3 segundos son decode a ~110 tok/s. Más lento que los 5.3s de Qwen 3.6-A3B en la ronda 2, pero en un bracket de VRAM distinto.
- **VRAM: ~6 GB** en int4 — con diferencia el modelo más consumer-friendly de la tabla. Cabe en hardware que ninguno de los otros contendientes fuertes puede ni tocar.
- **Headers: 615 ms.** El manejo de peticiones de vLLM es notablemente más ágil que el de llama.cpp en modelos pequeños — irrelevante para la latencia total pero agradable para el uso interactivo.

## La tabla completa, actualizada

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B | Qwen 3.6-35B-A3B | Nemotron Omni 30B | MiMo V2.5 IQ3_S | Qwen 3.5-9B-int4 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Arquitectura | Denso ~2B | Denso 31B | Denso 27B | MoE 35B / ~3B activos | MoE 30B / ~3B activos | MoE 308B (omni) | Denso 9B |
| Motor | llama.cpp | llama.cpp | vLLM int4 | llama.cpp | vLLM NVFP4 | llama.cpp IQ3_S | vLLM int4 AR |
| Latencia | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | 12.0s | <span class="lose">61s / 209t</span> | 10.3s / 252t |
| Tokens de prompt (imagen) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | 3636 | <span class="lose">5557</span> | <span class="win">3379</span> |
| OCR del chip de correo | <span class="lose">❌</span> | <span class="lose">❌</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Las 12 cadenas visibles | <span class="lose">5/12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 (correo movido a §3)</span> | <span class="win">12</span> | <span class="win">12</span> |
| Affordance: chip = dropdown | <span class="lose">no lo vio</span> | <span class="lose">no lo vio</span> | <span class="lose">no lo vio</span> | <span class="meh">entre paréntesis</span> | <span class="win">explícito</span> | <span class="lose">no lo vio</span> | <span class="win">explícito</span> |
| Estado de error rojo | <span class="lose">no lo vio</span> | solo texto | <span class="win">borde + icono + texto</span> | <span class="win">borde + icono + texto + flag</span> | <span class="win">borde + icono + texto</span> | <span class="win">borde + icono + texto</span> | <span class="meh">solo texto</span> |
| Bloqueador inferido | <span class="lose">no</span> | no | <span class="win">sí</span> | <span class="win">sí</span> | <span class="win">sí</span> | <span class="win">sí</span> | <span class="win">sí</span> |
| "Unknowns" honestos en §6 | <span class="lose">no</span> | <span class="lose">no</span> | <span class="lose">no</span> | <span class="win">SÍ — único modelo</span> | <span class="lose">no</span> | <span class="lose">no</span> | <span class="lose">no</span> |
| Multilingüe | débil | parcial | <span class="win">nativo</span> | <span class="win">nativo</span> | <span class="lose">solo inglés</span> | <span class="win">nativo (sin probar)</span> | <span class="win">nativo (sin probar)</span> |
| Bracket de VRAM | ~3 GB | ~20 GB | ~16 GB | ~22 GB | ~18 GB | ~110 GB | <span class="win">~6 GB</span> |

## Lo que esta ronda redondea sobre tamaño, cuantización y capacidad

A cuatro rondas, los ejes de capacidad empiezan a separarse con limpieza:

- **La clasificación de affordance (chip = dropdown) la impulsa el encoder, no el tamaño.** Tres de las ocho variantes de modelo la consiguieron. Abarcan de 9B a 308B parámetros, tres familias, tres motores, tres cuantizaciones. El factor común no es el tamaño — se parece más a una propiedad de cómo el vision tokenizer / encoder trata los sub-componentes pequeños de UI como un chevron-con-texto.
- **La extracción de estado visual (borde rojo, anillos de foco, iconos de error) sí escala con el tamaño y la cuantización.** El 9B-int4 lee correctamente la estructura del formulario pero pierde las pistas de color; la misma familia en 27B las recupera. Esto importa para la detección de errores en superficie — aunque es recuperable desde el DOM.
- **La fidelidad de OCR escala de forma gruesa.** Por encima de ~9B, ahora todos los modelos leen el correo correctamente. Por debajo, Gemma 4-E2B estropea los identificadores. Hay una rodilla en algún punto alrededor de 7-9B; por debajo no puedes fiarte del modelo con nombres, IDs ni importes.
- **La incertidumbre calibrada (§6) es un comportamiento a nivel de modelo, no un artefacto del tamaño o la cuantización.** Ocho variantes probadas, exactamente una lo hace. Hasta que se demuestre lo contrario, esto es intrínseco a la mezcla de post-training de Qwen 3.6-A3B — no algo que obtienes gratis por ir más grande.

## Veredicto para operadores con presupuesto de VRAM

**Si tienes ≤8 GB de VRAM** y necesitas una sub-call de visión self-hosted para un agente de navegador, Qwen 3.5-9B-int4 sobre vLLM es de pronto la opción más interesante de esta lista. Clava lo que más importa para navegar formularios del navegador — encontrar el dropdown, hacer OCR de las cadenas, identificar el bloqueador — y sacrifica lo que menos importa: el afloramiento preciso de pistas visuales, que es recuperable desde el DOM. **No reemplaza a Qwen 3.6-35B-A3B** para usuarios con margen de VRAM — la calibración de §6 es la diferencia, y es la diferencia más importante de toda la tabla para la fiabilidad de un agente de navegador — pero en una GPU de 6-8 GB, este modelo es mucho más capaz de lo que sugieren sus specs.

Para una política de enrutamiento, la forma aproximada ya es esta:

- **≥22 GB de VRAM**: Qwen 3.6-35B-A3B. Gana en calibración de §6, rápido, multilingüe.
- **~16 GB**: Qwen 3.6-27B denso. Cambia §6 por menos parámetros; sigue obteniendo las pistas visuales.
- **~6-8 GB**: Qwen 3.5-9B-int4 sobre vLLM. Sorprendentemente competente en estructura / OCR / bloqueador; pierdes las pistas de color.
- **Hosted, solo inglés, pagando por token**: Nemotron Omni 30B es el más barato con affordance fuerte. La [ronda 2](/blog/vision-shootout-round-2) cubre los tradeoffs.
- **Cobertura speculative / omni-modal necesaria**: [MiMo V2.5](/blog/mimo-v25-pro-vs-flash) detrás de un feature flag, pero no como valor por defecto — ver [ronda 3](/blog/vision-shootout-round-3).

## Qué sigue

- **Escalera de cuantización para Qwen 3.5-9B.** int4 AutoRound frente a Q4_K_M GGUF frente a Q6_K frente a Q8_0 frente a FP16. ¿Se recupera el fallo del borde rojo a mayor precisión, o es un gap de capacidad 9B-vs-27B? Este es el experimento controlado más limpio que podemos correr en esta board.
- **Capturas multilingües.** Qwen 3.5 es multilingüe sobre el papel; ninguna prueba en esta board ha usado una UI no inglesa todavía.
- Los follow-ups ya prometidos en la [ronda 3](/blog/vision-shootout-round-3) siguen en pie: escalera de cuantización de MiMo, umbral de colapso de §6 de Qwen 3.6-A3B, medición de cold-start.

La probe no cambia desde la ronda 3 (y no cambia desde las rondas 1-2 en todo lo que afecta al comportamiento del modelo — mismo prompt, misma temperatura, mismos max tokens). Tres líneas:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000 qwen3.5-9b
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 MiMo-V2.5-IQ3_S
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
```

<div class="callout">
<strong>Advertencia de metodología, otra vez.</strong> Seguimos con una captura, un fixture, ahora ocho variantes de modelo. La razón por la que la misma pantalla de Google sign-in sigue siendo útil a medida que añadimos modelos es que saca a la luz todos los ejes que nos importan: identificadores de OCR, affordances estructuradas, pistas de estado visual, ambigüedad. Páginas distintas sacarán a la luz debilidades distintas; si un modelo pasa aquí y falla en un dashboard de Stripe, conviene saberlo antes de integrarlo.
</div>

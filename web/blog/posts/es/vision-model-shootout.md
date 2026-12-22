---
title: >
  Cuatro modelos de visión, una captura de pantalla: ¿cuál merece realmente ejecutarse en local para un agente de navegador?
slug: vision-model-shootout
sortOrder: 80
date: 2026-04-21
readTime: 7 min read
description: >
  Hicimos un benchmark de Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B y Qwen3.6-35B-A3B sobre la misma captura de pantalla de un navegador usando el prompt exacto de la sub-llamada de visión de WebBrain. Así se ven los números y por qué un modelo cambió nuestra recomendación por defecto.
excerpt: >
  Alimentamos la misma página de inicio de sesión de Google con Gemma 4-E2B, Gemma 4-31B, Qwen3.5-27B y Qwen3.6-35B-A3B usando el system prompt exacto con el que viene la sub-llamada de visión de WebBrain. La horquilla en precisión de OCR, latencia y coste de tokens es más amplia de lo que esperarías — y un modelo cambió sigilosamente nuestra opinión sobre qué arquitectura conviene elegir.
titleTag: >
  Cuatro modelos de visión, una captura de pantalla: ¿cuál merece realmente ejecutarse en local para un agente de navegador? - Blog de WebBrain
ogTitle: >
  Cuatro modelos de visión, una captura de pantalla — benchmark de WebBrain
ogDescription: >
  Gemma 4-E2B vs Gemma 4-31B vs Qwen3.5-27B vs Qwen3.6-35B-A3B sobre la misma captura de pantalla, mismo prompt. OCR, latencia y coste de tokens — lo que de verdad importa para un agente de navegador.
twitterTitle: >
  Cuatro modelos de visión, una captura de pantalla — benchmark de WebBrain
twitterDescription: >
  Gemma 4 vs Qwen3.5 vs Qwen3.6-A3B en el prompt de visión de un agente de navegador.
keywords:
  - vision model benchmark
  - open source browser agent
  - Qwen3.6
  - Gemma 4
  - llama.cpp vision
  - local vision model
  - Qwen3.5 27B
  - browser automation OCR
tags:
  - Qwen 3.6
  - Gemma 4
  - Qwen 3.5 27B
html: true
lede: >
  Alimentamos la misma página de inicio de sesión de Google con cuatro modelos de visión de pesos abiertos usando el system prompt exacto con el que viene la sub-llamada de visión de WebBrain. La horquilla en precisión de OCR, latencia y coste de tokens es más amplia de lo que esperarías — y un modelo cambió sigilosamente nuestra opinión sobre qué arquitectura conviene elegir.
---

## Por qué importa (y qué estamos midiendo realmente)

WebBrain se ejecuta íntegramente dentro de tu navegador y admite una configuración de visión de *proveedor dividido*: tu planificador rápido (GPT-4o-mini, Sonnet, un Qwen local, lo que sea) gestiona las llamadas a herramientas, y un modelo de visión aparte lee las capturas de pantalla y las convierte en texto estructurado conciso que se devuelve al contexto del planificador. Eso es más barato, tiene menos latencia y — lo importante — te permite ejecutar la visión en local en tu propio hardware mientras mantienes el planificador en un modelo en la nube más inteligente.

Pero solo funciona si el modelo de visión puede realmente *ver* la página. Para un agente de navegador, eso significa tres cosas, por orden de importancia:

1. **OCR literal** — ¿puede citar con exactitud el texto de botones y enlaces? Porque `click({text: "Next"})` solo se dispara si la descripción decía "Next", no "next step" o "continue button".
2. **Señales de estado** — ¿detecta bordes rojos, botones deshabilitados, texto de error, modales, CAPTCHAs?
3. **Incertidumbre calibrada** — si no puede leer algo con claridad, ¿lo dice, o alucina?

El system prompt de nuestra sub-llamada de visión pide una descripción estructurada en 6 secciones que cubre exactamente estas preocupaciones. Construimos una pequeña sonda CLI (`test/vision-probe.mjs` en el repositorio) que envía el mismo prompt + la misma imagen + los mismos parámetros que usa la extensión, para que puedas comparar modelos en igualdad de condiciones con tus propias capturas.

<div class="callout">
<strong>La imagen de prueba.</strong> La pantalla de introducción de contraseña de Google para una cuenta real de Gmail, con el campo de contraseña vacío — así la página muestra el borde rojo de error, un icono, el mensaje <em>"Enter a password"</em> y el enlace "Try another way". Es una pantalla realista y densa en información: 12 cadenas visibles distintas, un input enfocado, una casilla de verificación, un estado de error y un pequeño chip de correo con un indicador de desplegable. Es fácil generar una descripción; lo difícil es generar una que no omita nada ni alucine.
</div>

## Los cuatro contendientes

- **Gemma 4-E2B-It** — el modelo de 2B parámetros efectivos de Google, la opción de visión plausible más pequeña.
- **Gemma 4-31B-It** — misma familia, 31B parámetros densos, cuantización de alto rendimiento.
- **Qwen3.5-27B** — el multimodal denso de 27B de Alibaba.
- **Qwen3.6-35B-A3B** — Mixture-of-Experts: 35B en total, ~3B activados por token.

Los cuatro servidos en local mediante llama.cpp, mismo endpoint, misma familia de cuantización. Exactamente el mismo prompt, la misma temperatura (0), los mismos max_tokens (800), el mismo `chat_template_kwargs.enable_thinking: false`.

## Resultados

|  | Gemma 4-E2B | Gemma 4-31B | Qwen3.5-27B | Qwen3.6-35B-A3B |
| --- | --- | --- | --- | --- |
| Latencia | 1.5s | 4.6s | 7.9s | <span class="win">5.3s</span> |
| Tokens de finalización | 187 | 183 | 262 | 311 |
| Tokens de prompt (imagen) | <span class="win">574</span> | <span class="win">574</span> | 4374 | 4374 |
| OCR del chip de correo | <span class="lose"><code>emreillu@…</code></span> | <span class="lose"><code>esokullullu@…</code></span> | <span class="win">correcto</span> | <span class="win">correcto</span> |
| Las 12 cadenas visibles | <span class="lose">5 de 12</span> | <span class="win">12 de 12</span> | <span class="win">12 de 12</span> | <span class="win">12 de 12</span> |
| Estado de error rojo reflejado | <span class="lose">no</span> | solo texto | texto + icono | <span class="win">borde + icono + texto</span> |
| Dedució un bloqueador semántico | no | no | sí (1) | <span class="win">sí (2)</span> |
| Sección Unknowns honesta | no | no | no | <span class="win">sí</span> |

## Qué significan los números

### Gemma 4-E2B no es un modelo de visión para este trabajo

Es rápido — 1.5 segundos — y barato — 574 tokens de prompt por imagen — pero alucina el correo (`emreillu@gmail.com` en lugar de `esokullu@gmail.com`), inventa un botón "I agree" que no existe, pasa por alto la mayor parte del texto visible y llama "modal dialog" al inicio de sesión de página completa. Esas no son carencias de OCR; son fallos que envenenan al planificador. Un agente de navegador alimentado con esa descripción razonaría sobre una pantalla que no existe.

### Gemma 4-31B es utilizable pero tiene una debilidad concreta

Enumeró las 12 cadenas, identificó correctamente el campo y el error, sin etiquetas inventadas. Pero sigue leyendo mal el chip de correo: una vez como `ecookullu@gmail.com`, otra como `esokullullu@gmail.com`. Errores distintos, el mismo problema estructural: la fuente pequeña del chip más la burbuja del avatar adyacente más la flecha de desplegable parecen confundir al paso de OCR, y el modelo no señala la incertidumbre en la sección 6. Para la mayoría de tareas de acción (pulsar botones, escribir en campos) esto está bien, porque el `verify_form` basado en el DOM es de todos modos la verdad de referencia. Pero si el planificador alguna vez te lee esa descripción en voz alta (*"I've signed you in as ecookullu@gmail.com"*) o la usa para contrastar un campo que acaba de escribir, tienes un problema de corrupción silenciosa. Precio de entrada: solo 574 tokens de imagen y menos de 5 segundos.

### Qwen3.5-27B es sólido pero su propio sucesor lo eclipsa

Correo correcto, 12 de 12 cadenas, desglose del error correcto, e incluso dedujo que el botón *Next* probablemente haría fallar el envío. El compromiso: 4374 tokens de imagen (7.6× la tasa de Gemma por la resolución en teselas del codificador de visión de Qwen) y 7.9 segundos de latencia. Buena calidad, pero en un momento veremos por qué probablemente querrás el A3B.

### Qwen3.6-35B-A3B es el ganador silencioso

Este es el modelo que nos cambió de opinión. La arquitectura MoE (35B parámetros totales, ~3B activados por token) ofrece:

- **Más rápido que el 27B denso** — 5.3s frente a 7.9s — porque el pase hacia adelante solo toca los expertos activos.
- **Mejor calidad de descripción que el 27B denso**, no peor. Es el *único* modelo de este cara a cara que: notó el indicador de flecha desplegable en el chip de correo, describió la ambigüedad del borde rojo entre "el campo está enfocado" y "el campo está en error" en lugar de comprometerse con una lectura, y usó de verdad la sección 6 (*Unknowns*) como pide nuestro prompt — para señalar cosas que no puede verificar solo con píxeles — en lugar de confabular y afirmar "None".
- **El mismo coste de tokens de prompt que el 27B denso** (4374 tokens de imagen), porque la codificación de visión ocurre antes de la pila de lenguaje.

Ese tercer punto importa más de lo que parece. "Honest uncertainty" es la viñeta de nuestro prompt de visión que menos se ha respetado en todos los modelos que hemos probado. Obtener una descripción que diga *"Whether the password field is currently focused (visually indicated by red border, but not confirmed via DOM)"* es exactamente lo que el planificador quiere — ahora puede decidir releer el DOM en lugar de actuar sobre una percepción errónea. Todos los demás modelos ignoraron la sección 6 o escribieron "None" incluso cuando tenía razones visibles para dudar.

## La lección de MoE para la visión local

Si has estado eligiendo modelos de visión por el número de parámetros densos — "27B es más pequeño que 35B, así que será más barato de ejecutar" — este cara a cara es un recordatorio de que MoE trastoca ese criterio. Con aproximadamente la misma VRAM (las cuantizaciones de 4 bits de la misma familia caen en el rango de 18–22 GB en ambos casos), la variante A3B supera al 27B denso en *todos* los ejes: latencia, calidad de descripción e incertidumbre calibrada. Pagas por 35B de parámetros en el momento de carga y obtienes una latencia equivalente a ~3B por token en la inferencia.

Las capturas de pantalla del agente de navegador se disparan con frecuencia — una tras cada llamada a herramienta que cambia el estado en el modo `state_change` de WebBrain — así que la latencia por imagen se acumula rápido. Cinco segundos por auto-captura frente a ocho suponen una diferencia de UX significativa en una tarea de 10 pasos.

## Qué cambia esto en WebBrain

Nada en el código, pero algo en la configuración recomendada. Si estás definiendo el modelo de visión dedicado en **Settings → Models → Vision**:

- **Si tienes la VRAM (~20 GB para una cuantización decente):** Qwen3.6-35B-A3B es la nueva recomendación por defecto.
- **Si estás limitado por VRAM o eres sensible a la latencia:** Gemma 4-31B con 574 tokens de prompt por imagen resulta atractivo, pero probablemente quieras endurecer la redacción de la sección 6 del prompt — elevándola de *"say so"* a un explícito "if any text is a username, email, dollar amount, date, or ID and you are even slightly unsure of a single character, list it in Unknowns verbatim and leave it out of section 2" — para que su modo de fallo de OCR de identificadores se señale solo en lugar de confabular.
- **No uses Qwen3.5-27B salvo que no puedas ejecutar el A3B.** Mismo coste, peor calidad, más lento.
- **Gemma 4-E2B no es una opción seria** para este trabajo. Úsalo para decodificación especulativa, no para entender páginas.

## Cómo reproducir esto

La sonda es `test/vision-probe.mjs` en el repositorio. Envía el mismo system prompt, texto de usuario y parámetros que usa la extensión, contra cualquier endpoint OpenAI-compatible:

```
node test/vision-probe.mjs ./shot.png
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080 Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1 llava:13b
VISION_PROBE_KEY=sk-... node test/vision-probe.mjs ./shot.png https://api.openai.com/v1 gpt-4o
```

Apúntala a tus propias capturas. Si la descripción parafrasea el texto de los botones, inventa etiquetas o escribe "Unknowns: None" para una imagen llena de tipografía pequeña, acabas de reproducir exactamente con lo que estaría trabajando el planificador. Esa es la prueba.

<div class="callout">
<strong>Advertencia.</strong> Una captura de pantalla es un solo punto de datos. La debilidad de OCR de correos en Gemma podría ser específica de ciertos glifos (el chip tiene tipografía pequeña casi en cursiva y una burbuja de avatar que lo apretuja). Otras debilidades aparecerán en otras pantallas. Lo que es transferible es la metodología — mismo prompt, mismos parámetros, misma imagen. Ejecútala contra las páginas que <em>tú</em> quieras realmente que maneje el agente antes de comprometerte con un modelo.
</div>

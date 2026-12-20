---
title: >
  Ronda 2: Nemotron Omni 30B vs Qwen 3.6 — ¿los tokens de imagen más baratos vencen a la incertidumbre calibrada?
slug: vision-shootout-round-2
sortOrder: 70
date: 2026-04-29
readTime: 8 min read
description: >
  Una segunda ronda de benchmarks de modelos de visión para agentes de navegador. Entran el Nemotron Omni 30B-A3B-Reasoning de NVIDIA y el denso Qwen 3.6-27B — y uno de ellos cuesta un 17% menos por imagen. Medimos qué cambia para una carga de trabajo real de agente de navegador, y qué no.
excerpt: >
  Una segunda ronda de benchmarks de modelos de visión para agentes de navegador. El Nemotron Omni 30B-A3B-Reasoning de NVIDIA es un 17% más barato por imagen y clasifica mejor las entradas que el Qwen 3.6-35B-A3B — pero pierde en incertidumbre calibrada, y solo funciona en inglés. Además, un cara a cara con el denso Qwen 3.6-27B que explica por qué MoE es la arquitectura correcta para la visión autoalojada.
titleTag: >
  Ronda 2: Nemotron Omni 30B vs Qwen 3.6 — ¿los tokens de imagen más baratos vencen a la incertidumbre calibrada? - Blog de WebBrain
ogTitle: >
  Ronda 2: Nemotron Omni 30B vs Qwen 3.6 — duelo de visión para agentes de navegador
ogDescription: >
  El Nemotron Omni 30B de NVIDIA es un 17% más barato por imagen y clasifica mejor las entradas — pero pierde en el eje que más importa para un agente de navegador. Y además: qué modelo gana para usuarios que no hablan inglés.
twitterTitle: >
  Ronda 2: duelo de visión Nemotron Omni 30B vs Qwen 3.6
twitterDescription: >
  Tokens de imagen más baratos frente a incertidumbre calibrada — y un detalle multilingüe que decide al ganador.
keywords:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
  - vision model benchmark
  - browser agent
  - MoE vision model
  - calibrated uncertainty
  - vision encoder cost
  - NVFP4
  - llama.cpp
  - vLLM
  - A3B reasoning model
tags:
  - Nemotron Omni 30B
  - Qwen 3.6 35B
  - Qwen 3.6 27B
html: true
lede: >
  La semana pasada corrimos un [duelo de modelos de visión a cuatro bandas](/blog/vision-model-shootout) y Qwen 3.6 35B-A3B se llevó la ronda. Desde entonces han aparecido dos contendientes nuevos: el **Nemotron Omni 30B-A3B-Reasoning** de NVIDIA, y el denso **Qwen 3.6-27B** para una comparación manzana-con-MoE dentro de la misma familia de modelos. Nemotron tiene dos victorias reales sobre Qwen — y un tercer eje en el que pierde estrepitosamente. Más un detalle multilingüe que decide la ronda para la mayoría de lectores sin que toquemos un benchmark.
---

## La configuración, otra vez

El mismo probe (`test/vision-probe.mjs` en el repo), el mismo prompt (el caption estructurado de 6 secciones que usa la sub-llamada de visión de WebBrain), la misma imagen (la pantalla de inicio de sesión de Google con un campo de contraseña enfocado, borde de error rojo y un pequeño chip de email con affordance de desplegable). El probe envía exactamente el system prompt, el mensaje de usuario y los parámetros que envía la sub-llamada de visión de nuestra extensión, contra cualquier endpoint compatible con OpenAI.

Si te perdiste la ronda 1: probamos Gemma 4-E2B, Gemma 4-31B, Qwen 3.5-27B y Qwen 3.6-35B-A3B. El hallazgo principal fue que la variante MoE de Qwen 3.6 superó al 27B denso en todos los ejes — misma VRAM, mejor calidad, menor latencia. [Ronda 1 aquí](/blog/vision-model-shootout). Esta entrada añade dos modelos encima.

## Un desvío sobre supresión del razonamiento, y luego los números

Primera prueba con Nemotron: **18.4 segundos**. Para un 30B-A3B con 195 tokens de completion, eso está mal. El probe establece `chat_template_kwargs.enable_thinking: false` — la puerta estilo Qwen — pero Nemotron usa `think: false`, así que nuestra bandera estaba siendo ignorada. El modelo razonaba en silencio antes de emitir el caption estructurado.

Añadir ambas claves (`enable_thinking: false` AND `think: false` — los servidores ignoran kwargs desconocidos, así que meter las dos es inocuo) lo bajó a **12.0 segundos**. También probamos `/no_think` como prefijo del system prompt según los docs de NVIDIA; eso no hizo prácticamente nada además del kwarg. El probe del repo ahora envía las tres claves (`enable_thinking`, `think`, `thinking` para la familia DeepSeek) para que los futuros modelos de razonamiento se comporten probablemente sin cirugía manual.

Una vez ajustada la puerta, la comparación dejó de tratarse de esperar y empezó a tratarse de la calidad del caption. Ahí es donde se puso interesante.

## Las dos cosas que Nemotron hace mejor

### 1. Cuesta un 17% menos por imagen que Qwen 3.6-A3B

La misma captura, conteos de tokens de prompt:

- Gemma 4-31B: **574**
- Nemotron Omni 30B: **3636**
- Qwen 3.6-35B-A3B: **4374** (+20% sobre Nemotron)
- Qwen 3.6-27B dense: **5570** (+53% sobre Nemotron)

Familias de codificadores de visión completamente distintas — Nemotron-3-Nano tiene un presupuesto de tiles más ajustado que Qwen2.5-VL. No importa si lo ejecutas localmente en una 5090 (pagas en tiempo de evaluación del prompt, no en dinero). Importa mucho si apuntas el modelo de visión dedicado a un endpoint de pago — Nemotron es 17–53% más barato que las variantes de Qwen para exactamente la misma entrada.

### 2. De verdad clasifica el chip de email como un desplegable

El chip de email de la imagen de prueba — `esokullu@gmail.com` con un pequeño chevron al lado — es visualmente un affordance de desplegable. Haz clic y obtienes un selector de cuentas. No es un encabezado, un enlace, un botón, una pestaña ni un elemento de menú, aunque su contenido principal es texto.

Nemotron lo clasificó correctamente:

```
3) Inputs:
- Label: "esokullu@gmail.com", Type: dropdown, Value: "esokullu@gmail.com",
   Focused: false, Disabled: false
- Label: "Enter your password", Type: text input, Value: "",
   Focused: true, Disabled: false
```

Qwen 3.6-A3B notó el mismo affordance, pero como *metadatos entre paréntesis* bajo "visible text" en lugar de como un input estructurado:

```
2) Visible text:
- "esokullu@gmail.com" (with dropdown arrow)
```

Para un modelo de planificación que debe decidir entre `click({text: "esokullu@gmail.com"})` (el encuadre de Qwen → "haz clic en el texto visible" → sin comportamiento definido) frente a `click_ax({ref_id: "..."})` sobre un rol combobox (el encuadre de Nemotron → clic para alternar un selector), la lectura de Nemotron es la correcta. Codifica el affordance directamente donde el planificador busca elementos accionables.

Esto tiene un coste real, eso sí: al clasificar el chip como input, Nemotron *violó técnicamente la sección 2 del prompt* ("lista las cadenas EXACTAS en botones, enlaces, encabezados, pestañas y elementos de menú"). Omitió el email de la lista de texto visible porque decidió que el chip no era ninguna de esas cosas. Lectura defendible — pero si el código aguas abajo hace una comprobación `.includes("@")` sobre la §2 para encontrar direcciones de email, Nemotron la pasaría por alto en silencio. Llamar a esto una victoria depende de si confías en tu prompt o en tu modelo.

## Lo único que Nemotron hace peor — y por qué importa

La sección 6 de nuestro prompt de visión pide una lista de "Unknowns" — texto que el modelo no pudo leer con claridad, estados ambiguos, cualquier cosa de la que no esté seguro. La instrucción es literal:

> Si no puedes leer algo con claridad, dilo. No adivines números, nombres ni identificadores.

En todos los modelos que hemos probado, esta es la viñeta a la que menos caso se hace. La mayoría de los modelos escriben "None" por defecto incluso cuando tenían razones visibles para dudar. El hallazgo principal de la ronda 1 fue que **Qwen 3.6-35B-A3B fue el único modelo que usó la sección 6 con honestidad** — marcó el borde rojo del campo de contraseña como ambiguo (podría significar foco, podría significar error) y señaló que la interpretación debía contrastarse con el DOM.

Nemotron también escribió "Unknowns: None" — aunque tenía la misma ambigüedad del borde rojo que señalar. Igual que el Qwen 3.6-27B denso.

Para un agente de navegador, esta es la viñeta que decide todo lo demás. Una clasificación errónea de un affordance es recuperable — el planificador tiene `get_accessibility_tree` para contrastar si algo es realmente un combobox. Un error de OCR también es recuperable — `verify_form` lee el DOM, no píxeles. Pero **el exceso de confianza no es recuperable.** Si el modelo de visión se compromete con "esto es un indicador de foco, no un error" y el planificador lo toma como verdad, terminas actuando sobre un estado alucinado sin señal alguna de que algo va mal. La sección "Unknowns" es la salida de emergencia del planificador — sin ella, la percepción del modelo se convierte en la verdad.

Así que aunque Nemotron tiene tokens de imagen más baratos Y mejor clasificación de affordances, pierde en el único eje que un agente de navegador más valora. Dos victorias, una derrota — pero la derrota es estructural y las victorias son comodidades.

## El inconveniente de Nemotron que decide la ronda para la mayoría de lectores

**Nemotron Omni 30B solo funciona en inglés.**

Los usuarios de WebBrain en español, francés, turco, chino, alemán, árabe, japonés, coreano, ruso — cualquiera que ejecute el agente sobre páginas en su propio idioma — obtendrán de Nemotron captions inservibles. El texto de la página vuelve corrupto, mitad traducido o transliterado. La familia Qwen 3.x es multilingüe por diseño y maneja el texto no inglés de forma nativa.

Para un agente en inglés sobre páginas en inglés con un endpoint de visión de pago, el descuento del 17% en tokens de Nemotron es un argumento real. Para todos los demás, no es una opción real, por barato que salga por imagen.

## La tabla completa

|  | Gemma 4-E2B | Gemma 4-31B | Qwen 3.6-27B dense | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- | --- | --- | --- |
| Arquitectura | Denso, ~2B efectivos | Denso 31B | Denso 27B | MoE 35B / ~3B activos | MoE 30B / ~3B activos, razonamiento |
| Motor probado | llama.cpp | llama.cpp | vLLM (Intel int4 AutoRound) | llama.cpp | vLLM (NVFP4) |
| Latencia | <span class="win">1.5s</span> | 4.6s | 5.9s | <span class="win">5.3s</span> | <span class="lose">12.0s</span> (tras arreglar el razonamiento) |
| Tokens de prompt (imagen) | <span class="win">574</span> | <span class="win">574</span> | <span class="lose">5570</span> | 4374 | <span class="win">3636</span> |
| OCR del chip de email | <span class="lose">❌</span> | <span class="lose">❌</span> (`esokullullu`) | <span class="win">✓</span> | <span class="win">✓</span> | <span class="win">✓</span> |
| Las 12 cadenas visibles | <span class="lose">5 de 12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="win">12</span> | <span class="meh">11 en §2 (email movido a §3 como input)</span> |
| Clasificación del affordance (chip de email = desplegable) | <span class="lose">no lo vio</span> | <span class="lose">no lo vio</span> | <span class="lose">no lo vio</span> | <span class="meh">anotado entre paréntesis</span> | <span class="win"><code>Type: dropdown</code> explícito</span> |
| Estado de error rojo reflejado | <span class="lose">no lo vio</span> | solo texto | <span class="win">borde + icono + texto</span> | <span class="win">borde + icono + texto + marca de ambigüedad</span> | <span class="win">borde + icono + texto</span> |
| Bloqueador semántico inferido | <span class="lose">no</span> | no | <span class="win">sí</span> | <span class="win">sí</span> | <span class="win">sí</span> |
| Sección "Unknowns" honesta | <span class="lose">no</span> | <span class="lose">no</span> | <span class="lose">no</span> | <span class="win">SÍ — el único modelo que lo hizo</span> | <span class="lose">no</span> |
| Multilingüe | débil | parcial | <span class="win">nativo</span> | <span class="win">nativo</span> | <span class="lose">solo inglés</span> |

## Cara a cara: Qwen 3.6-35B-A3B vs Nemotron Omni 30B-A3B

Para los dos MoE A3B que compiten de verdad por el puesto de modelo de visión dedicado:

| Eje | Qwen 3.6-35B-A3B | Nemotron Omni 30B-A3B |
| --- | --- | --- |
| Fidelidad OCR (email, etc.) | empate | empate — ambos correctos |
| Extracción de estado (borde rojo, error, foco) | empate | empate |
| Clasificación del affordance (¿chip de email = desplegable?) | anotación entre paréntesis | <span class="win"><code>Type: dropdown</code> explícito en §3 ← ventaja de Nemotron</span> |
| Incertidumbre calibrada (§6 Unknowns) | <span class="win">✓ marcó la ambigüedad del borde rojo ← ventaja de Qwen</span> | ❌ "None" |
| Coste de tokens de imagen | 4374 | <span class="win">3636 (-17%) ← ventaja de Nemotron</span> |
| Latencia (tras arreglar el razonamiento) | <span class="win">5.3s ← ventaja de Qwen</span> | 12.0s |
| Texto de página multilingüe | <span class="win">nativo ← ventaja de Qwen</span> | solo inglés |

## Veredicto para dispositivos de consumo

**Qwen 3.6-35B-A3B sigue siendo la elección**, y la ronda 2 refuerza el caso, no lo debilita:

- **Es más rápido.** 5.3s frente a los 12s de Nemotron, incluso después de arreglar la puerta de razonamiento de Nemotron.
- **Es más rápido que su propio hermano denso.** El Qwen 3.6-27B denso tarda 5.9s — más lento que el 35B-A3B más grande gracias a que MoE activa solo ~3B parámetros por token. Mismo rango de VRAM cuando ambos se cuantifican de forma comparable, pero el MoE gana en coste de inferencia.
- **Es el único modelo que marca la incertidumbre**, algo que un agente de navegador valora más que cualquiera de las comodidades de Nemotron.
- **Es multilingüe.** WebBrain tiene usuarios en español, turco, francés, chino — el techo de solo-inglés de Nemotron lo descarta para cualquiera de ellos, por barato que salga por imagen.

Razonamiento + visión + más rápido que el 27B denso + multilingüe es una combinación notable en un solo 35B-A3B que cabe en hardware de consumo. La 5090 en la que probamos lo ejecuta con holgura; también una 4090 con la cuantización adecuada. Para la visión de un agente de navegador autoalojado, este es el modelo a batir.

### Dónde Nemotron tiene sentido de todos modos

Si cumples todo esto:

- Operas en inglés y solo sobre páginas en inglés.
- Pagas una API de visión por token de imagen (el descuento del 17% aparece de verdad en una factura).
- Estás dispuesto a renunciar a la salida de emergencia de la incertidumbre calibrada.
- Puedes ingeniar alrededor de la tendencia de Nemotron a empujar elementos interactivos de §2 a §3.

Entonces Nemotron es un argumento real. Si no, es un dato interesante — no un valor por defecto.

## Dónde queda Gemma 4

La ronda 1 ya no fue amable con Gemma. La ronda 2 no cambia eso — tanto Gemma 4-E2B como Gemma 4-31B quedan claramente por detrás de todas las variantes de Qwen y Nemotron en las métricas que importan para un agente de navegador. El principal atractivo de Gemma son sus 574 tokens de imagen (muchísimo más baratos que el rango de 3636–5570 de Qwen / Nemotron), pero el OCR sigue destrozando identificadores (`esokullu` → `esokullullu`, `emreillu`, etc.) y la sección 6 siempre es "None". Para un agente de navegador que debe actuar sobre lo que lee, eso no es un intercambio — es un no viable. Gemma sirve para detecciones muy de alto nivel del propósito de una página si no necesitas precisión en nombres, IDs ni cantidades en dólares. Para un agente que hace relleno real de formularios o maneja pantallas de login, ninguna variante es competitiva.

## Qué sigue

Seguiremos ejecutando este probe contra modelos nuevos a medida que aparezcan — centrándonos en lo que cabe en GPUs de consumo (8–32 GB VRAM) con latencia utilizable. La brecha entre Gemma y el resto ya es tan ancha que probablemente dejaremos de incluir a Gemma en las tablas principales salvo que allí cambie algo importante.

La otra dimensión que queremos cerrar: **efectos de la cuantización y del motor de inferencia.** Algunas preguntas que aún no hemos respondido con limpieza:

- ¿El mismo modelo en llama.cpp frente a vLLM frente a LM Studio produce la misma calidad de caption con el mismo conteo de tokens de prompt? ¿O los motores preprocesan las imágenes de forma distinta y desplazan el coste?
- ¿Cuánto del fallo `esokullullu` de Gemma es del modelo y cuánto de la cuantización? ¿Lo arregla Q8? ¿Lo arregla FP16?
- Para Qwen 3.6-35B-A3B en concreto: ¿cuál es la cuantización más pequeña que preserva su comportamiento de incertidumbre calibrada? ¿En qué punto §6 colapsa de vuelta a "None"?
- ¿Es NVFP4 realmente más rápido que int4 AutoRound en una 5090, o en la práctica está empatado / por detrás?

Esas son las próximas entradas. El probe se queda donde está — pequeño, reproducible, el mismo prompt cada vez. Si quieres hacer tus propias comparaciones, son tres líneas:

```
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8080  Qwen3.6-35B-A3B
node test/vision-probe.mjs ./shot.png http://127.0.0.1:8000  nemotron-omni-30b
node test/vision-probe.mjs ./shot.png http://localhost:11434/v1  llava:13b
```

<div class="callout">
<strong>Aviso metodológico.</strong> Una captura es un solo dato — la misma advertencia que en la ronda 1. Páginas distintas sacarán a la luz debilidades distintas de cada modelo. El probe es la forma más barata posible de comparar modelos sobre las páginas que a ti realmente te importan; si un modelo candidato aprueba en una pantalla de login de Google pero falla en un dashboard de Stripe, conviene saberlo antes de integrarlo. Ejecútalo en tus propias pantallas antes de comprometer una elección.
</div>

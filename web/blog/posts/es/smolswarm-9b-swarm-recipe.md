---
title: >
  SmolSwarm-9B: la receta abierta de Hugging Face para entrenar un modelo como compañero de enjambre
slug: smolswarm-9b-swarm-recipe
sortOrder: -550
date: 2026-12-22
readTime: 8 min read
description: >
  Hugging Face lanzó SmolSwarm-9B el 15 de diciembre de 2026: un ajuste fino de 9B sobre Qwen3.5 entrenado con sus propias colaboraciones multiagente exitosas, con una receta totalmente abierta, pesos Apache 2.0 y cuantizaciones GGUF desde 5.68 GB. Cuatro agentes superan a dieciséis con el mismo presupuesto matemático usando 4.7 veces menos tokens.
excerpt: >
  SmolSwarm-9B no es un planificador más grande: es un modelo compañero de 9B ajustado sobre 4,119 de sus propias transcripciones de colaboración. En AoPS-400, cuatro de ellos alcanzan el 76.0% donde cuatro agentes base logran el 67.7%, y las mejoras se mantienen en equipos de 8 y 16. Licencia Apache 2.0, conjunto de datos abierto, código de entrenamiento abierto y GGUF Q4_K_M de 5.68 GB lo hacen barato de probar como unidad de verificación paralela.
titleTag: >
  Cobertura de arquitectura de SmolSwarm-9B - Blog de WebBrain
ogTitle: >
  SmolSwarm-9B: una receta abierta para modelos compañeros de enjambre
ogDescription: >
  Arquitectura, receta de autodestilación, benchmarks de colaboración y tamaños GGUF para el modelo compañero multiagente de 9B de Hugging Face.
twitterTitle: >
  SmolSwarm-9B: modelo compañero de 9B, GGUF de 5.68 GB
twitterDescription: >
  Qwen3.5-9B ajustado sobre sus propias transcripciones de enjambre. Sin orquestador, tablón de mensajes compartido, 76.0% Team@4 en AoPS-400. Apache 2.0.
keywords:
  - SmolSwarm
  - SmolSwarm-9B
  - multi-agent
  - agent swarm
  - Hugging Face
  - Qwen3.5
  - self-distillation
  - message board
  - Legion
  - GGUF
  - local LLM
tags:
  - Hugging Face
  - multi-agent
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Hugging Face lanzó [SmolSwarm-9B](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B) a mediados de diciembre de 2026 y es uno de los pocos lanzamientos recientes de pesos abiertos que resulta interesante por una razón estructural más que de escala bruta. No es un planificador más grande. Es un modelo de 9B ajustado para hacer bien un trabajo específico: ser un compañero dentro de un enjambre de copias de sí mismo. Los pesos son Apache 2.0, los datos de entrenamiento y la receta son totalmente abiertos, y el [repositorio GGUF oficial](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF) empieza en 5.68 GB — lo bastante pequeño como para ejecutar cuatro agentes en una sola tarjeta de 16 GB.

## Qué es realmente SmolSwarm-9B

La versión corta de la [ficha del modelo](https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B): varios agentes reciben el mismo problema y trabajan en él en paralelo en un tablón de mensajes compartido. Publican planes y resultados parciales, verifican el trabajo de los demás con código y mantienen su propia respuesta a menos que alguien señale un error concreto. No hay orquestador: los agentes se organizan solos en el tablón mediante tres herramientas (`message_board.post`, `message_board.read`, `message_board.wait`) dentro de un sandbox con shell e intérprete de Python.

El entrenamiento es la parte interesante. Esto es **autodestilación sin un maestro más fuerte**:

- El modelo base Qwen3.5-9B se ejecutó en equipos de cuatro sobre 4,703 problemas de matemáticas de competición.
- El equipo conservó únicamente las transcripciones en las que el grupo llegó a la respuesta correcta **y** los agentes colaboraron de verdad (publicaron planes, verificaron entre sí y revisaron tras leer el tablón).
- El resultado es [FineSwarms-Math](https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math): 4,119 transcripciones filtradas sobre 1,953 problemas, 102.4M de tokens, 52.6M de ellos tokens de pérdida del asistente.
- SFT de parámetros completos sobre Qwen3.5-9B durante 3 épocas (387 pasos, LR pico de 1e-5), con pérdida calculada solo sobre los turnos propios del agente para que el modelo nunca entrene con publicaciones de sus compañeros. La configuración de entrenamiento es pública en el [repositorio smol-swarm](https://github.com/huggingface/smol-swarm).

Sin demostraciones humanas, sin modelo maestro mayor, sin RL. Solo filtrar tus propias ejecuciones de equipo exitosas y hacer ajuste fino sobre ellas.

## Arquitectura

SmolSwarm-9B mantiene intacta la arquitectura de [Qwen3.5-9B](https://huggingface.co/Qwen/Qwen3.5-9B):

| Propiedad | Valor |
| --- | --- |
| Parámetros | ~9B (denso) |
| Base | Qwen/Qwen3.5-9B |
| Atención | Híbrida: atención lineal Gated DeltaNet intercalada con atención completa con compuerta en proporción 3:1 |
| Visión | Conserva el codificador de visión original de Qwen3.5 |
| Contexto | Acepta 262,144 tokens; ejemplos de entrenamiento hasta 131,072 |
| Razonamiento | Entrenado y evaluado con `enable_thinking=False` |
| Valores por defecto de muestreo | temperatura 1.0, top-p 1.0, top-k 40 (de `generation_config.json`) |
| Licencia | Apache 2.0 |

Dos detalles de despliegue merecen atención. Primero, el checkpoint incluye una **plantilla de chat que preserva el prefijo**: los turnos anteriores se renderizan exactamente igual que antes, de modo que una trayectoria agéntica larga multiturno reutiliza la caché KV de un turno al siguiente — algo directamente relevante para bucles de enjambre donde el tablón crece en cada turno. Segundo, el modelo fue entrenado con llamadas a herramientas mediante el entorno de Qwen3, y Hugging Face lo sirve en vLLM con `--tool-call-parser qwen3_coder` y `--max-model-len 262144`.

## Las cifras de colaboración

Según las evaluaciones de la ficha (todas internas del entorno, mismo protocolo para el base y el ajustado):

| Configuración | AoPS-400 Team@4 | Notas |
| --- | --- | --- |
| 4 agentes base Qwen3.5-9B | 67.7% | Equipo de referencia |
| 4 agentes SmolSwarm-9B | **76.0%** | Configuración entrenada |
| 1 agente, mismo presupuesto total de tokens | 65.0% | Línea base en serie |
| 4 agentes SmolSwarm vs 16 agentes base | paridad | Con **4.7x menos tokens de salida** |

La afirmación de generalización es la que conviene observar: entrenaron solo con equipos de cuatro, pero la mejora se mantiene en equipos de 8 y 16 en AoPS y se traslada a SmallMath-600 — un benchmark sobre el que no entrenaron (85.2% frente a 80.5% del equipo base). La latencia en ruta crítica es unas 2.5 veces más rápida que el presupuesto en serie de un solo agente.

La ficha también es inusualmente honesta sobre lo que esto no es:

- **Solo matemáticas.** Todos los datos de entrenamiento son matemáticas de competición. La receta está pensada para trasladarse a ingeniería de software, pero no ha sido entrenada ni evaluada allí.
- **No es un mejor razonador en solitario.** Con un presupuesto equivalente al de un equipo, un agente SmolSwarm no supera a un agente base (65.0% frente a 65.5% en AoPS-400). La ganancia proviene de colaborar, no de un modelo más fuerte.
- **Atado al entorno.** Aprendió a colaborar dentro de una configuración concreta (tablón compartido, sandbox, instrucciones `team.md`, lista de verificación al despertar). Otros prompts o formatos de herramientas pueden comportarse distinto.
- **La colaboración es imperfecta.** Los agentes rara vez se dirigen a compañeros concretos y los autores no midieron con qué frecuencia coinciden sin comprobar.

**Todavía no hay benchmarks independientes de terceros**: cada cifra anterior procede del propio banco de pruebas de Hugging Face y de la ficha del modelo. La [entrada del blog de HF](https://huggingface.co/blog/smolswarm) y el [repositorio smol-swarm](https://github.com/huggingface/smol-swarm) presentan las mismas cifras.

## Cuantizaciones y encaje local

El repositorio GGUF oficial lista cada cuantización con su tamaño en disco:

| Archivo | Tamaño |
| --- | --- |
| Q4_K_M | 5.68 GB |
| Q5_K_M | 6.58 GB |
| Q6_K | 7.46 GB |
| Q8_0 | 9.53 GB |
| Mixed-Q4_K_XL … Mixed-Q8_K_XL | 5.97 – 12.97 GB |
| BF16 | 17.92 GB |
| mmproj-BF16 (visión) | 0.92 GB |

La propia línea de lanzamiento en llama.cpp de la ficha ejecuta `Q8_0` con `-ngl 999 -fa on`, caché KV cuantizada (`-ctk q8_0 -ctv q8_0`), `-c 262144` y `-np 4` — cuatro ranuras paralelas para cuatro agentes de enjambre. En una tarjeta de 16 GB, Q4_K_M o Q5_K_M deja espacio para cuatro contextos; Q8_0 admite uno o dos. Es un modelo donde el patrón de enjambre resulta asequible en local: todo el propósito es ejecutar varios agentes, y 5.68 GB por agente lo convierte en un ejercicio de una sola GPU.

El modelo **no está listado en OpenRouter** (verificado en la API de modelos de OpenRouter el 22 de diciembre de 2026), así que la ejecución local o vLLM autoalojado son las únicas vías de servicio.

## Por qué importa para WebBrain

El trabajo del planificador en WebBrain trata sobre todo de un modelo fuerte que toma una buena siguiente acción. SmolSwarm apunta al otro eje: **verificación paralela barata**. Cuatro agentes de 9B comprobando un plan entre sí en un tablón compartido presentan un perfil de fallos distinto al de un planificador de 35B: más cómputo redundante, menos razonamiento con punto único de fallo y una factura de tokens que cae cuando el equipo converge (la cifra de 4.7x).

Tres conclusiones concretas:

1. **La receta se transfiere mejor que los pesos.** Un compañero de 9B solo para matemáticas no es candidato a planificador de WebBrain, pero «filtra tus propias transcripciones multiagente exitosas y haz SFT sobre ellas» es un bucle de entrenamiento que podríamos ejecutar con nuestras propias trazas de agente: el esquema del dataset, las reglas de filtrado y la configuración son todos públicos.
2. **Las plantillas que preservan el prefijo son infraestructura infravalorada.** Si WebBrain llega a ejecutar enjambres multiturno basados en tablón, la reutilización de caché KV entre turnos marca la diferencia entre lo asequible y lo inviable.
3. **La sección de honestidad marca la pauta.** «No es un mejor razonador en solitario», «atado al entorno», «verifica independientemente los resultados importantes» — esta ficha te dice exactamente qué significan las cifras, más de lo que hacen la mayoría de lanzamientos.

Estado: merece seguirse, no adoptarse hoy. Si Hugging Face o alguien más extiende la receta más allá de las matemáticas — el repositorio indica que la ingeniería de software es el siguiente dominio previsto — un modelo compañero de 9B a este precio se convierte en una pieza seria para sistemas de agentes paralelos. Hasta entonces, es una receta para estudiar y un modelo para tener en reserva.

## Fuentes

- Ficha del modelo: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B
- Repositorio GGUF: https://huggingface.co/HuggingFaceSwarms/SmolSwarm-9B-GGUF
- Datos de entrenamiento: https://huggingface.co/datasets/HuggingFaceSwarms/FineSwarms-Math
- Código + receta: https://github.com/huggingface/smol-swarm
- Entrada del blog de HF: https://huggingface.co/blog/smolswarm
- Framework de enjambre: https://github.com/huggingface/legion

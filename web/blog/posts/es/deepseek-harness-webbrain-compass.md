---
title: >
  Tu plan Compass ahora puede ejecutar un agente de codificación
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  WebBrain Companion puede servir una suscripción Compass a los programas de tu ordenador, así que el plan que responde preguntas en tu navegador ahora también es el modelo detrás de DeepSeek Harness. Una suscripción, un agente de navegador y un agente de codificación.
excerpt: >
  Antes, una suscripción Compass significaba un asistente dentro del navegador. Ahora también significa un modelo para el agente de codificación en tu máquina: mismo plan, misma asignación semanal, dos trabajos.
titleTag: >
  Tu plan Compass ahora puede ejecutar un agente de codificación - Blog de WebBrain
ogTitle: >
  Tu plan Compass ahora puede ejecutar un agente de codificación
ogDescription: >
  Companion sirve Compass como un modelo compatible con OpenAI en 127.0.0.1, así que DeepSeek Harness puede programar con el plan que ya pagas. La integración con el navegador sigue funcionando, y ya no tiene que pagar por el razonamiento.
twitterTitle: >
  Plan Compass, agente de codificación incluido
twitterDescription: >
  La misma asignación semanal ahora cubre tu asistente de navegador y el agente en tu máquina. Esto es lo que cambia, y lo que no.
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  Hasta ahora, una suscripción Compass significaba una sola cosa: un asistente dentro de tu navegador. El nuevo Companion cambia eso. En un plan de pago ahora puede servir Compass a los programas de tu ordenador como un modelo OpenAI-compatible corriente, lo que significa que el plan que pagas también puede ser el modelo detrás de un agente de codificación. Misma asignación, mismo plan, un segundo trabajo.
---

Ese es el titular, y vale la pena decirlo sin rodeos porque cambia para qué sirve la suscripción. Antes Compass estaba limitado a la pestaña: útil mientras navegabas, inactivo el resto del día. Servirlo en loopback lo convierte en el modelo de lo que sea que ejecutes localmente — y lo más obvio de ejecutar localmente es un agente de codificación.

## Qué cambió realmente

WebBrain Companion siempre ha sido una app de bandeja que pone tus suscripciones en una dirección local. Desde esta versión puede hacer lo mismo con Compass en sí: abre el panel en un plan de pago, activa **Servir WebBrain Compass a las apps de este equipo**, y `compass` y `compass-max` aparecen en `http://127.0.0.1:8327/v1` junto a todo lo demás. El interruptor está apagado por defecto, solo escucha en loopback, el acceso a la red debe seguir desactivado, y el servicio rechaza los planes gratuitos para este tráfico, así que es una función de plan de pago y no un ajuste que cualquiera pueda cambiar.

Cualquier cliente OpenAI-compatible de la máquina puede usarlo, no solo este harness: OpenCode, Goose, Kilo Code, Aider y Pi aceptan la misma URL base y nombre de modelo, y [la guía de agentes de codificación](/docs/coding-agents/) tiene los ajustes exactos para cada uno. DeepSeek Harness es uno de ellos, y es ante todo un agente de codificación: planifica, edita archivos, ejecuta comandos y pruebas.

## Un plan, dos trabajos

| Trabajo | Quién lo hace | Qué consume |
| --- | --- | --- |
| Responder preguntas sobre la página en la que estás, leer formularios, rellenarlos | Extensión WebBrain, Compass | Tu asignación semanal |
| Escribir y cambiar código, ejecutar la suite, leer el repositorio | DeepSeek Harness, mismo plan | La misma asignación semanal |

Antes, un agente de codificación significaba una segunda factura: una clave de API, una suscripción aparte o un modelo local que tenías que dimensionar e instalar. Ahora el plan que ya cubre tu navegador cubre también el trabajo de codificación del día a día, y el asistente de navegador sigue funcionando mientras lo haces. Para quien dude del plan de pago, ahí está el argumento: el mismo dinero compra dos superficies en lugar de una.

DeepSeek Harness es un buen compañero para esto porque es pequeño y honesto sobre lo que es. Todo en él es un plugin, incluido el adaptador de modelo, así que apuntarlo a un endpoint local OpenAI-compatible es un cambio de ajustes, no un fork. Y su registro de sesión mantiene cada llamada a una herramienta inspeccionable, lo que importa cuando el modelo está en un plan medido.

## Sé honesto sobre la mitad de codificación

Dos cosas son ciertas a la vez. Es genuinamente útil para una jornada de cambios pequeños: scripts, una corrección de error con una prueba, leer un repositorio desconocido, conectar dos archivos, una refactorización que podrías describir en un párrafo. No es un modelo de codificación de frontera, y no sostendrá un gran cambio multicharchivo como lo hace una suscripción de codificación dedicada. Si la mayor parte de tu trabajo se parece al segundo tipo, mantén el harness apuntado a un modelo más potente y usa Compass para lo que Compass hace bien.

La asignación también es compartida, no duplicada. Compass de pago se mide por semana, y un agente de codificación reenvía su contexto en cada turno, así que una sesión larga gasta el mismo bote del que sale tu navegación. Vigila el medidor en el panel; el 402 de la extensión es el servicio diciéndote que la semana terminó, no una suposición local.

El uso justo sigue aplicándose, y está redactado contra el uso automatizado de volumen inusualmente alto. Una persona que trabaja con un agente todo el día no es el objetivo; una flota de ellos sí lo sería.

## La mitad de navegador sigue siendo el truco más elegante

Servir Compass como modelo es lo nuevo. La integración más antigua sigue siendo la que la gente subestima: un plugin pequeño, `@webbrain/dsh-local`, registra el servidor MCP de WebBrain como un conjunto de herramientas stdio local, así que el mismo harness puede manejar el navegador en el que ya iniciaste sesión.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

Emparéjalo una vez en **Ajustes → Bridge → DeepSeek Harness** con la clave que imprime `npx -y @webbrain/mcp-server@0.1.2 pairing-key`, y luego pídele al harness que llame a `mcp__webbrain__webbrain_connection`. Aparecen seis herramientas; ninguna es un clic en crudo, porque el filtro de permisos y el botón de parada de la extensión siguen en el bucle. WebBrain ejecuta el trabajo de página con Compass, el harness lee el resultado, y las dos mitades dejan de pagar dos veces por la misma página.

## Cinco hábitos que estiran la asignación

1. **Extrae una vez, razona en el harness.** Pide `webbrain_extract` con un esquema, luego compara y resume en el harness. Repetir un paso de navegador para cada seguimiento es el hábito caro.
2. **Nombra la pestaña.** Pasa `tab_id` para que una ejecución no busque, adivine y relea la página equivocada.
3. **No te bloquees en trabajos largos.** Empieza con `wait: false`, sigue trabajando y consulta `webbrain_status`.
4. **Detente pronto.** `webbrain_abort` es más barato que cinco clics confundidos más.
5. **Responde tú mismo.** Cuando una ejecución devuelve `needs_user_input`, transmítelo y responde con `webbrain_respond`; el token más barato es una frase humana.

## Lo que sigue sin estar pulido

DeepSeek Harness es una vista previa para desarrolladores y lo dice en mayúsculas: las versiones rompen la compatibilidad, y su propio documento de seguridad es franco al decir que no ha sido auditado. Lo que se rompe tras una actualización es el cableado, no el modelo — fija el plugin, mantén la política de aprobación en `ask` y vuelve a comprobar `webbrain_connection` antes de confiar en un trabajo programado.

La extensión además mantiene exactamente un socket de bridge saliente: WebBrain Cloud en `17373`, MCP en `17374`, el plugin de LM Studio en `17375`. Apúntalo al harness y los otros dos callan hasta que vuelvas a cambiar. Y una suscripción Compass está ligada a un id de dispositivo, así que reinstala la extensión o cambia de máquina y estarás reenganchando un plan de pago.

## Pruébalo en diez minutos

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

Después pídele al harness algo que necesite ambas mitades: "lee los issues abiertos en mi repositorio, reproduce el del botón de exportar y escribe una prueba que falle". El harness planifica y programa con Compass, WebBrain lee la página con el mismo plan, y ninguna de las dos mitades paga una segunda factura por hacerlo.

La configuración completa, las opciones de modelo, las salvaguardas y una tabla de solución de problemas están en la guía: [DeepSeek Harness con WebBrain](/docs/deepseek-harness/).

Etiquetas: #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource

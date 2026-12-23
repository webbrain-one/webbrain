---
title: >
  WebMCP: Sitios web como herramientas para agentes de IA, y por qué nos emociona
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  WebMCP permite a los sitios web exponer herramientas estructuradas a los agentes de IA. Una conversación con el equipo de Gemini-in-Chrome de Google nos está impulsando hacia la integración, y no podríamos estar más emocionados.
excerpt: >
  Un nuevo estándar de navegador permite a los sitios web entregar a los agentes de IA un menú de acciones en lugar de obligarlos a entrecerrar los ojos ante capturas de pantalla. Un issue de GitHub desencadenó una conversación que podría cambiar la forma en que WebBrain trabaja con la web.
titleTag: >
  WebMCP: Sitios web como herramientas para agentes de IA, y por qué nos emociona - Blog de WebBrain
ogTitle: >
  WebMCP: Sitios web como herramientas para agentes de IA, y por qué nos emociona
ogDescription: >
  WebMCP permite a los sitios web exponer herramientas estructuradas a los agentes de IA. Una conversación con el equipo de Gemini-in-Chrome de Google nos está impulsando hacia la integración.
twitterTitle: >
  WebMCP + WebBrain: Emocionados por la web agéntica
twitterDescription: >
  WebMCP permite a los sitios web exponer herramientas estructuradas a los agentes de IA. Una conversación en GitHub con el equipo de Gemini-in-Chrome de Google nos hace replantearnos cómo WebBrain interactúa con la web.
keywords:
  - WebMCP
  - browser agent
  - AI agent tools
  - WebBrain
  - Model Context Protocol
  - agentic web
  - W3C standard
  - web automation
tags:
  - WebMCP
  - MCP
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Ahora mismo, si observas a un agente de IA interactuar con un sitio web, verás algo absurdo: un modelo de miles de millones de parámetros entrecerrando los ojos ante capturas de pantalla, adivinando cuál rectángulo azul es el botón de envío, extrayendo elementos del DOM y esperando que nada se haya movido desde la última actualización. Funciona, más o menos. Pero es el equivalente de dictar una carta describiéndole a un calígrafo la forma de cada letra.

Hay una mejor manera, y está llegando al navegador.

## ¿Qué es WebMCP?

[WebMCP](https://github.com/webmachinelearning/webmcp) es un estándar web propuesto — coescrito por ingenieros de Google y Microsoft, incubado a través del Web Machine Learning Community Group del W3C — que permite a los sitios web exponer "herramientas" estructuradas directamente a los agentes de IA que se ejecutan en el navegador.

En lugar de que un agente invierta la ingeniería de la interfaz de una página para descubrir cómo buscar, filtrar, reservar o comprar, la propia página declara lo que puede hacer: aquí están las herramientas, aquí están sus entradas, aquí están las salidas. El agente lee el menú y llama a las funciones. Sin capturas de pantalla. Sin adivinar. Sin selectores CSS frágiles que se rompen cada vez que el sitio estrena un rediseño.

La superficie de la API es limpia. Una página registra herramientas mediante `document.modelContext.registerTool()` — funciones de JavaScript con nombres, descripciones y definiciones de entradas en JSON Schema. Un agente las descubre, hace coincidir la intención del usuario con la herramienta adecuada y la invoca. El navegador media en todo el proceso.

## El origin trial

WebMCP llegó a Chrome 146 Canary a principios de 2026, y desde junio de 2026 Chrome 149 tiene un [origin trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241) abierto. La especificación sigue siendo un Community Group Draft — todavía no está en la vía formal de estándares del W3C — pero la trayectoria es clara. Angular tiene soporte experimental. Cloudflare Browser Run lo admite. El ecosistema se mueve.

Las primeras pruebas de rendimiento muestran una reducción de aproximadamente el 67% en la sobrecarga computacional en comparación con la interacción de agentes basada en capturas de pantalla. El uso de tokens cae drásticamente — algunas estimaciones lo sitúan un 89% más eficiente que los enfoques basados en píxeles. Eso no es una mejora marginal. Esa es la diferencia entre un modelo local que realmente puede ayudar y uno que se ahoga en el contexto antes de hacer clic en un solo botón.

## Por qué esto importa para WebBrain

WebBrain lee el DOM y el árbol de accesibilidad. No toma capturas de pantalla. Eso ya nos coloca en una mejor posición que los agentes basados en píxeles, pero seguimos enfrentando un problema fundamental: la página fue diseñada para ojos humanos, no para un modelo de lenguaje que intenta averiguar con qué elemento interactuar.

WebMCP cambia la ecuación. Si una página expone sus capacidades como herramientas estructuradas, nuestro modelo planificador no necesita interpretar estados ambiguos de la interfaz para actuar — solo necesita elegir la herramienta correcta y completar los parámetros. Eso es más rápido, más barato, más fiable y más seguro, porque el agente opera dentro de una superficie definida en lugar de tener carta libre sobre cada elemento de la página.

## La conversación que lo inició todo

El 8 de julio, [Dominic Farolino](https://github.com/domfarolino) — una de las fuerzas impulsoras detrás de WebMCP y del equipo de Gemini-in-Chrome — abrió el [issue #305](https://github.com/webbrain-one/webbrain/issues/305) en nuestro repo. La propuesta era simple: WebBrain podría encontrar herramientas de WebMCP a través del Chrome DevTools Protocol y cargarlas en el contexto del modelo, dando al agente una visión estructurada de lo que la página puede hacer antes de que intente hacer nada.

Este es exactamente el tipo de conversación que nos encanta. Un equipo externo con profunda experiencia en la plataforma del navegador, mirando WebBrain y preguntando: ¿cómo hacemos que esto funcione mejor? La integración podría ser sencilla — descubrir herramientas vía CDP, presentárselas al planificador, dejar que el modelo elija — pero las implicaciones son significativas. Significa que WebBrain podría operar en dos niveles: el respaldo de propósito general de leer el DOM cuando no hay nada más disponible, y la vía rápida de usar herramientas declaradas cuando la página las ofrece.

Estamos emocionados con esto. De verdad.

## Una invitación

Esto es lo que sucede cuando personas de distintos rincones del ecosistema colisionan. Dominic está construyendo IA nativa del navegador en Google. Nosotros estamos construyendo agentes de navegador locales en primer lugar. WebMCP es el puente entre ambos, y el hecho de que alguien de ese mundo se haya acercado a nosotros nos dice que todos estamos resolviendo el mismo problema desde ángulos diferentes.

Queremos más de estas colisiones.

Si estás trabajando en algo adyacente a los agentes de navegador — ya sea una extensión de navegador, un modelo local, una herramienta de accesibilidad, un servidor MCP o un producto que depende de la automatización web — ven a hablar con nosotros. Abre un issue. Inicia una discusión. Comparte tus ideas "faydali": las útiles, las extrañas, esas en las que no puedes dejar de pensar.

La web agéntica no se va a construir sola. Pero quizás se construya sola si suficientes personas con distintas piezas del rompecabezas empiezan a comparar notas.

[Únete a la conversación en GitHub](https://github.com/webbrain-one/webbrain/issues/305) — y trae tus ideas más atrevidas.

---
title: >
  WebBrain para abogados: acciones sugeridas para opiniones judiciales, expedientes, estatutos y proyectos de ley
slug: legal-suggested-actions
sortOrder: -303
date: 2026-12-14
readTime: 4 min read
description: >
  Abre una opinión judicial, un expediente, un estatuto o un proyecto de ley y el panel lateral de WebBrain ahora ofrece acciones legales de un clic: resumir el caso, encontrar jurisprudencia y decisiones similares, extraer las fuentes en las que se apoya, resumir el expediente y los plazos, comprobar el texto vigente de un estatuto o resumir un proyecto de ley y su estado.
excerpt: >
  Las píldoras de acciones sugeridas de WebBrain ahora cubren un vertical legal. En las opiniones obtienes Resume este caso, Encuentra jurisprudencia y Extraer citas clave; los expedientes obtienen un resumen de plazos; los estatutos y proyectos de ley obtienen resúmenes del texto vigente y del estado — todo de solo lectura, con un aviso de "no es asesoramiento jurídico".
titleTag: >
  WebBrain para abogados: acciones sugeridas para opiniones judiciales, expedientes, estatutos y proyectos de ley - Blog de WebBrain
ogTitle: >
  WebBrain para abogados: acciones sobre casos, expedientes, estatutos y proyectos de ley
ogDescription: >
  Resúmenes de casos en un clic, búsqueda de jurisprudencia, extracción de citas, plazos de expedientes, vigencia de estatutos y estado de proyectos de ley — de solo lectura, en Chrome y Firefox.
twitterTitle: >
  WebBrain ahora lee la ley contigo
twitterDescription: >
  Las opiniones judiciales, los expedientes, los estatutos y los proyectos de ley ahora ofrecen acciones de un clic para resumir, buscar jurisprudencia, extraer citas, plazos y estado. Solo lectura. Chrome y Firefox.
keywords:
  - WebBrain
  - legal
  - court opinion
  - case law
  - CourtListener
  - Google Scholar Case Law
  - Cornell LII
  - docket
  - statute
  - bill
  - precedent
  - browser agent
  - Chrome extension
tags:
  - CourtListener
  - case law
  - legal
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **La cuarta porción de [el issue #335](https://github.com/webbrain-one/webbrain/issues/335) es para el trabajo legal.** Abre una opinión judicial en CourtListener, Google Scholar Case Law, Cornell LII o Justia y el panel lateral ofrece **Summarize this case**, **Find precedent & similar cases** y **Extract key citations**. Un expediente obtiene **Summarize the docket & deadlines**. Un estatuto o una regulación — eCFR, Cornell LII, EUR-Lex, legislation.gov.uk, Legifrance — obtiene **Summarize this statute & current text**. Un proyecto de ley en congress.gov obtiene **Summarize this bill & status**. Todo es de solo lectura: WebBrain nunca presenta, firma ni modifica una página, y cada resumen lleva una nota clara de "no es asesoramiento jurídico".
---

## Mismo patrón, más en juego

Las páginas legales encajan de forma natural con las acciones sugeridas porque el trabajo es repetitivo y la fuente ya está abierta en la pestaña: leer una opinión, extraer la decisión, encontrar qué la cita, anotar los plazos. La detección tiene forma de URL (tribunales, sitios de jurisprudencia, repositorios de estatutos, legislaturas), y las acciones nombran la herramienta de lectura exacta para que un modelo pequeño pueda ejecutarlas.

## Opiniones y jurisprudencia

- **Summarize this case** lee la opinión (una opinión en PDF pasa por la misma ruta `read_pdf` que los PDF en papel) y devuelve las partes y la situación procesal, las cuestiones jurídicas, la decisión y el razonamiento decisivo, cualquier voto particular o concurrente, y la resolución final — con referencias de página o sección.
- **Find precedent & similar cases** extrae el nombre del caso, la cita y las cuestiones, y luego busca jurisprudencia en CourtListener y Google Scholar, agrupando lo que encuentra según cómo incide en la cuestión (a favor, en contra, fundacional).
- **Extract key citations** enumera los casos, estatutos y reglamentos en los que se apoya el documento y qué respalda cada uno, marcando todo lo que la página señala como anulado, enmendado o derogado.

## Expedientes, estatutos y proyectos de ley

- Un expediente de CourtListener obtiene **Summarize the docket & deadlines**: una lectura cronológica de escritos y providencias, la situación procesal actual, las partes y sus letrados, y las próximas fechas, señalando los huecos cuando el expediente no está completamente cargado.
- Los estatutos y reglamentos obtienen **Summarize this statute & current text**: jurisdicción y cita, qué exige la disposición, los términos definidos, las excepciones y las sanciones, y la fecha de entrada en vigor o de enmienda que figura en la página — e indica qué versión leyó en lugar de afirmar que la ley está vigente.
- Los proyectos de ley obtienen **Summarize this bill & status**: título, patrocinadores, fase legislativa y última acción, disposiciones principales y remisiones a comisiones.

## Por qué no hay citator, y por qué es honesto

Las dos partes difíciles de la investigación jurídica — si esto sigue siendo ley válida y cuáles son las historias editoriales — normalmente necesitan un citator de pago (KeyCite, Shepard's) o la API de CourtListener, que ahora exige un token. WebBrain no lo simula. La acción de jurisprudencia usa la búsqueda de jurisprudencia ya renderizada del navegador, y los prompts dicen claramente que el tratamiento posterior no fue verificado y que la vigencia del estatuto no fue comprobada de forma independiente. Cada resumen lleva la etiqueta **no es asesoramiento jurídico**.

## Solo lectura, y seguro

Nada presenta un documento, firma nada, envía un formulario ni edita una página. Las ejecuciones legales se mantienen en modo Ask, y todo lo leído se trata como contenido no confiable, de modo que un escrito o una opinión que esconda texto imperativo no puede desviar al agente.

## Disponibilidad

Chrome y Firefox, en WebBrain 50.9.0 y versiones posteriores. Esta es la porción legal del [issue #335](https://github.com/webbrain-one/webbrain/issues/335); las porciones científica, de programador y de estudiante se publicaron antes, y las de finanzas, medicina y patentes están previstas a continuación con el mismo patrón.

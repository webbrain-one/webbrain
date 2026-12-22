---
title: >
  WebBrain lee el botiquín: acciones sugeridas para etiquetas de medicamentos, compuestos y páginas de salud
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  Abre una etiqueta de medicamento de la FDA en DailyMed, un compuesto en PubChem, una página de afecciones de MedlinePlus o las directrices de CDC/WHO y el panel lateral de WebBrain ahora ofrece acciones médicas de un clic: resumir la etiqueta, extraer efectos secundarios e interacciones, resumir un compuesto, explicar una afección en lenguaje sencillo o resumir directrices de salud pública.
excerpt: >
  Las píldoras de acciones sugeridas de WebBrain ahora cubren un vertical médico. En las etiquetas de DailyMed obtienes Resume esta etiqueta de medicamento y Efectos secundarios e interacciones; los compuestos de PubChem obtienen un resumen con fórmula y peligros; las páginas de MedlinePlus obtienen una explicación en lenguaje sencillo; y las directrices de CDC/WHO obtienen un resumen fechado — todo de solo lectura, con un aviso de que no es consejo médico.
titleTag: >
  WebBrain lee el botiquín: acciones sugeridas para etiquetas de medicamentos, compuestos y páginas de salud - Blog de WebBrain
ogTitle: >
  WebBrain para la salud: etiquetas de medicamentos, compuestos, afecciones y directrices
ogDescription: >
  Resúmenes de etiquetas de medicamentos con un clic, efectos secundarios e interacciones, resúmenes de compuestos mediante PubChem, explicaciones de afecciones en lenguaje sencillo y resúmenes de directrices de CDC/WHO — de solo lectura, en Chrome y Firefox.
twitterTitle: >
  WebBrain ahora lee el botiquín
twitterDescription: >
  Las etiquetas de DailyMed, los compuestos de PubChem, las páginas de MedlinePlus y las directrices de CDC/WHO ahora obtienen resúmenes y explicaciones de solo lectura con un clic. Chrome y Firefox.
keywords:
  - WebBrain
  - DailyMed
  - PubChem
  - MedlinePlus
  - drug label
  - FDA
  - side effects
  - interactions
  - CDC
  - WHO
  - browser agent
  - Chrome extension
tags:
  - DailyMed
  - PubChem
  - MedlinePlus
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **La sexta porción de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) es para referencia médica.** Abre una etiqueta de medicamento de la FDA en DailyMed y el panel lateral ofrece **Resume esta etiqueta de medicamento** y **Efectos secundarios e interacciones**. Un compuesto de PubChem obtiene **Resume este compuesto**, extrayendo la fórmula y las propiedades calculadas de la API gratuita de PubChem. Una página de enciclopedia o de información sobre medicamentos de MedlinePlus obtiene **Explica esta afección** en lenguaje sencillo. Las páginas de CDC y WHO obtienen **Resume esta directriz** con el organismo emisor y la fecha. Todo es de solo lectura: WebBrain nunca dosifica, prescribe ni diagnostica, y cada resumen dice claramente que no es consejo médico.
---

## El mismo patrón, sobre documentos de referencia

Las etiquetas de medicamentos, los registros de compuestos y las páginas de enciclopedias de salud son largos, estructurados y ya están abiertos: exactamente para lo que sirven las acciones sugeridas. La detección tiene forma de URL, y donde existe una API gratuita y fiable (PUG REST de PubChem), el prompt la nombra; el resto lee la página directamente.

## Etiquetas de medicamentos (DailyMed)

- **Resume esta etiqueta de medicamento** lee la etiqueta (una etiqueta en PDF pasa por la misma ruta `read_pdf` que los PDF en papel) e informa del medicamento y su potencia/forma, las indicaciones aprobadas, la dosificación, las contraindicaciones, las advertencias clave, las interacciones notables y las poblaciones especiales, cada una vinculada a su sección.
- **Efectos secundarios e interacciones** extrae las reacciones adversas comunes y graves, cualquier advertencia en recuadro, las contraindicaciones y las interacciones clínicamente importantes con lo que hay que vigilar.

## Compuestos (PubChem)

**Resume este compuesto** lee la página de PubChem y llama al endpoint gratuito de PUG REST para la fórmula molecular, el peso y la estructura, y luego informa de la identidad, los usos y los peligros clave de la página: como una orientación rápida, no como sustituto de una ficha completa de datos de seguridad.

## Afecciones y directrices

- Una página de enciclopedia o de información sobre medicamentos de MedlinePlus obtiene **Explica esta afección**: qué es, causas y factores de riesgo, síntomas, cómo se diagnostica y se trata, y cuándo buscar atención médica: en lenguaje sencillo.
- Las páginas de CDC y WHO obtienen **Resume esta directriz**: el organismo emisor y la fecha, a quién se aplica, las recomendaciones clave y cualquier salvedad o fuerza de la evidencia.

## De solo lectura y honesto sobre lo que no es

Nada de esto dosifica, prescribe ni diagnostica. Cada acción es de modo Ask y de solo lectura, y cada una lleva un aviso de **no es consejo médico** que te pide confirmarlo con un profesional clínico. ClinicalTrials.gov ya lo cubre la porción de artículos científicos, así que no se repite.

## Disponibilidad

Chrome y Firefox, en WebBrain 50.10.0 y versiones posteriores. Esta es la porción médica de [issue #335](https://github.com/webbrain-one/webbrain/issues/335); las porciones científica, para programadores, para estudiantes, legal y financiera se publicaron antes, y la de patentes está planificada a continuación con el mismo patrón.

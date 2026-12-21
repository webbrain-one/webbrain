---
title: >
  WebBrain lee patentes: acciones sugeridas para Google Patents, Espacenet y la USPTO
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Abra una patente en Google Patents, Espacenet, FreePatentsOnline o la USPTO y el panel lateral de WebBrain ahora ofrece acciones de patente con un clic: resumir la patente, encontrar arte previo y patentes similares, y extraer las reivindicaciones y el estado legal.
excerpt: >
  Las píldoras de acciones sugeridas de WebBrain ahora cubren una vertical de patentes. Un clic resume una patente con sus identificadores, partes, fechas y reivindicaciones independientes, busca arte previo en Espacenet y Google Patents, o enumera las reivindicaciones y el estado legal que muestra la página — todo de solo lectura, con un aviso de que no es una opinión legal.
titleTag: >
  WebBrain lee patentes: acciones sugeridas para Google Patents, Espacenet y la USPTO - Blog de WebBrain
ogTitle: >
  WebBrain lee patentes: resumen, arte previo, reivindicaciones y estado
ogDescription: >
  Resúmenes de patentes con un clic, búsquedas de arte previo en Espacenet y Google Patents, y extracción de reivindicaciones/estado legal — de solo lectura, en Chrome y Firefox.
twitterTitle: >
  WebBrain ahora lee patentes
twitterDescription: >
  Las páginas de Google Patents, Espacenet y USPTO ahora obtienen acciones de un clic para resumir, buscar arte previo y extraer reivindicaciones/estado. De solo lectura. Chrome y Firefox.
keywords:
  - WebBrain
  - patent
  - Google Patents
  - Espacenet
  - USPTO
  - prior art
  - claims
  - FreePatentsOnline
  - browser agent
  - Chrome extension
tags:
  - Google Patents
  - Espacenet
  - USPTO
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **[issue #335](https://github.com/webbrain-one/webbrain/issues/335) es la séptima porción dedicada a las patentes.** Abra una patente en Google Patents, Espacenet, FreePatentsOnline o la USPTO y el panel lateral ofrece **Resumir esta patente** (identificadores, cesionario e inventores, fechas, campo técnico, el problema que resuelve y una lectura en lenguaje sencillo de las reivindicaciones independientes), **Buscar arte previo y patentes similares** (una búsqueda renderizada en Espacenet y Google Patents) y **Extraer reivindicaciones y estado legal** (las reivindicaciones independientes textuales más el estado que informa la página). Todo es de solo lectura: WebBrain nunca presenta ni edita nada, y cada resumen dice claramente que no es una opinión legal sobre el alcance o la validez.
---

## El mismo patrón, en los documentos más densos de todos

Las patentes son la página definitiva de "léeme este muro de texto": una portada de identificadores y fechas, luego una sección de reivindicaciones escrita en lenguaje jurídico, y después una memoria descriptiva. La detección tiene forma de URL — las bases de datos de patentes y la USPTO — y las acciones leen la página abierta y, para el arte previo, usan la búsqueda de patentes renderizada del navegador en lugar de una API JSON frágil.

## Qué obtienes

- **Resumir esta patente** informa el título, los números de publicación y solicitud, el cesionario y los inventores, las fechas de presentación y prioridad, el campo técnico, el problema, y un resumen en lenguaje sencillo de las reivindicaciones independientes, citando los números de reivindicación en los que se apoya. Un PDF de patente pasa por la misma ruta `read_pdf` que los PDF de artículos y etiquetas.
- **Buscar arte previo y patentes similares** extrae el título, la clasificación y las reivindicaciones, luego busca en Espacenet y Google Patents y agrupa documentos anteriores o relacionados con números de publicación y enlaces — etiquetado como una búsqueda inicial, no como una opinión formal de arte previo.
- **Extraer reivindicaciones y estado legal** reproduce las reivindicaciones independientes completas, resume las dependientes e informa el estado que muestra la página (activa, caducada, abandonada, pendiente) con eventos de familia y mantenimiento, señalando que no fue verificado de forma independiente.

## De solo lectura y honesto sobre los límites

El alcance y la validez de una patente son cuestiones legales, por lo que cada acción declara que no es una opinión legal y dice qué estado refleja la página en lugar de afirmar que el registro está actualizado. Nada presenta, paga una tasa ni edita un registro. Las raíces de búsqueda (`patents.google.com/`) y los hosts similares no reciben acciones de patente.

## Disponibilidad

Chrome y Firefox, en WebBrain 50.10.1 y posterior. Esta es la vertical de patentes de [issue #335](https://github.com/webbrain-one/webbrain/issues/335); las verticales científica, de programador, de estudiante, legal, médica y financiera se publicaron antes, y las de empleo, bienes raíces, noticias, viajes y soporte están previstas a continuación con el mismo patrón.

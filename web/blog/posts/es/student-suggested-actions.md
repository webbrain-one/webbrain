---
title: >
  Estudia con WebBrain: acciones sugeridas para lecciones, Wikipedia, paneles de LMS y vídeos de clases
slug: student-suggested-actions
sortOrder: -302
date: 2026-12-14
readTime: 4 min read
description: >
  Abre una lección de Khan Academy, un artículo de Wikipedia, una página de Coursera o MIT OCW, o tu panel de Canvas/Classroom y el panel lateral de WebBrain ahora ofrece acciones de estudio con un clic: explícalo de forma sencilla, crea tarjetas de memoria, hazte un examen, resume las tareas pendientes y las notas, arma un plan de estudio o convierte un vídeo de clase en tarjetas de memoria.
excerpt: >
  Las píldoras de acciones sugeridas de WebBrain ahora cubren un vertical para estudiantes. En lecciones y artículos de Wikipedia aparecen Explícalo de forma sencilla, Crear tarjetas de memoria y Hazme un examen; en Google Classroom, Canvas, Schoology, D2L y Blackboard aparecen Resumir tareas pendientes y notas y Crear un plan de estudio; y un vídeo de clase obtiene Tarjetas de memoria de esta clase — todo de solo lectura.
titleTag: >
  Estudia con WebBrain: acciones sugeridas para lecciones, Wikipedia, paneles de LMS y vídeos de clases - Blog de WebBrain
ogTitle: >
  WebBrain para estudiantes: explicar, tarjetas de memoria, exámenes y planes de estudio
ogDescription: >
  Con un clic: explicación sencilla, tarjetas de memoria, autoevaluaciones, resúmenes de plazos y notas del LMS, planes de estudio y tarjetas de memoria de clases — en Chrome y Firefox.
twitterTitle: >
  WebBrain ahora te ayuda a estudiar
twitterDescription: >
  Khan, Wikipedia, Coursera, MIT OCW, Google Classroom, Canvas, D2L y los vídeos de clase ahora tienen acciones de un clic para explicar, crear tarjetas, hacer exámenes y planificar el estudio. Chrome y Firefox.
keywords:
  - WebBrain
  - students
  - Khan Academy
  - Wikipedia
  - Coursera
  - edX
  - MIT OpenCourseWare
  - Google Classroom
  - Canvas
  - flashcards
  - study plan
  - browser agent
  - Chrome extension
tags:
  - Khan Academy
  - Wikipedia
  - Google Classroom
  - Canvas
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **La tercera porción del [issue #335](https://github.com/webbrain-one/webbrain/issues/335) es para estudiantes.** Abre una lección de Khan Academy, un artículo de Wikipedia, una página de Coursera o MIT OpenCourseWare, y el panel lateral ofrece **Explícalo de forma sencilla**, **Crear tarjetas de memoria** y **Hazme un examen**. Abre tu panel de Google Classroom, Canvas, Schoology, D2L o Blackboard y obtienes **Resumir tareas pendientes y notas** y **Crear un plan de estudio**. ¿Ves una clase grabada? **Tarjetas de memoria de esta clase** convierte la transcripción en un mazo. Nada de esto escribe tu respuesta, envía una tarea ni cambia una página — cada acción es de solo lectura.
---

## El mismo patrón, enfocado en aprender

Los verticales de científicos y programadores mostraron que una acción sugerida es simplemente: reconocer la página por su URL, elegir lo que una persona más querría hacer ahí y darle al modelo un prompt que nombre las herramientas exactas. Para los estudiantes las herramientas son casi siempre las que ya vienen en la caja — `read_page` para la lección, `read_pdf` para una lectura, `read_youtube_transcript` para una clase — así que este vertical no necesita ninguna API externa. Eso lo convierte en el vertical más barato y de menor riesgo hasta ahora.

## Lecciones y artículos

En las páginas de lecciones de Khan Academy, Coursera, edX, MIT OpenCourseWare, Brilliant y Udacity, y en los artículos de Wikipedia:

- **Explícalo de forma sencilla** vuelve a enseñar la idea en lenguaje llano, con una analogía concreta, define los términos previos que la página da por sentados y termina con las dos o tres cosas que vale la pena recordar.
- **Crear tarjetas de memoria** produce 10-15 pares de pregunta y respuesta, ordenados de lo básico a lo más difícil, listas para pegar en Anki o en papel.
- **Hazme un examen** escribe 6-10 preguntas de recuerdo y aplicación y pone la clave de respuestas **debajo** de ellas, para que puedas ponerte a prueba antes de mirar.

## Tu panel del LMS

En Google Classroom, Canvas/Instructure, Schoology, D2L/Brightspace y Blackboard:

- **Resumir tareas pendientes y notas** lee las tareas, las fechas y las notas visibles y señala lo que está vencido o en riesgo.
- **Crear un plan de estudio** convierte esos plazos en un calendario día a día, con lo más pesado y peor calificado primero, y pregunta cuántas horas al día tienes antes de cerrarlo.

## Vídeos de clase

Un vídeo de clase grabado obtiene **Tarjetas de memoria de esta clase**, que saca la transcripción con `read_youtube_transcript` y la convierte en el mismo mazo de preguntas y respuestas — junto a la acción existente *Resumir este vídeo*. Si un vídeo no tiene transcripción, lo dice en vez de inventarla.

## De solo lectura, a propósito

Cada acción de estudiante se ejecuta en modo Ask y nunca envía, hace clic, escribe ni cambia una página — porque lo último que quieres es un agente que haga el examen *por* ti o pulse Submit en una tarea. Explica, practica y planifica; el que aprende eres tú.

## Disponibilidad

Chrome y Firefox, en WebBrain 50.9.0 y posterior. Este es el vertical de estudiantes del [issue #335](https://github.com/webbrain-one/webbrain/issues/335); los verticales de científicos y programadores se lanzaron antes, y legal, finanzas, medicina y patentes están planificados a continuación con el mismo patrón.

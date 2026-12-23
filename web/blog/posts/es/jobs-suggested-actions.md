---
title: >
  WebBrain lee ofertas de empleo: acciones sugeridas para Indeed, Greenhouse, Lever, Workday y LinkedIn
slug: jobs-suggested-actions
sortOrder: -307
date: 2026-12-14
readTime: 4 min read
description: >
  Abre una oferta de empleo en Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs o Glassdoor y el panel lateral de WebBrain ahora ofrece acciones con un clic: resume el puesto y compáralo con tu perfil guardado, extrae salario y requisitos, redacta una candidatura a medida, clasifica una lista de vacantes o investiga la empresa.
excerpt: >
  Las píldoras de acciones sugeridas de WebBrain ahora cubren el vertical de empleo/reclutamiento. En una oferta obtienes Summarize this job & match to me, Extract salary/requirements/benefits y Draft a tailored application; en la lista de un portal obtienes Rank these listings; y en páginas de empresa o reseñas obtienes Research this company — todo de solo lectura, y nunca aplica por ti.
titleTag: >
  Acciones sugeridas para ofertas de empleo y páginas de empresa — Blog de WebBrain
ogTitle: >
  WebBrain lee ofertas de empleo: coincidencia, salario, candidaturas, investigación de empresas
ogDescription: >
  Resúmenes de empleo con un clic ajustados a tu perfil, extracción de salario y requisitos, borradores de candidatura a medida, ranking de vacantes e investigación de empresas — de solo lectura, en Chrome y Firefox.
twitterTitle: >
  WebBrain ahora lee ofertas de empleo
twitterDescription: >
  Las ofertas de Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs y Glassdoor ahora tienen acciones con un clic de coincidencia, salario/requisitos, borrador de candidatura e investigación de empresa. Solo lectura. Chrome y Firefox.
keywords:
  - WebBrain
  - jobs
  - recruiting
  - Indeed
  - Greenhouse
  - Lever
  - Workday
  - LinkedIn Jobs
  - Glassdoor
  - job application
  - salary
  - browser agent
  - Chrome extension
tags:
  - jobs
  - recruiting
  - LinkedIn
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **La octava porción de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) es para la búsqueda de empleo.** Abre una oferta en Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs o Glassdoor y el panel lateral ofrece **Summarize this job & match to me** — lee el puesto y los requisitos y los compara con tu perfil guardado, señalando dónde encajas y dónde no — **Extract salary, requirements & benefits**, y **Draft a tailored application** que adapta tu experiencia a su redacción sin rellenar nunca un formulario. En la lista de ofertas de un portal o una página de búsqueda obtienes **Rank these listings for me**, y en una página de empresa o de reseñas obtienes **Research this company**. Todo es de solo lectura: WebBrain nunca aplica, envía, sigue ni envía mensajes en tu nombre.
---

## El mismo patrón, en la búsqueda de empleo

Una oferta es una página llena de requisitos que quieres contrastar contigo mismo, y un portal es una lista que quieres priorizar. La detección se basa en la URL en los principales portales de applicant tracking y en LinkedIn, y cada acción lee la pestaña abierta — los portales bloquean a los bots frente a una simple petición fetch, así que lo importante es que la lectura la haga la sesión del navegador.

## Una sola oferta

- **Summarize this job & match to me** expone el puesto, la empresa, la ubicación y el modo de trabajo, la seniority, y los requisitos imprescindibles y deseables, y luego los compara con tu perfil guardado y enumera las diferencias.
- **Extract salary, requirements & benefits** extrae el rango salarial y la moneda (o indica que no está especificado), las habilidades y la experiencia requeridas, la formación, los beneficios y las opciones sobre acciones, y cualquier paso de candidatura o plazo, citando la redacción de la propia oferta.
- **Draft a tailored application** redacta una breve carta de presentación y unos puntos de currículum que adaptan tu experiencia a sus requisitos usando las palabras clave de la oferta — solo como texto. No escribe en el formulario ni envía nada salvo que se lo pidas.

## Una lista, o una empresa

- En la lista de ofertas de un portal o una página de búsqueda, **Rank these listings for me** prioriza las ofertas visibles según su ajuste a tu perfil, el título, la ubicación/modo de trabajo y el salario, y marca duplicados y republicaciones de agencias.
- En una página de empresa de LinkedIn o en reseñas de Glassdoor, **Research this company** resume a qué se dedica, su tamaño y financiación, la cultura y el sentimiento de las reseñas con citas representativas, y qué conviene explorar en una entrevista.

Las páginas de perfil `/in/` de LinkedIn conservan la acción existente **Research this person**, así que las personas y los empleos no entran en conflicto.

## De solo lectura por diseño

Nada de esto aplica, envía, sigue ni manda mensajes. La candidatura es un borrador que puedes editar, porque un agente que envíe automáticamente una solicitud de empleo es una responsabilidad, no una función.

## Disponibilidad

Chrome y Firefox, en WebBrain 50.10.1 y posteriores. Esta es la porción de empleo de [issue #335](https://github.com/webbrain-one/webbrain/issues/335); las porciones científica, programador, estudiante, legal, médica, financiera y de patentes se lanzaron antes, y las de real-estate, noticias, viajes y soporte están previstas a continuación con el mismo patrón.

---
title: >
  WebBrain lee tus presentaciones: acciones sugeridas para SEC EDGAR y páginas de mercado
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  Abre un 10-K en SEC EDGAR o una página de cotización bursátil y el panel lateral de WebBrain ahora ofrece acciones financieras con un clic: resumir la presentación, extraer datos financieros clave y factores de riesgo, comparar con la presentación anterior mediante la API de datos de EDGAR, y resumir las finanzas de una empresa y qué está moviendo la acción.
excerpt: >
  Las píldoras de acciones sugeridas de WebBrain ahora cubren un vertical financiero. En presentaciones de EDGAR obtienes Summarize this filing, Key financials & risk factors, y Compare with prior filing; en páginas de cotización obtienes un resumen financiero de la empresa y un desglose de "what is moving it" — todo de solo lectura, con un aviso de que no es asesoramiento de inversión.
titleTag: >
  Acciones sugeridas para presentaciones de SEC y cotizaciones de mercado — Blog de WebBrain
ogTitle: >
  WebBrain lee tus presentaciones: acciones sugeridas de EDGAR y mercado
ogDescription: >
  Resúmenes de presentaciones con un clic, datos financieros clave y factores de riesgo, comparación con el período anterior mediante data.sec.gov, y resúmenes de empresa/cotización — de solo lectura, en Chrome y Firefox.
twitterTitle: >
  WebBrain ahora lee tus presentaciones de la SEC
twitterDescription: >
  Abre un 10-K o una página de cotización y obtén resúmenes de presentaciones con un clic, datos financieros y factores de riesgo, comparación con el año anterior y "what's moving it." Solo lectura. Chrome y Firefox.
keywords:
  - WebBrain
  - SEC EDGAR
  - 10-K
  - 10-Q
  - filing
  - risk factors
  - stock
  - quote
  - Yahoo Finance
  - Nasdaq
  - data.sec.gov
  - browser agent
  - Chrome extension
tags:
  - SEC EDGAR
  - finance
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **La quinta porción del [número #335](https://github.com/webbrain-one/webbrain/issues/335) es para finanzas.** Abre un 10-K, 10-Q o 8-K en SEC EDGAR y el panel lateral ofrece **Summarize this filing**, **Key financials & risk factors**, y — cuando la URL de la presentación incluye un CIK — **Compare with prior filing**, que extrae el historial de presentaciones de la empresa desde la API gratuita `data.sec.gov` de EDGAR y lee el documento del período anterior correspondiente. Abre una cotización bursátil en Yahoo Finance, Nasdaq, MarketWatch, Google Finance o una página de cotización de WSJ/Bloomberg/Reuters/FT y obtienes **Summarize this company's financials** y **Recent filings & what is moving it**. Todo es de solo lectura: WebBrain nunca opera, y cada resumen dice claramente que no es asesoramiento de inversión.
---

## El mismo patrón, en documentos que importan para el dinero

Las presentaciones y las páginas de cotización son densas, estructuradas y ya están abiertas en la pestaña — exactamente la forma para la que están diseñadas las acciones sugeridas. La detección tiene forma de URL: páginas de documentos y de navegación de EDGAR, y hosts de mercado/cotización. Las acciones nombran la herramienta de lectura exacta y, donde una API JSON gratuita es fiable, el endpoint exacto.

## Presentaciones de EDGAR

- **Summarize this filing** lee el documento (una presentación HTML mediante `read_page`, un PDF de presentación mediante la redirección `read_pdf`) y devuelve el presentador, el tipo de formulario y el período, los desarrollos empresariales y financieros materiales, las cifras clave, y los factores de riesgo y procedimientos legales — con referencias de sección.
- **Key financials & risk factors** enumera ingresos, beneficio neto, efectivo y deuda, resultados por segmento y orientación según lo declarado, luego resume los riesgos principales en términos llanos, con el período y las unidades en cada cifra.
- **Compare with prior filing** (solo cuando la URL de la presentación expone un CIK) llama a `data.sec.gov/submissions/CIK##########.json` para encontrar el mismo tipo de formulario del período anterior e informa los cambios interanuales y cualquier riesgo nuevo o eliminado.

## Páginas de cotización y mercado

- **Summarize this company's financials** lee la página de cotización y mapea el ticker a un CIK mediante `company_tickers.json` de EDGAR, luego extrae las presentaciones más recientes, e informa el negocio, la tendencia de ingresos y beneficios, las cifras de valoración en la página, y las presentaciones materiales más recientes.
- **Recent filings & what is moving it** lee el movimiento de precio y las noticias en la página y busca noticias recientes y presentaciones de la SEC, luego expone los catalizadores fechados e indica lo que no pudo confirmar.

Un *artículo* de noticias general en un host de noticias financieras deliberadamente no se trata como una página de cotización — solo las rutas de datos de mercado y cotización reciben esas acciones.

## De solo lectura, y honesto

Nada opera, coloca una orden, ni cambia una página. La API de datos de EDGAR requiere un User-Agent con un contacto, que los prompts establecen. Y cada resumen está etiquetado como **not investment advice**, con cifras vinculadas a la sección de la que provienen, para que puedas verificar antes de actuar.

## Disponibilidad

Chrome y Firefox, en WebBrain 50.9.0 y posterior. Esta es la porción financiera del [número #335](https://github.com/webbrain-one/webbrain/issues/335); las porciones científica, de programador, de estudiante y legal se lanzaron antes, y médica y patentes están planificadas a continuación con el mismo patrón.

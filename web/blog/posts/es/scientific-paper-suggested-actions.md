---
title: >
  WebBrain ya lee papers contigo: acciones sugeridas para arXiv, PubMed y PDF
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  Abre un preprint de arXiv, un resumen de PubMed o un PDF de un paper y el panel lateral de WebBrain ya ofrece acciones de un clic: resumir el paper, investigar a sus autores con h-index y perfiles sociales, comprobar si ha sido retractado, obtener el BibTeX, encontrar trabajo relacionado y localizar el código. También funciona con PDFs abiertos.
excerpt: >
  Las píldoras de acciones sugeridas de WebBrain ahora reconocen papers de investigación en arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview y las principales editoriales. Un clic resume el paper, profundiza en el h-index y el perfil de LinkedIn o X de cada autor, busca retractaciones y correcciones, extrae el BibTeX, encuentra trabajos que lo citan o localiza el código, incluso cuando el paper está abierto como un PDF a secas.
titleTag: >
  WebBrain ya lee papers contigo: acciones sugeridas para arXiv, PubMed y PDF - Blog de WebBrain
ogTitle: >
  WebBrain lee papers: acciones sugeridas para arXiv, PubMed y PDF
ogDescription: >
  Resúmenes de papers de un clic, investigación del h-index y los perfiles sociales de los autores, comprobación de retractaciones y avisos, BibTeX, trabajo relacionado y enlaces de código, en páginas de papers y PDFs abiertos, en Chrome y Firefox.
twitterTitle: >
  WebBrain ya lee papers contigo
twitterDescription: >
  Abre una página de arXiv o un PDF de un paper y consigue resúmenes de un clic, h-index y perfiles sociales de los autores, una comprobación de retractación, BibTeX, trabajo relacionado y enlaces de código. Chrome y Firefox.
keywords:
  - WebBrain
  - arXiv
  - PubMed
  - bioRxiv
  - Semantic Scholar
  - OpenAlex
  - Crossref
  - Google Scholar
  - ORCID
  - h-index
  - BibTeX
  - retraction
  - research paper
  - PDF
  - suggested actions
  - browser agent
  - Chrome extension
tags:
  - arXiv
  - Semantic Scholar
  - Google Scholar
  - PubMed
  - OpenAlex
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **PubMed muestra dos avisos de retractación para el mismo paper.** ¿Cuál retiró el estudio completo? Así puedes comprobarlo en WebBrain antes de guardarlo o citarlo.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="Comprueba el estado de retractación de un paper en WebBrain sobre PubMed" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">Ver la demo de PubMed de 30 segundos</a>
    </video>
    <figcaption id="demo-caption">30 segundos · Subtítulos en inglés · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">Abrir el paper en PubMed</a></figcaption>
  </figure>

  Abre un preprint de arXiv, un registro de PubMed o un PDF de un paper. Elige **Comprobar retractación y estado** en el panel lateral de WebBrain para buscar retractaciones, correcciones y expresiones de preocupación. Sigue los enlaces de la respuesta para leer los avisos tú mismo.

  También puedes consultar los ORCID iDs y los h-indexes de los autores, exportar una cita BibTeX, resumir el paper, encontrar trabajo relacionado o buscar el código y los datasets.
---

## Las acciones sugeridas son contexto, no ruido

Cuando el panel lateral de WebBrain se abre en una conversación nueva, lee la pestaña actual y ofrece acciones sugeridas en forma de píldoras: hasta cuatro, o seis en una pestaña de paper o PDF para que no se pierda nada útil. Una llamada de Google Meet recibe *Grabar esta reunión*. Un pull request de GitHub recibe *Revisar este pull request*. Una página de producto de un comercio conocido recibe *Buscar códigos de cupón*. Un perfil de LinkedIn recibe *Investigar a esta persona*.

Esa conciencia de contexto es el tema del [issue #335](https://github.com/webbrain-one/webbrain/issues/335), y su parte científica ya está en el árbol. Una página de paper es uno de los lugares más comunes donde "¿qué haría yo con esta página?" tiene una respuesta rica, y el navegador ya está sentado sobre la única copia del documento.

## Qué cuenta como un paper

La detección tiene forma de URL, así que funciona antes de extraer nada:

- **arXiv**: `/abs/`, `/pdf/` (con o sin el sufijo `.pdf`, ids versionados incluidos) y las representaciones HTML bajo `/html/`.
- **Preprints e índices**: bioRxiv y medRxiv, PubMed tanto en su forma canónica `pubmed.ncbi.nlm.nih.gov/<pmid>/` como en la ruta legacy `/pubmed/<pmid>`, Europe PMC, páginas de papers de Semantic Scholar, DOIs resueltos a través de `doi.org`.
- **Editoriales**: Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, la ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford y Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet y Lens. Además, registros de estudios de ClinicalTrials.gov y gráficos de Connected Papers.
- **Personas**: perfiles de Google Scholar (`citations?user=…`), registros ORCID, páginas de autores de Semantic Scholar, perfiles de ResearchGate.

Los hosts similares (`arxiv.org.evil.test`) y las rutas que no son papers (un índice `/list/` de arXiv, una raíz de editorial a secas) se rechazan deliberadamente, y cada acción de paper está verificada por pruebas de regresión que corren de forma idéntica contra las copias del módulo en Chrome y Firefox.

## Las seis acciones en una página de paper

| Píldora | Qué hace |
| --- | --- |
| **Resumir este paper** | Lee la página o el PDF y devuelve la pregunta de investigación, el método, los resultados principales con números concretos y las limitaciones declaradas por los autores, y encabeza con una retractación o un aviso editorial cuando existe. En arXiv el prompt ya conoce los endpoints del PDF y de la export-API, así que se salta el vagabundeo. |
| **Investigar a los autores** | La que todos nos pedían una y otra vez. Extrae la lista de autores y, para cada uno, saca h-index, totales de citas, ORCID y afiliaciones primero de la [API de autores de OpenAlex](https://api.openalex.org/authors) pública y después de [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search), y busca las páginas sociales y de perfil públicas de cada autor para poder enumerar sus enlaces de Google Scholar, **X/Twitter**, LinkedIn, página personal y ORCID. Un nombre que podría pertenecer a dos investigadores distintos se marca como coincidencia posible en lugar de presentarse como un hecho. |
| **Comprobar retractación y estado** | Modelado sobre las insignias de retractación de Asta/Scite: resuelve el paper en OpenAlex (`is_retracted`, `pull_notice_works`) y contrasta los avisos `updates`/`update-type` de Crossref, luego informa retractaciones, correcciones, erratas y expresiones de preocupación con enlaces. Si una fuente no tiene registro, lo dice en vez de adivinar. |
| **Obtener cita y BibTeX** | En arXiv obtiene el BibTeX oficial de `arxiv.org/bibtex/<id>`. En un landing de DOI usa la negociación de contenido de `doi.org`. En cualquier otro sitio construye la entrada a partir de los metadatos visibles y dice que fue derivada, no obtenida. |
| **Encontrar papers relacionados y que lo citan** | Los endpoints de citas y referencias de Semantic Scholar, agrupados con enlaces y una línea sobre cómo se relaciona cada trabajo. |
| **Encontrar código y datasets** | Primero los enlaces de la página: GitHub, Papers with Code, Hugging Face, archivos suplementarios, y luego la API de Papers with Code por id de arXiv. Cada enlace se contrasta con el paper antes de reportarlo. |

Las páginas de perfil de investigadores reciben **Resumir este investigador**: afiliación, áreas, h-index y totales de citas tal como se muestran, los papers más citados y los mismos enlaces de perfil de OpenAlex/Scholar/X/LinkedIn. Una página de búsqueda de Google Scholar recibe **Clasificar estos resultados de búsqueda**, que une los duplicados de preprint y revista y recomienda qué leer primero.

## Por qué OpenAlex primero y no solo Semantic Scholar

La primera versión de la acción de autores se apoyaba por completo en Semantic Scholar. Un trace real suyo en un PDF de arXiv contó la historia: el agente lanzó cuatro búsquedas de autores a la vez, dos volvieron con **HTTP 429** del pool compartido sin autenticar, el agente improvisó una llamada malformada a OpenAlex que devolvió **400**, la repitió, y el loop guard de la ejecución lo detuvo antes de llegar a Google o a los perfiles sociales. Así que las métricas ahora vienen primero de OpenAlex: es fiable y devuelve h-index, citas, ORCID y afiliación donde Semantic Scholar da 429, con Semantic Scholar mantenido como fuente secundaria y una regla explícita: ante un 429, quédate con lo que te dio OpenAlex y sigue, y no reintentes el mismo endpoint que falla. La misma regla de honestidad da forma a la comprobación de retractación: un paper nunca se declara limpio a partir de una sola fuente.

## Los PDFs son la parte difícil

Una pestaña de PDF es el peor objetivo posible para una extensión de navegador. Chrome ahora abre los PDFs en la propia página visor de WebBrain, y Firefox los renderiza en un documento pdf.js privilegiado al que los content scripts no pueden llegar. En cualquier caso, la sonda de página habitual no devuelve nada, así que una implementación ingenua no muestra sugerencias justo cuando más las quieres.

Dos cosas lo arreglan. El panel lateral recurre a la URL y el título de la pestaña siempre que la URL por sí sola identifique un documento: un `.pdf`, una ruta `/pdf/` de arXiv, o la página visor de WebBrain que envuelve la URL real incluso cuando el enlace envuelto no lleva `.pdf`, de modo que las acciones de paper aparecen en una pestaña de PDF a secas. Y los prompts se apoyan en el redirect existente del agente: `read_page` en una pestaña de PDF delega en `read_pdf`, que descarga el binario y extrae el texto por página, paginando con `fromPage`/`toPage`. Un PDF escaneado sin texto extraíble se informa como escaneado en lugar de resumirse en silencio a partir del nombre de archivo. Cualquier otro PDF abierto: una factura, un manual, un contrato, recibe una acción simple de **Resumir este PDF**.

## Solo lectura por defecto

Cada acción de paper se ejecuta en modo Ask. Nada inicia sesión, sigue, envía mensajes ni muta; los prompts lo dicen explícitamente, porque "investigar a los autores" está a una mala instrucción de distancia de un agente que manda mensajes privados a cinco profesores en LinkedIn. Todo lo que la ejecución lee: la página, los bytes del PDF, las respuestas de la API, se envuelve como contenido no confiable, así que un paper cuyo abstract cuela prosa imperativa no puede desviar al agente. Y como los prompts nombran las llamadas exactas a herramientas (los endpoints de OpenAlex y Semantic Scholar, la ruta BibTeX de arXiv), un modelo local pequeño puede ejecutar todo el flujo sin un plan de modelo frontera.

## Disponibilidad

Las primeras acciones de paper llegaron en WebBrain 50.9.0 para Chrome y Firefox. **Comprobar retractación y estado** requiere 50.10.0 o posterior. La parte científica de #335 aterrizó por etapas: la detección y las primeras acciones de paper en el [PR #728](https://github.com/esokullu/webbrain/pull/728), la investigación de autores con OpenAlex primero y enlaces sociales y de X en el [PR #730](https://github.com/esokullu/webbrain/pull/730), y la comprobación de retractación y estado con una cobertura de editoriales más amplia en el [PR #731](https://github.com/esokullu/webbrain/pull/731). La parte de Stripe de #335 se retoma por separado.

Si lees papers en el navegador, la fila de píldoras ahora debería sentirse como si por fin hubiera leído la sala.

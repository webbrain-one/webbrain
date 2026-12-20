---
title: Novedades de 53.0.0
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: Descubre seis cambios en WebBrain 53.0.0 para Chrome y Firefox, desde comprobar una cita en una página hasta anotar capturas de pantalla y reutilizar prompts.
excerpt: Compara las pantallas antiguas y nuevas de acciones de página, traducción, navegación por PDF, anotación de capturas, prompts guardados y descargas de vídeo.
keywords:
  - WebBrain 53.0.0
  - page actions
  - saved prompts
  - screenshot markup
  - PDF navigation
  - translation
tags:
  - release
html: true
layout: gallery
lede: Explora seis cambios en WebBrain para Chrome y Firefox. Selecciona una captura para ver ambas versiones lado a lado.
---

<section id="extension" class="grid" aria-label="Cambios en la extensión">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">Acciones de página</h2>
      <p class="origin">Panel lateral · Junto a Historial</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="Barra de herramientas del chat con Historial y Nuevo chat" loading="lazy">
      <figcaption>Las sugerencias de la página desaparecían en cuanto empezaba una conversación.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="Menú de acciones de página abierto sobre un chat">
      <figcaption><h3>Abrir el menú</h3><p>Haz clic en el icono de página junto a Historial para volver a las herramientas de esta página sin salir del chat.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="Mostrar en la página bajo una respuesta citada" loading="lazy">
      <figcaption><h3>Encontrar una cita</h3><p>Elige Mostrar en la página bajo una respuesta para localizar la redacción exacta en el documento original.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="Una frase coincidente y el botón Comprobar estas afirmaciones" loading="lazy">
      <figcaption><h3>Comprobar una afirmación</h3><p>Selecciona un pasaje coincidente para leerlo en contexto. Usa Comprobar estas afirmaciones para preguntar por las evidencias detrás de una respuesta.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="Dos pasajes guardados seleccionados para comparar" loading="lazy">
      <figcaption><h3>Comparar pasajes</h3><p>Guarda un pasaje de cada sitio. En Selecciones guardadas, elige de dos a seis y pregunta en qué se diferencian. A la comparación solo van los fragmentos elegidos y los datos de su fuente.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="Primera parada de una visita guiada por una página" loading="lazy">
      <figcaption><h3>Leer por secciones</h3><p>Elige Recórreme esta página para moverte entre encabezados o páginas de PDF. Pausa en cualquier sección para preguntar sobre ella.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="Vista previa con la dirección de destino y el texto cercano" loading="lazy">
      <figcaption><h3>Vista previa de un enlace</h3><p>Comprueba adónde lleva un enlace y lee el texto de alrededor antes de decidir si lo sigues.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="Área seleccionada de un gráfico de tráfico lista para revisar" loading="lazy">
      <figcaption><h3>Explicar una zona</h3><p>Dibuja un recuadro alrededor de un gráfico o diagrama. Revisa el recorte en tu borrador antes de enviarlo a un modelo capaz de procesar imágenes.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="Menú de selección anterior sin Copiar y guardar" loading="lazy">
      <figcaption>El menú de selección ofrecía preguntas y reescrituras. Guardar una cita con su fuente requería un paso aparte.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="Menú Copiar y guardar para un pasaje seleccionado" loading="lazy">
      <figcaption><h3>Copiar con fuente</h3><p>Selecciona texto y abre Más → Copiar y guardar. Conserva la cita con su fuente, copia en Markdown o guárdala en este dispositivo.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">Traducción y escritura</h2>
      <p class="origin">Selecciona texto · Traducir o Corregir</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="Tarjeta de traducción anterior con un solo resultado" loading="lazy">
      <figcaption>La tarjeta mostraba una traducción y un campo para preguntas de seguimiento.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="Dos traducciones al inglés con notas de uso">
      <figcaption><h3>Alternativas</h3><p>¿Encaja mejor “atmosphere” o “mood”? Elige Alternativas para ver distintas traducciones y cuándo usar cada una.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="Traducción estándar con un menú de Estilo" loading="lazy">
      <figcaption><h3>Traducción estándar</h3><p>Elige un idioma y un estilo y copia el resultado. Vuelve a un estilo que ya probaste en esta tarjeta para ver de nuevo su respuesta.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="Vista de diccionario con definición y frase de ejemplo" loading="lazy">
      <figcaption><h3>Diccionario</h3><p>Para una palabra o frase de hasta 120 caracteres, elige Diccionario y pide a tu modelo una definición y un ejemplo.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="Tarjeta de corrección original con una sola reescritura" loading="lazy">
      <figcaption>Corregir sugería una corrección sin opción de estilos de escritura.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="Reescritura más corta de una frase sobre parques" loading="lazy">
      <figcaption><h3>Revisar un borrador</h3><p>Haz una frase más clara, más corta, más formal o más cercana. En los campos de texto compatibles, tu borrador original permanece en su sitio mientras revisas la sugerencia.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="Vista previa inicial">
    <div class="row">
      <h2 id="sources-title">Fuentes y PDF</h2>
      <p class="origin">Enlaces guardados · Referencias · Visor de PDF</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="Vista previa anterior de la lista de enlaces sin casillas" loading="lazy">
      <figcaption>La vista previa inicial permitía buscar enlaces y consultar un destino cada vez.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="Tres enlaces públicos seleccionados en una lista">
      <figcaption><h3>Guardar varios enlaces</h3><p>Selecciona varios enlaces a la vez en Vista previa de un enlace. Conserva hasta 100 enlaces públicos en este dispositivo y copia tu lista de lectura en Markdown.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="Vista previa anterior con una selección guardada" loading="lazy">
      <figcaption>Los pasajes guardados incluían un enlace de fuente. No había forma de copiar las referencias juntas.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="Formatos de referencia y opciones de cita en el texto" loading="lazy">
      <figcaption><h3>Citar un pasaje</h3><p>Copia las referencias en APA, MLA, BibTeX o Markdown. También puedes redactar una cita en el texto. Comprueba nombres, fechas y números de página antes de citar.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="Una figura en el visor de PDF anterior" loading="lazy">
      <figcaption>Tras seguir una referencia, tenías que volver por tu cuenta a la página que leías.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="Volver a la página 1 bajo una figura de la página 3" loading="lazy">
      <figcaption><h3>Volver a tu página</h3><p>Sigue una figura o una cita y elige Volver a la página. En PDF de texto de hasta 100 páginas, WebBrain también puede encontrar referencias numeradas únicas y etiquetas en inglés de figuras o tablas.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">Anotación de capturas</h2>
      <p class="origin">Vista previa de captura · Anotar</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="Botón Guardar como bajo una captura" loading="lazy">
      <figcaption>Podías guardar el PNG original y abrirlo en otra app para anotarlo.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="Un total resaltado, una flecha y una dirección tapada en un gráfico">
      <figcaption><h3>Anotar una copia</h3><p>Señala un pico, resalta un número o tapa un detalle. Guardar copia en PNG exporta tus ediciones. El original y cualquier imagen ya adjunta al chat siguen intactos.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="Anotar junto a Guardar como en la vista previa" loading="lazy">
      <figcaption><h3>Abrir el editor</h3><p>Ejecuta /screenshot y elige Anotar, junto a Guardar como. Puedes dibujar con las flechas del teclado y deshacer con Ctrl+Z o Cmd+Z.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">Prompts guardados</h2>
      <p class="origin">Cuadro de mensajes · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="Sugerencias de comandos anteriores para /pr" loading="lazy">
      <figcaption>Escribir /pr ofrecía comandos existentes como progress y print. Un prompt recurrente había que pegarlo uno mismo.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="Prompts guardados para un informe semanal y notas de reunión">
      <figcaption><h3>Biblioteca de prompts</h3><p>Guarda hasta 50 prompts en este dispositivo. Busca por nombre o por una frase del prompt e inserta uno en tu borrador.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="Sugerencias de comandos que incluyen /prompts" loading="lazy">
      <figcaption><h3>Encontrar un prompt</h3><p>Escribe /prompts para abrir la biblioteca o añade un término de búsqueda, como /prompts weekly, para acotar los resultados.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="Edición de las instrucciones de un informe semanal de tráfico" loading="lazy">
      <figcaption><h3>Editar instrucciones</h3><p>Dale un nombre al prompt y guarda las instrucciones que quieras reutilizar. Después podrás editarlo o eliminarlo.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="Prompt de informe semanal en el cuadro de mensajes" loading="lazy">
      <figcaption><h3>Revisar antes de enviar</h3><p>Elige Insertar para poner el texto en el cuadro de mensajes. Ajusta las fechas o añade una pregunta sobre la página actual y envíalo tú mismo.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">Descargas de vídeo</h2>
      <p class="origin">Páginas de vídeo públicas · Opciones de descarga</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="Sugerencia de descarga sin menú" loading="lazy">
      <figcaption>La sugerencia de descarga ofrecía el archivo predeterminado con un clic.</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="Opciones de descarga de un vídeo público">
      <figcaption><h3>Calidad y audio</h3><p>Elige un máximo de 360p o 720p, o pide solo el audio. Prueba el menú en esta vista previa. No iniciará ninguna descarga.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="Flecha junto a la sugerencia de descarga habitual" loading="lazy">
      <figcaption><h3>Mantener el predeterminado</h3><p>El botón principal sigue pidiendo el archivo predeterminado. En publicaciones públicas compatibles, la flecha aparece cuando el servicio de descarga integrado está disponible.</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">Un cambio en el uso compartido</h2>
  <p>Ayudar a mejorar WebBrain está desactivado de forma predeterminada. Puedes activarlo durante la configuración o en Configuración → Avanzado. Si lo activas, las capturas aptas se guardan sin enmascarar. WebBrain omite las capturas cuando detecta campos sensibles o conversaciones privadas. <a href="/privacy">Lee la política de privacidad</a>.</p>
  <p class="origin">Estas capturas de Chrome usan datos de ejemplo y respuestas de ejemplo del modelo. Las pantallas anteriores de Fuentes y PDF proceden de una vista previa de desarrollo. El menú de vídeo es interactivo aquí, pero no descargará ningún archivo.</p>
</section>

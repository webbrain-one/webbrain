---
title: >
  WebBrain for Websites: ya está disponible el plugin de WordPress
slug: webbrain-wordpress-plugin
sortOrder: -570
date: 2026-12-23
readTime: 3 min read
description: >
  WebBrain for Websites lleva el asistente de IA a tu sitio de WordPress. Consulta las notas del lanzamiento y las instrucciones de instalación, incluidos los controles de consentimiento del visitante.
excerpt: >
  El asistente de IA para tu sitio de WordPress ya está aquí. Consulta cómo instalar el ZIP actualizado del plugin y configurar la puerta opcional de consentimiento del visitante.
titleTag: >
  WebBrain for Websites: ya está disponible el plugin de WordPress - Blog de WebBrain
ogTitle: >
  WebBrain for Websites: ya está disponible el plugin de WordPress
ogDescription: >
  WebBrain for Websites añade un asistente de IA en tu sitio de WordPress. Consulta el lanzamiento y las instrucciones de instalación.
twitterTitle: >
  WebBrain for Websites: ya está disponible el plugin de WordPress
twitterDescription: >
  El asistente de IA para tu sitio de WordPress ya está aquí. Consulta las instrucciones actualizadas de instalación del plugin.
keywords:
  - WebBrain for Websites
  - WordPress plugin
  - AI assistant
  - embed.js
  - visitor consent
  - WordPress
tags:
  - release
  - wordpress
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain for Websites — el asistente de IA que funciona en tu propio sitio web — ya está disponible como plugin de WordPress.** El plugin original se lanzó el 23 de diciembre. Consulta las instrucciones actualizadas de instalación manual más abajo mientras la ficha en WordPress.org sigue en revisión.
---

Primero, una aclaración sobre qué es esto. **No** es la extensión de navegador. WebBrain for Websites es el producto que coloca un asistente de IA en *tu* sitio: tus visitantes le preguntan sobre tus páginas y responde a partir de tu contenido. El plugin de WordPress es la forma más sencilla de añadirlo a un sitio WordPress.

## Instalar el plugin actualizado (el ZIP)

La ficha del plugin se envió al directorio de WordPress.org el 23 de diciembre. Mientras está en revisión, usa el ZIP actualizado en cuanto se publique. Para disponer de la puerta de consentimiento del visitante corregida, espera a la versión **1.0.1 o posterior** en lugar de instalar el paquete original 1.0.0:

1. Busca la versión específica de WordPress en la [página de lanzamientos](https://github.com/webbrain-one/webbrain/releases). Descarga `webbrain-ai-assistant-for-websites-1.0.1.zip` (o una versión posterior del plugin de WordPress) cuando esté disponible y verifícalo contra el archivo `SHA256SUMS` de ese lanzamiento. Si la versión corregida aún no figura en la lista, espera a su publicación.
2. En el panel de administración de WordPress, ve a **Plugins → Añadir nuevo plugin → Subir plugin**, sube el ZIP y actívalo.
3. Abre **Ajustes → WebBrain**, crea tu sitio en [sites.webbrain.one](https://sites.webbrain.one/dashboard), pega tu Site ID, revisa el aviso sobre el procesamiento alojado, marca la casilla de consentimiento y actívalo.

Para una primera configuración, el modo **Solo preguntar** es el punto de partida recomendado: el asistente responde preguntas sobre tus páginas sin ejecutar ninguna acción.

## Qué hace el plugin

- **Solo mediante consentimiento explícito.** No se realiza ninguna petición externa antes de que configures el plugin y des tu consentimiento en el administrador. Tu sitio permanece en silencio hasta que indiques lo contrario.
- **Cargador oficial.** Carga `https://sites.webbrain.one/embed.js` a través de las APIs de scripts de WordPress (`data-site-id`, `defer`) — sin etiquetas de script de terceros coladas a tus espaldas.
- **Segmentación de páginas.** Muestra el asistente en todas las páginas públicas, solo en entradas o en páginas seleccionadas. Omite por defecto `wp-admin`, acceso, vistas previas, contenido privado o protegido con contraseña y páginas de pago y cuenta de WooCommerce.
- **Botón Ask y shortcode.** Un bloque de Gutenberg opcional **WebBrain Ask Button** y un shortcode `[webbrain_ask]` te permiten colocar el asistente exactamente donde quieras. Ninguno dispara una petición de IA al cargar la página.
- **Puerta de consentimiento.** Con la puerta opcional de consentimiento del visitante activada en 1.0.1 o posterior, la puerta local espera una elección explícita del visitante o un consentimiento afirmativo de la WordPress Consent API en modo opt-in antes de cargar la inserción. Un permiso por defecto no constituye consentimiento. Purga las cachés de página y scripts tras actualizar; la revocación detiene el asistente en la siguiente carga de página.
- **Compatible con Multisite.** Aislamiento de ajustes por sitio para WordPress Multisite y eliminación limpia de los ajustes del plugin al desinstalarlo.

## Las salvedades honestas

- La ficha de WordPress.org se envió el 23 de diciembre y su aprobación es independiente del lanzamiento en GitHub. Usa el ZIP actualizado solo cuando esté disponible (los pasos anteriores).
- El asistente usa **procesamiento alojado**: las preguntas de tus visitantes son procesadas por el servicio de WebBrain. Precisamente por eso la configuración te exige revisar una declaración informativa y otorgar consentimiento explícito antes de activar nada.
- La versión 1.0.0 fue el lanzamiento original; la 1.0.1 incluye la puerta opcional corregida de consentimiento del visitante. Si instalaste la 1.0.0, actualiza cuando el nuevo ZIP esté disponible. Si algo falla, por favor [abre un issue](https://github.com/webbrain-one/webbrain/issues).

## Enlaces

- Código fuente: [integrations/wordpress-plugin](https://github.com/webbrain-one/webbrain/tree/main/integrations/wordpress-plugin)
- Documentación: [webbrain.one/docs/websites](https://www.webbrain.one/docs/websites/)
- [Política de privacidad](https://www.webbrain.one/privacy) · [Términos del servicio](https://www.webbrain.one/terms)

## En resumen

WebBrain for Websites lleva el asistente de IA a los sitios WordPress, con consentimiento explícito del administrador, puerta opcional de consentimiento del visitante y aislamiento de ajustes en Multisite. Revisa la página de lanzamientos para descargar el ZIP corregido de WordPress (1.0.1 o posterior) antes de instalar o actualizar.

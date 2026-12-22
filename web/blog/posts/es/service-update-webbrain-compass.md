---
title: >
  Actualización del servicio: WebBrain Compass restaurado tras incidencias upstream en Novita
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  Breve actualización de estado sobre las interrupciones temporales de WebBrain Compass causadas por un problema de infraestructura en Novita, ya resuelto.
excerpt: >
  Los errores intermitentes que afectaban a WebBrain Compass se han resuelto tras un problema de infraestructura upstream con Novita. El servicio ha vuelto a la normalidad.
titleTag: >
  Actualización del servicio: WebBrain Compass restaurado - Blog de WebBrain
ogTitle: >
  Actualización del servicio: WebBrain Compass restaurado
ogDescription: >
  WebBrain Compass vuelve a funcionar con normalidad tras unos problemas temporales con nuestro proveedor de infraestructura, Novita.
twitterTitle: >
  Actualización del servicio: WebBrain Compass restaurado
twitterDescription: >
  Se han resuelto los problemas temporales de conexión de WebBrain Compass debidos a errores upstream de Novita.
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  Si en los últimos días te has encontrado con errores de conexión o tiempos de espera en WebBrain Compass, no has sido el único. Un problema upstream con Novita, nuestro proveedor de infraestructura para inferencia alojada, causó incidencias intermitentes en el tráfico de Compass. El problema de fondo ha sido identificado y resuelto, y Compass ha vuelto a su funcionamiento normal y estable.
---

## Qué pasó

WebBrain Compass es nuestro servicio de enrutamiento alojado, diseñado para que los usuarios prueben y ejecuten WebBrain sin necesidad de hardware GPU local ni claves de API propias. La inferencia que respalda este servicio se aloja en la infraestructura de Novita.

A principios de esta semana, Novita sufrió un error de plataforma upstream que provocó cortes intermitentes de conexión, tiempos de respuesta degradados y inferencias fallidas en las solicitudes enrutadas a través de Compass. No fue un apagón total, pero varias sesiones fallaron a mitad de turno o no pudieron conectarse al worker remoto.

## Estado actual

Novita resolvió la incidencia y nuestra telemetría confirma que las tasas de éxito de solicitudes, los recuentos de errores y las latencias de respuesta han vuelto a los niveles habituales. Todos los endpoints de WebBrain Compass están sanos.

Si usas tu propia clave de API (a través de OpenRouter, Anthropic, OpenAI, etc.) o ejecutas WebBrain completamente con un modelo local mediante Ollama, LM Studio o vLLM, tu configuración funciona localmente o se conecta directamente al proveedor que elijas, por lo que nunca te viste afectado por esta incidencia.

Gracias por tu paciencia mientras se resolvía. Si notas algún problema persistente, avísanos en [GitHub](https://github.com/webbrain-one/webbrain/issues) o escríbenos en Discord.

Etiquetas: #WebBrain #Compass #Novita #ServiceUpdate #Status

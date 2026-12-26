---
title: Presentamos openfal para la generación local de imágenes y vídeo
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  openfal ofrece modelos de imagen y vídeo en hardware local a través de una API de estilo fal, con cola de solicitudes, SDK de Python y un Studio en el navegador.
excerpt: >
  Un servidor de inferencia local para Qwen-Image-2.1, Wan 2.2 y MiniMax H3, con una API y una cola que las aplicaciones pueden usar.
keywords:
  - openfal
  - WebBrain
  - local inference
  - image generation
  - video generation
  - self-hosting
  - RTX 5090
tags:
  - openfal
  - image generation
  - video generation
---

**openfal** ofrece a las aplicaciones una API local para generar imágenes y vídeo. El proyecto surgió de las solicitudes de explicaciones en vídeo en WebBrain. Atender esas solicitudes sin conexión exigía una forma de ejecutar la generación de medios en la misma máquina que el agente del navegador.

## Del prompt al archivo

Las aplicaciones pueden enviar trabajos mediante una API HTTP de estilo fal o el SDK de Python. El servidor devuelve un ID de solicitud para cada trabajo en cola. Los clientes pueden consultar el estado o suscribirse a eventos enviados por el servidor, y luego obtener la imagen o el vídeo terminados. El Studio basado en el navegador permite a los desarrolladores probar los mismos flujos de forma interactiva.

La API abarca la generación y edición de imágenes con Qwen-Image-2.1, la generación de vídeo con Wan 2.2 y flujos seleccionados de imagen y vídeo con MiniMax H3. El servidor escucha en localhost de forma predeterminada. Con los archivos de modelo y las entradas necesarios en disco, la generación puede ejecutarse sin conexión.

## Cómo usa openfal la memoria

Inspirado en parte en el enfoque de Strata ante los límites del hardware, openfal puede mover bloques del modelo entre la RAM del sistema y el dispositivo de cómputo durante la inferencia. Esto permite que una cantidad menor de pesos del modelo ocupe la VRAM a la vez. Los requisitos de memoria varían según el modelo y la configuración.

## Qué midieron las pruebas con la RTX 5090

En las pruebas publicadas con una sola RTX 5090, openfal promedió **3.98 segundos** por solicitud en caliente de Qwen-Image-2.1 Turbo a 1344 × 768 y ocho pasos. La comparativa mide la latencia y la VRAM máxima en cuatro cargas de trabajo frente a ComfyUI y vLLM-Omni. El motor más rápido varió según la carga de trabajo. El informe registra diferencias en la configuración de los motores y en la duración de los vídeos generados. [Informe de la comparativa con la RTX 5090](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## Ejecutar openfal

- [Código fuente y guía de configuración](https://github.com/webbrain-one/openfal)
- [Sitio web del proyecto y guía rápida](https://openfal.org/)

openfal es un proyecto independiente. El código del servidor está bajo licencia MIT y los pesos de los modelos conservan sus licencias originales.

Al compartir una ejecución en una GPU más pequeña, incluye el modelo de GPU, la VRAM disponible, el checkpoint y los ajustes de generación.

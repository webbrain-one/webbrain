---
title: >
  Podar Gemma 4 26B-A4B para ejecutarlo en GPUs pequeñas
slug: gemma4-turkish-pruning
sortOrder: 30
date: 2026-05-19
readTime: 4 min read
description: >
  Una ejecución práctica de poda de expertos de Gemma 4 26B-A4B: elimina los expertos de baja activación para cargas turco+inglés y recupera la calidad con una breve cura LoRA.
excerpt: >
  Hooks de router + telemetría de activación de expertos + eliminación quirúrgica de la cola larga + breve cura LoRA. Ejecución inicial: 128→101 expertos/capa, 26B→21B parámetros, ~11 GB en GGUF de 4 bits, con fluidez sólida en turco y buen rendimiento en código.
cardTitle: >
  Poda de Gemma 4 26B-A4B para GPUs pequeñas: turco primero, cirugía MoE agnóstica del idioma
titleTag: >
  Poda de Gemma 4 26B-A4B para GPUs pequeñas: turco primero, agnóstico del idioma - Blog de WebBrain
ogTitle: >
  Poda de Gemma 4 26B-A4B para GPUs pequeñas
ogDescription: >
  128→101 expertos/capa, 26B→21B parámetros, ~11 GB GGUF de 4 bits. Hooks de router + eliminación de expertos de cola larga + breve cura LoRA.
twitterTitle: >
  Poda de Gemma 4 26B-A4B para GPUs pequeñas
twitterDescription: >
  PoC con turco primero, método agnóstico del idioma: telemetría de router, poda quirúrgica de expertos, recuperación breve con LoRA.
keywords:
  - Gemma 4
  - MoE pruning
  - expert pruning
  - Turkish LLM
  - GGUF
  - IQ4_XS
  - LoRA
  - small GPU
  - WebBrain
tags:
  - Gemma 4
  - MoE pruning
  - Turkish LLM
  - GGUF
html: true
lede: >
  Estoy podando el Gemma 4 26B-A4B de Google para un despliegue en turco + inglés. La prueba de concepto es turco primero, pero el método es agnóstico del idioma: medir qué expertos se usan realmente, eliminar la cola larga y luego aplicar una breve cura LoRA para recuperarse de los recortes.
---

## Por qué esto funciona en los modelos MoE

Los modelos MoE desarrollan una especialización implícita. En la práctica, los expertos de Gemma 4 se separan en silencio entre escrituras y patrones: caracteres CJK, cirílico, devanagari, escritura árabe, hangul y más. Para cargas de turco + inglés, un subconjunto significativo de expertos apenas se activa.

## Método

- Conecta hooks a los routers y recoge estadísticas de activación por experto sobre datos de turco + código + matemáticas + web.
- Poda de forma quirúrgica los expertos de cola larga de baja utilidad a nivel de capa.
- Ejecuta una breve cura LoRA con datos de instrucciones en turco para que el modelo se adapte al conjunto reducido de expertos.

## Primeros resultados

<div class="callout">
<ul>
        <li><strong>128 → 101</strong> expertos por capa</li>
        <li><strong>26B → 21B</strong> parámetros (~<strong>21%</strong> menos)</li>
        <li>Tamaño GGUF de 4 bits: ~<strong>11 GB</strong></li>
        <li>Cabe en GPUs de <strong>24 GB</strong>; posible en <strong>12 GB</strong> con <strong>IQ4_XS</strong></li>
        <li>La fluidez en turco + código + conocimiento general se mantienen sólidos en pruebas prácticas</li>
      </ul>
</div>

## ¿Por qué podar y curar en lugar de reentrenar o un simple fine-tuning?

**El preentrenamiento desde cero** tarda meses y grandes presupuestos, y desperdicia el valor del preentrenamiento de Gemma. **Solo fine-tuning** conserva el modelo completo y pesado. **Podar + curar** preserva la base valiosa y elimina lo que este despliegue no usa.

## Por qué esto importa a continuación

Incluso si la VRAM se abarata, seguiremos queriendo modelos pequeños especializados funcionando en paralelo (planificador, visión, programador). Podar es la herramienta operativa adecuada: partir de una base sólida y conservar solo lo que sirve al trabajo.

Enlace al modelo: [huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf](https://huggingface.co/esokullu/gemma4-tr-26b-a4b-pruned-gguf)

Etiquetas: #LLM #MoE #Pruning

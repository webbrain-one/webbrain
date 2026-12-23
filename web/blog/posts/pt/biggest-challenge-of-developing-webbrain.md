---
title: >
  O maior desafio de desenvolver o WebBrain
slug: biggest-challenge-of-developing-webbrain
sortOrder: -410
date: 2026-10-19
readTime: 2 min read
description: >
  Diversidade de modelos e sites em constante mudança: por que construir um agente de navegador que funciona com todos os LLMs, grandes ou pequenos, em vários navegadores é o problema mais difícil do WebBrain.
excerpt: >
  Somos frequentemente questionados sobre nosso problema mais difícil. A resposta é dupla: suportar todos os modelos — inclusive os minúsculos — e lidar com sites que nunca param de mudar.
titleTag: >
  O maior desafio de desenvolver o WebBrain - Blog do WebBrain
ogTitle: >
  O maior desafio de desenvolver o WebBrain
ogDescription: >
  Diferente do Claude for Chrome, o WebBrain precisa funcionar com todos os modelos — grandes, pequenos e minúsculos — em vários navegadores, em sites que não param de evoluir. Esse é o desafio.
twitterTitle: >
  O maior desafio de desenvolver o WebBrain
twitterDescription: >
  Suportar todos os modelos, inclusive os minúsculos, em vários navegadores — em sites que mudam a cada poucas semanas — é o nosso problema mais difícil.
keywords:
  - WebBrain
  - browser agent
  - model diversity
  - tiny models
  - LLM quirks
  - cross-browser
  - web automation
  - challenge
tags:
  - model diversity
  - tiny models
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Uma pergunta que ouvimos com frequência: qual é o maior desafio de desenvolver o WebBrain?** A resposta tem duas partes, e elas se reforçam mutuamente.
---

A primeira parte é a diversidade de modelos. Diferente do Claude for Chrome, que é ajustado para um modelo e um navegador, o WebBrain precisa garantir que funcione com todos os modelos — grandes e pequenos, incluindo os minúsculos. Isso já é um desafio em si. Cada LLM tem suas próprias particularidades: alguns raciocinam demais, alguns pulam etapas, alguns alucinam seletores CSS que parecem plausíveis mas não existem. Então tentamos fazer com que funcione com todos, em vários navegadores.

A segunda parte é que os sites evoluem continuamente. Você não pode simplesmente escrever uma regra de exceção para um site e esperar que ela dure meses. Se tiver sorte, funciona por algumas semanas até que um redesign, uma classe renomeada ou um novo diálogo de consentimento quebrem tudo. Qualquer agente com código fixo para a web de hoje já está envelhecendo.

Esse é o desafio: cada modelo que você adiciona multiplica as particularidades, e cada semana de funcionamento corrói as premissas. É um alvo móvel em ambos os eixos.

Mas nós adoramos isso. E vamos continuar.

Tags: #WebBrain #BrowserAgent #TinyModels #LLMQuirks #CrossBrowser #WebAutomation

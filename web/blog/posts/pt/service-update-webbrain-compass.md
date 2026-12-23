---
title: >
  Atualização de serviço: WebBrain Compass restaurado após instabilidades upstream da Novita
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  Uma breve atualização de status sobre interrupções temporárias do WebBrain Compass causadas por um problema de infraestrutura na Novita, agora resolvido.
excerpt: >
  Erros intermitentes que afetavam o WebBrain Compass foram resolvidos após um problema de infraestrutura upstream com a Novita. O serviço voltou ao normal.
titleTag: >
  Atualização de Serviço: WebBrain Compass Restaurado - Blog do WebBrain
ogTitle: >
  Atualização de serviço: WebBrain Compass restaurado
ogDescription: >
  O WebBrain Compass está totalmente operacional novamente após instabilidades temporárias com nosso provedor de infraestrutura, a Novita.
twitterTitle: >
  Atualização de serviço: WebBrain Compass restaurado
twitterDescription: >
  Os problemas temporários de conexão do WebBrain Compass causados por erros upstream da Novita foram resolvidos.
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
  Se você encontrou erros de conexão ou timeouts com o WebBrain Compass nos últimos dias, não estava sozinho. Um problema upstream com a Novita, nosso provedor de infraestrutura para inferência hospedada, causou instabilidades intermitentes no tráfego do Compass. O problema subjacente foi identificado e solucionado, e o Compass voltou à operação normal e estável.
---

## O que aconteceu

O WebBrain Compass é o nosso serviço de roteamento hospedado, projetado para permitir que usuários testem e executem o WebBrain out of the box, sem precisar de hardware de GPU local nem de suas próprias chaves de API. A inferência que dá suporte a este serviço é hospedada na infraestrutura da Novita.

No início desta semana, a Novita sofreu um erro de plataforma upstream que levou a quedas esporádicas de conexão, tempos de resposta degradados e inferências malsucedidas para requisições roteadas pelo Compass. Embora não tenha sido um apagão total, isso significou que várias sessões falharam no meio de um turno ou não conseguiram se conectar ao worker remoto.

## Status atual

A Novita resolveu o incidente, e a nossa telemetria confirma que as taxas de sucesso de requisições, as contagens de erros e as latências de resposta voltaram ao baseline. Todos os endpoints do WebBrain Compass estão saudáveis.

Se você usa a sua própria chave de API (via OpenRouter, Anthropic, OpenAI etc.) ou executa o WebBrain inteiramente com um modelo local por meio do Ollama, LM Studio ou vLLM, a sua configuração roda localmente ou se conecta diretamente ao provedor escolhido, portanto você nunca foi impactado por este incidente.

Obrigado pela paciência enquanto isso era resolvido. Se você notar qualquer problema residual, avise-nos no [GitHub](https://github.com/webbrain-one/webbrain/issues) ou fale conosco no Discord.

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status

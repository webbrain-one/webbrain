---
title: >
  DeepSeek V4 Flash agora tem suporte a visão
slug: deepseek-v4-flash-vision-support
sortOrder: -150
date: 2026-08-04
readTime: 2 min read
description: >
  O lançamento NVFP4 do DeepSeek V4 Flash Vision da WebBrain adiciona compreensão de capturas de tela e de interfaces a um modelo que antes era somente texto.
excerpt: >
  O DeepSeek V4 Flash agora pode inspecionar capturas de tela, interfaces, layouts e outro contexto visual do navegador—mantendo o forte perfil de custo-desempenho que observamos em nossos testes internos.
titleTag: >
  DeepSeek V4 Flash agora tem suporte a visão - Blog do WebBrain
ogTitle: >
  DeepSeek V4 Flash agora tem suporte a visão
ogDescription: >
  O novo lançamento DeepSeek V4 Flash Vision NVFP4 da WebBrain dá ao modelo aberto e eficiente o contexto visual de que os agentes de navegador precisam.
twitterTitle: >
  DeepSeek V4 Flash agora tem suporte a visão
twitterDescription: >
  Capturas de tela, interfaces, layouts e contexto visual do navegador agora são suportados no lançamento DeepSeek V4 Flash Vision NVFP4 da WebBrain.
keywords:
  - WebBrain
  - DeepSeek V4 Flash
  - DeepSeek V4 Flash Vision
  - NVFP4
  - vision-language model
  - multimodal model
  - browser vision
  - browser agent
  - open-weight AI
tags:
  - DeepSeek V4 Flash
  - DeepSeek V4 Flash Vision
  - NVFP4
lede: >
  **O DeepSeek V4 Flash não está mais limitado ao texto.** Adicionamos capacidades de visão ao modelo para que ele entenda capturas de tela, interfaces, layouts e o restante do contexto visual de que um agente de navegador precisa.
---

## Por que adicionamos visão

Agentes de navegador não podem depender apenas de texto. O estado decisivo pode estar visível somente em uma captura de tela: uma aba selecionada, um controle desativado, um gráfico, um canvas, uma relação de layout ou um erro que nunca chega à árvore de acessibilidade.

Isso tornou o suporte a visão um requisito prático para o DeepSeek V4 Flash. O novo checkpoint pode combinar o contexto visual do navegador com as capacidades existentes de planejamento e raciocínio do modelo, em vez de forçar um agente a trabalhar a partir de uma representação somente de texto da página.

## O modelo

O lançamento NVFP4 já está disponível no Hugging Face:

[webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4)

Nossos benchmarks internos também mostraram uma forte vantagem de custo-desempenho em comparação com os outros modelos que testamos. Compartilharemos resultados de visão e de implantação mais detalhados à medida que expandirmos o conjunto de avaliação.

## O panorama mais amplo dos modelos abertos

Este lançamento também importa na discussão mais ampla sobre a fronteira de modelos abertos sino-americana. Nosso recente [benchmark de planejadores com treze modelos](/blog/american-chinese-open-model-frontier-gap-benchmark) constatou que o DeepSeek V4 Flash é um planejador de texto excepcionalmente barato, ao mesmo tempo que observou que a rota testada não podia inspecionar capturas de tela. Este lançamento de visão corrige essa lacuna de implantação; ele não altera retroativamente a rota somente de texto nem os resultados pontuados naquele benchmark.

Comentários, resultados de benchmark e relatórios de implantação são bem-vindos. Se você executar o modelo—especialmente em cargas de trabalho reais de agentes de navegador—adoraríamos saber o que funciona, o que quebra e como o perfil de custo-desempenho se sustenta na sua stack.

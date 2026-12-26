---
title: >
  Apresentando o Modo Visão (também conhecido como "modo Tesla"): WebBrain só com visão
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  O Modo Visão (também conhecido como "modo Tesla") permite que o WebBrain aja apenas com visão. Como um Tesla que dirige com câmeras, as Act runs do WebBrain veem a página somente como capturas de tela e agem com mouse e teclado. Desligue-o e o WebBrain funciona mais como o Waymo, adicionando a árvore de acessibilidade da página.
excerpt: >
  O Modo Visão (também conhecido como "modo Tesla") faz as Act runs verem a página por meio de capturas de tela, como um carro que dirige só com câmeras. Desligue-o e o WebBrain funciona mais como o Waymo, lendo também a estrutura da página.
titleTag: >
  Apresentando o Modo Visão - Blog do WebBrain
ogTitle: >
  Apresentando o Modo Visão (também conhecido como "modo Tesla")
ogDescription: >
  Modo Visão do WebBrain (também conhecido como "modo Tesla"): capturas de tela entram, mouse e teclado saem. Desligue-o e ele funciona mais como o Waymo, com a árvore de acessibilidade como sensor extra.
twitterTitle: >
  Apresentando o Modo Visão no WebBrain
twitterDescription: >
  Só visão (também conhecido como "modo Tesla"), como um Tesla em câmeras. Desligue-o para a abordagem Waymo: capturas de tela mais a árvore de acessibilidade da página.
keywords:
  - WebBrain
  - Tesla mode
  - vision mode
  - browser agent
  - computer use
  - screenshots
  - accessibility tree
  - vision language model
tags:
  - Tesla mode
  - vision mode
  - computer use
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **O Modo Visão (também conhecido como "modo Tesla") vê a web apenas por pixels.** Como um Tesla que dirige com câmeras, as Act runs do WebBrain podem operar diretamente a partir de capturas de tela.
---

## Duas maneiras de dirigir

Há duas maneiras bem conhecidas de construir um carro autônomo. A Tesla apostou nas câmeras: o carro olha para a estrada como uma pessoa e deduz todo o resto a partir das imagens. A Waymo empilha sensores: lidar, radar e câmeras, além de mapas detalhados, para que o carro nunca dependa de um único tipo de entrada.

Um agente de navegador tem a mesma escolha a fazer.

Com o **Modo Visão** (também conhecido como "modo Tesla") ativado, uma Act run vê a aba apenas como capturas de tela. Não há árvore de acessibilidade, nem referência de elemento, nem seletor CSS na visão do modelo. Ele clica, digita, rola e arrasta em coordenadas de tela, do jeito que você faria com mouse e teclado.

Com o Modo Visão **desativado**, o WebBrain funciona mais como o Waymo. O agente lê a árvore de acessibilidade da página, direciona elementos por referência e seletor, e usa capturas de tela como mais uma entrada quando precisa delas.

## Por que só visão

- **Funciona onde a estrutura da página está ausente ou enganosa.** Editores Canvas, mapas, gráficos, jogos e widgets personalizados costumam aparecer como uma caixa vazia na árvore de acessibilidade. Na tela, são perfeitamente claros.
- **Vê o que você vê.** Se um banner de cookies cobre um botão, o modelo vê o banner, não um botão que parece clicável no DOM.
- **Os modelos são bons nisso agora.** Os modelos de visão atuais apontam com precisão suficiente para acertar botões e links pequenos. O WebBrain mapeia as respostas deles de volta para a página por você, por meio de telas retina, zoom do navegador e modelos que respondem em coordenadas 0–1000.
- **Continua barato.** Uma run começa com uma captura de tela completa. Depois de cada ação, o WebBrain envia apenas a parte da tela que mudou, um novo quadro completo quando a maior parte mudou, ou uma linha "sem mudança visível". O modelo pode dar zoom em textos pequenos sempre que precisar.

## Quando o Waymo vence

Só a visão nem sempre basta, e o WebBrain já muda sozinho para a árvore de acessibilidade quando só a estrutura da página dá conta do serviço:

- por alguns passos em torno de um upload de arquivo, porque o seletor de arquivos nativo abre fora da página, onde as capturas de tela não alcançam;
- enquanto um fluxo de trabalho do site roda e a conclusão precisa ser comprovada contra a própria lista de elementos da página;
- para o resto da tarefa quando você pede que ele leia uma conversa inteira, porque o WebBrain precisa confirmar que chegou à última mensagem;
- no WhatsApp Web e no Telegram, onde o WebBrain verifica com quem é a conversa por meio da estrutura da página.

Quando o upload termina, ou a run sai do fluxo de trabalho ou da página de conversa, ela volta à visão com uma captura de tela nova.

Talvez você também queira desligar o Modo Visão por conta própria: quando usa um modelo local pequeno que lê texto muito melhor do que pixels, ou quando quer o direcionamento de elementos mais preciso em um site com formulários longos. Se o seu modelo não aceita imagens, o WebBrain recorre automaticamente à árvore de acessibilidade.

## Como usar

O Modo Visão está em **Auto** por padrão, então toda Act run cujo modelo aceita imagens já o usa. Para mudar isso, abra **Configurações → Avançado → Modo Visão** e escolha **Auto** ou **Desligado**. **Tamanho da captura de tela do Modo Visão**, ao lado, negocia detalhe por tokens: Econômico, Equilibrado ou Nítido.

Suas configurações são mantidas: se você tinha desligado o Modo Visão, ele continua desligado. As runs de Ask e Dev não mudam, porque o Modo Visão se aplica apenas ao Act.

Escolha o carro adequado à estrada. Adoraríamos saber qual você dirige.

Tesla e Waymo são marcas registradas de seus respectivos proprietários. O WebBrain não é afiliado a nenhuma das duas empresas; os nomes são apenas uma analogia.

Tags: #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree

---
title: >
  O WebBrain 31 traz visão WebGPU offline para modelos somente de texto
slug: webbrain-31-offline-webgpu-vision
sortOrder: -170
date: 2026-08-14
readTime: 5 min read
description: >
  O WebBrain 31.0.0 adiciona visão offline opcional com suporte de WebGPU e do LFM2.5-VL-450M de menos de 1GB da Liquid AI, oferecendo aos modelos somente de texto fortes uma camada visual local.
excerpt: >
  O WebBrain 31.0.0 pode executar um modelo de visão leve localmente por meio do WebGPU e passar suas observações visuais ao planejador somente de texto original. Isso torna modelos baratos como DeepSeek V4 Flash e Laguna S 2.1 mais capazes sem transformá-los em checkpoints multimodais maiores.
titleTag: >
  Visão WebGPU offline do WebBrain 31 para modelos somente de texto - Blog do WebBrain
ogTitle: >
  O WebBrain 31 traz visão WebGPU offline para modelos somente de texto
ogDescription: >
  O LFM2.5-VL-450M de menos de 1GB da Liquid AI dá ao WebBrain uma camada visual local opcional enquanto o modelo de texto original do usuário continua sendo o planejador.
twitterTitle: >
  WebBrain 31: visão WebGPU offline para modelos somente de texto
twitterDescription: >
  Uma camada visual local leve significa que planejadores somente de texto baratos podem entender o estado visual do navegador sem migrar para um checkpoint multimodal maior.
keywords:
  - WebBrain 31
  - WebGPU
  - offline vision
  - Liquid AI
  - LFM2.5-VL-450M
  - DeepSeek V4 Flash
  - Laguna S 2.1
  - local AI
  - browser agent
  - text-only model
tags:
  - WebBrain 31
  - WebGPU
  - Liquid AI
  - LFM2.5-VL-450M
html: true
lede: >
  **O WebBrain 31.0.0 adiciona visão offline opcional com suporte de WebGPU.** Ele usa o [LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) da Liquid AI, um modelo de linguagem e visão de 450M de parâmetros cujos pesos têm menos de um gigabyte. É pequeno o suficiente para funcionar como camada visual local no navegador, mas capaz o suficiente para a compreensão de capturas de tela e o visual grounding de que um agente de navegador precisa.
---

## Visão do WebBrain, planejamento do seu modelo

A parte importante desse design é que o modelo de visão local não substitui seu modelo principal.

O WebBrain usa o LFM2.5-VL-450M para inspecionar o estado visual do navegador—capturas de tela, controles visíveis, relações de layout, elementos selecionados, diálogos, gráficos, canvases e outros detalhes que podem não aparecer no texto da página ou na árvore de acessibilidade. Em seguida, converte essas observações em texto para o modelo principal raciocinar.

Isso cria uma divisão de trabalho limpa:

1. **O LFM2.5-VL-450M vê a página localmente.** A etapa de visão roda por WebGPU no dispositivo do usuário.
2. **O WebBrain converte o estado visual útil em contexto.** O planejador recebe a informação de que precisa sem exigir entrada nativa de imagens.
3. **O modelo original do usuário decide o que fazer.** Seu checkpoint, configuração de serving e interface somente de texto podem permanecer inalterados.

Em outras palavras, o WebBrain fornece os olhos enquanto o modelo que você escolheu continua sendo o cérebro.

## Como isso aparece no WebBrain 31

Nas versões atuais, a configuração está em **Configurações → Modelos → Visão**. A aba era chamada Multimodal no WebBrain 31.0.0. Ative o **fallback local LFM2.5-VL** para executar o modelo ONNX na sua GPU. O provedor ativo continua cuidando do planejamento e das chamadas de ferramentas; o fallback no navegador lê as capturas de tela localmente.

<figure>
  <img src="/assets/webbrain-31-lfm25-vl-local-fallback-settings.png" alt="Configurações de Visão Multimodal do WebBrain 31.0.0 com o fallback local LFM2.5-VL ativado" width="1586" height="1384" loading="lazy">
  <figcaption>WebBrain 31.0.0 com o fallback local LFM2.5-VL ativado. As capturas de tela permanecem no dispositivo, enquanto o provedor ativo original continua responsável pelo planejamento e pelas chamadas de ferramentas.</figcaption>
</figure>

## Por que um modelo de visão tão pequeno é suficiente

O LFM2.5-VL-450M usa uma base de linguagem de 350M com um codificador de visão SigLIP2 de 86M de parâmetros. O model card da Liquid AI relata um desempenho de visão no mundo real mais forte que a geração anterior LFM2-VL-450M, junto com melhor seguimento de instruções, compreensão visual multilíngue, detecção de objetos e previsão de bounding box.

Ele não deveria substituir um planejador de fronteira, e é exatamente por isso que se encaixa nessa arquitetura. O WebBrain precisa que o modelo local extraia evidências visuais úteis: qual texto está visível, qual controle parece selecionado, onde um diálogo está bloqueando a página, se um estado de erro apareceu ou o que um gráfico e um canvas estão mostrando. O modelo de texto maior pode cuidar do planejamento de horizonte mais longo, da seleção de ferramentas e do raciocínio.

O pacote ONNX que o WebBrain usa baixa cerca de 770 MB da Hugging Face no primeiro uso e depois armazena em cache localmente. O download roda em segundo plano, então você pode trocar de aba ou fechar as Configurações enquanto ele continua—basta manter o Chrome aberto. Depois de em cache, ele fornece visão sem enviar capturas de tela a uma API de visão remota. Se o planejador principal também for local, todo o fluxo de trabalho do WebBrain pode permanecer no dispositivo.

## Isso torna os modelos somente de texto fortes muito mais úteis

Nossos benchmarks recentes continuam apontando para a mesma oportunidade: alguns dos melhores resultados de custo-desempenho vêm de modelos cuja principal limitação não é a qualidade do planejamento, mas a falta de entrada de imagens.

Em nosso [benchmark mais recente de planejadores com treze modelos](/blog/american-chinese-open-model-frontier-gap-benchmark), **o DeepSeek V4 Flash ficou em primeiro lugar pelo consenso de pares em ação exata**. O replay completo dos 100 casos custou cerca de cinco centavos. Foi rápido, barato e altamente competitivo—mas somente de texto.

**[O Poolside Laguna S 2.1 mostrou uma troca semelhante em sua classe.](/blog/poolside-laguna-s-openrouter-planner-benchmark)** Ele alcançou 71% de alinhamento com o Sonnet em nossa execução de planejador com alta razão solicitada, respondeu com mediana de 1.52 segundo, e o replay dos 100 casos custou menos de três centavos. O MiniMax M3 marcou quatro pontos a mais nesse teste congelado, mas seu replay salvo custou $1.06. A rota OpenRouter da Laguna também era somente de texto.

Essas são visões de benchmark diferentes, então as porcentagens não devem ser combinadas em um único ranking. O que importa é o sinal consistente do produto: DeepSeek V4 Flash e Laguna S 2.1 tiveram bom desempenho em suas respectivas classes e preços, custando muito menos que pares fortes. Para ambos, a visão era a capacidade ausente que saltava aos olhos.

Essa falta de visão importava. Um agente de navegador geralmente pode agir a partir de URLs, texto da página, DOM e dados de acessibilidade, mas algumas informações decisivas existem apenas visualmente: uma interface renderizada em canvas, uma árvore de acessibilidade quebrada, uma aba selecionada, um botão desativado, um alvo de arrastar, um gráfico ou o estado final depois de uma ação.

O WebBrain 31 muda a equação de escolha do modelo. Em vez de passar de um modelo de texto forte e barato para uma variante multimodal maior ou mais cara, os usuários podem manter o DeepSeek V4 Flash, o Laguna S 2.1 ou outro modelo somente de texto original e deixar o WebBrain fornecer o contexto visual ausente localmente.

## Mais barato, mais privacidade e mais flexível

Separar visão de planejamento traz três vantagens práticas:

- **Custo menor.** A compreensão visual não exige uma chamada de imagem paga a cada captura de tela, e os usuários podem manter uma rota somente de texto barata no loop principal do agente.
- **Mais privacidade.** Quando a visão offline está ativada, as capturas de tela são processadas no dispositivo em vez de enviadas a um provedor de visão. Se o planejador for remoto, o contexto de texto normal continua seguindo o caminho de dados daquele provedor; a imagem em si não precisa.
- **Mais escolha.** Os usuários não precisam esperar por um fine-tune especial de visão nem abandonar um modelo que já tem bom desempenho para suas tarefas. O checkpoint de texto original e inalterado pode permanecer no lugar.

Essa também é uma forma mais sustentável de melhorar o WebBrain. Uma camada visual leve pode atender muitos planejadores diferentes, então cada lançamento forte somente de texto se torna uma opção de agente de navegador mais completa sem exigir um enxerto multimodal novo para cada modelo.

## Disponível agora no WebBrain 31.0.0

A visão WebGPU offline é opcional no WebBrain 31.0.0. Usuários com suporte compatível de navegador e dispositivo podem ativar o modelo local em **Configurações → Modelos → Visão**, enquanto as configurações de visão locais e hospedadas existentes continuam disponíveis para quem as prefere ou precisa de um perfil de capacidade diferente.

Vamos continuar compartilhando notas de compatibilidade e resultados reais de visão do WebBrain conforme mais pessoas usarem o fallback local.

Acima de tudo, obrigado à **Liquid AI** por tornar o LFM2.5-VL-450M open source e abertamente disponível. Um modelo de visão capaz com menos de um gigabyte é o que torna essa arquitetura dividida prática, e lançá-lo sob a LFM Open License dá a projetos como o WebBrain uma base sobre a qual construir.

Tags: #WebBrain #WebGPU #OfflineAI #LiquidAI #LFM25VL #LocalAI #BrowserAgent

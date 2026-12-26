---
title: >
  Jev e SafeSocial chegam ao WebBrain 36.8.0
slug: webbrain-36-8-jev-safesocial
sortOrder: -300
date: 2026-09-20
readTime: 8 min read
description: >
  O WebBrain 36.8.0 adiciona o Jev, para decisões de navegador rápidas opcionais, e o SafeSocial, nosso classificador local de imagens do Instagram de 13.6 MB. Nossos resultados são deliberadamente mistos: o Jev não deixou nossos workloads mais rápidos, enquanto o modelo SafeSocial, muito menor, funciona bem para sua tarefa estreita.
excerpt: >
  O WebBrain 36.8.0 adiciona dois recursos de modelo pequeno muito diferentes. O Jev é um sidecar de navegador classificador-mais-LLM que não produziu ganho de velocidade significativo em nossos testes. O SafeSocial é nosso classificador local público de 13.6 MB que se sai surpreendentemente bem na filtragem momento a momento do Instagram.
titleTag: >
  Jev e SafeSocial no WebBrain 36.8.0 - Blog do WebBrain
ogTitle: >
  Jev e SafeSocial chegam ao WebBrain 36.8.0
ogDescription: >
  Duas adições de modelo pequeno, dois resultados muito diferentes: o Jev não acelerou nossos workloads de agente de navegador, enquanto o SafeSocial torna prático um filtro local compacto do Instagram.
twitterTitle: >
  Jev e SafeSocial no WebBrain 36.8.0
twitterDescription: >
  O Jev é um sidecar de classificador mais LLM. O SafeSocial é um classificador local de imagens do Instagram de 13.6 MB. Lançamos ambos, e a história de desempenho não é a mesma.
keywords:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - open model
  - Hugging Face
  - TypeSafe
  - browser agent
  - browser automation
  - image classifier
  - Instagram
  - local AI
  - EfficientNet-Lite0
tags:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - Hugging Face
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  O WebBrain 36.8.0 traz dois recursos opcionais que ambos usam um modelo pequeno para manter um sistema maior focado: o **Jev** ajuda a escolher uma operação de navegador, enquanto o **SafeSocial** classifica imagens do Instagram no seu dispositivo. Eles parecem variações da mesma ideia. Na prática, nos ensinaram uma lição útil: um modelo pequeno pode ser excelente quando a pergunta é estreita, mas adicionar um a um loop geral de navegador não torna automaticamente o loop mais rápido.
---

## Dois modelos pequenos, dois trabalhos muito diferentes

A manchete da 36.8.0 é fácil de resumir: **Jev e SafeSocial já estão disponíveis no WebBrain.** A história mais interessante é que eles resolvem problemas quase opostos.

O Jev fica ao lado do agente de navegador principal. Ele observa uma visão limitada e estruturada da página e pode classificar a próxima operação suportada: clicar, preencher, selecionar, marcar, rolar, esperar ou uma possível conclusão. O modelo maior continua disponível para raciocínio, entrada visual, controles não suportados, geração de texto e verificação. Em outras palavras, o Jev não é um cérebro substituto. É uma camada de decisão rápida ao redor de um.

O SafeSocial é muito mais estreito. Ele observa uma imagem do Instagram ou um pôster de vídeo e responde a um pequeno conjunto de perguntas de classificação: isso parece romance e ciúme, luxo e status, viagem e estilo de vida, FOMO social ou outra categoria selecionada de comparação social? Se a pontuação ultrapassar o limite configurado, o WebBrain pode borrar, ocultar, esmaecer ou avisar antes de você decidir se revela a imagem.

Essa diferença importa. Um classificador não precisa entender a tarefa inteira se o limite de decisão for claro. Um agente de navegador geralmente precisa.

<figure>
  <img src="/assets/webbrain-36-8-jev.jpg" alt="Jev ao lado de um classificador Transformer muito maior em um meme de comparação bem-humorado" loading="lazy">
  <figcaption>Às vezes o classificador pequeno é exatamente a ferramenta certa. Às vezes a página ainda é um problema de agente de navegador.</figcaption>
</figure>

## Jev: um classificador mais um LLM

A maneira mais simples de pensar em nossa integração do Jev é **classificador + LLM**.

O estado do navegador é convertido em um inventário compacto dos controles observados. O Jev classifica a próxima operação e, quando necessário, o controle de alvo desse inventário. Se a operação escolhida for preencher um campo, um modelo de linguagem ainda prepara o valor de texto. Se a página exigir compreensão visual, um iframe, um canvas, um upload de arquivo, um widget de teclado arbitrário ou uma ação fora do conjunto suportado, o WebBrain recorre ao modelo principal. Um alvo selecionado também é vinculado ao estado observado do documento e verificado novamente antes da execução.

Esse arranjo é atraente por um motivo: a maioria dos passos de navegador não é escrita aberta. Em uma página estável, "clique neste botão visível" é uma pergunta muito menor do que "raciocine sobre a transcrição inteira do navegador, o schema de ferramentas e a captura de tela, e então emita uma chamada de ferramenta válida". Um especialista pode responder a essa pergunta pequena com um espaço de saída menor.

Mas o sidecar tem que pagar pela própria existência. O WebBrain ainda precisa observar a página, construir o estado limitado, fazer a requisição ao Jev, validar o resultado e decidir se o modelo principal é necessário. Em um fluxo de trabalho que muda de página com frequência, pede capturas de tela, precisa de verificação ou recorre ao modelo principal, esses passos extras podem dominar.

## O resultado honesto de desempenho

É aqui que nossa experiência difere do entusiasmo em torno das integrações do Jev na comunidade.

O [projeto Browser Use Jev Ultrafast](https://github.com/browser-use/jev-ultrafast) relata um tempo mediano de tarefa 25% menor em uma pequena comparação correspondente do Google Flights: de 9.450 segundos para 7.092 segundos. Também relata uma grande redução nas chamadas de protocolo do navegador, de uma mediana de 1,092 para 101. As [notas de desempenho](https://github.com/browser-use/jev-ultrafast/blob/main/docs/performance.md) são invulgarmente claras sobre os limites: seis execuções alternadas, uma tarefa, um perfil do Chrome, três pares, e nenhuma alegação de que isso seja um benchmark amplo de agentes. A [discussão da comunidade no X](https://x.com/Layton_Gott/status/2101031818413650111) captura a mesma promessa básica: o Jev pode tornar agentes de navegador dramaticamente mais rápidos quando o loop é moldado em torno de ações indexadas e um pequeno modelo auxiliar.

Não obtivemos esse ganho de desempenho com o Jev no WebBrain.

Isso não é uma alegação de que o Jev seja lento, nem de que o resultado do Browser Use esteja errado. É um relatório sobre nosso workload e nossa arquitetura. No WebBrain, o modelo principal frequentemente precisa lidar com mais do que uma seleção limpa de ação: capturas de tela, interpretação de página, valores que dependem da tarefa, portões de segurança, recuperação de página obsoleta, evidência de conclusão e sites que não se encaixam no caminho estreito de controles estruturados. O Jev é útil quando pode executar com confiança um passo pequeno e suportado. É menos útil quando o sistema já pagou pela observação e ainda precisa do modelo principal logo em seguida.

Por isso, a recomendação atual da 36.8.0 é modesta: ative o Jev se você quiser experimentar um sidecar de ações rápido e tiver uma configuração TypeSafe disponível, mas não o ative esperando um multiplicador de velocidade garantido. Meça suas próprias tarefas. O resultado pode mudar conforme a representação de estado, a política de fallback e a cobertura de ações melhorarem.

## SafeSocial: o modelo pequeno que cabe na pergunta

O SafeSocial tem uma história de desempenho muito mais amigável porque seu trabalho é deliberadamente pequeno.

  Ele é um **classificador local opcional de imagens multirrótulo**, não um provedor de chat. O SafeSocial é nosso modelo caseiro: construímos o classificador de gatilho para o caso de uso de comparação social do WebBrain e o publicamos no [Hugging Face](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) para que outros projetos também possam usá-lo. Ativá-lo baixa uma vez um modelo EfficientNet-Lite0 de 13.6 MB do Hugging Face e o mantém no navegador. A classificação de imagens roda no dispositivo. Ele vem desativado por padrão e opera apenas em imagens do Instagram e imagens de capa de vídeo.

  Essa é uma distinção importante em relação a um checkpoint de recurso privado. A integração com o navegador é nossa, mas o modelo está disponível como um artefato independente. Se você está construindo um filtro de feed, uma extensão de navegador, uma ferramenta de análise em lote ou outro experimento local-first, não precisa reproduzir a interface do WebBrain para experimentar o classificador. Comece com o [modelo público do SafeSocial](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) e tome suas próprias decisões sobre rótulos, limites e apresentação.

As categorias atuais foram projetadas em torno de gatilhos de comparação social:

- Romance e ciúme
- FOMO social
- Luxo e status
- Viagem e estilo de vida
- Comparação de corpo e beleza
- Conquista e sucesso
- Popularidade
- Exclusividade e acesso

Você escolhe quais categorias importam para você, ajusta o limite de pontuação e escolhe o que acontece em caso de correspondência. Uma imagem filtrada sempre pode ser revelada. O classificador não é uma garantia de segurança; suas pontuações são estimativas do modelo, e o recurso é intencionalmente experimental.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-settings.png" alt="Configurações do SafeSocial no WebBrain mostrando o classificador local opcional de imagens do Instagram, as categorias e o limite de pontuação" loading="lazy">
  <figcaption>O SafeSocial é opcional, configurável e local após o download único do modelo.</figcaption>
</figure>

O modelo tem apenas cerca de 13.6 MB, mas a parte importante não é o tamanho do arquivo em si. A parte importante é que o modelo faz uma pergunta com um espaço de resposta pequeno, no momento em que uma imagem entra no seu feed. Ele não precisa escrever um parágrafo, navegar em um site, inferir um objetivo em várias etapas ou decidir se uma tarefa está concluída. Precisa produzir um rótulo útil o bastante, rapidamente.

Para essas decisões momentâneas no Instagram, o classificador simples tem sido surpreendentemente eficaz em nossas mãos. É o tipo de resultado que queremos de um recurso opcional: pequeno o bastante para ser ignorado se você não precisa dele, local o bastante para manter a classificação no seu dispositivo e focado o bastante para que possamos explicar o que ele faz.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-instagram.png" alt="Feed do Instagram com uma imagem suavizada pelo SafeSocial e um botão Show image" loading="lazy">
  <figcaption>Quando o SafeSocial corresponde a uma categoria selecionada, a imagem é suavizada e pode ser revelada explicitamente.</figcaption>
</figure>

## Por que o contraste é útil

Jev e SafeSocial são ambos exemplos do mesmo instinto de engenharia amplo: rotear uma decisão estreita para um modelo menor em vez de pedir a um modelo de uso geral que faça tudo.

O instinto é sólido, mas a economia é diferente.

No SafeSocial, o classificador substitui uma decisão que, de outra forma, exigiria sua atenção. Ele roda na borda do feed, com um conjunto fixo de rótulos e um modelo local pequeno o bastante para ser baixado uma vez. Não há necessidade de acordar um LLM genérico para cada imagem.

No Jev, o classificador é inserido em um loop de agente maior. Ele pode reduzir a carga sobre o modelo principal, mas também adiciona uma decisão remota, um caminho de extração de estado, validação e fallbacks. Ele vence quando esses custos são menores do que o trabalho de raciocínio que evita. Ele perde, ou simplesmente empata, quando o fluxo de trabalho é dominado por raciocínio visual, transições de página ou verificação.

É também por isso que "modelo pequeno" não é por si só uma categoria de desempenho. As perguntas certas são:

1. Qual é exatamente o limite de decisão?
2. Com que frequência o modelo pequeno consegue responder sem um fallback?
3. Preparar e validar sua entrada custa menos do que o trabalho que ele substitui?
4. O que acontece quando ele está incerto?

O SafeSocial tem uma resposta clara para as quatro hoje. O Jev ainda é um experimento ativo para nosso workload mais amplo de agente de navegador.

## O que esperar da 36.8.0

Ambos os recursos são opcionais.

Use o Jev quando quiser testar o caminho de navegador classificador-mais-LLM em suas próprias tarefas. Mantenha o modelo principal responsável pelas partes que exigem raciocínio, compreensão visual, controles não suportados e verificações independentes de conclusão.

Use o SafeSocial quando quiser um amortecedor configurável contra temas selecionados de comparação no Instagram. Ele começa desativado, baixa seu modelo pequeno apenas quando você o prepara, classifica localmente e permite revelar qualquer coisa que ele filtrou.

A lição maior deste lançamento é agradavelmente sem glamour: lançamos os dois recursos, medimos com honestidade e obtivemos duas respostas diferentes. O Jev pode ficar mais rápido para o WebBrain conforme o caminho ficar mais estreito e mais do loop de navegador puder ser atendido por decisões estruturadas. O SafeSocial já demonstra até onde um classificador simples e focado pode ir quando a pergunta é pequena o bastante.

Esse é um bom lugar para começar.

Tags: #WebBrain #WebBrain368 #Jev #SafeSocial #TypeSafe #BrowserAgents #LocalAI #Instagram #ImageClassification

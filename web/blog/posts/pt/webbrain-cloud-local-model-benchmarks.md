---
title: >
  O WebBrain Compass está no ar, e estes são os modelos locais que vamos benchmarkar em seguida
slug: webbrain-cloud-local-model-benchmarks
sortOrder: 1
date: 2026-06-19
readTime: 5 min read
description: >
  O WebBrain Compass já está no ar no branch main mais recente, então você pode experimentar o WebBrain sem rodar um LLM local nem trazer sua própria chave de API. A rota hospedada tem limite de requisições, mas é suficiente para ver como o agente de navegador se sente. A seguir: benchmarks de VibeThinker-3B, Gemma 4 12B Coder, DiffusionGemma 26B e Cohere North-Mini-Code 30B em faixas práticas de VRAM local.
excerpt: >
  O WebBrain Compass está no ar no branch main mais recente, o que significa que você pode experimentar o WebBrain sem um LLM local ou acesso a API. Há limite de requisições, mas é útil para um primeiro olhar. Também estamos alinhando o próximo conjunto de benchmarks de modelos locais por faixa de hardware: 4-12GB, 12-24GB e 24-64GB de VRAM.
titleTag: >
  O WebBrain Compass está no ar, mais a próxima lista de benchmarks de modelos locais - Blog do WebBrain
ogTitle: >
  O WebBrain Compass está no ar, mais a próxima lista de benchmarks de modelos locais
ogDescription: >
  Experimente o WebBrain a partir do branch main mais recente sem LLM local ou chave de API, e acompanhe nossos próximos benchmarks de modelos locais práticos por nível de VRAM.
twitterTitle: >
  O WebBrain Compass está no ar
twitterDescription: >
  Sem necessidade de LLM local ou chave de API para um primeiro olhar limitado. A seguir: benchmarks de modelos locais por nível de VRAM.
keywords:
  - WebBrain Compass
  - WebBrain
  - local LLM
  - browser agent
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
  - Cohere North-Mini-Code
  - local model benchmark
  - VRAM
tags:
  - WebBrain Compass
  - VibeThinker-3B
  - Gemma 4 12B Coder
  - DiffusionGemma
html: true
lede: >
  Duas novidades. Primeira: **o WebBrain Compass está no ar** no branch `main` mais recente, então você pode começar a usar o WebBrain sem um LLM local e sem trazer seu próprio acesso a API. Ele é limitado a um pequeno número de requisições hospedadas, mas isso basta para ver o loop do produto, testar o fluxo do browser-agent e decidir se você quer conectar seu próprio modelo local ou com backing de API. Segunda: nosso próximo passe de benchmark vai focar nos melhores modelos locais para o hardware que as pessoas realmente têm, agrupados por VRAM.
---

## O WebBrain Compass está no ar

Até agora, experimentar o WebBrain a sério significava ter uma de duas coisas prontas: um servidor de modelo local, ou uma chave de API de um provedor de modelo hospedado. Essa continua sendo a melhor configuração para uso sustentado, mas é atrito demais para um primeiro olhar.

O novo caminho na nuvem remove esse bloqueio da primeira execução. Baixe e instale o branch `main` mais recente do [repositório do WebBrain no GitHub](https://github.com/webbrain-one/webbrain) e execute o WebBrain como de costume. Você pode usar a rota WebBrain Compass integrada para um número limitado de requisições sem configurar um LLM local ou provedor de API externo.

Isso não se destina a ser um nível hospedado ilimitado. O ponto é mais simples: você deve conseguir instalar o WebBrain, experimentar o agente de navegador e ver se o fluxo de trabalho faz sentido antes de gastar tempo na configuração do modelo.

<div class="callout">
<strong>Caminho recomendado:</strong> instale a partir do branch <code>main</code> mais recente, experimente primeiro as requisições limitadas do WebBrain Compass e depois mude para um modelo local ou com backing de API quando estiver pronto para um uso mais pesado.
</div>

## O que vamos benchmarkar em seguida

O próximo conjunto de benchmarks trata de implantação local prática. "Melhor modelo" não é uma categoria única. Um modelo excelente em uma placa de 48GB pode ser irrelevante para quem tem uma GPU de notebook, e um modelo minúsculo rápido o bastante para ser agradável pode ser fraco demais para o planejamento mais difícil do browser-agent.

Por isso, estamos agrupando os próximos candidatos por faixa aproximada de VRAM.

## VRAM de 4GB a 12GB

| Model | Por que está na lista |
| --- | --- |
| [VibeThinker-3B](https://huggingface.co/WeiboAI/VibeThinker-3B) | Este é o candidato de modelo pequeno com mais chance de render acima do próprio peso. A afirmação da comunidade é simples: ele está vencendo modelos próximos da sua classe de tamanho e desafiando modelos muito maiores, com a versão anterior já mostrando forte desempenho em benchmarks de matemática. Para o WebBrain, a questão é se esse raciocínio se transfere para a seleção de ferramentas e o controle do navegador. |

O útil em um modelo 3B não é apenas que ele cabe. Ele pode ser rápido o bastante para manter o loop do browser-agent com sensação interativa em hardware que tornaria modelos 12B+ irritantes. Se o VibeThinker-3B se sustentar em chamadas de ferramentas, ele se torna um candidato sério padrão para uso local de entrada.

## VRAM de 12GB a 24GB

| Model | Por que está na lista |
| --- | --- |
| [Gemma 4 12B Coder Fable5 Composer 2.5 GGUF](https://huggingface.co/yuxinlu1/gemma-4-12B-coder-fable5-composer2.5-v1-GGUF) | Construído sobre uma base já forte, ajustado para programação, com recusas reduzidas e publicado com uma meta de janela de contexto de 262k. Os traços do Fable o tornam especialmente interessante para trabalho em estilo agent, em que o modelo precisa manter estado de tarefa longo e intenção de edição na memória. |

Esta é provavelmente a camada mais importante para usuários do WebBrain com uma única GPU de consumo. Um bom coder de 12B pode ser grande o bastante para raciocinar sobre páginas bagunçadas e pequeno o bastante para rodar localmente sem transformar cada ação em espera.

## VRAM de 24GB a 64GB

| Model | Por que está na lista |
| --- | --- |
| [DiffusionGemma-26B-A4B-it](https://huggingface.co/google/diffusiongemma-26B-A4B-it) | O Gemma 4 26B já era uma das famílias de modelos locais abertos mais funcionais para o nosso caso de uso. A variante de difusão é interessante porque há relatos de throughput extremamente alto em hardware de consumo. Se essa velocidade se mantiver preservando a qualidade das ferramentas, isso pode mudar o tradeoff do agente local. |
| [Cohere North-Mini-Code 1.0](https://huggingface.co/CohereLabs/North-Mini-Code-1.0) | Um novo modelo de programação de 30B de um laboratório que sempre levou código e recuperação a sério. Este é o candidato de "elevar o teto da programação local": não para a configuração menor, mas muito válido de testar para usuários que querem planejamento local e comportamento de edição de código mais fortes. |

Esta camada é onde o local começa a competir com rotas de modelos hospedados pequenos em qualidade, mantendo o perfil de privacidade e latência do seu próprio hardware. A pergunta do benchmark não é apenas "qual modelo pontua mais alto?". É também "qual modelo oferece a melhor qualidade de ação por segundo?"

## O que não estamos testando primeiro

A lista de recomendações mais ampla de 0xSero também citou o GLM-5.2-REAP para configurações multi-GPU muito grandes. Estamos deixando isso de fora, de propósito, deste primeiro passe de benchmark local do WebBrain.

Isso não é um julgamento sobre o modelo. É uma decisão de escopo. Quando uma configuração exige algo como várias GPUs de workstation ou sistemas pequenos em cluster, ela deixa de responder à pergunta que a maioria dos usuários do WebBrain faz: o que devo rodar localmente no hardware que já tenho?

## Como vamos pontuá-los

O primeiro passe usará o mesmo padrão básico dos nossos posts recentes sobre browser-agent: prompts e schemas de ferramentas congelados, seleção de ferramenta para a primeira ação, analisabilidade, latência e modos de falha. Nos importamos com o comportamento do modelo que sobrevive ao contato com o loop real do navegador, não apenas com alegações de leaderboard.

Para cada modelo, as principais perguntas são:

- Ele chama ferramentas de forma confiável, ou recai na prosa de assistente de chat?
- Ele escolhe a ação de navegador correta logo de início?
- Ele emite argumentos analisáveis toda vez?
- Ele continua rápido o bastante para que o agente ainda pareça usável?
- Ele recusa trabalho normal de navegador com mais frequência do que deveria?

O caminho na nuvem oferece a todos uma forma de baixo atrito para experimentar o WebBrain hoje. O passe de benchmark local deve tornar a próxima decisão mais clara: quando você estiver pronto para ir além das requisições hospedadas limitadas, qual modelo deve rodar no seu próprio hardware?

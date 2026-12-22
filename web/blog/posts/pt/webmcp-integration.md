---
title: >
  WebMCP: Sites como Ferramentas para Agentes de IA, e Por Que Estamos Animados
slug: webmcp-integration
sortOrder: -5
date: 2026-07-14
readTime: 5 min read
description: >
  O WebMCP permite que sites exponham ferramentas estruturadas a agentes de IA. Uma conversa com a equipe do Gemini-in-Chrome do Google está nos levando em direção à integração, e não poderíamos estar mais animados.
excerpt: >
  Um novo padrão de navegador permite que sites entreguem aos agentes de IA um menu de ações em vez de obrigá-los a apertar os olhos para capturas de tela. Uma issue no GitHub desencadeou uma conversa que pode mudar a forma como o WebBrain trabalha com a web.
titleTag: >
  WebMCP: Sites como Ferramentas para Agentes de IA - Blog do WebBrain
ogTitle: >
  WebMCP: Sites como Ferramentas para Agentes de IA, e Por Que Estamos Animados
ogDescription: >
  O WebMCP permite que sites exponham ferramentas estruturadas a agentes de IA. Uma conversa com a equipe do Gemini-in-Chrome do Google está nos levando em direção à integração.
twitterTitle: >
  WebMCP + WebBrain: Animados com a Web Agêntica
twitterDescription: >
  O WebMCP permite que sites exponham ferramentas estruturadas a agentes de IA. Uma conversa no GitHub com a equipe do Gemini-in-Chrome do Google nos faz repensar como o WebBrain interage com a web.
keywords:
  - WebMCP
  - browser agent
  - AI agent tools
  - WebBrain
  - Model Context Protocol
  - agentic web
  - W3C standard
  - web automation
tags:
  - WebMCP
  - MCP
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

Neste momento, se você assistir a um agente de IA interagindo com um site, verá algo absurdo: um modelo de bilhões de parâmetros apertando os olhos para capturas de tela, adivinhando qual retângulo azul é o botão de envio, raspando elementos do DOM e torcendo para que nada tenha se movido desde o último refresh. Funciona, mais ou menos. Mas é o equivalente a ditar uma carta descrevendo a forma de cada letra a um calígrafo.

Há uma maneira melhor, e ela está chegando ao navegador.

## O que é o WebMCP?

O [WebMCP](https://github.com/webmachinelearning/webmcp) é um padrão web proposto — coescrito por engenheiros do Google e da Microsoft, incubado pelo W3C's Web Machine Learning Community Group — que permite que sites exponham "ferramentas" estruturadas diretamente a agentes de IA rodando no navegador.

Em vez de o agente fazer engenharia reversa da interface de uma página para descobrir como pesquisar, filtrar, reservar ou comprar, a própria página declara o que pode fazer: aqui estão as ferramentas, aqui estão as entradas, aqui estão as saídas. O agente lê o menu e chama as funções. Sem capturas de tela. Sem suposições. Sem seletores CSS frágeis que quebram cada vez que o site lança um redesign.

A superfície da API é limpa. Uma página registra ferramentas por meio de `document.modelContext.registerTool()` — funções JavaScript com nomes, descrições e definições de entrada em JSON Schema. Um agente as descobre, associa a intenção do usuário à ferramenta certa e a invoca. O navegador media tudo isso.

## O origin trial

O WebMCP foi lançado no Chrome 146 Canary no início de 2026 e, desde junho de 2026, o Chrome 149 tem um [origin trial](https://developer.chrome.com/origintrials/#/register_trial/4163014905550602241) aberto. A especificação ainda é um Community Group Draft — não está na trilha formal de padrões do W3C —, mas a trajetória é clara. O Angular tem suporte experimental. O Cloudflare Browser Run o suporta. O ecossistema está em movimento.

Benchmarks iniciais mostram uma redução de aproximadamente 67% na sobrecarga computacional em comparação à interação de agentes baseada em capturas de tela. O uso de tokens cai drasticamente — algumas estimativas o colocam 89% mais eficiente do que abordagens baseadas em pixels. Isso não é uma melhoria marginal. É a diferença entre um modelo local que realmente pode ajudar e um que se afoga no contexto antes de clicar em um único botão.

## Por que isso importa para o WebBrain

O WebBrain lê o DOM e a árvore de acessibilidade. Ele não tira capturas de tela. Isso já nos coloca em uma posição melhor do que agentes baseados em pixels, mas ainda enfrentamos um problema fundamental: a página foi projetada para olhos humanos, não para um modelo de linguagem tentando descobrir com qual elemento interagir.

O WebMCP muda a equação. Se uma página expõe suas capacidades como ferramentas estruturadas, nosso modelo planejador não precisa interpretar estados ambíguos da interface para agir — só precisa escolher a ferramenta certa e preencher os parâmetros. Isso é mais rápido, mais barato, mais confiável e mais seguro, porque o agente opera dentro de uma superfície definida em vez de ter carta branca sobre cada elemento da página.

## A conversa que começou tudo

Em 8 de julho, [Dominic Farolino](https://github.com/domfarolino) — uma das forças motrizes por trás do WebMCP e da equipe do Gemini-in-Chrome — abriu a [issue #305](https://github.com/webbrain-one/webbrain/issues/305) em nosso repositório. A proposta era simples: o WebBrain poderia encontrar ferramentas WebMCP por meio do Chrome DevTools Protocol e carregá-las no contexto do modelo, dando ao agente uma visão estruturada do que a página pode fazer antes de tentar fazer qualquer coisa.

É exatamente o tipo de conversa que adoramos. Uma equipe externa com profunda experiência na plataforma de navegadores, olhando para o WebBrain e perguntando: como fazemos isso funcionar melhor? A integração poderia ser direta — descobrir ferramentas via CDP, apresentá-las ao planejador, deixar o modelo escolher —, mas as implicações são significativas. Significa que o WebBrain poderia operar em dois níveis: o fallback de propósito geral de ler o DOM quando nada mais está disponível, e o caminho rápido de usar ferramentas declaradas quando a página as oferece.

Estamos animados com isso. Sinceramente.

## Um convite

É isso que acontece quando pessoas de cantos diferentes do ecossistema colidem. Dominic está construindo IA nativa de navegador no Google. Nós estamos construindo agentes de navegador locais em primeiro lugar. O WebMCP é a ponte entre eles, e o fato de alguém daquele mundo ter nos procurado nos diz que todos estamos resolvendo o mesmo problema a partir de ângulos diferentes.

Queremos mais dessas colisões.

Se você está trabalhando em algo adjacente a agentes de navegador — seja uma extensão de navegador, um modelo local, uma ferramenta de acessibilidade, um servidor MCP ou um produto que depende de automação web — venha conversar conosco. Abra uma issue. Inicie uma discussão. Compartilhe suas ideias "faydali": as úteis, as estranhas, aquelas das quais você não consegue parar de pensar.

A web agêntica não vai se construir sozinha. Mas talvez se construa se pessoas suficientes, com peças diferentes do quebra-cabeça, começarem a comparar anotações.

[Participe da conversa no GitHub](https://github.com/webbrain-one/webbrain/issues/305) — e traga suas ideias mais ousadas.

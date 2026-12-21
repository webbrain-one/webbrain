---
title: >
  O WebBrain 50 chegou: um agente de navegador vision-first para os novos modelos offline
slug: webbrain-50
sortOrder: -500
date: 2026-12-14
readTime: 4 min read
description: >
  O WebBrain 50 adapta o nosso backend de árvore de acessibilidade e eficiência de tokens ao salto dos pequenos modelos offline. O modo vision-first agora está ligado por padrão — as capturas de tela falam e os modelos de decisão rodam mais perto da página — enquanto mantemos a árvore de acessibilidade para modelos somente texto e prompts mais leves para máquinas pequenas e com recursos limitados.
excerpt: >
  O mundo dos LLMs offline mudou rápido nos últimos meses. O WebBrain 50 está à altura: vision-first agora é o padrão, os modelos de decisão são mais envolvidos e mais rápidos, e o backend de árvore de acessibilidade continua para modelos somente texto e hardware modesto. Qwen 3.8 27B, Ternary Bonsai 2.5, LFM 2.5/3 e Nanbeige tornam uma IA pessoal e privada muito mais capaz.
titleTag: >
  O WebBrain 50 chegou: um agente de navegador vision-first para os novos modelos offline - Blog do WebBrain
ogTitle: >
  O WebBrain 50 chegou: vision-first para os novos modelos offline
ogDescription: >
  O WebBrain 50 torna o vision-first o padrão e reajusta o nosso backend economicamente eficiente em tokens para o salto nos pequenos modelos offline — mantendo a árvore de acessibilidade para modelos somente texto e máquinas mais leves.
twitterTitle: >
  O WebBrain 50 chegou
twitterDescription: >
  Vision-first por padrão, ajustado para a nova classe de pequenos modelos offline. A árvore de acessibilidade continua para somente texto e hardware modesto. Grátis, código aberto, no seu navegador.
keywords:
  - WebBrain
  - WebBrain 50
  - vision mode
  - local LLM
  - offline AI
  - Ternary Bonsai
  - LFM
  - Nanbeige
  - Qwen
  - accessibility tree
  - browser agent
  - open source
tags:
  - release
  - local LLM
  - vision
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **O WebBrain 50 foi lançado.** O mercado de LLMs offline mudou bastante nos últimos meses — modelos como **Qwen 3.8 27B**, **Ternary Bonsai 2.5**, **Inkling 2 Mini**, **LFM 2.5/3** e **Nanbeige 3.3 3B** tornaram a "IA das pessoas" muito mais capaz do que era há um ano. Por isso reajustamos o backend de árvore de acessibilidade e eficiência de tokens do WebBrain para essa realidade: **o modo vision-first agora está ligado por padrão.** As capturas de tela falam, os modelos de decisão ficam mais perto da página e tudo roda mais rápido. Ainda mantemos a árvore de acessibilidade para modelos somente texto e prompts mais leves para modelos pequenos e máquinas com recursos limitados — e, a cada dia, o nosso LingLoop 2, LFM 3 e Nanbeige elevam o teto.
---

## O cenário de modelos offline se moveu

Doze meses atrás, um agente de navegador genuinamente útil precisava se apoiar em uma API de nuvem. Essa premissa desapareceu. Uma onda de modelos pequenos, quantizados e executados no dispositivo — Ternary Bonsai 2 Vision, LFM 2.5 da Liquid AI e a linha vision do LFM 3, Nanbeige da Michionlion, a família Qwen 3.8 e novatos como o Inkling 2 Mini — agora roda no navegador em hardware comum. Eles veem capturas de tela, raciocinam sobre uma página e fazem as pequenas chamadas de decidir-agir-continuar de que um agente precisa milhares de vezes por tarefa.

O WebBrain foi construído em torno de uma aposta diferente: um backend de **árvore de acessibilidade** projetado para **eficiência de tokens**, porque os modelos eram pequenos e cada token custava caro. Essa aposta continua certa — mas os modelos ficaram muito mais fortes, e a maneira mais rápida de entender uma página web moderna e visual muitas vezes é simplesmente olhar para ela. Então, no 50, adaptamos o backend à nova realidade em vez da antiga restrição.

## Vision-first agora é o padrão

A mudança que é manchete: **o modo vision-first está ligado por padrão.** Onde o WebBrain costumava ler a árvore de acessibilidade e recorrer a uma captura de tela só quando precisava, agora ele trata a página renderizada — a captura de tela — como entrada de primeira classe. As capturas de tela falam. Layout, cor, ícones, widgets de canvas e tudo o que uma árvore DOM achata se tornam visíveis para o agente.

Como os modelos de decisão agora são capazes e baratos de rodar localmente, eles são **mais envolvidos**: olham, julgam e agem com mais contexto, e como esse julgamento acontece no dispositivo, também são **mais rápidos**. Não há ida e volta a um servidor entre "o que está na tela" e "o que devo fazer em seguida".

## Não jogamos fora a árvore de acessibilidade

Vision-first é o padrão, não o único modo. O caminho da árvore de acessibilidade continua lá, e ainda é a ferramenta certa em dois lugares:

- **Modelos somente texto.** Se o modelo escolhido por você não enxerga, o WebBrain lê a árvore estruturada exatamente como antes.
- **Máquinas pequenas e com recursos limitados.** Em hardware mais modesto, recuamos para prompts intermediários e nos apoiamos na árvore, para que o agente continue rápido e leve em vez de impor vision em todo lugar.

Você pode fixar isso nas Configurações: o modo vision é `auto` por padrão (liga quando um modelo vision capaz está pronto) e pode ser forçado para ligado ou desligado.

## O que vem a seguir, todos os dias

Os modelos não estão parados, e o nosso backend também não. As compilações diárias elevam o teto do processamento local conforme **LingLoop 2**, **LFM 3** e **Nanbeige 3.3 3B** melhoram — melhor vision, melhor chamada de ferramentas, pegadas menores. O WebBrain 50 é a nossa aposta de que o agente de navegador pessoal, privado e offline não é mais um compromisso: ele é o padrão.

O WebBrain é gratuito e de código aberto (GPL-3.0-or-later), funciona no Chrome, Edge e Firefox, não precisa de conta e roda em qualquer modelo que você quiser — inclusive um local. Atualize para o 50 e veja-o olhar.

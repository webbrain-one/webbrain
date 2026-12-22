---
title: >
  O WebBrain lê patentes: ações sugeridas para Google Patents, Espacenet e USPTO
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Abra uma patente no Google Patents, Espacenet, FreePatentsOnline ou no USPTO e o painel lateral do WebBrain agora oferece ações de patente com um clique: resuma a patente, encontre prior art e patentes semelhantes, e extraia as reivindicações e o status jurídico.
excerpt: >
  As pílulas de ações sugeridas do WebBrain agora cobrem um vertical de patentes. Um clique resume uma patente com seus identificadores, partes, datas e reivindicações independentes, busca prior art no Espacenet e no Google Patents, ou lista as reivindicações e o status jurídico que a página mostra — tudo somente leitura, com um aviso de que não é um parecer jurídico.
titleTag: >
  O WebBrain lê patentes: ações sugeridas para Google Patents, Espacenet e USPTO - Blog do WebBrain
ogTitle: >
  O WebBrain lê patentes: resumo, prior art, reivindicações e status
ogDescription: >
  Resumos de patentes com um clique, buscas de prior art no Espacenet e no Google Patents e extração de reivindicações/status jurídico — somente leitura, no Chrome e no Firefox.
twitterTitle: >
  O WebBrain agora lê patentes
twitterDescription: >
  As páginas do Google Patents, Espacenet e USPTO agora têm ações com um clique de resumo, prior art e reivindicações/status. Somente leitura. Chrome e Firefox.
keywords:
  - WebBrain
  - patent
  - Google Patents
  - Espacenet
  - USPTO
  - prior art
  - claims
  - FreePatentsOnline
  - browser agent
  - Chrome extension
tags:
  - Google Patents
  - Espacenet
  - USPTO
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **A sétima fatia da [issue #335](https://github.com/webbrain-one/webbrain/issues/335) é para patentes.** Abra uma patente no Google Patents, Espacenet, FreePatentsOnline ou no USPTO e o painel lateral oferece **Resumir esta patente** (identificadores, cedente e inventores, datas, campo técnico, o problema que resolve e uma leitura em linguagem simples das reivindicações independentes), **Encontrar prior art e patentes semelhantes** (uma busca renderizada no Espacenet e no Google Patents) e **Extrair reivindicações e status jurídico** (as reivindicações independentes literalmente, mais o status que a página relata). Tudo é somente leitura: o WebBrain nunca protocola nem edita nada, e cada resumo diz com clareza que não é um parecer jurídico sobre escopo ou validade.
---

## O mesmo padrão, nos documentos mais densos de todos

Patentes são a página definitiva de "leia este muro de texto para mim": uma primeira página de identificadores e datas, depois uma seção de reivindicações escrita em juridiquês e, em seguida, a especificação. A detecção tem forma de URL — as bases de dados de patentes e o USPTO — e as ações leem a página aberta e, para prior art, usam a busca de patentes renderizada do navegador em vez de uma API JSON frágil.

## O que você obtém

- **Resumir esta patente** informa o título, os números de publicação e de pedido, o cedente e os inventores, as datas de depósito e de prioridade, o campo técnico, o problema e um resumo em linguagem simples das reivindicações independentes, citando os números das reivindicações em que se apoia. Um PDF de patente passa pelo mesmo caminho `read_pdf` dos PDFs de artigos e de rótulos.
- **Encontrar prior art e patentes semelhantes** extrai o título, a classificação e as reivindicações, depois busca no Espacenet e no Google Patents e agrupa documentos anteriores ou relacionados com números de publicação e links — rotulado como uma busca inicial, não como um parecer formal de prior art.
- **Extrair reivindicações e status jurídico** reproduz as reivindicações independentes na íntegra, resume as dependentes e informa o status que a página mostra (ativa, expirada, abandonada, pendente) com eventos de família e de manutenção, observando que não foi verificado de forma independente.

## Somente leitura e honesto sobre os limites

O escopo e a validade de uma patente são questões jurídicas, então cada ação nega ser um parecer jurídico e diz qual status a página reflete em vez de afirmar que o registro está atualizado. Nada protocola, paga uma taxa ou edita um registro. Raízes de busca (`patents.google.com/`) e hosts parecidos não recebem ações de patente.

## Disponibilidade

Chrome e Firefox, no WebBrain 50.10.1 e posterior. Esta é a fatia de patentes da [issue #335](https://github.com/webbrain-one/webbrain/issues/335); as fatias científica, de programador, de estudante, jurídica, médica e financeira foram lançadas antes dela, e as fatias de empregos, imóveis, notícias, viagens e suporte estão planejadas em seguida no mesmo padrão.

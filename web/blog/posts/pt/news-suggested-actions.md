---
title: >
  Leia além da manchete: ações sugeridas para artigos de notícias
slug: news-suggested-actions
sortOrder: -309
date: 2026-12-14
readTime: 4 min read
description: >
  Abra um artigo de notícia no NYT, Guardian, BBC, Reuters, AP e outros grandes veículos e o painel lateral do WebBrain agora oferece ações com um clique: rastreie a história até sua fonte primária, verifique quem a financiou ou é dona dela, e resuma separando afirmações com fonte das que não têm suporte.
excerpt: >
  As pílulas de ações sugeridas do WebBrain agora cobrem um vertical de notícias/pesquisa. Num artigo você obtém Rastrear esta história até a fonte, Quem financiou ou é dono disto, e Resumir e sinalizar afirmações não verificadas — somente leitura, não é uma checagem de fatos formal, e nunca toca na página.
titleTag: >
  Ações sugeridas para artigos de notícias: fontes, financiamento e afirmações - Blog do WebBrain
ogTitle: >
  O WebBrain lê notícias criticamente: fontes, financiamento, afirmações não verificadas
ogDescription: >
  Rastreamento de história até a fonte com um clique, verificações de financiamento e propriedade e resumos afirmação por afirmação nos grandes veículos de notícias — somente leitura, no Chrome e no Firefox.
twitterTitle: >
  O WebBrain agora lê notícias além da manchete
twitterDescription: >
  NYT, Guardian, BBC, Reuters, AP e mais agora têm ações com um clique de rastrear até a fonte, financiamento/propriedade e sinalização de afirmações. Somente leitura. Chrome e Firefox.
keywords:
  - WebBrain
  - news
  - media literacy
  - primary source
  - fact check
  - ownership
  - NYT
  - Guardian
  - BBC
  - Reuters
  - browser agent
  - Chrome extension
tags:
  - news
  - media
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **A décima fatia da [issue #335](https://github.com/webbrain-one/webbrain/issues/335) é para ler notícias criticamente.** Abra um artigo no New York Times, Washington Post, Guardian, BBC, CNN, AP, Reuters, Bloomberg, Politico, Axios, NPR, Al Jazeera, The Atlantic, The Economist ou ProPublica e o painel lateral oferece **Rastrear esta história até a fonte** — ele encontra o estudo, arquivamento, conjunto de dados ou press release em que a história se apoia e confere o artigo contra ele — **Quem financiou ou é dono disto** (patrocínio, divulgações e propriedade do veículo), e **Resumir e sinalizar afirmações não verificadas**, marcando cada afirmação-chave como com fonte ou sem suporte. Páginas iniciais e de sessão são ignoradas, e nada é uma checagem de fatos formal: o WebBrain mostra onde uma afirmação não tem fonte em vez de julgar.
---

## O mesmo padrão, no ciclo de notícias

Notícias são onde "em que isso realmente se apoia?" mais importa e a fonte costuma estar a um clique — escondida num hyperlink, no nome de um estudo ou num press release. A detecção é uma lista curada de grandes veículos mais uma verificação do caminho do artigo, e cada ação lê o artigo aberto e usa `research_url` para alcançar a fonte primária. Não há uma API JSON confiável para "isso tem fonte?", então é deliberadamente orientada pela página.

## O que você obtém

- **Rastrear esta história até a fonte** lê o artigo, extrai aquilo em que ele se baseia e pesquisa o estudo, arquivamento, conjunto de dados ou documento oficial subjacente — e depois reporta a fonte original com um link e observa se o enquadramento do artigo corresponde a ela, sinalizando afirmações fortes sem fonte.
- **Quem financiou ou é dono disto** traz à tona declarações de financiamento, patrocínio, divulgação e conflito de interesses e pesquisa a propriedade do veículo, para você ver se é notícia, opinião ou conteúdo patrocinado, e quem está por trás.
- **Resumir e sinalizar afirmações não verificadas** oferece um resumo neutro, depois lista as afirmações-chave e marca cada uma como com fonte (com o que cita) ou sem suporte, e observa linguagem carregada ou contexto ausente sem editorializar.

## Não é checagem de fatos, e ele diz isso

Essas ações não entregam um veredito. Elas mostram o que tem fonte e o que não tem, e onde está a fonte primária, para que você julgue por conta própria. Páginas de sessão, coluna, tópico e autor não recebem ações de notícias — só páginas de artigo — e um hospedeiro que não é veículo é deixado em paz.

## Somente leitura

Tudo roda no modo Ask e nunca clica, comenta ou altera a página.

## Disponibilidade

Chrome e Firefox, no WebBrain 50.10.1 e posterior. Esta é a fatia de notícias da [issue #335](https://github.com/webbrain-one/webbrain/issues/335); as fatias científica, programador, estudante, jurídica, médica, financeira, patentes, empregos e imóveis foram lançadas antes dela, e viagens e suporte estão planejadas a seguir no mesmo padrão.

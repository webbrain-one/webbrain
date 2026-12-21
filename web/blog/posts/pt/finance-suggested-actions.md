---
title: >
  O WebBrain lê seus arquivamentos: ações sugeridas para o SEC EDGAR e páginas de mercado
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  Abra um 10-K no SEC EDGAR ou uma página de cotação de ações e o painel lateral do WebBrain agora oferece ações financeiras com um clique: resuma o arquivamento, extraia os principais números financeiros e fatores de risco, compare com o arquivamento anterior pela API de dados do EDGAR e resuma as finanças da empresa e o que está movendo a ação.
excerpt: >
  As pílulas de ações sugeridas do WebBrain agora cobrem um vertical financeiro. Nos arquivamentos do EDGAR você recebe Resuma este arquivamento, Principais números financeiros e fatores de risco e Compare com o arquivamento anterior; nas páginas de cotação você recebe um resumo das finanças da empresa e um detalhamento do "que está movendo a ação" — tudo somente leitura, com um aviso de que não é recomendação de investimento.
titleTag: >
  O WebBrain lê seus arquivamentos: ações sugeridas para o SEC EDGAR e páginas de mercado - Blog do WebBrain
ogTitle: >
  O WebBrain lê seus arquivamentos: ações sugeridas no EDGAR e no mercado
ogDescription: >
  Resumos de arquivamentos com um clique, principais números financeiros e fatores de risco, comparação com o período anterior via data.sec.gov e resumos de empresa/cotação — somente leitura, no Chrome e no Firefox.
twitterTitle: >
  O WebBrain agora lê seus arquivamentos na SEC
twitterDescription: >
  Abra um 10-K ou uma página de cotação e receba resumos com um clique, números financeiros e fatores de risco, comparação com o ano anterior e "o que está movendo a ação." Somente leitura. Chrome e Firefox.
keywords:
  - WebBrain
  - SEC EDGAR
  - 10-K
  - 10-Q
  - filing
  - risk factors
  - stock
  - quote
  - Yahoo Finance
  - Nasdaq
  - data.sec.gov
  - browser agent
  - Chrome extension
tags:
  - SEC EDGAR
  - finance
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **A quinta fatia da [issue #335](https://github.com/webbrain-one/webbrain/issues/335) é para o setor financeiro.** Abra um 10-K, 10-Q ou 8-K no SEC EDGAR e o painel lateral oferece **Resuma este arquivamento**, **Principais números financeiros e fatores de risco** e — quando a URL do arquivamento contém um CIK — **Compare com o arquivamento anterior**, que busca o histórico de arquivamentos da empresa na API gratuita `data.sec.gov` do EDGAR e lê o documento equivalente do período anterior. Abra uma cotação de ações no Yahoo Finance, Nasdaq, MarketWatch, Google Finance ou em uma página de cotação do WSJ/Bloomberg/Reuters/FT e você recebe **Resuma as finanças desta empresa** e **Arquivamentos recentes e o que está movendo a ação**. Tudo é somente leitura: o WebBrain nunca opera e cada resumo diz claramente que não é recomendação de investimento.
---

## O mesmo padrão, em documentos que importam para o dinheiro

Arquivamentos e páginas de cotação são densos, estruturados e já estão abertos na aba — exatamente o formato para o qual as ações sugeridas existem. A detecção tem forma de URL: páginas de documentos e de navegação do EDGAR e hosts de mercado/cotação. As ações nomeiam a ferramenta de leitura exata e, quando uma API JSON gratuita é confiável, o endpoint exato.

## Arquivamentos do EDGAR

- **Resuma este arquivamento** lê o documento (um arquivamento HTML via `read_page`, um PDF de arquivamento via o redirecionamento `read_pdf`) e devolve o autor do arquivamento, o tipo de formulário e o período, os principais desenvolvimentos comerciais e financeiros, os números-chave e os fatores de risco e processos judiciais — com referências às seções.
- **Principais números financeiros e fatores de risco** lista receita, lucro líquido, caixa e dívida, resultados por segmento e orientações conforme declarado, e depois resume os principais riscos em termos simples, com o período e as unidades em cada número.
- **Compare com o arquivamento anterior** (somente quando a URL do arquivamento expõe um CIK) chama `data.sec.gov/submissions/CIK##########.json` para encontrar o mesmo tipo de formulário do período anterior e relata as variações ano a ano e os riscos novos ou descartados.

## Páginas de cotação e de mercado

- **Resuma as finanças desta empresa** lê a página de cotação e associa o ticker a um CIK via `company_tickers.json` do EDGAR, depois busca os arquivamentos mais recentes e relata o negócio, a tendência de receita e lucro, os números de avaliação na página e os arquivamentos materiais mais recentes.
- **Arquivamentos recentes e o que está movendo a ação** lê o movimento do preço e as notícias na página e pesquisa notícias e arquivamentos recentes da SEC, e então apresenta os catalisadores datados e diz o que não pôde confirmar.

Um *artigo* de notícia geral em um portal de notícias financeiras não é tratado deliberadamente como página de cotação — apenas rotas de dados de mercado e cotação recebem essas ações.

## Somente leitura e honesto

Nada negocia, envia uma ordem ou altera uma página. A API de dados do EDGAR exige um User-Agent com um contato, que os prompts definem. E cada resumo é rotulado como **não é recomendação de investimento**, com os números vinculados à seção de onde vieram, para que você possa verificar antes de agir.

## Disponibilidade

Chrome e Firefox, no WebBrain 50.9.0 e posterior. Esta é a fatia financeira da [issue #335](https://github.com/webbrain-one/webbrain/issues/335); as fatias científica, de programador, de estudante e jurídica foram lançadas antes dela, e médica e patentes estão planejadas em seguida no mesmo padrão.

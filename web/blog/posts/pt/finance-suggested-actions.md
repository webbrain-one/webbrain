---
title: >
  O WebBrain lê suas demonstrações: ações sugeridas para SEC EDGAR e páginas de mercado
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  Abra um 10-K no SEC EDGAR ou uma página de cotação de ações e o painel lateral do WebBrain agora oferece ações financeiras com um clique: resuma a demonstração, extraia os principais dados financeiros e fatores de risco, compare com a demonstração do período anterior pela API de dados do EDGAR e resuma os dados financeiros de uma empresa e o que está movendo a ação.
excerpt: >
  As pílulas de ações sugeridas do WebBrain agora cobrem um vertical financeiro. Em demonstrações no EDGAR você recebe Summarize this filing, Key financials & risk factors e Compare with prior filing; em páginas de cotação você recebe um resumo das finanças da empresa e um detalhamento do "what is moving it" — tudo somente leitura, com um aviso de que não é recomendação de investimento.
titleTag: >
  O WebBrain lê suas demonstrações: ações sugeridas para SEC EDGAR e páginas de mercado - Blog do WebBrain
ogTitle: >
  O WebBrain lê suas demonstrações: ações sugeridas do EDGAR e de mercado
ogDescription: >
  Resumos de demonstrações com um clique, principais dados financeiros e fatores de risco, comparação com o período anterior via data.sec.gov e resumos de empresa/cotação — somente leitura, no Chrome e no Firefox.
twitterTitle: >
  O WebBrain agora lê suas demonstrações na SEC
twitterDescription: >
  Abra um 10-K ou uma página de cotação e receba resumos de demonstrações com um clique, dados financeiros e fatores de risco, comparação com o ano anterior e "what's moving it." Somente leitura. Chrome e Firefox.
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
  **A quinta fatia da [issue #335](https://github.com/webbrain-one/webbrain/issues/335) é para finanças.** Abra um 10-K, 10-Q ou 8-K no SEC EDGAR e o painel lateral oferece **Summarize this filing**, **Key financials & risk factors** e — quando a URL da demonstração traz um CIK — **Compare with prior filing**, que busca o histórico de demonstrações da empresa na API gratuita `data.sec.gov` do EDGAR e lê o documento correspondente do período anterior. Abra uma cotação de ações no Yahoo Finance, Nasdaq, MarketWatch, Google Finance ou em uma página de cotação do WSJ/Bloomberg/Reuters/FT e você recebe **Summarize this company's financials** e **Recent filings & what is moving it**. Tudo é somente leitura: o WebBrain nunca opera, e cada resumo diz com clareza que não é recomendação de investimento.
---

## O mesmo padrão, em documentos que importam para o dinheiro

Demonstrações e páginas de cotação são densas, estruturadas e já estão abertas na aba — exatamente o formato para o qual as ações sugeridas existem. A detecção tem forma de URL: páginas de documentos e de navegação do EDGAR e hosts de mercado/cotação. As ações nomeiam a ferramenta de leitura exata e, quando uma API JSON gratuita é confiável, o endpoint exato.

## Demonstrações no EDGAR

- **Summarize this filing** lê o documento (uma demonstração HTML via `read_page`, um PDF de demonstração via o redirecionamento `read_pdf`) e retorna o declarante, o tipo de formulário e o período, os principais desenvolvimentos operacionais e financeiros, os números-chave e os fatores de risco e processos judiciais — com referências às seções.
- **Key financials & risk factors** lista receita, lucro líquido, caixa e dívida, resultados por segmento e orientações conforme declarados, e depois resume os riscos principais em termos simples, com o período e as unidades em cada número.
- **Compare with prior filing** (somente quando a URL da demonstração expõe um CIK) chama `data.sec.gov/submissions/CIK##########.json` para encontrar o mesmo tipo de formulário do período anterior e relata as variações ano a ano e os riscos novos ou descartados.

## Páginas de cotação e de mercado

- **Summarize this company's financials** lê a página de cotação e associa o ticker a um CIK pelo `company_tickers.json` do EDGAR, depois busca as demonstrações mais recentes e relata o negócio, a tendência de receita e lucro, os números de valuation na página e as demonstrações materiais mais recentes.
- **Recent filings & what is moving it** lê o movimento do preço e as notícias na página e pesquisa notícias e demonstrações recentes da SEC, e então apresenta os catalisadores datados e diz o que não conseguiu confirmar.

Um *artigo* de notícia geral em um portal de notícias financeiras não é tratado deliberadamente como página de cotação — somente as rotas de dados de mercado e de cotação recebem essas ações.

## Somente leitura, e honesto

Nada opera, envia uma ordem ou altera uma página. A API de dados do EDGAR exige um User-Agent com um contato, o que os prompts definem. E cada resumo é rotulado **not investment advice**, com os números vinculados à seção de onde vieram, para que você possa verificar antes de agir.

## Disponibilidade

Chrome e Firefox, no WebBrain 50.9.0 e posterior. Esta é a fatia financeira da [issue #335](https://github.com/webbrain-one/webbrain/issues/335); as fatias científica, de programador, de estudante e jurídica foram lançadas antes dela, e médica e patentes estão planejadas em seguida, no mesmo padrão.

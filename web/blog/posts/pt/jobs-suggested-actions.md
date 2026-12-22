---
title: >
  O WebBrain lê vagas de emprego: ações sugeridas para Indeed, Greenhouse, Lever, Workday e LinkedIn
slug: jobs-suggested-actions
sortOrder: -307
date: 2026-12-14
readTime: 4 min read
description: >
  Abra uma vaga de emprego no Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs ou Glassdoor e o painel lateral do WebBrain agora oferece ações com um clique: resuma a vaga e compare com o seu perfil salvo, extraia salário e requisitos, rascunhe uma candidatura personalizada, classifique uma lista de vagas, ou pesquise a empresa.
excerpt: >
  As pílulas de ações sugeridas do WebBrain agora cobrem o vertical de empregos/recrutamento. Numa vaga você obtém Resumir esta vaga e comparar comigo, Extrair salário/requisitos/benefícios e Rascunhar uma candidatura personalizada; numa lista de um board você obtém Classificar estas vagas; e em páginas de empresa ou avaliações você obtém Pesquisar esta empresa — tudo somente leitura, e ele nunca se candidata por você.
titleTag: >
  Ações sugeridas para vagas de emprego e páginas de empresa - Blog do WebBrain
ogTitle: >
  O WebBrain lê vagas: correspondência, salário, candidaturas e pesquisa de empresas
ogDescription: >
  Resumos de vagas com um clique comparados ao seu perfil, extração de salário e requisitos, rascunhos de candidaturas personalizadas, classificação de vagas e pesquisa de empresas — somente leitura, no Chrome e no Firefox.
twitterTitle: >
  O WebBrain agora lê vagas de emprego
twitterDescription: >
  Vagas no Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs e Glassdoor agora têm ações com um clique de correspondência, salário/requisitos, rascunho de candidatura e pesquisa de empresa. Somente leitura. Chrome e Firefox.
keywords:
  - WebBrain
  - jobs
  - recruiting
  - Indeed
  - Greenhouse
  - Lever
  - Workday
  - LinkedIn Jobs
  - Glassdoor
  - job application
  - salary
  - browser agent
  - Chrome extension
tags:
  - jobs
  - recruiting
  - LinkedIn
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **A oitava fatia da [issue #335](https://github.com/webbrain-one/webbrain/issues/335) é para a busca de emprego.** Abra uma vaga no Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs ou Glassdoor e o painel lateral oferece **Resumir esta vaga e comparar comigo** — ele lê o cargo e os requisitos e os compara ao seu perfil salvo, apontando onde você corresponde e onde não — **Extrair salário, requisitos e benefícios**, e **Rascunhar uma candidatura personalizada** que mapeia a sua experiência à redação deles sem nunca preencher um formulário. Numa lista de vagas de um board ou numa página de busca você obtém **Classificar estas vagas para mim**, e numa página de empresa ou de avaliações você obtém **Pesquisar esta empresa**. Tudo é somente leitura: o WebBrain nunca se candidata, envia, segue ou envia mensagens em seu nome.
---

## O mesmo padrão, na busca de emprego

Uma vaga é uma página cheia de requisitos que você quer verificar contra si mesmo, e um board é uma lista que você quer triar. A detecção tem formato de URL nos principais boards de acompanhamento de candidatos e no LinkedIn, e cada ação lê a aba aberta — os boards bloqueiam bots contra requisições simples, então a sessão do navegador que faz a leitura é o ponto.

## Uma vaga

- **Resumir esta vaga e comparar comigo** apresenta o cargo, a empresa, a localização e o modelo de trabalho, a senioridade, e os requisitos obrigatórios e desejáveis, e depois os compara ao seu perfil salvo e lista as lacunas.
- **Extrair salário, requisitos e benefícios** extrai a faixa salarial e a moeda (ou informa que não está indicada), as habilidades e a experiência exigidas, a formação, os benefícios e o equity, e quaisquer etapas ou prazos de candidatura, citando a própria redação da vaga.
- **Rascunhar uma candidatura personalizada** escreve uma breve carta de apresentação e alguns tópicos de currículo que mapeiam a sua experiência aos requisitos deles usando as palavras-chave da vaga — apenas como texto. Ele não digita no formulário nem envia, a menos que você peça.

## Uma lista, ou uma empresa

- Numa lista de vagas de um board ou numa página de busca, **Classificar estas vagas para mim** tria as vagas visíveis pela aderência ao seu perfil, ao cargo, à localização/modelo de trabalho e ao salário, e sinaliza duplicatas e republicações de agências.
- Numa página de empresa do LinkedIn ou em avaliações do Glassdoor, **Pesquisar esta empresa** resume o que ela faz, seu tamanho e financiamento, sua cultura e o sentimento das avaliações com citações representativas, e o que investigar numa entrevista.

As páginas de perfil `/in/` do LinkedIn mantêm a ação existente **Pesquisar esta pessoa**, para que pessoas e vagas não colidam.

## Somente leitura por design

Nada aqui se candidata, envia, segue ou envia mensagens. A candidatura é um rascunho que você pode editar, porque um agente que envia automaticamente uma candidatura de emprego é um passivo, não um recurso.

## Disponibilidade

Chrome e Firefox, no WebBrain 50.10.1 e posterior. Esta é a fatia de empregos da [issue #335](https://github.com/webbrain-one/webbrain/issues/335); as fatias científica, programador, estudante, jurídica, médica, financeira e de patentes foram lançadas antes dela, e imobiliário, notícias, viagens e suporte estão planejados para a sequência, no mesmo padrão.

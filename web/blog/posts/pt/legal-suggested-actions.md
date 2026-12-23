---
title: >
  WebBrain para advogados: ações sugeridas para decisões judiciais, andamentos, leis e projetos de lei
slug: legal-suggested-actions
sortOrder: -303
date: 2026-12-14
readTime: 4 min read
description: >
  Abra uma decisão judicial, um andamento processual, uma lei ou um projeto de lei e o painel lateral do WebBrain agora oferece ações jurídicas com um clique: resuma o caso, encontre precedentes e decisões similares, extraia as fontes nas quais se apoia, resuma o andamento e os prazos, verifique o texto atual de uma lei ou resuma um projeto de lei e seu status.
excerpt: >
  As pílulas de ações sugeridas do WebBrain agora cobrem um vertical jurídico. Em decisões você recebe Resuma este caso, Encontrar precedentes e Extrair citações principais; andamentos recebem um resumo de prazos; leis e projetos de lei recebem resumos do texto atual e do status — tudo somente leitura, com um aviso de que não é aconselhamento jurídico.
titleTag: >
  WebBrain para advogados: ações sugeridas para decisões judiciais, andamentos, leis e projetos de lei - Blog do WebBrain
ogTitle: >
  WebBrain para advogados: ações de caso, andamento, lei e projeto de lei
ogDescription: >
  Resumos de casos com um clique, busca de precedentes, extração de citações, prazos de andamentos, atualização de leis e status de projetos de lei — somente leitura, no Chrome e no Firefox.
twitterTitle: >
  O WebBrain agora lê a lei com você
twitterDescription: >
  Decisões judiciais, andamentos, leis e projetos de lei agora têm ações com um clique de resumo, precedente, citação, prazo e status. Somente leitura. Chrome e Firefox.
keywords:
  - WebBrain
  - legal
  - court opinion
  - case law
  - CourtListener
  - Google Scholar Case Law
  - Cornell LII
  - docket
  - statute
  - bill
  - precedent
  - browser agent
  - Chrome extension
tags:
  - CourtListener
  - case law
  - legal
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **A quarta fatia da [issue #335](https://github.com/webbrain-one/webbrain/issues/335) é para o trabalho jurídico.** Abra uma decisão judicial no CourtListener, Google Scholar Case Law, Cornell LII ou Justia e o painel lateral oferece **Resuma este caso**, **Encontrar precedentes e casos similares** e **Extrair citações principais**. Um andamento processual recebe **Resumir o andamento e os prazos**. Uma lei ou regulamento — eCFR, Cornell LII, EUR-Lex, legislation.gov.uk, Legifrance — recebe **Resumir esta lei e o texto atual**. Um projeto de lei no congress.gov recebe **Resumir este projeto de lei e o status**. Tudo é somente leitura: o WebBrain nunca protocola, assina ou altera uma página, e todo resumo traz um aviso simples de "não é aconselhamento jurídico".
---

## Mesmo padrão, apostas mais altas

Páginas jurídicas são um encaixe natural para ações sugeridas porque o trabalho é repetitivo e a fonte já está aberta na aba: ler uma decisão, extrair a decisão central, encontrar o que a cita, anotar os prazos. A detecção tem formato de URL (tribunais, sites de jurisprudência, repositórios de leis, legislativos), e as ações nomeiam a ferramenta de leitura exata para que um modelo pequeno possa executá-las.

## Decisões judiciais e jurisprudência

- **Resuma este caso** lê a decisão (uma decisão em PDF passa pelo mesmo caminho `read_pdf` dos PDFs de artigos acadêmicos) e retorna as partes e o estágio processual, as questões jurídicas, a decisão central e o raciocínio decisivo, eventual voto dissidente ou concorrente, e a disposição final — com referências de página ou seção.
- **Encontrar precedentes e casos similares** extrai o nome do caso, a citação e as questões, depois busca jurisprudência no CourtListener e no Google Scholar, agrupando o que encontra por como incide sobre a questão (a favor, em sentido contrário, fundacional).
- **Extrair citações principais** lista os casos, leis e regulamentos nos quais o documento se apoia e o que cada um sustenta, sinalizando tudo que a página marca como superado, emendado ou revogado.

## Andamentos, leis e projetos de lei

- Um andamento do CourtListener recebe **Resumir o andamento e os prazos**: uma leitura cronológica de petições e decisões, o estágio atual, as partes e seus advogados, e as próximas datas, com lacunas apontadas quando o andamento não está totalmente carregado.
- Leis e regulamentos recebem **Resumir esta lei e o texto atual**: jurisdição e citação, o que a disposição exige, termos definidos, exceções e penalidades, e a data de vigência ou emenda na página — e ele diz qual versão leu em vez de afirmar que a lei está atualizada.
- Projetos de lei recebem **Resumir este projeto de lei e o status**: título, autores, etapa legislativa e última ação, principais disposições e distribuições a comissões.

## Por que nenhum citator, e por que ele é honesto

As duas partes difíceis da pesquisa jurídica — se isto ainda é boa lei, e quais são os históricos editoriais — normalmente exigem um citator pago (KeyCite, Shepard's) ou a API do CourtListener, que agora exige um token. O WebBrain não finge. A ação de precedentes usa a busca de jurisprudência renderizada pelo navegador, e os prompts dizem com clareza que o tratamento posterior não foi verificado e que a atualização da lei não foi checada de forma independente. Todo resumo é rotulado **não é aconselhamento jurídico**.

## Somente leitura, e seguro

Nada protocola um documento, assina qualquer coisa, envia um formulário ou edita uma página. Execuções jurídicas ficam no modo Ask, e tudo o que é lido é tratado como conteúdo não confiável, de modo que uma petição ou decisão que esconda texto imperativo não consegue direcionar o agente.

## Disponibilidade

Chrome e Firefox, no WebBrain 50.9.0 e posterior. Esta é a fatia jurídica da [issue #335](https://github.com/webbrain-one/webbrain/issues/335); as fatias científica, de programador e de estudante foram lançadas antes dela, e finanças, medicina e patentes estão planejadas em seguida no mesmo padrão.

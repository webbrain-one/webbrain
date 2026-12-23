---
title: >
  O WebBrain lê o armário de remédios: ações sugeridas para bulas, compostos e páginas de saúde
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  Abra uma bula de medicamento da FDA no DailyMed, um composto no PubChem, uma página de condição do MedlinePlus ou orientações do CDC/WHO e o painel lateral do WebBrain agora oferece ações médicas de um clique: resumir a bula, extrair efeitos colaterais e interações, resumir um composto, explicar uma condição em linguagem simples ou resumir orientações de saúde pública.
excerpt: >
  As pílulas de ações sugeridas do WebBrain agora cobrem um vertical médico. Nas bulas do DailyMed você obtém Resumir esta bula e Efeitos colaterais e interações; compostos do PubChem ganham um resumo com fórmula e perigos; páginas do MedlinePlus ganham uma explicação em linguagem simples; e orientações do CDC/WHO ganham um resumo datado — tudo somente leitura, com o aviso de que não é aconselhamento médico.
titleTag: >
  O WebBrain lê o armário de remédios: ações sugeridas para bulas, compostos e páginas de saúde - Blog do WebBrain
ogTitle: >
  WebBrain para a saúde: bulas, compostos, condições e orientações
ogDescription: >
  Resumos de bula em um clique, efeitos colaterais e interações, resumos de compostos via PubChem, explicações de condições em linguagem simples e resumos de orientações do CDC/WHO — somente leitura, no Chrome e no Firefox.
twitterTitle: >
  O WebBrain agora lê o armário de remédios
twitterDescription: >
  Bulas do DailyMed, compostos do PubChem, páginas do MedlinePlus e orientações do CDC/WHO agora recebem resumos e explicações de um clique, somente leitura. Chrome e Firefox.
keywords:
  - WebBrain
  - DailyMed
  - PubChem
  - MedlinePlus
  - drug label
  - FDA
  - side effects
  - interactions
  - CDC
  - WHO
  - browser agent
  - Chrome extension
tags:
  - DailyMed
  - PubChem
  - MedlinePlus
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **A sexta fatia da [issue #335](https://github.com/webbrain-one/webbrain/issues/335) é para referência médica.** Abra uma bula de medicamento da FDA no DailyMed e o painel lateral oferece **Resumir esta bula** e **Efeitos colaterais e interações**. Um composto do PubChem ganha **Resumir este composto**, extraindo a fórmula e as propriedades calculadas da API gratuita do PubChem. Uma página de enciclopédia ou de informação sobre medicamentos do MedlinePlus ganha **Explicar esta condição** em linguagem simples. Páginas do CDC e do WHO ganham **Resumir esta orientação** com o órgão emissor e a data. Tudo é somente leitura — o WebBrain nunca medica, prescreve ou diagnostica — e cada resumo diz com clareza que não é aconselhamento médico.
---

## O mesmo padrão, em documentos de referência

Bulas, registros de compostos e páginas de enciclopédia de saúde são longos, estruturados e já estão abertos — exatamente para o que as ações sugeridas servem. A detecção tem forma de URL e, onde existe uma API gratuita e confiável (a PUG REST do PubChem), o prompt a nomeia; o resto lê a página diretamente.

## Bulas de medicamentos (DailyMed)

- **Resumir esta bula** lê a bula (uma bula em PDF passa pelo mesmo caminho `read_pdf` dos PDFs em papel) e informa o medicamento e a força/forma, as indicações aprovadas, a posologia, as contraindicações, os avisos importantes, as interações notáveis e as populações especiais, cada um vinculado à sua seção.
- **Efeitos colaterais e interações** extrai as reações adversas comuns e graves, qualquer aviso em caixa (boxed warning), as contraindicações e as interações clinicamente importantes, junto com o que observar.

## Compostos (PubChem)

**Resumir este composto** lê a página do PubChem e chama o endpoint gratuito PUG REST para fórmula molecular, peso e estrutura, e então informa identidade, usos e os principais perigos da página — como uma orientação rápida, não um substituto para a ficha completa de dados de segurança.

## Condições e orientações

- Uma página de enciclopédia ou de informação sobre medicamentos do MedlinePlus ganha **Explicar esta condição**: o que é, causas e fatores de risco, sintomas, como é diagnosticada e tratada, e quando procurar atendimento — em linguagem simples.
- Páginas do CDC e do WHO ganham **Resumir esta orientação**: o órgão emissor e a data, a quem se aplica, as recomendações principais e quaisquer ressalvas ou a força da evidência.

## Somente leitura e honesto sobre o que não é

Nada aqui medica, prescreve ou diagnostica. Cada ação é Ask-mode e somente leitura, e cada uma traz o aviso de **não é aconselhamento médico**, que diz para você confirmar com um profissional de saúde. O ClinicalTrials.gov já é tratado pelo vertical de artigos científicos, então não se repete aqui.

## Disponibilidade

Chrome e Firefox, no WebBrain 50.10.0 e posterior. Esta é a fatia médica da [issue #335](https://github.com/webbrain-one/webbrain/issues/335); as fatias científica, de programador, de estudante, jurídica e financeira foram lançadas antes, e patents está planejado em seguida no mesmo padrão.

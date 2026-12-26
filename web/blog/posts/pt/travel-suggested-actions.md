---
title: >
  O WebBrain planeja a viagem: ações sugeridas para voos, hotéis e roteiros
slug: travel-suggested-actions
sortOrder: -310
date: 2026-12-14
readTime: 4 min read
description: >
  Abra um voo, hotel ou aluguel no Booking.com, Expedia, Kayak, Skyscanner, Airbnb ou Google Travel e o painel lateral do WebBrain agora oferece ações de viagem em um clique: resuma a opção e suas taxas, explique as regras de tarifa e cancelamento, compare com alternativas ou resuma uma confirmação e seus prazos.
excerpt: >
  As pílulas de ações sugeridas do WebBrain agora cobrem um vertical de viagens. Em um voo ou hotel você obtém Resumir esta opção, Explicar regras de tarifa e cancelamento e Comparar com alternativas; em uma confirmação você obtém um resumo completo do roteiro e os principais prazos — tudo somente leitura, e ele nunca reserva ou paga.
titleTag: >
  O WebBrain planeja a viagem: ações sugeridas para voos, hotéis e roteiros - Blog do WebBrain
ogTitle: >
  O WebBrain lê a sua viagem: opções, regras de tarifa, comparáveis e roteiros
ogDescription: >
  Resumos de opções de viagem em um clique, explicadores de tarifa e cancelamento, buscas de comparáveis e resumos de roteiro/prazos no Booking, Expedia, Kayak, Airbnb e mais — somente leitura, no Chrome e no Firefox.
twitterTitle: >
  O WebBrain agora planeja a viagem
twitterDescription: >
  Booking, Expedia, Kayak, Skyscanner, Airbnb e Google Travel agora têm ações de um clique para resumir, regras de tarifa, comparar e roteiros. Somente leitura. Chrome e Firefox.
keywords:
  - WebBrain
  - travel
  - Booking.com
  - Expedia
  - Kayak
  - Skyscanner
  - Airbnb
  - flight
  - hotel
  - cancellation
  - itinerary
  - browser agent
  - Chrome extension
tags:
  - travel
  - Booking.com
  - Airbnb
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **A décima primeira fatia da [issue #335](https://github.com/webbrain-one/webbrain/issues/335) é para viagens.** Abra um voo, hotel ou aluguel no Booking.com, Expedia, Kayak, Skyscanner, Airbnb, Hotels.com, TripAdvisor, Priceline, Agoda ou Google Travel e o painel lateral oferece **Resumir esta opção** (preço e o que ele cobre, datas, rota ou localização, tipo de quarto ou assento e as taxas adicionadas no checkout), **Explicar regras de tarifa e cancelamento** (prazos e taxas de alteração e cancelamento, reembolsabilidade, bagagem, depósitos) e **Comparar com alternativas** (uma busca de comparáveis renderizada para as mesmas datas). Em uma página de confirmação ou roteiro você obtém **Resumir este roteiro** e **Principais detalhes e prazos**. Tudo é somente leitura: o WebBrain nunca reserva, paga ou toca nos seus dados de pagamento, e sinaliza que os preços exibidos podem mudar.
---

## O mesmo padrão, no labirinto do checkout

Os sites de viagem são onde o preço anunciado e o preço real divergem, e onde as letras miúdas do cancelamento decidem a viagem. Eles também são fortemente bloqueados para bots em um fetch simples, então cada ação lê a aba aberta com `read_page` e usa `research_url` para comparáveis — sem API JSON. A detecção separa uma opção individual, uma lista de busca e uma página de confirmação.

## Uma opção

- **Resumir esta opção** informa o preço e a moeda e o que cobrem, as datas ou horários, a rota ou localização, as escalas ou detalhes do check-in, o tipo de quarto ou assento, qualquer pontuação de avaliação e os extras inclusos versus pagos — bagagem, impostos, taxas de resort — citando a página e observando que o preço pode mudar.
- **Explicar regras de tarifa e cancelamento** extrai os prazos e taxas de alteração e cancelamento, a reembolsabilidade, as regras de no-show, os termos de bagagem e depósito e os horários de check-in, citando a redação exata da política e sinalizando o que não for óbvio.
- **Comparar com alternativas** busca no mesmo site opções comparáveis nas suas datas e pondera o preço total, o horário, a localização e a flexibilidade, recomendando o melhor custo-benefício com as contrapartidas.

## Uma confirmação

Em uma confirmação de reserva ou roteiro, **Resumir este roteiro** lista cada trecho ou hospedagem com datas, horários, números de confirmação e totais, e **Principais detalhes e prazos** destaca os horários de check-in e embarque, os prazos de cancelamento e alteração, as datas de vencimento de pagamento e quaisquer documentos ou ações necessários.

## Somente leitura, e não reserva

Nada aqui reserva, paga ou insere um cartão — o momento em que um agente clica em "reserve" é o momento que você não pretendia. Os preços são rotulados como exibidos e sujeitos a alteração, e as raízes de portais e hosts parecidos não recebem ações de viagem.

## Disponibilidade

Chrome e Firefox, no WebBrain 50.10.1 e posterior. Esta é a fatia de viagens da [issue #335](https://github.com/webbrain-one/webbrain/issues/335); as fatias científica, programador, estudante, jurídica, médica, financeira, patentes, emprego, imóveis e notícias foram lançadas antes dela, e o próximo suporte está planejado no mesmo padrão.

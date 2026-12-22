---
title: >
  WebBrain lit vos dépôts : actions suggérées pour SEC EDGAR et pages de marché
slug: finance-suggested-actions
sortOrder: -304
date: 2026-12-14
readTime: 4 min read
description: >
  Ouvrez un 10-K sur SEC EDGAR ou une page de cotation boursière et le panneau latéral de WebBrain propose désormais des actions financières en un clic : résumer le dépôt, extraire les données financières clés et les facteurs de risque, comparer avec le dépôt précédent via l'API de données d'EDGAR, et résumer les finances d'une entreprise et ce qui fait bouger le titre.
excerpt: >
  Les pastilles d'actions suggérées de WebBrain couvrent désormais un vertical financier. Sur les dépôts EDGAR, vous obtenez Summarize this filing, Key financials & risk factors, et Compare with prior filing ; sur les pages de cotation, vous obtenez un résumé financier de l'entreprise et une ventilation « what is moving it » — tout en lecture seule, avec un avertissement de non-conseil en investissement.
titleTag: >
  Actions suggérées pour les dépôts SEC et les cotations de marché — Blog WebBrain
ogTitle: >
  WebBrain lit vos dépôts : actions suggérées EDGAR et marché
ogDescription: >
  Résumés de dépôts en un clic, données financières clés et facteurs de risque, comparaison avec la période précédente via data.sec.gov, et résumés entreprise/cotation — en lecture seule, dans Chrome et Firefox.
twitterTitle: >
  WebBrain lit désormais vos dépôts SEC
twitterDescription: >
  Ouvrez un 10-K ou une page de cotation et obtenez des résumés de dépôts en un clic, les données financières et facteurs de risque, la comparaison avec l'année précédente et « what's moving it. » Lecture seule. Chrome et Firefox.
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
  **Le cinquième volet du [numéro #335](https://github.com/webbrain-one/webbrain/issues/335) est dédié à la finance.** Ouvrez un 10-K, 10-Q ou 8-K sur SEC EDGAR et le panneau latéral propose **Summarize this filing**, **Key financials & risk factors**, et — lorsque l'URL du dépôt contient un CIK — **Compare with prior filing**, qui extrait l'historique des dépôts de l'entreprise depuis l'API gratuite `data.sec.gov` d'EDGAR et lit le document de la période précédente correspondant. Ouvrez une cotation boursière sur Yahoo Finance, Nasdaq, MarketWatch, Google Finance ou une page de cotation WSJ/Bloomberg/Reuters/FT et vous obtenez **Summarize this company's financials** et **Recent filings & what is moving it**. Tout est en lecture seule : WebBrain ne trade jamais, et chaque résumé indique clairement qu'il ne s'agit pas d'un conseil en investissement.
---

## Le même pattern, sur des documents qui comptent pour l'argent

Les dépôts et les pages de cotation sont denses, structurés et déjà ouverts dans l'onglet — exactement la forme pour laquelle les actions suggérées sont conçues. La détection est basée sur l'URL : pages de documents et de navigation EDGAR, et hôtes de marché/cotation. Les actions nomment l'outil de lecture exact et, là où une API JSON gratuite est fiable, l'endpoint exact.

## Dépôts EDGAR

- **Summarize this filing** lit le document (un dépôt HTML via `read_page`, un PDF de dépôt via la redirection `read_pdf`) et retourne le déposant, le type de formulaire et la période, les développements commerciaux et financiers significatifs, les chiffres clés, et les facteurs de risque et procédures juridiques — avec des références de section.
- **Key financials & risk factors** énumère le chiffre d'affaires, le résultat net, la trésorerie et la dette, les résultats par segment et les prévisions tels qu'indiqués, puis résume les principaux risques en termes simples, avec la période et les unités pour chaque chiffre.
- **Compare with prior filing** (uniquement lorsque l'URL du dépôt expose un CIK) appelle `data.sec.gov/submissions/CIK##########.json` pour trouver le même type de formulaire pour la période précédente et rapporte les variations annuelles ainsi que les risques nouveaux ou supprimés.

## Pages de cotation et de marché

- **Summarize this company's financials** lit la page de cotation et associe le ticker à un CIK via `company_tickers.json` d'EDGAR, puis extrait les derniers dépôts, et rapporte l'activité, la tendance du chiffre d'affaires et des bénéfices, les chiffres de valorisation sur la page, et les dépôts significatifs les plus récents.
- **Recent filings & what is moving it** lit le mouvement de cours et les actualités sur la page et recherche les actualités récentes et les dépôts SEC, puis expose les catalyseurs datés et indique ce qu'il n'a pas pu confirmer.

Un *article* d'actualité général sur un hôte d'informations financières n'est délibérément pas traité comme une page de cotation — seules les routes de données de marché et de cotation bénéficient de ces actions.

## En lecture seule, et honnête

Rien ne trade, ne passe d'ordre, ni ne modifie une page. L'API de données d'EDGAR exige un User-Agent avec un contact, que les prompts définissent. Et chaque résumé est étiqueté **not investment advice**, avec des chiffres liés à la section dont ils proviennent, afin que vous puissiez vérifier avant d'agir.

## Disponibilité

Chrome et Firefox, dans WebBrain 50.9.0 et ultérieur. C'est le volet financier du [numéro #335](https://github.com/webbrain-one/webbrain/issues/335) ; les volets scientifique, développeur, étudiant et juridique ont été livrés avant, et médical et brevets sont prévus ensuite avec le même pattern.

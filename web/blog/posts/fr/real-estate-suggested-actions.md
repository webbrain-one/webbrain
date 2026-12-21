---
title: >
  WebBrain vous guide dans une annonce : actions suggérées pour les portails immobiliers
slug: real-estate-suggested-actions
sortOrder: -308
date: 2026-12-14
readTime: 4 min read
description: >
  Ouvrez une annonce immobilière sur Zillow, Redfin, Realtor, Rightmove, Idealista, Hepsiemlak ou Sahibinden et le panneau latéral de WebBrain propose désormais des actions immobilières en un clic : résumer l'annonce, estimer la valeur et repérer les signaux d'alerte, comparer avec les annonces à proximité, ou classer une recherche de plusieurs annonces.
excerpt: >
  Les pastilles d'actions suggérées de WebBrain couvrent désormais un vertical immobilier. Sur une annonce, vous obtenez Résumer cette annonce, Estimer la valeur et repérer les signaux d'alerte et Comparer avec les annonces à proximité ; sur la page de recherche d'un portail, vous obtenez Classer ces annonces pour moi — tout en lecture seule, et WebBrain ne contacte jamais un agent à votre place.
titleTag: >
  WebBrain vous guide dans une annonce : actions suggérées pour les portails immobiliers - Blog WebBrain
ogTitle: >
  WebBrain lit les annonces immobilières : résumé, valeur, signaux d'alerte, comparables
ogDescription: >
  Résumés d'annonces en un clic, lectures de valeur et de signaux d'alerte, comparables à proximité et classements d'annonces sur Zillow, Redfin, Rightmove, Idealista, Hepsiemlak et plus — en lecture seule, dans Chrome et Firefox.
twitterTitle: >
  WebBrain lit désormais les annonces immobilières
twitterDescription: >
  Les annonces de Zillow, Redfin, Rightmove, Idealista, Hepsiemlak et Sahibinden bénéficient désormais d'actions en un clic : résumé, valeur/signaux d'alerte, comparables et classement. Lecture seule. Chrome et Firefox.
keywords:
  - WebBrain
  - real estate
  - Zillow
  - Redfin
  - Realtor
  - Rightmove
  - Zoopla
  - Idealista
  - Hepsiemlak
  - Sahibinden
  - listing
  - browser agent
  - Chrome extension
tags:
  - real estate
  - Zillow
  - Rightmove
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **La neuvième tranche de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) concerne la recherche de logement.** Ouvrez une annonce sur Zillow, Redfin, Realtor, Trulia, Rightmove, Zoopla, Idealista, SeLoger, Hepsiemlak, Sahibinden ou Emlakjet et le panneau latéral propose **Résumer cette annonce** (prix, chambres et salles de bains, surface, caractéristiques, historique des prix et frais, cités depuis la page), **Estimer la valeur et repérer les signaux d'alerte** (historique des prix, prix au mètre carré, réserves sur l'état et les coûts, plus ce qu'il faut vérifier) et **Comparer avec les annonces à proximité** (une recherche de comparables affichée sur le même portail). Sur une page de recherche ou de catégorie d'un portail, vous obtenez **Classer ces annonces pour moi**. Tout est en lecture seule : WebBrain ne contacte jamais un agent, ne réserve pas de visite et ne modifie rien, et la lecture de valeur est présentée comme n'étant pas une évaluation.
---

## Le même schéma, sur le plus gros achat

Les portails sont denses, spécifiques à chaque région et pour la plupart fermés aux bots pour un simple fetch — les actions lisent donc l'onglet ouvert avec `read_page` et utilisent `research_url` pour les comparables, plutôt qu'une API JSON. La détection repose sur la forme de l'URL sur les portails américains, britanniques, européens et turcs, et elle distingue une annonce unique d'une page de recherche pour que vous obteniez la bonne option.

## Une annonce unique

- **Résumer cette annonce** indique le prix demandé et la devise, le type de bien, les chambres et salles de bains, la surface habitable et la surface du terrain, l'emplacement, l'année de construction, les caractéristiques clés, l'ancienneté de l'annonce et les changements de prix, ainsi que les frais de copropriété, taxes ou autres coûts affichés — en citant les chiffres.
- **Estimer la valeur et repérer les signaux d'alerte** compare le prix demandé à l'historique des prix et au prix au mètre carré éventuel, signale une durée de mise en vente anormalement longue, des baisses répétées, des réserves d'occupation ou d'état et les appels de fonds spéciaux, et énumère ce qu'il faut vérifier sur place ou dans les documents. C'est une lecture approximative, pas une évaluation.
- **Comparer avec les annonces à proximité** reprend l'adresse, le prix, la surface et le type et cherche sur le portail des comparables proches, puis indique si le prix demandé semble élevé, dans la moyenne ou bas — pas une expertise officielle.

## Une recherche de plusieurs annonces

Sur une page de recherche ou de catégorie d'un portail, **Classer ces annonces pour moi** trie les annonces visibles selon leur adéquation à vos critères enregistrés (prix, surface, chambres/salles de bains, quartier, trajet), signale les annonces obsolètes ou en double et recommande celles à regarder en premier.

## En lecture seule, et clair sur les limites

Rien ne contacte d'agent, n'envoie de demande de renseignements ni ne réserve de visite. Les lectures de prix et de valeur sont présentées comme des lectures approximatives, pas comme des conseils financiers, et la racine d'un portail ou un hôte similaire ne reçoit aucune action immobilière.

## Disponibilité

Chrome et Firefox, dans WebBrain 50.10.1 et versions ultérieures. C'est la tranche immobilière de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ; les tranches scientifique, développeur, étudiant, juridique, médicale, financière, brevets et emploi sont sorties avant elle, et actualités, voyages et support sont prévus ensuite sur le même schéma.

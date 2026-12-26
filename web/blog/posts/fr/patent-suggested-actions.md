---
title: >
  WebBrain lit les brevets : actions suggérées pour Google Patents, Espacenet et l'USPTO
slug: patent-suggested-actions
sortOrder: -306
date: 2026-12-14
readTime: 4 min read
description: >
  Ouvrez un brevet sur Google Patents, Espacenet, FreePatentsOnline ou l'USPTO et le panneau latéral de WebBrain propose désormais des actions brevet en un clic : résumer le brevet, trouver l'art antérieur et les brevets similaires, et extraire les revendications et le statut juridique.
excerpt: >
  Les pastilles d'actions suggérées de WebBrain couvrent désormais une verticale brevets. Un clic résume un brevet avec ses identifiants, ses parties, ses dates et ses revendications indépendantes, recherche l'art antérieur sur Espacenet et Google Patents, ou liste les revendications et le statut juridique affiché par la page — le tout en lecture seule, avec un avertissement précisant qu'il ne s'agit pas d'un avis juridique.
titleTag: >
  WebBrain lit les brevets : actions suggérées pour Google Patents, Espacenet et l'USPTO - Blog WebBrain
ogTitle: >
  WebBrain lit les brevets : résumé, art antérieur, revendications et statut
ogDescription: >
  Résumés de brevets en un clic, recherches d'art antérieur sur Espacenet et Google Patents, et extraction des revendications/statut juridique — en lecture seule, dans Chrome et Firefox.
twitterTitle: >
  WebBrain lit désormais les brevets
twitterDescription: >
  Les pages Google Patents, Espacenet et USPTO bénéficient désormais d'actions en un clic pour résumer, rechercher l'art antérieur et extraire les revendications/le statut. Lecture seule. Chrome et Firefox.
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
  **Le septième volet de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) est consacré aux brevets.** Ouvrez un brevet sur Google Patents, Espacenet, FreePatentsOnline ou l'USPTO et le panneau latéral propose **Résumer ce brevet** (identifiants, cessionnaire et inventeurs, dates, domaine technique, le problème qu'il résout et une lecture en langage simple des revendications indépendantes), **Trouver l'art antérieur et les brevets similaires** (une recherche rendue sur Espacenet et Google Patents) et **Extraire les revendications et le statut juridique** (les revendications indépendantes mot pour mot plus le statut rapporté par la page). Tout est en lecture seule : WebBrain ne dépose ni ne modifie jamais rien, et chaque résumé indique clairement qu'il ne s'agit pas d'un avis juridique sur la portée ou la validité.
---

## Le même modèle, sur les documents les plus denses qui soient

Les brevets sont la page ultime du « lis-moi ce mur de texte » : une page de garde d'identifiants et de dates, puis une section de revendications rédigée en langage juridique, puis un mémoire descriptif. La détection a la forme d'une URL — les bases de données de brevets et l'USPTO — et les actions lisent la page ouverte et, pour l'art antérieur, utilisent la recherche de brevets rendue par le navigateur plutôt qu'une API JSON fragile.

## Ce que vous obtenez

- **Résumer ce brevet** indique le titre, les numéros de publication et de dépôt, le cessionnaire et les inventeurs, les dates de dépôt et de priorité, le domaine technique, le problème, et un résumé en langage simple des revendications indépendantes, en citant les numéros de revendication sur lesquels il s'appuie. Un PDF de brevet passe par le même chemin `read_pdf` que les PDF d'articles et d'étiquettes.
- **Trouver l'art antérieur et les brevets similaires** extrait le titre, la classification et les revendications, puis recherche sur Espacenet et Google Patents et regroupe les documents antérieurs ou liés avec leurs numéros de publication et liens — présenté comme une recherche de départ, et non comme un avis formel sur l'art antérieur.
- **Extraire les revendications et le statut juridique** reproduit intégralement les revendications indépendantes, résume les revendications dépendantes et indique le statut affiché par la page (actif, expiré, abandonné, en attente) avec les événements de famille et de maintenance, en précisant qu'il n'a pas été vérifié de manière indépendante.

## En lecture seule et honnête sur les limites

La portée et la validité d'un brevet sont des questions juridiques, aussi chaque action précise qu'il ne s'agit pas d'un avis juridique et indique quel statut la page reflète, sans affirmer que le registre est à jour. Rien ne dépose, ne paie de taxe ni ne modifie un enregistrement. Les racines de recherche (`patents.google.com/`) et les hôtes trompeusement similaires ne reçoivent aucune action brevet.

## Disponibilité

Chrome et Firefox, dans WebBrain 50.10.1 et ultérieur. C'est la verticale brevets de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ; les verticales scientifique, développeur, étudiant, juridique, médicale et financière sont sorties avant, et les verticales emploi, immobilier, actualités, voyage et support sont prévues ensuite sur le même modèle.

---
title: >
  WebBrain lit l'armoire à médicaments : actions suggérées pour les étiquettes de médicaments, les composés et les pages santé
slug: medical-suggested-actions
sortOrder: -305
date: 2026-12-14
readTime: 4 min read
description: >
  Ouvrez une étiquette de médicament FDA sur DailyMed, un composé sur PubChem, une page d'affection sur MedlinePlus ou les recommandations de CDC/WHO et le panneau latéral de WebBrain propose désormais des actions médicales en un clic : résumer l'étiquette, extraire les effets secondaires et les interactions, résumer un composé, expliquer une affection en langage simple, ou résumer des recommandations de santé publique.
excerpt: >
  Les pastilles d'actions suggérées de WebBrain couvrent désormais un vertical médical. Sur les étiquettes DailyMed, vous obtenez Résumer cette étiquette de médicament et Effets secondaires et interactions ; les composés PubChem obtiennent un résumé avec formule et dangers ; les pages MedlinePlus obtiennent une explication en langage simple ; et les recommandations de CDC/WHO obtiennent un résumé daté — le tout en lecture seule, avec un avertissement précisant qu'il ne s'agit pas d'un avis médical.
titleTag: >
  WebBrain lit l'armoire à médicaments : actions suggérées pour les étiquettes de médicaments, les composés et les pages santé - Blog WebBrain
ogTitle: >
  WebBrain pour la santé : étiquettes de médicaments, composés, affections, recommandations
ogDescription: >
  Résumés d'étiquettes de médicaments en un clic, effets secondaires et interactions, résumés de composés via PubChem, explications d'affections en langage simple et résumés des recommandations de CDC/WHO — en lecture seule, dans Chrome et Firefox.
twitterTitle: >
  WebBrain lit désormais l'armoire à médicaments
twitterDescription: >
  Les étiquettes DailyMed, les composés PubChem, les pages MedlinePlus et les recommandations de CDC/WHO bénéficient désormais de résumés et d'explications en lecture seule en un clic. Chrome et Firefox.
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
  **La sixième tranche de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) est dédiée à la référence médicale.** Ouvrez une étiquette de médicament FDA sur DailyMed et le panneau latéral propose **Résumer cette étiquette de médicament** et **Effets secondaires et interactions**. Un composé PubChem obtient **Résumer ce composé**, extrayant la formule et les propriétés calculées de l'API gratuite de PubChem. Une page d'encyclopédie ou d'information sur les médicaments de MedlinePlus obtient **Expliquer cette affection** en langage simple. Les pages de CDC et WHO obtiennent **Résumer ces recommandations** avec l'organisme émetteur et la date. Tout est en lecture seule — WebBrain ne dose jamais, ne prescrit jamais et ne diagnostique jamais — et chaque résumé indique clairement qu'il ne s'agit pas d'un avis médical.
---

## Le même principe, sur des documents de référence

Les étiquettes de médicaments, les fiches de composés et les pages d'encyclopédies santé sont longs, structurés et déjà ouverts — exactement ce à quoi servent les actions suggérées. La détection est de forme URL, et lorsqu'une API gratuite et fiable existe (PUG REST de PubChem), le prompt la nomme ; le reste lit directement la page.

## Étiquettes de médicaments (DailyMed)

- **Résumer cette étiquette de médicament** lit l'étiquette (une étiquette PDF emprunte le même chemin `read_pdf` que les PDF papier) et signale le médicament et sa puissance/forme, les indications approuvées, la posologie, les contre-indications, les avertissements clés, les interactions notables et les populations particulières, chacun rattaché à sa section.
- **Effets secondaires et interactions** extrait les effets indésirables courants et graves, tout avertissement encadré, les contre-indications et les interactions cliniquement importantes avec ce qu'il faut surveiller.

## Composés (PubChem)

**Résumer ce composé** lit la page PubChem et appelle le point de terminaison PUG REST gratuit pour la formule moléculaire, le poids et la structure, puis signale l'identité, les usages et les dangers clés indiqués sur la page — comme une orientation rapide, pas comme un substitut d'une fiche de données de sécurité complète.

## Affections et recommandations

- Une page d'encyclopédie ou d'information sur les médicaments de MedlinePlus obtient **Expliquer cette affection** : ce que c'est, les causes et facteurs de risque, les symptômes, comment elle est diagnostiquée et traitée, et quand consulter — en langage simple.
- Les pages de CDC et WHO obtiennent **Résumer ces recommandations** : l'organisme émetteur et la date, à qui elles s'appliquent, les recommandations clés et toute réserve ou solidité des preuves.

## En lecture seule, et honnête sur ce que ce n'est pas

Rien ici ne dose, ne prescrit ou ne diagnostique. Chaque action est en mode Ask et en lecture seule, et chacune porte un avertissement **pas un avis médical** qui vous invite à confirmer auprès d'un clinicien. ClinicalTrials.gov est déjà couvert par la tranche des articles scientifiques, il n'est donc pas répété.

## Disponibilité

Chrome et Firefox, dans WebBrain 50.10.0 et versions ultérieures. C'est la tranche médicale de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ; les tranches scientifique, développeur, étudiant, juridique et financière sont sorties avant elle, et la tranche brevets est prévue ensuite sur le même principe.

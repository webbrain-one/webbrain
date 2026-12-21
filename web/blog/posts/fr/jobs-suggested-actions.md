---
title: >
  WebBrain lit les offres d'emploi : actions suggérées pour Indeed, Greenhouse, Lever, Workday et LinkedIn
slug: jobs-suggested-actions
sortOrder: -307
date: 2026-12-14
readTime: 4 min read
description: >
  Ouvrez une offre d'emploi sur Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs ou Glassdoor et le panneau latéral de WebBrain propose désormais des actions en un clic : résumer le poste et le comparer à votre profil enregistré, extraire le salaire et les exigences, rédiger une candidature adaptée, classer une liste d'offres, ou rechercher l'entreprise.
excerpt: >
  Les pastilles d'actions suggérées de WebBrain couvrent désormais le vertical emploi/recrutement. Sur une offre, vous obtenez Summarize this job & match to me, Extract salary/requirements/benefits, et Draft a tailored application ; sur la liste d'un portail, vous obtenez Rank these listings ; et sur les pages d'entreprise ou d'avis, vous obtenez Research this company — tout en lecture seule, et cela ne postule jamais pour vous.
titleTag: >
  Actions suggérées pour les offres d'emploi et les pages d'entreprise — Blog WebBrain
ogTitle: >
  WebBrain lit les offres d'emploi : adéquation, salaire, candidatures, recherche d'entreprise
ogDescription: >
  Résumés d'offres en un clic confrontés à votre profil, extraction du salaire et des exigences, brouillons de candidatures adaptées, classement des offres et recherche d'entreprise — en lecture seule, dans Chrome et Firefox.
twitterTitle: >
  WebBrain lit désormais les offres d'emploi
twitterDescription: >
  Les offres sur Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs et Glassdoor bénéficient désormais d'actions en un clic : adéquation, salaire/exigences, brouillon de candidature et recherche d'entreprise. Lecture seule. Chrome et Firefox.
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
  **La huitième tranche de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) est destinée à la recherche d'emploi.** Ouvrez une offre sur Indeed, Greenhouse, Lever, Workday, LinkedIn Jobs ou Glassdoor et le panneau latéral propose **Summarize this job & match to me** — il lit le poste et les exigences et les compare à votre profil enregistré, en signalant où vous correspondez et où vous ne correspondez pas — **Extract salary, requirements & benefits**, et **Draft a tailored application** qui adapte votre expérience à leur formulation sans jamais remplir de formulaire. Sur la liste d'offres d'un portail ou une page de recherche, vous obtenez **Rank these listings for me**, et sur une page d'entreprise ou d'avis, vous obtenez **Research this company**. Tout est en lecture seule : WebBrain ne postule, ne soumet, ne suit ni n'envoie de messages en votre nom.
---

## Le même pattern, dans la recherche d'emploi

Une offre est une page pleine d'exigences que vous voulez confronter à votre propre profil, et un portail est une liste que vous voulez trier. La détection repose sur l'URL sur les principaux portails d'applicant tracking et sur LinkedIn, et chaque action lit l'onglet ouvert — les portails bloquent les bots face à un simple fetch, donc c'est la session du navigateur qui effectue la lecture qui compte.

## Une seule offre

- **Summarize this job & match to me** énonce le poste, l'entreprise, le lieu et le mode de travail, la séniorité, ainsi que les exigences incontournables et souhaitables, puis les compare à votre profil enregistré et énumère les écarts.
- **Extract salary, requirements & benefits** extrait la fourchette salariale et la devise (ou indique qu'elle n'est pas précisée), les compétences et l'expérience requises, la formation, les avantages et l'actionnariat, ainsi que les éventuelles étapes de candidature ou échéances, en citant la formulation même de l'offre.
- **Draft a tailored application** rédige une courte lettre de motivation et quelques points de CV qui relient votre expérience à leurs exigences en utilisant les mots-clés de l'offre — sous forme de texte uniquement. Il ne saisit rien dans le formulaire et ne soumet rien sauf si vous le demandez.

## Une liste, ou une entreprise

- Sur la liste d'offres d'un portail ou une page de recherche, **Rank these listings for me** trie les offres visibles selon l'adéquation avec votre profil, le titre, le lieu/mode de travail et la rémunération, et signale les doublons et les republiages d'agences.
- Sur une page d'entreprise LinkedIn ou des avis Glassdoor, **Research this company** résume son activité, sa taille et son financement, la culture et le sentiment des avis avec des citations représentatives, et ce qu'il faut creuser en entretien.

Les pages de profil `/in/` de LinkedIn conservent l'action existante **Research this person**, donc les personnes et les emplois n'entrent pas en conflit.

## En lecture seule par conception

Rien ici ne postule, ne soumet, ne suit ni n'envoie de messages. La candidature est un brouillon que vous pouvez modifier, car un agent qui soumet automatiquement une candidature est un risque, pas une fonctionnalité.

## Disponibilité

Chrome et Firefox, dans WebBrain 50.10.1 et versions ultérieures. C'est la tranche emploi de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ; les tranches scientifique, développeur, étudiant, juridique, médicale, finance et brevets ont été livrées avant celle-ci, et immobilier, actualités, voyage et support sont prévus ensuite sur le même pattern.

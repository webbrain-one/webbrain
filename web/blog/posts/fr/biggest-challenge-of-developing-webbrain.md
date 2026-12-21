---
title: >
  Le plus grand défi du développement de WebBrain
slug: biggest-challenge-of-developing-webbrain
sortOrder: -410
date: 2026-10-19
readTime: 2 min read
description: >
  Diversité des modèles et sites web en perpétuel changement : pourquoi construire un agent de navigateur qui fonctionne avec tous les LLM, grands ou petits, sur plusieurs navigateurs est le problème le plus difficile de WebBrain.
excerpt: >
  On nous demande souvent quel est notre problème le plus difficile. La réponse est double : prendre en charge tous les modèles — y compris les plus petits — et composer avec des sites web qui ne cessent de changer.
titleTag: >
  Le plus grand défi du développement de WebBrain - Blog WebBrain
ogTitle: >
  Le plus grand défi du développement de WebBrain
ogDescription: >
  Contrairement à Claude for Chrome, WebBrain doit fonctionner avec tous les modèles — grands, petits et minuscules — sur plusieurs navigateurs, sur des sites web qui ne cessent d'évoluer. C'est là que réside le défi.
twitterTitle: >
  Le plus grand défi du développement de WebBrain
twitterDescription: >
  Prendre en charge tous les modèles, y compris les plus petits, sur plusieurs navigateurs — sur des sites qui changent toutes les quelques semaines — c'est notre problème le plus difficile.
keywords:
  - WebBrain
  - browser agent
  - model diversity
  - tiny models
  - LLM quirks
  - cross-browser
  - web automation
  - challenge
tags:
  - model diversity
  - tiny models
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Une question que l'on nous pose souvent : quel est le plus grand défi du développement de WebBrain ?** La réponse comporte deux parties, et elles se renforcent mutuellement.
---

La première partie est la diversité des modèles. Contrairement à Claude for Chrome, qui est optimisé pour un seul modèle et un seul navigateur, WebBrain doit s'assurer de fonctionner avec tous les modèles — grands et petits, y compris les minuscules. C'est déjà un défi en soi. Chaque LLM a ses propres bizarreries : certains sur-raisonnent, d'autres sautent des étapes, d'autres hallucinent des sélecteurs CSS qui semblent plausibles mais n'existent pas. Nous essayons donc de faire en sorte que cela fonctionne avec tous, sur plusieurs navigateurs.

La deuxième partie, c'est que les sites web évoluent en continu. On ne peut pas simplement écrire une règle d'exception pour un site et s'attendre à ce qu'elle tienne pendant des mois. Avec de la chance, elle tient quelques semaines avant qu'une refonte, une classe renommée ou un nouveau bandeau de consentement ne la casse. Tout agent codé en dur pour le web d'aujourd'hui vieillit déjà.

Voilà le défi : chaque modèle ajouté multiplie les bizarreries, et chaque semaine de fonctionnement érode les hypothèses. C'est une cible mouvante sur les deux axes.

Mais nous adorons cela. Et nous allons continuer.

Étiquettes : #WebBrain #BrowserAgent #TinyModels #LLMQuirks #CrossBrowser #WebAutomation

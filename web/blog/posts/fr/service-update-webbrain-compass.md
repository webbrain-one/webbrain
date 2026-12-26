---
title: >
  Mise à jour du service : WebBrain Compass rétabli après des incidents upstream chez Novita
slug: service-update-webbrain-compass
sortOrder: -350
date: 2026-10-14
readTime: 2 min read
description: >
  Brève mise à jour d'état concernant les perturbations temporaires de WebBrain Compass causées par un problème d'infrastructure chez Novita, désormais résolu.
excerpt: >
  Les erreurs intermittentes affectant WebBrain Compass ont été résolues à la suite d'un problème d'infrastructure upstream chez Novita. Le service est revenu à la normale.
titleTag: >
  Mise à jour du service : WebBrain Compass rétabli - Blog WebBrain
ogTitle: >
  Mise à jour du service : WebBrain Compass rétabli
ogDescription: >
  WebBrain Compass est de nouveau entièrement opérationnel après des incidents temporaires avec notre fournisseur d'infrastructure, Novita.
twitterTitle: >
  Mise à jour du service : WebBrain Compass rétabli
twitterDescription: >
  Les problèmes de connexion temporaires de WebBrain Compass dus à des erreurs upstream de Novita ont été résolus.
keywords:
  - WebBrain Compass
  - service update
  - Novita
  - system status
tags:
  - WebBrain Compass
  - Novita
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  Si vous avez rencontré des erreurs de connexion ou des délais d'expiration avec WebBrain Compass ces derniers jours, vous n'étiez pas seul. Un problème upstream chez Novita, notre fournisseur d'infrastructure pour l'inférence hébergée, a causé des incidents intermittents pour le trafic de Compass. Le problème sous-jacent a été identifié et résolu, et Compass est revenu à un fonctionnement stable et normal.
---

## Ce qui s'est passé

WebBrain Compass est notre service de routage hébergé, conçu pour permettre aux utilisateurs de tester et d'exécuter WebBrain immédiatement, sans avoir besoin de matériel GPU local ni de leurs propres clés API. L'inférence qui alimente ce service est hébergée sur l'infrastructure de Novita.

Plus tôt cette semaine, Novita a rencontré une erreur de plateforme upstream qui a entraîné des déconnexions sporadiques, des temps de réponse dégradés et des inférences échouées pour les requêtes routées via Compass. Sans être une panne totale, cela a entraîné l'échec de plusieurs sessions en cours de tour ou l'impossibilité de se connecter au worker distant.

## État actuel

Novita a résolu l'incident, et notre télémétrie confirme que les taux de réussite des requêtes, les compteurs d'erreurs et les latences de réponse sont revenus à la normale. Tous les points de terminaison de WebBrain Compass sont sains.

Si vous utilisez votre propre clé API (via OpenRouter, Anthropic, OpenAI, etc.) ou exécutez WebBrain entièrement avec un modèle local via Ollama, LM Studio ou vLLM, votre configuration fonctionne localement ou se connecte directement au fournisseur de votre choix, vous n'avez donc jamais été impacté par cet incident.

Merci pour votre patience pendant la résolution de ce problème. Si vous constatez des problèmes persistants, faites-le-nous savoir sur [GitHub](https://github.com/webbrain-one/webbrain/issues) ou contactez-nous sur Discord.

Tags: #WebBrain #Compass #Novita #ServiceUpdate #Status

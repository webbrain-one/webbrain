---
title: >
  Le monde a besoin d'un accès hors ligne. C'est pourquoi nous avons créé Apocalypse Mode.
slug: why-we-built-apocalypse-mode
sortOrder: -200
date: 2026-08-17
readTime: 6 min read
description: >
  Catastrophes, guerres, pannes d'infrastructure et l'imprévu peuvent nous priver d'internet. Le Apocalypse Mode de WebBrain garde l'IA locale, Wikipédia et des références pratiques prêts dans le navigateur.
excerpt: >
  Internet semble permanent jusqu'au jour où il ne l'est plus. Apocalypse Mode prépare un cœur local autonome — modèles de texte et de vision via WebGPU, Wikipédia hors ligne et une Emergency Box de documents pratiques — avant que la connectivité ne disparaisse.
titleTag: >
  Pourquoi nous avons créé Apocalypse Mode pour l'accès hors ligne - Blog WebBrain
ogTitle: >
  Le monde a besoin d'un accès hors ligne. C'est pourquoi nous avons créé Apocalypse Mode.
ogDescription: >
  Préparez l'IA locale, Wikipédia hors ligne et des références pratiques avant que les catastrophes, les guerres, les pannes d'infrastructure ou l'imprévu ne coupent le réseau.
twitterTitle: >
  Pourquoi WebBrain a créé Apocalypse Mode
twitterDescription: >
  Inférence locale via WebGPU, Wikipédia hors ligne et une Emergency Box — téléchargés avant que le réseau ne devienne le problème.
keywords:
  - Apocalypse Mode
  - offline access
  - offline AI
  - WebGPU
  - disaster preparedness
  - Wikipedia offline
  - local LLM
  - Emergency Box
  - WebBrain
tags:
  - Apocalypse Mode
  - offline AI
  - WebGPU
  - Wikipedia offline
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Internet semble permanent jusqu'au jour où il ne l'est plus.** Une catastrophe coupe le courant et la fibre. Une guerre isole une région. Un gouvernement bloque l'accès. Une tempête inonde un centre de données. Un câble se rompt, un fournisseur tombe en panne, ou une famille ordinaire perd simplement la connexion dont elle dépendait. L'imprévu ne prend pas rendez-vous — et le savoir utile ne devrait pas disparaître avec le signal.
---

## Le réseau est puissant, pas garanti

Les logiciels modernes supposent en silence que le réseau répondra toujours. Nos documents vivent dans le cloud. Nos champs de recherche sont distants. Nos assistants IA envoient chaque question à un centre de données. Même les simples documents de référence sont souvent emballés dans une application qui devient une coquille vide quand ses serveurs sont injoignables.

La plupart du temps, cette conception est pratique. Les pires jours, elle devient un point de défaillance unique.

Les catastrophes et les guerres sont les exemples les plus frappants, mais pas les seuls. La connectivité peut disparaître en voyage, dans les zones rurales, après des dégâts sur l'infrastructure, sous la censure, ou parce qu'un foyer ne peut pas s'offrir une connexion fiable. Parfois la panne dure quelques minutes. Parfois bien plus longtemps. Quelle qu'en soit la cause, l'accès aux savoirs de base et aux outils de raisonnement ne devrait pas dépendre entièrement d'un compte actif, d'un itinéraire sain et de l'ordinateur de quelqu'un d'autre.

C'est pourquoi nous avons créé **Apocalypse Mode**.

## Un cœur petit et autonome

Apocalypse Mode prépare un cœur local fonctionnel au sein de WebBrain avant que vous en ayez besoin :

- Un **modèle de texte de 2,6 milliards de paramètres** pour la conversation et le raisonnement locaux.
- Un **modèle de vision** compact capable de comprendre des captures d'écran sur l'appareil.
- Une **archive Wikipédia** consultable qui ouvre des articles complets sans le web.
- Une **Emergency Box** pour les manuels OpenStax, les références de santé d'urgence, les manuels de terrain et d'autres PDF pratiques.

Sur les systèmes Chromium pris en charge, les deux modèles s'exécutent via **WebGPU**. Le navigateur utilise le GPU déjà présent dans l'ordinateur ; il n'y a pas de serveur d'inférence séparé à installer et aucun point de terminaison distant de modèle n'est requis pour l'exécution locale. Les captures d'écran peuvent rester sur l'appareil. Wikipédia et les documents téléchargés sont lus depuis le stockage géré par le navigateur.

Une fois ces ressources téléchargées, le cœur est autonome dans le profil du navigateur. L'inférence locale, la recherche dans l'archive, la lecture d'articles et les PDF installés n'ont pas besoin de connexion internet.

L'étape de préparation, elle, en a besoin. Les modèles, les archives et les livres ne peuvent pas arriver une fois que la route vers eux a disparu. C'est tout l'intérêt du mode : déplacer les octets utiles sur un matériel que vous contrôlez tant que le réseau est encore ordinaire.

## Pourquoi WebGPU change ce qu'un navigateur peut conserver

Le savoir hors ligne seul a de la valeur, mais un tas de fichiers exige encore de la personne sous pression qu'elle sache exactement où chercher et comment interpréter ce qu'elle trouve.

L'inférence locale ajoute une couche de plus. Le modèle de texte peut répondre à partir des informations déjà à sa disposition et récupérer des passages compacts et sourcés depuis l'archive Wikipédia installée. Le modèle de vision peut examiner une capture d'écran localement. Ensemble, ils offrent une surface de raisonnement modeste mais utile, sans transformer chaque question en requête réseau.

Nous avons délibérément choisi des modèles assez petits pour du matériel grand public. Ce ne sont pas des systèmes de centre de données de pointe, et nous ne les présentons pas comme tels. Leur rôle, c'est la résilience : être présent, privé et utilisable quand l'alternative est l'absence totale de modèle.

WebGPU est ce qui nous permet de faire passer cette capacité par le navigateur. Il garde la configuration accessible — ouvrez WebBrain, activez le mode, laissez les téléchargements se terminer — tout en utilisant l'accélération sur l'appareil pour l'inférence. Pas de jeton cloud. Pas de solde d'API. Pas d'aller-retour.

## Le savoir doit être lisible, pas seulement stocké

« Téléchargé » ne veut pas dire « prêt ». Une sauvegarde que personne n'a ouverte est un espoir, pas un plan.

Apocalypse Mode comprend un lecteur Wikipédia hors ligne parce qu'une archive n'est utile que si une personne peut y chercher et ouvrir un article. La configuration de base démarre avec une édition plus petite de Simple English, uniquement du texte. Ceux qui disposent de plus d'espace peuvent ajouter une autre langue, une édition plus complète ou une archive avec images. WebBrain vérifie les métadonnées de l'archive actuelle et valide un remplacement avant de supprimer l'ancienne copie fonctionnelle.

L'Emergency Box applique le même principe aux documents. Elle organise une étagère choisie de références en éducation, santé et terrain ; télécharge des PDF dans le stockage local ; et leur offre un lecteur hors ligne. Les téléchargements peuvent être mis en pause et repris. Les ressources peuvent être retirées quand le stockage compte davantage.

Aucune collection ne peut anticiper toutes les urgences, et un document ne remplace pas un médecin, un intervenant formé ou une autorité locale. Les conseils médicaux vieillissent aussi. L'Emergency Box le dit clairement parce que la résilience exige des limites honnêtes, pas de la fantaisie.

## Hors ligne ne veut pas dire invincible

Apocalypse Mode retire le réseau actif du chemin du cœur après la configuration. Il ne peut pas retirer toute dépendance du monde physique.

L'appareil a toujours besoin d'électricité. Le profil du navigateur et son stockage doivent survivre. Effacer les données de l'extension peut effacer le kit. Le matériel peut tomber en panne. L'actualité en direct, les alertes du moment, les fournisseurs hébergés et les sites web que vous n'avez jamais téléchargés ont toujours besoin de connectivité. Firefox fournit la bibliothèque hors ligne et l'Emergency Box, mais n'expose pas la pile de modèles WebGPU de Chromium.

Ce sont des raisons de s'entraîner, pas des raisons de renoncer. Ouvrez le chat local réseau déconnecté. Cherchez dans Wikipédia. Lisez un PDF installé. Revérifiez le kit après les migrations de navigateur et le nettoyage du stockage. Gardez des copies externes des fichiers sources quand la licence et les circonstances le permettent. Considérez WebBrain comme une couche d'un plan de préparation plus large incluant l'énergie, la communication, les fournitures et l'expertise humaine.

## Téléchargez-le tant que vous le pouvez

Un logiciel vous demande normalement de le télécharger parce qu'un lancement est enthousiasmant. Apocalypse Mode invoque une raison plus sérieuse : **la disponibilité de demain dépend de la préparation d'aujourd'hui**.

Installez WebBrain. Ouvrez Apocalypse Mode. Laissez le modèle de texte, le modèle de vision et l'archive Wikipédia atteindre l'état Ready. Choisissez les livres et les références de terrain qui ont du sens pour votre langue, votre région, votre famille et votre travail. Puis testez-les hors ligne.

Le monde a besoin d'un accès qui survive aux catastrophes, aux guerres, aux pannes d'infrastructure, à la censure et à l'imprévu. Il a besoin d'outils qui restent utiles quand un serveur est injoignable. Voici notre première réponse pratique : l'inférence locale via WebGPU, un savoir local en formats ouverts, et une expérience navigateur conçue pour garder les deux à portée de main.

[Lisez le guide complet de configuration d'Apocalypse Mode](/docs/apocalypse-mode/), puis [téléchargez WebBrain tant que vous le pouvez](/#download).

Gardez WebBrain dans votre navigateur. Gardez-le prêt.

Tags: #WebBrain #ApocalypseMode #OfflineAI #WebGPU #OfflineAccess #LocalAI #Wikipedia #Preparedness

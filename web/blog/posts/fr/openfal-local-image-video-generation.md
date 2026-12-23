---
title: Présentation d'openfal pour la génération locale d'images et de vidéos
slug: openfal-local-image-video-generation
date: 2026-11-26
readTime: 2 min read
description: >
  openfal sert des modèles d'image et de vidéo sur du matériel local via une API de style fal, avec une file de requêtes, un SDK Python et un Studio dans le navigateur.
excerpt: >
  Un serveur d'inférence local pour Qwen-Image-2.1, Wan 2.2 et MiniMax H3, avec une API et une file d'attente que les applications peuvent utiliser.
keywords:
  - openfal
  - WebBrain
  - local inference
  - image generation
  - video generation
  - self-hosting
  - RTX 5090
tags:
  - openfal
  - image generation
  - video generation
---

**openfal** fournit aux applications une API locale pour générer des images et des vidéos. Le projet est né des demandes d'explications vidéo dans WebBrain. Traiter ces demandes hors ligne exigeait un moyen d'exécuter la génération de médias sur la même machine que l'agent du navigateur.

## Du prompt au fichier

Les applications peuvent soumettre des travaux via une API HTTP de style fal ou le SDK Python. Le serveur renvoie un identifiant de requête pour chaque travail mis en file. Les clients peuvent interroger l'état ou s'abonner aux événements envoyés par le serveur, puis récupérer l'image ou la vidéo terminée. Le Studio basé sur le navigateur permet aux développeurs d'essayer les mêmes flux de manière interactive.

L'API couvre la génération et l'édition d'images avec Qwen-Image-2.1, la génération de vidéos avec Wan 2.2 et certains flux image et vidéo avec MiniMax H3. Par défaut, le serveur écoute sur localhost. Avec les fichiers de modèle et les entrées requis sur disque, la génération peut s'exécuter hors ligne.

## Comment openfal utilise la mémoire

Inspiré en partie par l'approche de Strata face aux limites matérielles, openfal peut déplacer des blocs du modèle entre la RAM système et le dispositif de calcul pendant l'inférence. Ainsi, moins de poids du modèle occupent la VRAM à la fois. Les besoins mémoire varient selon le modèle et la configuration.

## Ce que mesuraient les tests sur la RTX 5090

Dans les tests publiés sur une seule RTX 5090, openfal a atteint en moyenne **3.98 secondes** par requête à chaud de Qwen-Image-2.1 Turbo en 1344 × 768 avec huit étapes. Le benchmark compare la latence et la VRAM maximale sur quatre charges de travail face à ComfyUI et vLLM-Omni. Le moteur le plus rapide variait selon la charge. Le rapport consigne les différences de réglage des moteurs et les durées de sortie vidéo. [Rapport de benchmark RTX 5090](https://github.com/webbrain-one/openfal/blob/main/docs/benchmark-rtx-5090-2026-11-18.md)

## Exécuter openfal

- [Code source et guide d'installation](https://github.com/webbrain-one/openfal)
- [Site du projet et démarrage rapide](https://openfal.org/)

openfal est un projet indépendant. Le code du serveur est sous licence MIT et les poids des modèles conservent leurs licences amont.

Pour partager une exécution sur un GPU plus modeste, indiquez le modèle de GPU, la VRAM disponible, le checkpoint et les réglages de génération.

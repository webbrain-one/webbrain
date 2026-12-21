---
title: >
  Présentation d'OpenBonsai : quantification ternaire open source pour les petits modèles sur l'appareil
slug: openbonsai-open-source-ternary-quantization
sortOrder: -450
date: 2026-10-29
readTime: 4 min read
description: >
  OpenBonsai est un framework open source sous Apache-2.0 pour la quantification ternaire, qui compresse des modèles de 9B comme Qwen3.5-9B de 18 Go à ~2 Go sur un seul RTX 5090.
excerpt: >
  Prism ML a montré que des modèles de 9B peuvent tenir dans 2 Go avec des poids ternaires, mais le pipeline de compression est resté fermé. OpenBonsai est une recette Apache-2.0 pour ternariser vos propres modèles et fine-tunings.
titleTag: >
  Présentation d'OpenBonsai : quantification ternaire open source pour les petits modèles sur l'appareil - Blog WebBrain
ogTitle: >
  Présentation d'OpenBonsai : quantification ternaire open source pour les modèles sur l'appareil
ogDescription: >
  OpenBonsai apporte la quantification ternaire ouverte à l'IA locale : compressez Qwen3.5-9B de ~18 Go à ~2 Go en 5 heures sur un seul RTX 5090.
twitterTitle: >
  Présentation d'OpenBonsai : quantification ternaire open source
twitterDescription: >
  Compressez des modèles de 9B à ~2 Go avec la quantification ternaire ouverte. OpenBonsai vous permet de ternariser vos propres modèles et fine-tunings avec la compatibilité Prism ML.
keywords:
  - OpenBonsai
  - ternary quantization
  - tiny models
  - on-device AI
  - WebBrain
  - Qwen3.5-9B
  - Prism ML
  - Ternary Bonsai
  - llama.cpp
  - local AI
tags:
  - OpenBonsai
  - Qwen 3.5 9B
  - Prism ML
  - Ternary Bonsai
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Notre objectif à long terme pour WebBrain est un modèle WebGPU sur l'appareil exécuté au cœur de l'agent de navigateur.** Les expériences récentes avec des modèles combinés vision-langage et décision — notamment [WebBrain Compass VLD Tiny](https://huggingface.co/webbrain-one/webbrain-compass-vld-tiny-v5-onnx) et [LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b) — montrent que les architectures compactes approchent du but. Mais entraîner de petits modèles à partir de zéro n'est pas la seule voie : réduire des modèles de fondation performants grâce à la quantification ternaire ouvre une toute autre route.
---

## La moitié manquante de la recette ternaire

Prism ML a démontré ce que la quantification ternaire peut faire avec ses versions Ternary Bonsai : loger un modèle de 9B dans environ 2 Go de mémoire en contraignant les poids à des valeurs ternaires `{-1, 0, +1}`.

Les poids ont été publiés ouvertement, mais le pipeline de compression est resté derrière des portes closes. Vous pouviez affiner un checkpoint ternaire existant, mais si vous aviez entraîné votre propre modèle BF16 ou un fine-tuning spécialisé, aucun outil public ne permettait de le compresser dans ce même format. Passer de la pleine précision aux poids ternaires restait une boîte noire propriétaire.

C'était le fossé que nous voulions combler.

## Calibrage sur les traces de raisonnement

Un article récent d'Intel Labs China (Wang et al., *"Attend to Your Own Thoughts"*) a fourni l'idée clé.

La quantification post-entraînement classique évalue l'importance des poids sur des corpus de texte génériques. Mais lorsqu'un modèle est compressé jusqu'à la précision ternaire, le calibrage générique efface les voies d'activation nuancées qui régissent le raisonnement étape par étape. Wang et al. ont proposé une autre approche : calibrer la compression en utilisant les propres traces de raisonnement du modèle.

En conditionnant le quantificateur sur les activations internes générées pendant une véritable résolution de problème, le pipeline protège les poids qui pilotent la prise de décision et la planification.

Nous avons implémenté et itéré cette approche dans notre laboratoire, en utilisant des flux de travail d'agents autonomes pour accélérer la boucle expérimentale.

## Ce qu'OpenBonsai apporte

Le résultat est **OpenBonsai**, un framework Apache-2.0 qui compresse n'importe quels modèles BF16 et fine-tunings en poids ternaires compatibles avec le runtime de Prism ML.

Les premiers résultats sur du matériel grand public :

- **Qwen3.5-9B :** ~18 Go (BF16) compressés à ~2 Go au format ternaire.
- **Runtime :** Compatibilité drop-in directe avec le fork `llama.cpp` de Prism ML.
- **Empreinte matérielle :** La compression de bout en bout prend ~5 heures sur un seul NVIDIA GeForce RTX 5090.
- **Portabilité :** Le même pipeline a compressé Qwen3-8B sans modifications de code spécifiques à l'architecture.

## Un aperçu de recherche

Il s'agit d'un aperçu de recherche, pas d'un produit fini. Si les modèles compressés produisent des générations cohérentes avec une fraction de l'empreinte mémoire, un écart de qualité mesurable subsiste par rapport aux modèles de base non compressés et aux versions propriétaires de Prism ML.

Plutôt que de garder le pipeline privé jusqu'à ce que chaque benchmark soit résolu, nous publions le code, le premier checkpoint et nos journaux d'échecs. Le dépôt documente nos benchmarks, les modes d'échec connus et les expériences de calibrage qui n'ont pas abouti, offrant à la communauté une base concrète sur laquelle construire.

## Ressources et checkpoints

Le framework et les premiers checkpoints sont disponibles dès aujourd'hui :

- 🤗 **Checkpoint du modèle :** [webbrain-one/openbonsai-qwen-3.5-9b](https://huggingface.co/webbrain-one/openbonsai-qwen-3.5-9b)
- 💻 **Code et pipeline :** [esokullu/openbonsai sur GitHub](https://github.com/esokullu/openbonsai) (Apache-2.0)
- 🌐 **Documentation du projet :** [openbonsai.org](https://openbonsai.org)

Si vous explorez la quantification extrême ou exécutez des agents sur du matériel en périphérie, essayez-le. Les pull requests et les rapports de reproduction sont les bienvenus.

Étiquettes : #TinyModels #TernaryQuantization #OnDeviceAI #OpenSource #LocalAI #WebBrain

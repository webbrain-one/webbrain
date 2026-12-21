---
title: >
  WebBrain 31 apporte la vision WebGPU hors ligne aux modèles uniquement texte
slug: webbrain-31-offline-webgpu-vision
sortOrder: -170
date: 2026-08-14
readTime: 5 min read
description: >
  WebBrain 31.0.0 ajoute une vision hors ligne facultative propulsée par WebGPU et le LFM2.5-VL-450M de Liquid AI, de moins d'un Go, offrant aux modèles uniquement texte performants une couche visuelle locale.
excerpt: >
  WebBrain 31.0.0 peut exécuter un modèle de vision léger en local via WebGPU, puis transmettre ses observations visuelles au planificateur d'origine, uniquement texte. Cela rend plus capables des modèles économiques comme DeepSeek V4 Flash et Laguna S 2.1 sans les transformer en checkpoints multimodaux plus volumineux.
titleTag: >
  Vision WebGPU hors ligne de WebBrain 31 pour les modèles uniquement texte - Blog WebBrain
ogTitle: >
  WebBrain 31 apporte la vision WebGPU hors ligne aux modèles uniquement texte
ogDescription: >
  Le LFM2.5-VL-450M de moins d'un Go de Liquid AI dote WebBrain d'une couche visuelle locale facultative tandis que le modèle texte d'origine de l'utilisateur reste le planificateur.
twitterTitle: >
  WebBrain 31 : vision WebGPU hors ligne pour les modèles uniquement texte
twitterDescription: >
  Une couche de vision locale légère permet aux planificateurs uniquement texte économiques de comprendre l'état visuel du navigateur sans passer à un checkpoint multimodal plus volumineux.
keywords:
  - WebBrain 31
  - WebGPU
  - offline vision
  - Liquid AI
  - LFM2.5-VL-450M
  - DeepSeek V4 Flash
  - Laguna S 2.1
  - local AI
  - browser agent
  - text-only model
tags:
  - WebBrain 31
  - WebGPU
  - Liquid AI
  - LFM2.5-VL-450M
html: true
lede: >
  **WebBrain 31.0.0 ajoute une vision hors ligne facultative propulsée par WebGPU.** Il utilise [LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M) de Liquid AI, un modèle vision-langage de 450 M de paramètres dont les poids pèsent moins d'un gigaoctet. Il est assez petit pour fonctionner comme couche visuelle locale dans le navigateur, tout en étant assez performant pour la compréhension de captures d'écran et l'ancrage visuel dont un agent de navigation a besoin.
---

## La vision par WebBrain, la planification par votre modèle

L'essentiel dans cette conception est que le modèle de vision local ne remplace pas votre modèle principal.

WebBrain utilise LFM2.5-VL-450M pour inspecter l'état visuel du navigateur — captures d'écran, contrôles visibles, relations de mise en page, éléments sélectionnés, boîtes de dialogue, graphiques, canvas et autres détails qui peuvent ne pas apparaître dans le texte de la page ou l'arbre d'accessibilité. Il convertit ensuite ces observations en texte sur lequel le modèle principal raisonne.

Cela crée une division claire du travail :

1. **LFM2.5-VL-450M voit la page en local.** L'étape de vision s'exécute via WebGPU sur l'appareil de l'utilisateur.
2. **WebBrain convertit l'état visuel utile en contexte.** Le planificateur obtient les informations dont il a besoin sans exiger d'entrée d'image native.
3. **Le modèle d'origine de l'utilisateur décide quoi faire.** Son checkpoint, sa configuration de service et son interface uniquement texte peuvent rester inchangés.

En d'autres termes, WebBrain fournit les yeux tandis que le modèle que vous avez choisi reste le cerveau.

## À quoi cela ressemble dans WebBrain 31

Dans les versions actuelles, le réglage se trouve sous **Settings → Models → Vision**. Sous WebBrain 31.0.0, cet onglet s'appelait Multimodal. Activez **LFM2.5-VL local fallback** pour exécuter le modèle ONNX sur votre GPU. Le fournisseur actif continue de gérer la planification et les appels d'outils ; le repli dans le navigateur lit les captures d'écran en local.

<figure>
  <img src="/assets/webbrain-31-lfm25-vl-local-fallback-settings.png" alt="Paramètres Multimodal Vision de WebBrain 31.0.0 avec le repli local LFM2.5-VL activé" width="1586" height="1384" loading="lazy">
  <figcaption>WebBrain 31.0.0 avec le repli local LFM2.5-VL activé. Les captures d'écran restent sur l'appareil, tandis que le fournisseur actif d'origine demeure responsable de la planification et des appels d'outils.</figcaption>
</figure>

## Pourquoi un modèle de vision si petit suffit

LFM2.5-VL-450M utilise un socle linguistique de 350 M avec un encodeur de vision SigLIP2 de 86 M de paramètres. La fiche du modèle de Liquid AI signale des performances de vision dans le monde réel supérieures à celles de la génération précédente LFM2-VL-450M, ainsi qu'un meilleur suivi des instructions, une compréhension visuelle multilingue, une détection d'objets et une prédiction de boîtes englobantes améliorées.

Il n'est pas censé remplacer un planificateur de pointe, et c'est précisément pourquoi il convient à cette architecture. WebBrain a besoin que le modèle local extraie des preuves visuelles utiles : quel texte est visible, quel contrôle semble sélectionné, où une boîte de dialogue bloque la page, si un état d'erreur est apparu, ou ce qu'affichent un graphique et un canvas. Le modèle texte plus volumineux peut prendre en charge la planification à plus long terme, la sélection des outils et le raisonnement.

Le paquet ONNX utilisé par WebBrain télécharge environ 770 Mo depuis Hugging Face à la première utilisation, puis le met en cache en local. Le téléchargement s'exécute en arrière-plan, vous pouvez donc changer d'onglet ou fermer Settings pendant qu'il se poursuit — il suffit de garder Chrome ouvert. Une fois mis en cache, il fournit la vision sans envoyer de captures d'écran à une API de vision distante. Si le planificateur principal est lui aussi local, l'ensemble du flux de travail WebBrain peut rester sur l'appareil.

## Cela rend les modèles uniquement texte performants bien plus utiles

Nos benchmarks récents désignent tous la même opportunité : certains des meilleurs résultats en rapport qualité-prix proviennent de modèles dont la principale limite n'est pas la qualité de la planification, mais l'absence d'entrée d'images.

Dans notre [dernier benchmark de planificateurs à treize modèles](/blog/american-chinese-open-model-frontier-gap-benchmark), **DeepSeek V4 Flash s'est classé premier par consensus par les pairs sur l'action exacte**. La relecture complète des 100 cas a coûté environ cinq centimes. Il a été rapide, économique et très compétitif — mais uniquement texte.

**[Poolside Laguna S 2.1 a montré un compromis similaire dans sa catégorie.](/blog/poolside-laguna-s-openrouter-planner-benchmark)** Il a atteint 71 % d'alignement avec Sonnet lors de notre exécution de planificateur avec un raisonnement élevé demandé, a répondu avec une médiane de 1,52 seconde, et la relecture des 100 cas a coûté moins de trois centimes. MiniMax M3 a obtenu quatre points de plus dans ce test figé, mais sa relecture enregistrée a coûté $1.06. La route OpenRouter de Laguna était également uniquement texte.

Ce sont des perspectives de benchmark différentes, il ne faut donc pas combiner les pourcentages en un seul classement. Ce qui compte, c'est le signal produit constant : DeepSeek V4 Flash et Laguna S 2.1 se sont tous deux bien comportés pour leur catégorie et leur prix respectifs, tout en coûtant nettement moins cher que leurs homologues performants. Pour les deux, la vision était la capacité manquante la plus visible.

Ce manque de vision comptait. Un agent de navigation peut souvent agir à partir des URL, du texte de la page, du DOM et des données d'accessibilité, mais certaines informations décisives n'existent que visuellement : une interface rendue sur un canvas, un arbre d'accessibilité cassé, un onglet sélectionné, un bouton désactivé, une cible de glisser-déposer, un graphique, ou l'état final après une action.

WebBrain 31 change l'équation du choix du modèle. Au lieu de passer d'un modèle texte performant et économique à une variante multimodale plus volumineuse ou plus chère, les utilisateurs peuvent conserver le DeepSeek V4 Flash, Laguna S 2.1 ou un autre modèle uniquement texte d'origine et laisser WebBrain fournir en local le contexte visuel manquant.

## Moins cher, plus privé et plus souple

Séparer la vision de la planification présente trois avantages pratiques :

- **Coût inférieur.** La compréhension visuelle n'exige pas d'appel d'image payant sur chaque capture d'écran, et les utilisateurs peuvent conserver une route uniquement texte économique pour la boucle principale de l'agent.
- **Davantage de confidentialité.** Lorsque la vision hors ligne est activée, les captures d'écran sont traitées sur l'appareil au lieu d'être téléversées vers un fournisseur de vision. Si le planificateur est distant, son contexte texte habituel suit toujours le chemin de données de ce fournisseur ; l'image elle-même n'a pas besoin de le faire.
- **Davantage de choix.** Les utilisateurs n'ont pas à attendre un fine-tuning de vision spécial ni à abandonner un modèle qui fonctionne déjà bien pour leurs tâches. Le checkpoint texte d'origine, non modifié, peut rester en place.

C'est aussi une manière plus durable d'améliorer WebBrain. Une couche visuelle légère peut servir de nombreux planificateurs différents, si bien que chaque version performante uniquement texte devient une option d'agent de navigation plus complète sans exiger une nouvelle greffe multimodale pour chaque modèle.

## Disponible dès maintenant dans WebBrain 31.0.0

La vision WebGPU hors ligne est facultative dans WebBrain 31.0.0. Les utilisateurs disposant d'un navigateur et d'un appareil compatibles peuvent activer le modèle local sous **Settings → Models → Vision**, tandis que les configurations de vision locale et hébergée existantes restent disponibles pour ceux qui les préfèrent ou ont besoin d'un profil de capacités différent.

Nous continuerons à partager des notes de compatibilité et de vrais résultats de vision WebBrain à mesure que davantage de personnes utiliseront le repli local.

Surtout, merci à **Liquid AI** d'avoir rendu LFM2.5-VL-450M open source et librement disponible. Un modèle de vision capable de moins d'un gigaoctet est ce qui rend cette architecture scindée pratique, et le publier sous la LFM Open License donne à des projets comme WebBrain une fondation sur laquelle bâtir.

Tags : #WebBrain #WebGPU #OfflineAI #LiquidAI #LFM25VL #LocalAI #BrowserAgent

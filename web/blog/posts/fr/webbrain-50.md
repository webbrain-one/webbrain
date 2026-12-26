---
title: >
  WebBrain 50 est là : un agent de navigateur axé sur la vision pour les nouveaux modèles hors ligne
slug: webbrain-50
sortOrder: -500
date: 2026-12-14
readTime: 4 min read
description: >
  WebBrain 50 adapte notre backend fondé sur l'accessibility tree et l'efficacité en tokens au bond réalisé par les petits modèles hors ligne. Le mode axé sur la vision est désormais activé par défaut — les captures d'écran parlent et les modèles de décision agissent au plus près de la page — tandis que nous conservons l'accessibility tree pour les modèles uniquement textuels et des prompts plus légers pour les machines petites et à ressources limitées.
excerpt: >
  Le monde des LLM hors ligne a changé vite ces derniers mois. WebBrain 50 est à la hauteur : l'axe vision est désormais la norme, les modèles de décision sont plus impliqués et plus rapides, et le backend fondé sur l'accessibility tree reste là pour les modèles uniquement textuels et le matériel modeste. Qwen 3.8 27B, Ternary Bonsai 2.5, LFM 2.5/3 et Nanbeige rendent une IA personnelle et privée bien plus capable.
titleTag: >
  WebBrain 50 est là — axé sur la vision, conçu pour les modèles hors ligne d'aujourd'hui - Blog WebBrain
ogTitle: >
  WebBrain 50 est là : l'axe vision pour les nouveaux modèles hors ligne
ogDescription: >
  WebBrain 50 fait de l'axe vision la norme et retune notre backend économe en tokens pour le bond des petits modèles hors ligne — tout en gardant l'accessibility tree pour les modèles uniquement textuels et les machines plus légères.
twitterTitle: >
  WebBrain 50 est là
twitterDescription: >
  Axé sur la vision par défaut, réglé pour la nouvelle classe de petits modèles hors ligne. L'accessibility tree reste là pour le tout-textuel et le matériel modeste. Gratuit, open source, dans votre navigateur.
keywords:
  - WebBrain
  - WebBrain 50
  - vision mode
  - local LLM
  - offline AI
  - Ternary Bonsai
  - LFM
  - Nanbeige
  - Qwen
  - accessibility tree
  - browser agent
  - open source
tags:
  - release
  - local LLM
  - vision
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **WebBrain 50 est sorti.** Le marché des LLM hors ligne a beaucoup changé ces derniers mois — des modèles comme **Qwen 3.8 27B**, **Ternary Bonsai 2.5**, **Inkling 2 Mini**, **LFM 2.5/3** et **Nanbeige 3.3 3B** ont rendu l'« IA des gens » bien plus capable qu'il y a un an. Nous avons donc retuné le backend d'WebBrain, fondé sur l'accessibility tree et l'efficacité en tokens, pour cette réalité : **le mode axé sur la vision est désormais activé par défaut.** Les captures d'écran parlent, les modèles de décision siègent au plus près de la page, et l'ensemble tourne plus vite. Nous conservons l'accessibility tree pour les modèles uniquement textuels et des prompts plus légers pour les petits modèles et les machines à ressources limitées — et chaque jour notre LingLoop 2, LFM 3 et Nanbeige repoussent le plafond plus haut.
---

## Le paysage des modèles hors ligne a bougé

Il y a douze mois, un agent de navigateur vraiment utile devait s'appuyer sur une API cloud. Cette hypothèse a disparu. Une vague de petits modèles quantifiés, exécutés sur l'appareil — Ternary Bonsai 2 Vision, LFM 2.5 de Liquid AI et la gamme vision LFM 3, Nanbeige de Michionlion, la famille Qwen 3.8, et des nouveaux venus comme Inkling 2 Mini — tourne désormais dans le navigateur sur un matériel ordinaire. Ils voient des captures d'écran, raisonnent sur une page et prennent les petits appels décider-agir-continuer dont un agent a besoin des milliers de fois par tâche.

WebBrain a été construit autour d'un pari différent : un backend **accessibility-tree** conçu pour l'**efficacité en tokens**, parce que les modèles étaient petits et que chaque token vous coûtait. Ce pari reste juste — mais les modèles sont devenus bien plus puissants, et la façon la plus rapide de comprendre une page web moderne et visuelle est souvent de la regarder. Alors dans 50, nous avons adapté le backend à la nouvelle réalité plutôt qu'à l'ancienne contrainte.

## L'axe vision est désormais la norme

Le changement phare : **le mode axé sur la vision est activé par défaut.** Là où WebBrain lisait l'accessibility tree et ne se tournait vers une capture d'écran qu'en cas de nécessité, il traite désormais la page rendue — la capture d'écran — comme une entrée de première classe. Les captures d'écran parlent. La mise en page, la couleur, les icônes, les widgets canvas et tout ce qu'un arbre DOM aplatit deviennent visibles pour l'agent.

Parce que les modèles de décision sont désormais capables et bon marché à exécuter en local, ils sont **plus impliqués** : ils regardent, jugent et agissent avec plus de contexte, et parce que ce jugement se déroule sur l'appareil, il est aussi **plus rapide**. Il n'y a aucun aller-retour vers un serveur entre « ce qui est à l'écran » et « ce que je dois faire ensuite ».

## Nous n'avons pas jeté l'accessibility tree

L'axe vision est la norme, pas le seul mode. La voie de l'accessibility tree est toujours là, et reste le bon outil dans deux cas :

- **Modèles uniquement textuels.** Si le modèle que vous avez choisi ne peut pas voir, WebBrain lit l'arbre structuré exactement comme avant.
- **Petites machines à ressources limitées.** Sur un matériel plus modeste, nous passons à des prompts de milieu de gamme et nous nous appuyons sur l'arbre, afin que l'agent reste rapide et léger au lieu d'imposer la vision partout.

Vous pouvez épingler cela dans les Paramètres : le mode vision est `auto` par défaut (il s'active quand un modèle vision capable est prêt) et peut être forcé activé ou désactivé.

## La suite, chaque jour

Les modèles ne restent pas en place, et notre backend non plus. Les builds quotidiens repoussent le plafond de l'exécution sur l'appareil à mesure que **LingLoop 2**, **LFM 3** et **Nanbeige 3.3 3B** s'améliorent — meilleure vision, meilleurs appels d'outils, empreintes plus petites. WebBrain 50 est notre pari que l'agent de navigateur personnel, privé et hors ligne n'est plus un compromis : c'est la norme.

WebBrain est gratuit et open source (GPL-3.0-or-later), fonctionne dans Chrome, Edge et Firefox, ne demande aucun compte et tourne sur le modèle de votre choix — y compris un modèle local. Passez à 50 et regardez-le voir.

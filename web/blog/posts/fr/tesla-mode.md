---
title: >
  Présentation du mode Vision (aussi appelé mode « Tesla ») : WebBrain guidé par la seule vision
slug: tesla-mode
sortOrder: -430
date: 2026-10-28
readTime: 3 min read
description: >
  Le mode Vision (aussi appelé mode « Tesla ») permet à WebBrain d'agir par la seule vision. Comme une Tesla qui roule grâce aux caméras, les Act runs de WebBrain ne voient la page qu'en captures d'écran et agissent avec la souris et le clavier. Désactivez-le et WebBrain fonctionne plutôt comme Waymo, en ajoutant l'arbre d'accessibilité de la page.
excerpt: >
  Le mode Vision (aussi appelé mode « Tesla ») fait voir la page aux Act runs à travers des captures d'écran, comme une voiture qui roule uniquement avec des caméras. Désactivez-le et WebBrain fonctionne plutôt comme Waymo, en lisant aussi la structure de la page.
titleTag: >
  Présentation du mode Vision - Blog WebBrain
ogTitle: >
  Présentation du mode Vision (aussi appelé mode « Tesla »)
ogDescription: >
  Le mode Vision de WebBrain (aussi appelé mode « Tesla ») : captures d'écran en entrée, souris et clavier en sortie. Désactivez-le et il fonctionne plutôt comme Waymo, avec l'arbre d'accessibilité comme capteur supplémentaire.
twitterTitle: >
  Présentation du mode Vision dans WebBrain
twitterDescription: >
  Uniquement la vision (aussi appelé mode « Tesla »), comme une Tesla sur caméras. Désactivez-le pour l'approche Waymo : captures d'écran plus l'arbre d'accessibilité de la page.
keywords:
  - WebBrain
  - Tesla mode
  - vision mode
  - browser agent
  - computer use
  - screenshots
  - accessibility tree
  - vision language model
tags:
  - Tesla mode
  - vision mode
  - computer use
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Le mode Vision (aussi appelé mode « Tesla ») voit le web uniquement à travers des pixels.** Comme une Tesla qui roule grâce aux caméras, les Act runs de WebBrain peuvent agir directement à partir de captures d'écran.
---

## Deux façons de conduire

Il existe deux façons bien connues de construire une voiture autonome. Tesla a parié sur les caméras : la voiture regarde la route comme le fait une personne et déduit tout le reste des images. Waymo empile les capteurs : lidar, radar et caméras, plus des cartes détaillées, pour que la voiture ne dépende jamais d'un seul type d'entrée.

Un agent de navigateur a le même choix à faire.

Avec le **mode Vision** (aussi appelé mode « Tesla ») activé, un Act run ne voit l'onglet qu'en captures d'écran. Il n'y a pas d'arbre d'accessibilité, pas de référence d'élément et pas de sélecteur CSS dans la vue du modèle. Il clique, tape, fait défiler et glisse à des coordonnées d'écran, comme vous le feriez avec une souris et un clavier.

Avec le mode Vision **désactivé**, WebBrain fonctionne plutôt comme Waymo. L'agent lit l'arbre d'accessibilité de la page, cible les éléments par référence et sélecteur, et utilise les captures d'écran comme une entrée de plus quand il en a besoin.

## Pourquoi la vision seule

- **Elle fonctionne là où la structure de la page est absente ou trompeuse.** Les éditeurs canvas, les cartes, les graphiques, les jeux et les widgets personnalisés apparaissent souvent comme une boîte vide dans l'arbre d'accessibilité. À l'écran, ils sont parfaitement lisibles.
- **Elle voit ce que vous voyez.** Si un bandeau de cookies recouvre un bouton, le modèle voit le bandeau, pas un bouton qui semble cliquable dans le DOM.
- **Les modèles y sont maintenant bons.** Les modèles de vision actuels pointent avec une précision suffisante pour viser les petits boutons et les liens. WebBrain traduit leurs réponses vers la page pour vous, à travers les écrans retina, le zoom du navigateur et les modèles qui répondent en coordonnées 0–1000.
- **Cela reste bon marché.** Un run démarre avec une capture d'écran complète. Après chaque action, WebBrain n'envoie que la partie de l'écran qui a changé, une nouvelle image complète si la majeure partie a changé, ou une ligne « no visible change ». Le modèle peut zoomer sur les petits textes dès qu'il en a besoin.

## Quand Waymo gagne

La vision seule ne suffit pas toujours, et WebBrain bascule déjà de lui-même sur l'arbre d'accessibilité quand seule la structure de la page peut faire le travail :

- pendant quelques étapes autour d'un envoi de fichier, car le sélecteur de fichiers natif s'ouvre hors de la page, là où les captures d'écran ne peuvent pas l'atteindre ;
- pendant l'exécution d'un workflow de site dont l'achèvement doit être prouvé contre la propre liste d'éléments de la page ;
- pour le reste de la tâche quand vous lui demandez de lire une conversation entière, car WebBrain doit confirmer qu'il a atteint le dernier message ;
- sur WhatsApp Web et Telegram, où WebBrain vérifie avec qui se déroule une conversation à travers la structure de la page.

Une fois l'envoi terminé, ou quand le run quitte le workflow ou la page de chat, il revient à la vision sur une nouvelle capture d'écran.

Vous voudrez peut-être désactiver vous-même le mode Vision : quand vous utilisez un petit modèle local qui lit bien mieux le texte que les pixels, ou quand vous voulez le ciblage d'éléments le plus précis sur un site avec de longs formulaires. Si votre modèle n'accepte pas du tout les images, WebBrain se rabat automatiquement sur l'arbre d'accessibilité.

## Comment l'utiliser

Le mode Vision est sur **Auto** par défaut, donc tout Act run dont le modèle accepte les images l'utilise déjà. Pour changer cela, ouvrez **Settings → Advanced → Vision mode** et choisissez **Auto** ou **Off**. **Vision screenshot size**, juste à côté, échange du détail contre des jetons : Economy, Balanced ou Sharp.

Vos réglages sont conservés : si vous aviez désactivé le mode Vision, il reste désactivé. Les runs Ask et Dev sont inchangés, car le mode Vision ne s'applique qu'à Act.

Choisissez la voiture qui convient à la route. Nous serions ravis de savoir laquelle vous conduisez.

Tesla et Waymo sont des marques commerciales de leurs propriétaires respectifs. WebBrain n'est affilié à aucune des deux entreprises ; ces noms ne sont qu'une analogie.

Étiquettes : #WebBrain #VisionMode #TeslaMode #BrowserAgent #ComputerUse #VisionModels #AccessibilityTree

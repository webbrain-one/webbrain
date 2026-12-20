---
title: >
  Jev et SafeSocial arrivent dans WebBrain 36.8.0
slug: webbrain-36-8-jev-safesocial
sortOrder: -300
date: 2026-09-20
readTime: 8 min read
description: >
  WebBrain 36.8.0 ajoute Jev pour des décisions de navigateur rapides et facultatives, et SafeSocial, notre classifieur local d'images Instagram développé en interne. Nos résultats sont volontairement mitigés : Jev n'a pas rendu nos charges de travail plus rapides, tandis que le modèle SafeSocial, bien plus petit, fonctionne bien pour sa tâche étroite.
excerpt: >
  WebBrain 36.8.0 ajoute deux fonctions de petits modèles très différentes. Jev est un sidecar de navigateur classifieur-plus-LLM qui n'a pas produit d'accélération significative dans nos tests. SafeSocial est notre classifieur local maison et public de 13.6 MB qui s'en sort étonnamment bien pour le filtrage Instagram moment par moment.
titleTag: >
  Jev et SafeSocial dans WebBrain 36.8.0 - Blog WebBrain
ogTitle: >
  Jev et SafeSocial arrivent dans WebBrain 36.8.0
ogDescription: >
  Deux ajouts de petits modèles, deux résultats très différents : Jev n'a pas accéléré nos charges de travail d'agent de navigateur, tandis que SafeSocial rend pratique un filtre local compact pour Instagram.
twitterTitle: >
  Jev et SafeSocial dans WebBrain 36.8.0
twitterDescription: >
  Jev est un sidecar classifieur plus LLM. SafeSocial est un classifieur local d'images Instagram de 13.6 MB. Nous avons livré les deux, et l'histoire des performances n'est pas la même.
keywords:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - open model
  - Hugging Face
  - TypeSafe
  - browser agent
  - browser automation
  - image classifier
  - Instagram
  - local AI
  - EfficientNet-Lite0
tags:
  - WebBrain 36.8.0
  - Jev
  - SafeSocial
  - Hugging Face
author: Emre Sokullu
authorUrl: https://emresokullu.com
html: true
lede: >
  WebBrain 36.8.0 livre deux fonctions facultatives qui utilisent toutes les deux un petit modèle pour garder un système plus vaste concentré : **Jev** aide à choisir une opération de navigateur, tandis que **SafeSocial** classifie les images Instagram sur votre appareil. Elles semblent être des variantes de la même idée. En pratique, elles nous ont appris une leçon utile : un petit modèle peut être excellent quand la question est étroite, mais en ajouter un à une boucle de navigateur générale ne rend pas automatiquement la boucle plus rapide.
---

## Deux petits modèles, deux tâches très différentes

Le titre de la 36.8.0 est facile à résumer : **Jev et SafeSocial sont désormais disponibles dans WebBrain.** L'histoire plus intéressante, c'est qu'ils résolvent des problèmes presque opposés.

Jev siège à côté de l'agent de navigateur principal. Il examine une vue bornée et structurée de la page et peut classer la prochaine opération prise en charge : click, fill, select, check, scroll, wait, ou une éventuelle finalisation. Le modèle plus grand reste disponible pour le raisonnement, l'entrée visuelle, les contrôles non pris en charge, la génération de texte et la vérification. Autrement dit, Jev n'est pas un cerveau de remplacement. C'est une couche de décision rapide autour d'un cerveau.

SafeSocial est bien plus étroit. Il regarde une image Instagram ou l'affiche d'une vidéo et répond à un petit ensemble de questions de classification : est-ce que cela ressemble à de la romance et de la jalousie, du luxe et du statut, du voyage et du style de vie, du FOMO social, ou une autre catégorie de comparaison sociale sélectionnée ? Si le score dépasse le seuil configuré, WebBrain peut flouter, masquer, estomper ou avertir avant que vous décidiez de révéler l'image.

Cette différence compte. Un classifieur n'a pas besoin de comprendre toute la tâche si la frontière de décision est claire. Un agent de navigateur, en général, oui.

<figure>
  <img src="/assets/webbrain-36-8-jev.jpg" alt="Jev debout à côté d'un classifieur transformer bien plus grand dans un mème de comparaison humoristique" loading="lazy">
  <figcaption>Parfois le petit classifieur est exactement le bon outil. Parfois la page reste un problème d'agent de navigateur.</figcaption>
</figure>

## Jev : un classifieur plus un LLM

La façon la plus simple d'aborder notre intégration de Jev est **classifieur + LLM**.

L'état du navigateur est converti en un inventaire compact des contrôles observés. Jev classe la prochaine opération et, au besoin, le contrôle cible à partir de cet inventaire. Si l'opération choisie est le remplissage d'un champ, un modèle de langue prépare quand même la valeur texte. Si la page exige une compréhension visuelle, une iframe, un canvas, un téléversement de fichier, un widget clavier arbitraire, ou une action hors de l'ensemble pris en charge, WebBrain revient au modèle principal. Une cible sélectionnée est aussi liée à l'état du document observé et revérifiée avant l'exécution.

Cet agencement est attractif pour une raison : la plupart des étapes de navigateur ne sont pas de l'écriture ouverte. Sur une page stable, « clique sur ce bouton visible » est une bien plus petite question que « raisonne sur toute la transcription du navigateur, le schéma d'outils et la capture d'écran, puis émet un appel d'outil valide ». Un spécialiste peut répondre à cette petite question avec un espace de sortie plus petit.

Mais le sidecar doit payer son existence. WebBrain doit quand même observer la page, construire l'état borné, faire la requête Jev, valider le résultat et décider si le modèle principal est nécessaire. Sur un workflow qui change souvent de page, demande des captures d'écran, a besoin de vérification ou revient au modèle principal, ces étapes supplémentaires peuvent dominer.

## Le résultat de performance honnête

C'est là que notre expérience diffère de l'enthousiasme autour des intégrations de Jev dans la communauté.

Le [projet Browser Use Jev Ultrafast](https://github.com/browser-use/jev-ultrafast) signale une baisse de 25% du temps médian de tâche dans une petite comparaison appariée Google Flights : de 9.450 secondes à 7.092 secondes. Il signale aussi une forte réduction des appels au protocole de navigateur, passant d'une médiane de 1,092 à 101. Les [notes de performance](https://github.com/browser-use/jev-ultrafast/blob/main/docs/performance.md) sont inhabituellement claires sur les limites : six exécutions alternées, une tâche, un profil Chrome, trois paires, et aucune affirmation que ce soit un benchmark large d'agents. La [discussion communautaire sur X](https://x.com/Layton_Gott/status/2101031818413650111) reprend la même promesse de base : Jev peut rendre les agents de navigateur radicalement plus rapides quand la boucle est façonnée autour d'actions indexées et d'un petit modèle auxiliaire.

Nous n'avons pas obtenu ce gain de performance de Jev dans WebBrain.

Ce n'est pas une affirmation que Jev est lent, ni que le résultat de Browser Use est faux. C'est un rapport sur notre charge de travail et notre architecture. Dans WebBrain, le modèle principal doit souvent gérer plus qu'une sélection propre d'action : captures d'écran, interprétation de page, valeurs dépendant de la tâche, portails de sécurité, récupération de pages obsolètes, preuves de finalisation, et sites qui ne rentrent pas dans le chemin étroit des contrôles structurés. Jev est utile quand il peut prendre avec assurance une petite étape prise en charge. Il est moins utile quand le système a déjà payé l'observation et a quand même besoin du modèle principal immédiatement après.

Donc la recommandation actuelle pour la 36.8.0 est modeste : activez Jev si vous voulez expérimenter un sidecar d'actions rapide et qu'une configuration TypeSafe est disponible, mais ne l'activez pas en attendant un multiplicateur de vitesse garanti. Mesurez vos propres tâches. Le résultat peut changer à mesure que la représentation de l'état, la politique de repli et la couverture des actions s'améliorent.

## SafeSocial : le petit modèle qui colle à la question

SafeSocial a une histoire de performance bien plus sympathique parce que sa tâche est délibérément petite.

  C'est un **classifieur d'images local multilibelle optionnel**, pas un fournisseur de chat. SafeSocial est notre modèle maison : nous avons construit le classifieur de déclencheurs pour le cas d'usage de comparaison sociale de WebBrain, puis nous l'avons publié sur [Hugging Face](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0) pour que d'autres projets puissent l'utiliser aussi. L'activer télécharge une fois un modèle EfficientNet-Lite0 de 13.6 MB depuis Hugging Face et le garde dans le navigateur. La classification d'images s'exécute sur l'appareil. Elle est désactivée par défaut et n'opère que sur les images Instagram et les images de couverture vidéo.

  C'est une distinction importante par rapport à un point de contrôle de fonctionnalité privé. L'intégration navigateur est la nôtre, mais le modèle est disponible comme artefact autonome. Si vous construisez un filtre de flux, une extension de navigateur, un outil d'analyse par lots ou une autre expérimentation local-first, vous n'avez pas besoin de reproduire l'interface WebBrain pour essayer le classifieur. Commencez par le [modèle SafeSocial public](https://huggingface.co/webbrain-one/safesocial-trigger-classifier-efficientnet-lite0), puis prenez vos propres décisions sur les libellés, les seuils et la présentation.

Les catégories actuelles sont conçues autour des déclencheurs de comparaison sociale :

- Romance et jalousie
- FOMO social
- Luxe et statut
- Voyage et style de vie
- Comparaison corporelle et beauté
- Réussite et succès
- Popularité
- Exclusivité et accès

Vous choisissez les catégories qui comptent pour vous, ajustez le seuil de score et choisissez ce qui se passe en cas de correspondance. Une image filtrée peut toujours être révélée. Le classifieur n'est pas une garantie de sécurité ; ses scores sont des estimations du modèle, et la fonctionnalité est volontairement expérimentale.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-settings.png" alt="Paramètres WebBrain SafeSocial montrant le classifieur d'images Instagram local optionnel, les catégories et le seuil de score" loading="lazy">
  <figcaption>SafeSocial est activable au choix, configurable et local après le téléchargement unique du modèle.</figcaption>
</figure>

Le modèle ne fait qu'environ 13.6 MB, mais l'important n'est pas la taille du fichier en soi. L'important, c'est que le modèle pose une question à petit espace de réponse, au moment où une image entre dans votre flux. Il n'a pas besoin d'écrire un paragraphe, de naviguer sur un site, d'inférer un objectif en plusieurs étapes, ni de décider si une tâche est terminée. Il doit produire rapidement un libellé assez utile.

Pour ces décisions Instagram moment par moment, le classifieur simple s'est montré étonnamment efficace entre nos mains. C'est le genre de résultat que nous attendons d'une fonctionnalité optionnelle : assez petit pour l'ignorer si vous n'en avez pas besoin, assez local pour garder la classification sur votre appareil, et assez ciblé pour que nous puissions expliquer ce qu'il fait.

<figure>
  <img src="/assets/webbrain-36-8-safesocial-instagram.png" alt="Flux Instagram avec une image adoucie par SafeSocial et un bouton Show image" loading="lazy">
  <figcaption>Quand SafeSocial correspond à une catégorie sélectionnée, l'image est adoucie et peut être révélée explicitement.</figcaption>
</figure>

## Pourquoi le contraste est utile

Jev et SafeSocial sont tous deux des exemples du même large réflexe d'ingénierie : router une décision étroite vers un modèle plus petit au lieu de demander à un modèle généraliste de tout faire.

Le réflexe est sain, mais l'économie est différente.

Pour SafeSocial, le classifieur remplace une décision qui autrement exigerait votre attention. Il s'exécute en bordure du flux, avec un ensemble fixe de libellés et un modèle local assez petit pour être téléchargé une fois. Pas besoin de réveiller un LLM général pour chaque image.

Pour Jev, le classifieur est inséré dans une boucle d'agent plus large. Il peut alléger la charge du modèle principal, mais il ajoute aussi une décision distante, un chemin d'extraction d'état, une validation et des replis. Il gagne quand ces coûts sont inférieurs au travail de raisonnement qu'il évite. Il perd, ou fait simplement jeu égal, quand le workflow est dominé par le raisonnement visuel, les transitions de page ou la vérification.

C'est aussi pourquoi « petit modèle » n'est pas en soi une catégorie de performance. Les bonnes questions sont :

1. Quelle est exactement la frontière de décision ?
2. À quelle fréquence le petit modèle peut-il répondre sans repli ?
3. Préparer et valider son entrée coûte-t-il moins que le travail qu'il remplace ?
4. Que se passe-t-il quand il est incertain ?

SafeSocial a aujourd'hui une réponse claire aux quatre. Jev reste une expérience active pour notre charge de travail d'agent de navigateur plus large.

## À quoi s'attendre dans la 36.8.0

Les deux fonctionnalités sont optionnelles.

Utilisez Jev quand vous voulez tester le chemin de navigateur classifieur-plus-LLM sur vos propres tâches. Laissez le modèle principal responsable des parties qui exigent raisonnement, compréhension visuelle, contrôles non pris en charge et vérifications indépendantes de finalisation.

Utilisez SafeSocial quand vous voulez un tampon configurable contre certains thèmes de comparaison Instagram. Il démarre désactivé, télécharge son petit modèle seulement quand vous le préparez, classe en local et vous permet de révéler tout ce qu'il a filtré.

La plus grande leçon de cette version est agréablement peu glamour : nous avons livré les deux fonctionnalités, les avons mesurées honnêtement, et avons obtenu deux réponses différentes. Jev pourrait devenir plus rapide pour WebBrain à mesure que le chemin se resserre et qu'une plus grande partie de la boucle navigateur peut être servie par des décisions structurées. SafeSocial démontre déjà jusqu'où un classifieur simple et ciblé peut aller quand la question est assez petite.

C'est un bon point de départ.

Étiquettes: #WebBrain #WebBrain368 #Jev #SafeSocial #TypeSafe #BrowserAgents #LocalAI #Instagram #ImageClassification

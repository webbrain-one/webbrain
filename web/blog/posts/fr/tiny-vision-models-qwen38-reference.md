---
title: >
  Comparaison de petits modèles de vision : LFM 2.5 VL vs Qwen 3.5 0.8B
slug: tiny-vision-models-qwen38-reference
sortOrder: -220
date: 2026-08-21
readTime: 7 min read
description: >
  Qwen 3.8 27B a fixé une référence solide de 74/100 dans le benchmark de vision de navigateur de WebBrain, composé de 100 cas. Nous le comparons à Qwen 3.5 0.8B et aux VLM locaux de 450M et 1.6B de Liquid AI — et expliquons pourquoi un score faible au benchmark peut néanmoins décrire un fallback utile.
excerpt: >
  Qwen 3.8 27B est clairement meilleur. La surprise, c'est que Qwen 3.5 0.8B et les minuscules modèles LFM2.5-VL peuvent encore récupérer un état de navigateur utile, surtout quand la vision sert de fallback local et non d'agent complet.
titleTag: >
  Comparaison de petits modèles de vision : LFM 2.5 VL vs Qwen 3.5 0.8B - Blog WebBrain
ogTitle: >
  Comparaison de petits modèles de vision : LFM 2.5 VL vs Qwen 3.5 0.8B
ogDescription: >
  Un benchmark de vision strict de WebBrain en 100 cas place Qwen 3.8 27B très loin devant, tout en montrant où les modèles locaux de moins de 2B peuvent encore trouver leur place dans un agent de navigateur.
twitterTitle: >
  Comparaison de petits modèles de vision : LFM 2.5 VL vs Qwen 3.5 0.8B
twitterDescription: >
  Qwen 3.8 27B a obtenu 74/100. Qwen 3.5 0.8B a obtenu 20. Les minuscules LFM2.5-VL ont obtenu moins — mais la vision en fallback est un problème produit différent.
keywords:
  - WebBrain
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
  - local vision model
  - WebGPU
  - browser agent
  - Apocalypse Mode
  - vision benchmark
tags:
  - Qwen 3.8 27B
  - Qwen 3.5 0.8B
  - LFM2.5-VL-450M
  - LFM2.5-VL-1.6B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Les petits modèles de vision ne remplacent pas une API de pointe ni un modèle local puissant comme Qwen 3.8 27B.** Notre nouveau benchmark de 100 cas le rend évident. Il montre aussi quelque chose de plus utile : un minuscule modèle peut rester suffisant quand la vision est un fallback local occasionnel, et non le cerveau responsable de toute la session de navigateur.
---

## Le résultat en un coup d'œil

Nous avons construit une nouvelle suite de 100 cas autour de l'appel exact de description de capture d'écran que WebBrain utilise pour `inspect_viewport`, les outils de capture et le routage automatique des captures. Le [benchmark complet—images, grilles d'évaluation, validation et exécuteur—est disponible sur GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision). Les cas progressent de grands contrôles évidents vers des tableaux denses, des graphiques, de l'OCR multilingue, des superpositions, des signaux contradictoires, de l'occlusion et du texte délibérément illisible.

[Qwen 3.8 27B NVFP4](https://huggingface.co/unsloth/Qwen3.8-27B-NVFP4) est la référence principale. C'est le résultat contre lequel comparer les petits modèles, pas l'affirmation que tout déploiement 27B ou toute API produira le même chiffre.

| Modèle | Paramètres | Réussis | Score moyen de la grille | Lecture |
| --- | ---: | ---: | ---: | --- |
| **Qwen 3.8 27B NVFP4** | 27B | **74/100** | **93.2%** | Référence locale solide |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | **20/100** | 41.6% | Candidat minuscule étonnamment capable |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | **12/100** | **44.4%** | Meilleure couverture partielle, taux de réussite strict plus bas |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)** | 450M | **1/100** | 21.6% | Fallback très petit, pas un remplacement VLM général |

Nous ne comparons délibérément pas la latence ici. Qwen 3.8 27B a tourné en NVFP4 via vLLM sur un GPU distant ; Qwen 3.5 0.8B a tourné via LM Studio ; les lignes LFM ont utilisé MLX. Ce sont des machines, des quantifications et des stacks d'inférence différents. La comparaison de qualité reste utile car chaque ligne a reçu les mêmes 100 images, le même prompt de production et le même évaluateur déterministe. Les chiffres de vitesse ne constitueraient pas une comparaison contrôlée des modèles.

## Ce que « réussi » veut dire

Ce n'est pas un classement général de légende d'images. Il teste un contrat d'agent de navigateur étroit mais important.

Pour chaque viewport de 1280×720, le modèle doit renvoyer six sections structurées : finalité de la page, texte visible exact, champs de saisie, signaux d'état, blocages et inconnues. L'évaluateur vérifie des faits pondérés et marque les erreurs critiques. Une réponse fluide ne réussit pas si elle manque la modale bloquante, modifie l'étiquette exacte d'un bouton, associe un statut à la mauvaise ligne d'un tableau ou devine avec assurance un texte volontairement illisible.

Cette rigueur explique pourquoi le score moyen de la grille compte à côté du taux de réussite binaire. LFM2.5-VL-450M n'a réussi qu'un cas, mais son score moyen de 21.6% montre qu'il extrayait quand même des éléments de preuve utiles. LFM2.5-VL-1.6B avait un score moyen légèrement supérieur à celui de Qwen 3.5 0.8B, pourtant Qwen a franchi plus souvent le seuil de succès complet. Les faits utiles de Qwen étaient plus concentrés dans des réponses complètes ; le LFM 1.6B répartissait davantage de crédit partiel sur toute la suite.

## Qwen 3.8 27B est la référence claire

Qwen 3.8 27B a réussi 74 cas et maintenu un score moyen de 93.2%. Plus important, il est resté utile à mesure que la suite durcissait : 85% sur les cas faciles, 80% sur les cas basiques et intermédiaires, 70% sur les cas avancés et 55% sur le dernier cinquième difficile.

Il a raflé plusieurs catégories pertinentes pour le navigateur : tableaux de bord, graphiques, tableaux de données, tableaux kanban, notifications toast, bannières de consentement, photos ordinaires et contenu à faible contraste ou occlus. Cette étendue est ce à quoi doit ressembler un modèle de vision local principal. Il ne se contente pas de lire du grand texte ; il préserve les relations et l'état à travers différents types d'interface.

Si vous pouvez exécuter Qwen 3.8 27B localement, c'est le choix évident parmi ces quatre. Une API de vision de pointe puissante est aussi un choix raisonnable quand le matériel local, le temps d'installation ou le stockage des modèles comptent plus que de garder les captures sur l'appareil.

## Qwen 3.5 0.8B est la surprise

Le résultat intéressant parmi les petits modèles est Qwen 3.5 0.8B. Vingt réussites sur 100 sont loin de la référence 27B, mais c'est remarquable pour un modèle de moins d'un milliard de paramètres.

Sa capacité n'était pas répartie uniformément. Il a réussi les cinq cas de tableaux de données, quatre des cinq cas de compréhension de photos et trois des cinq cas de cartes et voyages. Il a été bien moins fiable sur l'authentification, le paiement, les modales, le consentement, l'e-mail, le kanban, l'OCR multilingue et la calibration de l'incertitude.

Ce profil en fait un candidat pour un routage ciblé, pas un backend de vision universel. Si WebBrain sait déjà que la tâche en cours est l'extraction de lignes, une photo simple ou une carte, le modèle 0.8B peut fournir une preuve étonnamment bonne. Si la tâche dépend d'une erreur transitoire, d'un blocage ou d'un petit texte d'interface exact, le benchmark dit de ne pas lui faire confiance seul.

Nous n'avons pas encore intégré Qwen 3.5 0.8B dans la voie WebGPU de WebBrain. Le servir via LM Studio ou vLLM est simple, mais intégrer sa pile multimodale complète dans le runtime du navigateur est un problème d'ingénierie différent. Le résultat est assez fort pour que nous pensions que cela vaut la peine d'être exploré.

## Les résultats LFM sont une base de référence, pas un plafond

Les chiffres bruts de LFM2.5-VL sont modestes. Le modèle 1.6B a réussi 12 cas ; le modèle 450M en a réussi un. Le plus grand LFM a été le plus utile sur les photos, les tableaux, les tableaux kanban et les cartes. Le checkpoint 450M récupérait souvent un peu de texte visible ou un état large de la page, mais échouait au contrat complet, notamment sur les étiquettes exactes, les blocages et l'incertitude.

Il faut être franc là-dessus. LFM2.5-VL-450M n'est pas proche de Qwen 3.8 27B, et cette exécution ne justifie pas de le traiter comme un remplacement général d'un VLM de pointe.

Ce n'est pas non plus la fin de l'histoire LFM. Liquid AI recommande explicitement le fine-tuning par cas d'usage pour les checkpoints 450M et 1.6B et publie des voies de fine-tuning supervisé. Nous avons testé les modèles tels quels. Nous ne les avons pas encore fine-tunés sur le format de captures de WebBrain, les états des contrôles, la discipline des étiquettes exactes, la détection des blocages ou le comportement « ne pas deviner ».

Cela fait de ces résultats une photographie « avant » utile. Un jeu d'entraînement spécifique à WebBrain pourrait cibler directement les échecs que ce benchmark met au jour. Le fine-tuning n'est pas une garantie, et toute amélioration devrait survivre à la même suite tenue en réserve, mais la famille LFM est inhabituellement pratique pour cette expérience parce que les checkpoints sont petits et explicitement destinés à l'adaptation.

## Pourquoi WebBrain embarque toujours le fallback 450M

WebBrain ne demande pas au modèle de vision de diriger tout l'agent. Le planificateur principal choisit toujours les outils, raisonne sur l'historique et décide quoi faire ensuite. La plupart de l'état du navigateur peut souvent être récupéré depuis l'URL, le texte de la page, le DOM, l'arbre d'accessibilité et les résultats des outils. La vision intervient quand ces sources sont incomplètes : canevas, graphiques, états sélectionnés, blocages visuels, sémantique cassée, ou une capture après un changement d'état important.

Cela signifie que le modèle de vision local est utilisé relativement rarement. Son rôle est d'ajouter une preuve visuelle quand la voie normale de lecture du navigateur ne suffit pas.

Pour ce rôle, LFM2.5-VL-450M a trois avantages produit même quand son score strict au benchmark est faible :

- **Il est assez petit comme fallback dans le navigateur.** Le paquet ONNX de WebBrain fait environ 770 MB et tourne via WebGPU sur les systèmes Chromium pris en charge.
- **Les captures peuvent rester sur l'appareil.** L'observation visuelle devient du contexte texte pour le planificateur choisi au lieu d'exiger un téléversement d'image distant.
- **Il partage la même famille que le stack texte hors ligne de WebBrain.** [Apocalypse Mode](/blog/why-we-built-apocalypse-mode) utilise LFM2.5 2.6B pour la génération de texte locale et peut l'augmenter par une récupération hors ligne d'index Wikipedia et de documents installés. Le sidecar de vision 450M donne à ce stack local résilient un jeu compact d'yeux.

Dans un scénario hors ligne ou à réseau dégradé, la comparaison n'est pas toujours « 450M contre la meilleure API ». Elle peut être « 450M contre aucun modèle de vision du tout ». Le benchmark nous dit de garder ses affirmations étroites et ses sorties corroborées ; il ne dit pas que le fallback n'a aucune valeur.

## Un stack divisé pratique

Notre architecture préférée reste modulaire :

1. Utilisez **Qwen 3.8 27B en local** si vous avez le matériel et voulez une référence multimodale privée puissante.
2. Utilisez une **API de vision de pointe** si vous préférez une qualité gérée et acceptez la voie de données d'images du fournisseur.
3. Ou associez un planificateur économique uniquement texte—comme [Laguna S 2.1 via OpenRouter](/blog/poolside-laguna-s-openrouter-planner-benchmark)—au fallback local LFM2.5-VL-450M de WebBrain.

La troisième option est facile à sous-estimer. Un agent de navigateur n'a pas besoin d'acheter un appel capable de traiter des images à chaque tour de planification quand seule une minorité d'états exige une inspection des pixels. Un modèle de texte bon marché peut exécuter la boucle principale ; le sidecar local peut combler le manque visuel seulement quand c'est nécessaire.

WebBrain travaille aussi sur des voies de vision plus grandes spécifiques à un modèle. Des checkpoints expérimentaux de [Laguna XS 2.1 Vision](https://huggingface.co/webbrain-one/Laguna-XS-2.1-Vision-NVFP4) et de [DeepSeek V4 Flash Vision](https://huggingface.co/webbrain-one/DeepSeek-V4-Flash-Vision-NVFP4) sont disponibles sur notre page Hugging Face. Ces projets visent à rendre des modèles texte d'abord puissants nativement utiles sur des captures, plutôt que de dépendre pour toujours d'un petit captioner séparé.

L'option actuelle Bonsai 27B est distincte de cette comparaison. C'est une voie bêta uniquement texte pour le stack local de WebBrain ; elle ne remplace donc pas le fallback de vision et n'a pas sa place dans ce tableau de vision.

## En résumé

Les petits modèles ne remplacent pas les API de pointe ni un nouveau modèle local comme Qwen 3.8 27B. Ce n'est pas leur rôle.

Qwen 3.8 27B est le choix de qualité évident dans cette exécution. Qwen 3.5 0.8B est le petit modèle le plus surprenant et mérite davantage de travail, surtout si nous pouvons rendre son intégration navigateur/WebGPU pratique. LFM2.5-VL-1.6B est une cible d'adaptation utile. LFM2.5-VL-450M a aujourd'hui un taux de réussite strict médiocre, mais il reste petit, privé, disponible hors ligne et capable de récupérer une preuve visuelle partielle quand les outils normaux de lecture de page de WebBrain ne suffisent pas.

Voilà ce que « ça marche » signifie ici. Pas qu'un modèle de 450M devienne un modèle de 27B, ni qu'une légende chanceuse le rende digne de confiance. Cela signifie que le système peut réserver la vision coûteuse ou lourde aux cas qui en ont besoin, garder un fallback compact sur l'appareil, corroborer ses observations avec des preuves natives du navigateur, et améliorer le petit checkpoint par un fine-tuning spécifique à la tâche au fil du temps.

Tags : #WebBrain #Qwen38 #Qwen35 #LFM25VL #WebGPU #LocalAI #VisionLanguageModel #BrowserAgent #ApocalypseMode

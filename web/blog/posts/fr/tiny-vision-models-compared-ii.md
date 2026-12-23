---
title: >
  Comparaison des petits modèles de vision II : WebBrain, Gemma 4 et des modèles Qwen 3.5 plus grands entrent dans la course
slug: tiny-vision-models-compared-ii
sortOrder: -240
date: 2026-08-22
readTime: 8 min read
description: >
  WebBrain VL 2 450M rejoint notre benchmark de vision de navigateur à 100 cas aux côtés de Qwen 3.5 2B et 4B et de Gemma 4 E4B, les références antérieures de Qwen et LFM étant conservées pour le contexte.
excerpt: >
  Un fine-tuning de 450M spécifique au navigateur atteint la même bande de réussite stricte que Qwen 3.5 2B et Gemma 4 E4B tout en restant assez petit pour WebGPU. Il deviendra le modèle de vision local par défaut de WebBrain.
titleTag: >
  Comparaison des petits modèles de vision II : WebBrain face à Qwen 3.5 et Gemma 4 - Blog WebBrain
ogTitle: >
  Comparaison des petits modèles de vision II : WebBrain rejoint Qwen et Gemma
ogDescription: >
  WebBrain VL 2 450M obtient 44 réussites strictes sur un benchmark de navigateur de 100 cas, près de Qwen 3.5 2B et Gemma 4 E4B avec bien moins de paramètres.
twitterTitle: >
  WebBrain VL 2 450M rejoint la course de la vision minimale
twitterDescription: >
  44/100 réussites strictes dans la suite de vision de navigateur de WebBrain : similaire à Qwen 3.5 2B et Gemma 4 E4B avec environ un quart à un neuvième des paramètres.
keywords:
  - WebBrain VL 2 450M
  - WebBrain
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
  - Gemma 4 E4B
  - LFM2.5-VL
  - WebGPU
  - browser vision
  - vision-language model
tags:
  - WebBrain VL 2 450M
  - Qwen 3.5 4B
  - Qwen 3.5 2B
  - Qwen 3.5 0.8B
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Un modèle de 450M entraîné pour une tâche étroite peut rivaliser avec des modèles de vision à usage général bien plus gros sur cette tâche.** WebBrain VL 2 450M a réussi 44 de nos 100 cas de vision de navigateur dans sa configuration déployée ONNX/WebGPU. Qwen 3.5 2B en a réussi 39 et Gemma 4 E4B 41. Leurs scores rubricaux moyens restent supérieurs, ce n'est donc pas l'affirmation que 450M bat largement l'un ou l'autre modèle. C'est la preuve qu'un fine-tuning spécifique à la tâche peut amener un modèle véritablement minuscule dans la même bande utile d'observation du navigateur.
---

## Le tableau élargi

Notre [première comparaison de vision minimale](/blog/tiny-vision-models-qwen38-reference/) a établi la référence : les modèles LFM2.5-VL du commerce étaient compacts mais faibles sous le contrat de capture d'écran exact de WebBrain, tandis que Qwen 3.5 0.8B s'est révélé inattendument capable pour sa taille.

Ce volet ajoute quatre lignes : **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** et **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**. Chaque modèle a vu les mêmes 100 captures d'écran, le même prompt de production à six sections et la même rubrique déterministe.

![Résultats de réussite stricte pour webbrain-vl-2, trois tailles de Qwen 3.5, gemma4-e4b et lfm-2.5-vl-1.6b](/assets/browser-vision-benchmark-strict-passes.png)

*Un benchmark, un prompt de production et 100 captures de navigateur réservées. Une réussite stricte exige le contrat d'observation complet à six sections.*

| Modèle | Classe de paramètres | Réussites strictes | Rubrique moyenne | Erreurs | Lecture |
| --- | ---: | ---: | ---: | ---: | --- |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)**, MLX | 4B | **55/100** | **83.4%** | 0 | Le modèle le plus puissant de ce tableau de petits modèles |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)**, ONNX déployé | **453M** | **44/100** | 76.2% | 0 | Meilleure efficacité de réussite stricte ; prêt pour WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)**, MLX | E4B | 41/100 | 81.3% | 0 | Meilleure couverture partielle, trois réussites complètes en moins |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)**, MLX | 2B | 39/100 | 79.1% | 0 | Bande d'observation du navigateur globalement similaire |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 20/100 | 41.6% | 0 | Solide référence du commerce sous 1B |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)**, MLX | 1.6B | 12/100 | 44.4% | 0 | Preuve partielle plus souvent que réponses complètes |
| **[LFM2.5-VL-450M](https://huggingface.co/LiquidAI/LFM2.5-VL-450M)**, MLX | 450M | 1/100 | 21.6% | 0 | Le point de départ du commerce |

La [source complète du benchmark, les captures, les faits attendus, le code de notation et les fichiers de résultats commités sont sur GitHub](https://github.com/webbrain-one/webbrain/tree/main/test/vision).

Nous laissons volontairement LFM2.5-VL-3B hors de cette comparaison. Son exécution n'a pas suivi de manière fiable le contrat de sortie numéroté à six sections, donc l'inclure dans un classement de modèles compacts mesurerait surtout l'échec de formatage plutôt qu'une compréhension visuelle utile. Nous commentons ce résultat séparément dans l'histoire du fine-tuning.

## Réussite stricte et rubrique moyenne mesurent des choses différentes

Une réussite stricte est une réponse complète selon le contrat de production de WebBrain. Le modèle doit renvoyer six sections numérotées couvrant l'objectif de la page, le texte visible exact, les champs de saisie, les signaux d'état, les blocages et les inconnues. Il doit retrouver les faits pondérés de ce cas sans contradiction critique ni supposition assurée.

Le score rubrical moyen accorde un crédit partiel. Un modèle peut lire correctement un titre de page, deux contrôles et un message d'erreur, et échouer au cas parce qu'il a manqué le modal qui bloque tout le viewport. Cette réponse contribue au score moyen mais pas au comptage des réussites strictes.

C'est pourquoi les trois lignes du milieu exigent un langage prudent :

- WebBrain V2 a **plus de réussites complètes** que Gemma E4B et Qwen 2B.
- Gemma et Qwen ont des **scores rubricaux moyens plus élevés**, ce qui signifie qu'ils récupèrent davantage de la preuve attendue sur l'ensemble des 100 cas.
- La conclusion équitable est que les trois occupent une bande de performance sur la tâche similaire — et non que le modèle de 450M est universellement meilleur.

## Ce que le fine-tuning a apporté

WebBrain V2 utilise la même fondation LFM2.5-VL-450M de 452,847,616 paramètres que la ligne de base à une seule réussite. Seuls 4,128,768 paramètres LoRA — environ 0.91 % du modèle — étaient entraînables. Le checkpoint fusionné ne devient pas un modèle de plusieurs milliards de paramètres après l'entraînement ; il reste un modèle de 453M dont le comportement a été réorienté vers les captures du navigateur et le contrat de réponse de WebBrain.

Le paquet déployé utilise des plongements FP16 et les poids de l'encodeur de vision avec un décodeur fusionné symmetric-Q4. Son paquet navigateur complet fait environ **0.81 Go**. Pour l'échelle, les artefacts locaux utilisés dans la nouvelle comparaison faisaient environ 1.75 Go pour Qwen 2B MLX 4-bit, 3.06 Go pour Qwen 4B MLX 4-bit et 6.86 Go pour Gemma E4B MLX 4-bit. Ces octets ne sont pas parfaitement interchangeables — WebBrain utilise ONNX tandis que les autres lignes utilisent MLX — mais ils décrivent la différence pratique de téléchargement et de stockage.

En nombre nominal de paramètres, WebBrain V2 a environ **un quart des paramètres de Qwen 2B** et **un neuvième de ceux de Gemma E4B**. C'est le résultat d'efficacité qui mérite d'être célébré.

![Nuage de points performance contre paramètres pour webbrain-vl-2, Qwen 3.5, gemma4-e4b et lfm-2.5-vl-1.6b](/assets/browser-vision-model-size.png)

*Avec les paramètres en X et les réussites strictes en Y, WebBrain V2 est le net point aberrant d'efficacité en haut à gauche. L'étiquette E4B de Gemma désigne sa classe effective de 4B.*

## Qwen 4B reste en tête de ce tableau

Qwen 3.5 4B est la ligne la plus forte parmi les modèles rassemblés ici : 55 réussites strictes et un score rubrical moyen de 83.4 %. Son avantage persiste dans les cas plus difficiles, et il est plus fiable en OCR multilingue que les lignes plus petites.

Si votre déploiement peut l'héberger confortablement, Qwen 4B est le choix à usage général de meilleure qualité de ce groupe. Le résultat de WebBrain répond à une contrainte différente : quelle part de vision spécifique au navigateur peut tenir dans un sidecar local adapté aux extensions, exécuté via WebGPU.

## Pourquoi WebBrain V2 devient la valeur par défaut

WebBrain lit normalement d'abord le navigateur via des sources structurées : texte de la page, état du DOM, informations d'accessibilité, URLs et résultats d'outils. La vision est appelée quand les pixels contiennent une information que ces sources ont manquée — graphiques, contenu de canvas, états sélectionnés, superpositions, étiquettes à faible contraste, ou une capture après un changement d'état significatif.

Cette architecture récompense un spécialiste compact. Le modèle n'a pas besoin de remplacer le planificateur ni de résoudre tous les problèmes multimodaux. Il doit transformer un viewport du navigateur en preuve fiable assez souvent pour débloquer l'agent principal, tout en gardant les captures locales et le téléchargement raisonnable.

Pour ce rôle, V2 est une amélioration nette par rapport au fallback brut de 450M :

- 44 réussites strictes au lieu d'une dans le tableau comparable déployé/du commerce ;
- aucune API ni coût de jetons par image après le téléchargement ;
- un vrai test de fumée Transformers.js/WebGPU, pas seulement une inférence ONNX côté serveur ;
- un checkpoint à poids ouverts, un jeu de données public, des artefacts d'évaluation et des manifestes de version.

Nous faisons donc de **WebBrain VL 2 450M le modèle de vision local par défaut dans WebBrain**, remplaçant le comportement du commerce LFM2.5-VL-450M pour cet emplacement de fallback. Comme toujours, l'agent doit corroborer les affirmations visuelles à fort impact avant de cliquer, soumettre, payer ou changer l'état du compte.

## Le pouvoir du fine-tuning

WebBrain VL 2 450M est un modèle de vision minimal à poids ouverts, centré sur les tâches du navigateur et exécutable sur WebGPU. Dans ce test, il a obtenu des performances similaires à Qwen 3.5 2B et Gemma 4 E4B avec bien moins de paramètres — environ un quart à un neuvième.

Cela ne réduit pas tous les problèmes de vision à 450M paramètres. Cela montre qu'un contrat de production étroit, un benchmark réservé, des données ciblées et un fine-tuning rigoureux peuvent faire avancer un petit modèle bien au-delà de ce que son checkpoint brut suggère.

Le pouvoir du fine-tuning, en réalité.

Étiquettes : #WebBrain #WebBrainVL #Qwen35 #Gemma4 #LFM25VL #WebGPU #FineTuning #BrowserAgent #LocalAI

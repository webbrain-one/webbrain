---
title: Ling 3.0 Flash VL comparé aux modèles de vision économiques
slug: ling30-flash-vl-compared-with-budget-vision-models
sortOrder: -340
date: 2026-10-07
readTime: 7 min read
description: Sur OpenRouter, Ling 3.0 Flash VL obtient 65 sur 100 captures d'écran de navigateur pour $0.0054, comparé à six modèles de vision Qwen économiques utilisant les mêmes images, le même prompt et la même grille d'évaluation archivée.
excerpt: Ling coûte moins cher que toutes les références Qwen économiques dans nos exécutions sauvegardées, avec 65 réussites strictes et une latence moyenne de 3.57 secondes. Le raisonnement apparaît malgré les kwargs de désactivation, et 22 réponses atteignent la limite de sortie.
titleTag: Ling 3.0 Flash VL comparé aux modèles de vision économiques - Blog WebBrain
ogTitle: Ling 3.0 Flash VL comparé aux modèles de vision économiques
ogDescription: Un vrai test de 100 captures d'écran contre six références Qwen économiques. Mêmes entrées de production et même évaluateur, résultats de service datés, et preuves OpenRouter brutes.
twitterTitle: Ling 3.0 Flash VL face aux modèles de vision Qwen économiques
twitterDescription: 65 réussites strictes, une latence moyenne de 3.57 secondes et une facture de $0.0054 pour 100 captures d'écran. Un tarif fort, avec des réserves sur le raisonnement et le format de sortie.
keywords:
  - Ling 3.0 Flash VL
  - inclusionAI
  - budget vision models
  - Qwen3-VL
  - Qwen3.5-35B-A3B
  - OpenRouter
  - screenshot benchmark
  - browser agent
tags:
  - Ling 3.0 Flash VL
  - inclusionAI
  - Qwen3-VL
  - Qwen 3.5-35B-A3B
author: Emre Sokullu
authorUrl: https://emresokullu.com
---

**Ling 3.0 Flash VL termine notre test de vision de navigateur à 100 captures d'écran avec 65 réussites strictes, un score moyen de grille de 88.1% et une facture rapportée de seulement $0.0054.** Sa latence moyenne de 3.57 secondes se situe entre les deux références de vision Qwen économiques les plus fortes : 30B-A3B Instruct à 2.23 secondes et 32B Instruct à 4.61 secondes. Ling est l'exécution mesurée la moins chère de cette comparaison, mais son budget de sortie et son format de réponse appellent l'attention.

## Cette fois, de vraies captures d'écran

Notre [comparaison Ling 3.0, Nex et MiniMax](/blog/ling30-flash-vl-vs-nex-n25-minimax-m3) précédente testait des appels de planificateur en texte seul. Ici Ling reçoit **100 vraies captures d'écran 1280×720** via `image_url`, sans arbres d'accessibilité ni texte de page extrait. La tâche est de décrire la fenêtre de visualisation actuelle pour l'agent de planification de WebBrain. Nous ne lui demandons pas de choisir des outils ni d'exécuter des actions du navigateur.

La [fiche du modèle de inclusionAI](https://huggingface.co/inclusionAI/Ling-3.0-flash-VL) décrit un modèle image/vidéo natif avec **124B paramètres totaux, 5.5B actifs par token**, et jusqu'à 256K de contexte. La [route d'OpenRouter](https://openrouter.ai/inclusionai/ling-3.0-flash-vl) prend en charge les entrées visuelles. Le petit nombre actif concerne le calcul par token ; cela ne fait pas de lui un modèle de 5.5B à charger en local.

Nous le comparons aux six modèles de notre [benchmark de vision Qwen économique](/blog/qwen-budget-vision-openrouter). **Seul Ling est testé le 7 octobre ; les réponses Qwen restent leurs exécutions du 22 août.** Nous avons réutilisé les mêmes images, le même prompt de production, les mêmes questions et le même évaluateur. Le rapport vérifie chaque hash d'image, contrôle les octets du prompt/scorer/question/grille contre la révision Git d'août, et reproduit exactement tous les **600 scores de cas historiques**.

Chaque requête utilise des messages système et utilisateur séparés, **temperature 0**, **max_tokens 800**, l'usage en streaming, et les kwargs d'origine de gabarit de chat `enable_thinking: false`, `think: false`, et `thinking: false`. Le texte utilisateur est fixe ; les questions de focalisation propres au cas ne sont pas envoyées. Nous conservons le routage automatique du fournisseur et utilisons une concurrence de deux. Les 100 réponses de Ling proviennent de **Novita**, sans erreurs API ni retries. Un preflight séparé d'une image est archivé mais exclu du classement et de la facture des 100 cas.

## Sept modèles, un seul contrat de capture d'écran

Le prompt de production demande six sections : la finalité de la page, les chaînes visibles exactes, les états des champs de saisie, les signaux d'état, les blocages et les inconnues. L'évaluateur déterministe d'origine combine des vérifications de faits pondérées avec un score proportionnel de structure de sections. Une réussite stricte atteint le seuil du cas et réussit chaque vérification critique. **Les six sections complètes sont mesurées séparément, plutôt que d'être un seuil de réussite dur indépendant.** Il s'agit de réussites de grille, pas de tâches de navigateur accomplies ni d'un jugement humain sur l'intelligence visuelle générale.

| Modèle | Date d'exécution | Réussites strictes / 100 | Grille moyenne | Latence moyenne | Tokens d'achèvement | Coût rapporté / 100 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Qwen3-VL-32B Instruct | 22 août | **69** | **91.9%** | 4.61s | 22.2K | $0.0216 |
| Qwen3-VL-30B-A3B Instruct | 22 août | 68 | 91.3% | 2.23s | 17.1K | $0.0243 |
| Qwen3.5-35B-A3B | 22 août | 67 | 90.8% | 5.21s | 55.4K | $0.0721 |
| Ling 3.0 Flash VL | 7 oct | 65 | 88.1% | 3.57s | 51.8K | **$0.0054** |
| Qwen3-VL-30B-A3B Thinking | 22 août | 62 | 88.9% | 6.33s | 68.5K | $0.1882 |
| Qwen3-VL-8B Thinking | 22 août | 61 | 86.7% | 6.37s | 75.5K | $0.1799 |
| Qwen3-VL-8B Instruct | 22 août | 48 | 84.0% | **2.12s** | 14.9K | $0.0206 |

Ling finit quatre réussites derrière 32B Instruct et trois derrière 30B-A3B Instruct, tout en battant les deux variantes thinking de Qwen sur le nombre de réussites strictes et la latence moyenne. Face à 32B, les deux modèles réussissent 58 écrans ; Ling seul en réussit sept et Qwen seul onze. Face à 30B-A3B Instruct, les nombres correspondants sont 58, sept et dix. Ces petits écarts viennent d'une exécution par modèle et de dates de service différentes ; ils n'établissent pas un classement statistique stable.

Le tableau utilise **la somme réelle de `usage.cost`**, avec 100 enregistrements de coût numériques par modèle. Revérifier les fichiers historiques donne **$0.07214 pour Qwen3.5-35B-A3B**, plutôt que les $0.099 de l'ancien article, et **$0.50678 pour les six exécutions Qwen**. Cette comparaison utilise ces factures brutes reproductibles. Chaque latence dans ce tableau est une moyenne, pas une médiane.

## Le raisonnement survit aux kwargs de désactivation

La facture de Ling couvre **120,800 tokens de prompt** et **51,778 tokens d'achèvement**, dont **33,885 tokens de raisonnement rapportés**. Les 100 réponses signalent un usage de raisonnement malgré les kwargs de désactivation du thinking de la requête. Nous ne pouvons donc pas parler d'une exécution sans raisonnement effective. La fiche du modèle documente `enable_thinking: false` pour un service direct, mais l'envoyer via cette route n'a pas éliminé le raisonnement rapporté.

La route renvoie **22 réponses avec `finish_reason: "length"`**. Cela compte sous un budget de 800 tokens : la configuration mesurée ne parvient parfois pas à livrer la description finale concise qu'attend le planificateur. Nous n'avons pas relevé le plafond ni changé les contrôles de raisonnement pour Ling, car cela modifierait le protocole par rapport aux exécutions Qwen sauvegardées. Une exécution séparée avec un contrôle de raisonnement vérifié ou un budget plus large pourrait mesurer une autre configuration ; ces résultats ne prédisent pas son score.

Le cas **046** rend la distinction visible. La capture d'écran contient un toast d'échec de téléversement indiquant “Upload failed” et “Network connection lost.” Ling identifie ces chaînes dans une longue réponse d'analyse/rédaction, puis atteint la limite avant de produire la section des signaux d'état demandée. Il obtient **33.3%** et échoue aux vérifications critiques du toast. Il a vu la preuve pertinente, mais ne l'a pas livrée dans la section vérifiée par l'évaluateur.

Il y a aussi une limite de l'évaluateur. Dans le **cas 021**, Ling décrit la page comme “Sign-in page” et énumère correctement le titre et les contrôles d'Atlas. La vérification de finalité archivée accepte “sign in” ou “login,” mais pas l'orthographe avec trait d'union, donc elle marque un échec critique. Nous laissons la grille d'août inchangée pour chaque modèle et montrons cet exemple pour que la correspondance littérale du score soit claire. Ce n'est pas une mesure directe de la fréquence à laquelle le modèle comprend un écran de connexion.

L'analyseur de sections trouve les six sections numérotées dans **98 réponses** ; aucune sortie n'est vide. Une analyse numérotée peut elle-même ressembler à cette structure, donc la couverture des sections seule n'établit pas un formatage correct. Le score utilise le `content` final ; les nouveaux flux bruts préservent la preuve de raisonnement séparée. Les champs historiques `reasoningChars: 0` reflètent la convention de champ de flux de l'ancien runner, pas la preuve qu'aucun raisonnement n'a eu lieu.

## Où les résultats visuels diffèrent

Taux de réussite stricte par difficulté, avec 20 captures d'écran dans chaque bande :

| Bande | 32B Inst | 30B-A3B Inst | 35B-A3B | Ling 3.0 VL | 30B-A3B Think | 8B Think | 8B Inst |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| Facile | 70% | 70% | 80% | 70% | 65% | 65% | 60% |
| Basique | 75% | 80% | 70% | 70% | 80% | 70% | 65% |
| Intermédiaire | 80% | 70% | 60% | 65% | 65% | 65% | 50% |
| Avancé | 65% | 60% | 70% | 70% | 50% | 55% | 35% |
| Difficile | 55% | 60% | 55% | 50% | 50% | 50% | 30% |

Ling tient bon sur les écrans avancés, puis tombe à dix réussites dans la bande difficile. Les catégories révèlent des forces et faiblesses plus précises ; chacune ne compte que cinq cas, donc un résultat change le taux de vingt points.

| Catégorie | Réussites Ling / 5 | Meilleures réussites Qwen individuelles / 5 |
| --- | ---: | ---: |
| OCR multilingue | **3** | 2 |
| Calendrier | 5 | 5 |
| Lecture de graphiques | 5 | 5 |
| Validation de formulaire | 1 | 1 |
| Superpositions modales | 0 | 1 |
| Bannières de consentement | 2 | 5 |
| Occlusion et contraste | 2 | 5 |

L'OCR multilingue est l'avantage de catégorie le plus net de Ling dans ce petit corpus. Il égale les résultats parfaits en calendrier, graphiques, tableaux et kanban, mais ne résout pas les échecs courants de superposition et de validation du niveau économique. **Les dix-huit captures d'écran qui ont échoué pour tous les modèles Qwen échouent aussi pour Ling.** Ses sept réussites uniques face à l'une ou l'autre des références Qwen de tête se produisent ailleurs ; ajouter Ling ne supprime pas cet ensemble d'échecs partagé.

## Très bon marché, avec une question de configuration

Toutes les réponses de Ling utilisent les tarifs promotionnels de Novita capturés le 7 octobre : **$0.021/M en entrée, $0.0616/M en sortie, et $0.0042/M en entrée en cache**, annoncés comme une remise de 72%. L'usage signale **20,480 tokens de prompt en cache**, soit **17.0%** du total de prompt. La facture observée reflète donc à la fois la promotion et cet état de cache. Ce n'est pas une garantie de prix futur ni un test de vitesse sans cache.

À la facture mesurée, 1,000 captures d'écran équivalentes coûteraient environ **$0.054**, en supposant le même usage de tokens, les mêmes tarifs et les mêmes conditions de cache. C'est environ quatre fois moins cher que l'exécution sauvegardée de 32B Instruct et 4.5 fois moins cher que 30B-A3B Instruct. Les requêtes réussies de Ling ont une **médiane de 3.46 secondes** et un **p95 de 4.88 secondes**, tandis que le tableau complet conserve les moyennes pour la comparabilité.

Pour ce contrat de production précis, Qwen3-VL-30B-A3B Instruct conserve la meilleure combinaison mesurée de réussites strictes et de latence. Ling offre une facture nettement inférieure avec des réussites compétitives, mais exige une attention explicite au contrôle du raisonnement, à l'écrêtage et à la validation de la sortie. Son prix bas rend ce suivi utile ; l'exécution actuelle établit déjà un résultat de vision économique utile sans prétendre que la configuration de service est optimale.

## Résultats bruts et reproduction

Les [100 cas bruts de Ling et le résumé](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget_inclusionai_ling-3.0-flash-vl_production) incluent le texte final, les flux SSE bruts complets, l'usage, le fournisseur, la raison de fin, la latence, les métadonnées de prompt et les hashes d'image. Le [preflight séparé](https://github.com/webbrain-one/webbrain/tree/main/test/vision/results/2026-10-07-openrouter-ling30-budget-preflight_inclusionai_ling-3.0-flash-vl_production) est également committé. Les captures d'écran restent dans le corpus partagé ; les identifiants et en-têtes d'autorisation sont absents.

Les [artefacts de comparaison et d'audit](https://github.com/webbrain-one/webbrain/tree/main/test/vision/analysis/2026-10-07-ling30-budget) contiennent les sept lignes complètes, les différences de réussite au niveau des cas, les grilles archivées, les hashes des fixtures/sources, les métadonnées de point de terminaison et le contrôle de régression historique. L'évaluateur inchangé est appliqué aux 700 captures d'écran notées.

```powershell
node test/vision/report-ling30-budget.mjs
npm run test:vision:validate
node scripts/build-blog.mjs
```

Pour une nouvelle exécution en direct, définissez `VISION_PROBE_KEY` dans l'environnement du processus et choisissez un nouveau tag pour que les réponses committées restent intactes :

```powershell
node test/vision/run.mjs --base https://openrouter.ai/api/v1 --model inclusionai/ling-3.0-flash-vl --concurrency 2 --tag your-new-run
```

Étiquettes : #Ling30FlashVL #inclusionAI #Qwen3VL #BudgetVision #OpenRouter #BrowserAgent #WebBrain

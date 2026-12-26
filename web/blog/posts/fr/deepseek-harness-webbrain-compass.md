---
title: >
  Votre forfait Compass peut désormais exécuter un agent de codage
slug: deepseek-harness-webbrain-compass
sortOrder: 100
date: 2026-12-13
readTime: 7 min read
description: >
  WebBrain Companion peut servir un abonnement Compass aux programmes de votre ordinateur, si bien que le forfait qui répond à vos questions dans le navigateur est désormais aussi le modèle derrière DeepSeek Harness. Un abonnement, un agent de navigateur et un agent de codage.
excerpt: >
  Un abonnement Compass signifiait autrefois un assistant dans le navigateur. Il signifie désormais aussi un modèle pour l'agent de codage sur votre machine — même forfait, même quota hebdomadaire, deux emplois.
titleTag: >
  Votre forfait Compass peut désormais exécuter un agent de codage - Blog WebBrain
ogTitle: >
  Votre forfait Compass peut désormais exécuter un agent de codage
ogDescription: >
  Companion sert Compass comme un modèle compatible OpenAI sur 127.0.0.1, afin que DeepSeek Harness puisse coder avec le forfait que vous payez déjà. L'intégration navigateur fonctionne toujours, et elle n'a plus à payer pour le raisonnement.
twitterTitle: >
  Forfait Compass, agent de codage inclus
twitterDescription: >
  Le même quota hebdomadaire couvre désormais votre assistant navigateur et l'agent sur votre machine. Voici ce que cela change, et ce que cela ne change pas.
keywords:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - dsh
  - coding agent
  - MCP
  - browser agent
  - local model endpoint
  - OpenAI-compatible
tags:
  - WebBrain Compass
  - WebBrain Companion
  - DeepSeek Harness
  - MCP
lede: >
  Un abonnement Compass n'a signifié qu'une chose jusqu'ici : un assistant dans votre navigateur. Le nouveau Companion change cela. Sur un forfait payant, il peut désormais servir Compass aux programmes de votre ordinateur comme un simple modèle compatible OpenAI, ce qui signifie que le forfait que vous payez peut aussi être le modèle derrière un agent de codage. Même quota, même forfait, un second emploi.
---

Voilà le titre, et il mérite d'être dit clairement car il change à quoi sert l'abonnement. Compass était autrefois borné à l'onglet : utile pendant que vous naviguiez, inactif le reste de la journée. Le servir en loopback en fait le modèle de tout ce que vous exécutez en local — et ce qu'il y a de plus évident à exécuter en local, c'est un agent de codage.

## Ce qui a réellement changé

WebBrain Companion a toujours été une application de barre système qui place vos abonnements sur une adresse locale. Depuis cette version, il peut faire de même pour Compass lui-même : ouvrez le panneau sur un forfait payant, activez **Servir WebBrain Compass aux applications de cet ordinateur**, et `compass` ainsi que `compass-max` apparaissent sur `http://127.0.0.1:8327/v1` à côté de tout le reste. L'interrupteur est désactivé par défaut, il n'écoute que sur loopback, l'accès réseau doit rester désactivé, et le service refuse les forfaits gratuits pour ce trafic, c'est donc une fonctionnalité de forfait payant plutôt qu'un réglage que n'importe qui peut basculer.

N'importe quel client compatible OpenAI sur la machine peut l'utiliser, pas seulement ce harness : OpenCode, Goose, Kilo Code, Aider et Pi acceptent la même URL de base et le même nom de modèle, et [le guide des agents de codage](/docs/coding-agents/) donne les réglages exacts pour chacun. DeepSeek Harness en fait partie, et c'est avant tout un agent de codage : il planifie, modifie des fichiers, exécute des commandes et des tests.

## Un forfait, deux emplois

| Emploi | Qui le fait | Ce qu'il consomme |
| --- | --- | --- |
| Répondre aux questions sur la page où vous êtes, lire les formulaires, les remplir | Extension WebBrain, Compass | Votre quota hebdomadaire |
| Écrire et modifier du code, exécuter la suite, lire le dépôt | DeepSeek Harness, même forfait | Le même quota hebdomadaire |

Avant, un agent de codage signifiait une seconde facture : une clé d'API, un abonnement séparé, ou un modèle local qu'il fallait dimensionner et installer. Désormais, le forfait qui couvre déjà votre navigateur couvre aussi le travail de codage quotidien, et l'assistant navigateur continue de fonctionner pendant que vous le faites. Pour ceux qui hésitent encore sur le forfait payant, voilà l'argument : le même argent achète deux surfaces au lieu d'une.

DeepSeek Harness est un bon partenaire pour cela parce qu'il est petit et honnête sur ce qu'il est. Tout en lui est un plugin, y compris l'adaptateur de modèle, donc le diriger vers un endpoint local compatible OpenAI est un changement de réglage, pas un fork. Et son journal de session garde chaque appel d'outil consultable, ce qui compte quand le modèle est sur un forfait mesuré.

## Soyez honnête sur la moitié codage

Deux choses sont vraies à la fois. C'est réellement utile pour une journée de travail faite de petits changements : des scripts, une correction de bug avec un test, lire un dépôt inconnu, raccorder deux fichiers, un refactor que vous pourriez décrire en un paragraphe. Ce n'est pas un modèle de codage de pointe, et il ne portera pas une grande modification multi-fichiers comme le fait un abonnement de codage dédié. Si l'essentiel de votre travail ressemble au second type, gardez le harness dirigé vers un modèle plus puissant et utilisez Compass pour ce que Compass fait bien.

Le quota est aussi partagé, pas doublé. Compass payant est mesuré à la semaine, et un agent de codage renvoie son contexte à chaque tour, donc une longue session puise dans le même pot que votre navigation. Surveillez le compteur dans le panneau ; le 402 de l'extension est le service qui vous dit que la semaine est terminée, pas une estimation locale.

L'utilisation équitable s'applique toujours, et elle est formulée contre une utilisation automatisée de volume anormalement élevé. Une personne travaillant avec un agent toute la journée n'est pas la cible ; une flotte d'entre eux le serait.

## La moitié navigateur reste l'astuce la plus raffinée

Servir Compass comme modèle est la nouveauté. L'intégration plus ancienne reste celle sous-estimée : un petit plugin, `@webbrain/dsh-local`, enregistre le serveur MCP de WebBrain comme un jeu d'outils stdio local, si bien que le même harness peut piloter le navigateur dans lequel vous êtes déjà connecté.

```
dsh plugin --profile web add @webbrain/dsh-local@0.1.0
```

Associez-le une fois dans **Paramètres → Bridge → DeepSeek Harness** avec la clé qu'affiche `npx -y @webbrain/mcp-server@0.1.2 pairing-key`, puis demandez au harness d'appeler `mcp__webbrain__webbrain_connection`. Six outils apparaissent ; aucun n'est un clic brut, car la porte d'autorisation et le bouton d'arrêt de l'extension restent dans la boucle. WebBrain exécute le travail de page avec Compass, le harness lit le résultat, et les deux moitiés cessent de payer deux fois pour la même page.

## Cinq habitudes qui étirent le quota

1. **Extraire une fois, raisonner dans le harness.** Demandez `webbrain_extract` avec un schéma, puis comparez et résumez dans le harness. Relancer une passe navigateur pour chaque relance est l'habitude coûteuse.
2. **Nommez l'onglet.** Passez `tab_id` pour qu'une exécution ne cherche pas, ne devine pas et ne relise pas la mauvaise page.
3. **Ne bloquez pas sur les longues tâches.** Commencez avec `wait: false`, continuez à travailler, interrogez `webbrain_status`.
4. **Arrêtez tôt.** `webbrain_abort` coûte moins cher que cinq clics confus de plus.
5. **Répondez vous-même.** Quand une exécution renvoie `needs_user_input`, transmettez-le et répondez avec `webbrain_respond` ; le jeton le moins cher est une phrase humaine.

## Ce qui reste brut

DeepSeek Harness est une préversion développeur et le dit en toutes lettres : les versions cassent la compatibilité, et son propre document de sécurité affirme sans détour qu'il n'a pas été audité. Ce qui casse après une mise à niveau, c'est le câblage, pas le modèle — épinglez le plugin, gardez la politique d'approbation sur `ask`, et revérifiez `webbrain_connection` avant de faire confiance à une tâche planifiée.

L'extension ne maintient aussi exactement qu'un seul socket de pont sortant : WebBrain Cloud sur `17373`, MCP sur `17374`, le plugin LM Studio sur `17375`. Dirigez-le vers le harness et les deux autres se taisent jusqu'à ce que vous reveniez. Et un abonnement Compass est lié à un identifiant d'appareil, donc réinstallez l'extension ou changez de machine et vous rattachez un forfait payant.

## Essayez-le en dix minutes

```
npx @deepseek-ai/dsh web                                # 1. the harness
dsh plugin --profile web add @webbrain/dsh-local@0.1.0  # 2. the browser bridge
npx -y @webbrain/mcp-server@0.1.2 pairing-key           # 3. the pairing key
# 4. Companion panel → Serve WebBrain Compass → compass
# 5. Settings → Bridge → DeepSeek Harness → paste → Save & test
```

Demandez ensuite au harness quelque chose qui nécessite les deux moitiés : « lis les issues ouvertes dans mon dépôt, reproduis celui sur le bouton d'export, et écris un test qui échoue ». Le harness planifie et code avec Compass, WebBrain lit la page avec le même forfait, et aucune des deux moitiés ne paie une seconde facture pour le faire.

L'installation complète, les options de modèle, les garde-fous et un tableau de dépannage sont dans le guide : [DeepSeek Harness avec WebBrain](/docs/deepseek-harness/).

Étiquettes : #WebBrain #Compass #DeepSeekHarness #CodingAgent #MCP #BrowserAgent #OpenSource

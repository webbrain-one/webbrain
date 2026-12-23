---
title: >
  WebBrain lit maintenant votre stack : actions suggérées pour les pages de paquets, la Q&A, les issues, la CI et les erreurs
slug: programmer-suggested-actions
sortOrder: -301
date: 2026-12-14
readTime: 5 min read
description: >
  Ouvrez une page npm, PyPI, crates.io, Go, RubyGems ou Packagist et le panneau latéral de WebBrain propose désormais des actions en un clic : résumer la bibliothèque, vérifier ses versions et ses avis de sécurité, et trouver de vrais exemples d'utilisation. Les questions Stack Overflow, les issues et les exécutions GitHub Actions, et n'importe quel stack trace ont leurs propres actions.
excerpt: >
  Les pastilles d'actions suggérées de WebBrain couvrent désormais un vertical développeurs. Un clic résume un paquet avec sa licence, sa popularité et la santé de sa maintenance, vérifie les versions contre la GitHub Advisory Database, récupère la réponse la plus votée de Stack Overflow, résume une issue GitHub, explique une exécution CI échouée ou décode un stack trace — le tout en lecture seule.
titleTag: >
  WebBrain lit maintenant votre stack : actions suggérées pour les pages de paquets, la Q&A, les issues, la CI et les erreurs - Blog WebBrain
ogTitle: >
  WebBrain lit votre stack : actions sur les paquets, la Q&A, les issues, la CI et les erreurs
ogDescription: >
  Résumés de bibliothèques en un clic, vérification des vulnérabilités via GitHub Advisory, réponses Stack Overflow, explications des issues GitHub et de la CI, et décodage de stack traces — dans Chrome et Firefox.
twitterTitle: >
  WebBrain lit maintenant votre stack
twitterDescription: >
  Les pages npm/PyPI/crates/pkg.go.dev, Stack Overflow, les issues et les exécutions GitHub Actions, et les stack traces bénéficient désormais d'actions en lecture seule en un clic. Chrome et Firefox.
keywords:
  - WebBrain
  - npm
  - PyPI
  - crates.io
  - pkg.go.dev
  - RubyGems
  - Packagist
  - GitHub Advisory Database
  - Stack Overflow
  - GitHub issue
  - GitHub Actions
  - stack trace
  - dependency
  - browser agent
  - Chrome extension
tags:
  - npm
  - PyPI
  - Stack Overflow
  - GitHub
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Les actions pour les articles scientifiques n'étaient qu'une partie de [l'issue #335](https://github.com/webbrain-one/webbrain/issues/335) ; voici la partie développeurs.** Ouvrez une page de paquet sur npm, PyPI, crates.io, docs.rs, pkg.go.dev, RubyGems ou Packagist et le panneau latéral propose désormais **Résumer cette bibliothèque**, **Vérifier les versions et les vulnérabilités** et **Trouver des exemples d'utilisation**. Une question Stack Overflow ou Stack Exchange reçoit **Expliquer cette Q&A** avec la réponse la plus votée. Une issue GitHub reçoit **Résumer cette issue et sa reproduction**, et une exécution GitHub Actions reçoit **Expliquer cette compilation échouée**. Toute page dont le texte ressemble à un stack trace reçoit **Expliquer cette erreur**. Chacune est une action Ask en lecture seule qui nomme l'endpoint JSON gratuit exact, si bien qu'un petit modèle local peut l'exécuter — et aucune n'installe, n'exécute, ne commente ni ne relance quoi que ce soit en votre nom.
---

## Même schéma, nouveau public

Une action suggérée, c'est juste trois choses : reconnaître la page à partir de son URL, décider ce qu'une personne veut surtout faire ici, et donner au modèle un prompt qui nomme les outils et les endpoints exacts. Le vertical scientifique le faisait pour les articles ; celui-ci le fait pour les endroits où les développeurs atterrissent vraiment — registres de paquets, sites de Q&A, traqueurs d'issues, journaux de CI et occasionnel mur de texte rouge de stack traces.

## Paquets : ce que c'est, si c'est sûr, comment l'utiliser

| Pastille | Ce qu'elle fait |
| --- | --- |
| **Résumer cette bibliothèque** | Lit les métadonnées du registre et le README et indique ce que fait le paquet, ses points d'entrée et sa surface d'API, sa dernière version et son rythme de publication, sa licence, sa popularité (téléchargements ou étoiles), ses dépendances clés et la santé de sa maintenance. |
| **Vérifier les versions et les vulnérabilités** | Compare la dernière version à celle affichée sur la page, puis interroge la gratuite [GitHub Advisory Database](https://github.com/advisories) pour trouver les avis de sécurité avec leur sévérité et la version corrigée. Si GitHub n'a rien, elle dit « aucun avis trouvé », pas « définitivement sûr ». |
| **Trouver des exemples d'utilisation** | Récupère des extraits d'import et d'appel prêts à copier-coller depuis le README et la documentation du projet lui-même, en précisant la version visée par chacun et en signalant les appels dépréciés. |

Elle couvre **npm** (`registry.npmjs.org`), **PyPI** (`pypi.org/pypi/<pkg>/json`), **crates.io**, **docs.rs**, **pkg.go.dev** (via deps.dev), **RubyGems** et **Packagist**. Chaque prompt encode en dur la véritable API de cet écosystème et le libellé d'écosystème GitHub Advisory Database correspondant (`npm`, `pip`, `rust`, `go`, `rubygems`, `composer`), si bien que l'agent n'a pas à deviner — la même leçon tirée des actions pour les articles, où deviner la forme d'une API avait produit une série de 400. La recherche d'avis passe volontairement par un **GET** sur `api.github.com/advisories`, parce que le mode Ask considère un POST comme une mutation et le refuserait ; c'est aussi pourquoi OSV.dev, dont l'endpoint de requêtes n'accepte que POST, n'est pas utilisé ici.

## Q&A, issues et CI

- **Expliquer cette Q&A** (Stack Overflow et le réseau Stack Exchange au sens large) : lit la question et les réponses, et récupère les réponses classées depuis l'[API Stack Exchange](https://api.stackexchange.com) pour que la solution acceptée ou la plus votée, ses réserves et les meilleures alternatives remontent proprement. Elle associe chaque hôte à son site id d'API (`stackoverflow`, `superuser`, `serverfault`, `askubuntu`, ou le sous-domaine `*.stackexchange.com`).
- **Résumer cette issue et sa reproduction** (issues GitHub) : reformule le rapport, les étapes de reproduction et l'environnement, le comportement attendu par rapport au comportement réel, le triage en cours et quels codes une correction toucherait — à partir de l'issue structurée renvoyée par l'API GitHub. Elle ne commente, ne libelle ni ne ferme rien.
- **Expliquer cette compilation échouée** (exécutions GitHub Actions) : lit le journal du job échoué, épingle l'étape en erreur et la ligne d'erreur, explique la cause probable et suggère le changement de configuration ou de code. Si le journal est replié, elle indique quelle partie elle n'a pas pu lire.

## Tout stack trace est expliqué

Certaines erreurs n'habitent pas un site convivial — c'est une page remplie de `TypeError: … is not a function` et de frames `at … (file:line:col)`. Un signal de stack trace sur le texte de la page ajoute **Expliquer cette erreur**, qui identifie l'exception et le frame le plus profond du projet, explique la cause racine et donne des étapes de correction concrètes. Une page de prose normale ne le déclenche jamais.

## Lecture seule, et honnête sur la couverture

Chaque action s'exécute en mode Ask et le dit : pas d'installation, pas de `npm add`, pas de commentaire, pas de relance, pas de push. Et quand une source est incomplète — liste d'avis vide, journal de CI replié, trace tronquée — le prompt demande au modèle de le dire clairement plutôt que d'affirmer la sécurité ou l'exhaustivité. Comme les prompts nomment les endpoints exacts, un petit modèle local peut exécuter tout le flux sans planificateur de pointe.

## Disponibilité

Chrome et Firefox, dans WebBrain 50.9.0 et ultérieur. C'est la partie développeurs de [l'issue #335](https://github.com/webbrain-one/webbrain/issues/335) ; la partie scientifique est sortie en premier, et les parties étudiants, juridique, finance, médicale et brevets sont prévues ensuite sur le même schéma.

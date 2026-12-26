---
title: >
  WebBrain lit désormais les articles avec vous : actions suggérées pour arXiv, PubMed et les PDF
slug: scientific-paper-suggested-actions
sortOrder: -300
date: 2026-12-14
readTime: 6 min read
description: >
  Ouvrez un preprint arXiv, un abstract PubMed ou un PDF d'article et le panneau latéral de WebBrain propose désormais des actions en un clic : résumer l'article, rechercher ses auteurs avec h-index et profils sociaux, vérifier s'il a été rétracté, récupérer le BibTeX, trouver des travaux liés et localiser le code. Cela fonctionne aussi sur les PDF ouverts.
excerpt: >
  Les pastilles d'actions suggérées de WebBrain reconnaissent désormais les articles de recherche sur arXiv, PubMed, bioRxiv, Semantic Scholar, OpenReview et les principaux éditeurs. Un clic résume l'article, creuse le h-index et le profil LinkedIn ou X de chaque auteur, vérifie rétractations et corrections, extrait le BibTeX, trouve les travaux qui citent l'article ou localise le code, même quand l'article est ouvert sous forme de PDF brut.
titleTag: >
  WebBrain lit désormais les articles avec vous : actions suggérées pour arXiv, PubMed et les PDF - Blog WebBrain
ogTitle: >
  WebBrain lit les articles : actions suggérées pour arXiv, PubMed et PDF
ogDescription: >
  Résumés d'articles en un clic, recherche du h-index et des profils sociaux des auteurs, vérification des rétractations et des avis, BibTeX, travaux liés et liens de code, sur les pages d'articles et les PDF ouverts, dans Chrome et Firefox.
twitterTitle: >
  WebBrain lit désormais les articles avec vous
twitterDescription: >
  Ouvrez une page arXiv ou un PDF d'article et obtenez des résumés en un clic, le h-index et les profils sociaux des auteurs, une vérification de rétractation, le BibTeX, des travaux liés et des liens de code. Chrome et Firefox.
keywords:
  - WebBrain
  - arXiv
  - PubMed
  - bioRxiv
  - Semantic Scholar
  - OpenAlex
  - Crossref
  - Google Scholar
  - ORCID
  - h-index
  - BibTeX
  - retraction
  - research paper
  - PDF
  - suggested actions
  - browser agent
  - Chrome extension
tags:
  - arXiv
  - Semantic Scholar
  - Google Scholar
  - PubMed
  - OpenAlex
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **PubMed liste deux avis de rétractation pour le même article.** Lequel a retiré l'étude entière ? Voici comment vérifier dans WebBrain avant de le sauvegarder ou de le citer.
html: true
intro: |
  <figure class="intro-video">
    <video controls playsinline preload="none" width="1440" height="1080"
           aria-label="Vérifiez le statut de rétractation d'un article avec WebBrain sur PubMed" aria-describedby="demo-caption"
           poster="/assets/pubmed-retraction.jpg">
      <source type="video/mp4" src="/assets/pubmed-retraction.mp4">
      <a href="/assets/pubmed-retraction.mp4">Regarder la démo PubMed de 30 secondes</a>
    </video>
    <figcaption id="demo-caption">30 secondes · Sous-titres en anglais · <a href="https://pubmed.ncbi.nlm.nih.gov/9500320/">Ouvrir l'article sur PubMed</a></figcaption>
  </figure>

  Ouvrez un preprint arXiv, une fiche PubMed ou un PDF d'article. Choisissez **Vérifier la rétractation et le statut** dans le panneau latéral de WebBrain pour rechercher rétractations, corrections et marques d'inquiétude. Suivez les liens de la réponse pour lire les avis vous-même.

  Vous pouvez aussi consulter les identifiants ORCID et les h-index des auteurs, exporter une citation BibTeX, résumer l'article, trouver des travaux liés ou chercher le code et les jeux de données.
---

## Les actions suggérées sont du contexte, pas du bruit

Quand le panneau latéral de WebBrain s'ouvre sur une nouvelle conversation, il lit l'onglet actif et propose des actions suggérées sous forme de pastilles : jusqu'à quatre, ou six sur un onglet d'article ou de PDF pour ne rien laisser passer. Un appel Google Meet reçoit *Enregistrer cette réunion*. Une pull request GitHub reçoit *Examiner cette pull request*. Une page produit d'un marchand connu reçoit *Trouver des codes promo*. Un profil LinkedIn reçoit *Rechercher cette personne*.

Cette sensibilité au contexte est l'objet du [ticket #335](https://github.com/webbrain-one/webbrain/issues/335), et sa partie scientifique est désormais dans l'arbre. Une page d'article est l'un des endroits les plus courants où « que ferais-je de cette page ? » a une réponse riche, et le navigateur est déjà assis sur la seule copie du document.

## Ce qui compte comme un article

La détection est de forme URL, elle fonctionne donc avant toute extraction :

- **arXiv** : `/abs/`, `/pdf/` (avec ou sans le suffixe `.pdf`, ids versionnés inclus) et les rendus HTML sous `/html/`.
- **Preprints et index** : bioRxiv et medRxiv, PubMed dans sa forme canonique `pubmed.ncbi.nlm.nih.gov/<pmid>/` comme sur le chemin legacy `/pubmed/<pmid>`, Europe PMC, les pages d'articles de Semantic Scholar, les DOI résolus via `doi.org`.
- **Éditeurs** : Nature, Science, ScienceDirect, Springer, PLOS, MDPI, Frontiers, la ACM Digital Library, IEEE Xplore, OpenReview, ResearchGate, Cell, The Lancet, NEJM, BMJ, Oxford et Cambridge University Press, Hindawi, Copernicus, SAGE, Taylor & Francis, Wiley, Academia.edu, eLife, ACS, PNAS, Karger, SPIE, BioMed Central, SciELO, APA PsycNet et Lens. Plus les fiches d'études de ClinicalTrials.gov et les graphes de Connected Papers.
- **Personnes** : profils Google Scholar (`citations?user=…`), fiches ORCID, pages d'auteurs Semantic Scholar, profils ResearchGate.

Les hôtes imitants (`arxiv.org.evil.test`) et les routes sans article (un index `/list/` d'arXiv, une racine d'éditeur nue) sont volontairement rejetés, et chaque action article est vérifiée par des tests de régression qui tournent à l'identique sur les copies Chrome et Firefox du module.

## Les six actions sur une page d'article

| Pastille | Ce qu'elle fait |
| --- | --- |
| **Résumer cet article** | Lit la page ou le PDF et renvoie la question de recherche, la méthode, les résultats phares avec des chiffres concrets et les limites déclarées par les auteurs, et commence par une rétractation ou un avis éditorial quand il y en a un. Sur arXiv, le prompt connaît déjà le PDF et les endpoints de l'export-API, il évite donc les errances. |
| **Rechercher les auteurs** | Celle qu'on nous a le plus réclamée. Elle extrait la liste des auteurs, puis pour chacun récupère le h-index, les totaux de citations, l'ORCID et les affiliations d'abord depuis l'[API auteurs OpenAlex](https://api.openalex.org/authors) publique et ensuite depuis [Semantic Scholar](https://api.semanticscholar.org/graph/v1/author/search), et cherche les pages sociales et de profil publiques de chaque auteur afin de lister leurs liens Google Scholar, **X/Twitter**, LinkedIn, page personnelle et ORCID. Un nom pouvant appartenir à deux chercheurs différents est signalé comme correspondance possible plutôt que présenté comme un fait. |
| **Vérifier la rétractation et le statut** | Inspiré des badges de rétractation d'Asta/Scite : résout l'article dans OpenAlex (`is_retracted`, `pull_notice_works`) et recoupe avec les avis `updates`/`update-type` de Crossref, puis signale rétractations, corrections, errata et marques d'inquiétude avec les liens. Si une source n'a pas de fiche, elle le dit au lieu de deviner. |
| **Obtenir la citation et le BibTeX** | Sur arXiv, récupère le BibTeX officiel depuis `arxiv.org/bibtex/<id>`. Sur une page de destination de DOI, utilise la négociation de contenu de `doi.org`. Ailleurs, construit l'entrée à partir des métadonnées visibles et indique qu'elle est dérivée et non récupérée. |
| **Trouver les articles liés et citants** | Les endpoints citations et références de Semantic Scholar, regroupés avec les liens et une ligne par travail sur la façon dont il est lié. |
| **Trouver le code et les jeux de données** | D'abord les liens présents sur la page : GitHub, Papers with Code, Hugging Face, archives supplémentaires, puis l'API Papers with Code par id arXiv. Chaque lien est vérifié contre l'article avant d'être signalé. |

Les pages de profil de chercheurs reçoivent **Résumer ce chercheur** : affiliation, domaines, h-index et totaux de citations tels qu'affichés, les articles les plus cités et les mêmes liens de profil OpenAlex/Scholar/X/LinkedIn. Une page de recherche Google Scholar reçoit **Classer ces résultats de recherche**, qui fusionne les doublons preprint et revue et recommande quoi lire en premier.

## Pourquoi OpenAlex d'abord, pas seulement Semantic Scholar

La première version de l'action auteurs s'appuyait entièrement sur Semantic Scholar. Une vraie trace de son exécution sur un PDF arXiv a raconté l'histoire : l'agent a lancé quatre recherches d'auteurs d'un coup, deux ont renvoyé **HTTP 429** depuis le pool partagé non authentifié, l'agent a improvisé un appel OpenAlex malformé qui a renvoyé **400**, l'a répété, et le loop guard de l'exécution l'a arrêté avant qu'il atteigne Google ou les profils sociaux. Les métriques viennent donc d'abord d'OpenAlex : il est fiable et renvoie h-index, citations, ORCID et affiliation là où Semantic Scholar renvoie des 429, Semantic Scholar restant une source secondaire, avec une règle explicite : sur un 429, gardez ce qu'OpenAlex a donné et passez à la suite, et ne relancez jamais le même endpoint en échec. La même règle d'honnêteté façonne la vérification de rétractation : un article n'est jamais déclaré sain à partir d'une seule source.

## Les PDF sont la partie délicate

Un onglet PDF est la pire cible possible pour une extension de navigateur. Chrome ouvre désormais les PDF dans la propre page visionneuse de WebBrain, et Firefox les affiche dans un document pdf.js privilégié que les content scripts ne peuvent pas atteindre. Dans les deux cas, la sonde de page habituelle ne renvoie rien, donc une implémentation naïve n'affiche aucune suggestion exactement quand on en a le plus besoin.

Deux choses y remédient. Le panneau latéral se rabat sur l'URL et le titre de l'onglet dès que l'URL identifie elle-même un document : un `.pdf`, une route `/pdf/` d'arXiv, ou la page visionneuse de WebBrain qui enveloppe l'URL réelle même quand le lien enveloppé ne contient pas `.pdf`, si bien que les actions article apparaissent sur un onglet PDF nu. Et les prompts s'appuient sur la redirection existante de l'agent : `read_page` sur un onglet PDF passe le relais à `read_pdf`, qui télécharge le binaire et extrait le texte page par page, avec pagination via `fromPage`/`toPage`. Un PDF scanné sans texte extractible est signalé comme scanné au lieu d'être silencieusement résumé à partir du nom de fichier. Tout autre PDF ouvert : une facture, un manuel, un contrat, reçoit une simple action **Résumer ce PDF**.

## En lecture seule par défaut

Chaque action article s'exécute en mode Ask. Rien ne se connecte, ne suit, n'envoie de message ni ne modifie quoi que ce soit ; les prompts le disent explicitement, car « rechercher les auteurs » n'est qu'une mauvaise instruction de trop d'un agent qui envoie des messages privés à cinq professeurs sur LinkedIn. Tout ce que l'exécution lit : la page, les octets du PDF, les réponses des API, est enveloppé comme contenu non fiable, si bien qu'un article dont l'abstract glisse une prose impérative ne peut pas orienter l'agent. Et parce que les prompts nomment les appels d'outils exacts (les endpoints OpenAlex et Semantic Scholar, la route BibTeX d'arXiv), un petit modèle local peut exécuter tout le flux sans plan de modèle frontière.

## Disponibilité

Les premières actions article sont sorties dans WebBrain 50.9.0 pour Chrome et Firefox. **Vérifier la rétractation et le statut** demande la 50.10.0 ou plus récent. La partie scientifique de #335 est arrivée par étapes : la détection et les premières actions article dans la [PR #728](https://github.com/esokullu/webbrain/pull/728), la recherche d'auteurs avec OpenAlex en premier et les liens sociaux et X dans la [PR #730](https://github.com/esokullu/webbrain/pull/730), et la vérification rétractation et statut avec une couverture d'éditeurs plus large dans la [PR #731](https://github.com/esokullu/webbrain/pull/731). La partie Stripe de #335 est reprise séparément.

Si vous lisez des articles dans le navigateur, la rangée de pastilles devrait maintenant donner l'impression d'avoir enfin lu la pièce.

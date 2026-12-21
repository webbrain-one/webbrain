---
title: >
  WebBrain pour les avocats : actions suggérées pour les décisions de justice, les dossiers de procédure, les lois et les projets de loi
slug: legal-suggested-actions
sortOrder: -303
date: 2026-12-14
readTime: 4 min read
description: >
  Ouvrez une décision de justice, un dossier de procédure, une loi ou un projet de loi et le panneau latéral de WebBrain propose désormais des actions juridiques en un clic : résumer l'affaire, trouver la jurisprudence et les décisions similaires, extraire les références sur lesquelles elle s'appuie, résumer le dossier et les délais, vérifier le texte en vigueur d'une loi, ou résumer un projet de loi et son état d'avancement.
excerpt: >
  Les pastilles d'actions suggérées de WebBrain couvrent désormais un domaine juridique. Sur les décisions de justice, vous obtenez Résumer cette affaire, Trouver la jurisprudence et Extraire les citations clés ; les dossiers de procédure obtiennent un résumé des délais ; les lois et les projets de loi obtiennent des résumés du texte en vigueur et de l'état d'avancement — le tout en lecture seule, avec un avertissement « ceci n'est pas un conseil juridique ».
titleTag: >
  WebBrain pour les avocats : actions suggérées pour les décisions de justice, les dossiers de procédure, les lois et les projets de loi - Blog WebBrain
ogTitle: >
  WebBrain pour les avocats : actions sur les affaires, les dossiers, les lois et les projets de loi
ogDescription: >
  Résumés d'affaires en un clic, recherche de jurisprudence, extraction des citations, délais des dossiers, état d'une loi et avancement des projets de loi — en lecture seule, dans Chrome et Firefox.
twitterTitle: >
  WebBrain lit désormais le droit avec vous
twitterDescription: >
  Décisions de justice, dossiers de procédure, lois et projets de loi bénéficient désormais d'actions en un clic : résumé, jurisprudence, citations, délais et état d'avancement. Lecture seule. Chrome et Firefox.
keywords:
  - WebBrain
  - legal
  - court opinion
  - case law
  - CourtListener
  - Google Scholar Case Law
  - Cornell LII
  - docket
  - statute
  - bill
  - precedent
  - browser agent
  - Chrome extension
tags:
  - CourtListener
  - case law
  - legal
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **La quatrième tranche du [numéro #335](https://github.com/webbrain-one/webbrain/issues/335) est dédiée au travail juridique.** Ouvrez une décision de justice sur CourtListener, Google Scholar Case Law, Cornell LII ou Justia et le panneau latéral propose **Summarize this case**, **Find precedent & similar cases** et **Extract key citations**. Un dossier de procédure bénéficie de **Summarize the docket & deadlines**. Une loi ou un règlement — eCFR, Cornell LII, EUR-Lex, legislation.gov.uk, Legifrance — bénéficie de **Summarize this statute & current text**. Un projet de loi sur congress.gov bénéficie de **Summarize this bill & status**. Tout est en lecture seule : WebBrain ne dépose jamais rien, ne signe rien et ne modifie aucune page, et chaque résumé porte une mention claire « ceci n'est pas un conseil juridique ».
---

## Même schéma, enjeux plus lourds

Les pages juridiques se prêtent naturellement aux actions suggérées, car le travail est répétitif et la source est déjà ouverte dans l'onglet : lire une décision, en dégager la solution, repérer ce qui la cite, noter les délais. La détection repose sur la forme de l'URL (tribunaux, sites de jurisprudence, hébergeurs de lois, assemblées législatives), et les actions nomment l'outil de lecture exact afin qu'un petit modèle puisse les exécuter.

## Décisions de justice et jurisprudence

- **Summarize this case** lit la décision (une décision en PDF emprunte le même chemin `read_pdf` que les PDF papier) et restitue les parties et la phase procédurale, les questions de droit, la solution et le raisonnement décisif, les éventuelles opinions dissidentes ou concordantes, et le dispositif — avec les références de page ou de section.
- **Find precedent & similar cases** extrait le nom de l'affaire, la citation et les questions en litige, puis recherche la jurisprudence sur CourtListener et Google Scholar, en regroupant les résultats selon leur incidence sur la question (favorables, contraires, fondateurs).
- **Extract key citations** dresse la liste des affaires, lois et règlements auxquels le document se réfère et ce que chacun étaye, en signalant tout ce que la page marque comme annulé, modifié ou abrogé.

## Dossiers de procédure, lois et projets de loi

- Un dossier de procédure CourtListener bénéficie de **Summarize the docket & deadlines** : une lecture chronologique des actes et des ordonnances, l'état actuel de la procédure, les parties et leurs conseils, et les prochaines dates, avec les lacunes signalées lorsque le dossier n'est pas entièrement chargé.
- Les lois et les règlements bénéficient de **Summarize this statute & current text** : la compétence et la citation, ce qu'exige la disposition, les termes définis, les exceptions et les sanctions, et la date d'entrée en vigueur ou de modification indiquée sur la page — et il précise de quelle version il a pris connaissance plutôt que d'affirmer que la loi est à jour.
- Les projets de loi bénéficient de **Summarize this bill & status** : intitulé, auteurs, étape législative et dernière action, principales dispositions et saisines de commissions.

## Pourquoi pas de citateur, et pourquoi c'est honnête

Les deux difficultés de la recherche juridique — cette règle est-elle toujours en vigueur et quelles sont les histoires éditoriales — exigent normalement un citateur payant (KeyCite, Shepard's) ou l'API CourtListener, qui requiert désormais un jeton. WebBrain ne fait pas semblant. L'action jurisprudence utilise la recherche de jurisprudence déjà affichée par le navigateur, et les consignes disent clairement que le sort ultérieur de la décision n'a pas été vérifié et que l'état de la loi n'a pas été contrôlé de façon indépendante. Chaque résumé est étiqueté **ceci n'est pas un conseil juridique**.

## Lecture seule, et sûr

Rien ne dépose de document, ne signe quoi que ce soit, ne soumet de formulaire et ne modifie de page. Les exécutions juridiques restent en mode Ask, et tout ce qui est lu est traité comme un contenu non fiable, de sorte qu'un mémoire ou une décision qui cache du texte impératif ne peut pas orienter l'agent.

## Disponibilité

Chrome et Firefox, dans WebBrain 50.9.0 et les versions ultérieures. C'est la tranche juridique du [numéro #335](https://github.com/webbrain-one/webbrain/issues/335) ; les tranches scientifique, développeur et étudiante sont sorties avant elle, et les tranches finance, médicale et brevets sont prévues ensuite sur le même schéma.

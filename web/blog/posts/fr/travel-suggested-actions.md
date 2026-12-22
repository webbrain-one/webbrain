---
title: >
  WebBrain planifie le voyage : actions suggérées pour vols, hôtels et itinéraires
slug: travel-suggested-actions
sortOrder: -310
date: 2026-12-14
readTime: 4 min read
description: >
  Ouvrez un vol, un hôtel ou une location sur Booking.com, Expedia, Kayak, Skyscanner, Airbnb ou Google Travel et le panneau latéral de WebBrain propose désormais des actions voyage en un clic : résumer l'option et ses frais, expliquer les tarifs et les règles d'annulation, comparer avec des alternatives, ou résumer une confirmation et ses échéances.
excerpt: >
  Les pastilles d'actions suggérées de WebBrain couvrent désormais un vertical voyage. Sur un vol ou un hôtel, vous obtenez Résumer cette option, Expliquer les tarifs et les règles d'annulation, et Comparer avec les alternatives ; sur une confirmation, vous obtenez un résumé complet de l'itinéraire et les échéances clés — tout en lecture seule, et cela ne réserve ni ne paie jamais.
titleTag: >
  Actions suggérées pour vols, hôtels et itinéraires - Blog WebBrain
ogTitle: >
  WebBrain lit votre voyage : options, règles tarifaires, comparables et itinéraires
ogDescription: >
  Résumés d'options de voyage en un clic, explications des tarifs et annulations, recherches comparables et résumés d'itinéraire et d'échéances sur Booking, Expedia, Kayak, Airbnb et plus — en lecture seule, dans Chrome et Firefox.
twitterTitle: >
  WebBrain planifie désormais le voyage
twitterDescription: >
  Booking, Expedia, Kayak, Skyscanner, Airbnb et Google Travel proposent désormais des actions en un clic : résumé, règles tarifaires, comparaison et itinéraire. Lecture seule. Chrome et Firefox.
keywords:
  - WebBrain
  - travel
  - Booking.com
  - Expedia
  - Kayak
  - Skyscanner
  - Airbnb
  - flight
  - hotel
  - cancellation
  - itinerary
  - browser agent
  - Chrome extension
tags:
  - travel
  - Booking.com
  - Airbnb
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Le onzième volet de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) est dédié au voyage.** Ouvrez un vol, un hôtel ou une location sur Booking.com, Expedia, Kayak, Skyscanner, Airbnb, Hotels.com, TripAdvisor, Priceline, Agoda ou Google Travel et le panneau latéral propose **Résumer cette option** (le prix et ce qu'il couvre, les dates, l'itinéraire ou la localisation, le type de chambre ou de siège, et les frais ajoutés au paiement), **Expliquer les tarifs et les règles d'annulation** (échéances et frais de modification et d'annulation, remboursabilité, bagages, dépôts) et **Comparer avec les alternatives** (une recherche comparable affichée pour les mêmes dates). Sur une page de confirmation ou d'itinéraire, vous obtenez **Résumer cet itinéraire** et **Détails clés et échéances**. Tout est en lecture seule : WebBrain ne réserve jamais, ne paie jamais et ne touche pas à vos données de paiement, et il signale que les prix affichés peuvent changer.
---

## Le même pattern, dans le labyrinthe du paiement

Les sites de voyage sont l'endroit où le prix affiché et le prix réel divergent, et où les petites lignes de l'annulation décident du voyage. Ils sont aussi fortement filtrés contre les bots pour un simple fetch, donc chaque action lit l'onglet ouvert avec `read_page` et utilise `research_url` pour les comparables — pas d'API JSON. La détection distingue une option unique, une liste de recherche et une page de confirmation.

## Une option

- **Résumer cette option** indique le prix et la devise et ce qu'ils couvrent, les dates ou horaires, l'itinéraire ou la localisation, les escales ou les détails d'enregistrement, le type de chambre ou de siège, toute note d'avis, et les extras inclus par rapport aux extras payants — bagages, taxes, frais de station — en citant la page et en notant que le prix peut changer.
- **Expliquer les tarifs et les règles d'annulation** extrait les échéances et frais de modification et d'annulation, la remboursabilité, les règles de non-présentation, les bagages et les conditions de dépôt, et les horaires d'enregistrement, en citant la formulation exacte de la politique et en signalant tout ce qui n'est pas évident.
- **Comparer avec les alternatives** cherche sur le même site des options comparables pour vos dates et pèse le prix total, les horaires, la localisation et la flexibilité, en recommandant le meilleur rapport qualité-prix avec les compromis.

## Une confirmation

Sur une confirmation de réservation ou un itinéraire, **Résumer cet itinéraire** liste chaque trajet ou séjour avec les dates, les horaires, les numéros de confirmation et les totaux, et **Détails clés et échéances** fait apparaître les horaires d'enregistrement et d'embarquement, les échéances d'annulation et de modification, les dates de paiement et tout document ou action requis.

## Lecture seule, et cela ne réserve pas

Rien ici ne réserve, ne paie ni ne saisit de carte — le moment où un agent clique sur « réserver » est le moment que vous ne vouliez pas. Les prix sont présentés comme affichés et susceptibles de changer, et les racines de portails et les hôtes similaires ne reçoivent pas d'actions voyage.

## Disponibilité

Chrome et Firefox, dans WebBrain 50.10.1 et versions ultérieures. C'est le volet voyage de [issue #335](https://github.com/webbrain-one/webbrain/issues/335) ; les volets scientifique, développeur, étudiant, juridique, médical, financier, brevets, emploi, immobilier et actualité sont sortis avant lui, et la prise en charge suivante est prévue sur le même pattern.

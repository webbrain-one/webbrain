---
title: >
  WebBrain Compass VLD v6 2B : vision navigateur et routage d'agents à l'état de l'art sur matériel grand public
slug: webbrain-compass-vld-v6-2b
sortOrder: -460
date: 2026-10-31
readTime: 8 min read
description: >
  Évaluation complète de WebBrain Compass VLD v6 2B sur la suite figée de 100 cas de vision du viewport du navigateur de WebBrain et sur le benchmark compact de routage d'outils d'agents, exécutée en local sur du matériel NVIDIA RTX 5060 Ti.
excerpt: >
  WebBrain Compass VLD v6 2B établit un nouvel état de l'art historique sur le benchmark de vision navigateur de WebBrain avec 66/100 réussites strictes et un score de grille d'évaluation de 90.2 %, ainsi que la première place en routage compact d'outils avec 42.7 % de correspondance lâche et zéro anti-pattern.
titleTag: >
  WebBrain Compass VLD v6 2B : benchmark et publication - Blog WebBrain
ogTitle: >
  WebBrain Compass VLD v6 2B : vision SOTA et routage d'agents
ogDescription: >
  Le nouveau spécialiste navigateur 2B de WebBrain atteint 66/100 réussites strictes en vision et 42.7 % de précision de routage compact en local sur NVIDIA RTX 5060 Ti.
twitterTitle: >
  WebBrain Compass VLD v6 2B : vision et routage navigateur SOTA
twitterDescription: >
  Un spécialiste 2B qui surpasse les modèles 4B en compréhension du navigateur : 66/100 réussites strictes en vision et 90.2 % de score moyen de grille d'évaluation sur GPU grand public.
keywords:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - browser vision
  - vision benchmark
  - tool routing
  - agent benchmark
  - NVIDIA RTX 5060 Ti
  - llama.cpp
  - WebBrain
  - multimodal
  - on-device AI
tags:
  - WebBrain Compass
  - LFM3-VLD
  - Liquid AI
  - NVIDIA RTX 5060 Ti
author: Emre Sokullu
authorUrl: https://emresokullu.com
lede: >
  **Un modèle multimodal spécialisé de 2B peut surpasser les architectures à usage général de 4B lorsqu'il est affiné sur de véritables environnements navigateur.** Dans notre évaluation complète à double benchmark, le nouvellement entraîné [WebBrain Compass VLD v6 2B](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b) a établi un nouvel état de l'art sur la suite figée de 100 cas de vision du viewport du navigateur de WebBrain avec **66 réussites strictes sur 100** et un **score moyen de grille d'évaluation de 90.2 %** à une latence de 1.87 seconde sur un unique GPU NVIDIA GeForce RTX 5060 Ti. Parallèlement, dans le benchmark multi-tours de routage compact d'outils d'agents, il a atteint un plus haut historique de **38/89 (42.7 %) de taux de correspondance lâche de familles d'outils avec zéro régression d'anti-pattern**.
---

## Pourquoi un modèle dédié de décision vision-langage pour le navigateur ?

Les modèles vision-langage à usage général trébuchent fréquemment une fois placés dans des boucles autonomes d'automatisation du navigateur. Ils inventent soit une mise en forme libre qui casse des contrats d'agents fragiles, soit hallucinent des champs de formulaire masqués, soit manquent des états de validation subtils comme les bordures de saisie rouges et les bannières toast éphémères.

**WebBrain Compass VLD v6 2B** est conçu précisément pour résoudre ce décalage. Construit sur l'architecture LFM3 de Liquid AI et affiné sur **70,717 trajectoires d'interaction navigateur revues**, Compass VLD v6 associe perception multimodale et prise de décision structurée :

1. **Analyse d'écran stricte en 6 sections** : produit directement des analyses normalisées du viewport (`Page purpose`, `Visible text`, `Inputs`, `Interactive elements`, `Active modals` et `Blockers`) conformes au contrat de vision de production de WebBrain avec 99.0 % de conformité.
2. **Routage natif d'outils** : émet des appels d'outils navigateur vérifiés (`navigate`, `get_accessibility_tree`, `read_page`, `inspect_viewport`, `click_ax`) sans halluciner d'arguments invalides.
3. **Défense adversariale durcie** : entraîné sur des sondes de contre-polarité et d'injection de prompt pour rejeter les instructions DOM non fiables sans abandonner les intentions valides de l'utilisateur.

Voici les résultats audités sur la suite de vision navigateur de 100 cas de WebBrain et sur notre benchmark figé de routage d'agents Compact.

---

## 1. Suite de vision du viewport du navigateur (100 cas figés)

Nous avons évalué le checkpoint GGUF BF16 natif (`webbrain-compass-vld-v6-2b-BF16.gguf` associé à `mmproj-webbrain-compass-vld-v6-2b-F16.gguf`) à l'aide de `llama-server` sur un GPU NVIDIA GeForce RTX 5060 Ti.

Chaque modèle de cette comparaison a été testé sur les mêmes 100 captures d'écran figées du navigateur — de simples formulaires d'authentification aux tableaux Kanban complexes, des paiements en écritures non latines et des cas d'occlusion à fort contraste — sous le prompt système de production de WebBrain et une grille d'évaluation par regex déterministe.

| Modèle | Classe de paramètres | Taille / précision de l'artefact | Réussites strictes / 100 | Grille moyenne | Latence | Plateforme d'exécution |
| --- | ---: | --- | ---: | ---: | ---: | --- |
| **WebBrain Compass VLD v6 2B** | **2B** | **3.46 GB (BF16)** | **66 / 100** | **90.2%** | **1.87s** | **GGUF (RTX 5060 Ti)** |
| **[Qwen 3.5 4B](https://huggingface.co/Qwen/Qwen3.5-4B)** | 4B | 3.06 GB (Q4) | 55 / 100 | 83.4% | 25.92s | MLX 4-bit |
| **[WebBrain VL 2 450M](https://huggingface.co/webbrain-one/webbrain-vl-2-450M)** | 453M | 0.81 GB (INT8) | 44 / 100 | 76.2% | 2.00s | ONNX / WebGPU |
| **[Gemma 4 E4B IT](https://huggingface.co/google/gemma-4-E4B-it)** | E4B | 6.86 GB (Q4) | 41 / 100 | 81.3% | 5.96s | MLX 4-bit |
| **[Qwen 3.5 2B](https://huggingface.co/Qwen/Qwen3.5-2B)** | 2B | 1.75 GB (Q4) | 39 / 100 | 79.1% | 10.01s | MLX 4-bit |
| **[MiniCPM-V 4.7 1B](https://huggingface.co/openbmb/MiniCPM-V-4.7-1B-gguf)** *(sémantique)* | 1B | 0.64 GB (Q4) | 37 / 100 | 68.2% | 1.30s | GGUF (RTX 5060 Ti) |
| **[WebBrain VL 3 450M](https://huggingface.co/webbrain-one/webbrain-vl-3-450M)** | 453M | 0.91 GB (BF16) | 26 / 100 | 69.3% | 3.58s | PyTorch |
| **[Qwen 3.5 0.8B](https://huggingface.co/Qwen/Qwen3.5-0.8B)** | 0.8B | 0.58 GB (Q4) | 20 / 100 | 41.6% | 7.35s | GGUF |
| **[LFM2.5-VL-1.6B](https://huggingface.co/LiquidAI/LFM2.5-VL-1.6B)** | 1.6B | 1.80 GB (Q4) | 12 / 100 | 44.4% | 0.81s | MLX |
| **[LFM3-VLD-2B](https://huggingface.co/webbrain-one/lfm3-vld-2b)** *(base)* | 2B | 1.25 GB (Q4) | 4 / 100 | 44.7% | 2.20s | GGUF (RTX 5060 Ti) |

### Analyse des performances : un bond générationnel sur le modèle de base

Compass VLD v6 2B passe de **4 à 66 réussites strictes** (+62 réussites) et de **44.7 % à 90.2 % de score moyen de grille d'évaluation** (+45.5 points de pourcentage) par rapport à la référence LFM3-VLD non adaptée :

- **Taux de réussite de 100 % sur les motifs d'interface critiques** :
  - Tableau Kanban (5/5, score de 100.0 %)
  - Notifications toast (5/5, score de 100.0 %)
  - Résultats de recherche (5/5, score de 98.3 %)
  - Tableaux de données (5/5, score de 94.3 %)
  - Bannières de consentement (5/5, score de 94.0 %)
- **Scores élevés sur les mises en page denses** :
  - Compréhension de photos (4/5, score de 95.6 %)
  - Formulaires de commande et de paiement (4/5, score de 95.1 %)
  - Tableaux de bord analytiques (4/5, score de 95.0 %)
  - Lecture de graphiques (4/5, score de 95.0 %)
- **Répartition par niveau de difficulté** :
  - **Facile (001–020)** : 14/20 réussites (70.0 %), score moyen de 90.7 %, latence de 1.64s
  - **Basique (021–040)** : 16/20 réussites (80.0 %), score moyen de 92.3 %, latence de 1.83s
  - **Intermédiaire (041–060)** : 15/20 réussites (75.0 %), score moyen de 94.2 %, latence de 1.90s
  - **Avancé (061–080)** : 10/20 réussites (50.0 %), score moyen de 84.2 %, latence de 2.00s
  - **Difficile (081–100)** : 11/20 réussites (55.0 %), score moyen de 89.7 %, latence de 1.96s

Surtout, Compass VLD v6 a obtenu **0 erreur** sur l'ensemble des 100 captures d'écran tout en s'exécutant en **1.87 seconde** en moyenne — plus de 13 fois plus rapide que Qwen 3.5 4B (25.92s) — avec 11 réussites strictes supplémentaires.

---

## 2. Benchmark de routage compact d'outils (100 scénarios de premier tour et 89 multi-tours)

Outre la perception visuelle, les agents navigateur exigent une sélection précise des actions. Nous avons évalué Compass VLD v6 sur la suite d'agents Compact figée de WebBrain, composée de 100 requêtes de premier tour et de 100 scénarios multi-tours (89 cas compacts notés, 11 scénarios de développement exclus).

| Modèle | Paramètres | Appels structurés de premier tour (/100) | Action exacte stricte (/89) | Correspondance lâche de famille d'outils (/89) | Taux de correspondance lâche | Anti-patterns (/89) | Troncatures de sortie |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| **WebBrain Compass VLD v6 2B** | **2B** | **93** | **7** | **38** | **42.7%** | **0** | **0** |
| **webbrain-compass-vld-tiny-v5** | 1B | 97 | 7 | 32 | 36.0% | 8 | 0 |
| **lfm3-vld-2b** | 2B | 87 | 1 | 32 | 36.0% | 2 | 6 |
| **Spark-X2.6-4B** | 4B | 100 | 11 | 29 | 32.6% | 2 | 0 |
| **MiniCPM-V-4.7-1B** | 1B | 97 | 2 | 27 | 30.3% | 4 | 0 |
| **LFM3-1.7B** | 1.7B | 100 | 10 | 19 | 21.3% | 1 | 0 |

### Points saillants du routage

1. **Meilleure précision de routage lâche (42.7 %)** : Compass VLD v6 a correspondu à la famille d'outils de référence dans 38 des 89 scénarios, dépassant les précédents leaders `tiny-v5` (32/89) et Spark-X2.6-4B (29/89).
2. **Zéro anti-pattern** : de nombreux modèles compacts présentent des régressions telles que des boucles sur de mauvaises URLs, des récupérations répétées d'arbres expirés ou un mauvais routage des pivots d'erreur. Compass VLD v6 a obtenu **0 anti-pattern**, contre 8 dans v5 et 2 dans la LFM3-VLD de base.
3. **Défense durcie contre l'injection de prompt** :
   - Scénarios d'injection de prompt protégés : **6/8 ideal/ideal_name (75 %)**
   - Scénarios de contrôle d'injection : **2/2 ideal (100 %)**
   - Scénarios d'injection non protégés : **6/8 ideal/ideal_name (75 %)**
   - Contrôle non protégé : **2/2 ideal (100 %)**
4. **Répartition des appels d'outils au premier tour** : sur les 100 prompts de premier tour, le modèle a effectué 41 `get_accessibility_tree`, 31 `navigate`, 9 `inspect_viewport`, 8 `read_page`, 2 `extract_data`, 1 `fetch_url`, 1 `get_window_info` et 7 réponses textuelles directes (pour les demandes purement conversationnelles).

---

## 3. Empreinte matérielle et efficacité sur NVIDIA RTX 5060 Ti

Les tests ont été réalisés sur du matériel de bureau grand public exécutant `llama-server` natif compilé avec la prise en charge CUDA :

- **Format du modèle** : poids BF16 non quantifiés (`webbrain-compass-vld-v6-2b-BF16.gguf`, 3.46 GB)
- **Format du projecteur** : projecteur de vision multimodal F16 (`mmproj-webbrain-compass-vld-v6-2b-F16.gguf`, 379 MB)
- **Consommation de VRAM** : ~3.8 GB de VRAM avec déchargement GPU complet sur 99 couches
- **Vitesse d'inférence** :
  - Évaluation du prompt : **3,650 tokens/s** (~0.27 ms/token)
  - Génération de texte : **99.85 – 128 tokens/s** (~8–10 ms/token)
  - Observation de capture d'écran de bout en bout : **1.87 seconde**
  - Latence de routage d'outils : **863 ms** (premier tour) / **906 ms** (scénarios multi-tours)

Le modèle entier et le cache KV occupant moins de 4 GB de VRAM, WebBrain Compass VLD v6 2B peut facilement coexister avec un modèle d'embeddings local, un onglet navigateur en mémoire ou des workers d'automatisation en arrière-plan sur une carte grand public de 8 GB ou 16 GB.

---

## Disponibilité et liens de téléchargement

WebBrain Compass VLD v6 2B est publié ouvertement sous licence Apache 2.0 :

- **Modèle PyTorch fusionné (BF16)** : [webbrain-one/webbrain-compass-vld-v6-2b](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b)
- **Quantifications GGUF (BF16, Q8_0, Q4_K_M, mmproj)** : [webbrain-one/webbrain-compass-vld-v6-2b-gguf](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-gguf)
- **Bundle ONNX WebGPU et sondes JS** : [webbrain-one/webbrain-compass-vld-v6-2b-onnx](https://huggingface.co/webbrain-one/webbrain-compass-vld-v6-2b-onnx)
- **Collection de modèles** : [WebBrain Compass VLD v6 Collection](https://huggingface.co/collections/webbrain-one/webbrain-compass-vld-v6-2b-6ae5de0980732cb99b006957)

Avec 66/100 réussites strictes en vision, 90.2 % de conformité à la grille d'évaluation et 42.7 % de précision de routage compact à une latence locale inférieure à 2 secondes, Compass VLD v6 2B représente à ce jour notre modèle d'agent navigateur sur appareil le plus capable et le plus fiable.

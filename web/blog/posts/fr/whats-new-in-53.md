---
title: Nouveautés de la 53.0.0
slug: whats-new-in-53
date: 2026-12-19
readTime: 4 min read
description: Découvrez six changements dans WebBrain 53.0.0 pour Chrome et Firefox, de la vérification d'une citation sur une page à l'annotation de captures d'écran et à la réutilisation de prompts.
excerpt: Comparez les anciennes et nouvelles interfaces des actions sur la page, de la traduction, de la navigation PDF, de l'annotation de captures d'écran, des prompts enregistrés et des téléchargements de vidéos.
keywords:
  - WebBrain 53.0.0
  - page actions
  - saved prompts
  - screenshot markup
  - PDF navigation
  - translation
tags:
  - release
html: true
layout: gallery
lede: Découvrez six changements dans WebBrain pour Chrome et Firefox. Sélectionnez une capture d'écran pour voir les deux versions côte à côte.
---

<section id="extension" class="grid" aria-label="Changements de l'extension">
  <section class="card" id="page-actions" aria-labelledby="page-actions-title">
    <div class="row">
      <h2 id="page-actions-title">Actions sur la page</h2>
      <p class="origin">Panneau latéral · À côté de Historique</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/chat-before.png" width="816" height="480" alt="Barre d'outils du chat avec Historique et Nouveau chat" loading="lazy">
      <figcaption>Les suggestions de la page disparaissaient dès qu'une conversation commençait.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-actions.png" width="816" height="562" alt="Menu des actions sur la page ouvert au-dessus d'un chat">
      <figcaption><h3>Ouvrir le menu</h3><p>Cliquez sur l'icône de page à côté de Historique pour retrouver les outils de cette page sans quitter votre chat.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/source-link.png" width="816" height="480" alt="Afficher sur la page sous une réponse citée" loading="lazy">
      <figcaption><h3>Trouver une citation</h3><p>Choisissez Afficher sur la page sous une réponse pour retrouver le libellé exact dans le document d'origine.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/check-claims.png" width="816" height="510" alt="Une phrase correspondante et le bouton Vérifier ces affirmations" loading="lazy">
      <figcaption><h3>Vérifier une affirmation</h3><p>Sélectionnez un passage correspondant pour le lire en contexte. Utilisez Vérifier ces affirmations pour interroger les preuves derrière une réponse.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/saved-passages.png" width="816" height="1026" alt="Deux passages enregistrés sélectionnés pour la comparaison" loading="lazy">
      <figcaption><h3>Comparer des passages</h3><p>Enregistrez un passage de chaque site. Dans Sélections enregistrées, choisissez-en deux à six et demandez ce qui diffère. Seuls les extraits choisis et leurs références alimentent la comparaison.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/page-walkthrough.png" width="816" height="616" alt="Premier arrêt d'une visite guidée d'une page" loading="lazy">
      <figcaption><h3>Lire par sections</h3><p>Choisissez Parcourir cette page avec moi pour passer d'un titre ou d'une page PDF à l'autre. Faites une pause sur n'importe quelle section pour poser des questions à son sujet.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/link-preview.png" width="816" height="524" alt="Aperçu avec l'adresse de destination et le texte alentour" loading="lazy">
      <figcaption><h3>Aperçu d'un lien</h3><p>Vérifiez où mène un lien et lisez le texte autour avant de décider de le suivre.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/area-preview.png" width="816" height="1110" alt="Zone sélectionnée d'un graphique de trafic prête à être examinée" loading="lazy">
      <figcaption><h3>Expliquer une zone</h3><p>Dessinez un cadre autour d'un graphique ou d'un schéma. Examinez le recadrage dans votre brouillon avant de l'envoyer à un modèle capable de traiter des images.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/selection-before.png" width="668" height="660" alt="Ancien menu de sélection sans Copier et enregistrer" loading="lazy">
      <figcaption>Le menu de sélection proposait des questions et des reformulations. Garder une citation avec sa source demandait une étape à part.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/copy-source.png" width="668" height="876" alt="Menu Copier et enregistrer pour un passage sélectionné" loading="lazy">
      <figcaption><h3>Copier avec la source</h3><p>Sélectionnez du texte et ouvrez Plus → Copier et enregistrer. Conservez la citation avec sa source, copiez en Markdown ou enregistrez-la sur cet appareil.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="language" aria-labelledby="language-title">
    <div class="row">
      <h2 id="language-title">Traduction et rédaction</h2>
      <p class="origin">Sélectionnez du texte · Traduire ou Corriger</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/translation-before.png" width="872" height="438" alt="Ancienne carte de traduction affichant un seul résultat" loading="lazy">
      <figcaption>La carte affichait une traduction et un champ pour les questions de suivi.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/alternatives.png" width="872" height="704" alt="Deux traductions en anglais avec des notes d'usage">
      <figcaption><h3>Alternatives</h3><p>« atmosphere » ou « mood » : lequel convient le mieux ? Choisissez Alternatives pour voir différentes traductions et quand utiliser chacune.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/translation.png" width="872" height="570" alt="Traduction standard avec un menu Style" loading="lazy">
      <figcaption><h3>Traduction standard</h3><p>Choisissez une langue et un style, puis copiez le résultat. Revenez à un style déjà essayé dans cette carte pour revoir sa réponse.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/dictionary.png" width="872" height="704" alt="Vue dictionnaire avec définition et phrase d'exemple" loading="lazy">
      <figcaption><h3>Dictionnaire</h3><p>Pour un mot ou une expression de 120 caractères au plus, choisissez Dictionnaire pour demander à votre modèle une définition et un exemple.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/proofread-before.png" width="872" height="540" alt="Carte de correction d'origine avec une seule reformulation" loading="lazy">
      <figcaption>Corriger proposait une correction sans choix de styles d'écriture.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/proofread.png" width="872" height="628" alt="Reformulation plus courte d'une phrase sur les parcs" loading="lazy">
      <figcaption><h3>Réviser un brouillon</h3><p>Rendez une phrase plus claire, plus courte, plus formelle ou plus conviviale. Dans les champs de texte pris en charge, votre brouillon d'origine reste en place pendant que vous examinez la suggestion.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="sources" aria-labelledby="sources-title" data-prior="Aperçu préliminaire">
    <div class="row">
      <h2 id="sources-title">Sources et PDF</h2>
      <p class="origin">Liens enregistrés · Références · Visionneuse PDF</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/links-before.png" width="816" height="498" alt="Ancien aperçu de la liste de liens sans cases à cocher" loading="lazy">
      <figcaption>L'aperçu préliminaire permettait de chercher des liens et de consulter une destination à la fois.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/save-links.png" width="816" height="878" alt="Trois liens publics sélectionnés dans une liste">
      <figcaption><h3>Enregistrer plusieurs liens</h3><p>Sélectionnez plusieurs liens d'un coup dans Aperçu d'un lien. Conservez jusqu'à 100 liens publics sur cet appareil et copiez votre liste de lecture en Markdown.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/references-before.png" width="816" height="662" alt="Ancien aperçu avec une sélection enregistrée" loading="lazy">
      <figcaption>Les passages enregistrés incluaient un lien source. Impossible de copier les références ensemble.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/references.png" width="816" height="978" alt="Formats de référence et options de citation dans le texte" loading="lazy">
      <figcaption><h3>Citer un passage</h3><p>Copiez les références en APA, MLA, BibTeX ou Markdown. Vous pouvez aussi rédiger une citation dans le texte. Vérifiez les noms, les dates et les numéros de page avant de citer.</p></figcaption>
    </figure>
    <figure class="before">
      <img src="/assets/blog/53/pdf-before.png" width="816" height="974" alt="Une figure dans l'ancienne visionneuse PDF" loading="lazy">
      <figcaption>Après avoir suivi une référence, il fallait retrouver par soi-même la page que vous lisiez.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/pdf-back.png" width="816" height="974" alt="Retour à la page 1 sous une figure de la page 3" loading="lazy">
      <figcaption><h3>Revenir à votre page</h3><p>Suivez une figure ou une citation, puis choisissez Retour à la page. Dans les PDF texte de 100 pages au plus, WebBrain peut aussi trouver des références numérotées uniques et des libellés anglais de figures ou de tableaux.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="screenshots" aria-labelledby="screenshots-title">
    <div class="row">
      <h2 id="screenshots-title">Annotation de captures d'écran</h2>
      <p class="origin">Aperçu de capture · Annoter</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/screenshot-before.png" width="816" height="626" alt="Bouton Enregistrer sous sous une capture" loading="lazy">
      <figcaption>Vous pouviez enregistrer le PNG d'origine et l'ouvrir dans une autre application pour l'annoter.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/markup.png" width="816" height="922" alt="Un total surligné, une flèche et une adresse masquée dans un graphique">
      <figcaption><h3>Annoter une copie</h3><p>Désignez un pic, surlignez un chiffre ou masquez un détail. Enregistrer une copie PNG exporte vos modifications. L'original et toute image déjà jointe au chat restent inchangés.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/mark-up-button.png" width="816" height="626" alt="Annoter à côté d'Enregistrer sous dans l'aperçu" loading="lazy">
      <figcaption><h3>Ouvrir l'éditeur</h3><p>Exécutez /screenshot et choisissez Annoter à côté d'Enregistrer sous. Vous pouvez dessiner avec les flèches du clavier et annuler avec Ctrl+Z ou Cmd+Z.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="prompts" aria-labelledby="prompts-title">
    <div class="row">
      <h2 id="prompts-title">Prompts enregistrés</h2>
      <p class="origin">Zone de message · /prompts</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/commands-before.png" width="816" height="488" alt="Anciennes suggestions de commandes pour /pr" loading="lazy">
      <figcaption>Taper /pr proposait des commandes existantes comme progress et print. Il fallait coller soi-même un prompt récurrent.</figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompt-library.png" width="816" height="832" alt="Prompts enregistrés pour un rapport hebdomadaire et des notes de réunion">
      <figcaption><h3>Bibliothèque de prompts</h3><p>Enregistrez jusqu'à 50 prompts sur cet appareil. Cherchez par nom ou par une expression du prompt, puis insérez-en un dans votre brouillon.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/prompts-command.png" width="816" height="488" alt="Suggestions de commandes incluant /prompts" loading="lazy">
      <figcaption><h3>Trouver un prompt</h3><p>Tapez /prompts pour ouvrir la bibliothèque, ou ajoutez un terme de recherche, comme /prompts weekly, pour affiner les résultats.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/edit-prompt.png" width="816" height="828" alt="Modification des instructions d'un rapport hebdomadaire de trafic" loading="lazy">
      <figcaption><h3>Modifier les instructions</h3><p>Donnez un nom au prompt et enregistrez les instructions à réutiliser. Vous pourrez le modifier ou le supprimer plus tard.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/insert-prompt.png" width="816" height="436" alt="Prompt de rapport hebdomadaire dans la zone de message" loading="lazy">
      <figcaption><h3>Examiner avant d'envoyer</h3><p>Choisissez Insérer pour placer le texte dans la zone de message. Ajustez les dates ou ajoutez une question sur la page actuelle, puis envoyez vous-même.</p></figcaption>
    </figure>
  </section>
  <section class="card" id="downloads" aria-labelledby="downloads-title">
    <div class="row">
      <h2 id="downloads-title">Téléchargements de vidéos</h2>
      <p class="origin">Pages vidéo publiques · Options de téléchargement</p>
    </div>
    <figure class="before">
      <img src="/assets/blog/53/download-before.png" width="816" height="604" alt="Suggestion de téléchargement sans menu" loading="lazy">
      <figcaption>La suggestion de téléchargement proposait le fichier par défaut en un clic.</figcaption>
    </figure>
    <figure data-options>
      <img src="/assets/blog/53/download-options.png" width="816" height="604" alt="Options de téléchargement d'une vidéo publique">
      <figcaption><h3>Qualité et audio</h3><p>Choisissez un maximum de 360p ou 720p, ou demandez seulement l'audio. Essayez le menu dans cet aperçu. Il ne lancera aucun téléchargement.</p></figcaption>
    </figure>
    <figure>
      <img src="/assets/blog/53/download-button.png" width="816" height="604" alt="Flèche à côté de la suggestion de téléchargement habituelle" loading="lazy">
      <figcaption><h3>Garder le choix par défaut</h3><p>Le bouton principal demande toujours le fichier par défaut. Sur les publications publiques prises en charge, la flèche apparaît quand le service de téléchargement intégré est disponible.</p></figcaption>
    </figure>
  </section>
</section>

<section class="notes" aria-labelledby="privacy-title">
  <h2 id="privacy-title">Un changement pour le partage</h2>
  <p>Aider à améliorer WebBrain est désactivé par défaut. Vous pouvez l'activer pendant la configuration ou dans Paramètres → Avancé. Si vous l'activez, les captures d'écran éligibles sont stockées sans masquage. WebBrain ignore les captures quand il détecte des champs sensibles ou des conversations privées. <a href="/privacy">Lire la politique de confidentialité</a>.</p>
  <p class="origin">Ces captures d'écran Chrome utilisent des données d'exemple et des réponses types du modèle. Les anciens écrans Sources et PDF proviennent d'un aperçu de développement. Le menu vidéo est interactif ici, mais il ne téléchargera aucun fichier.</p>
</section>

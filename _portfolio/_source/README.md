# Portfolio d’Antonin Lefevre

Dans l’archive autonome, ouvrir `index.html` à la racine du dossier. Les cinq pages, les dix PDF, la police et les images sont consultables hors ligne. Les dépôts, les billets Medium et les profils utilisent leurs adresses publiques.

## Contenu

- `_source/home.html` contient la présentation dans les deux langues.
- `_source/projects.json` reprend les projets du dépôt. Les deux premiers figurent sur l’accueil. Les deux projets Eliobot utilisent le même fichier `assets/eliobot.jpg`.
- `_source/articles.json` distingue les six articles retenus et les quatre archives. Les couvertures reproduisent les premières pages des PDF. Les six éditions révisées conservent leurs adresses habituelles.
- `_source/build.py` définit la sélection d’articles de l’accueil dans `FEATURED_PAPERS`, les coordonnées et les éléments communs aux pages.
- `style.css` et `site.js` sont partagés par les cinq pages.

## Reconstruire les pages

Depuis la racine du dépôt, exécuter `python3 _portfolio/_source/build.py` puis ouvrir `_portfolio/index.html`. Dans le dossier de l’aperçu autonome, utiliser `python3 _source/build.py`. Le script utilise la bibliothèque standard de Python. Il crée les cinq pages, la page d’erreur, le plan du site et le fichier destiné aux robots.

Pour vérifier la navigation en local, lancer `python3 -m http.server 8147 --bind 127.0.0.1` depuis ce même dossier puis ouvrir [l’accueil](http://127.0.0.1:8147/). Le choix de langue se conserve dans le navigateur. Les filtres et la copie de l’adresse utilisent JavaScript. Le contenu français et les liens restent disponibles sans JavaScript.

## Intégration

Dans le dépôt, les fichiers de référence se trouvent dans `assets/pdf/` à la racine. Conserver leurs noms pour préserver les URL partagées sur Medium. Lors du remplacement d’un article, actualiser la pagination et le résumé dans `_portfolio/_source/articles.json`, puis régénérer la couverture correspondante dans `_portfolio/assets/`. Les fichiers générés dans `_portfolio/` sont exclus de Git.

La commande `python3 _portfolio/_source/build.py --output _site` produit le site sans copier les sources. Le workflow de déploiement l’exécute après la construction Jekyll pour conserver les anciennes ressources. Les pages du portfolio remplacent les pages générées par le thème, aux mêmes adresses. L’étape de construction seule ne publie rien.

## Lecture de l’ECG

La fiche ECG du catalogue mène à [la version web](../publications/ecg/index.html). L’adresse du PDF et les autres articles restent inchangés. Le texte en français provient du Typst validé. La langue du site modifie les commandes et la navigation. Le bouton « Voir le PDF » affiche les huit pages dans une fenêtre de lecture. Le lien de téléchargement donne le fichier original. Sans JavaScript, le bouton ouvre directement le PDF.

- Les gabarits `_source/reader.html` et `_source/ecg.html` contiennent l’introduction, la navigation et les sept sections. Les figures proviennent des sources Typst de la même édition.
- `_source/ecg-chart.csv` contient les trente premières lignes de données de `figures/signaux.csv` du projet ECG, sans la colonne de numéro du tirage ni l’en-tête. Le script de construction vérifie les dimensions et la position des maxima. Les valeurs sont incluses dans le HTML pour que le graphique soit utilisable hors ligne.
- Pour reproduire les huit aperçus du PDF, utiliser `pdftocairo -png -scale-to-x 1550 -scale-to-y -1 ECG.pdf page` et convertir chaque fichier PNG avec `cwebp -lossless`. Ranger les images dans `assets/ecg/page-1.webp` à `page-8.webp`. Elles sont chargées à l’ouverture de la fenêtre.
- En cas de révision, mettre à jour le texte, les figures, les données et le PDF ensemble. Contrôler le sommaire, le curseur, le téléchargement et le retour au catalogue en français et en anglais.

## Mesure d’audience

Le fichier `analytics.js` utilise le flux Google Analytics 4 existant `G-VNYYYW87VH`. Le gabarit commun l’inclut sur les cinq pages. Au moment du déploiement, conserver une seule intégration de Google Analytics et ne pas ajouter en plus la balise de l’ancien thème Jekyll.

La demande d’accord apparaît uniquement sur [le domaine public](https://antonin-lfv.github.io/) pour les chemins `/`, `/projects/`, `/publications/`, `/publications/ecg/` et `/contact/`, avec ou sans `index.html`. Le script s’arrête en local, sur un autre domaine, dans une iframe ou dans un autre sous-dossier, y compris `/_portfolio/`. La liste des chemins devra être adaptée si ces adresses changent.

- La balise Google est chargée uniquement après un accord explicite. Le refus et l’acceptation sont proposés avec la même visibilité en français et en anglais. Le navigateur conserve le choix 180 jours dans `localStorage` sous la clé `antonin-analytics-v1`. À l’expiration, une nouvelle visite redemande le choix. Si l’enregistrement échoue, la collecte reste désactivée.
- « Gérer les cookies » en bas de page permet de changer d’avis. Le retrait désactive la balise, efface les cookies `_ga` et `_ga_VNYYYW87VH` et recharge les pages du portfolio ayant déjà chargé la balise. Les onglets de même origine tiennent compte de ce changement.
- L’initialisation demande une vue de page via un seul appel à `config`. La valeur de `page_location` est l’adresse canonique de la page, sans `index.html`, paramètres ni fragment. La durée demandée pour les cookies est de 180 jours, sans renouvellement à chaque page. Les signaux Google, la personnalisation des annonces et les autorisations publicitaires restent désactivés.

### Vérifications

Le contrôle local sous Chromium simule le domaine de production et intercepte la requête de balise avec une réponse de test. Il couvre les cinq pages, les deux langues, le refus, la persistance du choix, le retrait dans deux onglets, l’expiration, le stockage bloqué et les aperçus. Aucune visite de test n’a été envoyée à la propriété.

Après publication, sur une session sans bloqueur, vérifier dans l’onglet Réseau l’absence de requête à Google Analytics avant accord et après refus. Une fois l’accord donné, vérifier le chargement de la balise et la remontée des pages consultées dans le [rapport Temps réel](https://support.google.com/analytics/answer/9333790?hl=fr).

Documentation Google sur le [consentement](https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=fr), les [vues de page](https://developers.google.com/analytics/devguides/collection/ga4/views?hl=fr) et la [désactivation de la collecte](https://developers.google.com/tag-platform/security/guides/privacy?hl=fr).

# Portfolio d’Antonin Lefevre

Dans l’archive autonome, ouvrir `index.html` à la racine du dossier. Les seize pages, les dix PDF, la police et les images sont consultables hors ligne. Les dépôts, les billets Medium et les profils utilisent leurs adresses publiques.

## Contenu

- `_source/home.html` contient la présentation dans les deux langues.
- `_source/projects.json` reprend les projets du dépôt. Les deux premiers figurent sur l’accueil. Les deux projets Eliobot utilisent le même fichier `assets/eliobot.jpg`.
- `_source/articles.json` distingue les six articles retenus et les quatre archives. Les couvertures reproduisent les premières pages des PDF. Les six éditions révisées conservent leurs adresses habituelles.
- `_source/build.py` définit la sélection d’articles de l’accueil dans `FEATURED_PAPERS`, les coordonnées et les éléments communs aux pages.
- `style.css` et `site.js` sont partagés par les seize pages.

## Reconstruire les pages

Depuis la racine du dépôt, exécuter `python3 _portfolio/_source/build.py` puis ouvrir `_portfolio/index.html`. Dans le dossier de l’aperçu autonome, utiliser `python3 _source/build.py`. Le script utilise la bibliothèque standard de Python. Il crée les seize pages, la page d’erreur, le plan du site et le fichier destiné aux robots.

Pour vérifier la navigation en local, lancer `python3 -m http.server 8147 --bind 127.0.0.1` depuis ce même dossier puis ouvrir [l’accueil](http://127.0.0.1:8147/). Le choix de langue se conserve dans le navigateur. Les filtres et la copie de l’adresse utilisent JavaScript. Les deux éditions des articles et les liens restent disponibles sans JavaScript.

## Intégration

Dans le dépôt, les fichiers de référence se trouvent dans `assets/pdf/` à la racine. Conserver leurs noms pour préserver les URL partagées sur Medium. Lors du remplacement d’un article, actualiser la pagination et le résumé dans `_portfolio/_source/articles.json`, puis régénérer la couverture correspondante dans `_portfolio/assets/`. Les fichiers générés dans `_portfolio/` sont exclus de Git.

La commande `python3 _portfolio/_source/build.py --output _site` produit le site sans copier les sources. Le workflow de déploiement l’exécute après la construction Jekyll pour conserver les anciennes ressources. Les pages du portfolio remplacent les pages générées par le thème, aux mêmes adresses. L’étape de construction seule ne publie rien.

## Lecture des articles

Les fiches [TinyML](../publications/tinyml/index.html), [IA & Santé](../publications/ia-sante/index.html), [ECG](../publications/ecg/index.html), [vibrations](../publications/vibrations/index.html), [simulation](../publications/simulation/index.html) et [Q-Means](../publications/qmeans/index.html) ouvrent chacune un article complet. Les liens PDF historiques restent disponibles. La lecture reprend les éditions françaises validées, dont le PDF de la conférence IA & Santé réalisé avec Pages. Chaque traduction anglaise dispose de sa propre adresse, par exemple [TinyML en anglais](../publications/tinyml/en.html). Le sélecteur FR/EN conserve l’ancre de la section ou de la figure. Le lien [vers le catalogue en anglais](../publications/index.html?lang=en) active les liens de lecture en anglais. Les PDF, les billets Medium et les archives restent en français. Le bouton « Voir le PDF » affiche les pages du document dans une fenêtre de lecture. Le lien de téléchargement donne le fichier original. Sans JavaScript, le bouton ouvre directement le PDF.

- Le gabarit commun `_source/reader.html` inclut la navigation, les liens PDF et la visionneuse. Les textes viennent de `_source/<identifiant>.html` et `_source/en/<identifiant>.html`. Les sommaires sont définis dans `READERS`. Conserver les mêmes identifiants de section et de figure dans les deux langues.
- Les graphiques interactifs utilisent les mêmes données dans les deux langues. Dix-huit figures ECG, vibrations et simulation ont un fichier anglais `figure-<n>-en.png`. Les autres illustrations conservent leurs inscriptions d’origine. Les légendes et textes alternatifs sont traduits.
- `_source/ecg-chart.csv` contient les trente premières lignes de données de `figures/signaux.csv` du projet ECG, sans la colonne de numéro du tirage ni l’en-tête. Le script de construction vérifie les dimensions et la position des maxima. Les valeurs sont incluses dans le HTML pour que le graphique soit utilisable hors ligne.
- Le graphique TinyML permet de parcourir les 20 époques des fichiers `QTinySpeechZ_metrics.json` et `TinySpeechZ_metrics.json` du [projet TinySpeech](https://github.com/antonin-lfv/ESP32-robot-piloting-with-TinySpeech/tree/286a62a12fa53a96fa8e7ecc64e76d5934e8baa4/training/models). Il affiche les métriques du modèle PyTorch sur les jeux d’entraînement et de validation, avant conversion en INT8.
- Le graphique IA & Santé présente les décisions d’orientation de l’étude de lecture [DERM-SUCCESS, p. 20](https://www.accessdata.fda.gov/cdrh_docs/reviews/DEN230008.pdf#page=20). La part des lésions bénignes pour lesquelles les médecins demandent un avis est calculée en soustrayant la spécificité à 100 %.
- Le curseur des vibrations déplace deux fenêtres de 200 points sur 401 positions chacune. Les valeurs du capteur et les scores viennent de `figures/relecture.csv`. Les fenêtres initiales finissent aux indices 1 212 et 4 017.
- Le graphique de la simulation reprend les effectifs, les entrées et les sorties de `figures/population-2000.csv`. Le pas initial apparaît seulement sur la courbe des effectifs.
- L’exemple de Q-Means reprend les quatre effectifs de la page 34 dans `_source/qmeans-chart.html`. Le choix d’un point permet de recompter les 1 dans la colonne correspondante. Conserver Typst 0.12 pour toute révision du document source. La construction du site ne recompile aucun PDF.
- Pour reproduire les aperçus du PDF, utiliser `pdftocairo -png -scale-to-x 1550 -scale-to-y -1 ECG.pdf page` et convertir chaque fichier PNG avec `cwebp -lossless`. Pour chaque document, ranger les images dans `assets/<identifiant>/page-1.webp` et les suivantes, sans zéro initial. Le générateur lit les dimensions dans les WebP. Elles sont chargées à l’ouverture de la fenêtre.
- En cas de révision, mettre à jour le texte, les figures, les données et le PDF ensemble. Contrôler le sommaire, le curseur, le téléchargement et le retour au catalogue en français et en anglais.

## Mesure d’audience

Le fichier `analytics.js` utilise le flux Google Analytics 4 existant `G-VNYYYW87VH`. Le gabarit commun l’inclut sur les seize pages. Au moment du déploiement, conserver une seule intégration de Google Analytics et ne pas ajouter en plus la balise de l’ancien thème Jekyll.

La demande d’accord apparaît uniquement sur [le domaine public](https://antonin-lfv.github.io/) pour les chemins `/`, `/projects/`, `/publications/`, `/publications/ecg/`, `/publications/vibrations/`, `/publications/simulation/`, `/publications/qmeans/`, `/publications/tinyml/`, `/publications/ia-sante/` et `/contact/`, avec ou sans `index.html`. Les six lecteurs acceptent aussi `en.html` et conservent ce suffixe dans leur adresse canonique. Le script s’arrête en local, sur un autre domaine, dans une iframe ou dans un autre sous-dossier, y compris `/_portfolio/`. La liste des chemins devra être adaptée si ces adresses changent.

- La balise Google est chargée uniquement après un accord explicite. Le refus et l’acceptation sont proposés avec la même visibilité en français et en anglais. Le navigateur conserve le choix 180 jours dans `localStorage` sous la clé `antonin-analytics-v1`. À l’expiration, une nouvelle visite redemande le choix. Si l’enregistrement échoue, la collecte reste désactivée.
- « Gérer les cookies » en bas de page permet de changer d’avis. Le retrait désactive la balise, efface les cookies `_ga` et `_ga_VNYYYW87VH` et recharge les pages du portfolio ayant déjà chargé la balise. Les onglets de même origine tiennent compte de ce changement.
- L’initialisation demande une vue de page via un seul appel à `config`. La valeur de `page_location` est l’adresse canonique de la page, sans `index.html`, paramètres ni fragment. La durée demandée pour les cookies est de 180 jours, sans renouvellement à chaque page. Les signaux Google, la personnalisation des annonces et les autorisations publicitaires restent désactivés.

### Vérifications

Le contrôle local sous Chromium simule le domaine de production et intercepte la requête de balise avec une réponse de test. Il couvre les seize pages, les deux langues, le refus, la persistance du choix, le retrait dans deux onglets, l’expiration, le stockage bloqué et les aperçus. Aucune visite de test n’a été envoyée à la propriété.

Après publication, sur une session sans bloqueur, vérifier dans l’onglet Réseau l’absence de requête à Google Analytics avant accord et après refus. Une fois l’accord donné, vérifier le chargement de la balise et la remontée des pages consultées dans le [rapport Temps réel](https://support.google.com/analytics/answer/9333790?hl=fr).

Documentation Google sur le [consentement](https://developers.google.com/tag-platform/security/concepts/consent-mode?hl=fr), les [vues de page](https://developers.google.com/analytics/devguides/collection/ga4/views?hl=fr) et la [désactivation de la collecte](https://developers.google.com/tag-platform/security/guides/privacy?hl=fr).

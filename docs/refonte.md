# Cobalith Studio · Journal de l’espace équipe

## 28 décembre 2026 · État initial

La vitrine Millésime a été publiée à la demande du studio dans `Cobalith-Studio/Website`, révision `2a75895`, déploiement Pages `52335181103`. Référence en service avant publication `85285dd`. Le site officiel a renvoyé les fichiers JavaScript et CSS de la compilation vérifiée. Le code des pages privées, du Kanban, de la couche de données et de la protection des routes est identique à la référence précédente. Le formulaire de connexion utilise la nouvelle présentation publique.

La branche locale `refonte/equipe-etape-0` part du commit publié. Elle reprend la première ébauche privée de `ba6310c` et garde le journal de la vitrine dans la branche `refonte/grappe-site`. Seule correction d’affichage de l’ébauche à ce stade, le nom des cartes Kanban restait transparent avant survol. Il doit être lisible au chargement, au clavier et au toucher. Aucun changement de données ou de configuration NAS.

- Comparatif local `Cobalith-Equipe-Etat-initial.html` construit depuis les composants des deux versions avec une couche de données fictives en mémoire. Les deux sessions sont indépendantes. Les captures `Equipe-Actuelle-PC.jpg`, `Equipe-Essai-PC.jpg`, `Equipe-Actuelle-Mobile.jpg` et `Equipe-Essai-Mobile.jpg` sont dans le dossier de livraison.
- Vérification sur Chromium à 320, 390, 768 et 1 440 px. Les anciens compteurs mélangent les totaux du jeu et du jalon. Sur mobile ils repoussent les outils sous le pli. Les dépenses annulées augmentent encore le nombre de factures manquantes dans la version historique. Le premier essai corrige ce comptage.
- Priorités du studio. Suivre vite la Vertical Slice, gérer les assets bilingues et leurs sources, les dépenses et les factures, distinguer visiteurs et pages vues. Retirer les notes du menu lors de la refonte privée, conserver les enregistrements et les cartes du Kanban. L’adresse précise du tableau Sillage manque encore.
- Décisions ouvertes. Première lecture du tableau de bord, rôle des filtres rapides, densité des fiches et accès au Kanban. La première passe proposera deux directions sur le tableau de bord et une fiche d’asset en reprenant les mêmes données fictives.
- Aucun skill de design utilisé pour cette comparaison initiale. Prochaines étapes sur validation séparée, frontend-design, 21st, Taste Skill, Impeccable. Aucune publication de la branche équipe sans demande distincte.

## Étape 0 · Corrections de l’audience et accès à Sillage

L’écran Audience présente les visiteurs et les pages vues par journée locale. « Comparer les vues » remplace la série des visiteurs par les vues de la période précédente en pointillés. Les deux périodes s’arrêtent à la même heure locale. Les variations des six indicateurs sont relatives, y compris pour le taux d’engagement. Les mesures manquantes ne valent pas zéro. Une période de référence vide ou la limite de 10 000 événements désactive la comparaison. L’accueil continue de demander uniquement sept jours.

L’anneau représente les pages vues par appareil. Le détail Parcours donne la répartition des entrées, la carte des jours de la semaine par créneau de trois heures, les vues par heure et la profondeur de lecture des pages mesurées. Provenance distingue les arrivées du trafic interne. Appareils détaille les navigateurs, les systèmes, les largeurs et les connexions. Les événements collectés et le consentement restent inchangés.

Le studio a choisi Sillage sur le NAS privé. Le lien Kanban ouvre l’accueil Sillage dans un autre onglet et laisse la page d’origine intacte. La vue d’ensemble conserve un second lien vers le tableau Supabase via la route protégée existante. Les anciens favoris fonctionnent toujours. L’adresse locale est configurée par `VITE_SILLAGE_BOARD_URL` dans `.env.local` ignoré par Git. Sans adresse HTTPS valide, le lien interne reste disponible. Ne jamais utiliser un lien d’invitation. Les variables Vite sont lisibles dans le JavaScript compilé. Pour la future diffusion via Pages, fournir l’adresse après authentification si le nom du NAS doit rester privé.

### Copie à venir

Aucun import ou changement de compte à cette étape. Conserver intégralement les enregistrements Supabase. Avant la copie, exporter séparément les collections `kanban_cards` et `kanban_settings` et inventorier leurs champs. Contrôler carte par carte les identifiants, les textes, les colonnes, l’ordre, les dates, les priorités, les étiquettes et toute donnée complémentaire. Garder les champs sans équivalent dans la sauvegarde et signaler les écarts. L’import Sillage crée une copie privée et ne rétablit pas les comptes, les droits ou le journal d’activité. Vérifier la copie sur le compte choisi et comparer les effectifs par colonne avant de préparer un éventuel lien direct.

### Vérifications et suite

Démo locale `Cobalith-Equipe-Audience.html`, captures `Equipe-Audience-PC.jpg`, `Equipe-Audience-Clair.jpg` et `Equipe-Audience-Mobile.jpg`. Les données sont simulées. L’accueil Sillage répond sur le réseau privé. Les essais de navigation isolent le nouvel onglet et interceptent sa destination sans ouvrir de session réelle. Aucune écriture sur le NAS ou dans Supabase. Prochaine étape sur validation du studio, passe 1 sur le tableau de bord et la fiche d’asset. Aucune publication de l’espace équipe.

## Passe 1 · Direction artistique de l’espace équipe

L’accord porte sur la révision de l’audience, les deux langues supplémentaires et le début de la passe 1. La publication et la copie des cartes de production restent en dehors de cette étape. Travail local sur `refonte/equipe-passe-1` à partir de `7f64417`.

- L’onglet Appareils utilise une barre segmentée, un graphique à points, des colonnes ordonnées par largeur d’écran et une mosaïque de cent cases. Chaque case représente environ 1 % des vues. Les valeurs précises figurent à côté. Les connexions non renseignées restent visibles.
- Allemand et espagnol dans le catalogue commun, les pluriels, la feuille de route, les outils, les montants et les résumés juridiques. Le texte français complet reste consultable. Les saisies métier, les noms de cépages et les libellés bilingues de l’inventaire conservent leur langue d’origine.
- Seul skill de design utilisé pour cette passe, `frontend-design` installé dans le profil Windows. Les deux directions sont isolées dans `docs/equipe-passe-1`. À partir de la racine du dépôt, exécuter `node docs/equipe-passe-1/build.cjs chemin-de-sortie.html` avec la configuration locale Sillage. La démo complémentaire `Cobalith-Equipe-Audience.html` doit être dans le même dossier pour ouvrir les outils secondaires.
- Les sept bouteilles du Carnet représentent les sept assets de démonstration de la Vertical Slice. Pour un jalon réel plus long, il faudra regrouper les états. La Régie conserve les autres lignes en contexte sur ordinateur. Les deux essais partagent la même copie éphémère, le même panier et les mêmes flux simulés. Le bandeau de comparaison est en français. Aucune sauvegarde de production.
- Planches `Equipe-Piste-A.jpg` et `Equipe-Piste-B.jpg` à 1440 × 900 et 390 × 844. Comparaison interactive `Cobalith-Equipe-Passe-1.html`, aperçu vitrine `Millesime-Six-Langues.html`, capture `Equipe-Appareils.jpg`. Le premier rendu du papier avait trop de grain et la fiche latérale débordait pendant la transition. Corrections vérifiées.
- Compilation locale et 26 tests Node réussis. Essais de l’interface dans Chromium, écrans émulés de 320 à 1440 px, six langues, clavier, sélection, filtres, formulaire en mémoire, passage aux écrans de budget et d’audience, ouverture isolée de Sillage et accès au Kanban historique. Aucun signalement axe sur les quatre écrans de comparaison aux deux tailles testées. La recette sur appareil physique, les droits et les sauvegardes réelles restent à faire après choix. Le paquet JavaScript principal dépasse le seuil d’avertissement de Vite.
- Recommandation B pour les opérations de suivi, avec les gravures de A. Décision attendue sur le choix de direction. Après décision, poursuivre la passe 1 sur la vraie vue d’ensemble et la fiche d’asset avant de décliner les autres écrans.

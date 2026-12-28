# Cobalith Studio · Espace équipe · Passe 4

La passe Impeccable 4.13.1 conserve la direction validée, les thèmes du site, les six langues et les liens historiques. La [critique avant correction](equipe-passe-4-critique.md) distingue les défauts de fonctionnement, la lisibilité et les préférences graphiques.

## Examiner le résultat

Dans le dossier de livraison, ouvrir `Cobalith-Equipe-Passe-4.html`. La démo fonctionne avec les composants du site et des données fictives. Les changements apportés aux exemples disparaissent au rechargement. Le choix de langue et de thème peut persister. Garder la démo privée, car elle contient la destination locale de Sillage.

- **Suivi → À trouver → Sécateur.** Modifier une note, utiliser Précédent puis « Continuer la saisie ». La note reste dans la fiche. Échap propose également de reprendre ou d’abandonner. Sur ordinateur, Ctrl+S ou ⌘+S enregistre.
- **Budget → Sans facture.** Deux écritures payées demandent un justificatif. Les deux autres sont encore prévues. Le filtre les réunit, le sous-total tient compte des quatre dépenses actives. Les sommes sont alignées à droite jusque sur téléphone.
- **Audience → Sessions et performances.** La définition de l’engagement reflète la règle du collecteur. Le taux porte sur les fins de pages mesurées, après au moins 10 secondes d’activité ou 50 % de défilement. Les évolutions positives ont un contraste renforcé en mode clair.
- **Tableau d’origine.** Le tri et les paramètres utilisent des pictogrammes de 18 px au lieu de 6. La cible de suppression mesure 36 × 36 px au lieu de 17 × 17. Le menu Kanban ouvre Sillage dans un autre onglet quand le lien est configuré. Aucune carte transférée.

## Résultat visuel

Le comparatif contient 60 paires vérifiées à données et horloge identiques. Dix vues, deux thèmes, trois formats de 390 × 844 à 1440 × 900. Clic ou Entrée agrandit la capture. Échap revient à la comparaison. Les deux planches JPG isolent la sélection des factures.

Les noms, les états et les commandes tiennent dans les mêmes hauteurs utiles que lors de la passe 3. À 1440 × 900, huit lignes d’inventaire et cinq écritures sont entièrement visibles. À 390 × 844, quatre lignes et deux écritures. À 320 × 720, deux lignes et une écriture. Les résultats varient selon le contenu.

Les fenêtres de suppression conservaient une surface bleu nuit fixe. Le montant était presque invisible sur papier clair. Elles reprennent maintenant le fond, les libellés, les alertes et le contraste des deux thèmes. Le message précise si la suppression concerne aussi une facture.

Deux évaluations indépendantes ont couvert le rendu et les interactions avant correction. Les contrôles Impeccable dans le navigateur ont ensuite confirmé la disparition des alertes sur les variations positives, les petits tags et « Ajouter ». Les signaux restants sur les deux pages revérifiées concernent les graduations des histogrammes, les valeurs placées au-dessus des barres et les cartes déplaçables dans les colonnes du Kanban. Ces structures sont intentionnelles. Premier lancement simultané instable, contrôle isolé réussi. Aucune superposition d’audit ajoutée au site.

## Tests fonctionnels

- Compilation de production réussie et 28 tests Node réussis. Parcours de la démo vérifiés dans Chromium. Sur des écrans émulés, contrôle au clavier et au toucher, zoom à 200 %, mouvements réduits, listes longues, notes et titres longs, sprite vertical, filtre vide, montants élevés. Pas de débordement horizontal constaté sur les 144 combinaisons de quatre vues, six langues et six largeurs testées.
- Retour du navigateur testé immédiatement après la frappe, avec poursuite puis abandon. Après une fiche ouverte depuis le suivi, le clavier revient au bon nom ou à la recherche si la ligne disparaît. Pour une sortie complète de la page, le navigateur garde le contrôle de l’avertissement. Un brouillon non enregistré ne survit pas à une fermeture forcée.
- Tests avec serveur simulé à 390 et 1440 px. Un refus de sauvegarde laisse la fiche ouverte et conserve les champs. Le raccourci permet de réessayer après rétablissement du service. L’inventaire et le budget enregistrent la fiche modifiée individuellement. Les autres collections conservent leur mécanisme actuel.
- Un refus de suppression ou une réponse sans ligne supprimée laisse la ligne en place, avec une alerte. La suppression du PDF ne démarre qu’après confirmation de la suppression de l’écriture. Une modification attend la confirmation de la nouvelle fiche avant de retirer l’ancienne facture. Une référence partagée encore présente dans les lignes chargées est préservée. La base et le stockage de fichiers restent deux opérations distinctes. Si la seconde échoue, un PDF isolé peut rester sur le stockage.
- Ouverture de facture dans un nouvel onglet isolé vérifiée par substitution d’un document de test. L’adresse de Sillage a été interceptée séparément. Connexion refusée puis acceptée, accès membre refusé, lecture indisponible et route directe après connexion vérifiés en simulation.
- Les adresses à fragment restent identiques. Les gestes de retour utilisent le routeur de l’application. Les parcours publics du jeu, de la feuille de route, des simulateurs de vin et de bière, de la recherche de recette et du menu mobile ont été rejoués. Contrôle du titre, de la présence des descriptions, de la canonique, du visuel social et des attributs alt sur neuf vues dont la page introuvable. Le sitemap et la canonique restent centrés sur la racine du site à fragments. Le fichier robots autorise la lecture. La page introuvable est gérée côté navigateur.
- Aucun signalement axe sur 44 combinaisons de onze routes, deux tailles et deux thèmes. Contrôles supplémentaires des dialogues et du graphique du budget. Aucune exception JavaScript observée dans ces parcours. Les refus simulés génèrent les erreurs réseau attendues. Cette vérification automatique ne couvre pas toute l’accessibilité.

## Poids et limites

Le JavaScript principal passe de 342 à 360 ko avec gzip et le CSS de 47,4 à 47,9 ko. Le routage qui protège les formulaires explique une partie de cette hausse. L’avertissement Vite sur le paquet principal persiste, ainsi que celui sur l’ancienneté des données Browserslist. Fond papier inchangé à 168 ko, deux polices chargées sur le tableau pour 60 ko, aucune nouvelle vidéo ni image. Lors des essais à deux largeurs sur quatre écrans, la somme maximale des décalages de mise en page observée passe de 0,0373 à 0,0012. Ce sont deux relevés locaux ponctuels.

Aucun appareil physique, session de production, droit réel, envoi au NAS ou import Sillage utilisé. Pas de publication. Les permissions du stockage, les règles de suppression et le lecteur PDF du navigateur devront être confirmés en préproduction. La décision proposée est de valider la version locale puis de tester la configuration de diffusion et les droits avant toute publication.

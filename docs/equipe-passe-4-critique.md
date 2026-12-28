# Espace équipe · Critique de la passe 3

Deux lectures indépendantes avec Impeccable 4.13.1. La première évalue les parcours au clavier et au toucher dans Chromium. La seconde associe détection et géométrie des composants. Les refus et justificatifs sont simulés localement. Les constats portent sur la version c5f0d76 avant correction.

La direction papier et encre reste cohérente avec la vitrine. Le passage du jalon aux manquants puis à une fiche est court. Les cinq états et les six indicateurs restent faciles à parcourir si les quantités portent sur un même groupe. Le risque principal est de perdre une saisie ou d’interpréter à tort une action refusée comme réussie. Les lecteurs au clavier et les utilisateurs du geste Retour sont les premiers concernés.

Évaluation heuristique de départ, 28 sur 40. État visible 3, vocabulaire 3, contrôle 2, cohérence 3, prévention 2, reconnaissance 3, efficacité 3, sobriété 4, récupération 3, aide 2. Il s’agit d’un jugement de conception. Les résultats des tests sont consignés séparément.

| Priorité | Page | Preuve et conséquence | Correction proposée |
| --- | --- | --- | --- |
| P1 · Fonction | Retour navigateur, fiches asset et budget | Une note disparaît après Précédent puis Suivant à 390 et 1366 px. | Proposer de reprendre ou d’abandonner la saisie lors du changement de page. |
| P1 · Fonction | Suppression, budget | Sur un refus HTTP 403 simulé, le compteur passe de 1 à 0. Le PDF est ciblé avant la réponse de la base. | Attendre la ligne supprimée avant de modifier la liste ou le justificatif. |
| P1 · Fonction | Édition, budget et inventaire | Le formulaire se ferme avant le résultat de sauvegarde. En cas de refus, la modification n’est plus dans le formulaire. | Valider une seule fiche, attendre la réponse et garder la saisie en cas d’échec. |
| P1 · Fonction | Facture, budget | L’onglet initial quitte le budget et le nouvel onglet reste vide à 390 et 1440 px. | Réserver l’onglet pendant le clic, couper son accès à la fenêtre initiale et gérer le blocage. |
| P2 · Usage | Inventaire, échec de suppression | Une suppression refusée conserve la ligne mais le dialogue ne dit rien. | Signaler l’échec dans la fenêtre et permettre une nouvelle tentative. |
| P2 · Usage | Retour au clavier | Après Échap depuis le raccourci Sécateur, Tab repart au logo. | Revenir sur le nom de la fiche ou la recherche. |
| P2 · Usage | Inventaire, périmètre | La sélection des deux assets manquants affiche aussi 15 assets et 7 dans le même écran. | Comparer au même groupe de 7 et nommer le jalon. |
| P2 · Usage | Suivi, budget | La colonne de droite juxtapose 57,90 € et 4. Les deux paiements prévus sont signalés en rouge comme les deux dépenses déjà payées. | Aligner les euros. Détailler les deux cas et conserver les quatre lignes consultables. |
| P2 · Usage | Audience, reprise | En cas d’erreur sur l’accueil, le lien du rapport disparaît. | Maintenir un accès direct au rapport et à sa relance. |
| P2 · Usage | Audience, lecture | Les variations positives sur papier clair descendent à 4,30 pour 1. Le taux d’engagement est sans définition. | Assombrir les variations et documenter la règle du collecteur. |
| P2 · Usage | Tableau d’origine | Les deux commandes du tri et des réglages ne laissent que 6 px à leurs pictogrammes. La suppression mesure 17 px. | Réserver 18 px aux pictogrammes et agrandir la cible de suppression. |
| P3 · Finition | Suivi, correspondance | Les segments sont dans l’ordre inverse des statuts. | Garder les manquants en tête dans les deux lectures. |
| P3 · Finition | Saisie, raccourci | Le raccourci d’enregistrement reste invisible. | L’indiquer sur les écrans avec clavier. |

Le détecteur a relevé 25 signaux sur cinq écrans en deux tailles. Les cinq imbrications du tableau sont des cartes déplaçables. Les deux trames sont des graduations. Quatre alertes de contraste comparent les chiffres aux barres alors qu’ils sont dessinés au-dessus, sur le papier. Les autres alertes concernent la taille de huit étiquettes, trois fins de lignes et trois variations de couleur. Le contrôle visuel prime pour les libellés de longueur variable.

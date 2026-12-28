# Espace équipe · Passe 2

La navigation et les interactions évoluent dans l’interface « Suivi de production » validée à la passe 1. Le papier, la reliure, les thèmes clair et sombre et les six langues sont conservés.

## Essai conseillé

1. Dans « À trouver », ouvrir « Sécateur », modifier le nom puis appuyer sur Échap. Choisir « Continuer la saisie » ou « Abandonner ». La fermeture ramène à la liste des deux manquants de la Vertical Slice.
2. Cliquer sur « Terminé » pour voir les quatre assets terminés du même jalon. « Tout » rassemble les sept. « Effacer les filtres » redonne accès aux quinze assets de démonstration.
3. Sur mobile, passer au budget avec la barre du bas. Cliquer sur « À payer » pour accéder aux deux dépenses planifiées. « Factures manquantes » affiche les quatre dépenses sans justificatif.
4. Essayer « Appareils » dans Audience et activer la comparaison. Repasser par l’inventaire puis revenir au rapport. L’outil retrouve la sélection précédente.
5. Sur ordinateur, la touche / active la recherche dans l’inventaire et le budget. Échap efface la recherche. Ctrl+S ou Cmd+S enregistre la fiche en cours. Les champs obligatoires restent contrôlés.

Les exemples utilisent la mémoire de l’onglet. Recharger la démo efface les modifications. Les filtres structurés et les identifiants de fiches passent par le fragment d’URL. Les recherches libres restent dans l’état de navigation du navigateur. Les fenêtres modifiées demandent confirmation pour la croix, le bouton d’annulation et Échap. Les flèches d’historique du navigateur ne constituent pas une sauvegarde de brouillon.

## Vérification visuelle

Le comparatif autonome regroupe 36 paires de captures Chromium faites avec les mêmes données et la même horloge simulée. Six parcours, trois dimensions (390 × 844, 768 × 1024 et 1440 × 900) et deux thèmes. Contrôle complémentaire des débordements de quatre écrans à 320, 390, 768, 820, 1136 et 1440 px, dans les six langues, soit 144 combinaisons. Aucun dépassement détecté avec les exemples. Navigation au clavier vérifiée à 720 × 450 px avec un facteur de densité de 2 et essai de zoom à 200 % via l’émulation Chromium. Aucun téléphone physique utilisé.

## Vérification fonctionnelle

- La compilation Vite et les 26 tests Node réussissent. Le contrôle automatisé axe n’a signalé aucune violation sur 36 combinaisons de neuf pages, deux tailles et deux thèmes. Vérifications complémentaires sur les fiches, la confirmation et la vue graphique. Ces contrôles ne prouvent pas à eux seuls la conformité complète.
- Essais de saisie, de validation, d’annulation, de recherche accentuée, de création et de modification sur les exemples en mémoire. Contrôle du sélecteur au clavier, du calendrier, de la restitution du focus et du changement de thème sans perte des filtres. Défilement immédiat au clavier pour éviter que le curseur n’attende la fin du défilement animé.
- Connexion refusée puis acceptée sur une API simulée. Une fiche ouverte directement retrouve ses paramètres après la connexion. Un refus simulé de lecture de l’inventaire affiche l’indisponibilité et désactive la création. Le lien vers Sillage est vérifié dans un onglet isolé avec destination interceptée. Aucun envoi vers les services réels.
- Les métadonnées publiques, les fichiers de partage, le plan du site, les règles robots et le routage de la page inconnue sont inchangés. Les pages équipe restent protégées dans l’application. Les identifiants, les mesures et la persistance de la démo sont fictifs. Aucun déploiement, aucun import et aucune écriture dans Supabase.

## Contrôle 21st

Utilisation du skill 21st et de sa CLI locale 2.0.8. Les trois recherches de composants du catalogue ont demandé une authentification. Aucun composant externe n’a été importé. Le contrôle local a porté sur les fichiers d’interface. Les premières vérifications signalaient trois avertissements. La passe remplace les animations de mise en page par des transitions CSS désactivables dans AssetManager.jsx (ancienne ligne 6) et Budget.jsx (ancienne ligne 5). Elle retire la prise de focus automatique dans Budget.jsx (ancienne ligne 387), et dirige le clavier vers le premier champ invalide.

Dernier contrôle sur 14 fichiers, zéro erreur, zéro avertissement. Les 24 suggestions de 21st portent sur les couleurs déclarées directement. Les couleurs de catégories et de séries existantes sont conservées.

| Fichier | Lignes | Suggestions |
| --- | --- | --- |
| src/pages/admin/Budget.jsx | 35 à 40, 44 à 48 | 11 |
| src/styles/audience.css | 2, 3, 8, 9 | 4 |
| src/styles/workshop.css | 4, 7, 113, 171, 214, 292 à 295 | 9 |

## Poids et stabilité

Pour le build local avec API simulée, le JavaScript principal passe de 1 051 à 1 061 ko et la feuille de style de 215 à 223 ko avant compression. Le fond de papier reste à 168 ko et les deux polices chargées sur le tableau à 60 ko au total. Aucune vidéo ajoutée. Vite maintient son avertissement sur la taille du script principal et la base Browserslist est ancienne.

Sur quatre pages en local, les décalages de mise en page cumulés observés au chargement sont restés entre 0 et 0,0012 avant et après. Échantillon de deux tailles d’écran, données simulées, sans mesure de trafic réel. Aucune erreur JavaScript sur les parcours normaux.

## Reproduire

Depuis la racine du dépôt, générer le fichier autonome avec `node docs/equipe-passe-1/preview.mjs Cobalith-Equipe-Passe-2.html`. Le script de vérification `node scripts/check-team-preview.cjs Cobalith-Equipe-Passe-2.html` utilise Playwright Core accessible depuis Node et Chromium. Le chemin facultatif de l’exécutable est fourni par `CHROMIUM_PATH`. Le test intercepte le trafic HTTP. Garder la démo privée, car elle contient la destination locale de Sillage si celle-ci est configurée.

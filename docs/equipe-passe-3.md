# Cobalith Studio · Espace équipe · Passe 3

**Décision proposée** — garder l’inventaire compact et les aperçus dépliables. Un clic sur la vignette permet de vérifier un asset sans entrer en édition. Un clic sur son nom ouvre la fiche. Cette distinction permet de comparer deux illustrations dans la même liste.

## À essayer en premier

1. Dans l’aperçu local, ouvrir **Assets**, puis **Chai**. Déplier la vignette de **Presse à panier**. L’illustration garde ses proportions. Ouvrir la fiche, puis revenir à la liste avec Échap.
2. Dans **Budget**, choisir **À payer** et activer **Graphique**. Le projet comporte 150,90 € de dépenses actives. Les deux écritures à payer totalisent 57,90 €. Chercher « textures » réduit le graphique à une écriture de 39,90 €.
3. Passer du mode clair au mode sombre avec le soleil ou la lune. Vérifier la lisibilité des états et des montants sans perdre les filtres.

Fichiers à ouvrir localement dans le même dossier, `Cobalith-Equipe-Passe-3.html` et `Equipe-Passe-3-Comparatif.html`. Le second contient 48 paires de captures, agrandissables au clic ou au clavier. Chaque paire reprend les mêmes données fictives, taille, thème et date. Huit vues, trois formats et deux thèmes. Les deux planches JPG isolent l’inventaire.

### Retour visuel

Base de départ `f83740a`. Seul outil de design utilisé pour cette passe, Taste Skill 2.6 (`design-taste-frontend`). Lecture du rendu sur toute la hauteur, examen des polices et des trois illustrations existantes, puis vérification des interactions dans Edge et Chromium.

- **Suivi.** Le nom du jalon apparaissait dans le sélecteur puis à nouveau en titre. « Production des assets » précise ce que mesure la fraction. Les alertes de budget combinent montant et nombre d’écritures. Sept barres représentent les vues quotidiennes quand la place le permet. Sur les écrans les plus étroits, les deux compteurs restent visibles.
- **Inventaire.** La répétition du nom du groupe et des cadres d’image vides ajoutait une ligne à chaque asset. Un en-tête repliable porte ce nom une seule fois. Une icône de catégorie signale les lignes sans image. Sur PC, les deux langues, le jalon et le statut se lisent par colonne. Sur mobile, ils se répartissent sur plusieurs lignes. Le détail complet des notes reste accessible par la vignette.
- **Fiche.** L’ancienne zone horizontale réduisait la presse verticale. Sur grand écran, elle accompagne les champs dans une colonne dédiée. Le formulaire revient à une colonne sur téléphone. Aucun recadrage des sprites.
- **Budget.** Les montants, dates et justificatifs changeaient de position selon la longueur du libellé. Ils sont alignés et les montants annulés sont barrés. La synthèse générale reste au-dessus de la sélection. Les barres et les pourcentages utilisent le sous-total affiché.

Repères consultés pour le regroupement des listes et les champs de tableau. [Linear](https://linear.app/docs/display-options) et [GitHub Projects](https://docs.github.com/en/issues/planning-and-tracking-with-projects/customizing-views-in-your-project/customizing-the-table-layout). Le principe de recalcul des indicateurs sur la sélection s’inspire des filtres de tableau de bord. [Plausible](https://plausible.io/docs/filters-segments). Aucun composant externe ajouté.

### Lignes complètes visibles avant défilement

Mesure sur 15 assets et 5 écritures, sans filtre. Le comptage exclut les lignes partielles et celles masquées par la navigation fixe. Les hauteurs dépendent du contenu, de la police, de la langue et du zoom.

| Écran en px | Assets avant → après | Budget avant → après |
| --- | ---: | ---: |
| 1440 × 900 | 4 → 8 | 4 → 5 |
| 1024 × 768 | 2 → 4 | 2 → 4 |
| 768 × 1024 | 2 → 7 | 1 → 5 |
| 390 × 844 | 1 → 4 | 0 → 2 |
| 320 × 720 | 0 → 2 | 0 → 1 |

### Vérifications fonctionnelles

- Compilation de production réussie. 28 tests Node réussis, dont deux pour le calcul en centimes, les annulations, la séparation des recettes et les filtres. En vue mixte, le graphique détaille les dépenses. Le filtre Recettes ou une recherche isolant des recettes affiche leur répartition.
- Dans Edge, le parcours de Taste Skill a validé 10 étapes sur 10 à 1440 et 390 px, de l’ouverture de l’inventaire au retour du clavier après consultation puis édition.
- Dans Chromium, test tactile émulé, mouvements réduits, clavier, zoom simulé à 200 %, saisie invalide, annulation et restauration du focus. Une modification qui retire la dernière ligne filtrée rend la main au champ de recherche.
- Cas limites sur cinq largeurs de 320 à 1440 px, avec une illustration verticale, un nom de plus de 100 caractères, des notes longues, un jalon de 42 assets, un montant à sept chiffres et une recherche vide de résultats.
- Sur quatre vues, six langues et six largeurs, aucun débordement horizontal détecté parmi les éléments contrôlés. Les noms saisis dans les deux langues du jeu gardent leur langue d’origine.
- Aucun signalement automatique axe sur les 36 combinaisons de neuf pages, deux thèmes et deux tailles. Contrôles supplémentaires des dialogues, de la confirmation et du graphique. Ces contrôles ne couvrent pas toute l’accessibilité.
- Authentification et refus d’accès simulés. Lien Sillage vérifié dans un onglet isolé, destination interceptée pendant les tests. L’accès au Kanban historique reste en place.

### Limites et reproduction

Aucune publication, aucune migration, aucune écriture distante. Le fichier autonome contient des exemples en mémoire, réinitialisés au rechargement. Garder la démo privée, car elle reprend le lien configuré vers Sillage. Les appareils physiques, droits réels et sauvegardes sur serveur restent à vérifier séparément.

Le script principal de production représente environ 1 067 ko avant compression et 342 ko avec gzip. Vite maintient son avertissement de taille et les données de Browserslist sont anciennes. Le CSS pèse 245 ko avant compression et 47 ko avec gzip. Aucune police ni image supplémentaire. Sur quatre vues avec API simulée et deux formats, la plus grande somme de décalages de mise en page observée au chargement atteint 0,0373 sur l’inventaire PC. Cette mesure locale varie d’un chargement à l’autre.

Depuis la racine du dépôt, avec Playwright Core accessible depuis Node et Chromium disponible via `CHROMIUM_PATH` si nécessaire, ces commandes reproduisent la démo et ses tests.

```powershell
npm.cmd run build
node --test tests/*.test.mjs
node docs/equipe-passe-1/preview.mjs Cobalith-Equipe-Passe-3.html
node scripts/check-team-preview.cjs Cobalith-Equipe-Passe-3.html
```

La prochaine étape proposée après validation est la critique visuelle et la finition avec Impeccable.

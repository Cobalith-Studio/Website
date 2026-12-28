# Cobalith Studio · Guide de reprise

## Ouvrir ou relancer

La démo HTML se lance directement. Les deux HTML doivent rester côte à côte pour que le lien du comparatif ouvre la démo. Le dossier des sources contient le code et les tests. Il exclut les configurations locales, les dépendances, les fichiers de compilation et l’historique Git. Le dépôt de travail contient aussi le workflow de déploiement. La branche locale est `refonte/equipe-passe-4`.

Dans PowerShell, depuis le dossier contenant `package.json`, utiliser Node 24, comme la chaîne de compilation.

```powershell
npm.cmd ci
npm.cmd run dev -- --host 127.0.0.1
```

Utiliser le port indiqué par Vite. Les routes de l’équipe sont `/#/equipe`, `/#/equipe/assets`, `/#/equipe/budget`, `/#/equipe/audience` et `/#/equipe/kanban`. L’espace réel reste réservé au rôle administrateur. Pour essayer les écrans sans compte et sans écriture distante, reconstruire la démo autonome.

```powershell
node docs/equipe-passe-1/preview.mjs Cobalith-Equipe-Passe-4.html
node --test tests/*.test.mjs
npm.cmd run build
npm.cmd run preview -- --host 127.0.0.1
```

Les deux contrôles navigateur utilisent Playwright Core accessible depuis Node et Chromium. Si nécessaire, indiquer son exécutable avec la variable `CHROMIUM_PATH`. Le premier contrôle intercepte le réseau de la démo. Le second produit un build en mémoire avec une API fictive et intercepte toutes les requêtes. Il vérifie le refus, la nouvelle tentative et l’ordre de suppression du justificatif.

```powershell
node scripts/check-team-preview.cjs Cobalith-Equipe-Passe-4.html
node scripts/check-team-storage.cjs
```

## Modifier le contenu

| Besoin | Emplacement |
| --- | --- |
| Changer la palette commune | Variables de `src/components/grappe/grappe.css` sur `.grappe,.office` et leurs variantes claires. Les couleurs de statut sont dans `src/styles/workshop.css`. |
| Modifier un libellé | Clé française dans le composant et `src/components/grappe/messages.json`. Ordre des traductions anglais, russe, chinois, français par défaut, allemand, espagnol. Pluriels dans `plural.js`. |
| Modifier le suivi ou les graphiques | `src/pages/admin/AdminDashboard.jsx`, `AudienceAnalytics.jsx` et `AudienceCharts.jsx`. Règles des indicateurs dans `src/analytics/stats.js`. |
| Ajouter un asset | Dans Assets, choisir Nouvel asset, renseigner nom anglais, nom français, statut et jalon. Charger le sprite et la source du pack si disponibles. Pour modifier uniquement les données d’exemple, éditer `docs/equipe-passe-1/examples.js` puis régénérer la démo. |
| Ajuster la mise en page | `src/styles/team-density.css` pour les listes et les dialogues, `team-tools.css` pour la navigation et `audience.css` pour les graphiques. |
| Vérifier le budget | `src/admin/budgetBreakdown.js` et `tests/budgetBreakdown.test.mjs`. Les écritures annulées sont exclues du calcul. |

## Publication à préparer séparément

1. Relever le commit réellement en ligne et conserver son artefact Pages et sa configuration. Le journal du projet mentionne `2a75895` pour la vitrine, sans nouvelle vérification distante pendant la passe 4. Vérifier la branche principale avant de fusionner la branche locale. Le workflow du dépôt publie la vitrine sur GitHub Pages et utilise l’API Supabase du NAS. Aucun changement de DNS prévu.
2. En préproduction, utiliser une base et des fichiers de test. Fournir `VITE_SUPABASE_URL` et la clé publique du client. Contrôler les droits de lecture, modification, suppression avec retour d’identifiant, et l’accès temporaire aux factures. Ne jamais intégrer de clé de service. Aucun changement SQL ou de volume n’est requis par cette passe.
3. Vérifier le lien Kanban. Après validation du rôle administrateur, l’espace équipe lit le champ `payload.url` dans `admin_records` pour la collection `team_links` et l’identifiant `sillage`. Utiliser uniquement la racine HTTPS de l’application, sans invitation ni jeton. L’adresse est absente du build public. La variable locale `VITE_SILLAGE_BOARD_URL` sert uniquement à la démo autonome. Le menu ouvre Sillage dans un autre onglet et la vue d’ensemble conserve un lien vers le tableau Supabase. Si la configuration est indisponible, le menu ouvre le tableau historique. Les deux tableaux sont indépendants après la copie initiale.
4. Après validation et autorisation de publication, exécuter les contrôles avec la configuration cible, puis publier le build `dist` par le workflow du dépôt. Exclure les aperçus, rapports et fichiers locaux. Vérifier l’accueil, la connexion, les six langues, les deux modes, les liens privés, les filtres et l’audience. Aucun effacement de test en production.
5. Pour revenir en arrière, redéployer l’artefact stable conservé ou reconstruire le commit précédemment vérifié avec sa configuration. Contrôler les fichiers servis, l’accès équipe et les droits de lecture. Conserver les volumes NAS et les données actuelles. Le retour à une version du site ne restaure aucune donnée supprimée.

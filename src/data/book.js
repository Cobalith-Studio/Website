export const labs = [
  { path: "/simulateur/vin/concevoir", short: "Concevoir un vin", title: "Concevoir un vin", text: "Choisissez votre cépage, puis observez comment le sol et le travail au chai transforment le vin." },
  { path: "/simulateur/vin/trouver", short: "Trouver une recette", title: "Trouver une recette", text: "Partez d’un vin que vous aimez. Retrouvez les cépages et les gestes qui s’en rapprochent." },
  { path: "/simulateur/vin", short: "Graphe du vin", title: "Graphe de vinification", text: "Suivez les chemins possibles, de la vendange à la mise en bouteille." },
  { path: "/simulateur/biere", short: "Bière", title: "Composer une bière", text: "Dosez les malts et les houblons pour faire évoluer la couleur et l’amertume." },
  { path: "/simulateur/spiritueux", short: "Spiritueux", title: "Créer un spiritueux", text: "Changez de matière première, d’alambic et de fût pour comparer les profils aromatiques." },
];

export const families = [
  ["Vin", 11, labs.slice(0,3)],
  ["Bière", 1, [labs[3]]],
  ["Spiritueux", 8, [labs[4]]]
];

export const pages = Object.fromEntries([
  ["/", "Millésime — The Mastercut", "Gérez votre domaine viticole en Provence, en solo ou en coopération."],
  ["/le-jeu", "Le jeu", "Découvrez les décisions du vigneron dans Millésime, un jeu de gestion en solo ou en coopération."],
  ["/a-propos", "Le studio", "Suivez le développement de Millésime et les prochaines étapes du projet."],
  ["/simulateur", "Simulateurs", "Explorez les simulateurs de Millésime pour le vin, la bière et les spiritueux."],
  ["/contact", "Contact", "Écrivez au studio ou rejoignez la communauté de Millésime."],
  ["/connexion", "Connexion", "Accès réservé à l’équipe de Cobalith Studio."],
  ["/mentions-legales", "Mentions légales", "Éditeur et hébergement du site Cobalith Studio."],
  ["/conditions-utilisation", "Conditions d’utilisation", "Conditions d’accès au site et aux outils de Cobalith Studio."],
  ["/confidentialite", "Confidentialité", "Données, cookies et préférences de navigation."],
  ...labs.map(({ path, title, text }) => [path, title, text])
].map(([path, title, description]) => [path, { title, description }]));

export const trials = [
  { method: "direct", label: "Pressurage direct", type: "Blanc de Noirs", text: "Pressez les raisins dès la récolte. Sans macération, le jus du pinot noir garde une couleur claire." },
  { method: "short", label: "Macération courte", type: "Rose", text: "Laissez les peaux colorer le jus quelques heures, puis pressez avant la fermentation. La robe devient rosée." },
  { method: "long", label: "Macération longue", type: "Rouge", text: "Gardez les peaux pendant la fermentation. Le vin gagne en couleur et en tanins avant le pressurage." }
];

import type { Strings } from '../languages';

export default {
	language: 'Langue',
	footerLinks: 'Pied de page',
	languageName: 'Français',
	title: 'SearchMark',
	homeTitle:
		'SearchMark\u00a0: rangez et retrouvez vos favoris en quelques secondes',
	contact: 'Contact',
	homePage: 'Accueil',
	notFound: 'Page introuvable',
	credit: 'Créé par',
	privacy: 'Politique de confidentialité',
	privacyDescription:
		'SearchMark ne collecte et ne transmet aucune donnée personnelle\u00a0: vos favoris et vos réglages restent dans votre navigateur.',
	theme: { label: 'Thème', auto: 'Système', light: 'Clair', dark: 'Sombre' },
	description:
		'Rangez une page dans le bon dossier des favoris de votre navigateur, et retrouvez-la en quelques secondes.',
	home: {
		popupPicture:
			'La popup de SearchMark\u00a0: taper «\u00a0design\u00a0» trouve quatre dossiers',
		demoTitle: 'Démo de SearchMark',
		demoReset: 'Réinitialiser la démo',
		demoHints: {
			label: 'Démo interactive.',
			open: 'Essayez\u00a0: tapez «\u00a0design\u00a0» dans le champ Dossier.',
			closed: "Cliquez sur l'icône SearchMark pour l'ouvrir.",
		},
		demoControls: {
			back: 'Revenir à la page précédente',
			forward: 'Passer à la page suivante',
			reload: 'Actualiser cette page',
			newTab: 'Nouvel onglet',
			address: 'Rechercher ou saisir une adresse',
			addressLabel: "Barre d'adresse et de recherche",
		},
		headline: 'Rangez et retrouvez vos favoris en quelques secondes',
		tagline:
			'SearchMark est une extension pour ranger et retrouver les favoris de votre navigateur. Tapez quelques lettres pour trouver le bon dossier, choisissez-le, et la page y est enregistrée. Un favori se retrouve de la même façon, même avec une faute de frappe.',
		points: [
			{
				title: 'Utilisez les favoris de votre navigateur',
				text: "SearchMark lit et modifie directement les favoris de votre navigateur, sans application externe ni copie ailleurs. Si vous désinstallez l'extension, vos favoris restent où ils sont.",
			},
			{
				title: 'Sans lâcher le clavier',
				text: 'Ouvrir SearchMark, ranger une page, retrouver un favori\u00a0: tout cela se fait très vite avec des raccourcis clavier, sans toucher la souris.',
			},
			{
				title: 'Dans le respect de votre vie privée',
				text: "SearchMark s'utilise sans compte et sans envoyer de données hors de votre navigateur. Il se contente des permissions nécessaires à son fonctionnement et son code est ouvert\u00a0: n'importe qui peut le vérifier.",
			},
		],
		features: {
			title: 'Fonctionnalités',
			macNote: 'Sur Mac, Cmd remplace Ctrl.',
			list: [
				{
					title: 'Ranger dans le bon dossier',
					text: "Ouvrez la popup avec Ctrl+Maj+X\u00a0: le titre de l'onglet est déjà rempli, prêt à être modifié. Tapez quelques lettres du nom d'un dossier, appuyez sur Entrée pour le choisir, puis encore sur Entrée pour enregistrer.",
				},
				{
					title: 'Recherche de dossiers',
					text: "Chaque dossier est affiché avec son chemin, et les fautes comme les abréviations sont tolérées\u00a0: «\u00a0vacanses\u00a0» ou «\u00a0vcnce\u00a0» trouvent «\u00a0Vacances\u00a0». Les flèches parcourent les résultats, Maj+Espace affiche les sous-dossiers d'un dossier.",
				},
				{
					title: 'Nouveau dossier en rangeant',
					text: "Tapez un nom qui ne correspond à aucun dossier et appuyez sur Entrée\u00a0: le dossier est créé à l'enregistrement, et le favori y est rangé.",
				},
				{
					title: 'Recherche de favoris',
					text: "Cherchez par titre parmi tous vos favoris et dossiers, ou seulement dans un dossier, avec ou sans ses sous-dossiers. Dans un dossier, un bouton ouvre tous ses favoris d'un coup.",
				},
				{
					title: 'Enregistrement rapide',
					text: "Ctrl+Maj+B enregistre l'onglet courant dans votre dossier «\u00a0Voir plus tard\u00a0» sans ouvrir la popup. Vous pouvez choisir un autre dossier dans les paramètres.",
				},
				{
					title: 'URL nettoyées',
					text: "Les paramètres de suivi comme utm_source ou fbclid sont retirés avant l'enregistrement. Un clic sur Rétablir les remet.",
				},
				{
					title: 'Déjà enregistré\u00a0?',
					text: "Quand l'onglet courant est déjà dans vos favoris, la popup affiche chaque dossier où il se trouve, avec un bouton pour le supprimer.",
				},
			],
		},
	},
	stores: {
		chrome: 'Disponible sur le Chrome Web Store',
		firefox: 'Disponible sur le site des modules Firefox',
	},
} satisfies Strings;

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
	},
	stores: {
		chrome: 'Disponible sur le Chrome Web Store',
		firefox: 'Disponible sur le site des modules Firefox',
	},
} satisfies Strings;

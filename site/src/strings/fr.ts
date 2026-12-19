import type { Strings } from '../languages';

export default {
	language: 'Langue',
	footerLinks: 'Pied de page',
	languageName: 'Français',
	title: 'SearchMark',
	homeTitle:
		'SearchMark\u00a0: rangez et retrouvez vos favoris en quelques secondes',
	contact: 'Contact',
	toTop: 'Haut de page',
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
				text: "Ouvrir SearchMark, ranger une page, retrouver un favori\u00a0: tout cela se fait très vite avec des raccourcis clavier, sans toucher la souris. SearchMark s'utilise aussi entièrement sans souris et avec un lecteur d'écran.",
			},
			{
				title: 'Dans le respect de votre vie privée',
				text: "SearchMark s'utilise sans compte et sans envoyer de données hors de votre navigateur. Il se contente des permissions nécessaires à son fonctionnement et son code est ouvert\u00a0: n'importe qui peut le vérifier.",
			},
		],
		features: {
			title: 'Fonctionnalités',
			list: {
				save: {
					title: 'Ranger dans le bon dossier',
					text: "{Ctrl+Maj+X} ouvre la popup, le titre de l'onglet déjà rempli. Tapez quelques lettres d'un dossier, appuyez sur {Entrée} pour le choisir, puis encore sur {Entrée} pour enregistrer.",
					picture:
						'La popup avec le dossier «\u00a0Design\u00a0» choisi, prête à enregistrer',
				},
				folders: {
					title: 'Trouver un dossier malgré une faute',
					text: "Chaque dossier s'affiche avec son chemin, et une faute ou une abréviation suffit\u00a0: «\u00a0desgin\u00a0» trouve «\u00a0Design\u00a0». {Maj+Espace} déplie un dossier pour montrer ses sous-dossiers.",
					picture:
						'Taper «\u00a0desgin\u00a0» liste quatre dossiers, chacun avec son chemin',
				},
				'new-folder': {
					title: 'Créer un dossier au passage',
					text: 'Tapez un nom qui ne correspond à aucun dossier, appuyez sur {Entrée} pour le choisir, puis encore sur {Entrée} pour enregistrer\u00a0: le dossier est créé, et le favori rangé dedans.',
					picture:
						"Aucun dossier ne s'appelle «\u00a0Idées cadeaux\u00a0»\u00a0: un bouton propose de le créer",
				},
				search: {
					title: 'Retrouver un favori',
					text: "Cherchez par titre ou par adresse dans tous vos favoris, ou dans un seul dossier. Un bouton ouvre d'un coup tous les favoris d'un dossier.",
					picture:
						'Taper «\u00a0git\u00a0» trouve trois favoris, chacun avec son dossier',
				},
				'quick-save': {
					title: 'Mettre de côté en un raccourci',
					text: "{Ctrl+Maj+B} range l'onglet courant dans votre dossier «\u00a0Voir plus tard\u00a0», sans ouvrir la popup.",
					picture:
						"Le navigateur confirme l'enregistrement dans «\u00a0Voir plus tard\u00a0», et l'icône porte une coche",
				},
				'clean-url': {
					title: "Garder l'adresse propre",
					text: "Les paramètres de suivi comme utm_source ou fbclid sont retirés avant l'enregistrement. Un clic sur Rétablir les conserve.",
					picture:
						'La popup indique avoir retiré utm_source et fbclid, avec un lien Rétablir',
				},
				'already-saved': {
					title: 'Voir ce qui est déjà rangé',
					text: "Si l'onglet est déjà dans vos favoris, la popup montre dans quels dossiers, et permet de l'en retirer.",
					picture:
						'La popup indique que la page est déjà enregistrée dans «\u00a0Lecture\u00a0»',
				},
			},
		},
	},
	stores: {
		chrome: 'Disponible sur le Chrome Web Store',
		firefox: 'Disponible sur le site des modules Firefox',
	},
} satisfies Strings;

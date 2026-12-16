import type { Strings } from '../languages';

export default {
	languageName: 'Français',
	title: 'SearchMark',
	contact: 'Contact',
	homePage: 'Accueil',
	credit: 'Fait par',
	privacy: 'Politique de confidentialité',
	theme: { label: 'Thème', auto: 'Système', light: 'Clair', dark: 'Sombre' },
	description:
		'Donnez un coup de fouet aux favoris natifs de votre navigateur\u00a0: recherche floue rapide, tout au clavier, aucune donnée collectée.',
	home: {
		popupPicture:
			'La popup de SearchMark\u00a0: taper «\u00a0design\u00a0» trouve quatre dossiers',
		demoTitle: 'Démo de SearchMark',
		demoReset: 'Réinitialiser la démo',
		demoControls: {
			back: 'Revenir à la page précédente',
			forward: 'Passer à la page suivante',
			reload: 'Actualiser cette page',
			newTab: 'Nouvel onglet',
			address: 'Rechercher ou saisir une adresse',
			addressLabel: "Barre d'adresse et de recherche",
		},
		headline: 'Trouvez et enregistrez vos favoris en quelques secondes',
		tagline:
			'SearchMark est une extension de navigateur qui donne un coup de fouet aux favoris de votre navigateur.',
		points: [
			{
				title: 'Favoris natifs',
				text: 'SearchMark travaille directement sur les favoris de votre navigateur. Pas de compte, pas de service de synchronisation, pas de dépendance\u00a0: désinstallez-la et vos favoris sont exactement là où ils ont toujours été.',
			},
			{
				title: 'Tout au clavier',
				text: 'Ouvrez la popup, choisissez un dossier, enregistrez\u00a0: le tout sans toucher la souris, sur n’importe quelle page.',
			},
			{
				title: 'Aucune donnée collectée',
				text: 'Pas de statistiques, pas de télémétrie, pas de serveur distant. Tout se passe en local dans votre navigateur.',
			},
		],
	},
	stores: {
		chrome: 'Disponible sur le Chrome Web Store',
		firefox: 'Disponible sur le site des modules Firefox',
	},
} satisfies Strings;

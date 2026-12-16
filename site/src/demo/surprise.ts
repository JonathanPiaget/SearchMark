import type { SampleFolder } from '../../../screenshots/sample-bookmarks.mjs';

const SURPRISE_URL = 'https://searchmark.ch/secret';

/** Folders kept out of the bar: only a search reaches them. */
export const SURPRISE_FOLDERS: SampleFolder[] = [
	{
		folder: 'Secret',
		children: [
			{
				folder: 'Top secret',
				items: [{ title: 'You found it', url: SURPRISE_URL }],
			},
		],
	},
];

/** The French names of the surprise folders and bookmark, by their English one. */
export const SURPRISE_TITLES_FR = {
	'Top secret': 'Très secret',
	'You found it': 'Bravo, trouvé',
};

const PAGES = {
	en: {
		heading: 'You found the hidden folder 🎉',
		text: 'It is not in the bar, nor in any menu. A few letters typed were enough: that is SearchMark.',
	},
	fr: {
		heading: 'Vous avez trouvé le dossier caché 🎉',
		text: 'Il n’est ni dans la barre ni dans aucun menu. Quelques lettres ont suffi : c’est ça, SearchMark.',
	},
};

/** The page the surprise bookmark opens, in the page's language. */
export const surprisePage = (url: string, language: string) =>
	url === SURPRISE_URL ? (language === 'fr' ? PAGES.fr : PAGES.en) : undefined;

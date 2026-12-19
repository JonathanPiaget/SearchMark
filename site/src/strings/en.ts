export default {
	language: 'Language',
	footerLinks: 'Footer',
	languageName: 'English',
	title: 'SearchMark',
	homeTitle: 'SearchMark: save and find your bookmarks in seconds',
	privacy: 'Privacy policy',
	privacyDescription:
		'SearchMark does not collect or transmit any personal data: your bookmarks and settings stay in your browser.',
	contact: 'Contact',
	homePage: 'Home',
	notFound: 'Page not found',
	credit: 'Made by',
	theme: { label: 'Theme', auto: 'System', light: 'Light', dark: 'Dark' },
	description:
		"Save pages to the right bookmark folder and find them again in seconds. Works on your browser's own bookmarks.",

	home: {
		popupPicture: 'The SearchMark popup: typing "design" finds four folders',
		demoTitle: 'SearchMark demo',
		demoReset: 'Reset the demo',
		demoHints: {
			label: 'Interactive demo.',
			open: 'Try it: type “design” in the Folder field.',
			closed: 'Click the SearchMark icon to open it.',
		},
		demoControls: {
			back: 'Back',
			forward: 'Forward',
			reload: 'Reload this page',
			newTab: 'New tab',
			address: 'Search or enter address',
			addressLabel: 'Address and search bar',
		},
		headline: 'Save and find your bookmarks in seconds',
		tagline:
			"SearchMark is a browser extension to save and find your browser's bookmarks. Type a few letters to find the right folder, pick it, and the page is saved there. Find a bookmark the same way, even with a typo.",
		points: [
			{
				title: "Use your browser's own bookmarks",
				text: "SearchMark reads and writes your browser's bookmarks directly, with no outside app and no copy elsewhere. If you uninstall the extension, your bookmarks stay where they are.",
			},
			{
				title: 'Without leaving the keyboard',
				text: 'Open SearchMark, save a page, find a bookmark: all of it goes very fast with keyboard shortcuts, without touching the mouse.',
			},
			{
				title: 'And without giving up your privacy',
				text: 'You can use SearchMark with no account and without sending any data out of your browser. It asks only for the permissions it needs to work, and its code is open source, so anyone can check.',
			},
		],
		features: {
			title: 'Features',
			macNote: 'On a Mac, Cmd replaces Ctrl.',
			list: [
				{
					title: 'Save to the right folder',
					text: "Open the popup with Ctrl+Shift+X: the tab's title is pre-filled, ready to edit. Type a few letters of a folder's name, press Enter to pick it, Enter again to save.",
				},
				{
					title: 'Folder search',
					text: 'Each folder shows its path, and typos and abbreviations are tolerated: "gudie" or "gd" find "Guide". Arrow keys move through the results, Shift+Space shows a folder\'s child folders.',
				},
				{
					title: 'New folder while saving',
					text: 'Type a name that matches no folder and press Enter: the folder is created when you save, and the bookmark goes into it.',
				},
				{
					title: 'Bookmark search',
					text: 'Search every bookmark and folder by title, or only inside one folder, with or without its subfolders. Inside a folder, one button opens all its bookmarks at once.',
				},
				{
					title: 'Quick save',
					text: 'Ctrl+Shift+B saves the current tab to your "See Later" folder without opening the popup. You can choose another folder in the settings.',
				},
				{
					title: 'Clean URLs',
					text: 'Tracking parameters such as utm_source or fbclid are removed before saving. One click on Restore brings them back.',
				},
				{
					title: 'Already saved?',
					text: 'When the current tab is already bookmarked, the popup shows each folder it is in, with a button to delete it.',
				},
			],
		},
	},
	stores: {
		chrome: 'Available in the Chrome Web Store',
		firefox: 'Available in the Firefox Add-ons store',
	},
};

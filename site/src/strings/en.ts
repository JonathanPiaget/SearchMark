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
	toTop: 'Back to top',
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
				text: 'Open SearchMark, save a page, find a bookmark: all of it goes very fast with keyboard shortcuts, without touching the mouse. SearchMark also works entirely without a mouse, and with a screen reader.',
			},
			{
				title: 'And without giving up your privacy',
				text: 'You can use SearchMark with no account and without sending any data out of your browser. It asks only for the permissions it needs to work, and its code is open source, so anyone can check.',
			},
		],
		features: {
			title: 'Features',
			list: {
				save: {
					title: 'Save to the right folder',
					text: "{Ctrl+Shift+X} opens the popup with the tab's title filled in. Type a few letters of a folder, press {Enter} to pick it, {Enter} again to save.",
					picture: 'The popup with the "Design" folder picked, ready to save',
				},
				folders: {
					title: 'Find a folder despite a typo',
					text: 'Each folder comes with its path, and a typo or an abbreviation still matches: "desgin" finds "Design". {Shift+Space} opens a folder to show its subfolders.',
					picture: 'Typing "desgin" lists four folders, each with its path',
				},
				'new-folder': {
					title: 'Create a folder on the way',
					text: 'Type a name that matches no folder, press {Enter} to pick it, {Enter} again to save: the folder is created, with the bookmark inside.',
					picture:
						'No folder is named "Gift ideas": a button offers to create it',
				},
				search: {
					title: 'Find a bookmark again',
					text: "Search all your bookmarks by title or address, or only one folder's. One button opens every bookmark of a folder at once.",
					picture: 'Typing "git" finds three bookmarks, each with its folder',
				},
				'quick-save': {
					title: 'Save for later in one shortcut',
					text: '{Ctrl+Shift+B} saves the current tab to your "See Later" folder, without opening the popup.',
					picture:
						'The browser confirms the page was saved to "See Later", and the icon shows a check mark',
				},
				'clean-url': {
					title: 'Keep the address clean',
					text: 'Tracking parameters such as utm_source or fbclid are removed before saving. One click on Restore keeps them.',
					picture:
						'The popup says it removed utm_source and fbclid, with a Restore link',
				},
				'already-saved': {
					title: 'See what is already saved',
					text: 'When the tab is already bookmarked, the popup shows which folders it is in, and can remove it from there.',
					picture: 'The popup says the page is already saved in "Reading"',
				},
			},
		},
	},
	stores: {
		chrome: 'Available in the Chrome Web Store',
		firefox: 'Available in the Firefox Add-ons store',
	},
};

// The current tab is simulated; the popup reads url/title from it automatically.
export const SAMPLE_TAB = {
	url: 'https://searchmark.ch',
	title: 'SearchMark',
};
// A tab whose URL matches a sample bookmark, so the "already saved" card shows.
export const BOOKMARKED_TAB = {
	url: 'https://news.ycombinator.com/',
	title: 'Hacker News',
};

export const SAMPLE_BOOKMARKS = [
	{
		folder: 'Work',
		items: [
			{ title: 'Linear', url: 'https://linear.app' },
			{ title: 'Figma', url: 'https://figma.com' },
			{ title: 'GitHub', url: 'https://github.com' },
			{ title: 'Jonathan Piaget', url: 'https://piagetjonathan.ch' },
			{
				title: 'No as a Service',
				url: 'https://github.com/hotheadhacker/no-as-a-service',
			},
		],
		children: [
			{
				folder: 'Design',
				children: [
					{
						folder: 'Design Systems',
						items: [{ title: 'Radix UI', url: 'https://www.radix-ui.com' }],
					},
				],
			},
		],
	},
	{
		folder: 'Learning',
		items: [{ title: 'Neal.fun', url: 'https://neal.fun' }],
		children: [
			{
				folder: 'Web Design',
				items: [
					{ title: 'Refactoring UI', url: 'https://www.refactoringui.com' },
				],
			},
		],
	},
	{
		folder: 'Reading',
		items: [
			{ title: 'Hacker News', url: BOOKMARKED_TAB.url },
			{ title: 'GitHub Blog', url: 'https://github.blog' },
			{ title: 'The Verge', url: 'https://www.theverge.com' },
			{ title: 'Ars Technica', url: 'https://arstechnica.com' },
			{
				title: 'How I experience the web today',
				url: 'https://how-i-experience-web-today.com/',
			},
			{
				title: 'Rejected Emoji Proposals',
				url: 'https://charlottebuff.com/unicode/misc/rejected-emoji-proposals/',
			},
		],
		children: [
			{
				folder: 'Design Blogs',
				items: [
					{
						title: 'Smashing Magazine',
						url: 'https://www.smashingmagazine.com',
					},
				],
			},
		],
	},
	{
		folder: 'Recipes',
		items: [
			{ title: 'Serious Eats', url: 'https://www.seriouseats.com' },
			{ title: 'NYT Cooking', url: 'https://cooking.nytimes.com' },
		],
	},
];

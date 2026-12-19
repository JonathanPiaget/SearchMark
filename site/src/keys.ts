const key = (name: string) =>
	name === 'Ctrl'
		? '<kbd class="ctrl">Ctrl</kbd><kbd class="cmd">Cmd</kbd>'
		: `<kbd>${name}</kbd>`;

export const withKeys = (text: string) =>
	text.replace(
		/\{([^}]+)\}/g,
		(_, keys: string) => `<kbd>${keys.split('+').map(key).join('+')}</kbd>`,
	);

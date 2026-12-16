export type Tab = { title: string; url: string; settings?: true };

type Bookmarks = {
	search: (query: { url: string }) => Promise<{ title: string }[]>;
};

type Options = {
	first: Tab;
	bookmarks: Bookmarks;
	onChange: () => void;
	/** A real browser closes the popup when the visitor lands on another tab. */
	closePopup: () => void;
};

export const SETTINGS_TAB: Tab = {
	title: 'SearchMark Settings',
	url: 'chrome-extension://searchmark/settings.html',
	settings: true,
};

/** The tabs of the fake browser, and the extension APIs that read or open them. */
export function createTabs({
	first,
	bookmarks,
	onChange,
	closePopup,
}: Options) {
	let tabs = [first];
	let active = 0;

	const current = () => tabs[active] ?? first;

	const activate = (index: number) => {
		if (index === active) return;
		active = index;
		closePopup();
		onChange();
	};

	const close = (index: number) => {
		if (index === 0) return;
		tabs.splice(index, 1);
		if (active >= index) active -= 1;
		onChange();
	};

	const open = (tab: Tab, activeToo: boolean) => {
		tabs.push(tab);
		if (activeToo) {
			active = tabs.length - 1;
			closePopup();
		}
		onChange();
	};

	const titleOf = async (url: string) =>
		(await bookmarks.search({ url }))[0]?.title || new URL(url).hostname;

	/** A link followed in the tab in front, as a click on a bookmark of the bar. */
	const navigate = async (url: string) => {
		tabs[active] = { url, title: await titleOf(url) };
		closePopup();
		onChange();
	};

	const settingsIndex = () => tabs.findIndex((tab) => tab.settings);

	// the extension's own rule for its badge
	const isBookmarked = async () =>
		(await bookmarks.search({ url: current().url })).length > 0;

	const api = {
		create: async ({
			url,
			active = true,
		}: {
			url: string;
			active?: boolean;
		}) => {
			open({ url, title: await titleOf(url) }, active);
			return {};
		},
		query: async () => [{ id: 1, index: 0, active: true, ...current() }],
	};

	const openOptionsPage = async () =>
		settingsIndex() === -1
			? open(SETTINGS_TAB, true)
			: activate(settingsIndex());

	const reset = () => {
		tabs = [first];
		active = 0;
		onChange();
	};

	return {
		list: () => [...tabs],
		activeIndex: () => active,
		current,
		activate,
		close,
		isBookmarked,
		api,
		navigate,
		openOptionsPage,
		reset,
	};
}

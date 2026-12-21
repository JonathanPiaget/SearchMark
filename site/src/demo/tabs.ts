export type Tab = { title: string; url: string; settings?: true };

type Bookmarks = {
	search: (query: { url: string }) => Promise<{ title: string }[]>;
};

type Options = {
	first: Tab;
	bookmarks: Bookmarks;
	/** The browser's own name for an empty tab, in its language. */
	newTabTitle: string;
	/** The word a search's title ends with, in its language. */
	searchTitle: string;
	onChange: () => void;
	/** A real browser closes the popup when the visitor lands on another tab. */
	closePopup: () => void;
};

/** What a tab shows, and the pages its back and forward arrows return to. */
type Entry = { page: Tab; back: Tab[]; forward: Tab[] };

export const SETTINGS_TAB: Tab = {
	title: 'SearchMark Settings',
	url: 'chrome-extension://searchmark/settings.html',
	settings: true,
};

// Chrome's empty tab, which the popup reads as a page with nothing to save
export const NEW_TAB_URL = 'chrome://newtab/';

// a reserved domain: the demo names no search engine and sends nothing
const SEARCH_URL = 'https://search.example/';
const SCHEME = /^[a-z][a-z\d+.-]*:\/\//i;
const HOST = /^(localhost|[^\s/:?#]+\.[a-z]{2,})(:\d+)?([/?#]\S*)?$/i;

// Chrome reports a tab's URL and keeps a bookmark's in canonical form: "https://github.com" becomes "https://github.com/"
export const canonical = (url: string) =>
	URL.canParse(url) ? new URL(url).href : url;

/** The page a text typed in the address bar opens: the address it names, else a search for it. */
export function urlTyped(text: string) {
	const typed = text.trim();
	if (!typed) return undefined;
	if (SCHEME.test(typed) && URL.canParse(typed)) return new URL(typed).href;
	if (HOST.test(typed)) return new URL(`https://${typed}`).href;
	const search = new URL(SEARCH_URL);
	search.searchParams.set('q', typed);
	return search.href;
}

const searchedFor = (url: string) =>
	url.startsWith(SEARCH_URL)
		? (new URL(url).searchParams.get('q') ?? undefined)
		: undefined;

/** What the address bar shows: a search shows its text, as Chrome does. */
export const addressBarText = (url: string) => searchedFor(url) ?? url;

export type TabsState = { entries: Entry[]; active: number };

const entryOf = (page: Tab): Entry => ({ page, back: [], forward: [] });

/** The tabs of the fake browser, and the extension APIs that read or open them. */
export function createTabs({
	first,
	bookmarks,
	newTabTitle,
	searchTitle,
	onChange,
	closePopup,
}: Options) {
	let entries = [entryOf(first)];
	let active = 0;

	const activeEntry = () => entries[active] ?? entryOf(first);
	const current = () => activeEntry().page;

	const activate = (index: number) => {
		if (index === active) return;
		active = index;
		closePopup();
		onChange();
	};

	const close = (index: number) => {
		if (index === 0) return;
		entries.splice(index, 1);
		if (active >= index) active -= 1;
		onChange();
	};

	const open = (tab: Tab, activeToo: boolean) => {
		entries.push(entryOf(tab));
		if (activeToo) {
			active = entries.length - 1;
			closePopup();
		}
		onChange();
	};

	const titleOf = async (url: string) => {
		const bookmarked = (await bookmarks.search({ url }))[0]?.title;
		if (bookmarked) return bookmarked;
		const query = searchedFor(url);
		return query === undefined
			? new URL(url).hostname
			: `${query} - ${searchTitle}`;
	};

	const show = (page: Tab) => {
		activeEntry().page = page;
		closePopup();
		onChange();
	};

	/** A link followed in the tab in front, as a click on a bookmark of the bar. */
	const navigate = async (url: string) => {
		const page = { url, title: await titleOf(url) };
		const entry = activeEntry();
		entry.back.push(entry.page);
		entry.forward = [];
		show(page);
	};

	const back = () => {
		const entry = activeEntry();
		const previous = entry.back.pop();
		if (!previous) return;
		entry.forward.push(entry.page);
		show(previous);
	};

	const forward = () => {
		const entry = activeEntry();
		const next = entry.forward.pop();
		if (!next) return;
		entry.back.push(entry.page);
		show(next);
	};

	const reload = () => show(current());

	const openNewTab = () => open({ title: newTabTitle, url: NEW_TAB_URL }, true);

	const settingsIndex = () => entries.findIndex(({ page }) => page.settings);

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
		query: async () => [
			{
				id: 1,
				index: 0,
				active: true,
				...current(),
				url: canonical(current().url),
			},
		],
	};

	const openOptionsPage = async () =>
		settingsIndex() === -1
			? open(SETTINGS_TAB, true)
			: activate(settingsIndex());

	const reset = () => {
		entries = [entryOf(first)];
		active = 0;
		onChange();
	};

	const state = (): TabsState => structuredClone({ entries, active });

	// a browser names its empty tab in its own language
	const renamed = (page: Tab) =>
		page.url === NEW_TAB_URL ? { ...page, title: newTabTitle } : page;

	/** Tabs saved on a page in another language. */
	const restore = (saved: TabsState) => {
		entries = saved.entries.map(({ page, back, forward }) => ({
			page: renamed(page),
			back: back.map(renamed),
			forward: forward.map(renamed),
		}));
		active = saved.active;
		onChange();
	};

	return {
		list: () => entries.map(({ page }) => page),
		activeIndex: () => active,
		current,
		canGoBack: () => activeEntry().back.length > 0,
		canGoForward: () => activeEntry().forward.length > 0,
		activate,
		close,
		isBookmarked,
		api,
		navigate,
		back,
		forward,
		reload,
		openNewTab,
		openOptionsPage,
		reset,
		state,
		restore,
	};
}

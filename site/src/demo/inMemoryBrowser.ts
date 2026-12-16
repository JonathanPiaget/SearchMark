import {
	SAMPLE_BOOKMARKS,
	SAMPLE_TAB,
	type SampleFolder,
} from '../../../screenshots/sample-bookmarks.mjs';
import { SURPRISE_FOLDERS, SURPRISE_TITLES_FR } from './surprise';
import { createTabs, type TabsState } from './tabs';

type BookmarkNode = {
	id: string;
	parentId?: string;
	title: string;
	url?: string;
	children?: BookmarkNode[];
};
type NewBookmark = { parentId?: string; title?: string; url?: string };
export type StorageChanges = Record<
	string,
	{ oldValue?: unknown; newValue?: unknown }
>;
type BookmarksState = { root: BookmarkNode; nextId: number };
/** What the visitor changed, as plain data that survives a page load. */
export type DemoState = {
	bookmarks: BookmarksState;
	storage: Record<string, unknown>;
	mayNotify: boolean;
	tabs: TabsState;
};
type StorageListener = (changes: StorageChanges) => void;
/** A window of the demo: `closed` once its iframe has left the page. */
type Owner = { closed?: boolean };

type Options = {
	language: string;
	/** Where the site serves the built popup, e.g. `/demo`. */
	popupPath: string;
	onNotify: (message: string) => void;
	onClose: () => void;
	/** Outlives the popup's documents, unlike the listeners the popup adds. */
	onStorageChange?: StorageListener;
	onBookmarksChange?: () => void;
	onTabsChange?: () => void;
};

// Firefox's own id: the popup looks for it there, and takes the first root on Chrome
export const TOOLBAR_ID = 'toolbar_____';
const OTHER_BOOKMARKS_ID = '2';

// Chrome's own names: a browser names its root folders and its empty tab in its language
const ENGLISH_ROOT_TITLES = {
	toolbar: 'Bookmarks Bar',
	other: 'Other Bookmarks',
};
const ROOT_TITLES: Record<string, typeof ENGLISH_ROOT_TITLES> = {
	fr: { toolbar: 'Barre de favoris', other: 'Autres favoris' },
};
const NEW_TAB_TITLES: Record<string, string> = { fr: 'Nouvel onglet' };
const SEARCH_TITLES: Record<string, string> = { fr: 'Recherche' };
const SAMPLE_TITLES: Record<string, Record<string, string>> = {
	fr: {
		Work: 'Travail',
		Learning: 'Apprentissage',
		Reading: 'Lecture',
		Recipes: 'Recettes',
		'Design Systems': 'Systèmes de design',
		'Web Design': 'Design web',
		'Design Blogs': 'Blogs de design',
		...SURPRISE_TITLES_FR,
	},
};

const rootTitlesIn = (language: string) =>
	ROOT_TITLES[language] ?? ENGLISH_ROOT_TITLES;

const emptyTree = (language: string): BookmarkNode => {
	const titles = rootTitlesIn(language);
	return {
		id: '0',
		title: '',
		children: [
			{ id: TOOLBAR_ID, parentId: '0', title: titles.toolbar, children: [] },
			{
				id: OTHER_BOOKMARKS_ID,
				parentId: '0',
				title: titles.other,
				children: [],
			},
		],
	};
};

const withoutChildren = ({ children, ...node }: BookmarkNode): BookmarkNode =>
	node;

const jsonCopy = <T>(value: T): T => JSON.parse(JSON.stringify(value));

const sameJson = (a: unknown, b: unknown) =>
	JSON.stringify(a) === JSON.stringify(b);

// Chrome keeps a bookmark's URL in its canonical form: "https://github.com" becomes "https://github.com/"
const canonical = (url: string) =>
	URL.canParse(url) ? new URL(url).href : url;

function* walk(node: BookmarkNode): Generator<BookmarkNode> {
	yield node;
	for (const child of node.children ?? []) yield* walk(child);
}

function createBookmarkTree(language: string, onChange = () => {}) {
	let root = emptyTree(language);
	let nextId = 3;
	// the seed gives the sample bookmarks the same ids on every page
	const sampleTitles = new Map<string, string>();

	const find = (id: string): BookmarkNode => {
		for (const node of walk(root)) if (node.id === id) return node;
		throw new Error(`Can't find bookmark for id ${id}`);
	};

	const create = ({
		parentId = OTHER_BOOKMARKS_ID,
		title = '',
		url,
	}: NewBookmark): BookmarkNode => {
		const parent = find(parentId);
		if (!parent.children) throw new Error(`${parentId} is not a folder`);
		const node: BookmarkNode = url
			? { id: String(nextId++), parentId, title, url: canonical(url) }
			: { id: String(nextId++), parentId, title, children: [] };
		parent.children.push(node);
		return node;
	};

	const detach = (id: string) => {
		const siblings = find(find(id).parentId ?? '').children ?? [];
		siblings.splice(
			siblings.findIndex((node) => node.id === id),
			1,
		);
	};

	const createSample = ({ title = '', ...bookmark }: NewBookmark) => {
		const named = SAMPLE_TITLES[language]?.[title] ?? title;
		const created = create({ ...bookmark, title: named });
		sampleTitles.set(created.id, named);
		return created;
	};

	const seed = (parentId: string, folders: SampleFolder[]) => {
		for (const { folder, items = [], children = [] } of folders) {
			const created = createSample({ parentId, title: folder });
			for (const item of items) createSample({ parentId: created.id, ...item });
			seed(created.id, children);
		}
	};

	const reset = () => {
		root = emptyTree(language);
		nextId = 3;
		seed(TOOLBAR_ID, SAMPLE_BOOKMARKS);
		seed(OTHER_BOOKMARKS_ID, SURPRISE_FOLDERS);
	};

	const state = (): BookmarksState => ({
		root: structuredClone(root),
		nextId,
	});

	/** A tree saved on a page in another language: its root folders and sample bookmarks take this one's names. */
	const restore = (saved: BookmarksState) => {
		root = structuredClone(saved.root);
		nextId = saved.nextId;
		const titles = rootTitlesIn(language);
		find(TOOLBAR_ID).title = titles.toolbar;
		find(OTHER_BOOKMARKS_ID).title = titles.other;
		for (const node of walk(root))
			node.title = sampleTitles.get(node.id) ?? node.title;
	};

	const api = {
		getTree: async () => [structuredClone(root)],
		getSubTree: async (id: string) => [structuredClone(find(id))],
		get: async (id: string) => [withoutChildren(find(id))],
		getChildren: async (id: string) =>
			(find(id).children ?? []).map(withoutChildren),
		search: async (query: { url?: string; title?: string }) =>
			[...walk(root)]
				.filter(
					(node) =>
						(query.url === undefined || node.url === canonical(query.url)) &&
						(query.title === undefined || node.title === query.title),
				)
				.map(withoutChildren),
		create: async (bookmark: NewBookmark) => {
			const created = structuredClone(create(bookmark));
			onChange();
			return created;
		},
		remove: async (id: string) => {
			if (find(id).children?.length) {
				throw new Error("Can't remove non-empty folder (use recursive).");
			}
			detach(id);
			onChange();
		},
		removeTree: async (id: string) => {
			detach(id);
			onChange();
		},
	};

	reset();
	return { api, reset, state, restore };
}

function createStorageArea(onChange?: StorageListener) {
	let stored: Record<string, unknown> = {};
	const listeners = new Map<StorageListener, Owner | undefined>();

	const change = (changes: StorageChanges) => {
		if (Object.keys(changes).length === 0) return;
		for (const [key, { newValue }] of Object.entries(changes)) {
			if (newValue === undefined) delete stored[key];
			else stored[key] = newValue;
		}
		for (const [listener, owner] of [...listeners]) {
			if (owner?.closed) listeners.delete(listener);
			else listener(changes);
		}
		onChange?.(changes);
	};

	const onChangedOf = (owner?: Owner) => ({
		addListener: (listener: StorageListener) => {
			listeners.set(listener, owner);
		},
		removeListener: (listener: StorageListener) => {
			listeners.delete(listener);
		},
	});

	const pick = (keys: string[]) =>
		keys.filter((key) => key in stored).map((key) => [key, stored[key]]);

	const api = {
		get: async (keys?: string | string[] | null) =>
			jsonCopy(
				Object.fromEntries(
					pick(keys == null ? Object.keys(stored) : [keys].flat()),
				),
			),
		set: async (items: Record<string, unknown>) =>
			change(
				Object.fromEntries(
					Object.entries(jsonCopy(items))
						.filter(([key, newValue]) => !sameJson(stored[key], newValue))
						.map(([key, newValue]) => [
							key,
							{ oldValue: stored[key], newValue },
						]),
				),
			),
		remove: async (keys: string | string[]) =>
			change(
				Object.fromEntries(
					pick([keys].flat()).map(([key, oldValue]) => [key, { oldValue }]),
				),
			),
		onChanged: onChangedOf(),
	};

	/** The storage for a window's new document: the listeners of its previous one are gone. */
	const apiOf = (owner: Owner) => {
		for (const [listener, itsOwner] of [...listeners]) {
			if (itsOwner === owner) listeners.delete(listener);
		}
		return { ...api, onChanged: onChangedOf(owner) };
	};

	const reset = () => {
		stored = {};
	};

	const state = () => jsonCopy(stored);

	const restore = (saved: Record<string, unknown>) => {
		stored = jsonCopy(saved);
	};

	return { api, apiOf, reset, state, restore };
}

/**
 * The extension APIs the popup calls, on the sample bookmarks. The parent page
 * owns it, so what the visitor changed outlives the popup's document.
 */
export function createInMemoryBrowser(options: Options) {
	const bookmarks = createBookmarkTree(
		options.language,
		options.onBookmarksChange,
	);
	const storage = createStorageArea(options.onStorageChange);
	const tabs = createTabs({
		first: SAMPLE_TAB,
		bookmarks: bookmarks.api,
		newTabTitle: NEW_TAB_TITLES[options.language] ?? 'New Tab',
		searchTitle: SEARCH_TITLES[options.language] ?? 'Search',
		onChange: options.onTabsChange ?? (() => {}),
		closePopup: options.onClose,
	});
	// the only optional permission of the extension; granted so the visitor sees the feedback of a save
	let mayNotify = true;

	const browser = {
		runtime: {
			id: 'searchmark-demo',
			getURL: (path: string) => options.popupPath + path,
			sendMessage: async (message: { type?: string; message?: string }) => {
				if (message.type === 'NOTIFY' && mayNotify)
					options.onNotify(message.message ?? '');
			},
			openOptionsPage: tabs.openOptionsPage,
		},
		i18n: { getUILanguage: () => options.language },
		commands: { getAll: async () => [] },
		permissions: {
			contains: async () => mayNotify,
			request: async () => {
				mayNotify = true;
				return true;
			},
			remove: async () => {
				mayNotify = false;
				return true;
			},
		},
		tabs: tabs.api,
		bookmarks: bookmarks.api,
		storage: { local: storage.api },
	};

	/** Called by each new document of the extension before its own script runs. */
	const attach = (popup: Owner & { browser?: unknown; close: () => void }) => {
		popup.browser = { ...browser, storage: { local: storage.apiOf(popup) } };
		popup.close = options.onClose;
	};

	const reset = () => {
		bookmarks.reset();
		storage.reset();
		tabs.reset();
		mayNotify = true;
	};

	const snapshot = (): DemoState => ({
		bookmarks: bookmarks.state(),
		storage: storage.state(),
		mayNotify,
		tabs: tabs.state(),
	});

	const restore = (state: DemoState) => {
		bookmarks.restore(state.bookmarks);
		storage.restore(state.storage);
		mayNotify = state.mayNotify;
		tabs.restore(state.tabs);
	};

	return { browser, attach, reset, snapshot, restore, tabs };
}

// PROTOTYPE (plan step 3d): how far the fake browser goes. Decided: a bookmarks bar, the badge,
// new tabs (opened bookmarks, the settings page), a click in the window closes the popup.
// Throwaway, rebuilt in step 4.
import { SAMPLE_TAB } from '../../../screenshots/sample-bookmarks.mjs';
import { need } from './fakeBrowser';
import { type createInMemoryBrowser, TOOLBAR_ID } from './inMemoryBrowser';

type Demo = ReturnType<typeof createInMemoryBrowser>;
type Bookmark = {
	id: string;
	title: string;
	url?: string;
	children?: Bookmark[];
};
type Tab = { title: string; url: string };
type IsNew = (node: Bookmark) => boolean;
type Parts = {
	root: HTMLElement;
	frame: HTMLIFrameElement;
	icon: HTMLElement;
	demo: Demo;
	close: () => void;
};

const SETTINGS_TAB: Tab = {
	title: 'SearchMark Settings',
	url: 'chrome-extension://searchmark/settings.html',
};
const FOLDER_ICON =
	'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>';

const element = (tag: string, className = '', text = '') => {
	const created = document.createElement(tag);
	created.className = className;
	created.textContent = text;
	return created;
};

const sameUrl = (a: string, b: string) =>
	a.replace(/\/$/, '') === b.replace(/\/$/, '');

function* walk(node: Bookmark): Generator<Bookmark> {
	yield node;
	for (const child of node.children ?? []) yield* walk(child);
}

const folderList = (nodes: Bookmark[], isNew: IsNew) => {
	const list = element('ul');
	for (const node of nodes) {
		const item = element('li');
		const name = element('span', node.children ? 'folder-name' : '');
		name.textContent = node.title || node.url || '';
		name.classList.toggle('is-new', isNew(node));
		item.append(name);
		if (node.children?.length) item.append(folderList(node.children, isNew));
		list.append(item);
	}
	return list;
};

const barItem = (node: Bookmark, isNew: IsNew) => {
	if (!node.children) {
		const bookmark = element('span', 'bookmark', node.title || node.url);
		bookmark.classList.toggle('is-new', isNew(node));
		return bookmark;
	}
	const folder = element('details');
	folder.setAttribute('name', 'bookmarks-bar');
	const summary = element('summary');
	summary.innerHTML = FOLDER_ICON;
	summary.append(node.title);
	folder.append(summary, folderList(node.children, isNew));
	return folder;
};

export function startPrototypeScope({ root, frame, icon, demo, close }: Parts) {
	const { bookmarks, tabs: tabsApi, runtime } = demo.browser;
	const browserWindow = need(root, '.window');
	const strip = need(root, '.tab-strip');
	const firstTab = need(root, '.tab');
	const address = need(root, '.address');
	const skeleton = need(root, '.sample-page');
	const bar = element('div', 'bookmarks-bar');
	const badge = element('span', 'badge', '✓');
	const tabPage = element('div', 'tab-page');

	let tabs: Tab[] = [SAMPLE_TAB];
	let active = 0;
	let seeded = new Set<string>();

	const everyBookmark = async (): Promise<Bookmark[]> =>
		(await bookmarks.getTree()).flatMap((node) => [...walk(node)]);
	const currentTab = () => tabs[active] ?? SAMPLE_TAB;

	const rememberSeed = async () => {
		seeded = new Set((await everyBookmark()).map((node) => node.id));
	};

	const renderBookmarks = async () => {
		const all = await everyBookmark();
		const isNew: IsNew = (node) => !seeded.has(node.id);
		const toolbar = all.find((node) => node.id === TOOLBAR_ID);
		bar.replaceChildren(
			...(toolbar?.children ?? []).map((node) => barItem(node, isNew)),
		);
		badge.hidden = !all.some(
			(node) => node.url && sameUrl(node.url, currentTab().url),
		);
	};

	const pageOf = (tab: Tab) => {
		if (tab === SETTINGS_TAB) {
			const settings = document.createElement('iframe');
			settings.src = '/demo/settings.html';
			settings.title = tab.title;
			return settings;
		}
		const page = skeleton.cloneNode(true) as HTMLElement;
		need(page, 'b').textContent = tab.title;
		return page;
	};

	const activate = (index: number) => {
		if (index === active) return;
		active = index;
		close();
		renderTabs();
	};

	const closeTab = (index: number) => {
		tabs.splice(index, 1);
		if (active >= index) active -= 1;
		renderTabs();
	};

	const tabElement = (tab: Tab, index: number) => {
		const tabElement = firstTab.cloneNode() as HTMLElement;
		tabElement.dataset.active = String(index === active);
		tabElement.append(element('span', 'tab-title', tab.title));
		tabElement.addEventListener('click', () => activate(index));
		if (index === 0) return tabElement;
		const closeButton = element('button', '', '×');
		closeButton.setAttribute('aria-label', 'Close');
		closeButton.addEventListener('click', (event) => {
			event.stopPropagation();
			closeTab(index);
		});
		tabElement.append(closeButton);
		return tabElement;
	};

	function renderTabs() {
		strip.replaceChildren(...tabs.map(tabElement));
		address.textContent = currentTab().url;
		tabPage.hidden = active === 0;
		tabPage.replaceChildren(...(active === 0 ? [] : [pageOf(currentTab())]));
		void renderBookmarks();
	}

	const openTab = (tab: Tab, activeToo: boolean) => {
		tabs.push(tab);
		if (activeToo) {
			active = tabs.length - 1;
			close();
		}
		renderTabs();
	};

	const titleOf = async (url: string) =>
		(await bookmarks.search({ url }))[0]?.title || new URL(url).hostname;

	const closeBarFolders = (event: MouseEvent) => {
		for (const folder of bar.querySelectorAll('details[open]')) {
			if (!folder.contains(event.target as Node))
				folder.removeAttribute('open');
		}
	};

	const closeOnOutsideClick = (event: MouseEvent) => {
		const target = event.target as Element;
		if (!browserWindow.contains(target) || frame.hidden) return;
		if (target.closest('.extension, .reset, .prototype-bar')) return;
		const box = frame.getBoundingClientRect();
		const onPopup =
			event.clientX >= box.left &&
			event.clientX <= box.right &&
			event.clientY >= box.top &&
			event.clientY <= box.bottom;
		if (!onPopup) close();
	};

	const afterChange = <T extends object>(api: T, names: (keyof T)[]) => {
		for (const name of names) {
			const original = api[name] as (...args: unknown[]) => Promise<unknown>;
			api[name] = (async (...args: unknown[]) => {
				const result = await original(...args);
				void renderBookmarks();
				return result;
			}) as T[keyof T];
		}
	};

	afterChange(bookmarks, ['create', 'remove', 'removeTree']);
	Object.assign(tabsApi, {
		create: async ({
			url,
			active = true,
		}: {
			url: string;
			active?: boolean;
		}) => {
			openTab({ url, title: await titleOf(url) }, active);
			return {};
		},
		query: async () => [{ id: 1, index: 0, active: true, ...currentTab() }],
	});
	Object.assign(runtime, {
		openOptionsPage: async () =>
			tabs.includes(SETTINGS_TAB)
				? activate(tabs.indexOf(SETTINGS_TAB))
				: openTab(SETTINGS_TAB, true),
	});
	// the settings page asks for the notifications permission
	Object.assign(demo.browser, {
		permissions: {
			contains: async () => false,
			request: async () => true,
			remove: async () => true,
		},
	});

	const { reset } = demo;
	demo.reset = () => {
		reset();
		tabs = [SAMPLE_TAB];
		active = 0;
		void rememberSeed().then(renderTabs);
	};

	need(root, '.toolbar').after(bar);
	icon.append(badge);
	frame.before(tabPage);
	document.addEventListener('click', closeOnOutsideClick);
	document.addEventListener('click', closeBarFolders);
	void rememberSeed().then(renderTabs);
}

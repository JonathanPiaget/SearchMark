import { describe, expect, it, vi } from 'vitest';
import {
	BOOKMARKED_TAB,
	SAMPLE_TAB,
} from '../../../../screenshots/sample-bookmarks.mjs';
import { createInMemoryBrowser, TOOLBAR_ID } from '../inMemoryBrowser';

const setup = (language = 'fr') => {
	const onNotify = vi.fn();
	const onClose = vi.fn();
	const demo = createInMemoryBrowser({
		language,
		popupPath: '/demo',
		onNotify,
		onClose,
	});
	return { ...demo, onNotify, onClose };
};

type PopupWindow = {
	browser: ReturnType<typeof setup>['browser'];
	close: () => void;
	closed?: boolean;
};

const openPopup = (
	demo: Pick<ReturnType<typeof setup>, 'attach'>,
	popup = { close: () => {} } as PopupWindow,
) => {
	demo.attach(popup);
	return popup;
};

const folderNamed = async (
	{ bookmarks }: ReturnType<typeof setup>['browser'],
	title: string,
) => {
	const [folder] = await bookmarks.search({ title });
	if (!folder) throw new Error(`No sample folder "${title}"`);
	return folder;
};

describe('bookmarks', () => {
	it('seeds the sample folders under the toolbar, as the popup expects', async () => {
		const { browser } = setup('en');
		const [tree] = await browser.bookmarks.getTree();
		const toolbar = tree?.children?.[0];
		expect(toolbar?.id).toBe('toolbar_____');
		expect(toolbar?.children?.map((node) => node.title)).toEqual([
			'Work',
			'Learning',
			'Reading',
			'Recipes',
		]);
	});

	it('keeps the surprise folders out of the bar', async () => {
		const { browser } = setup('en');
		const [secret] = await browser.bookmarks.search({ title: 'Secret' });
		expect(secret?.parentId).toBe('2');
	});

	it('names the sample folders in the page language', async () => {
		const { browser } = setup('fr');
		const [tree] = await browser.bookmarks.getTree();
		expect(tree?.children?.[0]?.children?.map((node) => node.title)).toEqual([
			'Travail',
			'Apprentissage',
			'Lecture',
			'Recettes',
		]);
	});

	it('creates a bookmark that search then finds by its url', async () => {
		const { browser } = setup('en');
		const work = await folderNamed(browser, 'Work');
		const created = await browser.bookmarks.create({
			parentId: work.id,
			...SAMPLE_TAB,
		});

		expect(await browser.bookmarks.search({ url: SAMPLE_TAB.url })).toEqual([
			created,
		]);
		const children = await browser.bookmarks.getChildren(work.id);
		expect(children.at(-1)).toEqual(created);
	});

	it('finds a sample bookmark by url and a folder by exact title', async () => {
		const { browser } = setup('en');
		const [bookmark] = await browser.bookmarks.search({
			url: BOOKMARKED_TAB.url,
		});
		expect(bookmark?.title).toBe('Hacker News');
		expect(await browser.bookmarks.search({ title: 'Wor' })).toEqual([]);
	});

	it('keeps urls in canonical form, as Chrome does', async () => {
		const { browser } = setup('en');
		const [github] = await browser.bookmarks.search({
			url: 'https://github.com/',
		});
		expect(github?.url).toBe('https://github.com/');
	});

	it('returns copies, so a caller cannot change the tree', async () => {
		const { browser } = setup('en');
		const [tree] = await browser.bookmarks.getTree();
		tree?.children?.splice(0);
		const [again] = await browser.bookmarks.getTree();
		expect(again?.children).toHaveLength(2);
	});

	it('removes a bookmark', async () => {
		const { browser } = setup('en');
		const [bookmark] = await browser.bookmarks.search({
			url: BOOKMARKED_TAB.url,
		});
		await browser.bookmarks.remove(bookmark?.id ?? '');
		expect(await browser.bookmarks.search({ url: BOOKMARKED_TAB.url })).toEqual(
			[],
		);
	});

	it('refuses to remove a folder that still has children', async () => {
		const { browser } = setup('en');
		const work = await folderNamed(browser, 'Work');
		await expect(browser.bookmarks.remove(work.id)).rejects.toThrow(
			'non-empty',
		);
	});

	it('removes a folder with everything under it', async () => {
		const { browser } = setup('en');
		const work = await folderNamed(browser, 'Work');
		await browser.bookmarks.removeTree(work.id);

		await expect(browser.bookmarks.get(work.id)).rejects.toThrow();
		expect(await browser.bookmarks.search({ title: 'Design Systems' })).toEqual(
			[],
		);
		expect(await browser.bookmarks.search({ title: 'Reading' })).toHaveLength(
			1,
		);
	});
});

describe('storage', () => {
	it('tells listeners what changed on set and remove', async () => {
		const { browser } = setup();
		const listener = vi.fn();
		browser.storage.local.onChanged.addListener(listener);

		await browser.storage.local.set({ theme: 'dark' });
		expect(await browser.storage.local.get('theme')).toEqual({ theme: 'dark' });
		expect(listener).toHaveBeenLastCalledWith({
			theme: { oldValue: undefined, newValue: 'dark' },
		});

		await browser.storage.local.remove('theme');
		expect(await browser.storage.local.get()).toEqual({});
		expect(listener).toHaveBeenLastCalledWith({ theme: { oldValue: 'dark' } });
	});

	it('tells no one about a write that changes nothing', async () => {
		const { browser } = setup();
		await browser.storage.local.set({ theme: 'dark' });
		const listener = vi.fn();
		browser.storage.local.onChanged.addListener(listener);

		await browser.storage.local.set({ theme: 'dark' });
		await browser.storage.local.remove('missing');

		expect(listener).not.toHaveBeenCalled();
	});
});

describe('the popup opened again', () => {
	it('still has the save and the settings of the first popup', async () => {
		const demo = setup();
		const first = openPopup(demo);
		const staleListener = vi.fn();
		first.browser.storage.local.onChanged.addListener(staleListener);
		await first.browser.bookmarks.create({
			parentId: TOOLBAR_ID,
			...SAMPLE_TAB,
		});
		await first.browser.storage.local.set({ theme: 'dark' });
		first.close();
		expect(demo.onClose).toHaveBeenCalledOnce();

		const second = openPopup(demo, first);
		expect(
			await second.browser.bookmarks.search({ url: SAMPLE_TAB.url }),
		).toHaveLength(1);
		expect(await second.browser.storage.local.get('theme')).toEqual({
			theme: 'dark',
		});

		staleListener.mockClear();
		await second.browser.storage.local.set({ theme: 'light' });
		expect(staleListener).not.toHaveBeenCalled();
	});
});

describe('two documents open at once, as the popup and the settings tab', () => {
	it('keeps the listeners of one when the other loads a new document', async () => {
		const demo = setup();
		const settings = openPopup(demo);
		const listener = vi.fn();
		settings.browser.storage.local.onChanged.addListener(listener);

		const popup = openPopup(demo);
		await popup.browser.storage.local.set({ theme: 'dark' });

		expect(listener).toHaveBeenCalledOnce();
	});

	it('stops telling a window that has left the page', async () => {
		const demo = setup();
		const settings = openPopup(demo);
		const listener = vi.fn();
		settings.browser.storage.local.onChanged.addListener(listener);

		settings.closed = true;
		await demo.browser.storage.local.set({ theme: 'dark' });

		expect(listener).not.toHaveBeenCalled();
	});
});

describe('root folders', () => {
	it('are named as Chrome names them in the page language, also after a reset', async () => {
		const { browser, reset } = setup();
		const rootTitles = async () =>
			(await browser.bookmarks.getChildren('0')).map(({ title }) => title);

		expect(await rootTitles()).toEqual(['Barre de favoris', 'Autres favoris']);
		reset();
		expect(await rootTitles()).toEqual(['Barre de favoris', 'Autres favoris']);
	});
});

describe('the state carried to the page in another language', () => {
	const leftOnEnglishPage = async () => {
		const english = setup('en');
		const { browser, tabs } = english;
		const saved = await browser.bookmarks.create({
			parentId: (await folderNamed(browser, 'Work')).id,
			...BOOKMARKED_TAB,
		});
		await browser.storage.local.set({ searchmark_language: 'fr' });
		await browser.permissions.remove();
		await tabs.navigate(BOOKMARKED_TAB.url);
		tabs.openNewTab();
		await browser.runtime.openOptionsPage();
		tabs.activate(0);
		// the page keeps it in sessionStorage, as text
		const state = JSON.parse(JSON.stringify(english.snapshot()));
		return { english, saved, state };
	};

	it('brings back the bookmarks, the storage, the permission and the tabs', async () => {
		const { english, saved, state } = await leftOnEnglishPage();
		const french = setup('fr');

		french.restore(state);

		const [found] = await french.browser.bookmarks.search({
			url: BOOKMARKED_TAB.url,
		});
		expect(found?.id).toBe(saved.id);
		expect(await french.browser.storage.local.get()).toEqual(
			await english.browser.storage.local.get(),
		);
		expect(await french.browser.permissions.contains()).toBe(false);
		expect(french.tabs.list()).toEqual([
			BOOKMARKED_TAB,
			{ title: 'Nouvel onglet', url: 'chrome://newtab/' },
			expect.objectContaining({ settings: true }),
		]);
		expect(french.tabs.activeIndex()).toBe(0);
		french.tabs.back();
		expect(french.tabs.current()).toEqual(SAMPLE_TAB);
	});

	it('names the root folders in the new page language', async () => {
		const { state } = await leftOnEnglishPage();
		const french = setup('fr');

		french.restore(state);

		const roots = await french.browser.bookmarks.getChildren('0');
		expect(roots.map(({ title }) => title)).toEqual([
			'Barre de favoris',
			'Autres favoris',
		]);
	});

	it('names the sample folders in the new page language', async () => {
		const { state } = await leftOnEnglishPage();
		const french = setup('fr');

		french.restore(state);

		expect(
			await french.browser.bookmarks.search({ title: 'Travail' }),
		).toHaveLength(1);
		expect(await french.browser.bookmarks.search({ title: 'Work' })).toEqual(
			[],
		);
	});

	it('names the sample bookmarks in the new page language', async () => {
		const { state } = await leftOnEnglishPage();
		const french = setup('fr');

		french.restore(state);

		expect(
			await french.browser.bookmarks.search({ title: 'Bravo, trouvé' }),
		).toHaveLength(1);
	});

	it('gives the next bookmark a new id', async () => {
		const { saved, state } = await leftOnEnglishPage();
		const french = setup('fr');
		french.restore(state);

		const next = await french.browser.bookmarks.create({
			parentId: TOOLBAR_ID,
			...SAMPLE_TAB,
		});

		expect(next.id).not.toBe(saved.id);
		expect(await french.browser.bookmarks.get(saved.id)).toHaveLength(1);
	});
});

describe('reset', () => {
	it('restores the sample bookmarks and empties the storage', async () => {
		const { browser, reset } = setup();
		const before = await browser.bookmarks.getTree();
		await browser.bookmarks.create({ parentId: TOOLBAR_ID, ...SAMPLE_TAB });
		await browser.bookmarks.removeTree(
			(await folderNamed(browser, 'Travail')).id,
		);
		await browser.storage.local.set({ theme: 'dark' });

		reset();

		expect(await browser.bookmarks.getTree()).toEqual(before);
		expect(await browser.storage.local.get()).toEqual({});
	});

	it('closes the tabs the popup opened', async () => {
		const { browser, tabs, reset } = setup();
		await browser.tabs.create({ url: BOOKMARKED_TAB.url });
		await browser.runtime.openOptionsPage();

		reset();

		expect(tabs.list()).toEqual([SAMPLE_TAB]);
	});
});

describe('what the popup hands to the page', () => {
	it('reports each change of the bookmarks, so the page draws its bar again', async () => {
		const onBookmarksChange = vi.fn();
		const { browser } = createInMemoryBrowser({
			language: 'en',
			popupPath: '/demo',
			onNotify: () => {},
			onClose: () => {},
			onBookmarksChange,
		});
		const created = await browser.bookmarks.create(SAMPLE_TAB);
		await browser.bookmarks.remove(created.id);
		await browser.bookmarks.removeTree((await folderNamed(browser, 'Work')).id);
		expect(onBookmarksChange).toHaveBeenCalledTimes(3);
	});

	it('passes a notification on and resolves the popup paths', async () => {
		const { browser, onNotify } = setup();
		await browser.runtime.sendMessage({ type: 'NOTIFY', message: 'Saved' });
		expect(onNotify).toHaveBeenCalledWith('Saved');
		expect(browser.runtime.getURL('/_locales/fr/messages.json')).toBe(
			'/demo/_locales/fr/messages.json',
		);
		expect(browser.i18n.getUILanguage()).toBe('fr');
	});

	it('notifies only while the notifications permission is granted, as it is at the start and after a reset', async () => {
		const { browser, reset, onNotify } = setup();
		const { permissions, runtime } = browser;
		expect(await permissions.contains()).toBe(true);

		await permissions.remove();
		await runtime.sendMessage({ type: 'NOTIFY', message: 'Saved' });
		expect(await permissions.contains()).toBe(false);
		expect(onNotify).not.toHaveBeenCalled();

		expect(await permissions.request()).toBe(true);
		await runtime.sendMessage({ type: 'NOTIFY', message: 'Saved' });
		expect(onNotify).toHaveBeenCalledWith('Saved');

		await permissions.remove();
		reset();
		expect(await permissions.contains()).toBe(true);
	});
});

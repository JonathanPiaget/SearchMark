import { describe, expect, it, vi } from 'vitest';
import {
	BOOKMARKED_TAB,
	SAMPLE_TAB,
} from '../../../../screenshots/sample-bookmarks.mjs';
import { createInMemoryBrowser } from '../inMemoryBrowser';
import { addressBarText, createTabs, SETTINGS_TAB, urlTyped } from '../tabs';

const setup = () => {
	const { browser } = createInMemoryBrowser({
		language: 'en',
		popupPath: '/demo',
		onNotify: () => {},
		onClose: () => {},
	});
	const closePopup = vi.fn();
	const onChange = vi.fn();
	const tabs = createTabs({
		first: SAMPLE_TAB,
		bookmarks: browser.bookmarks,
		newTabTitle: 'New Tab',
		searchTitle: 'Search',
		onChange,
		closePopup,
	});
	return { browser, tabs, closePopup, onChange };
};

const titles = (tabs: ReturnType<typeof setup>['tabs']) =>
	tabs.list().map((tab) => tab.title);

describe('tabs opened by the popup', () => {
	it('opens a tab in front and closes the popup by default', async () => {
		const { tabs, closePopup } = setup();
		await tabs.api.create({ url: BOOKMARKED_TAB.url });
		expect(tabs.current().url).toBe(BOOKMARKED_TAB.url);
		expect(closePopup).toHaveBeenCalledOnce();
	});

	it('keeps the popup open for a tab opened in the background', async () => {
		const { tabs, closePopup } = setup();
		await tabs.api.create({ url: BOOKMARKED_TAB.url, active: false });
		expect(tabs.list()).toHaveLength(2);
		expect(tabs.current()).toEqual(SAMPLE_TAB);
		expect(closePopup).not.toHaveBeenCalled();
	});

	it("titles a tab with its bookmark's title, else its host", async () => {
		const { tabs } = setup();
		await tabs.api.create({ url: BOOKMARKED_TAB.url });
		await tabs.api.create({ url: 'https://example.com/page' });
		expect(titles(tabs).slice(1)).toEqual(['Hacker News', 'example.com']);
	});

	it('tells the popup which tab is in front', async () => {
		const { tabs } = setup();
		await tabs.api.create({ url: BOOKMARKED_TAB.url });
		const [front] = await tabs.api.query();
		expect(front?.url).toBe(BOOKMARKED_TAB.url);
	});
});

describe('the settings tab', () => {
	it('opens once, and is brought back to the front', async () => {
		const { tabs } = setup();
		await tabs.openOptionsPage();
		tabs.activate(0);
		await tabs.openOptionsPage();
		expect(titles(tabs)).toEqual([SAMPLE_TAB.title, SETTINGS_TAB.title]);
		expect(tabs.activeIndex()).toBe(1);
	});
});

describe('switching and closing tabs', () => {
	it('closes the popup when another tab comes to the front', async () => {
		const { tabs, closePopup } = setup();
		await tabs.api.create({ url: BOOKMARKED_TAB.url, active: false });
		tabs.activate(1);
		expect(closePopup).toHaveBeenCalledOnce();
		tabs.activate(1);
		expect(closePopup).toHaveBeenCalledOnce();
	});

	it('never closes the first tab', () => {
		const { tabs } = setup();
		tabs.close(0);
		expect(tabs.list()).toEqual([SAMPLE_TAB]);
	});

	it('shows the tab before the active one once that one is closed', async () => {
		const { tabs } = setup();
		await tabs.api.create({ url: BOOKMARKED_TAB.url });
		await tabs.api.create({ url: 'https://example.com' });
		tabs.close(2);
		expect(tabs.current().url).toBe(BOOKMARKED_TAB.url);
	});

	it('keeps the same tab in front when an earlier one is closed', async () => {
		const { tabs } = setup();
		await tabs.api.create({ url: BOOKMARKED_TAB.url, active: false });
		await tabs.api.create({ url: 'https://example.com' });
		tabs.close(1);
		expect(tabs.current().url).toBe('https://example.com');
	});

	it('follows a link in the tab in front, and closes the popup', async () => {
		const { tabs, closePopup } = setup();
		await tabs.api.create({ url: 'https://example.com', active: false });
		await tabs.navigate(BOOKMARKED_TAB.url);
		expect(tabs.list()).toEqual([
			{ url: BOOKMARKED_TAB.url, title: BOOKMARKED_TAB.title },
			{ url: 'https://example.com', title: 'example.com' },
		]);
		expect(closePopup).toHaveBeenCalledOnce();
	});

	it('comes back to the sample tab alone on reset', async () => {
		const { tabs } = setup();
		await tabs.navigate(BOOKMARKED_TAB.url);
		await tabs.api.create({ url: BOOKMARKED_TAB.url });
		await tabs.openOptionsPage();
		tabs.reset();
		expect(tabs.list()).toEqual([SAMPLE_TAB]);
		expect(tabs.activeIndex()).toBe(0);
	});
});

describe('the badge', () => {
	it('shows once the tab in front is bookmarked', async () => {
		const { browser, tabs } = setup();
		expect(await tabs.isBookmarked()).toBe(false);
		await browser.bookmarks.create(SAMPLE_TAB);
		expect(await tabs.isBookmarked()).toBe(true);
	});

	it('reports the tab under the url its bookmark is kept with', async () => {
		const { browser, tabs } = setup();
		const saved = await browser.bookmarks.create(SAMPLE_TAB);
		const [tab] = await tabs.api.query();
		expect(tab?.url).toBe(saved.url);
	});

	it('follows the tab in front', async () => {
		const { tabs } = setup();
		await tabs.api.create({ url: BOOKMARKED_TAB.url });
		expect(await tabs.isBookmarked()).toBe(true);
		await tabs.openOptionsPage();
		expect(await tabs.isBookmarked()).toBe(false);
	});
});

describe('the back, forward and reload controls', () => {
	it('returns to the page a link left, then forward again', async () => {
		const { tabs } = setup();
		expect(tabs.canGoBack()).toBe(false);
		await tabs.navigate(BOOKMARKED_TAB.url);
		tabs.back();
		expect(tabs.current()).toBe(SAMPLE_TAB);
		expect(tabs.canGoForward()).toBe(true);
		tabs.forward();
		expect(tabs.current().url).toBe(BOOKMARKED_TAB.url);
		expect(tabs.canGoForward()).toBe(false);
	});

	it('drops the pages ahead once a link is followed', async () => {
		const { tabs } = setup();
		await tabs.navigate(BOOKMARKED_TAB.url);
		tabs.back();
		await tabs.navigate('https://example.com');
		expect(tabs.canGoForward()).toBe(false);
		tabs.back();
		expect(tabs.current()).toBe(SAMPLE_TAB);
	});

	it('keeps a history per tab', async () => {
		const { tabs } = setup();
		await tabs.navigate(BOOKMARKED_TAB.url);
		tabs.openNewTab();
		expect(tabs.canGoBack()).toBe(false);
		tabs.activate(0);
		expect(tabs.canGoBack()).toBe(true);
	});

	it('forgets the history on reset', async () => {
		const { tabs } = setup();
		await tabs.navigate(BOOKMARKED_TAB.url);
		tabs.reset();
		expect(tabs.canGoBack()).toBe(false);
	});

	it('redraws the same page on reload, and closes the popup', () => {
		const { tabs, closePopup, onChange } = setup();
		tabs.reload();
		expect(tabs.current()).toBe(SAMPLE_TAB);
		expect(closePopup).toHaveBeenCalledOnce();
		expect(onChange).toHaveBeenCalledOnce();
	});
});

describe('a new tab', () => {
	it("opens an empty tab in front, at Chrome's own address", async () => {
		const { tabs, closePopup } = setup();
		tabs.openNewTab();
		const [front] = await tabs.api.query();
		expect(front).toMatchObject({ title: 'New Tab', url: 'chrome://newtab/' });
		expect(closePopup).toHaveBeenCalledOnce();
	});
});

describe('the address bar', () => {
	it.each([
		['github.com', 'https://github.com/'],
		['  neal.fun/deep-sea  ', 'https://neal.fun/deep-sea'],
		['http://example.com', 'http://example.com/'],
		['localhost:4321', 'https://localhost:4321/'],
	])('opens the address "%s" names', (typed, url) => {
		expect(urlTyped(typed)).toBe(url);
	});

	it.each(['chats drôles', 'searchmark', '1.5'])(
		'searches for "%s", which names no address',
		(typed) => {
			const url = urlTyped(typed);
			expect(url).toMatch(/^https:\/\/search\.example\//);
			expect(addressBarText(url ?? '')).toBe(typed);
		},
	);

	it('opens nothing for an empty text', () => {
		expect(urlTyped('   ')).toBeUndefined();
	});

	it('shows the address of a page that is not a search', () => {
		expect(addressBarText(SAMPLE_TAB.url)).toBe(SAMPLE_TAB.url);
	});

	it('titles a search with its text, and goes back to the page before', async () => {
		const { tabs } = setup();
		await tabs.navigate(urlTyped('chats drôles') ?? '');
		expect(tabs.current().title).toBe('chats drôles - Search');
		tabs.back();
		expect(tabs.current()).toBe(SAMPLE_TAB);
	});
});

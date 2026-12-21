import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Browser } from 'wxt/browser';
import {
	findBookmarksByUrl,
	getBookmarkToolbarId,
	joinFolderPath,
} from '@/utils/bookmark';

type BookmarkTreeNode = Browser.bookmarks.BookmarkTreeNode;

interface BookmarksApi {
	getTree(): Promise<BookmarkTreeNode[]>;
	search(query: string | { url?: string }): Promise<BookmarkTreeNode[]>;
}

const bookmarks = browser.bookmarks as unknown as BookmarksApi;

function rootTree(children: Partial<BookmarkTreeNode>[]): BookmarkTreeNode[] {
	return [{ id: '0', title: '', children } as BookmarkTreeNode];
}

function stubUserAgent(userAgent: string): void {
	vi.stubGlobal('navigator', { userAgent });
}

afterEach(() => {
	vi.restoreAllMocks();
	vi.unstubAllGlobals();
});

describe('joinFolderPath', () => {
	it('joins a parent path with the title using the separator', () => {
		expect(joinFolderPath('Bar > Dev', 'Frontend')).toBe(
			'Bar > Dev > Frontend',
		);
	});

	it('returns the title alone when the parent path is empty', () => {
		expect(joinFolderPath('', 'Toolbar')).toBe('Toolbar');
	});
});

describe('findBookmarksByUrl', () => {
	it('returns an empty array without querying when the url is empty', async () => {
		const searchSpy = vi.spyOn(bookmarks, 'search');

		expect(await findBookmarksByUrl('')).toEqual([]);
		expect(searchSpy).not.toHaveBeenCalled();
	});

	it('keeps only exact url matches', async () => {
		vi.spyOn(bookmarks, 'search').mockResolvedValue([
			{ id: '1', title: 'Exact', url: 'https://a.com/' },
			{ id: '2', title: 'Partial', url: 'https://a.com/page' },
		] as BookmarkTreeNode[]);

		const matches = await findBookmarksByUrl('https://a.com/');

		expect(matches).toHaveLength(1);
		expect(matches[0]?.id).toBe('1');
	});

	const stubSavedUrls = (...saved: string[]) =>
		vi
			.spyOn(bookmarks, 'search')
			.mockImplementation(async (query) =>
				saved
					.filter((url) => url === (query as { url: string }).url)
					.map((url) => ({ id: url, url }) as BookmarkTreeNode),
			);

	const urlsFound = async (...urls: string[]) =>
		(await findBookmarksByUrl(...urls)).map((bookmark) => bookmark.url);

	it('gathers the matches of each url, once each', async () => {
		stubSavedUrls('https://a.com/', 'https://a.com/?utm_source=x');

		expect(
			await urlsFound(
				'https://a.com/',
				'https://a.com/?utm_source=x',
				'https://a.com/',
			),
		).toEqual(['https://a.com/', 'https://a.com/?utm_source=x']);
	});

	it.each([
		['a leading www.', 'https://www.a.com/trends'],
		['the scheme', 'http://a.com/trends'],
		['a trailing slash', 'https://a.com/trends/'],
		['all three at once', 'http://www.a.com/trends/'],
	])('finds a bookmark that differs by %s', async (_, saved) => {
		stubSavedUrls(saved);

		expect(await urlsFound('https://a.com/trends')).toEqual([saved]);
		stubSavedUrls('https://a.com/trends');
		expect(await urlsFound(saved)).toEqual(['https://a.com/trends']);
	});

	it('keeps the query significant, and the slash before it optional', async () => {
		stubSavedUrls(
			'https://www.a.com/trends/?id=1',
			'https://a.com/trends?id=2',
		);

		expect(await urlsFound('https://a.com/trends?id=1')).toEqual([
			'https://www.a.com/trends/?id=1',
		]);
	});

	it('searches a url that is not http(s) as it is', async () => {
		const searchSpy = stubSavedUrls('file:///tmp/a.html');

		expect(await urlsFound('file:///tmp/a.html')).toEqual([
			'file:///tmp/a.html',
		]);
		expect(searchSpy).toHaveBeenCalledTimes(1);
	});

	it('returns an empty array when the search throws', async () => {
		vi.spyOn(console, 'error').mockImplementation(() => {});
		vi.spyOn(bookmarks, 'search').mockRejectedValue(new Error('boom'));

		expect(await findBookmarksByUrl('https://a.com/')).toEqual([]);
	});
});

describe('getBookmarkToolbarId', () => {
	it('returns the first root child on Chrome', async () => {
		stubUserAgent('Mozilla/5.0 Chrome/120');
		vi.spyOn(bookmarks, 'getTree').mockResolvedValue(
			rootTree([{ id: 'chrome-toolbar' }, { id: 'other' }]),
		);

		expect(await getBookmarkToolbarId()).toBe('chrome-toolbar');
	});

	it('falls back to "1" on Chrome when there are no root children', async () => {
		stubUserAgent('Mozilla/5.0 Chrome/120');
		vi.spyOn(bookmarks, 'getTree').mockResolvedValue(rootTree([]));

		expect(await getBookmarkToolbarId()).toBe('1');
	});

	it('prefers the predefined toolbar id on Firefox wherever it sits', async () => {
		stubUserAgent('Mozilla/5.0 Firefox/120');
		vi.spyOn(bookmarks, 'getTree').mockResolvedValue(
			rootTree([{ id: 'toolbar_____' }, { id: 'menu' }]),
		);

		expect(await getBookmarkToolbarId()).toBe('toolbar_____');
	});

	it('falls back to the second root child on Firefox', async () => {
		stubUserAgent('Mozilla/5.0 Firefox/120');
		vi.spyOn(bookmarks, 'getTree').mockResolvedValue(
			rootTree([{ id: 'menu' }, { id: 'ff-toolbar' }]),
		);

		expect(await getBookmarkToolbarId()).toBe('ff-toolbar');
	});

	it('returns "1" when the bookmark tree cannot be read', async () => {
		stubUserAgent('Mozilla/5.0 Chrome/120');
		vi.spyOn(bookmarks, 'getTree').mockRejectedValue(new Error('denied'));

		expect(await getBookmarkToolbarId()).toBe('1');
	});
});

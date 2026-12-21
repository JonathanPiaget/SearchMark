import type { Browser } from 'wxt/browser';
import { logError } from '@/utils/logger';

type BookmarkTreeNode = Browser.bookmarks.BookmarkTreeNode;

export const joinFolderPath = (parentPath: string, title: string): string =>
	parentPath ? `${parentPath} > ${title}` : title;

const findBookmarksWithUrl = async (url: string) => {
	const matches = await browser.bookmarks.search({ url });
	return matches.filter((bookmark) => bookmark.url === url);
};

const equivalentUrls = (url: string): string[] => {
	const parsed = URL.parse(url);
	if (parsed?.protocol !== 'http:' && parsed?.protocol !== 'https:')
		return [url];

	const host = parsed.host.replace(/^www\./, '');
	const path = parsed.pathname.replace(/\/$/, '');
	const afterPath = parsed.search + parsed.hash;
	const origins = ['https', 'http'].flatMap((scheme) => [
		`${scheme}://${host}`,
		`${scheme}://www.${host}`,
	]);
	const variants = origins.flatMap((origin) => [
		`${origin}${path}${afterPath}`,
		`${origin}${path}/${afterPath}`,
	]);
	return [
		url,
		...variants.flatMap((variant) => URL.parse(variant)?.href ?? []),
	];
};

export const findBookmarksByUrl = async (...urls: string[]) => {
	try {
		const distinctUrls = [
			...new Set(urls.filter(Boolean).flatMap(equivalentUrls)),
		];
		return (await Promise.all(distinctUrls.map(findBookmarksWithUrl))).flat();
	} catch (error) {
		logError('Error searching bookmarks by URL', error);
		return [];
	}
};

export const findToolbarId = (tree: BookmarkTreeNode[]): string => {
	const roots = tree[0]?.children ?? [];
	const toolbar = navigator.userAgent.includes('Firefox')
		? (roots.find((node) => node.id === 'toolbar_____') ?? roots[1])
		: roots[0];
	return toolbar?.id ?? '1';
};

export const getBookmarkToolbarId = async (): Promise<string> => {
	try {
		return findToolbarId(await browser.bookmarks.getTree());
	} catch {
		return '1';
	}
};

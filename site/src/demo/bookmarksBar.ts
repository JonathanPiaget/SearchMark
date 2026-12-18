import { TOOLBAR_ID } from './inMemoryBrowser';

type Bookmark = {
	id: string;
	title: string;
	url?: string;
	children?: Bookmark[];
};

const FOLDER_ICON =
	'<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M20 20a2 2 0 0 0 2-2V8a2 2 0 0 0-2-2h-7.9a2 2 0 0 1-1.69-.9L9.6 3.9A2 2 0 0 0 7.93 3H4a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2Z"/></svg>';

export const element = (tag: string, className = '', text = '') => {
	const created = document.createElement(tag);
	created.className = className;
	created.textContent = text;
	return created;
};

type Open = (url: string, inNewTab: boolean) => void;

const bookmarkButton = (node: Bookmark, open: Open, className = '') => {
	const button = element('button', className, node.title || node.url);
	const follow = (inNewTab: boolean) => {
		button.closest('details')?.removeAttribute('open');
		if (node.url) open(node.url, inNewTab);
	};
	button.addEventListener('click', (event) =>
		follow(event.metaKey || event.ctrlKey),
	);
	button.addEventListener('auxclick', (event) => {
		if (event.button === 1) follow(true);
	});
	return button;
};

const folderList = (nodes: Bookmark[], open: Open) => {
	const list = element('ul');
	for (const node of nodes) {
		const item = element('li');
		if (!node.children) item.append(bookmarkButton(node, open));
		else {
			item.append(element('span', 'folder-name', node.title));
			if (node.children.length) item.append(folderList(node.children, open));
		}
		list.append(item);
	}
	return list;
};

const barItem = (node: Bookmark, open: Open) => {
	if (!node.children) return bookmarkButton(node, open, 'bookmark');
	const folder = element('details');
	folder.setAttribute('name', 'bookmarks-bar');
	const summary = element('summary');
	summary.innerHTML = FOLDER_ICON;
	summary.append(node.title);
	folder.append(summary, folderList(node.children, open));
	summary.addEventListener('mouseenter', () => {
		if (folder.parentElement?.querySelector(':scope > details[open]'))
			folder.setAttribute('open', '');
	});
	return folder;
};

const toolbarOf = (tree: Bookmark[]) =>
	tree
		.flatMap((root) => root.children ?? [])
		.find(({ id }) => id === TOOLBAR_ID);

/** The bar of a real browser: the toolbar folder's children, each folder opening as a menu. */
export function createBookmarksBar(
	bar: HTMLElement,
	getTree: () => Promise<Bookmark[]>,
	open: Open,
) {
	const closeFoldersOutside = (event: MouseEvent) => {
		for (const folder of bar.querySelectorAll('details[open]')) {
			if (!folder.contains(event.target as Node))
				folder.removeAttribute('open');
		}
	};
	document.addEventListener('click', closeFoldersOutside);

	return async () => {
		const toolbar = toolbarOf(await getTree());
		bar.replaceChildren(
			...(toolbar?.children ?? []).map((node) => barItem(node, open)),
		);
	};
}

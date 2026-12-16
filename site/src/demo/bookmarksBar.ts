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

const folderList = (nodes: Bookmark[]) => {
	const list = element('ul');
	for (const node of nodes) {
		const item = element('li');
		item.append(
			element(
				'span',
				node.children ? 'folder-name' : '',
				node.title || node.url,
			),
		);
		if (node.children?.length) item.append(folderList(node.children));
		list.append(item);
	}
	return list;
};

const barItem = (node: Bookmark) => {
	if (!node.children)
		return element('span', 'bookmark', node.title || node.url);
	const folder = element('details');
	folder.setAttribute('name', 'bookmarks-bar');
	const summary = element('summary');
	summary.innerHTML = FOLDER_ICON;
	summary.append(node.title);
	folder.append(summary, folderList(node.children));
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
		bar.replaceChildren(...(toolbar?.children ?? []).map(barItem));
	};
}

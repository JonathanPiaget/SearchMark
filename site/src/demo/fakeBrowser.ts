import { type Language, languageOf } from '../languages';
import { onPageThemeChange } from '../theme';
import { createBookmarksBar } from './bookmarksBar';
import { createInMemoryBrowser, type StorageChanges } from './inMemoryBrowser';
import {
	carryState,
	languageToFollow,
	speakingIn,
	takeCarriedState,
} from './popupLanguage';
import { followPopupTheme, showPageThemeInPopup } from './popupTheme';
import { createTabStrip } from './tabStrip';

const POPUP_PATH = '/demo';
const POPUP_URL = `${POPUP_PATH}/popup.html`;
// the popup's own width plus the gap the stylesheet leaves on each side
const POPUP_SPACE = 450 + 2 * 8;
const NOTIFICATION_MS = 4000;
// how far below the popup's top its folder field ends: the popup focuses it at load
const FOLDER_FIELD_BOTTOM = 185;

export const need = <T extends HTMLElement>(
	root: ParentNode,
	selector: string,
): T => {
	const element = root.querySelector<T>(selector);
	if (!element) throw new Error(`No ${selector} in the fake browser`);
	return element;
};

// the popup mirrors its theme and flags in localStorage for its first paint: they must not outlive the sample state
const forgetPopupCache = () => {
	for (const key of Object.keys(localStorage)) {
		if (key.startsWith('searchmark_')) localStorage.removeItem(key);
	}
};

const createNotification = (element: HTMLElement) => {
	let timer: number | undefined;
	const clear = () => {
		window.clearTimeout(timer);
		element.textContent = '';
	};
	const show = (message: string) => {
		clear();
		element.textContent = message;
		timer = window.setTimeout(clear, NOTIFICATION_MS);
	};
	return { show, clear };
};

export function startFakeBrowser(root: HTMLElement) {
	const frame = need<HTMLIFrameElement>(root, 'iframe');
	const icon = need<HTMLButtonElement>(root, '.extension');
	const browserWindow = need(root, '.window');
	const badge = need(root, '.badge');
	const viewport = need(root, '.viewport');
	const notification = createNotification(need(root, '.notification'));

	let popupHeight: ResizeObserver | undefined;

	// a new document each time, as a real popup; replace() keeps it out of the page's history
	const loadPopup = () => {
		popupHeight?.disconnect();
		frame.dataset.pending = '';
		frame.contentWindow?.location.replace(POPUP_URL);
	};

	const close = () => {
		const hadFocus = document.activeElement === frame;
		frame.hidden = true;
		icon.setAttribute('aria-expanded', 'false');
		if (hadFocus) icon.focus();
	};

	const open = () => {
		frame.hidden = false;
		icon.setAttribute('aria-expanded', 'true');
		loadPopup();
	};

	const closeOnEscape = (event: KeyboardEvent) => {
		if (event.key === 'Escape' && !event.defaultPrevented) close();
	};

	// a click in the popup's document never reaches the page, one on its border does
	const closeOnClickInWindow = (event: MouseEvent) => {
		const target = event.target as Element;
		if (frame.hidden || !browserWindow.contains(target)) return;
		if (target !== frame && !target.closest('.extension')) close();
	};

	const popupScale = () => Math.min(1, viewport.clientWidth / POPUP_SPACE);
	const fitPopup = () => {
		root.style.setProperty('--popup-scale', String(popupScale()));
	};
	// the browser scrolls the page to a focused field out of sight
	const folderFieldInSight = () =>
		frame.offsetParent !== null &&
		frame.getBoundingClientRect().top + FOLDER_FIELD_BOTTOM * popupScale() <=
			window.innerHeight;

	// a real popup is as tall as its document, and shows once it has one; the stylesheet caps it as the browser does
	const followPopupHeight = (popup: Window & typeof globalThis) => {
		if (popup !== frame.contentWindow) return;
		const page = popup.document.documentElement;
		popupHeight = new popup.ResizeObserver(() => {
			// the document has no height until the popup's app is mounted
			if (!page.offsetHeight) return;
			frame.style.height = `${page.offsetHeight}px`;
			delete frame.dataset.pending;
		});
		popupHeight.observe(page);
	};

	const demo = createInMemoryBrowser({
		language: document.documentElement.lang,
		popupPath: POPUP_PATH,
		onNotify: notification.show,
		onClose: close,
		onStorageChange: (changes) => {
			followPopupTheme(changes);
			followPopupLanguage(changes);
		},
		onBookmarksChange: () => void showBookmarks(),
		onTabsChange: () => {
			showTabs();
			void showBookmarks();
		},
	});
	const showTabs = createTabStrip(root, demo.tabs);
	const showBar = createBookmarksBar(
		need(root, '.bookmarks-bar'),
		demo.browser.bookmarks.getTree,
		(url, inNewTab) =>
			void (inNewTab
				? demo.tabs.api.create({ url, active: false })
				: demo.tabs.navigate(url)),
	);
	const showBookmarks = async () => {
		await showBar();
		badge.hidden = !(await demo.tabs.isBookmarked());
	};
	const showPageTheme = () => showPageThemeInPopup(demo.browser.storage.local);
	// the page's language is its address: the demo crosses the load to the same page in the chosen one
	const carryDemo = (language: Language) =>
		carryState({
			demo: speakingIn(demo.snapshot(), language),
			popupOpen: !frame.hidden,
		});
	const followPopupLanguage = (changes: StorageChanges) => {
		const language = languageToFollow(changes, document.documentElement.lang);
		if (!language) return;
		carryDemo(language);
		location.assign(
			need<HTMLAnchorElement>(document, `a[hreflang="${language}"]`).href,
		);
	};
	// a link opened in another tab leaves this page as it is: nothing to carry
	const carryOnLanguageLink = (event: MouseEvent) => {
		const link = (event.target as Element).closest<HTMLAnchorElement>(
			'a[hreflang]',
		);
		const plainClick =
			event.button === 0 &&
			!(event.metaKey || event.ctrlKey || event.shiftKey || event.altKey);
		if (link && plainClick) carryDemo(languageOf(link.hreflang));
	};
	// the popup document reaches it through `parent.searchmarkDemo`
	const attach = (popup: Window & typeof globalThis) => {
		followPopupHeight(popup);
		demo.attach(popup);
	};
	Object.assign(window, { searchmarkDemo: { attach } });

	const reset = () => {
		demo.reset();
		forgetPopupCache();
		showPageTheme();
		notification.clear();
		open();
	};

	icon.addEventListener('click', () => (frame.hidden ? open() : close()));
	document.addEventListener('click', closeOnClickInWindow);
	document.addEventListener('click', carryOnLanguageLink);
	need(root, '.reset').addEventListener('click', reset);
	frame.addEventListener('load', () =>
		frame.contentWindow?.addEventListener('keydown', closeOnEscape),
	);
	// the toolbar is as wide as the viewport, and its height does not follow the scale
	new ResizeObserver(fitPopup).observe(need(root, '.toolbar'));

	onPageThemeChange(showPageTheme);
	const carried = takeCarriedState();
	// the popup's cache matches a carried state, not the sample
	if (carried) demo.restore(carried.demo);
	else forgetPopupCache();
	showPageTheme();
	showTabs();
	void showBookmarks();
	if (carried?.popupOpen === false || !folderFieldInSight()) close();
	else loadPopup();
}

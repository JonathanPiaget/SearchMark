import { SAMPLE_TAB } from '../../../screenshots/sample-bookmarks.mjs';
import { element } from './bookmarksBar';
import { need } from './fakeBrowser';
import { surprisePage } from './surprise';
import {
	addressBarText,
	type createTabs,
	NEW_TAB_URL,
	type Tab,
	urlTyped,
} from './tabs';

type Tabs = ReturnType<typeof createTabs>;

const SETTINGS_URL = '/demo/settings.html';
const LOADING_MS = 300;

/** The address bar: Enter opens what was typed in the tab in front, Escape or leaving it brings the address back. */
function createAddressBar(input: HTMLInputElement, tabs: Tabs) {
	let shown = input.value;
	const show = (url: string) => {
		shown = url === NEW_TAB_URL ? '' : addressBarText(url);
		input.value = shown;
	};
	input.addEventListener('focus', () => input.select());
	input.addEventListener('blur', () => {
		input.value = shown;
	});
	input.addEventListener('keydown', (event) => {
		if (event.key === 'Escape') input.blur();
		if (event.key !== 'Enter') return;
		const url = urlTyped(input.value);
		input.blur();
		if (url) void tabs.navigate(url);
	});
	return show;
}

/** Draws the tabs, the address, the arrows and the page of the tab in front. */
export function createTabStrip(root: HTMLElement, tabs: Tabs) {
	const strip = need(root, '.tab-strip');
	const firstTab = need(root, '.tab');
	const address = need(root, '.address');
	const skeleton = need(root, '.sample-page');
	const tabPage = need(root, '.tab-page');
	const newTab = need(root, '.new-tab');
	const input = need<HTMLInputElement>(address, 'input');
	const showAddress = createAddressBar(input, tabs);
	const backButton = need(root, '.back');
	const forwardButton = need(root, '.forward');

	// Chrome puts the cursor in the address bar of a new tab
	newTab.addEventListener('click', () => {
		tabs.openNewTab();
		input.focus();
	});
	backButton.addEventListener('click', tabs.back);
	forwardButton.addEventListener('click', tabs.forward);
	let loading: number | undefined;
	// the page comes back the same: a real browser still shows it loads
	need(root, '.reload').addEventListener('click', () => {
		tabs.reload();
		window.clearTimeout(loading);
		root.dataset.loading = '';
		loading = window.setTimeout(() => delete root.dataset.loading, LOADING_MS);
	});

	const pageOf = (tab: Tab) => {
		if (tab.url === NEW_TAB_URL) return element('div');
		if (tab.settings) {
			const settings = document.createElement('iframe');
			settings.src = SETTINGS_URL;
			settings.title = tab.title;
			return settings;
		}
		const surprise = surprisePage(tab.url, document.documentElement.lang);
		if (surprise) return surprisePageOf(surprise);
		const page = skeleton.cloneNode(true) as HTMLElement;
		need(page, 'b').textContent = tab.title;
		return page;
	};

	const surprisePageOf = ({
		heading,
		text,
	}: {
		heading: string;
		text: string;
	}) => {
		const page = element('div', 'surprise');
		page.append(element('h2', '', heading), element('p', '', text));
		return page;
	};

	const closeButton = (index: number) => {
		const button = element('button', '', '×');
		button.setAttribute('aria-label', 'Close');
		button.addEventListener('click', (event) => {
			event.stopPropagation();
			tabs.close(index);
		});
		return button;
	};

	const tabElement = (tab: Tab, index: number) => {
		const shown = firstTab.cloneNode() as HTMLElement;
		shown.dataset.active = String(index === tabs.activeIndex());
		shown.dataset.site = String(!tab.settings);
		const title = element('button', 'tab-title', tab.title);
		if (index === tabs.activeIndex())
			title.setAttribute('aria-current', 'page');
		shown.append(title);
		shown.addEventListener('click', () => tabs.activate(index));
		if (index > 0) shown.append(closeButton(index));
		return shown;
	};

	return () => {
		const current = tabs.current();
		const onSample = current === SAMPLE_TAB;
		const hadFocus = strip.contains(document.activeElement);
		strip.replaceChildren(...tabs.list().map(tabElement), newTab);
		// the redraw drops the focused tab: a real browser keeps focus on the tab strip
		if (hadFocus) need(strip, '[aria-current]').focus();
		const blank = current.url === NEW_TAB_URL;
		showAddress(current.url);
		const search = addressBarText(current.url) !== current.url;
		address.dataset.site = String(!current.settings && !blank && !search);
		// aria-disabled keeps the focus on an arrow that has nowhere left to go
		backButton.ariaDisabled = String(!tabs.canGoBack());
		forwardButton.ariaDisabled = String(!tabs.canGoForward());
		tabPage.hidden = onSample;
		tabPage.replaceChildren(...(onSample ? [] : [pageOf(current)]));
	};
}

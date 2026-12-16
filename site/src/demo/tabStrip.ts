import { SAMPLE_TAB } from '../../../screenshots/sample-bookmarks.mjs';
import { element } from './bookmarksBar';
import { need } from './fakeBrowser';
import type { createTabs, Tab } from './tabs';

type Tabs = ReturnType<typeof createTabs>;

const SETTINGS_URL = '/demo/settings.html';

/** Draws the tabs, the address and the page of the tab in front. */
export function createTabStrip(root: HTMLElement, tabs: Tabs) {
	const strip = need(root, '.tab-strip');
	const firstTab = need(root, '.tab');
	const address = need(root, '.address');
	const skeleton = need(root, '.sample-page');
	const tabPage = need(root, '.tab-page');

	const pageOf = (tab: Tab) => {
		if (tab.settings) {
			const settings = document.createElement('iframe');
			settings.src = SETTINGS_URL;
			settings.title = tab.title;
			return settings;
		}
		const page = skeleton.cloneNode(true) as HTMLElement;
		need(page, 'b').textContent = tab.title;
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
		strip.replaceChildren(...tabs.list().map(tabElement));
		// the redraw drops the focused tab: a real browser keeps focus on the tab strip
		if (hadFocus) need(strip, '[aria-current]').focus();
		address.textContent = current.url;
		address.dataset.site = String(!current.settings);
		tabPage.hidden = onSample;
		tabPage.replaceChildren(...(onSample ? [] : [pageOf(current)]));
	};
}

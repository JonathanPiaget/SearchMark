import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const OUTPUT_DIR = resolve(
	dirname(fileURLToPath(import.meta.url)),
	'../site/src/popup-pictures',
);
const SITE = process.argv[2] ?? 'http://localhost:4321';
const NEW_FOLDER = { en: 'Gift ideas', fr: 'Idées cadeaux' };
const TRACKED_URL =
	'https://example.com/article?utm_source=newsletter&fbclid=abc123';
const BOOKMARKED_URL = 'https://news.ycombinator.com/';
const CROP_MARGIN = 12;

const folderSearch = (popup) => popup.locator('#folder-search');

async function searchFolders(popup, text) {
	await folderSearch(popup).pressSequentially(text);
	await popup.locator('.dropdown-item').first().waitFor();
}

async function visit(page, url) {
	const address = page.locator('.address input');
	await address.fill(url);
	await address.press('Enter');
	await page.locator('.fake-browser .extension').click();
	await page.frameLocator('#demo-popup').locator('.folder-selector').waitFor();
}

async function shrinkWindowToPopupWidth(page) {
	await page.addStyleTag({
		content:
			'.fake-browser { width: 450px } .fake-browser :is(.window, .tab-strip, .viewport) { border-radius: 0 } .fake-browser .window { border: 0 } .fake-browser .viewport { height: 18rem }',
	});
}

/** The demo sizes the popup's frame to its document one observer callback after it renders. */
const popupHeightSettled = (page) =>
	page.waitForFunction(() => {
		const frame = document.querySelector('#demo-popup');
		const height = frame.contentDocument?.documentElement.offsetHeight;
		return frame.hidden || frame.style.height === `${height}px`;
	});

const NO_FOCUS_STYLE = `
	.form-input:focus, .search-box:focus-within {
		border-color: var(--border-primary) !important;
		box-shadow: none !important;
		transition: none !important;
	}
	:focus-visible { outline: none !important; }
	* { caret-color: transparent !important; }
`;

/** A picture shows a result, not where the keyboard is: the fields keep the focus their dropdown needs, without its ring or caret. */
async function hideFocus(page, popup) {
	await page.addStyleTag({ content: NO_FOCUS_STYLE });
	await popup.locator('head').evaluate((head, css) => {
		const style = head.ownerDocument.createElement('style');
		style.textContent = css;
		head.append(style);
	}, NO_FOCUS_STYLE);
}

const wholePopup = (page) => page.locator('#demo-popup').screenshot();

/** The popup under its tabs, down to `until` when the rest shows nothing of the feature. */
const underTabs = (until) => async (page, popup) => {
	await page.locator('#demo-popup').scrollIntoViewIfNeeded();
	const frame = await page.locator('#demo-popup').boundingBox();
	const tabs = await popup.locator('.view-tabs').boundingBox();
	const last = until && (await popup.locator(until).boundingBox());
	const top = tabs.y + tabs.height;
	const bottom = Math.min(
		last ? last.y + last.height + CROP_MARGIN : Infinity,
		frame.y + frame.height - 2,
	);
	return page.screenshot({
		clip: {
			x: frame.x + 1,
			y: top,
			width: frame.width - 2,
			height: bottom - top,
		},
	});
};

const SCENES = [
	{
		name: undefined,
		setup: async (_page, popup) => {
			await searchFolders(popup, 'design');
			await popup.locator('.dropdown-item').nth(4).waitFor();
		},
		capture: wholePopup,
	},
	{
		name: 'save',
		setup: async (_page, popup) => {
			await searchFolders(popup, 'design');
			await folderSearch(popup).press('Enter');
			await popup.locator('.dropdown-container').waitFor({ state: 'hidden' });
		},
		capture: underTabs('.save-button'),
	},
	{
		name: 'folders',
		setup: (_page, popup) => searchFolders(popup, 'desgin'),
		capture: underTabs(),
	},
	{
		name: 'new-folder',
		setup: (_page, popup, language) =>
			folderSearch(popup).pressSequentially(NEW_FOLDER[language]),
		capture: underTabs('.dropdown-container'),
	},
	{
		name: 'search',
		setup: async (_page, popup) => {
			await popup.locator('.tab-button').nth(1).click();
			await popup
				.locator('.search-view input')
				.first()
				.pressSequentially('git');
			await popup.locator('.bookmark-items').waitFor();
		},
		capture: underTabs(),
	},
	{
		name: 'quick-save',
		setup: async (page, popup) => {
			await shrinkWindowToPopupWidth(page);
			await popup.locator('.see-later-button').click();
			await page.locator('.notification:not(:empty)').waitFor();
		},
		capture: (page) => page.locator('.fake-browser .window').screenshot(),
	},
	{
		name: 'clean-url',
		setup: (page) => visit(page, TRACKED_URL),
		capture: underTabs('.tracking-note'),
	},
	{
		name: 'already-saved',
		setup: (page) => visit(page, BOOKMARKED_URL),
		capture: underTabs('.existing-bookmarks'),
	},
];

async function openDemo(browser, language, theme) {
	const page = await browser.newPage({
		viewport: { width: 1280, height: 900 },
		deviceScaleFactor: 2,
		colorScheme: theme,
	});
	await page.goto(`${SITE}/${language === 'en' ? '' : `${language}/`}`);
	await page.evaluate(() =>
		document.querySelector('astro-dev-toolbar')?.remove(),
	);
	await page.locator('#demo-popup:not([data-pending])').waitFor();
	const popup = page.frameLocator('#demo-popup');
	// the folder list loads after the field shows: typing earlier is lost
	await popup.locator('.folder-selector').waitFor();
	return { page, popup };
}

// written at the end: the dev server reloads the captured page when a file of src/ changes
const pictures = {};
const browser = await chromium.launch();
for (const language of ['en', 'fr']) {
	for (const theme of ['light', 'dark']) {
		for (const { name, setup, capture } of SCENES) {
			const { page, popup } = await openDemo(browser, language, theme);
			await setup(page, popup, language);
			if (name) await hideFocus(page, popup);
			await popupHeightSettled(page);
			const file = [name, language, theme].filter(Boolean).join('-');
			pictures[`${file}.png`] = await capture(page, popup);
			await page.close();
		}
	}
}
await browser.close();
mkdirSync(OUTPUT_DIR, { recursive: true });
for (const [name, png] of Object.entries(pictures))
	writeFileSync(resolve(OUTPUT_DIR, name), png);

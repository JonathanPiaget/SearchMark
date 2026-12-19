import AxeBuilder from '@axe-core/playwright';
import type { BrowserContext, Page, Worker } from '@playwright/test';
import { expect, test } from '../fixtures';
import { openPopup, openSettings, seedBookmarks, setStorage } from '../helpers';

const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];
const THEMES = ['light', 'dark'] as const;

interface Extension {
	context: BrowserContext;
	serviceWorker: Worker;
	extensionId: string;
}

const seedWork = (serviceWorker: Worker) =>
	seedBookmarks(serviceWorker, [
		{
			folder: 'Work',
			items: [{ title: 'Work Doc', url: 'https://example.com/work' }],
		},
	]);

const openSearchWithResults = async (extension: Extension) => {
	await seedWork(extension.serviceWorker);
	const popup = await openPopup(extension.context, extension.extensionId);
	await popup.locator('.view-tabs .tab-button').nth(1).click();
	await popup.locator('.search-view .search-input').fill('Work');
	await expect(
		popup.locator('.search-view .bookmark-item').first(),
	).toBeVisible();
	return popup;
};

const STATES: Record<string, (extension: Extension) => Promise<Page>> = {
	'save view empty': ({ context, extensionId }) =>
		openPopup(context, extensionId),
	'folder dropdown open': async ({ context, serviceWorker, extensionId }) => {
		await seedWork(serviceWorker);
		const popup = await openPopup(context, extensionId);
		await popup.locator('#folder-search').fill('Work');
		await expect(popup.locator('.dropdown-container')).toBeVisible();
		return popup;
	},
	'folder row expanded': async ({ context, serviceWorker, extensionId }) => {
		const ids = await seedWork(serviceWorker);
		await serviceWorker.evaluate(
			(parentId) => chrome.bookmarks.create({ parentId, title: 'Sub' }),
			ids.Work,
		);
		const popup = await openPopup(context, extensionId);
		await popup.locator('#folder-search').fill('Work');
		await popup.locator('#folder-search').press('Shift+Space');
		await expect(popup.locator('.child-folder')).toBeVisible();
		return popup;
	},
	'search view with results': openSearchWithResults,
	'confirm dialog open': async (extension) => {
		const popup = await openSearchWithResults(extension);
		await popup
			.locator('.search-view .folder-item', { hasText: 'Work' })
			.locator('.delete-button')
			.click();
		await expect(popup.locator('.dialog-message')).toBeVisible();
		return popup;
	},
	'shortcuts help open': async ({ context, extensionId }) => {
		const popup = await openPopup(context, extensionId);
		await popup.locator('.shortcuts-button').click();
		await expect(popup.getByRole('dialog')).toBeVisible();
		return popup;
	},
	'settings page': ({ context, extensionId }) =>
		openSettings(context, extensionId),
};

const finiteAnimationsEnd = (page: Page) =>
	page.evaluate(() =>
		Promise.allSettled(
			document
				.getAnimations()
				.filter(
					(animation) =>
						animation.effect?.getComputedTiming().endTime !== Infinity,
				)
				.map((animation) => animation.finished),
		),
	);

type Theme = (typeof THEMES)[number];

interface KnownFailure {
	removedBy: string;
	themes?: Theme[];
}

const BOOKMARK_PATH_CONTRAST = {
	'color-contrast': { removedBy: 'step 6' },
};

const FOLDER_DROPDOWN_FAILURES = {
	'color-contrast': { removedBy: 'step 6' },
	'target-size': { removedBy: 'step 9' },
};

const KNOWN_FAILURES: Record<string, Record<string, KnownFailure>> = {
	'folder dropdown open': FOLDER_DROPDOWN_FAILURES,
	'folder row expanded': FOLDER_DROPDOWN_FAILURES,
	'search view with results': BOOKMARK_PATH_CONTRAST,
	'confirm dialog open': BOOKMARK_PATH_CONTRAST,
	'settings page': {
		'color-contrast': { removedBy: 'step 6', themes: ['dark'] },
	},
};

const knownFailures = (state: string, theme: Theme) =>
	Object.entries(KNOWN_FAILURES[state] ?? {})
		.filter(([, failure]) => failure.themes?.includes(theme) ?? true)
		.map(([rule]) => rule);

for (const [state, open] of Object.entries(STATES)) {
	for (const theme of THEMES) {
		test(`${state} passes wcag aa in ${theme}`, async ({
			context,
			serviceWorker,
			extensionId,
		}) => {
			await setStorage(serviceWorker, 'searchmark_theme', theme);
			const page = await open({ context, serviceWorker, extensionId });
			await expect(page.locator('html')).toHaveAttribute('data-theme', theme);
			await finiteAnimationsEnd(page);

			const { violations } = await new AxeBuilder({ page })
				.withTags(WCAG_AA_TAGS)
				.analyze();

			expect(violations.map((violation) => violation.id).sort()).toEqual(
				knownFailures(state, theme).sort(),
			);
		});
	}
}

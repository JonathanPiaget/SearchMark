import type { BrowserContext, Page, Worker } from '@playwright/test';
import { expect, test } from '../fixtures';
import {
	addChildFolder,
	openPopup,
	openSettings,
	seedBookmarks,
	setStorage,
	wcagAaViolations,
} from '../helpers';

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
		await addChildFolder(serviceWorker, ids.Work, 'Sub');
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
	'settings page with the folder dropdown open': async ({
		context,
		serviceWorker,
		extensionId,
	}) => {
		await seedWork(serviceWorker);
		const settings = await openSettings(context, extensionId);
		await settings.locator('#folder-search').fill('Work');
		await expect(settings.locator('.dropdown-container')).toBeVisible();
		return settings;
	},
	'settings page with a wrong signup code': async ({
		context,
		extensionId,
	}) => {
		const settings = await openSettings(context, extensionId);
		const cors = { 'access-control-allow-origin': '*' };
		await settings.route('**/auth/signup', (route) =>
			route.fulfill({ status: 202, headers: cors }),
		);
		await settings.route('**/account/key', (route) =>
			route.fulfill({ status: 400, headers: cors, json: {} }),
		);
		await settings.locator('#signup-email').fill('a@b.ch');
		await settings.locator('.signup-button').click();
		await settings.locator('#signup-code').fill('123456');
		await expect(settings.getByRole('alert')).toBeVisible();
		return settings;
	},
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

			expect(await wcagAaViolations(page)).toEqual([]);
		});
	}
}

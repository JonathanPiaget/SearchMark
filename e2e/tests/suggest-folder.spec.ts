import type { BrowserContext, Worker } from '@playwright/test';
import { expect, test } from '../fixtures';
import {
	getToolbarTitle,
	listBookmarks,
	openPopup,
	seedBookmarks,
	setStorage,
	wcagAaViolations,
} from '../helpers';

const TAB = { url: 'https://docs.python.org/3/', title: 'Python docs' };
const CORS = { 'access-control-allow-origin': '*' };
const THEMES = ['light', 'dark'];

async function answerAccount(context: BrowserContext, balance: number) {
	const calls: string[] = [];
	await context.route('**/account', async (route) => {
		const request = route.request();
		if (request.method() === 'OPTIONS') {
			await route.fulfill({
				status: 204,
				headers: { ...CORS, 'access-control-allow-headers': 'authorization' },
			});
			return;
		}
		calls.push(request.url());
		await route.fulfill({
			headers: CORS,
			json: { email: 'a@b.ch', balance },
		});
	});
	return calls;
}

async function answerRecommend(
	context: BrowserContext,
	status: number,
	body: object,
) {
	await answerAccount(context, 24);
	const payloads: { url: string; folders: { name: string }[] }[] = [];
	await context.route('**/recommend', async (route) => {
		const request = route.request();
		if (request.method() === 'OPTIONS') {
			await route.fulfill({
				status: 204,
				headers: {
					...CORS,
					'access-control-allow-headers': 'authorization, content-type',
				},
			});
			return;
		}
		payloads.push(request.postDataJSON());
		await route.fulfill({ status, headers: CORS, json: body });
	});
	return payloads;
}

async function turnSuggestionsOn(serviceWorker: Worker) {
	await serviceWorker.evaluate(() =>
		chrome.storage.sync.set({ searchmark_apiKey: 'key' }),
	);
	await setStorage(serviceWorker, 'searchmark_aiRecommendation', true);
}

test('without the setting, the popup has no suggest button', async ({
	context,
	extensionId,
}) => {
	const popup = await openPopup(context, extensionId, { tab: TAB });

	await expect(popup.getByRole('button', { name: 'Suggest' })).toHaveCount(0);
});

test('a suggestion is asked on a click only, fills the folder and Enter then saves there', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	const ids = await seedBookmarks(serviceWorker, [
		{ folder: 'Dev' },
		{ folder: 'Recipes' },
	]);
	const toolbar = await getToolbarTitle(serviceWorker);
	const payloads = await answerRecommend(context, 200, {
		recommended_folder: `${toolbar}/Dev`,
		recommended_folder_id: ids.Dev,
		reasoning: 'It is a programming reference.',
	});
	const accountCalls = await answerAccount(context, 24);
	await turnSuggestionsOn(serviceWorker);
	await setStorage(serviceWorker, 'searchmark_balance', 25);
	const popup = await openPopup(context, extensionId, { tab: TAB });
	const suggest = popup.getByRole('button', { name: 'Suggest' });

	await expect(suggest).toHaveAccessibleDescription('25 suggestions left');
	expect(payloads).toEqual([]);
	expect(accountCalls).toEqual([]);

	await suggest.click();

	await expect(suggest).toHaveAccessibleDescription('24 suggestions left');
	await expect(popup.locator('#folder-search')).toHaveValue('Dev');
	await expect(popup.locator('.suggestion-note')).toContainText(
		`Suggested by AI: ${toolbar} > Dev`,
	);
	await expect(popup.locator('.suggestion-note')).toContainText(
		'It is a programming reference.',
	);
	await expect(popup.locator('.save-button')).toBeFocused();
	expect(payloads.map((payload) => payload.url)).toEqual([TAB.url]);
	expect(payloads[0]?.folders.map((folder) => folder.name)).toContain(toolbar);

	// Enter saves and closes the popup, which can end the page before press resolves.
	await popup.keyboard.press('Enter').catch((error) => {
		if (!popup.isClosed()) throw error;
	});

	await expect
		.poll(async () =>
			(await listBookmarks(serviceWorker, ids.Dev ?? '')).map(
				(bookmark) => bookmark.url,
			),
		)
		.toContain(TAB.url);
	expect(payloads).toHaveLength(1);
});

test('choosing another folder drops the suggestion note', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	const ids = await seedBookmarks(serviceWorker, [
		{ folder: 'Dev' },
		{ folder: 'Recipes' },
	]);
	const toolbar = await getToolbarTitle(serviceWorker);
	await answerRecommend(context, 200, {
		recommended_folder: `${toolbar}/Dev`,
		recommended_folder_id: ids.Dev,
		reasoning: 'r',
	});
	await turnSuggestionsOn(serviceWorker);
	const popup = await openPopup(context, extensionId, { tab: TAB });
	await popup.getByRole('button', { name: 'Suggest' }).click();
	await expect(popup.locator('.suggestion-note')).toBeVisible();

	await popup.fill('#folder-search', 'Recipes');
	await popup.locator('.dropdown-item', { hasText: 'Recipes' }).first().click();

	await expect(popup.locator('.suggestion-note')).toHaveCount(0);
	await expect(popup.locator('#folder-search')).not.toHaveClass(/is-suggested/);
});

test('with no suggestions left, the message says so and can be closed', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await answerRecommend(context, 402, { detail: 'No credits left' });
	await turnSuggestionsOn(serviceWorker);
	const popup = await openPopup(context, extensionId, { tab: TAB });
	const suggest = popup.getByRole('button', { name: 'Suggest', exact: true });

	await suggest.click();

	const failure = popup.locator('.suggestion-failure');
	await expect(failure).toContainText('You have no suggestions left.');
	await expect(suggest).toBeFocused();

	await popup.getByRole('button', { name: 'Close the message' }).click();
	await expect(failure).toHaveCount(0);
});

test('with no suggestions left, the message offers to buy a pack', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await answerRecommend(context, 402, { detail: 'No credits left' });
	await context.route('**/billing/checkout', (route) =>
		route.request().method() === 'OPTIONS'
			? route.fulfill({
					status: 204,
					headers: { ...CORS, 'access-control-allow-headers': 'authorization' },
				})
			: route.fulfill({
					headers: CORS,
					json: { url: 'https://pay.example/session' },
				}),
	);
	await turnSuggestionsOn(serviceWorker);
	const popup = await openPopup(context, extensionId, { tab: TAB });
	await popup.getByRole('button', { name: 'Suggest' }).click();

	await popup.getByRole('button', { name: 'Buy 300 suggestions' }).click();

	await expect
		.poll(() =>
			serviceWorker.evaluate(async () =>
				(await chrome.tabs.query({})).map((tab) => tab.pendingUrl ?? tab.url),
			),
		)
		.toContain('https://pay.example/session');
});

test('a rejected key links to the settings', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await answerRecommend(context, 401, { detail: 'Invalid API key' });
	await turnSuggestionsOn(serviceWorker);
	const popup = await openPopup(context, extensionId, { tab: TAB });

	await popup.getByRole('button', { name: 'Suggest' }).click();

	await expect(popup.locator('.suggestion-failure')).toContainText(
		'Your API key is not valid.',
	);
	await expect(
		popup.getByRole('button', { name: 'Open the settings' }),
	).toBeVisible();
});

test('a page that is not on the web cannot be sent', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await turnSuggestionsOn(serviceWorker);
	const popup = await openPopup(context, extensionId, {
		tab: { url: 'file:///Users/me/notes.html', title: 'Notes' },
	});

	await expect(popup.getByRole('button', { name: 'Suggest' })).toBeDisabled();
});

for (const theme of THEMES) {
	for (const [state, status] of [
		['a suggestion', 200],
		['a suggestion failure', 401],
	] as const) {
		test(`${state} passes wcag aa in ${theme}`, async ({
			context,
			serviceWorker,
			extensionId,
		}) => {
			const ids = await seedBookmarks(serviceWorker, [{ folder: 'Dev' }]);
			const toolbar = await getToolbarTitle(serviceWorker);
			await answerRecommend(context, status, {
				recommended_folder: `${toolbar}/Dev`,
				recommended_folder_id: ids.Dev,
				reasoning: 'It is a programming reference.',
			});
			await turnSuggestionsOn(serviceWorker);
			await setStorage(serviceWorker, 'searchmark_theme', theme);
			const popup = await openPopup(context, extensionId, { tab: TAB });
			await expect(popup.locator('html')).toHaveAttribute('data-theme', theme);

			await popup.getByRole('button', { name: 'Suggest' }).click();
			await expect(
				popup.locator('.suggestion-note, .suggestion-failure'),
			).toBeVisible();

			expect(await wcagAaViolations(popup)).toEqual([]);
			await popup
				.locator('.container')
				.screenshot({ path: `/tmp/sm-shots/6b-${status}-${theme}.png` });
		});
	}
}

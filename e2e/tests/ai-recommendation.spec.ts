import type { BrowserContext } from '@playwright/test';
import { expect, test } from '../fixtures';
import { getStorage, openSettings, setStorage } from '../helpers';

const CORS = { 'access-control-allow-origin': '*' };

async function answerAccount(
	context: BrowserContext,
	status: number,
	body: object,
) {
	const keys: (string | undefined)[] = [];
	await context.route('**/account', async (route) => {
		const request = route.request();
		if (request.method() === 'OPTIONS') {
			await route.fulfill({
				status: 204,
				headers: { ...CORS, 'access-control-allow-headers': 'authorization' },
			});
			return;
		}
		keys.push(request.headers().authorization);
		await route.fulfill({ status, headers: CORS, json: body });
	});
	return keys;
}

test('with an API key stored, the AI suggestion setting replaces the signup form', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await answerAccount(context, 200, { email: 'a@b.ch', balance: 1 });
	await serviceWorker.evaluate(() =>
		chrome.storage.sync.set({ searchmark_apiKey: 'key' }),
	);
	const settings = await openSettings(context, extensionId);
	const toggle = settings.getByLabel('AI suggestion (beta)');

	await expect(toggle).not.toBeChecked();
	await expect(settings.getByLabel('Create an account')).toHaveCount(0);
	await expect(settings.getByText('a@b.ch · 1 suggestion left')).toBeHidden();
	await expect(settings.getByLabel('API key')).toBeHidden();

	await toggle.check();
	await expect(settings.getByText('a@b.ch · 1 suggestion left')).toBeVisible();
	await expect(settings.getByLabel('API key')).toBeHidden();

	await settings.getByRole('button', { name: 'Change key' }).click();
	await expect(settings.getByLabel('API key')).toBeVisible();

	await settings.getByRole('button', { name: 'Cancel' }).click();
	await expect(settings.getByLabel('API key')).toBeHidden();
	await expect(
		settings.getByRole('button', { name: 'Change key' }),
	).toBeVisible();
	await expect
		.poll(() => getStorage(serviceWorker, 'searchmark_aiRecommendation'))
		.toBe(true);
});

test('"Buy 300 suggestions" opens the payment page the API answers', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await answerAccount(context, 200, { email: 'a@b.ch', balance: 0 });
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
	await serviceWorker.evaluate(() =>
		chrome.storage.sync.set({ searchmark_apiKey: 'key' }),
	);
	await setStorage(serviceWorker, 'searchmark_aiRecommendation', true);
	const settings = await openSettings(context, extensionId);

	await settings.getByRole('button', { name: 'Buy 300 suggestions' }).click();

	await expect
		.poll(() =>
			serviceWorker.evaluate(async () =>
				(await chrome.tabs.query({})).map((tab) => tab.pendingUrl ?? tab.url),
			),
		)
		.toContain('https://pay.example/session');
});

test('pasting an API key turns the setting on and shows the account', async ({
	context,
	extensionId,
}) => {
	const keys = await answerAccount(context, 200, {
		email: 'a@b.ch',
		balance: 25,
	});
	const settings = await openSettings(context, extensionId);

	await settings.getByLabel('API key').fill('  pasted-key ');
	await settings.getByRole('button', { name: 'Save the key' }).click();

	await expect(
		settings.getByText('a@b.ch · 25 suggestions left'),
	).toBeVisible();
	await expect(settings.getByLabel('AI suggestion (beta)')).toBeChecked();
	await expect(settings.getByLabel('Create an account')).toHaveCount(0);
	await expect(settings.getByLabel('API key')).toHaveValue('');
	await expect(settings.getByLabel('API key')).toBeHidden();
	expect(keys).toEqual(['Bearer pasted-key', 'Bearer pasted-key']);
});

test('a pasted API key that is rejected stays in the field and is not stored', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await answerAccount(context, 401, { detail: 'Invalid API key' });
	const settings = await openSettings(context, extensionId);
	const field = settings.getByLabel('API key');

	await field.fill('typo');
	await settings.getByRole('button', { name: 'Save the key' }).click();

	await expect(settings.getByRole('alert')).toContainText(
		'This API key is not valid.',
	);
	await expect(field).toHaveValue('typo');
	await expect(field).toHaveAttribute('aria-invalid', 'true');
	expect(
		await serviceWorker.evaluate(() =>
			chrome.storage.sync.get('searchmark_apiKey'),
		),
	).toEqual({});
});

test('a rejected API key is reported, with the ways to get another one', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await answerAccount(context, 401, { detail: 'Invalid API key' });
	await serviceWorker.evaluate(() =>
		chrome.storage.sync.set({ searchmark_apiKey: 'old' }),
	);
	await setStorage(serviceWorker, 'searchmark_aiRecommendation', true);
	const settings = await openSettings(context, extensionId);

	await expect(settings.getByText('This API key is not valid.')).toBeVisible();
	await expect(settings.getByLabel('Create an account')).toBeVisible();
	await expect(settings.getByLabel('API key')).not.toHaveAttribute(
		'aria-invalid',
	);
	await expect(settings.getByText('Account', { exact: true })).toHaveCount(0);
	expect(
		await serviceWorker.evaluate(() =>
			chrome.storage.sync
				.get('searchmark_apiKey')
				.then((stored) => stored.searchmark_apiKey),
		),
	).toBe('old');
});

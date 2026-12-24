import { createHash } from 'node:crypto';
import type { Page } from '@playwright/test';
import { expect, test } from '../fixtures';
import { getStorage, openSettings } from '../helpers';

const CORS = { 'access-control-allow-origin': '*' };

async function openSignupForm(settings: Page, status: number) {
	const requests: { language?: string; body: unknown }[] = [];
	await settings.route('**/auth/signup', async (route) => {
		const request = route.request();
		requests.push({
			language: request.headers()['accept-language'],
			body: request.postDataJSON(),
		});
		await route.fulfill({ status, headers: CORS });
	});
	return requests;
}

test('signing up in French sends the email and says to check the inbox', async ({
	context,
	extensionId,
}) => {
	const settings = await openSettings(context, extensionId);
	await settings.selectOption('#language-select', 'fr');
	await expect(settings.locator('html')).toHaveAttribute('lang', 'fr');
	const requests = await openSignupForm(settings, 202);

	await expect(settings.getByLabel('Suggestion IA (bêta)')).toHaveCount(0);
	await expect(
		settings.getByRole('link', { name: 'Politique de confidentialité' }),
	).toHaveAttribute('href', 'https://searchmark.ch/fr/privacy/');

	await settings.getByLabel('Créer un compte').fill('a@b.ch');
	await settings.getByRole('button', { name: 'Envoyer le code' }).click();

	await expect(settings.locator('.signup').getByRole('status')).toContainText(
		'E-mail envoyé à a@b.ch',
	);
	expect(requests).toEqual([
		{
			language: 'fr',
			body: {
				email: 'a@b.ch',
				code_challenge: expect.stringMatching(/^[0-9a-f]{64}$/),
			},
		},
	]);
});

test('a rate-limited signup says to try again later', async ({
	context,
	extensionId,
}) => {
	const settings = await openSettings(context, extensionId);
	await openSignupForm(settings, 429);

	await settings.getByLabel('Create an account').fill('a@b.ch');
	await settings.getByRole('button', { name: 'Email me the code' }).click();

	await expect(settings.locator('.signup').getByRole('status')).toHaveText(
		'Too many attempts. Try again in a few minutes.',
	);
});

interface Trade {
	code: string;
	code_verifier: string;
}

async function answerTrades(settings: Page, answers: [number, object?][]) {
	const trades: Trade[] = [];
	await settings.route('**/account/key', async (route) => {
		trades.push(route.request().postDataJSON());
		const [status, json] = answers[trades.length - 1] ?? [500];
		await route.fulfill({ status, headers: CORS, json: json ?? {} });
	});
	return trades;
}

async function signUp(settings: Page) {
	const requests = await openSignupForm(settings, 202);
	await settings.getByLabel('Create an account').fill('a@b.ch');
	await settings.getByRole('button', { name: 'Email me the code' }).click();
	await expect(settings.getByLabel('Code from the email')).toBeFocused();
	return requests;
}

test('the code typed after signing up is traded for the key, which turns the setting on', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	const settings = await openSettings(context, extensionId);
	await settings.route('**/account', (route) =>
		route.fulfill({
			headers: CORS,
			json: { email: 'a@b.ch', balance: 25 },
		}),
	);
	const trades = await answerTrades(settings, [[200, { api_key: 'new-key' }]]);
	const requests = await signUp(settings);

	await settings.getByLabel('Code from the email').fill('123 456');

	await expect(settings.getByLabel('AI suggestion (beta)')).toBeChecked();
	await expect(
		settings.getByText('a@b.ch · 25 suggestions left'),
	).toBeVisible();
	expect(trades).toEqual([
		{ code: '123456', code_verifier: expect.any(String) },
	]);
	const challenge = createHash('sha256')
		.update(trades[0]?.code_verifier ?? '')
		.digest('hex');
	expect(requests[0]?.body).toEqual({
		email: 'a@b.ch',
		code_challenge: challenge,
	});
	expect(
		await serviceWorker.evaluate(() =>
			chrome.storage.sync.get('searchmark_apiKey'),
		),
	).toEqual({ searchmark_apiKey: 'new-key' });
	expect(
		await getStorage(serviceWorker, 'searchmark_signupSecret'),
	).toBeUndefined();
});

test('a wrong code keeps the field, an expired one says to ask for a new email', async ({
	context,
	extensionId,
}) => {
	const settings = await openSettings(context, extensionId);
	const trades = await answerTrades(settings, [[400], [410]]);
	await signUp(settings);
	const field = settings.getByLabel('Code from the email');

	await field.pressSequentially('123456');
	await expect(settings.getByRole('alert')).toHaveText(
		'This is not the right code.',
	);
	await expect(field).toHaveValue('123456');
	await expect(field).toBeFocused();
	expect(
		await settings.locator('.cells').evaluate((cells) => cells.scrollLeft),
	).toBe(0);

	await field.press('9');
	await field.press('Enter');
	await expect(settings.getByRole('alert')).toHaveText(
		'This is not the right code.',
	);
	expect(trades).toHaveLength(1);

	await field.press('Backspace');
	await expect(settings.getByRole('alert')).toHaveCount(0);
	await field.press('7');
	await expect(settings.getByRole('alert')).toHaveText(
		'This code is no longer valid. Ask for a new email.',
	);
	expect(trades.map((trade) => trade.code)).toEqual(['123456', '123457']);

	await settings.getByRole('button', { name: 'Use another address' }).click();
	await expect(settings.getByLabel('Create an account')).toBeVisible();
});

test('the email sent state comes back when the settings reopen, without taking the focus', async ({
	context,
	extensionId,
}) => {
	const settings = await openSettings(context, extensionId);
	const trades = await answerTrades(settings, [[400]]);
	await signUp(settings);

	await settings.reload();

	const field = settings.getByLabel('Code from the email');
	await expect(settings.locator('.signup').getByRole('status')).toContainText(
		'Email sent to a@b.ch',
	);
	await expect(field).not.toBeFocused();
	await field.fill('123456');
	await expect(settings.getByRole('alert')).toBeVisible();
	expect(trades).toHaveLength(1);

	await settings.goto(`chrome-extension://${extensionId}/settings.html#ai`);
	await settings.reload();
	await expect(field).toBeFocused();

	await settings.getByRole('button', { name: 'Use another address' }).click();
	await settings.reload();
	await expect(settings.getByLabel('Create an account')).toBeFocused();
});

test('a signup that failed shows the form again when the settings reopen', async ({
	context,
	extensionId,
}) => {
	const settings = await openSettings(context, extensionId);
	await openSignupForm(settings, 429);
	await settings.getByLabel('Create an account').fill('a@b.ch');
	await settings.getByRole('button', { name: 'Email me the code' }).click();
	await expect(settings.locator('.signup').getByRole('status')).not.toBeEmpty();

	await settings.reload();

	await expect(settings.getByLabel('Create an account')).toBeVisible();
	await expect(settings.getByLabel('Code from the email')).toHaveCount(0);
});

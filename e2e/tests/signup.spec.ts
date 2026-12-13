import type { Page } from '@playwright/test';
import { expect, test } from '../fixtures';
import { openSettings } from '../helpers';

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

	await expect(settings.locator('.signup-form')).toHaveCount(0);
	await settings.getByLabel('Recommandation IA (bêta)').check();
	await expect(
		settings.getByRole('link', { name: 'Politique de confidentialité' }),
	).toHaveAttribute('href', 'https://searchmark.ch/fr/privacy/');

	await settings.getByLabel('Créer un compte').fill('a@b.ch');
	await settings.getByRole('button', { name: 'Envoyer le lien' }).click();

	await expect(settings.getByRole('status')).toContainText(
		"le lien de l'e-mail est valable 15 minutes",
	);
	expect(requests).toEqual([{ language: 'fr', body: { email: 'a@b.ch' } }]);
});

test('a rate-limited signup says to try again later', async ({
	context,
	extensionId,
}) => {
	const settings = await openSettings(context, extensionId);
	await openSignupForm(settings, 429);

	await settings.getByLabel('AI recommendation (beta)').check();
	await settings.getByLabel('Create an account').fill('a@b.ch');
	await settings.getByRole('button', { name: 'Email me the link' }).click();

	await expect(settings.getByRole('status')).toHaveText(
		'Too many attempts. Try again in a few minutes.',
	);
});

import { expect, test } from '../fixtures';
import { getStorage, openSettings } from '../helpers';

test('with an API key stored, the AI recommendation setting replaces the signup form', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await serviceWorker.evaluate(() =>
		chrome.storage.sync.set({ searchmark_apiKey: 'key' }),
	);
	const settings = await openSettings(context, extensionId);
	const toggle = settings.getByLabel('AI recommendation (beta)');

	await expect(toggle).not.toBeChecked();
	await expect(settings.getByLabel('Create an account')).toHaveCount(0);

	await toggle.check();
	await expect
		.poll(() => getStorage(serviceWorker, 'searchmark_aiRecommendation'))
		.toBe(true);
});

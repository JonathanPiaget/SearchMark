import { expect, test } from '../fixtures';
import { getStorage, openSettings } from '../helpers';

test('the AI recommendation setting is off until switched on in settings', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	const settings = await openSettings(context, extensionId);
	const toggle = settings.getByLabel('AI recommendation (beta)');

	await expect(toggle).not.toBeChecked();

	await toggle.check();
	await expect
		.poll(() => getStorage(serviceWorker, 'searchmark_aiRecommendation'))
		.toBe(true);
});

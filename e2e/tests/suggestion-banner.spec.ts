import { expect, test } from '../fixtures';
import { getStorage, openPopup, openSettings, setStorage } from '../helpers';

const BANNER = '.suggestion-banner';

test('the banner offers the AI suggestion until it is closed once', async ({
	context,
	extensionId,
}) => {
	const popup = await openPopup(context, extensionId);
	await expect(popup.locator(BANNER)).toContainText(
		'The right folder, suggested by AI',
	);

	await popup.getByRole('button', { name: 'Close the message' }).click();
	await expect(popup.locator(BANNER)).toHaveCount(0);

	const reopened = await openPopup(context, extensionId);
	await expect(reopened.locator('#folder-search')).toBeVisible();
	await expect(reopened.locator(BANNER)).toHaveCount(0);
});

test('"Try 25 free" opens the settings on the signup field', async ({
	context,
	extensionId,
}) => {
	const popup = await openPopup(context, extensionId);
	const opened = context.waitForEvent('page');

	await popup.getByRole('button', { name: 'Try 25 free' }).click();

	const settings = await opened;
	expect(settings.url()).toContain('settings.html#ai');
	await expect(settings.locator('#signup-email')).toBeFocused();
	await expect(settings.locator('#signup-email')).toBeInViewport();
});

test('the banner does not come back once the setting was on', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await setStorage(serviceWorker, 'searchmark_aiRecommendation', true);
	await openSettings(context, extensionId);
	await expect
		.poll(() =>
			getStorage(serviceWorker, 'searchmark_suggestionBannerDismissed'),
		)
		.toBe(true);
	await setStorage(serviceWorker, 'searchmark_aiRecommendation', false);

	const popup = await openPopup(context, extensionId);

	await expect(popup.locator('#folder-search')).toBeVisible();
	await expect(popup.locator(BANNER)).toHaveCount(0);
});

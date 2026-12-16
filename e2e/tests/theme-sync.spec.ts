import { expect, test } from '../fixtures';
import { openPopup, openSettings } from '../helpers';

const themeOf = (page: import('@playwright/test').Page) =>
	page.evaluate(() => document.documentElement.getAttribute('data-theme'));

test('changing the theme in Settings updates an open popup live', async ({
	context,
	extensionId,
}) => {
	const popup = await openPopup(context, extensionId);
	await expect.poll(() => themeOf(popup)).not.toBeNull();

	const settings = await openSettings(context, extensionId);
	await settings.selectOption('#theme-select', 'dark');

	await expect.poll(() => themeOf(popup)).toBe('dark');

	await settings.selectOption('#theme-select', 'light');
	await expect.poll(() => themeOf(popup)).toBe('light');
});

test('changing the theme in the popup updates an open Settings select', async ({
	context,
	extensionId,
}) => {
	const settings = await openSettings(context, extensionId);
	await expect(settings.locator('#theme-select')).toHaveValue('auto');

	const popup = await openPopup(context, extensionId);
	await popup.emulateMedia({ reducedMotion: 'reduce' });
	await popup.getByRole('button', { name: /^Theme/ }).click();

	await expect(settings.locator('#theme-select')).toHaveValue('light');
});

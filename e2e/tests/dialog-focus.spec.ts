import type { Locator, Page } from '@playwright/test';
import { expect, test } from '../fixtures';
import { openPopup, seedBookmarks } from '../helpers';

const focusIsOnThePage = (dialog: Locator) =>
	dialog.evaluate((element) => {
		const focused = document.activeElement;
		return (
			focused !== null &&
			focused !== document.body &&
			!element.contains(focused)
		);
	});

const expectFocusKeptOffThePage = async (popup: Page, dialog: Locator) => {
	for (let press = 0; press < 4; press++) {
		await popup.keyboard.press('Tab');
		expect(await focusIsOnThePage(dialog)).toBe(false);
	}
};

test('the confirm dialog takes focus, keeps it and gives it back', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await seedBookmarks(serviceWorker, [{ folder: 'Work' }]);
	const popup = await openPopup(context, extensionId);
	await popup.locator('.view-tabs .tab-button').nth(1).click();
	await popup.locator('.search-view .search-input').fill('Work');
	const deleteButton = popup
		.locator('.search-view .folder-item', { hasText: 'Work' })
		.locator('.delete-button');
	await deleteButton.focus();
	await popup.keyboard.press('Space');

	const dialog = popup.getByRole('dialog', { name: /Work/ });
	await expect(dialog.locator('.confirm-button')).toBeFocused();
	await expectFocusKeptOffThePage(popup, dialog);

	await popup.keyboard.press('Escape');
	await expect(dialog).toHaveCount(0);
	await expect(deleteButton).toBeFocused();

	await popup.keyboard.press('Space');
	await expect(dialog).toBeVisible();
	await popup.mouse.click(5, 5);
	await expect(dialog).toHaveCount(0);
	await expect(popup.locator('.search-view .folder-item')).toHaveCount(1);
});

const deleteFromKeyboard = async (popup: Page, title: string) => {
	await popup
		.locator('.search-view .bookmark-item', { hasText: title })
		.locator('.delete-button')
		.focus();
	await popup.keyboard.press('Space');
	await expect(popup.getByRole('dialog')).toBeVisible();
	await popup.keyboard.press('Enter');
	await expect(
		popup.locator('.search-view .bookmark-item', { hasText: title }),
	).toHaveCount(0);
};

test('focus stays in the results after a confirmed delete', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await seedBookmarks(serviceWorker, [
		{
			folder: 'Work',
			items: ['Doc A', 'Doc B', 'Doc C'].map((title) => ({
				title,
				url: `https://example.com/${title.at(-1)}`,
			})),
		},
	]);
	const popup = await openPopup(context, extensionId);
	await popup.locator('.view-tabs .tab-button').nth(1).click();
	const searchInput = popup.locator('.search-view .search-input');
	await searchInput.fill('Doc');
	const row = (title: string) =>
		popup
			.locator('.search-view .bookmark-item', { hasText: title })
			.locator('.bookmark-info');

	await expect(
		popup.locator('.search-view .bookmark-info .bookmark-title'),
	).toHaveText(['Doc C', 'Doc B', 'Doc A']);

	await deleteFromKeyboard(popup, 'Doc B');
	await expect(row('Doc A')).toBeFocused();

	await deleteFromKeyboard(popup, 'Doc A');
	await expect(row('Doc C')).toBeFocused();

	await deleteFromKeyboard(popup, 'Doc C');
	await expect(searchInput).toBeFocused();
});

test('the shortcuts help takes focus, keeps it and gives it back', async ({
	context,
	extensionId,
}) => {
	const popup = await openPopup(context, extensionId);
	const helpButton = popup.locator('.shortcuts-button');
	await helpButton.focus();
	await popup.keyboard.press('Enter');

	const dialog = popup.getByRole('dialog', { name: 'Keyboard shortcuts' });
	await expect(dialog.locator(':focus')).toHaveCount(1);
	await expectFocusKeptOffThePage(popup, dialog);

	await dialog.locator('.shortcuts-list').click();
	await expect(dialog).toBeVisible();

	await popup.keyboard.press('Escape');
	await expect(dialog).toHaveCount(0);
	await expect(helpButton).toBeFocused();

	await popup.keyboard.press('Enter');
	await expect(dialog).toBeVisible();
	await popup.mouse.click(5, 5);
	await expect(dialog).toHaveCount(0);
});

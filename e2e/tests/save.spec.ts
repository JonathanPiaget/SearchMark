import { expect, test } from '../fixtures';
import { listBookmarks, openPopup, seedBookmarks } from '../helpers';

const TAB = { url: 'https://example.com/article', title: 'Example Article' };

test('saves the current page into the chosen folder', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	const ids = await seedBookmarks(serviceWorker, [
		{ folder: 'Work' },
		{ folder: 'Reading' },
		{ folder: 'Recipes' },
	]);

	const popup = await openPopup(context, extensionId, { tab: TAB });

	await popup.fill('#folder-search', 'Reading');
	await popup.waitForSelector('.dropdown-container');
	await popup.locator('.dropdown-item', { hasText: 'Reading' }).first().click();

	await popup.click('.save-button');

	await expect
		.poll(async () => {
			const children = await listBookmarks(serviceWorker, ids.Reading ?? '');
			return children.map((bookmark) => bookmark.url);
		})
		.toContain(TAB.url);
});

test('shows an inline error and keeps the popup open when the save fails', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	const ids = await seedBookmarks(serviceWorker, [{ folder: 'Reading' }]);

	const popup = await openPopup(context, extensionId, {
		tab: TAB,
		init: () => {
			Object.defineProperty(chrome.bookmarks, 'create', {
				configurable: true,
				value: () => Promise.reject(new Error('create failed')),
			});
		},
	});

	await popup.fill('#folder-search', 'Reading');
	await popup.waitForSelector('.dropdown-container');
	await popup.locator('.dropdown-item', { hasText: 'Reading' }).first().click();

	await popup.click('.save-button');

	await expect(popup.locator('.save-view .message.error')).toBeVisible();
	expect(popup.isClosed()).toBe(false);

	const children = await listBookmarks(serviceWorker, ids.Reading ?? '');
	expect(children).toHaveLength(0);
});

test('typing in the folder field right after leaving it keeps the list open', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await seedBookmarks(serviceWorker, [{ folder: 'Reading' }]);
	const popup = await openPopup(context, extensionId, { tab: TAB });
	await expect(popup.locator('#folder-search')).toBeFocused();

	await popup.clock.install();
	await popup.focus('#title');
	await popup.fill('#folder-search', 'Reading');
	await popup.clock.runFor(300);

	await expect(popup.locator('.dropdown-container')).toBeVisible();
	await expect(popup.locator('#folder-search')).toHaveValue('Reading');
});

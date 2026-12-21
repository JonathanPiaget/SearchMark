import { expect, test } from '../fixtures';
import { getToolbarTitle, openPopup, seedBookmarks } from '../helpers';

test('the search view names its input, its results and the result count', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await seedBookmarks(serviceWorker, [
		{
			folder: 'Work',
			items: [{ title: 'Work Doc', url: 'https://example.com/work' }],
		},
	]);
	const popup = await openPopup(context, extensionId);
	const saveSwitch = popup.getByRole('button', { name: 'Save', exact: true });
	const searchSwitch = popup.getByRole('button', {
		name: 'Search',
		exact: true,
	});
	await expect(saveSwitch).toHaveAttribute('aria-pressed', 'true');

	await searchSwitch.click();
	await expect(searchSwitch).toHaveAttribute('aria-pressed', 'true');
	await expect(saveSwitch).toHaveAttribute('aria-pressed', 'false');

	const input = popup.getByRole('textbox', { name: 'Search', exact: true });
	await input.fill('Work');
	await expect(popup.getByRole('status')).toHaveText('2 matches');
	await expect(popup.getByRole('listitem')).toHaveCount(2);

	const toolbar = await getToolbarTitle(serviceWorker);
	const bookmark = popup.getByRole('link', {
		name: `Work Doc, ${toolbar} > Work`,
		exact: true,
	});
	await expect(bookmark).toHaveAccessibleDescription(
		'https://example.com/work',
	);

	const folder = popup.getByRole('button', {
		name: `Work, Folder, ${toolbar}`,
		exact: true,
	});
	await folder.focus();
	await popup.keyboard.press('Space');
	await expect(
		popup.getByRole('textbox', { name: 'Search in Work', exact: true }),
	).toBeFocused();
	await expect(popup.getByRole('status')).toHaveText('1 match');

	await popup.getByRole('button', { name: 'Clear folder' }).focus();
	await popup.keyboard.press('Enter');
	await expect(input).toBeFocused();

	await input.fill('Nothing like this');
	await expect(popup.getByRole('status')).toHaveText(
		'No results for "Nothing like this"',
	);

	await popup.getByRole('button', { name: 'Clear selection' }).focus();
	await popup.keyboard.press('Enter');
	await expect(input).toHaveValue('');
	await expect(input).toBeFocused();
});

test('enter on a result delete button asks to delete instead of opening the result', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await seedBookmarks(serviceWorker, [{ folder: 'Work' }]);
	const popup = await openPopup(context, extensionId);
	await popup.getByRole('button', { name: 'Search', exact: true }).click();
	await popup.getByRole('textbox', { name: 'Search' }).fill('Work');

	await popup.getByRole('button', { name: 'Delete folder' }).focus();
	await popup.keyboard.press('Enter');

	await expect(popup.getByRole('dialog', { name: /Work/ })).toBeVisible();
	await expect(popup.locator('.search-view .scope-chip')).toHaveCount(0);
});

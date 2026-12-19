import { expect, test } from '../fixtures';
import { openPopup, openSettings, seedBookmarks } from '../helpers';

test('the folder picker exposes its rows, the active one and the result count', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	const ids = await seedBookmarks(serviceWorker, [
		{ folder: 'Work' },
		{ folder: 'Workshop' },
	]);
	await serviceWorker.evaluate(
		(parentId) => chrome.bookmarks.create({ parentId, title: 'Sub' }),
		ids.Work,
	);

	const popup = await openPopup(context, extensionId);
	const picker = popup.getByRole('combobox', { name: 'Folder', exact: true });
	await expect(picker).toHaveAttribute('aria-expanded', 'false');

	await picker.fill('Work');
	await expect(picker).toHaveAttribute('aria-expanded', 'true');
	await expect(popup.getByRole('status')).toHaveText('2 matches');

	const work = popup.getByRole('option', {
		name: 'Work, Bookmarks Bar, 1 child',
		exact: true,
	});
	await expect(work).toHaveAttribute('aria-selected', 'true');
	await expect(picker).toHaveAttribute(
		'aria-activedescendant',
		(await work.getAttribute('id')) ?? '',
	);

	await picker.press('ArrowDown');
	const workshop = popup.getByRole('option', {
		name: 'Workshop, Bookmarks Bar',
		exact: true,
	});
	await expect(workshop).toHaveAttribute('aria-selected', 'true');
	await expect(work).toHaveAttribute('aria-selected', 'false');

	await picker.press('ArrowUp');
	await picker.press('Shift+Space');
	await expect(popup.getByRole('status')).toHaveText(
		'Work expanded. 2 matches',
	);
	await picker.press('ArrowDown');
	const sub = popup.getByRole('option', {
		name: 'Sub, Bookmarks Bar > Work',
		exact: true,
	});
	await expect(sub).toHaveAttribute('aria-selected', 'true');
	await expect(picker).toHaveAttribute(
		'aria-activedescendant',
		(await sub.getAttribute('id')) ?? '',
	);

	await picker.fill('Nothing like this');
	await expect(popup.getByRole('status')).toHaveText(
		'No folder "Nothing like this". It will be created in Bookmarks Bar',
	);

	await picker.fill('Bookmarks');
	await expect(popup.getByRole('option').first()).toBeVisible();
	const optionIds = await popup
		.getByRole('option')
		.evaluateAll((options) => options.map((option) => option.id));
	expect(new Set(optionIds).size).toBe(optionIds.length);
});

test('the folder picker announces the folder entered and left', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	const ids = await seedBookmarks(serviceWorker, [{ folder: 'Work' }]);
	await serviceWorker.evaluate(
		(parentId) => chrome.bookmarks.create({ parentId, title: 'Sub' }),
		ids.Work,
	);
	const popup = await openPopup(context, extensionId);
	const picker = popup.getByRole('combobox', { name: 'Folder', exact: true });

	await picker.fill('Work');
	await expect(picker).toHaveAccessibleDescription(/expand.*enter folder/);
	await picker.press('/');
	await expect(popup.getByRole('status')).toHaveText('Search in Work. 1 match');
	await expect(picker).toHaveAccessibleDescription(/leave Work/);

	await picker.press('Backspace');
	await expect(popup.getByRole('status')).toHaveText('Left Work');
});

test('the clear button works from the keyboard and returns to the input', async ({
	context,
	serviceWorker,
	extensionId,
}) => {
	await seedBookmarks(serviceWorker, [{ folder: 'Work' }]);
	const popup = await openPopup(context, extensionId);
	const picker = popup.getByRole('combobox', { name: 'Folder', exact: true });
	await picker.fill('Work');
	await picker.press('Enter');
	await expect(picker).toHaveValue('Work');

	await picker.press('Tab');
	await expect(
		popup.getByRole('button', { name: 'Clear selection' }),
	).toBeFocused();
	await popup.keyboard.press('Enter');

	await expect(picker).toBeFocused();
	await expect(picker).toHaveValue('');
});

test('the settings picker is named by its setting', async ({
	context,
	extensionId,
}) => {
	const settings = await openSettings(context, extensionId);
	await expect(
		settings.getByRole('combobox', { name: '"See Later" folder', exact: true }),
	).toBeVisible();
});

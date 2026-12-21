import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
	onPageThemeChange,
	pageTheme,
	setPageTheme,
	THEME_STORAGE_KEY,
} from '../../theme';
import { createInMemoryBrowser } from '../inMemoryBrowser';
import { followPopupTheme, showPageThemeInPopup } from '../popupTheme';

const stubPage = () => {
	const meta = { content: 'light dark' };
	const stored = new Map<string, string>();
	vi.stubGlobal(
		'document',
		Object.assign(new EventTarget(), { querySelector: () => meta }),
	);
	vi.stubGlobal('localStorage', {
		getItem: (key: string) => stored.get(key) ?? null,
		setItem: (key: string, value: string) => stored.set(key, value),
		removeItem: (key: string) => stored.delete(key),
	});
	vi.stubGlobal('matchMedia', () => ({ matches: true }));
	return { meta, stored };
};

const linkedDemo = () => {
	const demo = createInMemoryBrowser({
		language: 'en',
		popupPath: '/demo',
		onNotify: () => {},
		onClose: () => {},
		onStorageChange: followPopupTheme,
	});
	const { local } = demo.browser.storage;
	onPageThemeChange(() => showPageThemeInPopup(local));
	return { ...demo, local };
};

describe('the theme shared by the page and the popup', () => {
	let page: ReturnType<typeof stubPage>;

	beforeEach(() => {
		page = stubPage();
	});

	it('gives the popup the theme chosen on the page', async () => {
		const { local } = linkedDemo();
		const popupListener = vi.fn();
		local.onChanged.addListener(popupListener);

		setPageTheme('dark');

		expect(await local.get('searchmark_theme')).toEqual({
			searchmark_theme: 'dark',
		});
		expect(popupListener).toHaveBeenCalledTimes(1);
		expect(page.stored.get('searchmark_applied_theme')).toBe('dark');
	});

	it('gives the page the theme chosen in the popup, and keeps it', async () => {
		const { local } = linkedDemo();

		await local.set({ searchmark_theme: 'dark' });

		expect(pageTheme()).toBe('dark');
		expect(page.meta.content).toBe('dark');
		expect(page.stored.get(THEME_STORAGE_KEY)).toBe('dark');
	});

	it('follows the system again when the popup goes back to auto', async () => {
		const { local } = linkedDemo();
		await local.set({ searchmark_theme: 'light' });

		await local.set({ searchmark_theme: 'auto' });

		expect(page.meta.content).toBe('light dark');
		expect(page.stored.has(THEME_STORAGE_KEY)).toBe(false);
		expect(page.stored.get('searchmark_applied_theme')).toBe('dark');
	});

	it('still follows the popup after it was closed and opened again', async () => {
		const demo = linkedDemo();
		demo.attach({ close: () => {} });

		await demo.local.set({ searchmark_theme: 'light' });

		expect(pageTheme()).toBe('light');
	});

	it('gives the theme back to the popup after a reset of the demo', async () => {
		const demo = linkedDemo();
		setPageTheme('dark');

		demo.reset();
		await showPageThemeInPopup(demo.local);

		expect(await demo.local.get('searchmark_theme')).toEqual({
			searchmark_theme: 'dark',
		});
		expect(pageTheme()).toBe('dark');
	});
});

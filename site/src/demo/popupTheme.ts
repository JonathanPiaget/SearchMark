import { pageTheme, setPageTheme, toTheme } from '../theme';
import type { StorageChanges } from './inMemoryBrowser';

const THEME_KEY = 'searchmark_theme';
const FIRST_PAINT_KEY = 'searchmark_applied_theme';

const systemTheme = () =>
	matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

type PopupStorage = { set: (items: Record<string, unknown>) => Promise<void> };

/** The popup reads its theme from the extension storage, and paints first from its cache in localStorage. */
export const showPageThemeInPopup = (storage: PopupStorage) => {
	const theme = pageTheme();
	localStorage.setItem(
		FIRST_PAINT_KEY,
		theme === 'auto' ? systemTheme() : theme,
	);
	return storage.set({ [THEME_KEY]: theme });
};

export const followPopupTheme = (changes: StorageChanges) => {
	const change = changes[THEME_KEY];
	if (change) setPageTheme(toTheme(change.newValue));
};

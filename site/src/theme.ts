export const THEMES = ['auto', 'light', 'dark'] as const;
export type Theme = (typeof THEMES)[number];

/** Also read by the inline script of the layout, before the first paint. */
export const THEME_STORAGE_KEY = 'theme';
const FOLLOW_SYSTEM = 'light dark';
const CHANGE = 'themechange';

const colorSchemeMeta = () => {
	const meta = document.querySelector<HTMLMetaElement>(
		'meta[name="color-scheme"]',
	);
	if (!meta) throw new Error('No color-scheme meta on the page');
	return meta;
};

export const toTheme = (value: unknown): Theme =>
	THEMES.find((theme) => theme === value) ?? 'auto';

export const pageTheme = (): Theme => toTheme(colorSchemeMeta().content);

export const setPageTheme = (theme: Theme) => {
	if (theme === pageTheme()) return;
	colorSchemeMeta().content = theme === 'auto' ? FOLLOW_SYSTEM : theme;
	document.dispatchEvent(new Event(CHANGE));
	if (theme === 'auto') localStorage.removeItem(THEME_STORAGE_KEY);
	else localStorage.setItem(THEME_STORAGE_KEY, theme);
};

export const onPageThemeChange = (listener: () => void) =>
	document.addEventListener(CHANGE, listener);

import { nextTick, ref } from 'vue';

export type Theme = 'light' | 'dark' | 'auto';

const THEME_CYCLE: Record<Theme, Theme> = {
	auto: 'light',
	light: 'dark',
	dark: 'auto',
};

const themeItem = storage.defineItem<Theme>('local:searchmark_theme', {
	fallback: 'auto',
});

const APPLIED_THEME_CACHE_KEY = 'searchmark_applied_theme';

const currentTheme = ref<Theme>('auto');
const appliedTheme = ref<'light' | 'dark'>('light');

/**
 * Get system color scheme preference
 */
const getSystemTheme = (): 'light' | 'dark' => {
	if (
		typeof window !== 'undefined' &&
		window.matchMedia &&
		window.matchMedia('(prefers-color-scheme: dark)').matches
	) {
		return 'dark';
	}
	return 'light';
};

/**
 * Calculate the actual theme to apply based on user preference
 */
const calculateAppliedTheme = (theme: Theme): 'light' | 'dark' => {
	if (theme === 'auto') {
		return getSystemTheme();
	}
	return theme;
};

/**
 * Apply theme to document
 */
const applyTheme = (theme: 'light' | 'dark') => {
	if (typeof document !== 'undefined') {
		document.documentElement.setAttribute('data-theme', theme);
		localStorage.setItem(APPLIED_THEME_CACHE_KEY, theme);
		appliedTheme.value = theme;
	}
};

/**
 * Re-apply the last applied theme synchronously, before the async storage read
 * in initTheme, so the page does not first paint in light mode.
 */
export const applyCachedTheme = () => {
	const cached = localStorage.getItem(APPLIED_THEME_CACHE_KEY);
	if (cached === 'light' || cached === 'dark') {
		applyTheme(cached);
	}
};

/**
 * Whether the circular View Transition effect can run for this change
 */
const canAnimateThemeChange = (event?: MouseEvent): event is MouseEvent => {
	return (
		!!event &&
		typeof document !== 'undefined' &&
		'startViewTransition' in document &&
		!window.matchMedia('(prefers-reduced-motion: reduce)').matches
	);
};

/**
 * Apply the theme with a circular View Transition centred on the clicked
 * button. Falls back to an instant change when unsupported.
 */
const applyThemeAnimated = async (
	theme: 'light' | 'dark',
	event?: MouseEvent,
) => {
	if (!canAnimateThemeChange(event)) {
		applyTheme(theme);
		return;
	}

	const button = (event.currentTarget as HTMLElement).getBoundingClientRect();
	const x = button.left + button.width / 2;
	const y = button.top + button.height / 2;
	const endRadius = Math.hypot(
		Math.max(x, window.innerWidth - x),
		Math.max(y, window.innerHeight - y),
	);

	const transition = document.startViewTransition(async () => {
		applyTheme(theme);
		await nextTick();
	});

	await transition.ready;

	const isDark = theme === 'dark';
	const clipPath = [
		`circle(0px at ${x}px ${y}px)`,
		`circle(${endRadius}px at ${x}px ${y}px)`,
	];
	const reveal = document.documentElement.animate(
		{ clipPath: isDark ? [...clipPath].reverse() : clipPath },
		{
			duration: 400,
			easing: 'ease-out',
			fill: 'forwards',
			pseudoElement: isDark
				? '::view-transition-old(root)'
				: '::view-transition-new(root)',
		},
	);
	// A filled animation outlives the transition and would clip the next one.
	transition.finished.then(() => reveal.cancel());
};

/**
 * Composable for theme management
 */
export const useTheme = () => {
	/**
	 * Set the theme preference
	 */
	const setTheme = async (theme: Theme, event?: MouseEvent) => {
		currentTheme.value = theme;
		const computed = calculateAppliedTheme(theme);
		await applyThemeAnimated(computed, event);
		await themeItem.setValue(theme);
	};

	const cycleTheme = async (event?: MouseEvent) => {
		const next = THEME_CYCLE[currentTheme.value];
		await setTheme(next, event);
	};

	/**
	 * Initialize theme on mount
	 */
	const initTheme = async () => {
		// Load saved preference
		const saved = await themeItem.getValue();
		currentTheme.value = saved;

		// Apply initial theme
		const computed = calculateAppliedTheme(saved);
		applyTheme(computed);

		// Listen for system theme changes when in auto mode
		let mediaQueryCleanup: (() => void) | undefined;
		if (typeof window !== 'undefined' && window.matchMedia) {
			const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
			const handleChange = () => {
				if (currentTheme.value === 'auto') {
					const newTheme = calculateAppliedTheme('auto');
					applyTheme(newTheme);
				}
			};

			// Modern browsers
			if (mediaQuery.addEventListener) {
				mediaQuery.addEventListener('change', handleChange);
				mediaQueryCleanup = () =>
					mediaQuery.removeEventListener('change', handleChange);
			} else {
				// Fallback for older browsers
				mediaQuery.addListener(handleChange);
				mediaQueryCleanup = () => mediaQuery.removeListener(handleChange);
			}
		}

		// Watch for external theme changes (e.g., from settings page)
		themeItem.watch((newTheme) => {
			currentTheme.value = newTheme;
			applyTheme(calculateAppliedTheme(newTheme));
		});

		return mediaQueryCleanup;
	};

	return {
		currentTheme,
		appliedTheme,
		setTheme,
		cycleTheme,
		initTheme,
	};
};

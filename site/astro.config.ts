import { defineConfig } from 'astro/config';
import { DEFAULT_LANGUAGE, LANGUAGES } from './src/languages';

export default defineConfig({
	site: 'https://searchmark.ch',
	i18n: {
		locales: [...LANGUAGES],
		defaultLocale: DEFAULT_LANGUAGE,
	},
});

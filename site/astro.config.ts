import sitemap from '@astrojs/sitemap';
import { defineConfig, fontProviders } from 'astro/config';
import { DEFAULT_LANGUAGE, LANGUAGES } from './src/languages';

export default defineConfig({
	site: 'https://searchmark.ch',
	integrations: [
		sitemap({
			i18n: {
				defaultLocale: DEFAULT_LANGUAGE,
				locales: Object.fromEntries(LANGUAGES.map((each) => [each, each])),
			},
		}),
	],
	fonts: [
		{
			provider: fontProviders.local(),
			name: 'Atkinson Hyperlegible Next',
			cssVariable: '--sans',
			fallbacks: [
				'Atkinson Hyperlegible Next fallback',
				'system-ui',
				'sans-serif',
			],
			optimizedFallbacks: false,
			options: {
				variants: [
					{
						weight: '200 800',
						style: 'normal',
						src: [
							'./src/fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2',
						],
					},
				],
			},
		},
		{
			provider: fontProviders.local(),
			name: 'Atkinson Hyperlegible Mono',
			cssVariable: '--mono',
			fallbacks: ['ui-monospace', 'Menlo', 'Consolas', 'monospace'],
			options: {
				variants: [
					{
						weight: '200 800',
						style: 'normal',
						src: [
							'./src/fonts/atkinson-hyperlegible-mono-latin-wght-normal.woff2',
						],
					},
				],
			},
		},
	],
	i18n: {
		locales: [...LANGUAGES],
		defaultLocale: DEFAULT_LANGUAGE,
	},
});

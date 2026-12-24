import Icons from 'unplugin-icons/vite';
import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
	modules: ['@wxt-dev/module-vue', '@wxt-dev/i18n/module'],
	srcDir: 'src',
	zip: {
		// The sources zip is what store reviewers rebuild the extension from
		excludeSources: ['site/**', 'tasks/**'],
	},
	hooks: {
		// src/utils/i18n.ts replaces the #i18n runtime (docs/adr/0002)
		'config:resolved': (wxt) => {
			wxt.config.imports.imports = wxt.config.imports.imports?.filter(
				(entry) => entry.from !== '#i18n',
			);
		},
	},
	vite: () => ({
		plugins: [Icons({ compiler: 'vue3' })],
	}),
	manifest: ({ manifestVersion }) => ({
		name: '__MSG_extName__',
		description: '__MSG_extDescription__',
		default_locale: 'en',
		permissions: ['bookmarks', 'tabs', 'storage'],
		optional_permissions: ['notifications'],
		options_ui: {
			page: 'settings.html',
			open_in_tab: true,
		},
		browser_specific_settings: {
			gecko: {
				id: '{a9cf3113-afb3-49cd-8fb2-2bd37e89943d}',
				data_collection_permissions: {
					required: ['none'],
					optional: [
						'personallyIdentifyingInfo',
						'browsingActivity',
						'bookmarksInfo',
					],
				},
			},
		},
		commands: {
			[manifestVersion === 3 ? '_execute_action' : '_execute_browser_action']: {
				suggested_key: { default: 'Ctrl+Shift+X', mac: 'Command+Shift+X' },
				description: 'Open SearchMark',
			},
			'quick-save': {
				suggested_key: { default: 'Ctrl+Shift+B', mac: 'Command+Shift+B' },
				description: 'Quick save to "See Later" folder',
			},
		},
	}),
});

import { defineConfig } from '@playwright/test';

const SITE_PORT = 4399;
export const SITE_URL = `http://localhost:${SITE_PORT}`;

export default defineConfig({
	testDir: './e2e/tests',
	testMatch: '**/*.spec.ts',
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	workers: process.env.CI ? 1 : undefined,
	reporter: [['list'], ['html', { open: 'never' }]],
	use: {
		trace: 'on-first-retry',
	},
	webServer: {
		// --ignore-lock keeps the server in the foreground: under a coding agent, astro preview detaches and exits.
		command: `pnpm --filter site build && pnpm --filter site exec astro preview --port ${SITE_PORT} --ignore-lock`,
		url: SITE_URL,
		reuseExistingServer: false,
	},
});

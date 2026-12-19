import { expect, test } from '@playwright/test';
import { SITE_URL } from '../../playwright.config';
import { wcagAaViolations } from '../helpers';

for (const path of ['/', '/fr/', '/privacy/', '/fr/privacy/', '/404.html']) {
	for (const colorScheme of ['light', 'dark'] as const) {
		for (const width of [375, 1280]) {
			test(`site ${path} passes wcag aa in ${colorScheme} at ${width} px`, async ({
				browser,
			}) => {
				const context = await browser.newContext({
					colorScheme,
					viewport: { width, height: 800 },
				});
				const page = await context.newPage();
				await page.goto(SITE_URL + path, { waitUntil: 'networkidle' });

				await expect(page).toHaveTitle(/SearchMark/);

				expect(await wcagAaViolations(page)).toEqual([]);
			});
		}
	}
}

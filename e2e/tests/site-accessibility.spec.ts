import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { SITE_URL } from '../../playwright.config';

const WCAG_AA_TAGS = ['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'];

for (const path of ['/', '/fr/']) {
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

				const { violations } = await new AxeBuilder({ page })
					.withTags(WCAG_AA_TAGS)
					.analyze();

				expect(
					violations.map(
						(violation) =>
							`${violation.id}: ${violation.nodes.map((node) => node.target.join(' ')).join(', ')}`,
					),
				).toEqual([]);
			});
		}
	}
}

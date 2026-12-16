import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright';

const OUTPUT_DIR = resolve(
	dirname(fileURLToPath(import.meta.url)),
	'../site/src/popup-pictures',
);
const SITE = process.argv[2] ?? 'http://localhost:4321';

// written at the end: the dev server reloads the captured page when a file of src/ changes
const pictures = {};
const browser = await chromium.launch();
for (const language of ['en', 'fr']) {
	for (const theme of ['light', 'dark']) {
		const page = await browser.newPage({
			viewport: { width: 1280, height: 900 },
			deviceScaleFactor: 2,
			colorScheme: theme,
		});
		await page.goto(`${SITE}/${language === 'en' ? '' : `${language}/`}`);
		await page.evaluate(() =>
			document.querySelector('astro-dev-toolbar')?.remove(),
		);
		await page.locator('#demo-popup:not([data-pending])').waitFor();
		const popup = page.frameLocator('#demo-popup');
		// the folder list loads after the field shows: typing earlier is lost
		await popup.locator('.folder-selector').waitFor();
		await popup.locator('#folder-search').pressSequentially('design');
		await popup.locator('.dropdown-item').nth(4).waitFor();
		pictures[`${language}-${theme}.png`] = await page
			.locator('#demo-popup')
			.screenshot();
		await page.close();
	}
}
await browser.close();
mkdirSync(OUTPUT_DIR, { recursive: true });
for (const [name, png] of Object.entries(pictures))
	writeFileSync(resolve(OUTPUT_DIR, name), png);

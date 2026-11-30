// Copies the built popup into public/demo, where the home page's demo loads it in an iframe.
import {
	cpSync,
	existsSync,
	readFileSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import { resolve } from 'node:path';

const EXTENSION = resolve(import.meta.dirname, '../.output/chrome-mv3');
const PUBLIC = resolve(import.meta.dirname, 'public');
const DEMO = resolve(PUBLIC, 'demo');

// The page's in-memory browser must be in place before the popup's module script runs.
const ATTACH =
	'<meta name="robots" content="noindex"><script>parent.searchmarkDemo.attach(window)</script>';

function replaceOrThrow(text, pattern, replacement) {
	const replaced = text.replace(pattern, replacement);
	if (replaced === text) throw new Error(`popup.html has no ${pattern}`);
	return replaced;
}

if (!existsSync(resolve(EXTENSION, 'popup.html'))) {
	throw new Error(`No built popup in ${EXTENSION}: run "pnpm run build" first`);
}

rmSync(DEMO, { recursive: true, force: true });
for (const folder of ['chunks', 'assets', '_locales']) {
	cpSync(resolve(EXTENSION, folder), resolve(DEMO, folder), {
		recursive: true,
	});
}
// the popup's logo is a root-absolute /icon.svg
cpSync(resolve(EXTENSION, 'icon.svg'), resolve(PUBLIC, 'icon.svg'));

const popup = readFileSync(resolve(EXTENSION, 'popup.html'), 'utf8');
const underDemo = replaceOrThrow(popup, /(src|href)="\//g, '$1="');
writeFileSync(
	resolve(DEMO, 'popup.html'),
	replaceOrThrow(underDemo, '<head>', `<head>${ATTACH}`),
);

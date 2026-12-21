import { describe, expect, it } from 'vitest';
import { addressOf } from '@/utils/address';

describe('addressOf', () => {
	it.each([
		['https://github.com/vuejs/core/issues', 'github.com/vuejs/core/issues', 8],
		['http://www.example.org/a?b=1#c', 'example.org/a', 11],
		['https://example.org/#top', 'example.org/', 8],
		['HTTPS://WWW.Example.org', 'Example.org', 12],
		[
			'https://fr.wikipedia.org/wiki/%C3%89t%C3%A9',
			'fr.wikipedia.org/wiki/%C3%89t%C3%A9',
			8,
		],
		['chrome://extensions/', 'extensions/', 9],
	])('%s gives %s, starting at %i', (url, text, start) => {
		expect(addressOf(url)).toEqual({ text, start });
		expect(url.slice(start).startsWith(text)).toBe(true);
	});

	it.each(['javascript:alert(1)', 'data:text/html,<p>https://a.b</p>'])(
		'%s has no address',
		(url) => {
			expect(addressOf(url)).toBeNull();
		},
	);
});

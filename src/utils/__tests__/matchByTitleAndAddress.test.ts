import { describe, expect, it } from 'vitest';
import { matchByTitleAndAddress } from '@/utils/matchByTitleAndAddress';

const GITHUB = { title: 'Dashboard', url: 'https://github.com/vuejs/core' };
const HUBS = { title: 'Getting in touch with hubs', url: 'https://a.org/' };
const GITHUB_INDEXES = [8, 9, 10, 11, 12, 13];

const titles = (matches: { item: { title: string } }[]) =>
	matches.map((match) => match.item.title);

describe('matchByTitleAndAddress', () => {
	it.each([true, false])('returns [] for a blank query (fuzzy=%s)', (fuzzy) => {
		expect(matchByTitleAndAddress([GITHUB], '  ', fuzzy, 10)).toEqual([]);
	});

	it.each([true, false])(
		'finds a bookmark by its address and indexes its url (fuzzy=%s)',
		(fuzzy) => {
			const results = matchByTitleAndAddress([GITHUB], 'github', fuzzy, 10);

			expect(results).toEqual([
				{ item: GITHUB, indexes: [], urlIndexes: GITHUB_INDEXES },
			]);
		},
	);

	it.each([
		['the scheme', 'https'],
		['the query', 'secret'],
		['the fragment', 'part'],
	])('%s is not compared (fuzzy and exact)', (_, query) => {
		const items = [{ title: 'Doc', url: 'https://a.org/x?k=secret#part' }];

		expect(matchByTitleAndAddress(items, query, true, 10)).toEqual([]);
		expect(matchByTitleAndAddress(items, query, false, 10)).toEqual([]);
	});

	it.each([true, false])(
		'compares a javascript: bookmark by title only (fuzzy=%s)',
		(fuzzy) => {
			const items = [{ title: 'Bookmarklet', url: 'javascript:alert(1)' }];

			expect(matchByTitleAndAddress(items, 'alert', fuzzy, 10)).toEqual([]);
			expect(matchByTitleAndAddress(items, 'bookmarklet', fuzzy, 10)).toEqual([
				{ item: items[0], indexes: expect.any(Array), urlIndexes: [] },
			]);
		},
	);

	it.each([true, false])(
		'matches an item without url by title (fuzzy=%s)',
		(fuzzy) => {
			const folder = { title: 'Github' };

			expect(matchByTitleAndAddress([folder], 'github', fuzzy, 10)).toEqual([
				{ item: folder, indexes: [0, 1, 2, 3, 4, 5], urlIndexes: [] },
			]);
		},
	);

	it('fuzzy mode ranks title and address matches together by score', () => {
		const results = matchByTitleAndAddress([HUBS, GITHUB], 'github', true, 10);

		expect(titles(results)).toEqual([GITHUB.title, HUBS.title]);
	});

	it('fuzzy mode matches a query whose words are split between title and address', () => {
		const [match] = matchByTitleAndAddress(
			[GITHUB],
			'github dashboard',
			true,
			10,
		);

		expect(match?.indexes).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
		expect(match?.urlIndexes).toEqual(GITHUB_INDEXES);
	});

	it('fuzzy mode appends address typo matches after matches without typos', () => {
		const typed = { title: 'Gihtub notes', url: 'https://a.org/' };

		const results = matchByTitleAndAddress([GITHUB, typed], 'gihtub', true, 10);

		expect(results).toEqual([
			{ item: typed, indexes: [0, 1, 2, 3, 4, 5], urlIndexes: [] },
			{ item: GITHUB, indexes: [], urlIndexes: GITHUB_INDEXES },
		]);
	});

	it('the typo tier matches words split between title and address', () => {
		const [match] = matchByTitleAndAddress(
			[GITHUB],
			'dashbaord gihtub',
			true,
			10,
		);

		expect(match?.indexes).toEqual([0, 1, 2, 3, 4, 5, 6, 7, 8]);
		expect(match?.urlIndexes).toEqual(GITHUB_INDEXES);
	});

	it('exact mode keeps the order of the items', () => {
		const titled = { title: 'Github tips', url: 'https://a.org/' };

		const results = matchByTitleAndAddress(
			[GITHUB, titled],
			'github',
			false,
			10,
		);

		expect(titles(results)).toEqual([GITHUB.title, titled.title]);
	});

	it('exact mode does not match a query split between title and address', () => {
		expect(
			matchByTitleAndAddress([GITHUB], 'dashboard github', false, 10),
		).toEqual([]);
		expect(
			matchByTitleAndAddress([GITHUB], 'github.com/vue', false, 10),
		).toHaveLength(1);
	});

	it.each([true, false])('caps results at limit (fuzzy=%s)', (fuzzy) => {
		const items = Array.from({ length: 30 }, (_, i) => ({
			title: `Page ${i}`,
			url: `https://alpha.org/${i}`,
		}));

		expect(matchByTitleAndAddress(items, 'alpha', fuzzy, 12)).toHaveLength(12);
	});
});

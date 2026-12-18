import { describe, expect, it } from 'vitest';
import { matchInTiers, type Tiers } from '@/utils/matchTiers';

type Match = { item: string; tier: string };

const ITEMS = ['fuzzy', 'typo', 'neither', 'exact'];

const tiers: Tiers<string, Match> = {
	fuzzy: () => [{ item: 'fuzzy', tier: 'fuzzy' }],
	typos: (item) => (item === 'neither' ? null : { item, tier: 'typos' }),
	exact: (item, foldedQuery) =>
		item === foldedQuery ? { item, tier: 'exact' } : null,
};

describe('matchInTiers', () => {
	it.each([true, false])('returns [] for a blank query (fuzzy=%s)', (fuzzy) => {
		expect(matchInTiers(ITEMS, '  ', fuzzy, 10, tiers)).toEqual([]);
	});

	it('fuzzy mode lists fuzzy matches, then typo matches among the other items', () => {
		expect(matchInTiers(ITEMS, 'q', true, 10, tiers)).toEqual([
			{ item: 'fuzzy', tier: 'fuzzy' },
			{ item: 'typo', tier: 'typos' },
			{ item: 'exact', tier: 'typos' },
		]);
	});

	it('fuzzy mode stops the typo tier at the limit', () => {
		expect(matchInTiers(ITEMS, 'q', true, 2, tiers)).toHaveLength(2);
	});

	it('exact mode keeps item order and folds the query', () => {
		expect(matchInTiers(ITEMS, 'Éxact', false, 10, tiers)).toEqual([
			{ item: 'exact', tier: 'exact' },
		]);
	});
});

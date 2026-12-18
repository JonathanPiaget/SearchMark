import { foldAccents } from '@/utils/foldAccents';

export const FUZZY_THRESHOLD = 0.3;

export interface Tiers<T, M> {
	fuzzy: (query: string) => M[];
	typos: (item: T, query: string) => M | null;
	exact: (item: T, foldedQuery: string) => M | null;
}

const collectMatches = <T, M>(
	matches: M[],
	items: T[],
	limit: number,
	matchOf: (item: T) => M | null,
): M[] => {
	for (const item of items) {
		if (matches.length >= limit) break;
		const match = matchOf(item);
		if (match) matches.push(match);
	}
	return matches;
};

export const substringIndexes = (
	text: string,
	foldedQuery: string,
): number[] => {
	const { folded, originalIndexes } = foldAccents(text);
	const indexes: number[] = [];
	for (
		let start = folded.indexOf(foldedQuery);
		start !== -1;
		start = folded.indexOf(foldedQuery, start + foldedQuery.length)
	)
		indexes.push(...originalIndexes(start, start + foldedQuery.length));
	return indexes;
};

export const matchInTiers = <T, M extends { item: T }>(
	items: T[],
	rawQuery: string,
	fuzzy: boolean,
	limit: number,
	tiers: Tiers<T, M>,
): M[] => {
	// fuzzysort folds decomposed titles but not a decomposed query.
	const query = rawQuery.normalize('NFC');
	if (!query.trim()) return [];

	if (!fuzzy) {
		const foldedQuery = foldAccents(query).folded;
		return collectMatches([], items, limit, (item) =>
			tiers.exact(item, foldedQuery),
		);
	}

	const fuzzyMatches = tiers.fuzzy(query);
	const found = new Set(fuzzyMatches.map((match) => match.item));
	return collectMatches(
		fuzzyMatches,
		items.filter((item) => !found.has(item)),
		limit,
		(item) => tiers.typos(item, query),
	);
};

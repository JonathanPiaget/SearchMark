import fuzzysort from 'fuzzysort';
import { foldAccents, withCombiningMarks } from '@/utils/foldAccents';
import { matchWordsWithTypos } from '@/utils/matchByTypos';

export const FUZZY_THRESHOLD = 0.3;

export interface TitleMatch<T> {
	item: T;
	indexes: readonly number[] | null;
}

export const collectMatches = <T, M>(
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

export const matchByTitle = <T extends { title: string }>(
	items: T[],
	rawQuery: string,
	fuzzy: boolean,
	limit: number,
): TitleMatch<T>[] => {
	// fuzzysort folds decomposed titles but not a decomposed query.
	const query = rawQuery.normalize('NFC');
	if (!query.trim()) return [];

	if (fuzzy) {
		const fuzzyMatches: TitleMatch<T>[] = fuzzysort
			.go(query, items, { key: 'title', threshold: FUZZY_THRESHOLD, limit })
			.map((r) => ({
				item: r.obj,
				indexes: withCombiningMarks(r.obj.title, r.indexes),
			}));
		const found = new Set(fuzzyMatches.map((m) => m.item));
		return collectMatches(
			fuzzyMatches,
			items.filter((item) => !found.has(item)),
			limit,
			(item) => {
				const indexes = matchWordsWithTypos(item.title, query);
				return indexes && { item, indexes };
			},
		);
	}

	const foldedQuery = foldAccents(query).folded;
	return collectMatches([], items, limit, (item) => {
		const indexes = substringIndexes(item.title, foldedQuery);
		return indexes.length ? { item, indexes } : null;
	});
};

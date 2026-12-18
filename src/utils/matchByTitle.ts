import fuzzysort from 'fuzzysort';
import { withCombiningMarks } from '@/utils/foldAccents';
import { matchWordsWithTypos } from '@/utils/matchByTypos';
import {
	FUZZY_THRESHOLD,
	matchInTiers,
	substringIndexes,
} from '@/utils/matchTiers';

export interface TitleMatch<T> {
	item: T;
	indexes: readonly number[] | null;
}

export const matchByTitle = <T extends { title: string }>(
	items: T[],
	rawQuery: string,
	fuzzy: boolean,
	limit: number,
): TitleMatch<T>[] =>
	matchInTiers<T, TitleMatch<T>>(items, rawQuery, fuzzy, limit, {
		fuzzy: (query) =>
			fuzzysort
				.go(query, items, { key: 'title', threshold: FUZZY_THRESHOLD, limit })
				.map((r) => ({
					item: r.obj,
					indexes: withCombiningMarks(r.obj.title, r.indexes),
				})),
		typos: (item, query) => {
			const indexes = matchWordsWithTypos(item.title, query);
			return indexes && { item, indexes };
		},
		exact: (item, foldedQuery) => {
			const indexes = substringIndexes(item.title, foldedQuery);
			return indexes.length ? { item, indexes } : null;
		},
	});

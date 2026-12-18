import fuzzysort from 'fuzzysort';
import { addressOf } from '@/utils/address';
import { foldAccents, withCombiningMarks } from '@/utils/foldAccents';
import {
	collectMatches,
	FUZZY_THRESHOLD,
	substringIndexes,
	type TitleMatch,
} from '@/utils/matchByTitle';
import { matchWordsWithTypos } from '@/utils/matchByTypos';

export interface TitleAndAddressMatch<T> extends TitleMatch<T> {
	urlIndexes: readonly number[] | null;
}

interface Item {
	title: string;
	url?: string;
}

const addressIn = (item: Item) => (item.url ? addressOf(item.url) : null);

const toMatch = <T extends Item>(
	item: T,
	titleIndexes: readonly number[],
	addressIndexes: readonly number[],
): TitleAndAddressMatch<T> => {
	const start = addressIn(item)?.start ?? 0;
	return {
		item,
		indexes: titleIndexes,
		urlIndexes: addressIndexes.map((index) => index + start),
	};
};

const matchWithTypos = <T extends Item>(item: T, query: string) => {
	const address = addressIn(item)?.text;
	const indexes = matchWordsWithTypos(
		address === undefined ? item.title : `${item.title}\n${address}`,
		query,
	);
	if (!indexes) return null;
	const addressStart = item.title.length + 1;
	return toMatch(
		item,
		indexes.filter((index) => index < item.title.length),
		indexes
			.filter((index) => index >= addressStart)
			.map((index) => index - addressStart),
	);
};

const matchSubstring = <T extends Item>(item: T, foldedQuery: string) => {
	const titleIndexes = substringIndexes(item.title, foldedQuery);
	const addressIndexes = substringIndexes(
		addressIn(item)?.text ?? '',
		foldedQuery,
	);
	return titleIndexes.length || addressIndexes.length
		? toMatch(item, titleIndexes, addressIndexes)
		: null;
};

export const matchByTitleAndAddress = <T extends Item>(
	items: T[],
	rawQuery: string,
	fuzzy: boolean,
	limit: number,
): TitleAndAddressMatch<T>[] => {
	// fuzzysort folds decomposed titles but not a decomposed query.
	const query = rawQuery.normalize('NFC');
	if (!query.trim()) return [];

	if (!fuzzy) {
		const foldedQuery = foldAccents(query).folded;
		return collectMatches([], items, limit, (item) =>
			matchSubstring(item, foldedQuery),
		);
	}

	const fuzzyMatches = fuzzysort
		.go(query, items, {
			keys: ['title', (item) => addressIn(item)?.text],
			threshold: FUZZY_THRESHOLD,
			limit,
		})
		.map(({ obj, 0: title, 1: address }) =>
			toMatch(
				obj,
				withCombiningMarks(obj.title, title?.indexes ?? []),
				withCombiningMarks(address?.target ?? '', address?.indexes ?? []),
			),
		);
	const found = new Set(fuzzyMatches.map((match) => match.item));
	return collectMatches(
		fuzzyMatches,
		items.filter((item) => !found.has(item)),
		limit,
		(item) => matchWithTypos(item, query),
	);
};

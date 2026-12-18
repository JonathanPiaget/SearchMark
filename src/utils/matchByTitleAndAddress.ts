import fuzzysort from 'fuzzysort';
import { type Address, addressOf } from '@/utils/address';
import { withCombiningMarks } from '@/utils/foldAccents';
import type { TitleMatch } from '@/utils/matchByTitle';
import { matchWordsWithTypos } from '@/utils/matchByTypos';
import {
	FUZZY_THRESHOLD,
	matchInTiers,
	substringIndexes,
} from '@/utils/matchTiers';

export interface TitleAndAddressMatch<T> extends TitleMatch<T> {
	urlIndexes: readonly number[] | null;
}

interface Item {
	title: string;
	url?: string;
}

const addressOfItem = (item: Item) => (item.url ? addressOf(item.url) : null);

const toMatch = <T extends Item>(
	item: T,
	address: Address | null,
	titleIndexes: readonly number[],
	addressIndexes: readonly number[],
): TitleAndAddressMatch<T> => ({
	item,
	indexes: titleIndexes,
	urlIndexes: addressIndexes.map((index) => index + (address?.start ?? 0)),
});

const splitByLine = (indexes: readonly number[], firstLineLength: number) => {
	const secondLineStart = firstLineLength + 1;
	return [
		indexes.filter((index) => index < firstLineLength),
		indexes
			.filter((index) => index >= secondLineStart)
			.map((index) => index - secondLineStart),
	] as const;
};

const matchWithTypos = <T extends Item>(item: T, query: string) => {
	const address = addressOfItem(item);
	const titleLineAndAddressLine = address
		? `${item.title}\n${address.text}`
		: item.title;
	const indexes = matchWordsWithTypos(titleLineAndAddressLine, query);
	if (!indexes) return null;
	const [titleIndexes, addressIndexes] = splitByLine(
		indexes,
		item.title.length,
	);
	return toMatch(item, address, titleIndexes, addressIndexes);
};

const matchSubstring = <T extends Item>(item: T, foldedQuery: string) => {
	const address = addressOfItem(item);
	const titleIndexes = substringIndexes(item.title, foldedQuery);
	const addressIndexes = substringIndexes(address?.text ?? '', foldedQuery);
	return titleIndexes.length || addressIndexes.length
		? toMatch(item, address, titleIndexes, addressIndexes)
		: null;
};

export const matchByTitleAndAddress = <T extends Item>(
	items: T[],
	rawQuery: string,
	fuzzy: boolean,
	limit: number,
): TitleAndAddressMatch<T>[] =>
	matchInTiers<T, TitleAndAddressMatch<T>>(items, rawQuery, fuzzy, limit, {
		fuzzy: (query) =>
			fuzzysort
				.go(query, items, {
					keys: ['title', (item) => addressOfItem(item)?.text],
					threshold: FUZZY_THRESHOLD,
					limit,
				})
				.map(({ obj, 0: inTitle, 1: inAddress }) => {
					const address = addressOfItem(obj);
					return toMatch(
						obj,
						address,
						withCombiningMarks(obj.title, inTitle?.indexes ?? []),
						withCombiningMarks(address?.text ?? '', inAddress?.indexes ?? []),
					);
				}),
		typos: matchWithTypos,
		exact: matchSubstring,
	});

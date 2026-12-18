import type { Ref } from 'vue';
import { computed, ref, watch } from 'vue';
import type { BookmarkItem } from '@/composables/useBookmarkFolder';
import { useBookmarkFolder } from '@/composables/useBookmarkFolder';
import { useFuzzyFlag } from '@/composables/useCachedFlag';
import type { BookmarkFolder } from '@/composables/useFolderTree';
import { logError } from '@/utils/logger';
import type { TitleAndAddressMatch } from '@/utils/matchByTitleAndAddress';
import { matchByTitleAndAddress } from '@/utils/matchByTitleAndAddress';

const MAX_RESULTS = 100;
const recursiveItem = storage.defineItem<boolean>(
	'local:searchmark_recursive_search',
	{ fallback: true },
);

export type SearchItem = BookmarkItem | BookmarkFolder;

export const isFolder = (item: SearchItem): item is BookmarkFolder =>
	!('url' in item);

export function useBookmarkBrowser(
	folderMap: Ref<Map<string, BookmarkFolder>>,
	allFolders: Ref<BookmarkFolder[]>,
) {
	const scopeId = ref('');
	const query = ref('');
	const recursive = ref(true);
	const { flag: fuzzy, load: loadFuzzy } = useFuzzyFlag();

	const scoped = useBookmarkFolder(folderMap);
	const all = useBookmarkFolder(folderMap);
	let allLoading: Promise<void> | null = null;

	const source = computed(() => (scopeId.value ? scoped : all));
	const isLoading = computed(() => source.value.isLoading.value);
	const error = computed(() => source.value.error.value);
	const trimmedQuery = computed(() => query.value.trim());

	const isInside = (folder: BookmarkFolder, ancestorId: string) => {
		for (let id = folder.parentId; id; id = folderMap.value.get(id)?.parentId) {
			if (id === ancestorId) return true;
		}
		return false;
	};

	const folders = computed(() => {
		if (!scopeId.value) return allFolders.value;
		return allFolders.value.filter((folder) =>
			recursive.value
				? isInside(folder, scopeId.value)
				: folder.parentId === scopeId.value,
		);
	});

	const items = computed<SearchItem[]>(() => [
		...folders.value,
		...source.value.bookmarks.value,
	]);

	const matches = computed<TitleAndAddressMatch<SearchItem>[]>(() => {
		if (trimmedQuery.value) {
			return matchByTitleAndAddress(
				items.value,
				trimmedQuery.value,
				fuzzy.value,
				Infinity,
			);
		}
		return scopeId.value
			? items.value.map((item) => ({ item, indexes: null, urlIndexes: null }))
			: [];
	});
	const results = computed(() => matches.value.slice(0, MAX_RESULTS));
	const hiddenCount = computed(() =>
		Math.max(0, matches.value.length - MAX_RESULTS),
	);

	const openable = computed<BookmarkItem[]>(() => {
		if (!scopeId.value || isLoading.value) return [];
		return matches.value.flatMap(({ item }) => (isFolder(item) ? [] : [item]));
	});

	const loadAll = () => {
		allLoading ??= all.loadAllBookmarks().catch((err) => {
			allLoading = null;
			throw err;
		});
		return allLoading;
	};

	const load = async () => {
		try {
			if (scopeId.value) {
				await scoped.loadBookmarks(scopeId.value, recursive.value);
			} else if (trimmedQuery.value) {
				await loadAll();
			}
		} catch (err) {
			logError('Failed to load bookmarks', err);
		}
	};

	const init = async () => {
		recursive.value = await recursiveItem.getValue();
		await loadFuzzy();
	};

	const isRemovedWith = (bookmark: BookmarkItem, id: string) => {
		if (bookmark.id === id || bookmark.parentId === id) return true;
		const parent = folderMap.value.get(bookmark.parentId);
		return Boolean(parent && isInside(parent, id));
	};

	const remove = (id: string) => {
		for (const { bookmarks } of [scoped, all]) {
			bookmarks.value = bookmarks.value.filter(
				(bookmark) => !isRemovedWith(bookmark, id),
			);
		}
	};

	watch([scopeId, recursive], load);
	watch(trimmedQuery, (value) => {
		if (value && !scopeId.value) load();
	});
	watch(recursive, (value) => recursiveItem.setValue(value));

	return {
		scopeId,
		query,
		recursive,
		fuzzy,
		results,
		hiddenCount,
		openable,
		isLoading,
		error,
		init,
		remove,
	};
}

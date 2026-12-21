import { type Ref, ref, watch } from 'vue';
import { useFolderTree } from '@/composables/useFolderTree';
import {
	requestSuggestion,
	type SuggestionFailure,
} from '@/utils/folderSuggestion';

export interface FolderSuggestion {
	folderId: string;
	path: string;
	reasoning: string;
}

export function useFolderSuggestion(selectedFolderId: Ref<string>) {
	const { allFolders, folderMap } = useFolderTree();
	const isSuggesting = ref(false);
	const suggestion = ref<FolderSuggestion | null>(null);
	const failure = ref<SuggestionFailure | null>(null);

	const suggest = async (url: string) => {
		if (isSuggesting.value) return;
		isSuggesting.value = true;
		suggestion.value = null;
		failure.value = null;
		const outcome = await requestSuggestion(url, allFolders.value);
		isSuggesting.value = false;
		if ('failure' in outcome) {
			failure.value = outcome.failure;
			return;
		}
		suggestion.value = {
			...outcome,
			path: folderMap.value.get(outcome.folderId)?.path ?? '',
		};
		selectedFolderId.value = outcome.folderId;
	};

	watch(selectedFolderId, (id) => {
		if (id !== suggestion.value?.folderId) suggestion.value = null;
	});

	return { isSuggesting, suggestion, failure, suggest };
}

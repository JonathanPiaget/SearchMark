import type { BookmarkFolder } from '@/composables/useFolderTree';
import { ApiError, callApi } from '@/utils/api';
import { currentLanguage } from '@/utils/i18n';
import { logError } from '@/utils/logger';

interface SentFolder {
	id: string;
	name: string;
	children: SentFolder[];
}

interface Recommendation {
	reasoning: string;
	recommended_folder: string;
	recommended_folder_id: string | null;
}

export type SuggestionFailure =
	| 'suggestionInvalidKey'
	| 'suggestionNoneLeft'
	| 'suggestionTooManyFolders'
	| 'suggestionFolderNotFound'
	| 'suggestionFailed';

export type SuggestionOutcome =
	{ folderId: string; reasoning: string } | { failure: SuggestionFailure };

const FAILURE_BY_STATUS: Record<number, SuggestionFailure> = {
	401: 'suggestionInvalidKey',
	402: 'suggestionNoneLeft',
	413: 'suggestionTooManyFolders',
};

const isTopLevel = (folder: BookmarkFolder) => folder.path === folder.title;

const toSentFolders = (folders: BookmarkFolder[]): SentFolder[] =>
	folders.map((folder) => ({
		id: folder.id,
		name: folder.title,
		children: toSentFolders(folder.children ?? []),
	}));

const failureOf = (error: unknown): SuggestionFailure => {
	const known =
		error instanceof ApiError ? FAILURE_BY_STATUS[error.status] : undefined;
	if (known) return known;
	logError('Folder suggestion failed', error);
	return 'suggestionFailed';
};

export const requestSuggestion = async (
	url: string,
	allFolders: BookmarkFolder[],
): Promise<SuggestionOutcome> => {
	const folders = toSentFolders(allFolders.filter(isTopLevel));
	try {
		const { recommended_folder, recommended_folder_id, reasoning } =
			await callApi<Recommendation>('POST', '/recommend', {
				url,
				folders,
				create_new_folder: false,
				language: await currentLanguage(),
			});
		if (recommended_folder_id)
			return { folderId: recommended_folder_id, reasoning };
		logError('Suggested folder not found', recommended_folder);
		return { failure: 'suggestionFolderNotFound' };
	} catch (error) {
		return { failure: failureOf(error) };
	}
};

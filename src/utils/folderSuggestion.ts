import type { BookmarkFolder } from '@/composables/useFolderTree';
import { ApiError, callApi } from '@/utils/api';
import { logError } from '@/utils/logger';

interface SentFolder {
	id: string;
	name: string;
	children: SentFolder[];
}

interface Recommendation {
	reasoning: string;
	recommended_folder: string;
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

export const toSentFolders = (folders: BookmarkFolder[]): SentFolder[] =>
	folders.map((folder) => ({
		id: folder.id,
		name: folder.title,
		children: toSentFolders(folder.children ?? []),
	}));

// The API answers with the names joined by "/", so a name holding a "/" is never split here.
export const folderIdsByApiPath = (
	folders: SentFolder[],
	prefix = '',
	ids = new Map<string, string>(),
): Map<string, string> => {
	for (const folder of folders) {
		const path = `${prefix}${folder.name}`;
		if (!ids.has(path)) ids.set(path, folder.id);
		folderIdsByApiPath(folder.children, `${path}/`, ids);
	}
	return ids;
};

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
		const { recommended_folder, reasoning } = await callApi<Recommendation>(
			'POST',
			'/recommend',
			{ url, folders, create_new_folder: false },
		);
		const folderId = folderIdsByApiPath(folders).get(recommended_folder);
		if (folderId) return { folderId, reasoning };
		logError('Suggested folder not found', recommended_folder);
		return { failure: 'suggestionFolderNotFound' };
	} catch (error) {
		return { failure: failureOf(error) };
	}
};

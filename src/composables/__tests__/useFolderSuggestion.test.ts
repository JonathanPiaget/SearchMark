import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick, ref } from 'vue';
import { useFolderSuggestion } from '@/composables/useFolderSuggestion';
import { useFolderTree } from '@/composables/useFolderTree';
import { requestSuggestion } from '@/utils/folderSuggestion';

vi.mock('@/utils/folderSuggestion', () => ({ requestSuggestion: vi.fn() }));
const answer = vi.mocked(requestSuggestion);

const { folderMap } = useFolderTree();

describe('useFolderSuggestion', () => {
	beforeEach(() => {
		folderMap.value = new Map([
			['7', { id: '7', title: 'Python', path: 'Bookmarks Bar > Dev > Python' }],
		]);
	});
	afterEach(() => vi.resetAllMocks());

	it('selects the suggested folder and keeps its path and the reasoning', async () => {
		answer.mockResolvedValue({ folderId: '7', reasoning: 'Python docs' });
		const selected = ref('');
		const { suggestion, failure, suggest } = useFolderSuggestion(selected);

		await suggest('https://docs.python.org');

		expect(selected.value).toBe('7');
		expect(suggestion.value).toEqual({
			folderId: '7',
			path: 'Bookmarks Bar > Dev > Python',
			reasoning: 'Python docs',
		});
		expect(failure.value).toBeNull();
	});

	it('forgets the suggestion once another folder is chosen', async () => {
		answer.mockResolvedValue({ folderId: '7', reasoning: '' });
		const selected = ref('');
		const { suggestion, suggest } = useFolderSuggestion(selected);
		await suggest('https://a.ch');

		selected.value = '8';
		await nextTick();

		expect(suggestion.value).toBeNull();
	});

	it('keeps the chosen folder on a failure, which the next run clears', async () => {
		answer.mockResolvedValueOnce({ failure: 'suggestionNoneLeft' });
		const selected = ref('3');
		const { failure, suggest } = useFolderSuggestion(selected);

		await suggest('https://a.ch');
		expect(failure.value).toBe('suggestionNoneLeft');
		expect(selected.value).toBe('3');

		answer.mockResolvedValueOnce({ folderId: '7', reasoning: '' });
		await suggest('https://a.ch');
		expect(failure.value).toBeNull();
	});

	it('ignores a second run while one is in progress', async () => {
		let finish: (outcome: { folderId: string; reasoning: string }) => void =
			() => {};
		answer.mockReturnValue(
			new Promise((resolve) => {
				finish = resolve;
			}),
		);
		const { isSuggesting, suggest } = useFolderSuggestion(ref(''));

		const first = suggest('https://a.ch');
		await suggest('https://a.ch');
		expect(isSuggesting.value).toBe(true);
		finish({ folderId: '7', reasoning: '' });
		await first;

		expect(answer).toHaveBeenCalledTimes(1);
		expect(isSuggesting.value).toBe(false);
	});
});

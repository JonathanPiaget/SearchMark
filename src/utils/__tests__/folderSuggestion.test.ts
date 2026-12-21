import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Browser } from 'wxt/browser';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { buildFolderTree } from '@/composables/useFolderTree';
import { stubUiLanguage } from '@/test-utils/locales';
import { requestSuggestion } from '@/utils/folderSuggestion';
import { languageItem } from '@/utils/i18n';

type Node = Browser.bookmarks.BookmarkTreeNode;

const node = (id: string, title: string, children: Node[] = []): Node => ({
	id,
	title,
	syncing: false,
	children: children.map((child) => ({ ...child, parentId: id })),
});
const bookmark: Node = {
	id: 'b',
	title: 'A page',
	url: 'https://a.ch',
	syncing: false,
};

const TREE = [
	node('0', '', [
		node('1', 'Bookmarks Bar', [
			node('10', 'Dev', [node('100', 'Python', [bookmark])]),
			node('11', 'CI/CD', [node('110', 'Python')]),
			node('12', 'Dev'),
		]),
		node('2', 'Other Bookmarks', [node('20', 'Python')]),
	]),
];
const withoutUntitledRoot = () =>
	buildFolderTree(TREE).filter((folder) => folder.title !== '');

const answer = (status: number, body: object = {}) => {
	const fetchMock = vi.fn(
		async (_url: string, _init: RequestInit) =>
			new Response(JSON.stringify(body), { status }),
	);
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
};

describe('requestSuggestion', () => {
	beforeEach(() => {
		fakeBrowser.reset();
		vi.spyOn(console, 'error').mockImplementation(() => {});
		stubUiLanguage('en-US');
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it("sends the extension's language, for the reasoning to be written in it", async () => {
		const fetchMock = answer(200, { recommended_folder_id: '100' });
		await languageItem.setValue('fr');

		await requestSuggestion('https://a.ch', []);

		expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1].body)).language).toBe(
			'fr',
		);
	});

	it('sends the url and every folder as a tree starting at the top-level folders', async () => {
		const fetchMock = answer(200, {
			recommended_folder: 'Bookmarks Bar/Dev/Python',
			recommended_folder_id: '100',
			reasoning: 'Python docs',
		});

		const outcome = await requestSuggestion(
			'https://docs.python.org',
			withoutUntitledRoot(),
		);

		expect(outcome).toEqual({ folderId: '100', reasoning: 'Python docs' });
		expect(JSON.parse(String(fetchMock.mock.calls[0]?.[1].body))).toEqual({
			url: 'https://docs.python.org',
			create_new_folder: false,
			language: 'en',
			folders: [
				{
					id: '1',
					name: 'Bookmarks Bar',
					children: [
						{
							id: '10',
							name: 'Dev',
							children: [{ id: '100', name: 'Python', children: [] }],
						},
						{
							id: '11',
							name: 'CI/CD',
							children: [{ id: '110', name: 'Python', children: [] }],
						},
						{ id: '12', name: 'Dev', children: [] },
					],
				},
				{
					id: '2',
					name: 'Other Bookmarks',
					children: [{ id: '20', name: 'Python', children: [] }],
				},
			],
		});
	});

	it('reports a path that names no folder', async () => {
		answer(200, {
			recommended_folder: 'Dev/Rust',
			recommended_folder_id: null,
			reasoning: '',
		});

		expect(
			await requestSuggestion('https://a.ch', withoutUntitledRoot()),
		).toEqual({ failure: 'suggestionFolderNotFound' });
	});

	it.each([
		[401, 'suggestionInvalidKey'],
		[402, 'suggestionNoneLeft'],
		[413, 'suggestionTooManyFolders'],
		[502, 'suggestionFailed'],
	])('sorts a %i answer as %s', async (status, failure) => {
		answer(status, { detail: 'whatever the API says' });

		expect(
			await requestSuggestion('https://a.ch', withoutUntitledRoot()),
		).toEqual({ failure });
	});

	it('reports a network failure as a failed suggestion', async () => {
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => {
				throw new TypeError('Failed to fetch');
			}),
		);

		expect(
			await requestSuggestion('https://a.ch', withoutUntitledRoot()),
		).toEqual({ failure: 'suggestionFailed' });
	});
});

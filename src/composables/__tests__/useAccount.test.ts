import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { checkApiKey, useAccount } from '@/composables/useAccount';
import { apiKeyItem } from '@/utils/api';

const answer = (status: number, body = '') => {
	const fetchMock = vi.fn(async () => new Response(body, { status }));
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
};

describe('checkApiKey', () => {
	beforeEach(() => fakeBrowser.reset());
	afterEach(() => vi.unstubAllGlobals());

	it('tries the given key, not the stored one', async () => {
		await apiKeyItem.setValue('stored');
		const fetchMock = answer(200, '{"email":"a@b.ch","balance":25}');

		expect(await checkApiKey('pasted')).toBeNull();

		expect(fetchMock).toHaveBeenCalledWith(
			'https://api.searchmark.ch/account',
			expect.objectContaining({ headers: { Authorization: 'Bearer pasted' } }),
		);
	});

	it('reports a rejected key', async () => {
		answer(401);

		expect(await checkApiKey('pasted')).toBe('accountInvalidKey');
	});
});

describe('useAccount', () => {
	beforeEach(() => {
		fakeBrowser.reset();
		vi.spyOn(console, 'error').mockImplementation(() => {});
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('calls nothing without a stored key', async () => {
		const fetchMock = answer(200);
		const { account, failure, load } = useAccount();

		await load();

		expect(fetchMock).not.toHaveBeenCalled();
		expect(account.value).toBeNull();
		expect(failure.value).toBeNull();
	});

	it('loads the email and the balance', async () => {
		await apiKeyItem.setValue('secret');
		answer(200, '{"email":"a@b.ch","balance":25}');
		const { account, failure, load } = useAccount();

		await load();

		expect(account.value).toEqual({ email: 'a@b.ch', balance: 25 });
		expect(failure.value).toBeNull();
	});

	it('says the key is invalid on a 401 and keeps it', async () => {
		await apiKeyItem.setValue('old');
		answer(401, '{"detail":"Invalid API key"}');
		const { account, failure, load } = useAccount();

		await load();

		expect(account.value).toBeNull();
		expect(failure.value).toBe('accountInvalidKey');
		expect(await apiKeyItem.getValue()).toBe('old');
	});

	it('does not call the key invalid when the API cannot be reached', async () => {
		await apiKeyItem.setValue('secret');
		vi.stubGlobal(
			'fetch',
			vi.fn(async () => {
				throw new TypeError('Failed to fetch');
			}),
		);
		const { failure, load } = useAccount();

		await load();

		expect(failure.value).toBe('accountUnavailable');
	});

	it('forgets the previous account when a reload fails', async () => {
		await apiKeyItem.setValue('secret');
		answer(200, '{"email":"a@b.ch","balance":25}');
		const { account, load } = useAccount();
		await load();

		answer(401);
		await load();

		expect(account.value).toBeNull();
	});
});

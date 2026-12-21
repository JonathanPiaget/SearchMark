import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import {
	balanceItem,
	checkApiKey,
	openCheckout,
	useAccount,
} from '@/composables/useAccount';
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

describe('openCheckout', () => {
	beforeEach(() => {
		fakeBrowser.reset();
		vi.spyOn(console, 'error').mockImplementation(() => {});
	});
	afterEach(() => {
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	it('opens the payment page the API answers in a tab', async () => {
		await apiKeyItem.setValue('secret');
		const fetchMock = answer(200, '{"url":"https://pay.example/session"}');

		expect(await openCheckout()).toBe(true);

		expect(fetchMock).toHaveBeenCalledWith(
			'https://api.searchmark.ch/billing/checkout',
			expect.objectContaining({ method: 'POST' }),
		);
		const tabs = await fakeBrowser.tabs.query({});
		expect(tabs.map((tab) => tab.url)).toContain('https://pay.example/session');
	});

	it('forgets the stored balance before the tab opens and closes the popup', async () => {
		await balanceItem.setValue(0);
		answer(200, '{"url":"https://pay.example/session"}');
		let balanceWhenTabOpened: number | null = 0;
		fakeBrowser.tabs.onCreated.addListener(async () => {
			balanceWhenTabOpened = await balanceItem.getValue();
		});

		await openCheckout();

		expect(balanceWhenTabOpened).toBeNull();
	});

	it.each([
		['the API refuses', 402, '{"detail":"no"}'],
		['the address is not https', 200, '{"url":"javascript:alert(1)"}'],
	])('opens nothing when %s', async (_case, status, body) => {
		answer(status, body);
		const tabsBefore = (await fakeBrowser.tabs.query({})).length;

		expect(await openCheckout()).toBe(false);

		expect((await fakeBrowser.tabs.query({})).length).toBe(tabsBefore);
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

	it('keeps the balance the API answered in storage', async () => {
		await apiKeyItem.setValue('secret');
		answer(200, '{"email":"a@b.ch","balance":25}');

		await useAccount().load();

		expect(await balanceItem.getValue()).toBe(25);
	});

	it.each([
		['the key is rejected', 'old', 401],
		['no key is stored', null, 200],
	])('forgets the stored balance when %s', async (_case, key, status) => {
		await apiKeyItem.setValue(key);
		await balanceItem.setValue(25);
		answer(status);

		await useAccount().load();

		expect(await balanceItem.getValue()).toBeNull();
	});

	it('keeps the stored balance when the API cannot be reached', async () => {
		await apiKeyItem.setValue('secret');
		await balanceItem.setValue(25);
		answer(500);

		await useAccount().load();

		expect(await balanceItem.getValue()).toBe(25);
	});
});

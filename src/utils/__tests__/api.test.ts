import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import { ApiError, apiKeyItem, callApi } from '@/utils/api';

const answer = (status: number, body = '') => {
	const fetchMock = vi.fn(async () => new Response(body, { status }));
	vi.stubGlobal('fetch', fetchMock);
	return fetchMock;
};

describe('callApi', () => {
	beforeEach(() => fakeBrowser.reset());
	afterEach(() => vi.unstubAllGlobals());

	it('sends the stored key as a bearer token and returns the JSON answer', async () => {
		await apiKeyItem.setValue('secret');
		const fetchMock = answer(200, '{"email":"a@b.ch","balance":25}');

		const account = await callApi('GET', '/account');

		expect(account).toEqual({ email: 'a@b.ch', balance: 25 });
		expect(fetchMock).toHaveBeenCalledWith(
			'https://api.searchmark.ch/account',
			{
				method: 'GET',
				headers: { Authorization: 'Bearer secret' },
				body: undefined,
			},
		);
	});

	it('posts a JSON payload without a key and accepts an empty answer', async () => {
		const fetchMock = answer(202);

		const result = await callApi('POST', '/auth/signup', { email: 'a@b.ch' });

		expect(result).toBeNull();
		expect(fetchMock).toHaveBeenCalledWith(
			'https://api.searchmark.ch/auth/signup',
			{
				method: 'POST',
				headers: { 'Content-Type': 'application/json' },
				body: '{"email":"a@b.ch"}',
			},
		);
	});

	it('adds the extra headers to its own', async () => {
		const fetchMock = answer(202);

		await callApi('POST', '/auth/signup', {}, { 'Accept-Language': 'fr' });

		expect(fetchMock.mock.calls[0]).toMatchObject([
			expect.any(String),
			{
				headers: {
					'Accept-Language': 'fr',
					'Content-Type': 'application/json',
				},
			},
		]);
	});

	it('throws an ApiError carrying the status and the detail', async () => {
		answer(402, '{"detail":"No credits left"}');

		const call = callApi('POST', '/recommend', {});

		await expect(call).rejects.toBeInstanceOf(ApiError);
		await expect(call).rejects.toMatchObject({
			status: 402,
			message: 'No credits left',
		});
	});

	it('throws an ApiError when the error answer is not JSON', async () => {
		answer(429, 'Too Many Requests');

		await expect(callApi('GET', '/account')).rejects.toMatchObject({
			status: 429,
		});
	});
});

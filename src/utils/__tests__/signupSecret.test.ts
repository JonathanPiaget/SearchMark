import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import {
	codeChallengeOf,
	readSignupAddress,
	readSignupSecret,
	rememberSignupAddress,
	signupSecretItem,
	startSignupSecret,
	tradeSignupCode,
} from '@/utils/signupSecret';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

describe('signup secret', () => {
	beforeEach(() => {
		fakeBrowser.reset();
		vi.useFakeTimers({ toFake: ['Date'] });
	});
	afterEach(() => {
		vi.useRealTimers();
		vi.unstubAllGlobals();
		vi.restoreAllMocks();
	});

	const answer = (status: number, body = '') => {
		const fetchMock = vi.fn(async () => new Response(body, { status }));
		vi.stubGlobal('fetch', fetchMock);
		return fetchMock;
	};

	it('hashes the text of the secret, as 64 lowercase hex characters', async () => {
		expect(
			await codeChallengeOf('dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk'),
		).toBe('13d31e961a1ad8ec2f16b10c4c982e0876a878ad6df144566ee1894acb70f9c3');
	});

	it('stores a secret of 43 base64url characters and returns its challenge', async () => {
		const challenge = await startSignupSecret();

		const secret = await readSignupSecret();
		expect(secret).toMatch(/^[A-Za-z0-9_-]{43}$/);
		expect(challenge).toBe(await codeChallengeOf(secret as string));
	});

	it('reads an expired secret as none and drops it', async () => {
		await startSignupSecret();

		vi.advanceTimersByTime(FIFTEEN_MINUTES);

		expect(await readSignupSecret()).toBeNull();
		expect(await signupSecretItem.getValue()).toBeNull();
	});

	it('sends a live secret again and restarts its 15 minutes', async () => {
		const first = await startSignupSecret();
		vi.advanceTimersByTime(FIFTEEN_MINUTES - 1);

		expect(await startSignupSecret()).toBe(first);

		vi.advanceTimersByTime(FIFTEEN_MINUTES - 1);
		expect(await readSignupSecret()).not.toBeNull();
	});

	it('makes a new secret once the previous one has expired', async () => {
		const first = await startSignupSecret();
		vi.advanceTimersByTime(FIFTEEN_MINUTES);

		expect(await startSignupSecret()).not.toBe(first);
	});

	it('reads the address only once the email was sent, while the secret lives', async () => {
		await startSignupSecret();
		expect(await readSignupAddress()).toBeNull();

		await rememberSignupAddress('a@b.ch');
		expect(await readSignupAddress()).toBe('a@b.ch');
		expect(await readSignupSecret()).not.toBeNull();

		vi.advanceTimersByTime(FIFTEEN_MINUTES);
		expect(await readSignupAddress()).toBeNull();
	});

	it('forgets the address when a new signup starts', async () => {
		await startSignupSecret();
		await rememberSignupAddress('a@b.ch');

		await startSignupSecret();

		expect(await readSignupAddress()).toBeNull();
	});

	it('trades the code and the secret for the key, then drops the secret', async () => {
		await startSignupSecret();
		const secret = await readSignupSecret();
		const fetchMock = answer(200, '{"api_key":"new-key"}');

		expect(await tradeSignupCode('123456')).toEqual({ apiKey: 'new-key' });

		expect(fetchMock).toHaveBeenCalledWith(
			'https://api.searchmark.ch/account/key',
			expect.objectContaining({
				method: 'POST',
				body: JSON.stringify({ code: '123456', code_verifier: secret }),
			}),
		);
		expect(await readSignupSecret()).toBeNull();
	});

	it('keeps the secret after a wrong code', async () => {
		await startSignupSecret();
		answer(400, '{"detail":"Wrong code"}');

		expect(await tradeSignupCode('000000')).toEqual({
			failure: 'signupCodeWrong',
		});
		expect(await readSignupSecret()).not.toBeNull();
	});

	it('drops the secret when no code waits for it any more', async () => {
		await startSignupSecret();
		answer(410);

		expect(await tradeSignupCode('123456')).toEqual({
			failure: 'signupCodeExpired',
		});
		expect(await readSignupSecret()).toBeNull();
	});

	it('says the code expired without a call when no secret is live', async () => {
		const fetchMock = answer(200);

		expect(await tradeSignupCode('123456')).toEqual({
			failure: 'signupCodeExpired',
		});
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('keeps the secret when the API cannot be reached', async () => {
		await startSignupSecret();
		answer(500);
		vi.spyOn(console, 'error').mockImplementation(() => {});

		expect(await tradeSignupCode('123456')).toEqual({
			failure: 'signupFailed',
		});
		expect(await readSignupSecret()).not.toBeNull();
	});
});

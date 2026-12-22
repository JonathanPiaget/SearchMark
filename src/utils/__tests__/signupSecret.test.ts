import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { fakeBrowser } from 'wxt/testing/fake-browser';
import {
	codeChallengeOf,
	readSignupSecret,
	signupSecretItem,
	startSignupSecret,
} from '@/utils/signupSecret';

const FIFTEEN_MINUTES = 15 * 60 * 1000;

describe('signup secret', () => {
	beforeEach(() => {
		fakeBrowser.reset();
		vi.useFakeTimers({ toFake: ['Date'] });
	});
	afterEach(() => vi.useRealTimers());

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
});

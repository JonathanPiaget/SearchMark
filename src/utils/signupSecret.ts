import { ApiError, callApi } from '@/utils/api';
import { logError } from '@/utils/logger';

const LIFETIME_MS = 15 * 60 * 1000;

interface StoredSecret {
	secret: string;
	expiresAt: number;
	sentTo?: string | null;
}

export const signupSecretItem = storage.defineItem<StoredSecret | null>(
	'local:searchmark_signupSecret',
	{ fallback: null },
);

const makeSecret = (): string =>
	btoa(String.fromCharCode(...crypto.getRandomValues(new Uint8Array(32))))
		.replaceAll('+', '-')
		.replaceAll('/', '_')
		.replaceAll('=', '');

export const codeChallengeOf = async (secret: string): Promise<string> => {
	const digest = await crypto.subtle.digest(
		'SHA-256',
		new TextEncoder().encode(secret),
	);
	return Array.from(new Uint8Array(digest), (byte) =>
		byte.toString(16).padStart(2, '0'),
	).join('');
};

const readLiveSignup = async (): Promise<StoredSecret | null> => {
	const stored = await signupSecretItem.getValue();
	if (stored === null) {
		return null;
	}
	if (stored.expiresAt <= Date.now()) {
		await signupSecretItem.removeValue();
		return null;
	}
	return stored;
};

export const readSignupSecret = async (): Promise<string | null> =>
	(await readLiveSignup())?.secret ?? null;

export const readSignupAddress = async (): Promise<string | null> =>
	(await readLiveSignup())?.sentTo ?? null;

export const rememberSignupAddress = async (
	sentTo: string | null,
): Promise<void> => {
	const stored = await readLiveSignup();
	if (stored !== null) {
		await signupSecretItem.setValue({ ...stored, sentTo });
	}
};

// A live secret is sent again: the API then cancels the previous email's link
export const startSignupSecret = async (): Promise<string> => {
	const secret = (await readSignupSecret()) ?? makeSecret();
	await signupSecretItem.setValue({
		secret,
		expiresAt: Date.now() + LIFETIME_MS,
	});
	return codeChallengeOf(secret);
};

export type CodeFailure =
	'signupCodeWrong' | 'signupCodeExpired' | 'signupFailed';

export type CodeOutcome = { apiKey: string } | { failure: CodeFailure };

const codeFailureOf = async (error: unknown): Promise<CodeFailure> => {
	const status = error instanceof ApiError ? error.status : null;
	if (status === 400) return 'signupCodeWrong';
	if (status === 410) {
		await signupSecretItem.removeValue();
		return 'signupCodeExpired';
	}
	logError('The signup code could not be traded', error);
	return 'signupFailed';
};

export const tradeSignupCode = async (code: string): Promise<CodeOutcome> => {
	const secret = await readSignupSecret();
	if (secret === null) {
		return { failure: 'signupCodeExpired' };
	}
	try {
		const { api_key } = await callApi<{ api_key: string }>(
			'POST',
			'/account/key',
			{ code, code_verifier: secret },
		);
		await signupSecretItem.removeValue();
		return { apiKey: api_key };
	} catch (error) {
		return { failure: await codeFailureOf(error) };
	}
};

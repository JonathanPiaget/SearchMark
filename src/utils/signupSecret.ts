const LIFETIME_MS = 15 * 60 * 1000;

interface StoredSecret {
	secret: string;
	expiresAt: number;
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

export const readSignupSecret = async (): Promise<string | null> => {
	const stored = await signupSecretItem.getValue();
	if (stored === null) {
		return null;
	}
	if (stored.expiresAt <= Date.now()) {
		await signupSecretItem.removeValue();
		return null;
	}
	return stored.secret;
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

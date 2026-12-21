import { ref } from 'vue';
import { ApiError, apiKeyItem, callApi } from '@/utils/api';
import { logError } from '@/utils/logger';

export interface Account {
	email: string;
	balance: number;
}

export type AccountFailure = 'accountInvalidKey' | 'accountUnavailable';

const failureOf = (error: unknown): AccountFailure => {
	if (error instanceof ApiError && error.status === 401) {
		return 'accountInvalidKey';
	}
	logError('Account could not be loaded', error);
	return 'accountUnavailable';
};

export const checkApiKey = async (
	key: string,
): Promise<AccountFailure | null> => {
	try {
		await callApi('GET', '/account', undefined, {
			Authorization: `Bearer ${key}`,
		});
		return null;
	} catch (error) {
		return failureOf(error);
	}
};

export function useAccount() {
	const account = ref<Account | null>(null);
	const failure = ref<AccountFailure | null>(null);

	const load = async () => {
		account.value = null;
		failure.value = null;
		if ((await apiKeyItem.getValue()) === null) return;
		try {
			account.value = await callApi<Account>('GET', '/account');
		} catch (error) {
			failure.value = failureOf(error);
		}
	};

	return { account, failure, load };
}

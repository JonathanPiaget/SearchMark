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

export const openCheckout = async (): Promise<boolean> => {
	try {
		const { url } = await callApi<{ url: string }>('POST', '/billing/checkout');
		if (new URL(url).protocol !== 'https:') {
			throw new Error(`Unexpected checkout address: ${url}`);
		}
		await browser.tabs.create({ url });
		return true;
	} catch (error) {
		logError('Checkout could not be opened', error);
		return false;
	}
};

export function useAccount() {
	const account = ref<Account | null>(null);
	const failure = ref<AccountFailure | null>(null);

	const load = async () => {
		if ((await apiKeyItem.getValue()) === null) {
			account.value = null;
			failure.value = null;
			return;
		}
		try {
			account.value = await callApi<Account>('GET', '/account');
			failure.value = null;
		} catch (error) {
			account.value = null;
			failure.value = failureOf(error);
		}
	};

	return { account, failure, load };
}

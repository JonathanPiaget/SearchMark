import { ref } from 'vue';
import { ApiError, apiKeyItem, callApi } from '@/utils/api';
import { logError } from '@/utils/logger';

export interface Account {
	email: string;
	balance: number;
}

export const balanceItem = storage.defineItem<number | null>(
	'local:searchmark_balance',
	{ fallback: null },
);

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
		// Before the tab: it takes the focus, which closes the popup and ends its code
		await balanceItem.setValue(null);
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
			await balanceItem.setValue(null);
			return;
		}
		try {
			account.value = await callApi<Account>('GET', '/account');
			failure.value = null;
			await balanceItem.setValue(account.value.balance);
		} catch (error) {
			account.value = null;
			failure.value = failureOf(error);
			if (failure.value === 'accountInvalidKey') {
				await balanceItem.setValue(null);
			}
		}
	};

	return { account, failure, load };
}

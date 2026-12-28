import { afterEach, describe, expect, it, vi } from 'vitest';
import { requestDataConsent } from '@/utils/dataConsent';

describe('data consent', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	const browserAnswers = (request: () => Promise<boolean>, granted: object) => {
		vi.spyOn(browser.permissions, 'getAll').mockResolvedValue(granted as never);
		return vi.spyOn(browser.permissions, 'request').mockImplementation(request);
	};

	it('asks the browser for the three kinds of data sent, before anything else', async () => {
		const request = browserAnswers(async () => true, { data_collection: [] });

		expect(await requestDataConsent()).toBe(true);

		expect(request).toHaveBeenCalledWith({
			data_collection: [
				'personallyIdentifyingInfo',
				'browsingActivity',
				'bookmarksInfo',
			],
		});
		expect(browser.permissions.getAll).not.toHaveBeenCalled();
	});

	it('says no when the user refuses', async () => {
		browserAnswers(async () => false, { data_collection: [] });

		expect(await requestDataConsent()).toBe(false);
	});

	it('says yes in a browser that has no data consent prompt', async () => {
		browserAnswers(
			async () => {
				throw new TypeError("Unexpected property: 'data_collection'.");
			},
			{ permissions: ['bookmarks'] },
		);

		expect(await requestDataConsent()).toBe(true);
	});

	it('fails when a browser that has the prompt refuses to show it', async () => {
		const refusal = new Error('may only be called from a user input handler');
		browserAnswers(
			async () => {
				throw refusal;
			},
			{ data_collection: [] },
		);

		await expect(requestDataConsent()).rejects.toBe(refusal);
	});
});

const SENT_DATA = [
	'personallyIdentifyingInfo',
	'browsingActivity',
	'bookmarksInfo',
];

const knowsDataConsent = async (): Promise<boolean> =>
	'data_collection' in (await browser.permissions.getAll());

// Firefox refuses a request made after an await: it must come first in the click's handler
export const requestDataConsent = async (): Promise<boolean> => {
	try {
		return await browser.permissions.request({
			data_collection: SENT_DATA,
		} as Parameters<typeof browser.permissions.request>[0]);
	} catch (error) {
		if (await knowsDataConsent()) throw error;
		return true;
	}
};

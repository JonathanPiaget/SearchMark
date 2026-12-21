const API_URL: string =
	import.meta.env.WXT_API_URL ?? 'https://api.searchmark.ch';

export const apiKeyItem = storage.defineItem<string | null>(
	'sync:searchmark_apiKey',
	{ fallback: null },
);

export class ApiError extends Error {
	constructor(
		readonly status: number,
		detail: string,
	) {
		super(detail);
		this.name = 'ApiError';
	}
}

const parseBody = (text: string): unknown => {
	try {
		return JSON.parse(text);
	} catch {
		return null;
	}
};

const errorDetail = (body: unknown, response: Response): string => {
	const detail = (body as { detail?: unknown } | null)?.detail;
	return typeof detail === 'string' ? detail : response.statusText;
};

export const callApi = async <T>(
	method: 'GET' | 'POST',
	path: string,
	payload?: unknown,
	extraHeaders: Record<string, string> = {},
): Promise<T> => {
	const apiKey = await apiKeyItem.getValue();
	const response = await fetch(`${API_URL}${path}`, {
		method,
		headers: {
			...(apiKey && { Authorization: `Bearer ${apiKey}` }),
			...(payload !== undefined && { 'Content-Type': 'application/json' }),
			...extraHeaders,
		},
		body: payload === undefined ? undefined : JSON.stringify(payload),
	});
	const body = parseBody(await response.text());
	if (!response.ok) {
		throw new ApiError(response.status, errorDetail(body, response));
	}
	return body as T;
};

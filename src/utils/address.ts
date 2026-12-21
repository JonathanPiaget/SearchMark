export interface Address {
	text: string;
	start: number;
}

const SCHEME_AND_WWW = /^[a-z][a-z\d+.-]*:\/\/(?:www\.)?/i;
const QUERY_AND_FRAGMENT = /[?#].*$/s;

export const addressOf = (url: string): Address | null => {
	const start = SCHEME_AND_WWW.exec(url)?.[0].length;
	if (start === undefined) return null;
	return { text: url.slice(start).replace(QUERY_AND_FRAGMENT, ''), start };
};

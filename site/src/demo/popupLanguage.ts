import { LANGUAGES, type Language } from '../languages';
import type { DemoState, StorageChanges } from './inMemoryBrowser';

const LANGUAGE_KEY = 'searchmark_language';
const CARRIED_KEY = 'demo-state';

/** What the demo shows, carried to the same page in another language. */
export type CarriedState = { demo: DemoState; popupOpen: boolean };

/** The page language a change of the popup's language asks for; `auto` already means the page's. */
export const languageToFollow = (
	changes: StorageChanges,
	pageLanguage: string,
): Language | undefined => {
	const chosen = changes[LANGUAGE_KEY]?.newValue;
	return LANGUAGES.find(
		(language) => language === chosen && language !== pageLanguage,
	);
};

/** A language chosen in the popup becomes the one of the page the visitor goes to; `auto` already follows it. */
export const speakingIn = (state: DemoState, language: Language): DemoState => {
	const chosen = state.storage[LANGUAGE_KEY];
	if (chosen === undefined || chosen === 'auto') return state;
	return { ...state, storage: { ...state.storage, [LANGUAGE_KEY]: language } };
};

export const carryState = (state: CarriedState) =>
	sessionStorage.setItem(CARRIED_KEY, JSON.stringify(state));

/** Read once: removed before it is parsed, so a state the demo cannot restore costs one reload. */
export const takeCarriedState = (): CarriedState | undefined => {
	const text = sessionStorage.getItem(CARRIED_KEY);
	sessionStorage.removeItem(CARRIED_KEY);
	return text ? JSON.parse(text) : undefined;
};

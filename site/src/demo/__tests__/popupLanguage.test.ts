import { describe, expect, it } from 'vitest';
import { createInMemoryBrowser } from '../inMemoryBrowser';
import { languageToFollow, speakingIn } from '../popupLanguage';

const languageSet = (newValue: unknown) => ({
	searchmark_language: { oldValue: 'auto', newValue },
});

describe('the page language a change of the popup asks for', () => {
	it('is the other language when the popup picks it', () => {
		expect(languageToFollow(languageSet('fr'), 'en')).toBe('fr');
		expect(languageToFollow(languageSet('en'), 'fr')).toBe('en');
	});

	it('is none for the page language, auto, or another setting', () => {
		expect(languageToFollow(languageSet('en'), 'en')).toBeUndefined();
		expect(languageToFollow(languageSet('auto'), 'fr')).toBeUndefined();
		expect(
			languageToFollow({ searchmark_theme: { newValue: 'dark' } }, 'en'),
		).toBeUndefined();
	});
});

describe('the state carried by the footer language link', () => {
	const stateWith = (storage: Record<string, unknown>) => ({
		...createInMemoryBrowser({
			language: 'fr',
			popupPath: '/demo',
			onNotify: () => {},
			onClose: () => {},
		}).snapshot(),
		storage,
	});

	it('turns a language chosen in the popup into the link language', () => {
		const state = stateWith({
			searchmark_language: 'fr',
			searchmark_theme: 'dark',
		});
		expect(speakingIn(state, 'en').storage).toEqual({
			searchmark_language: 'en',
			searchmark_theme: 'dark',
		});
	});

	it('leaves auto, or no choice, as it is', () => {
		const auto = stateWith({ searchmark_language: 'auto' });
		expect(speakingIn(auto, 'en')).toBe(auto);
		const none = stateWith({});
		expect(speakingIn(none, 'en')).toBe(none);
	});
});

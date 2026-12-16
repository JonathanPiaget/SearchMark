import { describe, expect, it } from 'vitest';
import { languageToFollow } from '../popupLanguage';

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

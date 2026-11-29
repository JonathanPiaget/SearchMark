import en from './strings/en';
import fr from './strings/fr';

export type Strings = typeof en;

export const STRINGS = { en, fr } satisfies Record<string, Strings>;

export type Language = keyof typeof STRINGS;

export const DEFAULT_LANGUAGE: Language = 'en';

export const LANGUAGES = Object.keys(STRINGS) as Language[];

export const languageOf = (locale: string | undefined): Language =>
	LANGUAGES.find((language) => language === locale) ?? DEFAULT_LANGUAGE;

export const languagePaths = () =>
	LANGUAGES.map((language) => ({
		params: { language: language === DEFAULT_LANGUAGE ? undefined : language },
	}));

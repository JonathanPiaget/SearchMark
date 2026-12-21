import { ref, watch } from 'vue';

// Mirrored in localStorage so the first paint shows the stored choice before storage answers.
export function useCachedFlag(key: string, fallback = true) {
	const item = storage.defineItem<boolean>(`local:${key}`, { fallback });
	const flag = ref((localStorage.getItem(key) ?? String(fallback)) === 'true');

	watch(flag, (value) => {
		localStorage.setItem(key, String(value));
		item.setValue(value);
	});

	const load = async () => {
		flag.value = await item.getValue();
	};

	item.watch((value) => {
		flag.value = value;
	});

	return { flag, load };
}

export const useFuzzyFlag = () => useCachedFlag('searchmark_fuzzy_search');
export const useAiRecommendationFlag = () =>
	useCachedFlag('searchmark_aiRecommendation', false);
export const useSuggestionBannerDismissedFlag = () =>
	useCachedFlag('searchmark_suggestionBannerDismissed', false);

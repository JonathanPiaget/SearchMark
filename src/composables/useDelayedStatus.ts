import { type Ref, ref, watch } from 'vue';

const STATUS_DELAY_MS = 400;

export function useDelayedStatus(current: Ref<string>) {
	const statusText = ref('');
	let timer: ReturnType<typeof setTimeout> | undefined;
	watch(current, (text) => {
		clearTimeout(timer);
		timer = setTimeout(() => {
			statusText.value = text;
		}, STATUS_DELAY_MS);
	});
	return statusText;
}

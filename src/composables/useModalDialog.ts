import { nextTick, type Ref, ref, watch } from 'vue';

export function useModalDialog(
	dialog: Ref<HTMLDialogElement | undefined>,
	isOpen: Ref<boolean>,
) {
	const isRendered = ref(false);

	watch(
		isOpen,
		async (open) => {
			if (open) {
				isRendered.value = true;
				await nextTick();
				dialog.value?.showModal();
			} else {
				// Closed while still in the page, so the browser returns focus to the opener.
				dialog.value?.close();
				isRendered.value = false;
			}
		},
		{ immediate: true },
	);

	return { isRendered };
}

<template>
  <div class="suggestion-status" role="status">
    <p v-if="suggestion" class="suggestion-note">
      <IconSparkles class="suggestion-icon" aria-hidden="true" />
      <span>
        <b>{{ i18n.t('suggestedByAi', { folder: suggestion.path }) }}</b><br>
        {{ suggestion.reasoning }}
      </span>
    </p>
    <p v-else-if="failure" class="suggestion-failure">
      <span class="suggestion-failure-text">
        {{ i18n.t(checkoutFailed ? 'accountBuyFailed' : failure) }}
        <button
          v-if="failure === 'suggestionInvalidKey'"
          type="button"
          class="suggestion-link"
          @click="openSettings"
        >{{ i18n.t('suggestionOpenSettings') }}</button>
        <button
          v-else-if="failure === 'suggestionNoneLeft'"
          type="button"
          class="suggestion-link"
          :disabled="openingCheckout"
          @click="buySuggestions"
        >{{ i18n.t('accountBuy') }}</button>
      </span>
      <button
        type="button"
        class="suggestion-close"
        :aria-label="i18n.t('suggestionDismiss')"
        :title="i18n.t('suggestionDismiss')"
        @click="emit('dismiss')"
      >
        <IconX aria-hidden="true" />
      </button>
    </p>
  </div>
</template>

<script lang="ts" setup>
import { ref, watch } from 'vue';
import { openCheckout } from '@/composables/useAccount';
import type { FolderSuggestion } from '@/composables/useFolderSuggestion';
import type { SuggestionFailure } from '@/utils/folderSuggestion';
import { i18n } from '@/utils/i18n';
import IconSparkles from '~icons/lucide/sparkles';
import IconX from '~icons/lucide/x';

const props = defineProps<{
	suggestion: FolderSuggestion | null;
	failure: SuggestionFailure | null;
}>();
const emit = defineEmits<{ dismiss: [] }>();

const openSettings = () => {
	browser.runtime.openOptionsPage();
	window.close();
};

const openingCheckout = ref(false);
const checkoutFailed = ref(false);
watch(
	() => props.failure,
	() => {
		checkoutFailed.value = false;
	},
);
const buySuggestions = async () => {
	openingCheckout.value = true;
	checkoutFailed.value = !(await openCheckout());
	openingCheckout.value = false;
	if (!checkoutFailed.value) window.close();
};
</script>

<style scoped>
.suggestion-status:not(:empty) {
  margin: -8px 0 16px;
}

.suggestion-note {
  display: flex;
  gap: 6px;
  margin: 0;
  font-size: 12px;
  color: var(--text-secondary);
}

.suggestion-note b {
  color: var(--text-primary);
}

.suggestion-icon {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
  margin-top: 2px;
  color: var(--accent-primary);
}

.suggestion-failure {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 0;
  padding: 6px 6px 6px 12px;
  border: 1px solid var(--error-border);
  border-radius: 6px;
  background: var(--error-bg);
  font-size: 13px;
  color: var(--error-text);
}

.suggestion-failure-text {
  flex: 1;
}

.suggestion-link {
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  font-weight: 500;
  color: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.suggestion-close {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 4px;
  background: none;
  color: inherit;
  cursor: pointer;
}

.suggestion-close:hover {
  background: var(--hover);
}
</style>

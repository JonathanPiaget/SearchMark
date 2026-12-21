<template>
  <form class="api-key" @submit.prevent="saveKey">
    <label for="api-key-input" class="api-key-label">{{ i18n.t('apiKey') }}</label>
    <p class="api-key-text">{{ i18n.t('apiKeyDescription') }}</p>
    <div class="api-key-row">
      <input
        id="api-key-input"
        v-model.trim="pastedKey"
        type="text"
        required
        autocomplete="off"
        spellcheck="false"
        class="form-input"
        :aria-invalid="pastedKeyFailure ? 'true' : undefined"
        :aria-describedby="failure ? 'api-key-failure' : undefined"
        @input="pastedKeyFailure = null"
      >
      <button type="submit" class="api-key-button" :disabled="checking">
        {{ i18n.t('apiKeySave') }}
      </button>
    </div>
    <p v-if="failure" id="api-key-failure" class="api-key-failure" role="alert">
      {{ i18n.t(failure) }}
    </p>
  </form>
</template>

<script lang="ts" setup>
import { computed, ref } from 'vue';
import { type AccountFailure, checkApiKey } from '@/composables/useAccount';
import { apiKeyItem } from '@/utils/api';
import { i18n } from '@/utils/i18n';

const props = defineProps<{ storedKeyRejected: boolean }>();
const emit = defineEmits<{ saved: [] }>();

const pastedKey = ref('');
const checking = ref(false);
const pastedKeyFailure = ref<AccountFailure | null>(null);
const failure = computed(
	() =>
		pastedKeyFailure.value ??
		(props.storedKeyRejected ? 'accountInvalidKey' : null),
);

const saveKey = async () => {
	if (!pastedKey.value) return;
	checking.value = true;
	pastedKeyFailure.value = await checkApiKey(pastedKey.value);
	checking.value = false;
	if (pastedKeyFailure.value) return;
	await apiKeyItem.setValue(pastedKey.value);
	pastedKey.value = '';
	emit('saved');
};
</script>

<style scoped>
.api-key {
  flex: 1;
}

.api-key-label {
  font-size: 16px;
  font-weight: 500;
  display: block;
  margin-bottom: 4px;
}

.api-key-text {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0;
}

.api-key-row {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.api-key-failure {
  font-size: 14px;
  margin: 8px 0 0;
  color: var(--error-text);
}

.form-input[aria-invalid='true'] {
  border-color: var(--error-text);
}

.api-key-button:disabled {
  opacity: 0.6;
  cursor: default;
}

.api-key-button {
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  border: 1px solid var(--accent-primary);
  border-radius: 6px;
  background: transparent;
  color: var(--accent-primary);
  cursor: pointer;
  flex-shrink: 0;
}
</style>

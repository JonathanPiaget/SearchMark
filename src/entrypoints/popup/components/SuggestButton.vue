<template>
  <button
    type="button"
    class="suggest-button"
    :disabled="disabled"
    :aria-disabled="loading ? 'true' : undefined"
    :title="balance === null ? undefined : i18n.t('accountBalance', balance)"
    @click="emit('suggest')"
  >
    <IconLoader v-if="loading" class="suggest-icon spin" aria-hidden="true" />
    <IconSparkles v-else class="suggest-icon" aria-hidden="true" />
    {{ loading ? i18n.t('suggestingFolder') : i18n.t('suggestFolder') }}
  </button>
</template>

<script lang="ts" setup>
import { i18n } from '@/utils/i18n';
import IconLoader from '~icons/lucide/loader-circle';
import IconSparkles from '~icons/lucide/sparkles';

defineProps<{
	loading: boolean;
	disabled: boolean;
	balance: number | null;
}>();
const emit = defineEmits<{ suggest: [] }>();
</script>

<style scoped>
.suggest-button {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  margin-top: -2px;
  padding: 2px 4px;
  border: none;
  border-radius: 4px;
  background: none;
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  color: var(--accent-primary);
  cursor: pointer;
}

.suggest-button:hover:not(:disabled, [aria-disabled='true']) {
  background: var(--hover);
}

.suggest-button:disabled,
.suggest-button[aria-disabled='true'] {
  color: var(--text-secondary);
  cursor: default;
}

.suggest-icon {
  flex-shrink: 0;
  width: 14px;
  height: 14px;
}

.spin {
  animation: spin 0.9s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

@media (prefers-reduced-motion: reduce) {
  .spin {
    animation: none;
  }
}
</style>

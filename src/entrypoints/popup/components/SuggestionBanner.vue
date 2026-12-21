<template>
  <div class="suggestion-banner">
    <IconSparkles class="banner-icon" aria-hidden="true" />
    <b class="banner-title">{{ i18n.t('suggestionBannerTitle') }}</b>
    <button type="button" class="banner-try" @click="openSettings">
      {{ i18n.t('suggestionBannerTry') }}
    </button>
    <button
      type="button"
      class="banner-close"
      :aria-label="i18n.t('suggestionDismiss')"
      :title="i18n.t('suggestionDismiss')"
      @click="emit('dismiss')"
    >
      <IconX aria-hidden="true" />
    </button>
  </div>
</template>

<script lang="ts" setup>
import { i18n } from '@/utils/i18n';
import IconSparkles from '~icons/lucide/sparkles';
import IconX from '~icons/lucide/x';

const emit = defineEmits<{ dismiss: [] }>();

const openSettings = () => {
	browser.tabs.create({ url: browser.runtime.getURL('/settings.html#ai') });
	window.close();
};
</script>

<style scoped>
.suggestion-banner {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 12px;
  padding: 6px 6px 6px 10px;
  border-radius: 6px;
  background: var(--accent-soft);
  font-size: 13px;
  color: var(--text-primary);
}

.banner-icon {
  flex-shrink: 0;
  color: var(--accent-primary);
}

.banner-title {
  flex: 1;
}

.banner-try {
  padding: 0;
  border: none;
  background: none;
  font: inherit;
  color: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.banner-close {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  width: 24px;
  height: 24px;
  border: none;
  border-radius: 4px;
  background: none;
  color: var(--text-secondary);
  cursor: pointer;
}

.banner-close:hover {
  background: var(--hover);
}
</style>

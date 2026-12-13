<template>
  <div class="settings-container">
    <header class="settings-header">
      <div class="logo-section">
        <img src="/icon.svg" alt="SearchMark Logo" class="logo">
        <h1>{{ i18n.t('settings') }}</h1>
      </div>
    </header>

    <main class="settings-content">
      <section class="settings-section">
        <h2>{{ i18n.t('appearance') }}</h2>

        <div class="setting-item">
          <div class="setting-info">
            <label for="theme-select" class="setting-label">{{ i18n.t('theme') }}</label>
            <p class="setting-description">{{ i18n.t('themeDescription') }}</p>
          </div>
          <div class="setting-select-wrapper">
            <select
              id="theme-select"
              v-model="selectedTheme"
              class="setting-select"
              @change="handleThemeChange"
            >
              <option value="auto">{{ i18n.t('themeAuto') }}</option>
              <option value="light">{{ i18n.t('themeLight') }}</option>
              <option value="dark">{{ i18n.t('themeDark') }}</option>
            </select>
            <IconChevronDown class="setting-select-chevron" aria-hidden="true" />
          </div>
        </div>

        <div class="setting-item">
          <div class="setting-info">
            <label for="language-select" class="setting-label">{{ i18n.t('language') }}</label>
            <p class="setting-description">{{ i18n.t('languageDescription') }}</p>
          </div>
          <div class="setting-select-wrapper">
            <select
              id="language-select"
              v-model="selectedLanguage"
              class="setting-select"
              @change="handleLanguageChange"
            >
              <option value="auto">{{ i18n.t('languageAuto') }}</option>
              <option value="en" lang="en">English</option>
              <option value="fr" lang="fr">Français</option>
            </select>
            <IconChevronDown class="setting-select-chevron" aria-hidden="true" />
          </div>
        </div>
      </section>

      <section class="settings-section">
        <h2>{{ i18n.t('quickActions') }}</h2>

        <div class="setting-item">
          <div class="setting-info">
            <label class="setting-label">{{ i18n.t('seeLaterFolder') }}</label>
            <p class="setting-description">{{ i18n.t('seeLaterFolderDescription') }}</p>
          </div>
          <div class="folder-selector-wrapper">
            <button
              class="reset-button"
              @click="handleUseDefaultFolder"
              v-if="selectedFolderId"
            >{{ i18n.t('seeLaterResetToDefault') }}</button>
            <FolderSelector
              v-model="selectedFolderId"
              :autofocus="false"
              :auto-select-default="false"
              @change="handleSeeLaterFolderChange"
            />
          </div>
        </div>

        <div class="setting-item">
          <div class="setting-info">
            <label for="notifications-toggle" class="setting-label">{{ i18n.t('notifications') }}</label>
            <p class="setting-description">{{ i18n.t('notificationsDescription') }}</p>
          </div>
          <input
            id="notifications-toggle"
            v-model="notificationsEnabled"
            type="checkbox"
            class="toggle-checkbox"
            @change="handleNotificationsToggle"
          >
        </div>

        <div class="setting-item">
          <div class="setting-info">
            <label for="strip-tracking-toggle" class="setting-label">{{ i18n.t('stripTrackingParams') }}</label>
            <p class="setting-description">{{ i18n.t('stripTrackingParamsDescription') }}</p>
          </div>
          <input
            id="strip-tracking-toggle"
            v-model="stripTrackingParams"
            type="checkbox"
            class="toggle-checkbox"
          >
        </div>
      </section>

      <section class="settings-section">
        <h2>{{ i18n.t('search') }}</h2>

        <div class="setting-item">
          <div class="setting-info">
            <label for="fuzzy-search-toggle" class="setting-label">{{ i18n.t('fuzzySearch') }}</label>
            <p class="setting-description">{{ i18n.t('fuzzySearchDescription') }}</p>
          </div>
          <input
            id="fuzzy-search-toggle"
            v-model="fuzzySearch"
            type="checkbox"
            class="toggle-checkbox"
          >
        </div>
      </section>

      <section class="settings-section">
        <h2>{{ i18n.t('artificialIntelligence') }}</h2>

        <div v-if="hasApiKey" class="setting-item">
          <div class="setting-info">
            <label for="ai-recommendation-toggle" class="setting-label">{{ i18n.t('aiRecommendation') }}</label>
            <p class="setting-description">{{ i18n.t('aiRecommendationDescription') }}</p>
          </div>
          <input
            id="ai-recommendation-toggle"
            v-model="aiRecommendation"
            type="checkbox"
            class="toggle-checkbox"
          >
        </div>

        <div v-else class="setting-item">
          <SignupForm />
        </div>
      </section>

      <section class="settings-section support-section">
        <h2>{{ i18n.t('support') }}</h2>

        <div class="setting-item support-item">
          <p class="support-message">{{ i18n.t('supportMessage') }}</p>
          <div class="support-actions">
            <a
              href="https://buymeacoffee.com/piagetjonathan"
              target="_blank"
              rel="noopener noreferrer"
              class="support-button coffee-button"
            >
              <svg
                class="support-icon coffee-icon"
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                stroke-width="2"
                stroke-linecap="round"
                stroke-linejoin="round"
                aria-hidden="true"
              >
                <path class="steam" d="M6 2v2" />
                <path class="steam" d="M10 2v2" />
                <path class="steam" d="M14 2v2" />
                <path d="M16 8a1 1 0 0 1 1 1v8a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V9a1 1 0 0 1 1-1h14a4 4 0 1 1 0 8h-1" />
              </svg>
              {{ i18n.t('buyMeACoffee') }}
            </a>
            <a
              :href="storeUrl"
              target="_blank"
              rel="noopener noreferrer"
              class="support-button rate-button"
            >
              <IconStar class="support-icon star-gold" />
              {{ i18n.t('rateExtension') }}
            </a>
          </div>
        </div>
      </section>
    </main>
  </div>
</template>

<script lang="ts" setup>
import { computed, onMounted, onUnmounted, ref } from 'vue';
import {
	useAiRecommendationFlag,
	useCachedFlag,
	useFuzzyFlag,
} from '@/composables/useCachedFlag';
import type { BookmarkFolder } from '@/composables/useFolderTree';
import type { Theme } from '@/composables/useTheme';
import { useTheme } from '@/composables/useTheme';
import FolderSelector from '@/entrypoints/popup/components/FolderSelector.vue';
import { apiKeyItem } from '@/utils/api';
import { i18n, type Language, languageItem } from '@/utils/i18n';
import {
	getSeeLaterFolderId,
	setSeeLaterFolderId,
	watchSeeLaterFolderId,
} from '@/utils/seeLater';
import { STRIP_TRACKING_PARAMS_KEY } from '@/utils/trackingParams';
import IconChevronDown from '~icons/lucide/chevron-down';
import IconStar from '~icons/lucide/star';
import SignupForm from './SignupForm.vue';

const STORE_URLS = {
	firefox: 'https://addons.mozilla.org/en-US/firefox/addon/searchmark/',
	chrome:
		'https://chromewebstore.google.com/detail/searchmark/ojcnjoecdiojbelkehfhibhljjaocfaf',
};

const { currentTheme, setTheme, initTheme } = useTheme();
const selectedTheme = ref<Theme>('auto');
const selectedLanguage = ref<Language>('auto');
const selectedFolderId = ref('');
const notificationsEnabled = ref(false);
const { flag: stripTrackingParams, load: loadStripTrackingParams } =
	useCachedFlag(STRIP_TRACKING_PARAMS_KEY);
const { flag: fuzzySearch, load: loadFuzzySearch } = useFuzzyFlag();
const hasApiKey = ref(false);
const { flag: aiRecommendation, load: loadAiRecommendation } =
	useAiRecommendationFlag();

const isFirefox = computed(() => navigator.userAgent.includes('Firefox'));

const storeUrl = computed(() =>
	isFirefox.value ? STORE_URLS.firefox : STORE_URLS.chrome,
);

const handleThemeChange = async () => {
	await setTheme(selectedTheme.value);
};

const handleLanguageChange = async () => {
	await languageItem.setValue(selectedLanguage.value);
	location.reload();
};

const handleSeeLaterFolderChange = async (folder: BookmarkFolder | null) => {
	await setSeeLaterFolderId(folder?.id ?? null);
};

const handleNotificationsToggle = async () => {
	if (notificationsEnabled.value) {
		notificationsEnabled.value = await browser.permissions.request({
			permissions: ['notifications'],
		});
	} else {
		await browser.permissions.remove({ permissions: ['notifications'] });
	}
};

onMounted(async () => {
	await initTheme();
	selectedFolderId.value = (await getSeeLaterFolderId()) ?? '';
	selectedTheme.value = currentTheme.value;
	selectedLanguage.value = await languageItem.getValue();
	await loadStripTrackingParams();
	await loadFuzzySearch();
	await loadAiRecommendation();
	hasApiKey.value = (await apiKeyItem.getValue()) !== null;
	notificationsEnabled.value = await browser.permissions.contains({
		permissions: ['notifications'],
	});
});

const unwatchSeeLaterFolder = watchSeeLaterFolderId((id) => {
	selectedFolderId.value = id ?? '';
});

const unwatchApiKey = apiKeyItem.watch((key) => {
	hasApiKey.value = key !== null;
});

onUnmounted(() => {
	unwatchSeeLaterFolder();
	unwatchApiKey();
});

const handleUseDefaultFolder = async () => {
	selectedFolderId.value = '';
	await setSeeLaterFolderId(null);
};
</script>

<style scoped>
.settings-container {
  min-height: 100vh;
  background: var(--bg-primary);
  color: var(--text-primary);
  transition: background-color 0.2s ease, color 0.2s ease;
}

.settings-header {
  background: var(--bg-secondary);
  padding: 24px 32px;
  border-bottom: 1px solid var(--border-primary);
  transition: background 0.2s ease, border-color 0.2s ease;
}

.logo-section {
  display: flex;
  align-items: center;
  gap: 12px;
  max-width: 800px;
  margin: 0 auto;
}

.logo {
  width: 32px;
  height: 32px;
}

.settings-header h1 {
  font-size: 24px;
  font-weight: 600;
  margin: 0;
  color: var(--accent-primary);
  transition: color 0.2s ease;
}

.settings-content {
  max-width: 800px;
  margin: 0 auto;
  padding: 32px;
}

.settings-section {
  margin-bottom: 40px;
}

.settings-section h2 {
  font-size: 18px;
  font-weight: 600;
  margin: 0 0 20px 0;
  color: var(--text-primary);
  padding-bottom: 8px;
  border-bottom: 2px solid var(--border-primary);
  transition: color 0.2s ease, border-color 0.2s ease;
}

.setting-item {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 24px;
  padding: 20px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  border-radius: 8px;
  margin-bottom: 16px;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.setting-info {
  flex: 1;
}

.setting-label {
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
  display: block;
  margin-bottom: 4px;
  transition: color 0.2s ease;
}

.setting-description {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0;
  transition: color 0.2s ease;
}

.toggle-checkbox {
  width: 20px;
  height: 20px;
  accent-color: var(--accent-primary);
  cursor: pointer;
  flex-shrink: 0;
}

.setting-select-wrapper {
  position: relative;
  flex-shrink: 0;
}

.setting-select-chevron {
  position: absolute;
  right: 12px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
  color: var(--text-secondary);
  pointer-events: none;
}

.setting-select {
  appearance: none;
  padding: 8px 38px 8px 16px;
  font-size: 14px;
  border: 1px solid var(--border-primary);
  border-radius: 6px;
  background-color: var(--input-bg);
  color: var(--text-primary);
  cursor: pointer;
  transition: all 0.2s ease;
  min-width: 140px;
}

.setting-select:hover {
  border-color: var(--accent-primary);
}

.setting-select:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--shadow-primary);
}

.reset-button {
  padding: 8px 16px;
  font-size: 14px;
  border: 1px solid var(--border-primary);
  border-radius: 6px;
  background-color: transparent;
  color: var(--text-secondary);
  cursor: pointer;
  transition: all 0.2s ease;
  font-weight: 500;
  margin-right: 12px;
  flex-shrink: 0;
}

.reset-button:hover {
  background-color: var(--bg-tertiary);
  border-color: var(--accent-primary);
  color: var(--accent-primary);
}

.reset-button:focus {
  outline: none;
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--shadow-primary);
}

.folder-selector-wrapper {
  display: flex;
  align-items: flex-start;
  gap: 0;
  width: auto;
  max-width: 500px;
  flex-shrink: 0;
}

.folder-selector-wrapper .folder-selector {
  flex: 1;
  min-width: 300px;
}

.folder-selector-wrapper :deep(.form-group) {
  margin-bottom: 0;
}

.folder-selector-wrapper :deep(.form-group label) {
  display: none;
}

.support-item {
  flex-direction: column;
  align-items: stretch;
  gap: 16px;
}

.support-message {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.6;
  transition: color 0.2s ease;
}

.support-actions {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.support-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 500;
  text-decoration: none;
  border-radius: 6px;
  transition: all 0.2s ease;
  cursor: pointer;
}

.support-icon {
  width: 18px;
  height: 18px;
}

.coffee-button {
  background: linear-gradient(135deg, #ffdd00 0%, #fbb034 100%);
  color: #1a1a1a;
  border: none;
}

.coffee-button:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(251, 176, 52, 0.4);
}

/* Animate only the three steam strokes of the coffee icon */
.coffee-icon .steam {
  transform-box: fill-box;
  transform-origin: bottom center;
  animation: steam 2.4s ease-in-out infinite;
}

.coffee-icon .steam:nth-child(2) {
  animation-delay: 0.5s;
}

.coffee-icon .steam:nth-child(3) {
  animation-delay: 1s;
}

@keyframes steam {
  0%, 100% {
    transform: translateY(0) scaleY(1);
    opacity: 0.85;
  }
  50% {
    transform: translateY(-2px) scaleY(1.35);
    opacity: 0.3;
  }
}

@media (prefers-reduced-motion: reduce) {
  .coffee-icon .steam {
    animation: none;
  }
}

.rate-button {
  background: transparent;
  color: var(--accent-primary);
  border: 1px solid var(--accent-primary);
}

.rate-button:hover {
  background: var(--accent-primary);
  color: white;
}

.star-gold {
  color: #fbb034;
  fill: #fbb034;
}
</style>

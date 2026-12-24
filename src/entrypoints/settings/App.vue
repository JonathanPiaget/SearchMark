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
              :value="currentTheme"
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
            <label for="folder-search" class="setting-label">{{ i18n.t('seeLaterFolder') }}</label>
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
              :show-label="false"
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
            role="switch"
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
            role="switch"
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
            role="switch"
            class="toggle-checkbox"
          >
        </div>
      </section>

      <section ref="aiSection" class="settings-section">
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
            role="switch"
            class="toggle-checkbox"
          >
        </div>

        <div
          class="collapsible"
          :class="{ 'collapsible-collapsed': !showsAccountSetup, 'collapsible-animated': settingsLoaded }"
        >
          <div class="collapsible-content">
            <div v-if="hasApiKey && !keyRejected" class="setting-item">
              <div class="setting-info" role="status">
                <div class="setting-label">{{ i18n.t('account') }}</div>
                <p v-if="account" class="setting-description">
                  {{ account.email }} · {{ i18n.t('accountBalance', account.balance) }}
                </p>
                <p v-else-if="accountFailure" class="account-failure">{{ i18n.t(accountFailure) }}</p>
                <p v-if="checkoutFailed" class="account-failure">{{ i18n.t('accountBuyFailed') }}</p>
              </div>
              <div class="account-actions">
                <button
                  type="button"
                  class="buy-button"
                  :disabled="openingCheckout"
                  @click="buySuggestions"
                >{{ i18n.t('accountBuy') }}</button>
                <button
                  type="button"
                  class="reset-button change-key-button"
                  @click="changingKey = !changingKey"
                >{{ i18n.t(changingKey ? 'cancel' : 'accountChangeKey') }}</button>
              </div>
            </div>

            <div v-if="!hasApiKey || keyRejected" class="setting-item">
              <SignupForm ref="signup" @saved="handleKeySaved" />
            </div>

            <div
              class="collapsible"
              :class="{ 'collapsible-collapsed': !showsKeyForm, 'collapsible-animated': settingsLoaded }"
            >
              <div class="collapsible-content">
                <div class="setting-item">
                  <ApiKeyForm :stored-key-rejected="keyRejected" @saved="handleKeySaved" />
                </div>
              </div>
            </div>
          </div>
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
                <path class="steam" d="M6 4.5c-1.3-1 1.3-2 0-3.5" />
                <path class="steam" d="M10 4.5c-1.3-1 1.3-2 0-3.5" />
                <path class="steam" d="M14 4.5c-1.3-1 1.3-2 0-3.5" />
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
import { computed, nextTick, onMounted, onUnmounted, ref, watch } from 'vue';
import { openCheckout, useAccount } from '@/composables/useAccount';
import {
	useAiRecommendationFlag,
	useCachedFlag,
	useFuzzyFlag,
	useSuggestionBannerDismissedFlag,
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
import ApiKeyForm from './ApiKeyForm.vue';
import SignupForm from './SignupForm.vue';

const STORE_URLS = {
	firefox: 'https://addons.mozilla.org/en-US/firefox/addon/searchmark/',
	chrome:
		'https://chromewebstore.google.com/detail/searchmark/ojcnjoecdiojbelkehfhibhljjaocfaf',
};

const { currentTheme, setTheme, initTheme } = useTheme();
const selectedLanguage = ref<Language>('auto');
const selectedFolderId = ref('');
const notificationsEnabled = ref(false);
const { flag: stripTrackingParams, load: loadStripTrackingParams } =
	useCachedFlag(STRIP_TRACKING_PARAMS_KEY);
const { flag: fuzzySearch, load: loadFuzzySearch } = useFuzzyFlag();
const hasApiKey = ref(false);
const { flag: aiRecommendation, load: loadAiRecommendation } =
	useAiRecommendationFlag();
const { flag: bannerDismissed } = useSuggestionBannerDismissedFlag();
watch(
	aiRecommendation,
	(on) => {
		if (on) bannerDismissed.value = true;
	},
	{ immediate: true },
);
const { account, failure: accountFailure, load: loadAccount } = useAccount();
const settingsLoaded = ref(false);
const showsAccountSetup = computed(
	() => !hasApiKey.value || aiRecommendation.value,
);
const keyRejected = computed(
	() => accountFailure.value === 'accountInvalidKey',
);

const changingKey = ref(false);
const showsKeyForm = computed(
	() => !hasApiKey.value || keyRejected.value || changingKey.value,
);
const handleKeySaved = () => {
	aiRecommendation.value = true;
	changingKey.value = false;
};

const openingCheckout = ref(false);
const checkoutFailed = ref(false);
const buySuggestions = async () => {
	openingCheckout.value = true;
	checkoutFailed.value = !(await openCheckout());
	openingCheckout.value = false;
};

const isFirefox = computed(() => navigator.userAgent.includes('Firefox'));

const storeUrl = computed(() =>
	isFirefox.value ? STORE_URLS.firefox : STORE_URLS.chrome,
);

const handleThemeChange = async (event: Event) => {
	await setTheme((event.target as HTMLSelectElement).value as Theme);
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

const aiSection = ref<HTMLElement | null>(null);
const signup = ref<{ restored: Promise<void> } | null>(null);
const showAiSetup = async () => {
	await signup.value?.restored;
	await nextTick();
	aiSection.value?.scrollIntoView();
	aiSection.value
		?.querySelector<HTMLElement>(
			'#signup-email, #signup-code, #ai-recommendation-toggle',
		)
		?.focus({ preventScroll: true });
};

onMounted(async () => {
	await initTheme();
	selectedFolderId.value = (await getSeeLaterFolderId()) ?? '';
	selectedLanguage.value = await languageItem.getValue();
	await loadStripTrackingParams();
	await loadFuzzySearch();
	await loadAiRecommendation();
	hasApiKey.value = (await apiKeyItem.getValue()) !== null;
	notificationsEnabled.value = await browser.permissions.contains({
		permissions: ['notifications'],
	});
	if (location.hash === '#ai') await showAiSetup();
	await loadAccount();
	settingsLoaded.value = true;
});

const unwatchSeeLaterFolder = watchSeeLaterFolderId((id) => {
	selectedFolderId.value = id ?? '';
});

const unwatchApiKey = apiKeyItem.watch((key) => {
	hasApiKey.value = key !== null;
	loadAccount();
});

window.addEventListener('focus', loadAccount);

onUnmounted(() => {
	window.removeEventListener('focus', loadAccount);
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

.account-failure {
  font-size: 14px;
  margin: 0;
  color: var(--error-text);
}

.collapsible {
  display: grid;
  grid-template-rows: 1fr;
}

.collapsible-animated {
  transition: grid-template-rows 0.25s ease-out, opacity 0.2s ease-out, visibility 0.25s;
}

.collapsible-collapsed {
  grid-template-rows: 0fr;
  opacity: 0;
  visibility: hidden;
}

.collapsible-content {
  min-height: 0;
  overflow: hidden;
}

@media (prefers-reduced-motion: reduce) {
  .collapsible-animated {
    transition: opacity 0.1s, visibility 0.1s;
  }
}

.toggle-checkbox {
  appearance: none;
  position: relative;
  width: 40px;
  height: 24px;
  margin: 0;
  border-radius: 12px;
  background: var(--text-muted);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.2s ease;
}

.toggle-checkbox::before {
  content: '';
  position: absolute;
  top: 3px;
  left: 3px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #ffffff;
  transition: transform 0.2s ease;
}

.toggle-checkbox:checked {
  background: var(--accent-fill);
}

.toggle-checkbox:checked::before {
  transform: translateX(16px);
}

@media (prefers-reduced-motion: reduce) {
  .toggle-checkbox,
  .toggle-checkbox::before {
    transition: none;
  }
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
  outline-offset: -1px;
}

.setting-select:hover {
  border-color: var(--accent-primary);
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

.change-key-button {
  margin-right: 0;
}

.account-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 12px;
}

.buy-button {
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  border: 1px solid var(--accent-fill);
  border-radius: 6px;
  background: var(--accent-fill);
  color: var(--accent-text);
  cursor: pointer;
  flex-shrink: 0;
  transition: background-color 0.2s ease, border-color 0.2s ease;
}

.buy-button:hover {
  background: var(--accent-fill-hover);
  border-color: var(--accent-fill-hover);
}

.buy-button:disabled {
  opacity: 0.6;
  cursor: default;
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

.coffee-icon {
  overflow: visible;
}

.coffee-icon .steam {
  animation: steam 1.6s ease-in-out 2;
}

.coffee-icon .steam:nth-child(2) {
  animation-delay: 0.3s;
}

.coffee-icon .steam:nth-child(3) {
  animation-delay: 0.6s;
}

.coffee-button:hover .steam,
.coffee-button:focus-visible .steam {
  animation-iteration-count: infinite;
}

@keyframes steam {
  0%, 100% {
    transform: translate(0, 0);
    opacity: 0.85;
  }
  28% {
    transform: translate(0.7px, -1.75px);
    opacity: 0.5;
  }
  55% {
    transform: translate(-0.7px, -3.5px);
    opacity: 0;
  }
  56% {
    transform: translate(0, 1.5px);
    opacity: 0;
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
  background: var(--accent-fill);
  border-color: var(--accent-fill);
  color: var(--accent-text);
}

.star-gold {
  color: #fbb034;
  fill: #fbb034;
}
</style>

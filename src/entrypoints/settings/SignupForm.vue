<template>
  <form class="signup-form" @submit.prevent="signUp">
    <label for="signup-email" class="signup-label">{{ i18n.t('signupTitle') }}</label>
    <p class="signup-text">{{ i18n.t('signupDescription') }}</p>
    <p class="signup-text">
      {{ i18n.t('signupConsent') }}
      <a :href="privacyUrl" target="_blank" rel="noopener noreferrer">{{ i18n.t('privacyPolicy') }}</a>
    </p>
    <div class="signup-row">
      <input
        id="signup-email"
        v-model="email"
        type="email"
        required
        autocomplete="email"
        class="form-input"
        :placeholder="i18n.t('signupEmailPlaceholder')"
      >
      <button type="submit" class="signup-button" :disabled="sending">
        {{ i18n.t('signupSubmit') }}
      </button>
    </div>
    <p role="status" class="signup-status" :class="{ error: outcome && outcome !== 'signupSent' }">
      {{ outcome ? i18n.t(outcome) : '' }}
    </p>
  </form>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { ApiError, callApi } from '@/utils/api';
import { i18n } from '@/utils/i18n';
import { logError } from '@/utils/logger';

type Outcome =
	| 'signupSent'
	| 'signupInvalidEmail'
	| 'signupTooManyAttempts'
	| 'signupFailed';

const language = document.documentElement.lang;
const privacyUrl =
	language === 'fr'
		? 'https://searchmark.ch/fr/privacy/'
		: 'https://searchmark.ch/privacy/';

const email = ref('');
const sending = ref(false);
const outcome = ref<Outcome | null>(null);

const outcomeOfError = (error: unknown): Outcome => {
	const status = error instanceof ApiError ? error.status : null;
	if (status === 400) return 'signupInvalidEmail';
	if (status === 429) return 'signupTooManyAttempts';
	logError('Signup failed', error);
	return 'signupFailed';
};

const signUp = async () => {
	sending.value = true;
	outcome.value = null;
	try {
		await callApi(
			'POST',
			'/auth/signup',
			{ email: email.value },
			{ 'Accept-Language': language },
		);
		outcome.value = 'signupSent';
	} catch (error) {
		outcome.value = outcomeOfError(error);
	} finally {
		sending.value = false;
	}
};
</script>

<style scoped>
.signup-form {
  flex: 1;
}

.signup-label {
  font-size: 16px;
  font-weight: 500;
  display: block;
  margin-bottom: 4px;
}

.signup-text {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0 0 8px;
}

.signup-text a {
  color: var(--accent-primary);
}

.signup-row {
  display: flex;
  gap: 12px;
  margin-top: 12px;
}

.signup-button {
  padding: 8px 16px;
  font-size: 14px;
  font-weight: 500;
  border: 1px solid var(--accent-primary);
  border-radius: 6px;
  background: var(--accent-primary);
  color: white;
  cursor: pointer;
  flex-shrink: 0;
}

.signup-button:disabled {
  opacity: 0.6;
  cursor: default;
}

.signup-button:focus-visible {
  outline: none;
  box-shadow: 0 0 0 3px var(--shadow-primary);
}

.signup-status {
  font-size: 14px;
  margin: 8px 0 0;
  color: var(--text-secondary);
}

.signup-status.error {
  color: var(--error-text);
}
</style>

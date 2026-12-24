<template>
  <div v-if="loaded" class="signup">
    <form v-if="!sentTo" @submit.prevent="signUp">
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
    </form>
    <div role="status">
      <p v-if="sentTo" class="sent">
        <IconCircleCheck class="sent-check" aria-hidden="true" />
        {{ i18n.t('signupSentTitle') }} <strong>{{ sentTo }}</strong>
      </p>
      <p v-else-if="failure" class="signup-failure">{{ i18n.t(failure) }}</p>
    </div>
    <SignupCodeForm
      v-if="sentTo"
      :autofocus="signedUpHere"
      @saved="emit('saved')"
      @other-address="useOtherAddress"
    />
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { ApiError, callApi } from '@/utils/api';
import { i18n } from '@/utils/i18n';
import { logError } from '@/utils/logger';
import {
	readSignupAddress,
	rememberSignupAddress,
	startSignupSecret,
} from '@/utils/signupSecret';
import IconCircleCheck from '~icons/lucide/circle-check';
import SignupCodeForm from './SignupCodeForm.vue';

const emit = defineEmits<{ saved: [] }>();

type Failure = 'signupInvalidEmail' | 'signupTooManyAttempts' | 'signupFailed';

const language = document.documentElement.lang;
const privacyUrl =
	language === 'fr'
		? 'https://searchmark.ch/fr/privacy/'
		: 'https://searchmark.ch/privacy/';

const email = ref('');
const sending = ref(false);
const sentTo = ref<string | null>(null);
const loaded = ref(false);
const signedUpHere = ref(false);
const failure = ref<Failure | null>(null);

const failureOf = (error: unknown): Failure => {
	const status = error instanceof ApiError ? error.status : null;
	if (status === 400) return 'signupInvalidEmail';
	if (status === 429) return 'signupTooManyAttempts';
	logError('Signup failed', error);
	return 'signupFailed';
};

const signUp = async () => {
	sending.value = true;
	failure.value = null;
	try {
		await callApi(
			'POST',
			'/auth/signup',
			{ email: email.value, code_challenge: await startSignupSecret() },
			{ 'Accept-Language': language },
		);
		signedUpHere.value = true;
		sentTo.value = email.value;
		await rememberSignupAddress(email.value);
	} catch (error) {
		failure.value = failureOf(error);
	} finally {
		sending.value = false;
	}
};

const useOtherAddress = async () => {
	sentTo.value = null;
	await rememberSignupAddress(null);
};

const restoreSentState = async () => {
	sentTo.value = await readSignupAddress();
	loaded.value = true;
};
defineExpose({ restored: restoreSentState() });
</script>

<style scoped>
.signup {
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
  border: 1px solid var(--accent-fill);
  border-radius: 6px;
  background: var(--accent-fill);
  color: var(--accent-text);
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

.signup-failure {
  font-size: 14px;
  margin: 8px 0 0;
  color: var(--error-text);
}

.sent {
  display: flex;
  align-items: center;
  gap: 6px;
  margin: 0 0 12px;
  font-size: 14px;
  color: var(--text-primary);
}

.sent-check {
  flex-shrink: 0;
  font-size: 18px;
  color: var(--success);
}

.sent-check :deep(*) {
  stroke-dasharray: 64;
  animation: check-draw 0.6s ease-out backwards;
}

@keyframes check-draw {
  from {
    stroke-dashoffset: 64;
  }
}

@media (prefers-reduced-motion: reduce) {
  .sent-check :deep(*) {
    animation: none;
  }
}
</style>

<template>
  <div class="signup">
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
      <div v-if="sentTo" class="sent">
        <div class="sent-badge" aria-hidden="true">
          <IconSend class="sent-plane" />
          <span class="sent-ring" />
          <i
            v-for="spark in SPARKS"
            :key="spark.angle"
            class="sent-spark"
            :style="{ '--angle': spark.angle, '--color': spark.color }"
          />
          <svg class="sent-check" viewBox="0 0 64 64">
            <defs>
              <linearGradient id="sent-gradient" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0" stop-color="oklch(0.8 0.19 150)" />
                <stop offset="1" stop-color="oklch(0.62 0.15 178)" />
              </linearGradient>
            </defs>
            <circle cx="32" cy="32" r="30" fill="url(#sent-gradient)" />
            <path d="M20 33l9 9 16-18" />
          </svg>
        </div>
        <p class="sent-title">{{ i18n.t('signupSentTitle') }}</p>
        <p class="sent-address">{{ sentTo }}</p>
        <p class="signup-text sent-hint">{{ i18n.t('signupSentHint') }}</p>
        <button type="button" class="other-address" @click="sentTo = null">
          {{ i18n.t('signupOtherAddress') }}
        </button>
      </div>
      <p v-else-if="failure" class="signup-failure">{{ i18n.t(failure) }}</p>
    </div>
  </div>
</template>

<script lang="ts" setup>
import { ref } from 'vue';
import { ApiError, callApi } from '@/utils/api';
import { i18n } from '@/utils/i18n';
import { logError } from '@/utils/logger';
import { startSignupSecret } from '@/utils/signupSecret';
import IconSend from '~icons/lucide/send';

type Failure = 'signupInvalidEmail' | 'signupTooManyAttempts' | 'signupFailed';

const SPARK_COLORS = ['oklch(0.75 0.19 150)', 'var(--accent)', '#fbb034'];
const SPARKS = Array.from({ length: 12 }, (_, index) => ({
	angle: `${index * 30}deg`,
	color: SPARK_COLORS[index % SPARK_COLORS.length],
}));

const language = document.documentElement.lang;
const privacyUrl =
	language === 'fr'
		? 'https://searchmark.ch/fr/privacy/'
		: 'https://searchmark.ch/privacy/';

const email = ref('');
const sending = ref(false);
const sentTo = ref<string | null>(null);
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
		sentTo.value = email.value;
	} catch (error) {
		failure.value = failureOf(error);
	} finally {
		sending.value = false;
	}
};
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
  --start: 0.55s;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  padding: 12px 0 4px;
}

.sent-badge {
  position: relative;
  width: 64px;
  height: 64px;
  margin-bottom: 16px;
}

.sent-check {
  position: relative;
  display: block;
  filter: drop-shadow(0 6px 14px oklch(0.7 0.17 160 / 0.45));
  animation: badge-in 0.55s var(--start) cubic-bezier(0.34, 1.56, 0.64, 1) backwards;
}

.sent-check path {
  fill: none;
  stroke: white;
  stroke-width: 5;
  stroke-linecap: round;
  stroke-linejoin: round;
  stroke-dasharray: 40;
  animation: check-draw 0.35s calc(var(--start) + 0.3s) ease-out backwards;
}

.sent-ring {
  position: absolute;
  inset: 0;
  border: 2px solid var(--success);
  border-radius: 50%;
  opacity: 0;
  animation: ring-out 0.9s calc(var(--start) + 0.3s) ease-out;
}

.sent-spark {
  position: absolute;
  left: calc(50% - 3px);
  top: calc(50% - 3px);
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--color);
  opacity: 0;
  animation: spark-out 0.8s calc(var(--start) + 0.35s) cubic-bezier(0.15, 0.8, 0.3, 1);
}

.sent-spark:nth-child(odd) {
  width: 4px;
  height: 10px;
  border-radius: 2px;
}

.sent-plane {
  position: absolute;
  left: 16px;
  top: 16px;
  font-size: 32px;
  color: var(--accent-primary);
  opacity: 0;
  animation: plane-off 0.7s cubic-bezier(0.5, 0, 0.8, 0.4);
}

.sent-title {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 600;
  color: var(--text-primary);
}

.sent-address {
  margin: 0 0 10px;
  padding: 4px 12px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
  color: var(--success);
  background: color-mix(in oklch, var(--success) 12%, transparent);
}

.sent-hint {
  max-width: 360px;
  text-wrap: balance;
}

.sent-title,
.sent-address,
.sent-hint,
.other-address {
  animation: rise-in 0.45s calc(var(--start) + 0.45s) ease-out backwards;
}

.sent-address {
  animation-delay: calc(var(--start) + 0.55s);
}

.sent-hint,
.other-address {
  animation-delay: calc(var(--start) + 0.65s);
}

.other-address {
  margin-top: 4px;
  padding: 0;
  border: none;
  background: none;
  font-size: 14px;
  color: var(--accent-primary);
  text-decoration: underline;
  cursor: pointer;
}

@keyframes badge-in {
  from {
    transform: scale(0);
  }
}

@keyframes check-draw {
  from {
    stroke-dashoffset: 40;
  }
}

@keyframes ring-out {
  from {
    opacity: 0.7;
  }
  to {
    transform: scale(2.1);
    opacity: 0;
  }
}

@keyframes spark-out {
  0% {
    opacity: 1;
    transform: rotate(var(--angle)) translateY(-26px) scale(0.4);
  }
  70% {
    opacity: 1;
  }
  100% {
    opacity: 0;
    transform: rotate(var(--angle)) translateY(-62px) scale(1);
  }
}

@keyframes plane-off {
  0% {
    opacity: 0;
    transform: translate(-46px, 30px) scale(0.7);
  }
  25% {
    opacity: 1;
    transform: translate(0, 0) scale(1);
  }
  45% {
    opacity: 1;
    transform: translate(0, 0) scale(1);
  }
  100% {
    opacity: 0;
    transform: translate(150px, -110px) scale(0.5);
  }
}

@keyframes rise-in {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .sent * {
    animation: none;
  }
}
</style>

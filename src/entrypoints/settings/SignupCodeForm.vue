<template>
  <form class="code" @submit.prevent="trade">
    <label for="signup-code" class="code-label">{{ i18n.t('signupCodeLabel') }}</label>
    <p id="signup-code-hint" class="code-text">
      {{ i18n.t('signupCodeHint') }}
      <button type="button" class="other-address" @click="emit('otherAddress')">
        {{ i18n.t('signupOtherAddress') }}
      </button>
    </p>
    <p v-if="failure" id="signup-code-failure" class="code-failure" role="alert">
      {{ i18n.t(failure) }}
    </p>
    <p v-else-if="checking" class="code-text" role="status">{{ i18n.t('signupCodeChecking') }}</p>
    <div class="cells" :class="{ invalid: failure === 'signupCodeWrong' }">
      <span
        v-for="index in CODE_LENGTH"
        :key="index"
        class="cell"
        :class="{ active: focused && index - 1 === Math.min(code.length, CODE_LENGTH - 1) }"
        :style="{ '--index': index }"
        aria-hidden="true"
      />
      <input
        id="signup-code"
        ref="field"
        :value="code"
        class="cells-input"
        type="text"
        inputmode="numeric"
        autocomplete="one-time-code"
        pattern="\d{6}"
        required
        :aria-describedby="failure ? 'signup-code-hint signup-code-failure' : 'signup-code-hint'"
        :aria-invalid="failure === 'signupCodeWrong' ? 'true' : undefined"
        :readonly="checking"
        @input="keepDigits"
        @focus="focused = true"
        @blur="focused = false"
      >
    </div>
  </form>
</template>

<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import { apiKeyItem } from '@/utils/api';
import { i18n } from '@/utils/i18n';
import { type CodeFailure, tradeSignupCode } from '@/utils/signupSecret';

const CODE_LENGTH = 6;

const props = defineProps<{ autofocus: boolean }>();
const emit = defineEmits<{ saved: []; otherAddress: [] }>();

const field = ref<HTMLInputElement | null>(null);
const code = ref('');
const focused = ref(false);
const checking = ref(false);
const failure = ref<CodeFailure | null>(null);
let refusedCode: string | null = null;

const trade = async () => {
	if (checking.value || code.value.length !== CODE_LENGTH) return;
	// each trade spends one of the code's five tries
	if (code.value === refusedCode) return;
	checking.value = true;
	const outcome = await tradeSignupCode(code.value);
	checking.value = false;
	if ('failure' in outcome) {
		failure.value = outcome.failure;
		if (outcome.failure === 'signupCodeWrong') refusedCode = code.value;
		return;
	}
	emit('saved');
	await apiKeyItem.setValue(outcome.apiKey);
};

const keepDigits = (event: Event) => {
	const input = event.target as HTMLInputElement;
	code.value = input.value.replace(/\D/g, '').slice(0, CODE_LENGTH);
	input.value = code.value;
	if (code.value === refusedCode) return;
	failure.value = null;
	trade();
};

onMounted(() => {
	if (props.autofocus) field.value?.focus({ preventScroll: true });
});
</script>

<style scoped>
.code {
  --cell: 36px;
  --gap: 6px;
}

.code-label {
  display: block;
  margin-bottom: 4px;
  font-size: 16px;
  font-weight: 500;
  color: var(--text-primary);
}

.code-text {
  margin: 0;
  font-size: 14px;
  color: var(--text-secondary);
}

.code-text + .code-text {
  margin-top: 6px;
}

.other-address {
  padding: 0;
  border: none;
  background: none;
  font-size: 14px;
  color: var(--accent-primary);
  text-decoration: underline;
  cursor: pointer;
}

.code-failure {
  margin: 6px 0 0;
  font-size: 14px;
  color: var(--error-text);
}

.cells {
  position: relative;
  display: flex;
  gap: var(--gap);
  width: fit-content;
  margin-top: 12px;
  overflow: clip;
  padding: 3px;
}

.cell {
  box-sizing: border-box;
  width: var(--cell);
  height: 44px;
  border: 1px solid var(--border-primary);
  border-radius: 6px;
  background: var(--input-bg);
  animation: rise-in 0.35s calc(0.2s + var(--index) * 45ms) ease-out backwards;
}

.cell.active {
  border-color: var(--accent-primary);
  box-shadow: 0 0 0 3px var(--shadow-primary);
}

.cells.invalid .cell {
  border-color: var(--error-text);
}

/* One field drawn as six cells: its own outline and caret are replaced by the active cell. */
.cells-input {
  position: absolute;
  inset: 3px auto 3px 3px;
  /* one more cell than shown: the caret after the last digit must not scroll the text */
  width: calc(7 * (var(--cell) + var(--gap)));
  padding: 0 0 0 calc((var(--cell) - 1ch) / 2);
  border: none;
  outline: none;
  background: none;
  color: var(--text-primary);
  caret-color: transparent;
  font-family: ui-monospace, monospace;
  font-size: 20px;
  letter-spacing: calc(var(--cell) + var(--gap) - 1ch);
}

.code-label,
.code-text {
  animation: rise-in 0.4s 0.15s ease-out backwards;
}

@keyframes rise-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
}

@media (prefers-reduced-motion: reduce) {
  .code * {
    animation: none;
  }
}
</style>

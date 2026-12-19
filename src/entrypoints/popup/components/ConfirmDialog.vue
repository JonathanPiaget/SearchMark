<template>
  <Teleport to="body">
    <dialog
      v-if="isRendered"
      ref="dialog"
      class="dialog-container"
      :aria-labelledby="messageId"
      @cancel.prevent="handleCancel"
      @keydown.esc.prevent="handleCancel"
      @click.self="handleCancel"
    >
      <div class="dialog-content">
        <div :id="messageId" class="dialog-message">
          {{ message }}
        </div>
        <div class="dialog-actions">
          <button class="dialog-button cancel-button" @click="handleCancel">
            <span>{{ i18n.t('cancel') }}</span>
            <kbd class="key" aria-hidden="true">Esc</kbd>
          </button>
          <button
            class="dialog-button confirm-button"
            :class="{ primary: tone === 'primary' }"
            autofocus
            @click="handleConfirm"
          >
            <span>{{ confirmLabel ?? i18n.t('confirm') }}</span>
            <kbd class="key" aria-hidden="true">↵</kbd>
          </button>
        </div>
      </div>
    </dialog>
  </Teleport>
</template>

<script lang="ts" setup>
import { ref, toRef, useId } from 'vue';
import { useModalDialog } from '@/composables/useModalDialog';
import { i18n } from '@/utils/i18n';

interface Props {
	modelValue: boolean;
	message: string;
	confirmLabel?: string;
	tone?: 'danger' | 'primary';
}

interface Emits {
	(e: 'update:modelValue', value: boolean): void;
	(e: 'confirm'): void;
	(e: 'cancel'): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const dialog = ref<HTMLDialogElement>();
const messageId = useId();
const { isRendered } = useModalDialog(dialog, toRef(props, 'modelValue'));

const handleConfirm = () => {
	emit('update:modelValue', false);
	emit('confirm');
};

const handleCancel = () => {
	emit('update:modelValue', false);
	emit('cancel');
};
</script>

<style scoped>
.dialog-container::backdrop {
  background: rgba(0, 0, 0, 0.5);
  overflow: hidden;
  overscroll-behavior: contain;
  animation: fadeIn 0.15s ease;
}

@keyframes fadeIn {
  from {
    opacity: 0;
  }
  to {
    opacity: 1;
  }
}

.dialog-container {
  background: var(--bg-primary);
  border-radius: 12px;
  box-shadow: 0 12px 32px rgba(0, 0, 0, 0.3);
  max-width: 400px;
  width: 90%;
  padding: 0;
  border: none;
  overscroll-behavior: contain;
  animation: slideUp 0.2s ease;
  transition: background-color 0.2s ease;
}

@keyframes slideUp {
  from {
    transform: translateY(20px);
    opacity: 0;
  }
  to {
    transform: translateY(0);
    opacity: 1;
  }
}

.dialog-content {
  padding: 24px;
}

.dialog-message {
  font-size: 15px;
  color: var(--text-primary);
  line-height: 1.5;
  margin-bottom: 24px;
  text-align: center;
  white-space: pre-line;
  transition: color 0.2s ease;
}

.dialog-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

.dialog-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  transition: all 0.2s ease;
  flex: 1;
}

.cancel-button {
  background: var(--bg-tertiary);
  color: var(--text-primary);
  border: 1px solid var(--border-primary);
}

.cancel-button:hover {
  background: var(--bg-secondary);
  border-color: var(--accent-primary);
}

.cancel-button:active {
  transform: scale(0.98);
}

.confirm-button {
  background: linear-gradient(135deg, #cf3f2e 0%, #c0392b 100%);
  color: white;
  border: none;
}

.confirm-button:hover {
  background: linear-gradient(135deg, #c0392b 0%, #a93226 100%);
  box-shadow: 0 4px 12px rgba(231, 76, 60, 0.3);
}

.confirm-button.primary {
  background: var(--accent-fill);
  color: var(--accent-text);
}

.confirm-button.primary:hover {
  background: var(--accent-fill-hover);
  box-shadow: none;
}

.confirm-button:active {
  transform: scale(0.98);
}

.key {
  padding: 2px 6px;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 11px;
  font-weight: 600;
  line-height: 1;
  background: color-mix(in srgb, currentColor 12%, transparent);
  border: 1px solid color-mix(in srgb, currentColor 30%, transparent);
  border-radius: 5px;
}
</style>

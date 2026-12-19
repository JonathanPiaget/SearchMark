<template>
  <div class="search-view">
    <div v-if="!error" class="search-container">
      <div class="form-input search-box" @click="focus">
        <span v-if="scope" class="scope-chip" :title="scope.path">
          <IconFolder class="scope-icon" />
          <span class="scope-title">{{ scope.title }}</span>
          <button
            type="button"
            class="scope-clear"
            :title="i18n.t('clearScope')"
            :aria-label="i18n.t('clearScope')"
            @mousedown.prevent
            @click.stop="clearScope"
          >
            <IconX />
          </button>
        </span>
        <input
          ref="searchInputRef"
          v-model="query"
          type="text"
          class="search-input"
          :placeholder="scope ? i18n.t('searchInScope') : i18n.t('searchAll')"
          :aria-label="scope ? i18n.t('searchInFolder', { folder: scope.title }) : i18n.t('search')"
          @keydown.down.prevent="focusFirstBookmark"
          @keydown.backspace="onBackspace"
        >
        <button
          v-if="query"
          type="button"
          class="clear-button"
          @mousedown.prevent
          @click.stop="clearQuery"
          :title="i18n.t('clearSelection')"
          :aria-label="i18n.t('clearSelection')"
        >
          <IconX />
        </button>
      </div>
    </div>

    <div v-if="scopeId" class="search-options">
      <label class="checkbox-label">
        <input
          v-model="recursive"
          type="checkbox"
          class="checkbox-input"
        >
        <span class="checkbox-text">{{ i18n.t('includeSubfolders') }}</span>
      </label>
      <button
        v-if="openable.length"
        type="button"
        class="open-all"
        @click="requestOpenAll"
      >
        <IconExternalLink />
        {{ i18n.t('openAll', [openable.length]) }}
      </button>
    </div>

    <div v-if="refusedCount" class="open-all-failed" role="status">
      {{ i18n.t('openAllFailed', refusedCount) }}
    </div>

    <ConfirmDialog
      v-model="confirmOpenAllVisible"
      :message="i18n.t('confirmOpenAll', [openable.length])"
      :confirm-label="i18n.t('open')"
      tone="primary"
      @confirm="openAll"
    />

    <div v-if="error" class="error-message">
      {{ errorMessage }}
    </div>

    <BookmarkList
      ref="bookmarkListRef"
      v-if="!error"
      :results="results"
      :is-loading="isLoading"
      :empty-message="emptyMessage"
      @select="handleSelect"
      @bookmark-deleted="handleDeleted"
      @escape-top="focus"
    >
      <template #empty-action>
        <button
          v-if="query.trim() && !fuzzy"
          type="button"
          class="fuzzy-retry"
          @click="fuzzy = true"
        >
          {{ i18n.t('retryWithFuzzy') }}
        </button>
      </template>
    </BookmarkList>

    <div class="visually-hidden" role="status">{{ statusText }}</div>

    <div v-if="hiddenCount" class="more-results">
      {{ i18n.t('moreResults', hiddenCount) }}
    </div>
  </div>
</template>

<script lang="ts" setup>
import type { ComponentPublicInstance } from 'vue';
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import {
	isFolder,
	type SearchItem,
	useBookmarkBrowser,
} from '@/composables/useBookmarkBrowser';
import { useDelayedStatus } from '@/composables/useDelayedStatus';
import { useFolderTree } from '@/composables/useFolderTree';
import { i18n } from '@/utils/i18n';
import { openInBackgroundTabs } from '@/utils/tabs';
import IconExternalLink from '~icons/lucide/external-link';
import IconFolder from '~icons/lucide/folder';
import IconX from '~icons/lucide/x';
import BookmarkList from './BookmarkList.vue';
import ConfirmDialog from './ConfirmDialog.vue';

const CONFIRM_OPEN_ALL_FROM = 15;

const bookmarkListRef = ref<ComponentPublicInstance | null>(null);
const searchInputRef = ref<HTMLInputElement | null>(null);

const { folderMap, allFolders, loadFolders, refreshFolders } = useFolderTree();
const {
	scopeId,
	query,
	recursive,
	fuzzy,
	results,
	hiddenCount,
	openable,
	isLoading,
	error,
	init,
	remove,
} = useBookmarkBrowser(folderMap, allFolders);

const scope = computed(() => folderMap.value.get(scopeId.value));
const emptyMessage = computed(() => {
	if (query.value.trim())
		return i18n.t('noResultsFor', { query: query.value.trim() });
	return scopeId.value ? i18n.t('emptyFolderMessage') : i18n.t('typeToSearch');
});

const currentStatus = computed(() => {
	if (isLoading.value || error.value) return '';
	const count = results.value.length;
	if (!count) return emptyMessage.value;
	const shown = `${count} ${i18n.t('matches', count)}`;
	return hiddenCount.value
		? `${shown}, ${i18n.t('moreResults', hiddenCount.value)}`
		: shown;
});
const statusText = useDelayedStatus(currentStatus);

const errorMessage = computed(() => (error.value ? i18n.t(error.value) : ''));

const focus = () => {
	searchInputRef.value?.focus();
};

const focusBookmarkAt = (index: number) => {
	const rows: NodeListOf<HTMLElement> | undefined =
		bookmarkListRef.value?.$el?.querySelectorAll('.bookmark-info');
	rows?.[index]?.focus();
};

const focusFirstBookmark = () => focusBookmarkAt(0);

const clearQuery = () => {
	query.value = '';
	focus();
};

const clearScope = () => {
	scopeId.value = '';
	focus();
};

const onBackspace = (event: KeyboardEvent) => {
	if (!event.repeat && !query.value && scopeId.value) clearScope();
};

const handleSelect = (item: SearchItem) => {
	if (isFolder(item)) {
		scopeId.value = item.id;
		query.value = '';
		focus();
		return;
	}
	browser.tabs.create({ url: item.url, active: false });
};

const handleDeleted = async (id: string) => {
	const deletedIndex = results.value.findIndex(({ item }) => item.id === id);
	remove(id);
	await nextTick();
	if (results.value.length) {
		focusBookmarkAt(Math.min(deletedIndex, results.value.length - 1));
	} else {
		focus();
	}
	if (folderMap.value.has(id)) await refreshFolders();
};

const confirmOpenAllVisible = ref(false);
const refusedCount = ref(0);

const DOUBLE_CLICK_GUARD_MS = 500;
const isOpeningAll = ref(false);

const openAll = async () => {
	if (isOpeningAll.value) return;
	isOpeningAll.value = true;
	try {
		refusedCount.value = await openInBackgroundTabs(
			openable.value.map((bookmark) => bookmark.url),
		);
	} finally {
		setTimeout(() => {
			isOpeningAll.value = false;
		}, DOUBLE_CLICK_GUARD_MS);
	}
};

const requestOpenAll = () => {
	if (openable.value.length >= CONFIRM_OPEN_ALL_FROM) {
		confirmOpenAllVisible.value = true;
		return;
	}
	openAll();
};

watch([scopeId, query, recursive], () => {
	refusedCount.value = 0;
});

defineExpose({ focus });

onMounted(async () => {
	await loadFolders();
	await init();
});
</script>

<style scoped>
.search-view {
  display: flex;
  flex-direction: column;
  gap: 8px;
  min-height: 0;
  flex: 1;
  overflow: visible;
}

.error-message {
  padding: 12px;
  background: var(--error-bg);
  color: var(--error-text);
  border: 1px solid var(--error-border);
  border-radius: 6px;
  font-size: 13px;
  text-align: center;
}

.fuzzy-retry {
  margin-top: 8px;
  padding: 7px 14px;
  border: 1px solid var(--accent-primary);
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--accent-secondary);
  font: inherit;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
}

.fuzzy-retry:hover {
  background: var(--accent-fill);
  color: var(--accent-text);
}

.search-options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  min-height: 40px;
  padding: 6px 8px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  border-radius: 6px;
}

.open-all {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 9px;
  border: 1px solid var(--accent-primary);
  border-radius: 6px;
  background: var(--accent-soft);
  color: var(--text-primary);
  font: inherit;
  font-size: 12px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
}

.open-all:hover {
  background: var(--accent-fill);
  color: var(--accent-text);
}

.open-all-failed {
  padding: 6px 10px;
  background: var(--warning-bg);
  color: var(--warning-text);
  border: 1px solid var(--warning-border);
  border-radius: 6px;
  font-size: 12px;
}

.search-box {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 4px 8px;
  cursor: text;
}

.search-box .clear-button {
  position: static;
  transform: none;
  flex-shrink: 0;
  margin: -2px;
}

.search-box:has(.search-input:focus-visible) {
  outline-style: solid;
}

.search-input {
  flex: 1;
  min-width: 0;
  padding: 4px 4px;
  border: none;
  background: transparent;
  color: inherit;
  font: inherit;
  outline: none;
}

.scope-chip {
  display: inline-flex;
  align-items: center;
  gap: 4px;
  max-width: 50%;
  padding: 2px 6px;
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  border-radius: 4px;
  font-size: 12px;
  color: var(--text-primary);
  white-space: nowrap;
  flex-shrink: 0;
}

.scope-icon {
  width: 12px;
  height: 12px;
  flex-shrink: 0;
}

.scope-title {
  overflow: hidden;
  text-overflow: ellipsis;
}

.scope-clear {
  display: flex;
  padding: 0;
  border: none;
  background: none;
  color: var(--text-secondary);
  cursor: pointer;
}

.scope-clear svg {
  width: 10px;
  height: 10px;
}

.scope-clear:hover {
  color: var(--text-primary);
}

.more-results {
  padding: 8px 12px;
  text-align: center;
  font-size: 12px;
  color: var(--text-secondary);
  background: var(--bg-tertiary);
  border: 1px solid var(--border-primary);
  border-radius: 6px;
}
</style>

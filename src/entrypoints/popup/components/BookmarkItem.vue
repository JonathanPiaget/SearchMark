<template>
  <div
    class="bookmark-item"
    :class="{ 'folder-item': isFolder(item) }"
    role="listitem"
    @click="handleOpen"
    @keydown="handleArrowKeys"
  >
    <div
      class="bookmark-info"
      :role="isFolder(item) ? 'button' : 'link'"
      tabindex="0"
      :aria-label="accessibleName"
      :aria-describedby="isFolder(item) ? undefined : urlId"
      @keydown="handleActivationKey"
    >
      <div class="bookmark-header">
        <span class="bookmark-icon">
          <IconFolder v-if="isFolder(item)" />
          <IconBookOpen v-else />
        </span>
        <span class="bookmark-title" :title="item.title">
          <HighlightedText :text="item.title" :indexes="highlightIndexes" />
        </span>
      </div>
      <div v-if="!isFolder(item)" :id="urlId" class="bookmark-url" :title="item.url">
        <HighlightedText :text="item.url" :indexes="urlHighlightIndexes" />
      </div>
      <div v-if="path" class="bookmark-path" :title="path">
        {{ i18n.t('pathLabel') }} {{ path }}
      </div>
    </div>
    <button
      v-if="canDelete"
      class="delete-button"
      :disabled="isDeleting"
      :title="deleteLabel"
      :aria-label="deleteLabel"
      @click.stop="showConfirmDialog"
    >
      <IconLoader v-if="isDeleting" class="spin" />
      <IconTrash v-else />
    </button>

    <ConfirmDialog
      v-model="confirmDialogVisible"
      :message="confirmMessage"
      @confirm="handleConfirmDelete"
      @cancel="confirmDialogVisible = false"
    />
  </div>
</template>

<script lang="ts" setup>
import { computed, ref, useId } from 'vue';
import {
	countFolderContents,
	folderDeletionMessage,
	useBookmarkActions,
} from '@/composables/useBookmarkActions';
import { isFolder, type SearchItem } from '@/composables/useBookmarkBrowser';
import {
	type BookmarkFolder,
	useFolderTree,
} from '@/composables/useFolderTree';
import { i18n } from '@/utils/i18n';
import IconBookOpen from '~icons/lucide/book-open';
import IconFolder from '~icons/lucide/folder';
import IconLoader from '~icons/lucide/loader-circle';
import IconTrash from '~icons/lucide/trash-2';
import ConfirmDialog from './ConfirmDialog.vue';
import HighlightedText from './HighlightedText.vue';

interface Props {
	item: SearchItem;
	highlightIndexes?: readonly number[] | null;
	urlHighlightIndexes?: readonly number[];
}

const props = defineProps<Props>();

const emit = defineEmits<{
	open: [];
	deleted: [id: string];
	escapeTop: [];
}>();

const { isDeleting, deleteBookmark, deleteFolder } = useBookmarkActions();
const { parentPath, folderMap } = useFolderTree();
const confirmDialogVisible = ref(false);
const confirmMessage = ref('');

const isBrowserRoot = (folder: BookmarkFolder) =>
	!folderMap.value.get(folder.parentId ?? '')?.parentId;

const canDelete = computed(
	() => !isFolder(props.item) || !isBrowserRoot(props.item),
);

const path = computed(() =>
	isFolder(props.item) ? parentPath(props.item) : props.item.path,
);

const urlId = useId();

const accessibleName = computed(() =>
	[props.item.title, isFolder(props.item) ? i18n.t('folder') : '', path.value]
		.filter(Boolean)
		.join(', '),
);

const deleteLabel = computed(() =>
	isFolder(props.item) ? i18n.t('deleteFolder') : i18n.t('delete'),
);

const showConfirmDialog = async () => {
	confirmMessage.value = isFolder(props.item)
		? folderDeletionMessage(
				props.item.title,
				await countFolderContents(props.item.id),
			)
		: i18n.t('confirmDelete');
	confirmDialogVisible.value = true;
};

const handleConfirmDelete = async () => {
	const remove = isFolder(props.item) ? deleteFolder : deleteBookmark;
	await remove(props.item.id);
	emit('deleted', props.item.id);
};

const handleOpen = () => {
	if (!isFolder(props.item)) new URL(props.item.url);
	emit('open');
};

const handleActivationKey = (event: KeyboardEvent) => {
	const activates =
		event.key === 'Enter' || (event.key === ' ' && isFolder(props.item));
	if (!activates) return;
	event.preventDefault();
	handleOpen();
};

const focusRow = (row?: Element) =>
	row?.querySelector<HTMLElement>('.bookmark-info')?.focus();

const handleArrowKeys = (event: KeyboardEvent) => {
	if (confirmDialogVisible.value) return;

	if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
		const currentItem = event.currentTarget as HTMLElement;
		const allItems = Array.from(
			currentItem.parentElement?.querySelectorAll('.bookmark-item') || [],
		);
		const currentIndex = allItems.indexOf(currentItem);

		if (event.key === 'ArrowDown' && currentIndex < allItems.length - 1) {
			focusRow(allItems[currentIndex + 1]);
			event.preventDefault();
		} else if (event.key === 'ArrowUp' && currentIndex > 0) {
			focusRow(allItems[currentIndex - 1]);
			event.preventDefault();
		} else if (event.key === 'ArrowUp' && currentIndex === 0) {
			emit('escapeTop');
			event.preventDefault();
		}
	}
};
</script>

<style scoped>
.bookmark-item {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  background: var(--bg-secondary);
  border: 1px solid var(--border-primary);
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s ease;
  outline-offset: -2px;
}

.bookmark-item:hover,
.bookmark-item:has(.bookmark-info:focus) {
  background: var(--bg-tertiary);
  border-color: var(--accent-primary);
}

.bookmark-item:has(.bookmark-info:focus-visible) {
  outline-style: solid;
}

.bookmark-info:focus {
  outline: none;
}

.bookmark-info {
  flex: 1;
  min-width: 0;
}

.bookmark-header {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 4px;
}

.bookmark-icon {
  font-size: 14px;
  flex-shrink: 0;
}

.bookmark-title {
  font-size: 13px;
  font-weight: 600;
  color: var(--text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.2s ease;
}

.bookmark-url {
  font-size: 11px;
  color: var(--text-secondary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  margin-bottom: 2px;
  transition: color 0.2s ease;
}

.bookmark-path {
  font-size: 10px;
  color: var(--text-muted);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  transition: color 0.2s ease;
}

.delete-button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px;
  font-size: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  transition: background-color 0.2s ease;
  flex-shrink: 0;
}

.delete-button:hover:not(:disabled) {
  background: var(--bg-tertiary);
}

.delete-button:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

.spin {
  animation: spin 0.8s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}
</style>

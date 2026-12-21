<template>
  <template v-for="(part, index) in parts" :key="index">
    <span v-if="part.highlighted" class="highlight">{{ part.text }}</span>
    <span v-else>{{ part.text }}</span>
  </template>
</template>

<script lang="ts" setup>
import { computed } from 'vue';
import { highlightByIndexes } from '@/utils/highlight';

const props = defineProps<{
	text: string;
	indexes?: readonly number[] | null;
}>();

const parts = computed(() => highlightByIndexes(props.text, props.indexes));
</script>

<style scoped>
.highlight {
  background-color: var(--highlight-bg);
  color: var(--highlight-text);
  border-radius: 2px;
  padding: 0 1px;
}
</style>

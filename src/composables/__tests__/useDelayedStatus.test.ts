import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { nextTick, ref } from 'vue';
import { useDelayedStatus } from '@/composables/useDelayedStatus';

describe('useDelayedStatus', () => {
	beforeEach(() => {
		vi.useFakeTimers();
	});

	afterEach(() => {
		vi.useRealTimers();
	});

	it('publishes only the last text once typing pauses', async () => {
		const current = ref('');
		const status = useDelayedStatus(current);

		current.value = '3 matches';
		await nextTick();
		vi.advanceTimersByTime(200);
		current.value = '1 match';
		await nextTick();
		vi.advanceTimersByTime(399);
		expect(status.value).toBe('');

		vi.advanceTimersByTime(1);
		expect(status.value).toBe('1 match');
	});
});

<script setup lang="ts" generic="T extends string">
type FilterOption<T extends string> = {
  label: string;
  value: T;
};

const props = defineProps<{
  modelValue: T;
  options: readonly FilterOption<T>[];
  label: string;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: T];
}>();
</script>

<template>
  <div class="launch-filter-tabs" role="group" :aria-label="props.label">
    <button
      v-for="option in props.options"
      :key="option.value"
      type="button"
      class="launch-filter-tabs__option"
      :class="{ 'launch-filter-tabs__option--active': props.modelValue === option.value }"
      :aria-pressed="props.modelValue === option.value"
      @click="emit('update:modelValue', option.value)"
    >
      {{ option.label }}
    </button>
  </div>
</template>

<style scoped>
.launch-filter-tabs {
  display: flex;
  width: 100%;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.launch-filter-tabs__option {
  flex: 1 1 0;
  border: 0;
  border-right: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-muted);
  padding: 0.5rem 0.7rem;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.launch-filter-tabs__option:last-child {
  border-right: 0;
}

.launch-filter-tabs__option--active {
  background: var(--color-brand);
  color: #fff;
}

.launch-filter-tabs__option:focus-visible {
  position: relative;
  z-index: 1;
  outline: 2px solid var(--color-brand);
  outline-offset: -2px;
}
</style>

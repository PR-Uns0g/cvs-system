<script setup lang="ts">
import { useId } from "vue";

const props = defineProps<{
  eyebrow: string;
  title: string;
  searchLabel: string;
  placeholder: string;
  countLabel: string;
  modelValue: string;
  stackAt: "820" | "900";
  searchDisabled?: boolean;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();

const searchText = computed({
  get: () => props.modelValue,
  set: (value: string) => emit("update:modelValue", value),
});
const searchInputId = useId();
const searchInput = ref<HTMLInputElement | null>(null);
</script>

<template>
  <section class="panel-card">
    <div class="section-toolbar">
      <div class="section-header">
        <div>
          <p class="section-header__eyebrow">{{ props.eyebrow }}</p>
          <h2>{{ props.title }}</h2>
        </div>
      </div>

      <div :class="['table-search', `table-search--stack-${props.stackAt}`]">
        <div class="table-search__bar">
          <div class="mock-field">
            <label class="table-search__label" :for="searchInputId">{{ props.searchLabel }}</label>
            <div class="table-search__input">
              <input
                ref="searchInput"
                :id="searchInputId"
                v-model="searchText"
                class="mock-input"
                :placeholder="props.placeholder"
                :disabled="props.searchDisabled"
              />
              <button
                type="button"
                class="table-search__button"
                :aria-label="props.searchLabel"
                :title="props.searchLabel"
                :disabled="props.searchDisabled"
                @click="searchInput?.focus()"
              >
                <i class="pi pi-search" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <div v-if="$slots.filters" class="table-search__filters">
          <slot name="filters" />
        </div>
      </div>
    </div>

    <div class="search-list-panel__results">
      <slot name="results" />
    </div>
  </section>
</template>

<style scoped>
.section-toolbar {
  display: grid;
  gap: 1.25rem;
}

.section-toolbar>.section-header {
  margin-bottom: 0;
}

.table-search {
  display: grid;
  gap: 0.85rem;
}

.table-search__bar {
  width: 100%;
}

.table-search .mock-field {
  width: 100%;
}

.table-search__filters {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 0.75rem;
  border-top: 1px solid var(--color-border);
  padding-top: 0.75rem;
}

.table-search__label {
  color: var(--color-muted);
  font-size: var(--text-micro);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.table-search__input {
  display: flex;
}

.table-search__input .mock-input {
  min-width: 0;
  border-top-right-radius: 0;
  border-bottom-right-radius: 0;
}

.table-search__button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border);
  border-left: 0;
  border-radius: 0 var(--radius-sm) var(--radius-sm) 0;
  background: var(--color-brand);
  color: #fff;
  padding: 0 1rem;
  cursor: pointer;
}

.table-search__button:focus-visible {
  outline: 2px solid var(--color-brand);
  outline-offset: 2px;
}

.table-search__button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.search-list-panel__results {
  padding-top: 1em;
}

@media (max-width: 820px) {
  .table-search--stack-820 {
    gap: 0.65rem;
  }
}

@media (max-width: 900px) {
  .table-search--stack-900 {
    gap: 0.65rem;
  }
}
</style>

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
const filtersOpen = ref(false);
const isSearchDisabled = computed(() => props.searchDisabled || filtersOpen.value);
const toggleFilters = () => {
  if (filtersOpen.value) {
    filtersOpen.value = false;
  } else if (!searchText.value.trim()) {
    filtersOpen.value = true;
  }
};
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
                :disabled="isSearchDisabled"
              />
              <button
                v-if="searchText"
                type="button"
                class="table-search__clear-button"
                aria-label="Limpar busca"
                title="Limpar busca"
                :disabled="isSearchDisabled"
                @click="
                  searchText = '';
                  searchInput?.focus();
                "
              >
                <i class="pi pi-times" aria-hidden="true" />
              </button>
              <button
                type="button"
                class="table-search__button"
                :aria-label="props.searchLabel"
                :title="props.searchLabel"
                :disabled="isSearchDisabled"
                @click="searchInput?.focus()"
              >
                <i class="pi pi-search" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
        <div v-if="$slots.filters" class="table-search__filter-toggle">
          <button
            type="button"
            class="table-search__filter-button"
            :aria-expanded="filtersOpen"
            :disabled="searchText.trim().length > 0 && !filtersOpen"
            :class="{ 'table-search__filter-button--open': filtersOpen }"
            @click="toggleFilters"
          >
            <i :class="filtersOpen ? 'pi pi-eye-slash' : 'pi pi-eye'" aria-hidden="true" />
            <span>{{ filtersOpen ? "Fechar seção de filtros" : "Ver mais filtros" }}</span>
            <i
              :class="filtersOpen ? 'pi pi-chevron-up' : 'pi pi-chevron-down'"
              aria-hidden="true"
            />
          </button>
        </div>
        <div v-if="$slots.filters" v-show="filtersOpen" class="table-search__filters">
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
  display: grid;
  align-items: stretch;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 0.75rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-bg);
  padding: 0.85rem;
}

.table-search__filter-toggle {
  display: flex;
  border-top: 1px solid var(--color-border);
  padding-top: 0.7rem;
}

.table-search__filter-button {
  display: inline-flex;
  align-items: center;
  gap: 0.5rem;
  border: 1px solid var(--color-border);
  border-radius: 999px;
  background: var(--color-surface);
  color: var(--color-brand-strong);
  padding: 0.5rem 0.8rem;
  font-weight: 700;
  cursor: pointer;
  transition:
    background-color 0.18s ease,
    color 0.18s ease,
    border-color 0.18s ease;
}

.table-search__filter-button--open {
  border-color: var(--color-brand);
  background: var(--color-brand);
  color: #fff;
}

.table-search__filter-button:not(:disabled):hover {
  border-color: var(--color-brand);
  background: var(--color-brand);
  color: #fff;
}

.table-search__filter-button:disabled {
  background: var(--color-bg);
  color: var(--color-muted);
  cursor: not-allowed;
  opacity: 0.6;
}

.table-search__filter-button:focus-visible {
  outline: 2px solid var(--color-brand);
  outline-offset: 2px;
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

.table-search__input .mock-input:disabled {
  border-color: #cbd5e1;
  background: #e2e8f0;
  color: var(--color-muted);
  cursor: not-allowed;
  opacity: 1;
}

.table-search__input .mock-input:disabled::placeholder {
  color: #64748b;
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

.table-search__clear-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--color-border);
  border-left: 0;
  background: var(--color-surface);
  color: var(--color-muted);
  padding: 0 0.75rem;
  cursor: pointer;
}

.table-search__clear-button:focus-visible {
  outline: 2px solid var(--color-brand);
  outline-offset: 2px;
}

.table-search__clear-button:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.table-search__button:focus-visible {
  outline: 2px solid var(--color-brand);
  outline-offset: 2px;
}

.table-search__button:disabled {
  border-color: #cbd5e1;
  background: #e2e8f0;
  color: var(--color-muted);
  cursor: not-allowed;
  opacity: 1;
}

.search-list-panel__results {
  padding-top: 1em;
}

@media (max-width: 820px) {
  .table-search--stack-820 {
    gap: 0.65rem;
  }

  .table-search__filters {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .table-search--stack-900 {
    gap: 0.65rem;
  }

  .table-search__filters {
    grid-template-columns: 1fr;
  }
}
</style>

<script setup lang="ts">
import type { LaunchEntry } from "~/types/domain";

useHead({ title: "Lançamentos | CVS System" });

const {
  data: entries,
  pending,
  error,
  refresh,
} = await useLazyFetch<LaunchEntry[]>("/api/records", {
  default: () => [],
});
const showRecordForm = ref(false);
const toggleRecordForm = () => {
  showRecordForm.value = !showRecordForm.value;
};
</script>

<template>
  <AppPageShell eyebrow="Operação" title="Lançamentos"
    subtitle="Envie notas fiscais por XML ou registre lançamentos manualmente.">
    <template #actions>
      <div class="launch-actions">
        <button
          type="button"
          :class="
            showRecordForm ? 'secondary-action' : 'page-shell__cta page-shell__cta--finance'
          "
          @click="toggleRecordForm"
        >
          <i :class="showRecordForm ? 'pi pi-times' : 'pi pi-plus'" />
          <span>{{ showRecordForm ? "Fechar formulário" : "Novo lançamento" }}</span>
        </button>
      </div>
    </template>

    <LaunchRecordForm :visible="showRecordForm" @submitted="refresh" />

    <section class="panel-card filter-strip">
      <div class="filter-strip__item">
        <span>Período</span>
        <AppPeriodSelector disabled />
      </div>
    </section>

    <section v-if="error" class="panel-card launch-empty-hero">
      <AppEmptyState
        variant="void"
        stacked
        icon="pi pi-exclamation-triangle"
        title="Não foi possível carregar os lançamentos."
        description="Atualize a página para tentar novamente."
      />
    </section>

    <section
      v-else-if="!pending && !entries.length"
      class="panel-card launch-empty-hero"
    >
      <AppEmptyState
        variant="void"
        stacked
        icon="pi pi-receipt"
        title="Nenhum lançamento encontrado."
        description="Envie um XML ou registre um lançamento manual para começar."
      />
    </section>

    <LaunchEntriesList v-else :entries="entries" :pending="pending" />
  </AppPageShell>
</template>

<style scoped>
.launch-actions {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 0.75rem;
}

.launch-empty-hero {
  border: none;
  background: transparent;
  padding: 0;
}

.launch-stats {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

@media (max-width: 820px) {
  .launch-stats {
    grid-template-columns: 1fr;
  }
}
</style>

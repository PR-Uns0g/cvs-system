<script setup lang="ts">
import type { LaunchEntry, TaxDetail } from "~/types/domain";

const props = defineProps<{
  entries: LaunchEntry[];
  pending: boolean;
}>();

const search = ref("");
const period = ref<{ period_start: string; period_end: string; label: string } | null>(null);
const recordType = ref<"ALL" | LaunchEntry["type"]>("ALL");
const currentPage = ref(1);
const pageSize = 10;
const expandedDetailsId = ref<string | number | null>(null);
const downloadingEntryId = ref<string | number | null>(null);
const downloadError = ref("");

const currencyFormatter = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});
const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: "UTC",
});
const percentFormatter = new Intl.NumberFormat("pt-BR", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});
type AmountEmphasis = "low" | "medium" | "high";

const formatCurrency = (amount: number) => currencyFormatter.format(amount);
const formatDate = (date: string) => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? "—" : dateFormatter.format(parsed);
};
const formatRecordAmount = (entry: LaunchEntry) => {
  const sign = entry.direction === "LOSS" ? "−" : "";
  return `${sign}${formatCurrency(Math.abs(entry.amount))}`;
};
const formatRate = (rate: number | null) =>
  rate === null ? "—" : `${percentFormatter.format(rate)}%`;
const amountEmphasisByEntryId = computed(() => {
  const entriesByDirection: Record<LaunchEntry["direction"], LaunchEntry[]> = {
    GAIN: [],
    LOSS: [],
  };
  for (const entry of props.entries) {
    entriesByDirection[entry.direction].push(entry);
  }

  const emphasis = new Map<string | number, AmountEmphasis>();
  for (const entries of Object.values(entriesByDirection)) {
    const amounts = [...new Set(entries.map((entry) => Math.abs(entry.amount)))].sort(
      (left, right) => left - right,
    );
    const positionByAmount = new Map(amounts.map((amount, index) => [amount, index]));
    for (const entry of entries) {
      const position =
        amounts.length < 2
          ? 0.5
          : (positionByAmount.get(Math.abs(entry.amount)) ?? 0) / (amounts.length - 1);
      const level: AmountEmphasis =
        position < 1 / 3 ? "low" : position < 2 / 3 ? "medium" : "high";
      emphasis.set(entry.id, level);
    }
  }
  return emphasis;
});
const recordAmountClasses = (entry: LaunchEntry) => [
  "record-amount",
  `record-amount--${entry.direction.toLowerCase()}`,
  `record-amount--${amountEmphasisByEntryId.value.get(entry.id) ?? "medium"}`,
];
const hasDetails = (entry: LaunchEntry) =>
  Boolean(entry.taxes?.length || entry.description?.trim());
const hasInvoiceFile = (entry: LaunchEntry) => entry.hasInvoiceFile;
const periodOptions = ["all", "month", "30", "7", "quarter", "year"] as const;
const recordTypeOptions = [
  { label: "Todos", value: "ALL" },
  { label: "Manuais", value: "MANUAL" },
  { label: "Notas fiscais", value: "INVOICE" },
] as const;
const downloadInvoice = async (entry: LaunchEntry) => {
  downloadingEntryId.value = entry.id;
  downloadError.value = "";

  try {
    const xml = await $fetch<Blob>(
      `/api/records/${encodeURIComponent(String(entry.id))}/download`,
      { responseType: "blob" },
    );
    const downloadUrl = URL.createObjectURL(xml);
    const link = document.createElement("a");
    link.href = downloadUrl;
    link.download = `nf_${entry.date}_${entry.id}.xml`;
    link.hidden = true;
    document.body.append(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(downloadUrl), 1_000);
  } catch (error) {
    downloadError.value =
      error instanceof Error ? error.message : "Não foi possível baixar a nota fiscal.";
  } finally {
    downloadingEntryId.value = null;
  }
};

const filteredEntries = computed(() => {
  const term = search.value.trim().toLowerCase();
  return props.entries.filter((entry) => {
    if (recordType.value !== "ALL" && entry.type !== recordType.value) return false;

    if (period.value) {
      const entryDate = new Date(entry.date);
      if (Number.isNaN(entryDate.getTime())) return false;
      const dateKey = entryDate.toISOString().slice(0, 10);
      if (dateKey < period.value.period_start || dateKey > period.value.period_end) return false;
    }

    return (
      !term ||
      [
        formatDate(entry.date),
        entry.source,
        entry.description ?? "",
        entry.amount,
      ]
        .join(" ")
        .toLowerCase()
        .includes(term)
    );
  });
});
const hasNoFilteredEntries = computed(
  () =>
    (search.value.trim().length > 0 || period.value !== null || recordType.value !== "ALL") &&
    props.entries.length > 0 &&
    filteredEntries.value.length === 0,
);
const totalPages = computed(() => Math.max(1, Math.ceil(filteredEntries.value.length / pageSize)));
const paginatedEntries = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredEntries.value.slice(start, start + pageSize);
});
const totalNetAmount = computed(() =>
  filteredEntries.value.reduce(
    (total, entry) =>
      total + (entry.direction === "LOSS" ? -1 : 1) * Math.abs(entry.amount),
    0,
  ),
);
const totalTaxes = computed(() =>
  filteredEntries.value.reduce((total, entry) => total + (entry.taxesTotal ?? 0), 0),
);

watch(search, () => (currentPage.value = 1));
watch(period, () => (currentPage.value = 1));
watch(recordType, () => (currentPage.value = 1));
watch(filteredEntries, () => {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value;
});

const toggleDetails = (entryId: string | number) => {
  expandedDetailsId.value = expandedDetailsId.value === entryId ? null : entryId;
};
const previousPage = () => (currentPage.value = Math.max(1, currentPage.value - 1));
const nextPage = () => (currentPage.value = Math.min(totalPages.value, currentPage.value + 1));
const formatTotalRateOverInvoice = (entry: LaunchEntry) =>
  entry.taxesTotal === undefined || Math.abs(entry.amount) === 0
    ? "—"
    : `${percentFormatter.format((entry.taxesTotal / Math.abs(entry.amount)) * 100)}%`;
const formatRateOverInvoice = (tax: TaxDetail, amount: number) => {
  const revenue = Math.abs(amount);
  return revenue === 0
    ? "—"
    : `${percentFormatter.format((tax.amount / revenue) * 100)}%`;
};
</script>

<template>
  <AppSearchListPanel
    v-model="search"
    eyebrow="Listagem"
    title="Todos os lançamentos"
    search-label="Buscar lançamentos"
    placeholder="Pesquise por origem, descrição, data ou valor"
    :count-label="pending ? 'Carregando' : `${filteredEntries.length} registros`"
    stack-at="820"
    :search-disabled="Boolean(period)"
  >
    <template #filters>
      <label class="launch-period-filter">
        <span>Período</span>
        <AppPeriodSelector
          :available-options="[...periodOptions]"
          initial-option="all"
          :emit-on-mount="false"
          :disabled="Boolean(search.trim())"
          @change="period = $event"
        />
      </label>
      <fieldset class="record-type-filter">
        <legend>Tipo de lançamento</legend>
        <div class="record-type-filter__options">
          <button
            v-for="option in recordTypeOptions"
            :key="option.value"
            type="button"
            class="record-type-filter__option"
            :class="{ 'record-type-filter__option--active': recordType === option.value }"
            :aria-pressed="recordType === option.value"
            @click="recordType = option.value"
          >
            {{ option.label }}
          </button>
        </div>
      </fieldset>
    </template>
    <template #results>
      <p v-if="downloadError" class="download-error" role="alert">
        {{ downloadError }}
      </p>
      <AppEmptyState
        v-if="pending"
        variant="loading"
        icon="pi pi-spin pi-spinner"
        title="Carregando lançamentos..."
      />
      <AppEmptyState
        v-else-if="!filteredEntries.length"
        :variant="hasNoFilteredEntries ? 'search' : 'void'"
        icon="pi pi-receipt"
        :title="
          hasNoFilteredEntries
            ? 'Nenhum resultado para os filtros aplicados.'
            : 'Nenhum lançamento encontrado.'
        "
        :description="
          hasNoFilteredEntries
            ? 'Ajuste ou limpe os filtros para ver outros lançamentos.'
            : period
              ? 'Escolha outro período para consultar os lançamentos.'
            : 'Envie um XML para criar o primeiro lançamento.'
        "
      />

      <div v-else class="table-wrap">
        <table class="app-data-table launch-entries-table">
          <thead>
            <tr>
              <th>Data</th>
              <th>Origem / Contratante</th>
              <th class="launch-entries-table__numeric-heading">Valor</th>
              <th class="launch-entries-table__numeric-heading">Impostos (total)</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            <template v-for="(entry, entryIndex) in paginatedEntries" :key="entry.id">
              <tr :class="{ 'launch-entries-table__row--striped': entryIndex % 2 === 1 }">
                <td class="launch-entries-table__date">{{ formatDate(entry.date) }}</td>
                <td>{{ entry.source || "—" }}</td>
                <td>
                  <strong :class="recordAmountClasses(entry)">
                    {{ formatRecordAmount(entry) }}
                  </strong>
                </td>
                <td>
                  <strong
                    v-if="entry.taxesTotal !== undefined"
                    class="record-amount record-amount--tax"
                  >
                    {{ formatCurrency(entry.taxesTotal) }}
                  </strong>
                  <span v-else>—</span>
                </td>
                <td class="table-actions">
                  <button
                    v-if="hasDetails(entry)"
                    type="button"
                    class="table-action table-action--ghost table-action--icon"
                    :aria-label="expandedDetailsId === entry.id ? 'Ocultar detalhes' : 'Ver detalhes'"
                    :title="expandedDetailsId === entry.id ? 'Ocultar detalhes' : 'Ver detalhes'"
                    @click="toggleDetails(entry.id)"
                  >
                    <i
                      :class="expandedDetailsId === entry.id ? 'pi pi-eye-slash' : 'pi pi-eye'"
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    v-if="hasInvoiceFile(entry)"
                    type="button"
                    class="table-action table-action--ghost table-action--icon"
                    :aria-label="
                      downloadingEntryId === entry.id ? 'Baixando nota fiscal' : 'Baixar nota fiscal'
                    "
                    :title="
                      downloadingEntryId === entry.id ? 'Baixando nota fiscal' : 'Baixar nota fiscal'
                    "
                    :disabled="downloadingEntryId === entry.id"
                    @click="downloadInvoice(entry)"
                  >
                    <i
                      :class="
                        downloadingEntryId === entry.id
                          ? 'pi pi-spin pi-spinner'
                          : 'pi pi-download'
                      "
                      aria-hidden="true"
                    />
                  </button>
                  <span title="Excluir lançamento (indisponível)">
                    <button
                      type="button"
                      class="table-action table-action--danger table-action--icon"
                      aria-label="Excluir lançamento (indisponível)"
                      disabled
                    >
                      <i class="pi pi-trash" aria-hidden="true" />
                    </button>
                  </span>
                </td>
              </tr>
  
              <tr v-if="expandedDetailsId === entry.id">
                <td colspan="5" class="details-row">
                  <div class="inline-panel">
                    <section v-if="entry.taxes?.length" class="details-section">
                      <div>
                        <p class="section-header__eyebrow">Impostos</p>
                        <h3>Composição do total de impostos</h3>
                        <p class="tax-panel-summary">
                          <span class="tax-panel-summary__label">Alíquota total (sobre NF)</span>
                          <span class="tax-panel-summary__value">
                            {{ formatTotalRateOverInvoice(entry) }}
                          </span>
                          <span class="tax-panel-summary__hint">
                            Percentual do total de impostos em relação ao valor da sua nota.
                          </span>
                        </p>
                      </div>

                      <div class="tax-grid">
                        <article v-for="tax in entry.taxes" :key="tax.name" class="tax-card">
                          <p class="tax-card__name">{{ tax.name }}</p>
                          <strong class="tax-card__value">{{ formatCurrency(tax.amount) }}</strong>
                          <small v-if="tax.rate !== null" class="tax-card__declared">
                            Declarada: {{ formatRate(tax.rate) }}
                          </small>
                          <small class="tax-card__aliquota">
                            Alíquota: {{ formatRateOverInvoice(tax, entry.amount) }}
                          </small>
                        </article>
                      </div>
                    </section>

                    <section class="details-section">
                      <div>
                        <p class="section-header__eyebrow">Descrição</p>
                        <h3>Descrição da transação</h3>
                      </div>
                      <p class="transaction-description">
                        {{ entry.description?.trim() || "Sem descrição informada." }}
                      </p>
                    </section>
                  </div>
                </td>
              </tr>
            </template>
          </tbody>
          <tfoot>
            <tr>
              <th colspan="2" scope="row">Totais</th>
              <td>
                <span class="table-total__label">Valor líquido</span>
                <strong class="record-amount">{{ formatCurrency(totalNetAmount) }}</strong>
              </td>
              <td>
                <span class="table-total__label">Impostos</span>
                <strong class="record-amount record-amount--tax">
                  {{ formatCurrency(totalTaxes) }}
                </strong>
              </td>
              <td class="table-total__count">{{ filteredEntries.length }} registros</td>
            </tr>
          </tfoot>
        </table>
      </div>
  
      <div v-if="!pending && totalPages > 1" class="table-pagination">
        <button
          type="button"
          class="table-action table-action--ghost table-action--icon"
          aria-label="Página anterior"
          title="Página anterior"
          :disabled="currentPage === 1"
          @click="previousPage"
        >
          <i class="pi pi-angle-left" aria-hidden="true" />
        </button>
        <strong>Página {{ currentPage }} de {{ totalPages }}</strong>
        <button
          type="button"
          class="table-action table-action--ghost table-action--icon"
          aria-label="Próxima página"
          title="Próxima página"
          :disabled="currentPage === totalPages"
          @click="nextPage"
        >
          <i class="pi pi-angle-right" aria-hidden="true" />
        </button>
      </div>
    </template>
  </AppSearchListPanel>
</template>

<style scoped>
.download-error {
  margin: 0;
  border-radius: var(--radius-sm);
  background: rgba(220, 38, 38, 0.08);
  color: var(--color-error);
  padding: var(--space-3) var(--space-4);
}

.launch-period-filter {
  display: grid;
  width: min(15rem, 100%);
  gap: 0.4rem;
  color: var(--color-muted);
  font-size: var(--text-micro);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.record-type-filter {
  display: grid;
  min-width: 0;
  gap: 0.35rem;
  margin: 0;
  border: 0;
  padding: 0;
}

.record-type-filter legend {
  margin-bottom: 0.35rem;
  color: var(--color-muted);
  font-size: var(--text-micro);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.record-type-filter__options {
  display: inline-flex;
  width: fit-content;
  overflow: hidden;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
}

.record-type-filter__option {
  border: 0;
  border-right: 1px solid var(--color-border);
  background: transparent;
  color: var(--color-muted);
  padding: 0.45rem 0.7rem;
  font-size: 0.8rem;
  font-weight: 600;
  white-space: nowrap;
  cursor: pointer;
}

.record-type-filter__option:last-child {
  border-right: 0;
}

.record-type-filter__option--active {
  background: var(--color-brand);
  color: #fff;
}

.record-type-filter__option:focus-visible {
  position: relative;
  z-index: 1;
  outline: 2px solid var(--color-brand);
  outline-offset: -2px;
}

.record-amount {
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.record-amount--gain {
  color: var(--color-growth-strong);
}

.record-amount--loss {
  color: var(--color-error);
}

.record-amount--tax {
  color: #b91c1c;
  font-weight: 700;
}

.record-amount--low {
  font-size: 0.94rem;
  font-weight: 500;
}

.record-amount--medium {
  font-size: 1rem;
  font-weight: 700;
}

.record-amount--high {
  font-size: 1.08rem;
  font-weight: 800;
  letter-spacing: -0.02em;
}

.launch-entries-table {
  border: 1px solid var(--color-border);
  border-collapse: separate;
  border-radius: var(--radius-card);
  border-spacing: 0;
  background: var(--color-surface);
  overflow: hidden;
}

.launch-entries-table thead th {
  border-bottom: 0;
  background: var(--color-brand);
  color: #fff;
}

.launch-entries-table thead th + th,
.launch-entries-table tbody td + td,
.launch-entries-table tfoot td {
  border-left: 1px solid var(--color-border);
}

.launch-entries-table .launch-entries-table__numeric-heading {
  text-align: center;
}

.launch-entries-table__date {
  color: var(--color-muted);
  font-weight: 600;
}

.launch-entries-table__row--striped td {
  background: #f8fafc;
}

.launch-entries-table tbody tr:hover td {
  background: rgba(15, 45, 82, 0.06);
}

.table-action--icon {
  width: 2.4rem;
  height: 2.4rem;
  padding: 0;
  flex: 0 0 auto;
}

.table-actions > span {
  display: inline-flex;
}

.app-data-table tfoot th,
.app-data-table tfoot td {
  border-bottom: 0;
  background: var(--color-bg);
  font-weight: 700;
}

.table-total__label {
  display: block;
  margin-bottom: 0.25rem;
  color: var(--color-muted);
  font-size: 0.72rem;
  font-weight: 600;
  text-transform: uppercase;
}

.table-total__count {
  text-align: right !important;
  white-space: nowrap;
}

.table-action:disabled {
  cursor: not-allowed;
  opacity: 0.55;
}

.details-row td {
  padding: 0;
  border-bottom: 0;
}

.inline-panel {
  display: grid;
  gap: 1rem;
  border-radius: var(--radius-card);
  background: var(--color-bg);
  padding: var(--space-6);
}

.inline-panel h3 {
  margin: 0.35rem 0 0;
  font-size: 1.1rem;
}

.details-section {
  display: grid;
  gap: 0.75rem;
}

.transaction-description {
  margin: 0;
  line-height: 1.6;
  overflow-wrap: anywhere;
  white-space: pre-wrap;
}

.tax-panel-summary {
  display: grid;
  gap: 0.2rem;
  margin: var(--space-3) 0 0;
  padding: var(--space-3) var(--space-4);
  border-radius: var(--radius-sm);
  border: 1px solid var(--color-border);
  background: var(--color-surface);
}

.tax-panel-summary__label {
  margin: 0;
  font-size: 0.72rem;
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
  color: var(--color-muted);
}

.tax-panel-summary__value {
  font-size: 1.25rem;
  font-weight: 800;
  color: var(--color-text);
}

.tax-panel-summary__hint {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.45;
  color: var(--color-muted);
}

.tax-grid {
  display: grid;
  gap: 1rem;
  grid-template-columns: repeat(3, minmax(0, 1fr));
}

.tax-card {
  display: grid;
  gap: 0.35rem;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  padding: var(--space-4);
}

.tax-card__name,
.tax-card__value,
.tax-card__declared,
.tax-card__aliquota {
  margin: 0;
}

.tax-card__name,
.tax-card__declared,
.tax-card__aliquota {
  color: var(--color-muted);
}

.tax-card__name {
  font-weight: 600;
  color: var(--color-text);
}

.tax-card__value {
  font-size: 1.05rem;
}

.table-pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  margin-top: 1.25rem;
}

@media (max-width: 1100px) {
  .tax-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 820px) {
  .table-pagination {
    align-items: stretch;
    flex-direction: column;
  }
}
</style>

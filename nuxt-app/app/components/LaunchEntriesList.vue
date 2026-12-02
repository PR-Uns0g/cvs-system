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

type ValueFilterMode = "over" | "under" | "between";
type ValueFilterBoundary = "threshold" | "minimum" | "maximum";

const valueFilterMode = ref<ValueFilterMode>("between");
const valueFilterThreshold = ref(0);
const valueFilterMinimum = ref(0);
const valueFilterMaximum = ref(0);
const valueFilterTouched = ref(false);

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
type DirectionFilter = "ALL" | LaunchEntry["direction"];
type HeaderFilter = "source" | "direction";

const sourceFilter = ref<Set<string>>(new Set());
const directionFilter = ref<DirectionFilter>("ALL");
const openHeaderFilter = ref<HeaderFilter | null>(null);

const formatCurrency = (amount: number) => currencyFormatter.format(amount);
const formatDate = (date: string) => {
  const parsed = new Date(date);
  return Number.isNaN(parsed.getTime()) ? "—" : dateFormatter.format(parsed);
};
const signedAmount = (entry: LaunchEntry) =>
  (entry.direction === "LOSS" ? -1 : 1) * Math.abs(entry.amount);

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

const entryMatchesFilters = (entry: LaunchEntry, excludedFilter?: HeaderFilter) => {
  if (recordType.value !== "ALL" && entry.type !== recordType.value) return false;
  if (
    excludedFilter !== "direction" &&
    directionFilter.value !== "ALL" &&
    entry.direction !== directionFilter.value
  ) {
    return false;
  }
  if (
    excludedFilter !== "source" &&
    sourceFilter.value.size &&
    !sourceFilter.value.has(entry.source || "—")
  ) {
    return false;
  }

  const amount = signedAmount(entry);
  if (valueFilterMode.value === "over" && amount <= valueFilterThreshold.value) return false;
  if (valueFilterMode.value === "under" && amount >= valueFilterThreshold.value) return false;
  if (
    valueFilterMode.value === "between" &&
    (amount < valueFilterMinimum.value || amount > valueFilterMaximum.value)
  ) {
    return false;
  }

  if (period.value) {
    const entryDate = new Date(entry.date);
    if (Number.isNaN(entryDate.getTime())) return false;
    const dateKey = entryDate.toISOString().slice(0, 10);
    if (dateKey < period.value.period_start || dateKey > period.value.period_end) return false;
  }

  const term = search.value.trim().toLowerCase();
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
};
const sourceOptions = computed(() => {
  const sources = new Set(
    props.entries
      .filter((entry) => entryMatchesFilters(entry, "source"))
      .map((entry) => entry.source || "—"),
  );
  for (const selectedSource of sourceFilter.value) {
    sources.add(selectedSource);
  }

  return [...sources].sort((a, b) => a.localeCompare(b, "pt-BR"));
});
const directionFilterOptions = computed(() => {
  const directions = new Set(
    props.entries
      .filter((entry) => entryMatchesFilters(entry, "direction"))
      .map((entry) => entry.direction),
  );
  const options: { label: string; value: DirectionFilter }[] = [
    { label: "Ambos", value: "ALL" },
  ];
  if (directions.has("GAIN")) options.push({ label: "Ganhos", value: "GAIN" });
  if (directions.has("LOSS")) options.push({ label: "Perdas", value: "LOSS" });
  return options;
});
const sourceFilterActive = computed(
  () => sourceFilter.value.size > 0,
);
const sourceIsSelected = (source: string) => sourceFilter.value.has(source);
const toggleSource = (source: string) => {
  const selected = new Set(sourceFilter.value);
  if (selected.has(source)) {
    selected.delete(source);
  } else {
    selected.add(source);
  }
  sourceFilter.value = selected;
};
const toggleHeaderFilter = (filter: HeaderFilter) => {
  openHeaderFilter.value = openHeaderFilter.value === filter ? null : filter;
};
const amountRange = computed(() =>
  props.entries.reduce(
    (range, entry) => {
      const amount = signedAmount(entry);
      return {
        minimum: Math.min(range.minimum, amount),
        maximum: Math.max(range.maximum, amount),
      };
    },
    { minimum: Number.POSITIVE_INFINITY, maximum: Number.NEGATIVE_INFINITY },
  ),
);
const amountRangeBounds = computed(() =>
  props.entries.length
    ? amountRange.value
    : { minimum: 0, maximum: 0 },
);
const amountSliderDisabled = computed(
  () =>
    props.pending ||
    !props.entries.length ||
    amountRangeBounds.value.minimum === amountRangeBounds.value.maximum,
);
const clampAmount = (value: number) =>
  Math.min(
    amountRangeBounds.value.maximum,
    Math.max(amountRangeBounds.value.minimum, value),
  );
const updateAmountFilter = (boundary: ValueFilterBoundary, event: Event) => {
  const input = event.target as HTMLInputElement;
  const value = input.valueAsNumber;
  if (!Number.isFinite(value)) {
    const currentValue =
      boundary === "threshold"
        ? valueFilterThreshold.value
        : boundary === "minimum"
          ? valueFilterMinimum.value
          : valueFilterMaximum.value;
    input.value = String(currentValue);
    return;
  }

  valueFilterTouched.value = true;
  const clampedValue = clampAmount(value);
  if (boundary === "threshold") {
    valueFilterThreshold.value = clampedValue;
  } else if (boundary === "minimum") {
    valueFilterMinimum.value = Math.min(clampedValue, valueFilterMaximum.value);
  } else {
    valueFilterMaximum.value = Math.max(clampedValue, valueFilterMinimum.value);
  }
};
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
  return props.entries.filter((entry) => entryMatchesFilters(entry));
});
const hasNoFilteredEntries = computed(
  () =>
    (search.value.trim().length > 0 ||
      period.value !== null ||
      recordType.value !== "ALL" ||
      directionFilter.value !== "ALL" ||
      sourceFilterActive.value ||
      valueFilterMode.value !== "between" ||
      valueFilterMinimum.value !== amountRangeBounds.value.minimum ||
      valueFilterMaximum.value !== amountRangeBounds.value.maximum) &&
    props.entries.length > 0 &&
    filteredEntries.value.length === 0,
);

const totalPages = computed(() => Math.max(1, Math.ceil(filteredEntries.value.length / pageSize)));
const paginatedEntries = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return filteredEntries.value.slice(start, start + pageSize);
});

const totalNetAmount = computed(() =>
  filteredEntries.value.reduce((total, entry) => total + signedAmount(entry), 0),
);
const totalTaxes = computed(() =>
  filteredEntries.value.reduce((total, entry) => total + (entry.taxesTotal ?? 0), 0),
);

watch(search, () => (currentPage.value = 1));
watch(period, () => (currentPage.value = 1));
watch(recordType, () => (currentPage.value = 1));
watch(sourceFilter, () => (currentPage.value = 1));
watch(directionFilter, () => (currentPage.value = 1));
watch(
  amountRangeBounds,
  ({ minimum, maximum }) => {
    if (!props.entries.length) return;
    if (!valueFilterTouched.value) {
      valueFilterThreshold.value = minimum;
      valueFilterMinimum.value = minimum;
      valueFilterMaximum.value = maximum;
      return;
    }

    valueFilterThreshold.value = clampAmount(valueFilterThreshold.value);
    valueFilterMinimum.value = clampAmount(valueFilterMinimum.value);
    valueFilterMaximum.value = clampAmount(valueFilterMaximum.value);
    if (valueFilterMinimum.value > valueFilterMaximum.value) {
      valueFilterMinimum.value = valueFilterMaximum.value;
    }
  },
  { immediate: true },
);
watch(
  [valueFilterMode, valueFilterThreshold, valueFilterMinimum, valueFilterMaximum],
  () => (currentPage.value = 1),
);
watch(filteredEntries, () => {
  if (currentPage.value > totalPages.value) currentPage.value = totalPages.value;
});

const toggleDetails = (entryId: string | number) => {
  expandedDetailsId.value = expandedDetailsId.value === entryId ? null : entryId;
};

const previousPage = () => (currentPage.value = Math.max(1, currentPage.value - 1));
const nextPage = () => (currentPage.value = Math.min(totalPages.value, currentPage.value + 1));

const formatTotalRateOverInvoice = (entry: LaunchEntry) => {
  return entry.taxesTotal === undefined || Math.abs(entry.amount) === 0
    ? "—"
    : `${percentFormatter.format((entry.taxesTotal / Math.abs(entry.amount)) * 100)}%`;
}
const formatRateOverInvoice = (tax: TaxDetail, amount: number) => {
  const revenue = Math.abs(amount);
  return revenue === 0
    ? "—"
    : `${percentFormatter.format((tax.amount / revenue) * 100)}%`;
};
</script>

<template>
  <AppSearchListPanel v-model="search" eyebrow="Listagem" title="Todos os lançamentos" search-label="Buscar lançamentos"
    placeholder="Pesquise por origem, descrição, data ou valor"
    :count-label="pending ? 'Carregando' : `${filteredEntries.length} registros`" stack-at="820"
    :search-disabled="Boolean(period)">
    <template #filters>
      <label class="launch-period-filter">
        <span>Período</span>
        <AppPeriodSelector :available-options="[...periodOptions]" initial-option="all" :emit-on-mount="false"
          :disabled="Boolean(search.trim())" @change="period = $event" />
      </label>
      <fieldset class="record-type-filter">
        <legend>Tipo de lançamento</legend>
        <div class="record-type-filter__options">
          <button v-for="option in recordTypeOptions" :key="option.value" type="button"
            class="record-type-filter__option"
            :class="{ 'record-type-filter__option--active': recordType === option.value }"
            :aria-pressed="recordType === option.value" @click="recordType = option.value">
            {{ option.label }}
          </button>
        </div>
      </fieldset>
      <fieldset class="amount-filter" :disabled="pending || !props.entries.length">
        <legend>Valor</legend>
        <div class="amount-filter__header">
          <label class="amount-filter__mode">
            <span>Modo</span>
            <select v-model="valueFilterMode" class="amount-filter__mode-select" @change="valueFilterTouched = true">
              <option value="between">Entre</option>
              <option value="over">Acima de</option>
              <option value="under">Abaixo de</option>
            </select>
          </label>
          <small class="amount-filter__range">
            {{ formatCurrency(amountRangeBounds.minimum) }}
            a
            {{ formatCurrency(amountRangeBounds.maximum) }}
          </small>
        </div>

        <div class="amount-filter__values">
          <template v-if="valueFilterMode === 'between'">
            <div class="amount-filter__value">
              <span>Mínimo</span>
              <input type="range" :min="amountRangeBounds.minimum" :max="valueFilterMaximum" step="0.01"
                :value="valueFilterMinimum" aria-label="Ajustar valor mínimo" :disabled="amountSliderDisabled"
                @input="updateAmountFilter('minimum', $event)" />
              <input type="number" :min="amountRangeBounds.minimum" :max="valueFilterMaximum" step="0.01"
                :value="valueFilterMinimum" aria-label="Valor mínimo" :disabled="amountSliderDisabled"
                @input="updateAmountFilter('minimum', $event)" />
            </div>
            <div class="amount-filter__value">
              <span>Máximo</span>
              <input type="range" :min="valueFilterMinimum" :max="amountRangeBounds.maximum" step="0.01"
                :value="valueFilterMaximum" aria-label="Ajustar valor máximo" :disabled="amountSliderDisabled"
                @input="updateAmountFilter('maximum', $event)" />
              <input type="number" :min="valueFilterMinimum" :max="amountRangeBounds.maximum" step="0.01"
                :value="valueFilterMaximum" aria-label="Valor máximo" :disabled="amountSliderDisabled"
                @input="updateAmountFilter('maximum', $event)" />
            </div>
          </template>
          <div v-else class="amount-filter__value">
            <span>{{ valueFilterMode === "over" ? "Acima de" : "Abaixo de" }}</span>
            <input type="range" :min="amountRangeBounds.minimum" :max="amountRangeBounds.maximum" step="0.01"
              :value="valueFilterThreshold" aria-label="Ajustar valor limite" :disabled="amountSliderDisabled"
              @input="updateAmountFilter('threshold', $event)" />
            <input type="number" :min="amountRangeBounds.minimum" :max="amountRangeBounds.maximum" step="0.01"
              :value="valueFilterThreshold" aria-label="Valor limite" :disabled="amountSliderDisabled"
              @input="updateAmountFilter('threshold', $event)" />
          </div>
        </div>
      </fieldset>
    </template>
    <template #results>
      <p v-if="downloadError" class="download-error" role="alert">
        {{ downloadError }}
      </p>
      <AppEmptyState v-if="pending" variant="loading" icon="pi pi-spin pi-spinner" title="Carregando lançamentos..." />
      <AppEmptyState v-else-if="!filteredEntries.length" :variant="hasNoFilteredEntries ? 'search' : 'void'"
        icon="pi pi-receipt" :title="hasNoFilteredEntries
          ? 'Nenhum resultado para os filtros aplicados.'
          : 'Nenhum lançamento encontrado.'
          " :description="hasNoFilteredEntries
            ? 'Ajuste ou limpe os filtros para ver outros lançamentos.'
            : period
              ? 'Escolha outro período para consultar os lançamentos.'
              : 'Envie um XML para criar o primeiro lançamento.'
            " />

      <div v-else class="table-wrap">
        <table class="app-data-table launch-entries-table">
          <thead>
            <tr>
              <th>Data</th>
              <th class="table-heading-filter" :class="{ 'table-heading-filter--open': openHeaderFilter === 'source' }">
                <div class="table-heading-filter__header">
                  <span>Origem / Contratante</span>
                  <button type="button" class="table-heading-filter__button"
                    :class="{ 'table-heading-filter__button--active': sourceFilterActive }"
                    aria-label="Filtrar por origem ou contratante" title="Filtrar por origem ou contratante"
                    :aria-expanded="openHeaderFilter === 'source'" @click="toggleHeaderFilter('source')">
                    <i class="pi pi-filter" aria-hidden="true" />
                  </button>
                </div>
                <div v-if="openHeaderFilter === 'source'" class="table-heading-filter__popover" role="group"
                  aria-label="Selecionar origens ou contratantes">
                  <p v-if="sourceFilter.size === 0" class="table-heading-filter__selection-hint">
                    Nenhuma origem selecionada: todas serão exibidas.
                  </p>
                  <div v-if="sourceOptions.length" class="table-heading-filter__source-list">
                    <label v-for="source in sourceOptions" :key="source" class="table-heading-filter__source-option">
                      <input type="checkbox" :checked="sourceIsSelected(source)" @change="toggleSource(source)" />
                      <span>{{ source }}</span>
                    </label>
                  </div>
                  <p v-else class="table-heading-filter__empty">Nenhuma origem disponível.</p>
                </div>
              </th>
              <th class="launch-entries-table__numeric-heading table-heading-filter table-heading-filter--center"
                :class="{ 'table-heading-filter--open': openHeaderFilter === 'direction' }">
                <div class="table-heading-filter__header table-heading-filter__header--center">
                  <span>Valor</span>
                  <button type="button" class="table-heading-filter__button"
                    :class="{ 'table-heading-filter__button--active': directionFilter !== 'ALL' }"
                    aria-label="Filtrar ganhos ou perdas" title="Filtrar ganhos ou perdas"
                    :aria-expanded="openHeaderFilter === 'direction'" @click="toggleHeaderFilter('direction')">
                    <i class="pi pi-filter" aria-hidden="true" />
                  </button>
                </div>
                <div v-if="openHeaderFilter === 'direction'"
                  class="table-heading-filter__popover table-heading-filter__popover--right" role="group"
                  aria-label="Filtrar por ganhos ou perdas">
                  <button v-for="option in directionFilterOptions" :key="option.value" type="button"
                    class="table-heading-filter__direction-option" :class="[
                      `table-heading-filter__direction-option--${option.value.toLowerCase()}`,
                      {
                        'table-heading-filter__direction-option--active':
                          directionFilter === option.value,
                      },
                    ]" :aria-pressed="directionFilter === option.value" @click="
                      directionFilter = option.value;
                    openHeaderFilter = null;
                    ">
                    {{ option.label }}
                  </button>
                </div>
              </th>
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
                  <strong v-if="entry.taxesTotal !== undefined" class="record-amount record-amount--tax">
                    {{ formatCurrency(entry.taxesTotal) }}
                  </strong>
                  <span v-else>—</span>
                </td>
                <td class="table-actions">
                  <button v-if="hasDetails(entry)" type="button"
                    class="table-action table-action--ghost table-action--icon"
                    :aria-label="expandedDetailsId === entry.id ? 'Ocultar detalhes' : 'Ver detalhes'"
                    :title="expandedDetailsId === entry.id ? 'Ocultar detalhes' : 'Ver detalhes'"
                    @click="toggleDetails(entry.id)">
                    <i :class="expandedDetailsId === entry.id ? 'pi pi-eye-slash' : 'pi pi-eye'" aria-hidden="true" />
                  </button>
                  <button v-if="hasInvoiceFile(entry)" type="button"
                    class="table-action table-action--ghost table-action--icon" :aria-label="downloadingEntryId === entry.id ? 'Baixando nota fiscal' : 'Baixar nota fiscal'
                      " :title="downloadingEntryId === entry.id ? 'Baixando nota fiscal' : 'Baixar nota fiscal'
                        " :disabled="downloadingEntryId === entry.id" @click="downloadInvoice(entry)">
                    <i :class="downloadingEntryId === entry.id
                      ? 'pi pi-spin pi-spinner'
                      : 'pi pi-download'
                      " aria-hidden="true" />
                  </button>
                  <span title="Excluir lançamento (indisponível)">
                    <button type="button" class="table-action table-action--danger table-action--icon"
                      aria-label="Excluir lançamento (indisponível)" disabled>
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
        <button type="button" class="table-action table-action--ghost table-action--icon" aria-label="Página anterior"
          title="Página anterior" :disabled="currentPage === 1" @click="previousPage">
          <i class="pi pi-angle-left" aria-hidden="true" />
        </button>
        <strong>Página {{ currentPage }} de {{ totalPages }}</strong>
        <button type="button" class="table-action table-action--ghost table-action--icon" aria-label="Próxima página"
          title="Próxima página" :disabled="currentPage === totalPages" @click="nextPage">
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

.amount-filter {
  display: grid;
  width: min(34rem, 100%);
  gap: 0.4rem;
  margin: 0;
  border: 0;
  padding: 0;
}

.amount-filter legend {
  margin-bottom: 0.35rem;
  color: var(--color-muted);
  font-size: var(--text-micro);
  font-weight: 600;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.amount-filter__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 0.75rem;
}

.amount-filter__mode {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--color-muted);
  font-size: 0.78rem;
  font-weight: 600;
}

.amount-filter__mode-select {
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text);
  padding: 0.4rem 0.55rem;
  font: inherit;
}

.amount-filter__range {
  color: var(--color-muted);
  font-size: 0.72rem;
  font-variant-numeric: tabular-nums;
  white-space: nowrap;
}

.amount-filter__values {
  display: grid;
  gap: 0.45rem;
}

.amount-filter__value {
  display: grid;
  align-items: center;
  grid-template-columns: 3.7rem minmax(4rem, 1fr) 6.5rem;
  gap: 0.5rem;
  color: var(--color-muted);
  font-size: 0.75rem;
  font-weight: 600;
}

.amount-filter__value input[type="range"] {
  width: 100%;
  margin: 0;
  accent-color: var(--color-brand);
}

.amount-filter__value input[type="number"] {
  width: 100%;
  min-width: 0;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  color: var(--color-text);
  padding: 0.35rem 0.45rem;
  font: inherit;
  font-variant-numeric: tabular-nums;
}

.amount-filter__value input:focus-visible,
.amount-filter__mode-select:focus-visible {
  outline: 2px solid var(--color-brand);
  outline-offset: 2px;
}

.amount-filter:disabled {
  opacity: 0.6;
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

.launch-entries-table thead th+th,
.launch-entries-table tbody td+td,
.launch-entries-table tfoot td {
  border-left: 1px solid var(--color-border);
}

.launch-entries-table .launch-entries-table__numeric-heading {
  text-align: center;
}

.table-heading-filter {
  position: relative;
}

.table-heading-filter--open {
  z-index: 10;
}

.table-heading-filter__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 0.5rem;
}

.table-heading-filter__header--center {
  position: relative;
  justify-content: center;
}

.table-heading-filter__header--center .table-heading-filter__button {
  position: absolute;
  right: 0;
}

.table-heading-filter__button {
  display: inline-flex;
  width: 1.8rem;
  height: 1.8rem;
  flex: 0 0 auto;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  padding: 0;
  cursor: pointer;
}

.table-heading-filter__button:hover,
.table-heading-filter__button--active {
  border-color: #fff;
  background: #fff;
  color: var(--color-brand);
}

.table-heading-filter__button:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

.table-heading-filter__popover {
  position: absolute;
  z-index: 20;
  top: calc(100% + 0.45rem);
  left: 0;
  width: min(17rem, calc(100vw - 3rem));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16);
  color: var(--color-text);
  padding: 0.75rem;
  text-align: left;
}

.table-heading-filter__popover--right {
  right: 0;
  left: auto;
  width: 12rem;
}

.table-heading-filter__source-list {
  display: grid;
  max-height: 14rem;
  gap: 0.1rem;
  overflow-y: auto;
}

.table-heading-filter__selection-hint {
  margin: 0 0 0.5rem;
  color: var(--color-muted);
  font-size: 0.72rem;
}

.table-heading-filter__source-option {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  border-radius: var(--radius-sm);
  color: var(--color-text);
  padding: 0.35rem 0.25rem;
  font-size: 0.82rem;
  cursor: pointer;
}

.table-heading-filter__source-option:hover {
  background: var(--color-bg);
}

.table-heading-filter__source-option input {
  flex: 0 0 auto;
  margin: 0.15rem 0 0;
  accent-color: var(--color-brand);
}

.table-heading-filter__source-option span {
  overflow-wrap: anywhere;
}

.table-heading-filter__empty {
  margin: 0.65rem 0 0;
  color: var(--color-muted);
  font-size: 0.8rem;
}

.table-heading-filter__direction-option {
  width: 100%;
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  padding: 0.5rem 0.65rem;
  text-align: left;
  font-weight: 700;
  cursor: pointer;
}

.table-heading-filter__direction-option+.table-heading-filter__direction-option {
  margin-top: 0.35rem;
}

.table-heading-filter__direction-option--gain {
  color: var(--color-growth-strong);
}

.table-heading-filter__direction-option--loss {
  color: var(--color-error);
}

.table-heading-filter__direction-option--active.table-heading-filter__direction-option--all {
  border-color: var(--color-brand);
  background: rgba(15, 45, 82, 0.08);
  color: var(--color-brand-strong);
}

.table-heading-filter__direction-option--active.table-heading-filter__direction-option--gain {
  border-color: var(--color-growth-strong);
  background: rgba(22, 163, 74, 0.1);
}

.table-heading-filter__direction-option--active.table-heading-filter__direction-option--loss {
  border-color: var(--color-error);
  background: rgba(220, 38, 38, 0.08);
}

.table-heading-filter__source-option input:focus-visible,
.table-heading-filter__direction-option:focus-visible {
  outline: 2px solid var(--color-brand);
  outline-offset: 2px;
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

.table-actions>span {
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

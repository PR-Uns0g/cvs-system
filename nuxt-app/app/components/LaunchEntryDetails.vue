<script setup lang="ts">
import type { LaunchEntry, TaxDetail } from "~/types/domain";
import { formatCurrency, formatPercentage } from "~/utils/formatters";

const props = defineProps<{
  entry: LaunchEntry;
}>();

const formatRate = (rate: number | null) =>
  rate === null ? "—" : formatPercentage(rate);

const formatTotalRateOverInvoice = () => {
  const { entry } = props;
  return entry.taxesTotal === undefined || Math.abs(entry.amount) === 0
    ? "—"
    : formatPercentage((entry.taxesTotal / Math.abs(entry.amount)) * 100);
};

const formatRateOverInvoice = (tax: TaxDetail) => {
  const revenue = Math.abs(props.entry.amount);
  return revenue === 0
    ? "—"
    : formatPercentage((tax.amount / revenue) * 100);
};
</script>

<template>
  <div class="inline-panel">
    <section v-if="entry.taxes?.length" class="details-section">
      <div>
        <p class="section-header__eyebrow">Impostos</p>
        <h3>Composição do total de impostos</h3>
        <p class="tax-panel-summary">
          <span class="tax-panel-summary__label">Alíquota total (sobre NF)</span>
          <span class="tax-panel-summary__value">
            {{ formatTotalRateOverInvoice() }}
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
            Alíquota: {{ formatRateOverInvoice(tax) }}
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
</template>

<style scoped>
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

@media (max-width: 1100px) {
  .tax-grid {
    grid-template-columns: 1fr;
  }
}
</style>

<script setup lang="ts">
withDefaults(
  defineProps<{
    label: string
    value: string
    detail: string
    icon?: string
    tone?: "default" | "success" | "highlight" | "warn" | "danger" | "dark"
  }>(),
  {
    icon: "pi pi-chart-line",
    tone: "default",
  },
);
</script>

<template>
  <article :class="['stat-card', `stat-card--${tone}`]">
    <div class="stat-card__icon">
      <i :class="icon" />
    </div>

    <div class="stat-card__body">
      <p>{{ label }}</p>
      <strong>{{ value }}</strong>
      <small>{{ detail }}</small>
    </div>
  </article>
</template>

<style scoped>
.stat-card {
  display: flex;
  align-items: flex-start;
  min-width: 0;
  gap: var(--space-4);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: var(--shadow-soft);
  padding: var(--space-6);
}

.stat-card__icon {
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  place-items: center;
  border-radius: var(--radius-sm);
  background: rgba(15, 45, 82, 0.08);
  color: var(--color-brand);
}

.stat-card__body {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: var(--space-1);
}

.stat-card__body p,
.stat-card__body strong,
.stat-card__body small {
  margin: 0;
}

.stat-card__body p {
  color: var(--color-muted);
  font-size: var(--text-caption);
  font-weight: 600;
}

.stat-card__body strong {
  color: var(--color-text);
  font-size: 1.75rem;
  font-variant-numeric: tabular-nums;
  font-weight: 700;
  line-height: 1.15;
}

.stat-card__body small {
  color: var(--color-muted);
  font-size: var(--text-caption);
  line-height: 1.45;
}

.stat-card--highlight,
.stat-card--dark {
  border-color: var(--color-brand);
  background: var(--color-brand);
  color: #fff;
}

.stat-card--highlight .stat-card__body strong,
.stat-card--dark .stat-card__body strong {
  color: #fff;
}

.stat-card--highlight .stat-card__icon,
.stat-card--dark .stat-card__icon {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}

.stat-card--highlight .stat-card__body p,
.stat-card--highlight .stat-card__body small,
.stat-card--dark .stat-card__body p,
.stat-card--dark .stat-card__body small {
  color: rgba(255, 255, 255, 0.72);
}

.stat-card--warn {
  background: var(--color-surface);
}

.stat-card--warn .stat-card__icon {
  background: rgba(245, 158, 11, 0.12);
  color: #92400E;
}

.stat-card--danger {
  background: var(--color-surface);
}

.stat-card--danger .stat-card__icon {
  background: rgba(220, 38, 38, 0.1);
  color: var(--color-error);
}

.stat-card--success {
  background: var(--color-surface);
}

.stat-card--success .stat-card__icon {
  background: rgba(16, 185, 129, 0.12);
  color: var(--color-success);
}
</style>

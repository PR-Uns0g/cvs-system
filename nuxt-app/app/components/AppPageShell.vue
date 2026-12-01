<script setup lang="ts">
defineProps<{
  eyebrow?: string
  title: string
  subtitle: string
}>()
</script>

<template>
  <section class="page-shell">
    <header class="page-shell__header">
      <div class="page-shell__intro">
        <p v-if="eyebrow" class="page-shell__eyebrow">{{ eyebrow }}</p>
        <h1>{{ title }}</h1>
        <p>{{ subtitle }}</p>
      </div>

      <div v-if="$slots.actions" class="page-shell__actions">
        <slot name="actions" />
      </div>
    </header>

    <div class="page-shell__body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.page-shell {
  display: flex;
  flex-direction: column;
  gap: var(--space-8);
}

.page-shell__header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: var(--space-6);
}

.page-shell__intro {
  max-width: 50rem;
}

.page-shell__eyebrow {
  display: flex;
  align-items: center;
  gap: var(--space-2);
  margin: 0 0 var(--space-2);
  color: var(--color-muted);
  font-size: var(--text-micro);
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.page-shell__eyebrow::before {
  width: 0.75rem;
  height: 0.125rem;
  border-radius: 999px;
  background: var(--color-growth);
  content: "";
}

.page-shell__intro h1 {
  margin: 0;
  color: var(--color-text);
  font-size: clamp(2rem, 2vw + 1rem, var(--text-h1));
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.15;
}

.page-shell__intro p {
  margin: var(--space-2) 0 0;
  max-width: 42rem;
  color: var(--color-muted);
  font-size: var(--text-body);
  line-height: 1.5;
}

.page-shell__actions {
  display: flex;
  align-items: center;
  gap: var(--space-3);
}

.page-shell__body {
  display: flex;
  flex-direction: column;
  gap: var(--space-6);
}

@media (max-width: 900px) {
  .page-shell__header {
    align-items: stretch;
    flex-direction: column;
  }

  .page-shell__actions {
    flex-wrap: wrap;
  }
}
</style>

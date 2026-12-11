<script setup lang="ts">
withDefaults(defineProps<{
  title: string
  description?: string
  eyebrow?: string
}>(), {
  eyebrow: "Seu fluxo financeiro",
  description: "",
});
</script>

<template>
  <header class="app-header">
    <div class="app-header__copy">
      <p class="app-header__eyebrow">{{ eyebrow }}</p>
      <h1>{{ title }}</h1>
      <p v-if="description" class="app-header__description">{{ description }}</p>
    </div>

    <AppAddAction />
  </header>
</template>

<style scoped>
.app-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--space-6);
  margin-bottom: var(--space-8);
}

.app-header__copy {
  min-width: 0;
}

.app-header__eyebrow,
.app-header__description {
  margin: 0;
}

.app-header__eyebrow {
  color: var(--color-growth-strong);
  font-size: var(--text-micro);
  font-weight: 700;
  letter-spacing: 0.04em;
  text-transform: uppercase;
}

.app-header h1 {
  margin: var(--space-1) 0 0;
  color: var(--color-brand);
  font-size: clamp(1.6rem, 2vw + 1rem, var(--text-h1));
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.15;
}

.app-header__description {
  margin-top: var(--space-2);
  color: var(--color-muted);
  font-size: var(--text-caption);
  line-height: 1.5;
}

@media (max-width: 520px) {
  .app-header {
    align-items: flex-start;
    gap: var(--space-3);
  }

  .app-header__eyebrow {
    font-size: 0.65rem;
  }

  .app-header h1 {
    font-size: 1.5rem;
  }

  .app-header__description {
    max-width: 17rem;
    font-size: var(--text-micro);
  }

  :deep(.app-add-action__trigger) {
    min-height: 2.75rem;
    padding: 0.65rem 0.75rem;
  }
}
</style>

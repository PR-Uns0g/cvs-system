<script setup lang="ts">
type EmptyStateVariant = "void" | "loading" | "search" | "report";

const props = withDefaults(
  defineProps<{
    icon: string;
    title: string;
    description?: string;
    variant?: EmptyStateVariant;
    stacked?: boolean;
    panel?: boolean;
    link?: {
      to: string;
      label: string;
    };
  }>(),
  {
    stacked: false,
    panel: false,
  },
);

const classes = computed(() => [
  "empty-state",
  props.variant && `empty-state--${props.variant}`,
  {
    "empty-state--stacked": props.stacked,
    "empty-state--panel": props.panel,
    "panel-card": props.panel,
  },
]);
</script>

<template>
  <component :is="props.panel ? 'section' : 'div'" :class="classes">
    <i :class="props.icon" />
    <div>
      <strong>{{ props.title }}</strong>
      <p v-if="props.description">{{ props.description }}</p>
      <NuxtLink v-if="props.link" :to="props.link.to" class="empty-state__link">
        {{ props.link.label }}
      </NuxtLink>
    </div>
  </component>
</template>

<style scoped>
.empty-state {
  display: flex;
  align-items: center;
  gap: 1rem;
  border-radius: 1.35rem;
  padding: 1.35rem 1.25rem;
}

.empty-state i {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2.75rem;
  height: 2.75rem;
  border-radius: 999px;
  font-size: 1.25rem;
  flex-shrink: 0;
}

.empty-state strong,
.empty-state p {
  margin: 0;
}

.empty-state p {
  margin-top: 0.35rem;
  color: var(--color-muted);
  line-height: 1.5;
}

.empty-state__link {
  display: inline-block;
  margin-top: 0.65rem;
  font-weight: 700;
  color: var(--color-brand-strong);
  text-decoration: underline;
  text-underline-offset: 0.18em;
}

.empty-state--void {
  flex-direction: column;
  align-items: flex-start;
  border: 1px dashed var(--color-border);
  background: var(--color-bg);
  color: var(--color-text);
}

.empty-state--void i,
.empty-state--loading i,
.empty-state--search i,
.empty-state--report i {
  background: rgba(15, 45, 82, 0.08);
  color: var(--color-brand);
}

.empty-state--void strong {
  color: var(--color-text);
}

.empty-state--void p {
  color: var(--color-muted);
}

.empty-state--loading,
.empty-state--search {
  border: 1px solid var(--color-border);
  background: var(--color-bg);
}

.empty-state--report {
  flex-direction: column;
  align-items: flex-start;
  border: 1px dashed var(--color-border);
  background: var(--color-bg);
}

.empty-state--stacked {
  flex-direction: column;
  align-items: flex-start;
}

.empty-state--panel {
  border: 1px dashed var(--color-border);
  background: var(--color-surface);
}

@media (max-width: 720px) {
  .empty-state {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>

<script setup lang="ts">
defineProps<{
  text: string;
}>();
</script>

<template>
  <span class="app-tooltip">
    <slot />
    <span class="app-tooltip__content" role="tooltip">{{ text }}</span>
  </span>
</template>

<style scoped>
.app-tooltip {
  position: relative;
  display: inline-flex;
  flex: 0 0 auto;
}

.app-tooltip__content {
  position: absolute;
  z-index: 30;
  bottom: calc(100% + 0.45rem);
  left: 50%;
  width: max-content;
  max-width: min(16rem, calc(100vw - 2rem));
  transform: translate(-50%, 0.2rem);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: var(--radius-sm);
  background: var(--color-brand-strong);
  box-shadow: 0 4px 12px rgba(15, 23, 42, 0.18);
  color: #fff;
  padding: 0.35rem 0.55rem;
  font-size: 0.72rem;
  font-weight: 600;
  line-height: 1.3;
  text-align: center;
  white-space: normal;
  opacity: 0;
  visibility: hidden;
  pointer-events: none;
  transition:
    opacity 0.15s ease,
    transform 0.15s ease,
    visibility 0.15s ease;
}

.app-tooltip:hover .app-tooltip__content,
.app-tooltip:focus-within .app-tooltip__content {
  transform: translate(-50%, 0);
  opacity: 1;
  visibility: visible;
}

@media (prefers-reduced-motion: reduce) {
  .app-tooltip__content {
    transition: none;
  }
}
</style>

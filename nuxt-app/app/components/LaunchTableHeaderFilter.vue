<script setup lang="ts">
type FilterTone = "neutral" | "gain" | "loss";

const props = withDefaults(
  defineProps<{
    label: string;
    popupLabel: string;
    open: boolean;
    active?: boolean;
    disabled?: boolean;
    placement?: "left" | "right";
    compact?: boolean;
    tone?: FilterTone;
  }>(),
  {
    active: false,
    disabled: false,
    placement: "left",
    tone: "neutral",
  },
);

const emit = defineEmits<{
  toggle: [];
  close: [];
}>();

const rootElement = ref<HTMLElement | null>(null);

const closeOnOutsidePointer = (event: PointerEvent) => {
  const target = event.target;
  if (
    !props.open ||
    !(target instanceof Node) ||
    rootElement.value?.contains(target)
  ) {
    return;
  }

  emit("close");
};

watch(
  () => props.disabled,
  (disabled) => {
    if (disabled && props.open) emit("close");
  },
);

onMounted(() => {
  document.addEventListener("pointerdown", closeOnOutsidePointer);
});

onBeforeUnmount(() => {
  document.removeEventListener("pointerdown", closeOnOutsidePointer);
});
</script>

<template>
  <div
    ref="rootElement"
    class="launch-table-header-filter"
    :class="{ 'launch-table-header-filter--open': props.open }"
  >
    <button
      type="button"
      class="launch-table-header-filter__button"
      :class="[
        { 'launch-table-header-filter__button--active': props.active },
        `launch-table-header-filter__button--${props.tone}`,
      ]"
      :aria-label="props.label"
      :title="props.label"
      :aria-expanded="props.open"
      :disabled="props.disabled"
      @click="emit('toggle')"
    >
      <i class="pi pi-filter" aria-hidden="true" />
    </button>
    <div
      v-if="props.open"
      class="launch-table-header-filter__popover"
      :class="[
        `launch-table-header-filter__popover--${props.placement}`,
        { 'launch-table-header-filter__popover--compact': props.compact },
      ]"
      role="group"
      :aria-label="props.popupLabel"
    >
      <slot />
    </div>
  </div>
</template>

<style scoped>
.launch-table-header-filter {
  position: relative;
  z-index: 1;
  display: inline-flex;
  flex: 0 0 auto;
}

.launch-table-header-filter--open {
  z-index: 20;
}

.launch-table-header-filter__button {
  display: inline-flex;
  width: 1.8rem;
  height: 1.8rem;
  align-items: center;
  justify-content: center;
  border: 1px solid rgba(255, 255, 255, 0.35);
  border-radius: var(--radius-sm);
  background: rgba(255, 255, 255, 0.1);
  color: #fff;
  padding: 0;
  cursor: pointer;
}

.launch-table-header-filter__button:hover,
.launch-table-header-filter__button--active {
  border-color: #fff;
  background: #fff;
  color: var(--color-brand);
}

.launch-table-header-filter__button--gain.launch-table-header-filter__button--active {
  border-color: #86efac;
  background: #dcfce7;
  color: #166534;
}

.launch-table-header-filter__button--loss.launch-table-header-filter__button--active {
  border-color: #fca5a5;
  background: #fee2e2;
  color: #991b1b;
}

.launch-table-header-filter__button:focus-visible {
  outline: 2px solid #fff;
  outline-offset: 2px;
}

.launch-table-header-filter__button:disabled {
  border-color: rgba(255, 255, 255, 0.18);
  background: rgba(15, 23, 42, 0.2);
  color: rgba(255, 255, 255, 0.45);
  cursor: not-allowed;
  opacity: 0.7;
}

.launch-table-header-filter__popover {
  position: absolute;
  z-index: 20;
  top: calc(100% + 0.45rem);
  width: min(17rem, calc(100vw - 3rem));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.16);
  color: var(--color-text);
  padding: 0.75rem;
  text-align: left;
}

.launch-table-header-filter__popover--left {
  left: 0;
}

.launch-table-header-filter__popover--right {
  right: 0;
}

.launch-table-header-filter__popover--compact {
  width: 12rem;
}
</style>

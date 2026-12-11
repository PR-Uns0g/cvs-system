<script setup lang="ts">
const isOpen = ref(false);
const root = ref<HTMLElement | null>(null);
const trigger = ref<HTMLButtonElement | null>(null);
const route = useRoute();

const closeOptions = () => {
  isOpen.value = false;
};

const handleDocumentClick = (event: MouseEvent) => {
  if (event.target instanceof Node && !root.value?.contains(event.target)) {
    closeOptions();
  }
};

const handleEscape = (event: KeyboardEvent) => {
  if (event.key === "Escape" && isOpen.value) {
    closeOptions();
    trigger.value?.focus();
  }
};

watch(() => route.fullPath, closeOptions);

onMounted(() => {
  document.addEventListener("click", handleDocumentClick);
  document.addEventListener("keydown", handleEscape);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleDocumentClick);
  document.removeEventListener("keydown", handleEscape);
});
</script>

<template>
  <div ref="root" class="app-add-action">
    <button
      ref="trigger"
      type="button"
      class="app-add-action__trigger"
      aria-haspopup="dialog"
      :aria-expanded="isOpen"
      aria-controls="app-add-action-options"
      @click="isOpen = !isOpen"
    >
      <i class="pi pi-plus" aria-hidden="true" />
      <span>Adicionar</span>
    </button>

    <section
      v-if="isOpen"
      id="app-add-action-options"
      class="app-add-action__panel"
      role="dialog"
      aria-labelledby="app-add-action-title"
    >
      <div class="app-add-action__panel-heading">
        <p>Organize seu fluxo financeiro</p>
        <h2 id="app-add-action-title">O que você precisa registrar?</h2>
      </div>

      <ul class="app-add-action__options">
        <li class="app-add-action__option">
          <span class="app-add-action__icon app-add-action__icon--income" aria-hidden="true">
            <i class="pi pi-dollar" />
          </span>
          <span class="app-add-action__copy">
            <strong>Um valor a receber</strong>
            <small>Importe uma nota fiscal ou registre manualmente.</small>
          </span>
          <span class="app-add-action__badge">Em breve</span>
        </li>

        <li class="app-add-action__option">
          <span class="app-add-action__icon app-add-action__icon--expense" aria-hidden="true">
            <i class="pi pi-receipt" />
          </span>
          <span class="app-add-action__copy">
            <strong>Uma despesa a pagar</strong>
            <small>Registre uma conta, imposto ou outro compromisso.</small>
          </span>
          <span class="app-add-action__badge">Em breve</span>
        </li>
      </ul>
    </section>
  </div>
</template>

<style scoped>
.app-add-action {
  position: relative;
  flex: 0 0 auto;
}

.app-add-action__trigger {
  display: inline-flex;
  min-height: 3rem;
  align-items: center;
  justify-content: center;
  gap: var(--space-2);
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--color-growth-strong);
  box-shadow: var(--shadow-soft);
  color: #fff;
  cursor: pointer;
  font-weight: 700;
  padding: 0.75rem 1rem;
}

.app-add-action__trigger:hover,
.app-add-action__trigger[aria-expanded="true"] {
  background: var(--color-growth-strong);
}

.app-add-action__trigger i {
  font-size: 0.9rem;
}

.app-add-action__panel {
  position: absolute;
  top: calc(100% + 0.75rem);
  right: 0;
  z-index: 80;
  width: min(25rem, calc(100vw - 2rem));
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: 0 12px 32px rgba(15, 23, 42, 0.14);
  padding: var(--space-4);
}

.app-add-action__panel-heading p,
.app-add-action__panel-heading h2 {
  margin: 0;
}

.app-add-action__panel-heading p {
  color: var(--color-growth-strong);
  font-size: var(--text-micro);
  font-weight: 700;
}

.app-add-action__panel-heading h2 {
  margin-top: var(--space-1);
  font-size: 1rem;
  letter-spacing: -0.01em;
}

.app-add-action__options {
  display: grid;
  gap: var(--space-2);
  margin: var(--space-4) 0 0;
  padding: 0;
  list-style: none;
}

.app-add-action__option {
  display: flex;
  align-items: center;
  gap: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-bg);
  padding: var(--space-3);
  cursor: default;
}

.app-add-action__icon {
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  flex: 0 0 auto;
  place-items: center;
  border-radius: var(--radius-sm);
  font-size: 1rem;
}

.app-add-action__icon--income {
  background: rgba(0, 168, 107, 0.1);
  color: var(--color-growth-strong);
  border: 1px solid var(--color-growth-strong);
}

.app-add-action__icon--expense {
  background: rgba(99, 18, 18, 0.1);
  color: var(--color-error);
  border: 1px solid var(--color-error);
}

.app-add-action__copy {
  display: grid;
  min-width: 0;
  flex: 1;
  gap: 0.2rem;
}

.app-add-action__copy strong {
  font-size: var(--text-caption);
}

.app-add-action__copy small {
  color: var(--color-muted);
  font-size: var(--text-micro);
  line-height: 1.4;
}

.app-add-action__badge {
  flex: 0 0 auto;
  border-radius: 999px;
  background: #fff;
  color: var(--color-muted);
  font-size: 0.65rem;
  font-weight: 700;
  padding: 0.25rem 0.45rem;
}

@media (max-width: 520px) {
  .app-add-action__panel {
    right: -0.25rem;
  }

  .app-add-action__option {
    align-items: flex-start;
  }

  .app-add-action__badge {
    margin-left: auto;
  }
}
</style>

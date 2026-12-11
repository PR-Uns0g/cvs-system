<script setup lang="ts">
definePageMeta({
  layout: "default",
  pageTitle: "Visão geral",
  pageDescription: "Acompanhe o que vai entrar, o que precisa sair e o que fica disponível.",
});

useHead({
  title: "Em construção | CVS System",
});
</script>

<template>
  <section class="construction-page">
    <div class="construction-card">
      <div class="construction-card__brand">
        <AppBrandMark />
        <strong>CVS System</strong>
      </div>

      <div class="construction-card__message" role="status">
        <span class="construction-card__icon" aria-hidden="true">
          <i class="pi pi-wrench" />
        </span>
        <p class="construction-card__eyebrow">Estamos em uma nova fase</p>
        <h1>Uma nova experiência está sendo construída</h1>
        <p>
          Estamos redesenhando o CVS System para facilitar o acompanhamento de
          compromissos financeiros, recebimentos, impostos e fluxo de caixa com mais
          clareza.
        </p>
      </div>

      <form method="post" action="/api/auth/logout">
        <button class="construction-card__action" type="submit">
          Sair da conta
        </button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.construction-page {
  display: grid;
  place-items: center;
  background: var(--color-border);
  width: 100%;
  min-height: 100vh;
}

.construction-card {
  max-width: 34rem;
  gap: var(--space-8);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-dialog);
  background: var(--color-surface);
  box-shadow: var(--shadow-soft);
  padding: clamp(1.5rem, 5vw, 3rem);
}

.construction-card__brand {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  color: var(--color-brand);
  font-size: var(--text-h3);
}

.construction-card__brand :deep(.brand-mark) {
  width: 3.5rem;
}

.construction-card__message {
  display: grid;
  justify-items: start;
  gap: var(--space-3);
  margin-bottom: var(--space-6);
}

.construction-card__message h1,
.construction-card__message p {
  margin: 0;
}

.construction-card__icon {
  display: grid;
  width: 3rem;
  height: 3rem;
  place-items: center;
  border-radius: 50%;
  background: rgba(15, 45, 82, 0.08);
  color: var(--color-brand);
  font-size: 1.25rem;
}

.construction-card__eyebrow {
  color: var(--color-growth-strong);
  font-size: var(--text-micro);
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.construction-card__message h1 {
  color: var(--color-text);
  font-size: var(--text-h2);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.construction-card__message > p:last-child {
  color: var(--color-muted);
  line-height: 1.6;
}

.construction-card form {
  margin: 0;
}

.construction-card__action {
  width: 100%;
  min-height: 3rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--color-brand);
  color: #fff;
  cursor: pointer;
  font-weight: 700;
  padding: 0.75rem 1rem;
}

.construction-card__action:hover {
  background: var(--color-brand-strong);
}
</style>

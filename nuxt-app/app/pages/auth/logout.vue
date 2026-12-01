<script setup lang="ts">
definePageMeta({
  layout: "auth",
});

useHead({
  title: "Sessão encerrada | CVS System",
});
</script>

<template>
  <section class="login-page auth-page">
    <div class="login-card auth-completion">
      <div class="login-card__brand">
        <AppBrandMark />
        <div>
          <strong>CVS System</strong>
          <p>Clareza para acompanhar notas, faturamento e relatórios.</p>
        </div>
      </div>

      <div class="auth-completion__message" role="status">
        <span class="auth-completion__icon" aria-hidden="true">
          <i class="pi pi-check" />
        </span>
        <p class="auth-page__eyebrow">Sessão encerrada</p>
        <h1>Você saiu da sua conta</h1>
        <p>Seu acesso foi encerrado com segurança.</p>
      </div>

      <NuxtLink to="/auth/login" class="page-shell__cta auth-completion__action">
        Entrar novamente
      </NuxtLink>
    </div>
  </section>
</template>

<style scoped>
.auth-completion__message {
  display: grid;
  justify-items: start;
  gap: var(--space-3);
}

.auth-completion__message h1,
.auth-completion__message p {
  margin: 0;
}

.auth-completion__message h1 {
  color: var(--color-text);
  font-size: var(--text-h2);
  font-weight: 600;
  letter-spacing: -0.02em;
  line-height: 1.2;
}

.auth-completion__message > p:last-child {
  color: var(--color-muted);
  line-height: 1.5;
}

.auth-completion__icon {
  display: grid;
  width: 3rem;
  height: 3rem;
  place-items: center;
  border-radius: 50%;
  background: rgba(16, 185, 129, 0.12);
  color: var(--color-success);
  font-size: 1.25rem;
}

.auth-completion__action {
  width: 100%;
  min-height: 3rem;
}
</style>

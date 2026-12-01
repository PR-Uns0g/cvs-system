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

<template>
  <main class="auth-layout">
    <slot />
  </main>
</template>

<style>
@import "~/assets/styles/shared.css";
@import "~/assets/styles/auth.css";
</style>

<style scoped>
.auth-layout {
  display: grid;
  min-height: 100vh;
  place-items: center;
  padding: 1.5rem;
}
</style>

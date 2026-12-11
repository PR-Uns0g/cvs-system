<script setup lang="ts">
const route = useRoute();

const title = computed(() =>
  typeof route.meta.pageTitle === "string" ? route.meta.pageTitle : "Visão geral",
);
const description = computed(() =>
  typeof route.meta.pageDescription === "string" ? route.meta.pageDescription : "",
);
</script>

<template>
  <div class="app-shell">
    <AppSidebar />

    <main class="app-shell__main">
      <AppHeader :title="title" :description="description" />
      <slot />
    </main>
  </div>
</template>

<style>
@import "~/assets/styles/shared.css";
@import "~/assets/styles/app.css";
</style>

<style scoped>
.app-shell {
  display: grid;
  grid-template-columns: var(--sidebar-width) minmax(0, 1fr);
  column-gap: 1.5rem;
  min-height: 100vh;
  padding-right: 1.5rem;
}

.app-shell__main {
  min-width: 0;
  padding: 1.5rem 0;
}

@media (max-width: 1100px) {
  .app-shell {
    grid-template-columns: 1fr;
    padding-right: 0;
  }

  .app-shell__main {
    padding: 5rem 1rem 1rem;
  }
}
</style>

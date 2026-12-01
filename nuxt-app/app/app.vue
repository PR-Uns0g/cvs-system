<template>
  <div class="app-root">
    <NuxtLoadingIndicator color="var(--color-brand)" />
    <NuxtRouteAnnouncer />
    <NuxtLayout>
      <NuxtPage />
    </NuxtLayout>
  </div>
</template>

<style scoped>
.app-root {
  min-height: 100vh;
}
</style>

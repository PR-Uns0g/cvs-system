<template>
  <NuxtImg
    class="brand-mark"
    src="/branding/logo.webp"
    alt="CVS System"
    width="600"
    height="400"
    format="webp"
    sizes="(max-width: 600px) 100vw, 300px"
    :preload="{ fetchPriority: 'high'}"
  />
</template>

<style scoped>
.brand-mark {
  display: block;
  width: min(100%, 10rem);
  height: auto;
  object-fit: contain;
}
</style>

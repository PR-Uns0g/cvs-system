<script setup lang="ts">
useHead({ title: "Relatórios | CVS System" });
</script>

<template>
  <AppPageShell
    eyebrow="Balanço"
    title="Relatórios"
    subtitle="Gere relatórios de ganhos e perdas do seu negócio com configurações personalizadas."
  >
    <section class="panel-card report-notice">
      <i class="pi pi-info-circle" />
      <div>
        <strong>Relatórios estão temporariamente indisponíveis.</strong>
        <p>
          Esta tela será conectada novamente quando o serviço de dados for reconstruído.
        </p>
      </div>
    </section>

    <ReportBuilder />
  </AppPageShell>
</template>

<style scoped>
.report-notice {
  display: flex;
  align-items: center;
  gap: var(--space-4);
  border-color: var(--color-border);
  background: var(--color-bg);
  box-shadow: none;
}

.report-notice i {
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  flex: 0 0 auto;
  place-items: center;
  border-radius: var(--radius-sm);
  background: rgba(15, 45, 82, 0.08);
  color: var(--color-brand);
  font-size: 1.125rem;
}

.report-notice strong,
.report-notice p {
  margin: 0;
}

.report-notice p {
  margin-top: var(--space-2);
  color: var(--color-muted);
  line-height: 1.55;
}
</style>

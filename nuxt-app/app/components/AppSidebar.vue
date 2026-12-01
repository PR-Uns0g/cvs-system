<script setup lang="ts">
import packageJson from "../../package.json";
import type { AuthSessionResponse } from "~/types/kratos";

const route = useRoute();
const isMenuOpen = ref(false);
const isAccountMenuOpen = ref(false);
const accountMenu = ref<HTMLElement | null>(null);
const authSession = useState<AuthSessionResponse>("auth-session", () => ({
  authenticated: false,
}));
const accountName = computed(() => authSession.value.user?.fullName || "Usuário");
const accountEmail = computed(() => authSession.value.user?.email || "");
const accountInitial = computed(() => accountName.value.trim().charAt(0).toLocaleUpperCase());

const navigationItems = [
  {
    label: "Dashboard",
    description: "Veja os seus ganhos rápido",
    to: "/dashboard",
    icon: "pi pi-home",
  },
  {
    label: "Lançamentos",
    description: "Lance as suas notas no sistema",
    to: "/lancamentos",
    icon: "pi pi-receipt",
  },
  {
    label: "Relatórios",
    description: "Gere um relatório",
    to: "/relatorios",
    icon: "pi pi-chart-bar",
  },
  {
    label: "Contratantes",
    description: "Cadastre, edite e consulte",
    to: "/contratantes",
    icon: "pi pi-users",
  },
];

const appVersion = packageJson.version ?? "0.1.0";

const closeMenu = () => {
  isMenuOpen.value = false;
  isAccountMenuOpen.value = false;
};

const handleDocumentClick = (event: MouseEvent) => {
  if (event.target instanceof Node && !accountMenu.value?.contains(event.target)) {
    isAccountMenuOpen.value = false;
  }
};

const handleEscape = (event: KeyboardEvent) => {
  if (event.key === "Escape" && isAccountMenuOpen.value) {
    isAccountMenuOpen.value = false;
  }
};

onMounted(() => {
  document.addEventListener("click", handleDocumentClick);
  document.addEventListener("keydown", handleEscape);
});

onBeforeUnmount(() => {
  document.removeEventListener("click", handleDocumentClick);
  document.removeEventListener("keydown", handleEscape);
});

watch(() => route.fullPath, () => {
  closeMenu();
});

const isActiveRoute = (to: string) => {
  if (to === "/dashboard") {
    return route.path === "/" || route.path === "/dashboard";
  }

  return route.path.startsWith(to);
};
</script>

<template>
  <button
    type="button"
    class="app-sidebar-toggle"
    aria-label="Abrir menu principal"
    @click="isMenuOpen = !isMenuOpen"
  >
    <i class="pi pi-bars" />
  </button>

  <div v-if="isMenuOpen" class="app-sidebar-backdrop" @click="closeMenu" />

  <aside :class="['app-sidebar', { 'is-open': isMenuOpen }]">
    <div class="app-sidebar__surface">
      <NuxtLink to="/" class="app-brand" @click="closeMenu">
        <AppBrandMark />
        <small class="app-brand__version">Versão {{ appVersion }}</small>
      </NuxtLink>

      <nav class="app-nav" aria-label="Navegação principal">
        <NuxtLink
          v-for="item in navigationItems"
          :key="item.to"
          :to="item.to"
          :class="['app-nav__link', { 'is-active': isActiveRoute(item.to) }]"
          @click="closeMenu"
        >
          <span class="app-nav__icon">
            <i :class="item.icon" />
          </span>

          <span class="app-nav__copy">
            <strong>{{ item.label }}</strong>
            <small>{{ item.description }}</small>
          </span>
        </NuxtLink>
      </nav>

      <div ref="accountMenu" class="app-user-menu">
        <button
          type="button"
          class="app-user-trigger"
          aria-label="Abrir opções da conta"
          aria-haspopup="true"
          :aria-expanded="isAccountMenuOpen"
          aria-controls="app-account-menu"
          @click="isAccountMenuOpen = !isAccountMenuOpen"
        >
          <span class="app-user-trigger__avatar" aria-hidden="true">
            {{ accountInitial }}
          </span>

          <span class="app-user-trigger__copy">
            <strong>{{ accountName }}</strong>
            <small>{{ accountEmail }}</small>
          </span>
        </button>

        <div
          v-if="isAccountMenuOpen"
          id="app-account-menu"
          class="app-account-popover"
          aria-label="Opções da conta"
        >
          <NuxtLink to="/settings" class="app-account-popover__item" @click="closeMenu">
            <i class="pi pi-cog" aria-hidden="true" />
            <span>Configurações</span>
          </NuxtLink>

          <form method="post" action="/api/auth/logout">
            <button type="submit" class="app-account-popover__item app-account-popover__item--logout">
              <i class="pi pi-sign-out" aria-hidden="true" />
              <span>Sair</span>
            </button>
          </form>
        </div>
      </div>
    </div>
  </aside>
</template>

<style scoped>
.app-sidebar-toggle {
  position: fixed;
  top: 1rem;
  left: 1rem;
  z-index: 60;
  display: none;
  width: 3rem;
  height: 3rem;
  border: 0;
  border-radius: var(--radius-sm);
  background: var(--color-brand);
  color: #fff;
  box-shadow: var(--shadow-soft);
}

.app-sidebar-backdrop {
  position: fixed;
  inset: 0;
  z-index: 40;
  background: rgba(15, 23, 42, 0.36);
}

.app-sidebar {
  position: sticky;
  top: 0;
  height: 100vh;
  height: 100dvh;
  min-height: 0;
  align-self: start;
  padding: 1.5rem 0 1.5rem 1.5rem;
}

.app-sidebar__surface {
  display: flex;
  height: 100%;
  min-height: 0;
  flex-direction: column;
  gap: var(--space-8);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-lg);
  background: var(--color-surface);
  box-shadow: var(--shadow-soft);
  padding: var(--space-6);
}

.app-brand {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: var(--space-2);
}

.app-brand__version {
  width: fit-content;
  border-radius: var(--radius-sm);
  background: var(--color-bg);
  color: var(--color-muted);
  font-size: var(--text-micro);
  font-weight: 500;
  line-height: 1.35;
  padding: var(--space-1) var(--space-2);
}

.app-nav {
  display: flex;
  flex: 1;
  min-height: 0;
  flex-direction: column;
  gap: var(--space-2);
  overflow-y: auto;
  overflow-x: hidden;
  overscroll-behavior: contain;
}

.app-nav__link {
  display: flex;
  flex: 0 0 auto;
  align-items: center;
  gap: var(--space-3);
  border: 1px solid transparent;
  border-radius: var(--radius-sm);
  padding: var(--space-3);
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease,
    color 0.2s ease;
}

.app-nav__link:hover {
  border-color: rgba(15, 45, 82, 0.08);
  background: rgba(15, 45, 82, 0.04);
}

.app-nav__link.is-active {
  border-color: rgba(15, 45, 82, 0.12);
  background: rgba(15, 45, 82, 0.08);
  box-shadow: inset 3px 0 0 var(--color-growth);
  color: var(--color-brand);
}

.app-nav__icon {
  display: grid;
  width: 2.5rem;
  height: 2.5rem;
  flex-shrink: 0;
  place-items: center;
  border-radius: var(--radius-sm);
  background: var(--color-bg);
  color: var(--color-brand);
}

.app-nav__copy {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 0.15rem;
}

.app-nav__copy strong {
  font-size: var(--text-caption);
}

.app-nav__copy small {
  color: var(--color-muted);
  font-size: var(--text-micro);
  line-height: 1.35;
}

.app-user-menu {
  position: relative;
  margin-top: auto;
  flex: 0 0 auto;
}

.app-user-trigger {
  display: flex;
  width: 100%;
  min-width: 0;
  align-items: center;
  gap: var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  color: inherit;
  cursor: pointer;
  padding: var(--space-3);
  text-align: left;
  transition:
    border-color 0.2s ease,
    background-color 0.2s ease;
}

.app-user-trigger:hover,
.app-user-trigger[aria-expanded="true"] {
  border-color: rgba(15, 45, 82, 0.24);
  background: var(--color-bg);
}

.app-user-trigger[aria-expanded="true"] {
  box-shadow: inset 0 -3px 0 var(--color-growth);
}

.app-user-trigger__avatar {
  display: grid;
  width: 2.8rem;
  height: 2.8rem;
  flex: 0 0 auto;
  place-items: center;
  border-radius: var(--radius-sm);
  background: var(--color-brand);
  color: #fff;
  font-weight: 800;
}

.app-user-trigger__copy {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
}

.app-user-trigger__copy strong {
  overflow: hidden;
  font-size: var(--text-caption);
  text-overflow: ellipsis;
  white-space: nowrap;
}

.app-user-trigger__copy small {
  overflow: hidden;
  color: var(--color-muted);
  font-size: var(--text-micro);
  line-height: 1.35;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.app-account-popover {
  position: absolute;
  right: 0;
  bottom: calc(100% + 0.75rem);
  left: 0;
  z-index: 70;
  display: grid;
  gap: var(--space-1);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-card);
  background: var(--color-surface);
  box-shadow: 0 8px 24px rgba(15, 23, 42, 0.12);
  padding: var(--space-1);
}

.app-account-popover form {
  margin: 0;
}

.app-account-popover__item {
  display: flex;
  width: 100%;
  align-items: center;
  gap: var(--space-3);
  border: 0;
  border-radius: var(--radius-sm);
  background: transparent;
  color: var(--color-text);
  font: inherit;
  font-weight: 700;
  padding: var(--space-3);
  text-align: left;
}

.app-account-popover__item:hover {
  background: rgba(15, 45, 82, 0.06);
  color: var(--color-brand-strong);
}

.app-account-popover__item--logout {
  color: var(--color-text);
}

.app-account-popover__item--logout i {
  color: var(--color-brand);
}

.app-account-popover__item--logout:hover {
  background: rgba(15, 45, 82, 0.06);
  color: var(--color-brand-strong);
}

.app-account-popover__item--logout:hover i {
  color: var(--color-growth-strong);
}

@media (max-width: 1100px) {
  .app-sidebar-toggle {
    display: grid;
    place-items: center;
  }

  .app-sidebar {
    position: fixed;
    inset: 0 auto 0 0;
    z-index: 50;
    width: min(22rem, calc(100vw - 1.25rem));
    height: 100vh;
    height: 100dvh;
    padding: 1rem;
    transform: translateX(-105%);
    transition: transform 0.28s ease;
  }

  .app-sidebar.is-open {
    transform: translateX(0);
  }

  .app-sidebar__surface {
    border-radius: var(--radius-lg);
  }
}

@media (max-height: 700px) {
  .app-sidebar__surface {
    gap: var(--space-4);
    padding: var(--space-4);
  }

  .app-nav__link {
    padding-block: var(--space-2);
  }
}
</style>

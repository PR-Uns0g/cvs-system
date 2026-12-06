import type { AuthSessionResponse } from "~/types/kratos";

export default defineNuxtRouteMiddleware((to) => {
  const authSession = useState<AuthSessionResponse>("auth-session", () => ({
    authenticated: false,
  }));

  if (!authSession.value.authenticated || to.path === "/under-construction") {
    return;
  }

  return navigateTo("/under-construction", { replace: true });
});

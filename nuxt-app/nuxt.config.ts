import process from "node:process";
import Aura from "@primeuix/themes/aura";
import { definePreset } from "@primeuix/themes";

const CvsPreset = definePreset(Aura, {
  semantic: {
    primary: {
      50: "#eef4f9",
      100: "#dbe6f0",
      200: "#c0d2e1",
      300: "#9bb7ce",
      400: "#7196b6",
      500: "#4a759d",
      600: "#285783",
      700: "#0F2D52",
      800: "#0B2544",
      900: "#081C34",
      950: "#041225",
    },
    focusRing: {
      width: "2px",
      color: "rgba(15, 45, 82, 0.28)",
      offset: "2px",
      shadow: "none",
    },
    colorScheme: {
      light: {
        surface: {
          0: "#FFFFFF",
          50: "#F8FAFC",
          100: "#F1F5F9",
          200: "#E2E8F0",
          300: "#CBD5E1",
          400: "#94A3B8",
          500: "#64748B",
          600: "#475569",
          700: "#334155",
          800: "#1E293B",
          900: "#0F172A",
          950: "#020617",
        },
        primary: {
          color: "{primary.700}",
          contrastColor: "#FFFFFF",
          hoverColor: "{primary.800}",
          activeColor: "{primary.900}",
        },
        highlight: {
          background: "{primary.50}",
          focusBackground: "{primary.100}",
          color: "{primary.800}",
          focusColor: "{primary.900}",
        },
        formField: {
          background: "{surface.0}",
          filledBackground: "{surface.0}",
          filledHoverBackground: "{surface.0}",
          filledFocusBackground: "{surface.0}",
          borderColor: "{surface.200}",
          hoverBorderColor: "{surface.400}",
          focusBorderColor: "{primary.color}",
          invalidBorderColor: "#DC2626",
          color: "{surface.900}",
          placeholderColor: "{surface.500}",
        },
        text: {
          color: "{surface.900}",
          hoverColor: "{surface.800}",
          mutedColor: "{surface.500}",
          hoverMutedColor: "{surface.600}",
        },
      },
    },
  },
});

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: "2025-07-15",
  devtools: { enabled: process.env.NODE_ENV !== "production" },
  modules: ["@primevue/nuxt-module", "@nuxt/image", "@nuxt/fonts"],
  runtimeConfig: {
    kratosInternalUrl: "http://kratos:4433",
    fileEncryptionKey: "",
    maxFileUpload: 5_000_000, // Override at runtime with NUXT_MAX_FILE_UPLOAD.
    s3: {
      endpoint: "",
      bucket: "",
      accessKey: "",
      secretKey: "",
    },
    public: {
      appUrl: "http://localhost:3000",
      kratosBrowserUrl: "http://localhost:4433",
    },
  },
  families: [{ name: "Inter", weights: ["100 900"] }],
  css: ["primeicons/primeicons.css", "~/assets/styles/base.css"],
  app: {
    head: {
      title: "CVS System",
      htmlAttrs: {
        lang: "pt-BR",
      },
      meta: [
        {
          name: "description",
          content:
            "Sistema de gestão financeira e notas fiscais para representantes.",
        },
      ],
      link: [{ rel: "icon", type: "image/x-icon", href: "/favicon.ico" }],
    },
  },
  primevue: {
    options: {
      ripple: true,
      inputVariant: "outlined",
      theme: {
        preset: CvsPreset,
        options: {
          darkModeSelector: false,
        },
      },
    },
  },
});

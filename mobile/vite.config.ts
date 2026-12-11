import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import { fileURLToPath } from "node:url";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));

// The field app shares the domain model + seed data with the web app (../lib).
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  // Don't inherit the Next.js app's postcss.config.mjs from the repo root.
  css: { postcss: { plugins: [] } },
  resolve: {
    alias: {
      "@/lib": here("../lib"),
      "@m": here("./src"),
      zod: here("./node_modules/zod"),
    },
  },
  build: {
    outDir: "../android/app/src/main/assets/www",
    emptyOutDir: true,
    assetsInlineLimit: 0,
    chunkSizeWarningLimit: 1500,
  },
});

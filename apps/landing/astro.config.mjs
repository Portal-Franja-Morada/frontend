// @ts-check
import vercel from "@astrojs/vercel";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// El sitio sigue estático, salvo home, novedades y eventos: esas páginas
// se renderizan en el request (prerender = false) para que un cambio del
// admin aparezca sin redeploy. El CDN cachea ~60s.
export default defineConfig({
  output: "static",
  adapter: vercel(),
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});

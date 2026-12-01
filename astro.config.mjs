// @ts-check
import { defineConfig } from 'astro/config';

import react from "@astrojs/react";

// https://astro.build/config
export default defineConfig({
  site: "https://kolop-code.github.io",
  base: "/minecraft-stats-website",
  trailingSlash: "always",
  integrations: [react()]
});
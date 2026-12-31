import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Custom domain serves from root. Override with ASTRO_BASE/SITE_URL for other targets.
const base = process.env.ASTRO_BASE || '/';

export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || 'https://moryana-yacht.ru',
  base,
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});

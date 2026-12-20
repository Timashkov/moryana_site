import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

// Project pages live under /<repo>/; override with ASTRO_BASE for custom domains.
const base = process.env.ASTRO_BASE || '/moryana_site/';

export default defineConfig({
  output: 'static',
  site: process.env.SITE_URL || 'https://timashkov.github.io',
  base,
  integrations: [react(), sitemap()],
  vite: {
    plugins: [tailwindcss()],
  },
});

import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

const base = process.env.ASTRO_BASE || '/';

export default defineConfig({
  output: 'static',
  site: 'https://username.github.io',
  base,
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
  },
});

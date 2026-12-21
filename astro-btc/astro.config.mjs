import { defineConfig } from 'astro/config';
import cloudflare from '@astrojs/cloudflare';   // ← NUEVO
import mdx from '@astrojs/mdx';
import react from '@astrojs/react';
import sitemap from '@astrojs/sitemap';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://btc.tarquitet.com',
  output: 'static',                              // ← así (el default)
  adapter: cloudflare(),                         // ← NUEVO, clave
  integrations: [mdx(), sitemap()],
  i18n: {
    locales: ['es', 'en'],
    defaultLocale: 'es',
    routing: { prefixDefaultLocale: false },
  },
  vite: {
    plugins: [tailwindcss()],
  },
});
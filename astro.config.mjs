import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';

const siteUrl = process.env.PUBLIC_SITE_URL || 'https://viora-demo.example.com';
const rawBase = process.env.PUBLIC_BASE_PATH || '/';
const normalizedBase = rawBase.endsWith('/') ? rawBase : `${rawBase}/`;

export default defineConfig({
  site: siteUrl,
  base: normalizedBase,
  output: 'static',
  trailingSlash: 'ignore',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    define: {
      'import.meta.env.SHOW_SAMPLE_BADGE': JSON.stringify(
        process.env.SHOW_SAMPLE_BADGE ?? process.env.PUBLIC_SHOW_SAMPLE_BADGE ?? 'true',
      ),
    },
  },
  image: {
    domains: [],
  },
});

import { defineConfig } from 'astro/config';
import sitemap from '@astrojs/sitemap';

// Public site URL: set SITE_URL in the environment (Vercel/Netlify) once the domain is known. [PENDIENTE]
const site = process.env.SITE_URL || 'https://blueharbor.example';

export default defineConfig({
  site,
  trailingSlash: 'always',
  build: { inlineStylesheets: 'auto' },
  integrations: [
    sitemap({
      i18n: { defaultLocale: 'en', locales: { en: 'en-US', es: 'es-US' } },
      filter: (page) => !page.includes('/404'),
    }),
  ],
  vite: { build: { assetsInlineLimit: 2048 } },
});
